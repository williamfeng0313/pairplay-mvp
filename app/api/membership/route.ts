import {getCloudflareContext} from "@opennextjs/cloudflare";
import type {D1Database} from "@cloudflare/workers-types";
import {NextRequest,NextResponse} from "next/server";
import {randomBytes,createHash} from "node:crypto";
import {auth,enabled,verified,checkout,paddle,paid,schema,sessionName,BillingError} from "@/lib/membership";

const origin="https://twolumi.com";

const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const invalid=()=>reply({error:"Invalid request or expired invitation."},400);
const digest=(code:string)=>createHash("sha256").update(code).digest("hex");
export async function POST(req:NextRequest){
  if(!enabled() && req.nextUrl.hostname!=="twolumi.com")return reply({mode:"preview"});
  if(req.headers.get("origin")!==origin||req.nextUrl.hostname!=="twolumi.com"||!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>2048)return invalid();
  const data=await req.json().catch(()=>null);
  const action=data?.action;
  if(!enabled())return reply({mode:"preview"},action==="status"?200:403);
  if(action==="logout"){
    const out=reply({mode:enabled()?"test":"preview"});
    out.cookies.set(sessionName,"",{maxAge:0,httpOnly:true,secure:true,sameSite:"lax",path:"/"});
    return out;
  }
  if(!["status","session","verify","checkout","portal","invite","join","unlink"].includes(action))return invalid();
  try{
    const db=(getCloudflareContext().env as unknown as {DAILY_DB:D1Database}).DAILY_DB;
    if(action==="session"){
      if(typeof data.token!=="string"||data.token.length>1900)return invalid();
      const {data:result,error}=await auth().auth.getUser(data.token);
      if(error||!result.user?.email_confirmed_at||!result.user.email)return invalid();
      const out=reply({mode:"test"});
      out.cookies.set(sessionName,data.token,{secure:true,httpOnly:true,sameSite:"lax",path:"/",maxAge:3600});
      return out;
    }
    if(action==="verify"){
      if(typeof data.email!=="string"||typeof data.code!=="string"||!/^\d{6,10}$/.test(data.code))return invalid();
      const {data:verifiedData,error}=await auth().auth.verifyOtp({email:data.email,token:data.code,type:"email"});
      if(error||!verifiedData.session||!verifiedData.user?.email_confirmed_at)return reply({error:"Code invalid or expired."},401);
      const out=reply({mode:"test"});
      out.cookies.set(sessionName,verifiedData.session.access_token,{secure:true,httpOnly:true,sameSite:"lax",path:"/",maxAge:Math.min(3600,verifiedData.session.expires_in)});
      return out;
    }
    const user=await verified(req);
    if(!user)return reply({mode:"test",token:process.env.PADDLE_TEST_CLIENT},action==="status"?200:401);
    const id=user.id;
    await schema(db);
    const membership=await paid(db,id);
    if(action==="status")return reply({mode:"test",token:process.env.PADDLE_TEST_CLIENT,email:user.email,tier:membership?.tier||"free",owner:membership?.owner===id,paired:!!membership?.partner,ends:membership?.ends,cancel:membership?.cancel});
    if(action==="checkout"&&!membership&&(data.tier==="plus"||data.tier==="couple")){
      const txn=await checkout(db,id,data.tier);
      return reply({txn,token:process.env.PADDLE_TEST_CLIENT});
    }
    if(action==="portal"&&membership?.owner===id){
      const portal=await paddle<{urls:{general:{overview:string}}}>("customers/"+membership.customer+"/portal-sessions",{});
      return reply({url:portal.urls.general.overview});
    }
    if(action==="invite"&&membership?.owner===id&&membership.tier==="couple"&&!membership.partner){
      const code=randomBytes(16).toString("hex");
      await db.prepare("UPDATE test_members SET invite=?,deadline=? WHERE uid=? AND partner IS NULL").bind(digest(code),Date.now()+86400000,id).run();
      return reply({code});
    }
    if(action==="join"&&!membership&&typeof data.code==="string"&&/^[a-f0-9]{32}$/.test(data.code)){
      const hash=digest(data.code);
      const owner=await db.prepare("SELECT uid FROM test_members WHERE invite=? AND deadline>? AND partner IS NULL").bind(hash,Date.now()).first<string>("uid");
      if(!owner||owner===id)return invalid();
      const plan=await paid(db,owner);
      if(plan?.tier!=="couple"||plan.owner!==owner)return invalid();
      const result=await db.prepare("UPDATE test_members SET partner=?,invite=NULL,deadline=NULL WHERE uid=? AND invite=? AND deadline>? AND partner IS NULL").bind(id,owner,hash,Date.now()).run();
      if(!result.meta.changes)return invalid();
      return reply({ok:true});
    }
    if(action==="unlink"){
      await db.prepare("UPDATE test_members SET partner=NULL,invite=NULL,deadline=NULL WHERE uid=? OR partner=?").bind(id,id).run();
      return reply({ok:true});
    }
    return invalid();
  }catch(e){
    const reason=e instanceof BillingError?e.message:
      e instanceof Error&&e.message.includes("D1_")?"database":
      e instanceof Error&&["Processing","Existing subscription","Concurrent checkout"].includes(e.message)?"check_subscription":"membership_service";
    console.error("membership",action,reason);
    if(reason==="check_subscription")return reply({error:"Refresh your membership before trying again."},409);
    return reply({error:"Test service unavailable ("+reason+"). No membership was granted by this request."},e instanceof BillingError?502:503);
  }
}
