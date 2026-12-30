import {getCloudflareContext} from "@opennextjs/cloudflare";
import type {D1Database} from "@cloudflare/workers-types";
import {NextRequest,NextResponse} from "next/server";
import {randomBytes,randomUUID,createHash} from "node:crypto";
import {verified,sessionName} from "@/lib/membership";

const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
const fail=(error:string,status=400)=>reply({error},status);
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const conflict=()=>fail("This entry or connection changed. Copy unsaved text and refresh before trying again.",409);
const schema=[
 "CREATE TABLE IF NOT EXISTS journey_entries(owner TEXT,day INTEGER,mood TEXT,note TEXT,date TEXT,rev TEXT,shared TEXT,PRIMARY KEY(owner,day))",
 "CREATE TABLE IF NOT EXISTS journey_pairs(id TEXT PRIMARY KEY,a TEXT UNIQUE,b TEXT UNIQUE,token TEXT UNIQUE,target TEXT,expires INTEGER)"
];
const active="SELECT id FROM journey_pairs WHERE b IS NOT NULL AND (a=? OR b=?)";
export async function POST(req:NextRequest){
 if(req.headers.get("origin")!=="https://twolumi.com"||req.nextUrl.hostname!=="twolumi.com"||
    !req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>24000)return fail("Invalid request.");
 const data=await req.json().catch(()=>null);
 if(!data||typeof data.action!=="string")return fail("Invalid request.");
 const {action,day,rev,pair}=data;
 if(!req.cookies.get(sessionName)?.value)return fail("Sign in first.",401);
 try{
   const user=await verified(req);
   if(!user)return fail("Sign in again.",401);
   const uid=user.id;
   if(action==="identity")return reply({account:uid});
   if(action!=="load"&&data.account!==uid)return fail("Account changed. Reload this page.",401);
   const db=(getCloudflareContext().env as unknown as {DAILY_DB:D1Database}).DAILY_DB;
   const sql=(q:string,...args:(string|number|null)[])=>db.prepare(q).bind(...args);
   const now=Date.now();
   // Derive a revision only from rows this verified viewer may see.
   const revision=()=>sql(`WITH link AS (
     SELECT id,b IS NOT NULL linked,CASE WHEN a=? THEN b ELSE a END partner
     FROM journey_pairs WHERE (a=? AND (b IS NOT NULL OR expires>?)) OR b=?
   )
   SELECT 'link:'||id||':'||linked stamp FROM link
   UNION ALL SELECT 'mine:'||rev FROM journey_entries WHERE owner=?
   UNION ALL SELECT 'shared:'||e.rev FROM link l JOIN journey_entries e
     ON e.owner=l.partner AND e.shared=l.id WHERE l.linked=1
   ORDER BY stamp`,uid,uid,Date.now(),uid,uid);
   const stamp=(rows:Record<string,unknown>[])=>hash(JSON.stringify(rows.map(r=>r.stamp)));
   if(action==="watch"){
     if(typeof data.version!=="string"||!/^([a-f0-9]{64})$/.test(data.version))return fail("Invalid version.");
     for(let i=0;i<9;i++){
       if(i)await new Promise(resolve=>setTimeout(resolve,1500));
       if(req.signal.aborted)break;
       const current=await revision().all<Record<string,unknown>>();
       if(stamp(current.results)!==data.version)return reply({changed:true});
     }
     return reply({changed:false});
   }
   if(action==="load"){
     await db.batch(schema.map(q=>db.prepare(q)));
     const [connection,mine,theirs,versions]=await db.batch<Record<string,unknown>>([
       sql("SELECT id,b IS NOT NULL AS linked FROM journey_pairs WHERE (a=? AND (b IS NOT NULL OR expires>?)) OR b=?",uid,now,uid),
       sql("SELECT day,mood,note,date,rev,shared FROM journey_entries WHERE owner=?",uid),
       sql("SELECT e.day,e.mood,e.note,e.date FROM journey_pairs p JOIN journey_entries e ON e.shared=p.id AND e.owner=CASE WHEN p.a=? THEN p.b ELSE p.a END WHERE p.b IS NOT NULL AND (p.a=? OR p.b=?) ORDER BY e.date DESC",uid,uid,uid),revision()
     ]);
     const link=connection.results[0];
     return reply({version:stamp(versions.results),account:uid,email:user.email,pair:link?.linked?link.id:null,pending:link&&!link.linked?link.id:null,
       entries:mine.results.map(e=>({...e,shared:!!link?.linked&&e.shared===link.id})),received:theirs.results});
   }
   if(action==="invite"){
     const email=typeof data.email==="string"?data.email.trim().toLowerCase():"";
     if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email===user.email!.toLowerCase())return fail("Enter your partner’s account email.");
     const code=randomBytes(16).toString("hex");
     const r=await sql("INSERT INTO journey_pairs(id,a,token,target,expires) SELECT ?,?,?,?,? WHERE NOT EXISTS("+active+") ON CONFLICT(a) DO UPDATE SET id=excluded.id,token=excluded.token,target=excluded.target,expires=excluded.expires WHERE b IS NULL",
       randomUUID(),uid,hash(code),hash(code+email),now+86400000,uid,uid).run();
     return r.meta.changes?reply({code}):conflict();
   }
   if(action==="join"){
     const code=data.code;
     if(typeof code!=="string"||! /^[a-f0-9]{32}$/.test(code))return fail("Check the invitation code.");
     const id=randomUUID();
     const [joined]=await db.batch([
       sql("UPDATE journey_pairs SET id=?,b=?,token=NULL,target=NULL,expires=NULL WHERE token=? AND target=? AND expires>? AND a<>? AND b IS NULL AND NOT EXISTS("+active+")",
         id,uid,hash(code),hash(code+user.email!.toLowerCase()),now,uid,uid,uid),
       sql("DELETE FROM journey_pairs WHERE a=? AND b IS NULL AND EXISTS(SELECT 1 FROM journey_pairs WHERE id=? AND b=?)",uid,id,uid)
     ]);
     return joined.meta.changes?reply({ok:true}):fail("Invitation expired, already used or for a different account.");
   }
   if(action==="disconnect"&&typeof pair==="string"){
     const r=await sql("DELETE FROM journey_pairs WHERE id=? AND (a=? OR b=?)",pair,uid,uid).run();
     return r.meta.changes?reply({ok:true}):conflict();
   }
   if(!Number.isInteger(day)||day<0||day>=30||!(typeof rev==="string"||rev===null))return fail("Invalid entry.");
   const version=randomUUID();
   if(action==="save"){
     const {note,mood}=data;
     if(typeof note!=="string"||note.length>3000||!["","Missing them","Lonely","Uneasy","Okay","Connected"].includes(mood)||(!note.trim()&&!mood))return fail("Check your mood or note.");
     const date=new Date(now).toISOString();
     const r=await (rev===null?
       sql("INSERT OR IGNORE INTO journey_entries(owner,day,mood,note,date,rev) VALUES(?,?,?,?,?,?)",uid,day,mood,note,date,version):
       sql("UPDATE journey_entries SET mood=?,note=?,date=?,rev=?,shared=NULL WHERE owner=? AND day=? AND rev=?",mood,note,date,version,uid,day,rev)).run();
     return r.meta.changes?reply({ok:true}):conflict();
   }
   if(action==="delete"||action==="hide"||action==="share"){
     if(action==="share"&&typeof pair!=="string")return conflict();
     const stmt=action==="delete"?sql("DELETE FROM journey_entries WHERE owner=? AND day=? AND rev=?",uid,day,rev):
       action==="hide"?sql("UPDATE journey_entries SET shared=NULL,rev=? WHERE owner=? AND day=? AND rev=?",version,uid,day,rev):
       sql("UPDATE journey_entries SET shared=?,rev=? WHERE owner=? AND day=? AND rev=? AND ? IN ("+active+")",pair,version,uid,day,rev,pair,uid,uid);
     return (await stmt.run()).meta.changes?reply({ok:true}):conflict();
   }
   return fail("Unknown action.");
 }catch{return fail("Sync unavailable. Keep this page open and retry.",503)}
}
