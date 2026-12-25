import {getCloudflareContext} from "@opennextjs/cloudflare";
import type {D1Database} from "@cloudflare/workers-types";
import {NextRequest,NextResponse} from "next/server";
import {randomInt,randomUUID,createHash} from "node:crypto";
import {consumeRateLimit} from "@/lib/rateLimit";
import {lock} from "./locks";

const day=86400000;
const valid=(v:unknown)=>typeof v==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);
type Game={captain:string;keeper:string|null;seed:number;stage:number;ready_a:number;ready_b:number;started:number;finished:number;expires:number};
function send(data:object,status=200){
  return NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
}
const fail=(error:string,status=400)=>send({error},status);
export async function POST(req:NextRequest){
  if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>20000)return fail("Invalid request.");
  const body=await req.json().catch(()=>null);
  if(!body)return fail("Invalid request.");
  const {action,id,occasion,opens,sealed}=body;
  const now=Date.now();
  try{
    const db=(getCloudflareContext().env as CloudflareEnv & {DAILY_DB:D1Database}).DAILY_DB;
    if(action==="seal"||action==="create"){
      if(!(await consumeRateLimit(req,"keepsake_create",24,3600)).allowed)return fail("Try again in an hour.",429);
      const uid=randomUUID();
      if(action==="seal"){
        if(typeof sealed!=="string"||sealed.length>14500||!/^[A-Za-z0-9+/]{38,}={0,2}$/.test(sealed)||
          !Number.isInteger(occasion)||occasion<0||occasion>5||!Number.isSafeInteger(opens)||
          (opens!==0&&(opens<=now||opens>now+365*day)))return fail("Check the message and choose a time within the next year.");
        const expires=(opens||now)+30*day;
        await db.batch([db.prepare("DELETE FROM open_letters WHERE expires<=?").bind(now),
          db.prepare("INSERT INTO open_letters VALUES (?,?,?,?,?)").bind(uid,occasion,sealed,opens,expires)]);
        return send({id:uid,expires});
      }
      if(!valid(body.key))return fail("Missing browser key.");
      const hash=createHash("sha256").update(body.key).digest("hex");
      await db.batch([db.prepare("DELETE FROM lantern_rooms WHERE expires<=?").bind(now),
        db.prepare("INSERT INTO lantern_rooms(id,captain,seed,expires) VALUES(?,?,?,?)").bind(uid,hash,randomInt(100000000,1000000000),now+day)]);
      return send({id:uid});
    }
    if(!valid(id))return fail("Invalid link.");
    if(action==="inspect"||action==="open"){
      const letter=await db.prepare("SELECT occasion,opens,expires,CASE WHEN opens<=? THEN sealed END AS sealed FROM open_letters WHERE id=? AND expires>?")
        .bind(action==="open"?now:-1,id,now).first();
      return letter?send({...letter,now}):fail("Letter not found or expired.",404);
    }
    if(!valid(body.key)||!["join","read","solve"].includes(action))return fail("Invalid request.");
    const key=createHash("sha256").update(body.key).digest("hex");
    const load=()=>db.prepare("SELECT * FROM lantern_rooms WHERE id=? AND expires>?").bind(id,now).first<Game>();
    if(action==="join"){
      await db.prepare("UPDATE lantern_rooms SET keeper=?,started=? WHERE id=? AND captain<>? AND keeper IS NULL AND expires>?")
        .bind(key,now,id,key,now).run();
    }
    let room=await load();
    if(!room)return fail("Room expired or not found.",404);
    const captain=room.captain===key;
    if(!captain&&room.keeper!==key){
      if(!room.keeper&&action==="read")return send({invite:true});
      return fail("This room is reserved for two browsers.",403);
    }
    if(!room.keeper)return send({waiting:true});
    let wrong=false;
    if(action==="solve"&&room.stage===body.stage&&room.stage<5){
      const puzzle=lock(room.seed,room.stage);
      if(typeof body.guess!=="string"||body.guess.length>32)return fail("Check your entry.");
      wrong=body.guess.toUpperCase().replace(/[\s:]/g,"")!==puzzle.answer;
      if(!wrong){
        const field=captain?"ready_a":"ready_b";
        await db.batch([
          db.prepare("UPDATE lantern_rooms SET "+field+"=1 WHERE id=? AND stage=?").bind(id,room.stage),
          db.prepare("UPDATE lantern_rooms SET stage=stage+1,ready_a=0,ready_b=0,finished=CASE WHEN stage=4 THEN ? END WHERE id=? AND stage=? AND ready_a=1 AND ready_b=1").bind(now,id,room.stage)
        ]);
        room=await load();
        if(!room)return fail("Room expired.",404);
      }
    }
    if(room.stage===5)return send({done:true,elapsed:room.finished-room.started});
    const p=lock(room.seed,room.stage);
    return send({stage:room.stage,started:room.started,now,wrong,role:captain?"Captain":"Keeper",
      ready:!!(captain?room.ready_a:room.ready_b),other:!!(captain?room.ready_b:room.ready_a),
      name:p.name,story:p.story,clue:captain?p.a:p.b,hint:p.hint});
  }catch{return fail("Connection interrupted. Please retry.",503)}
}
