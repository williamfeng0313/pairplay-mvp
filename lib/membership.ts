import {createClient} from "@supabase/supabase-js";
import type {D1Database} from "@cloudflare/workers-types";
import type {NextRequest} from "next/server";
import {plans,type Paid} from "./plans";

export const sessionName="__Host-tl-member";
const prices=()=>({plus:process.env.PADDLE_TEST_PLUS, couple:process.env.PADDLE_TEST_COUPLE});
export function enabled(){
  const p=prices();
  return process.env.MEMBERSHIP_MODE==="sandbox" && !!process.env.PADDLE_TEST_KEY?.includes("_sdbx") &&
    !!process.env.PADDLE_TEST_CLIENT?.startsWith("test_") && !!p.plus?.startsWith("pri_") &&
    !!p.couple?.startsWith("pri_") && p.plus!==p.couple &&
    !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
}
export function auth(){
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
export async function verified(req:NextRequest){
  const jwt=req.cookies.get(sessionName)?.value;
  if(!jwt||!enabled())return null;
  const {data,error}=await auth().auth.getUser(jwt);
  return !error&&data.user?.email_confirmed_at&&data.user.email?data.user:null;
}
export async function schema(db:D1Database){
  await db.prepare("CREATE TABLE IF NOT EXISTS test_members (uid TEXT PRIMARY KEY,txn TEXT UNIQUE,partner TEXT UNIQUE,invite TEXT UNIQUE,deadline INTEGER)").run();
}
type Price={id:string;unit_price:{amount:string;currency_code:string};billing_cycle:{interval:string;frequency:number}};
type Transaction={id:string;status:string;customer_id:string;subscription_id:string;custom_data:{owner:string;tier:Paid};items:{price:Price;quantity:number}[]};
type Subscription={id:string;status:string;customer_id:string;items:Transaction["items"];current_billing_period:{ends_at:string};scheduled_change?:{action:string}};
export class BillingError extends Error {}
export async function paddle<T>(path:string,body?:object,method=body?"POST":"GET"):Promise<T>{
  if(!enabled())throw Error("Sandbox unavailable");
  const res=await fetch("https://sandbox-api.paddle.com/"+path,{method,redirect:"error",
    headers:{Authorization:"Bearer "+process.env.PADDLE_TEST_KEY,"Content-Type":"application/json"},
    body:body?JSON.stringify(body):undefined,cache:"no-store",signal:AbortSignal.timeout(15000)})
    .catch(()=>{throw new BillingError("paddle_connection")});
  if(!res.ok){
    const payload=await res.json().catch(()=>null) as {error?:{code?:string}}|null;
    const code=payload?.error?.code;
    throw new BillingError("paddle_"+res.status+"_"+(code&&/^[a-z_0-9]{1,80}$/.test(code)?code:"unknown"));
  }
  return (await res.json()).data;
}
function matches(items:Transaction["items"],tier:Paid){
  const p=items?.[0]?.price;
  return items?.length===1&&items[0].quantity===1&&p?.id===prices()[tier]&&p.unit_price.currency_code==="USD"&&
    Number(p.unit_price.amount)===plans[tier].cents&&p.billing_cycle?.interval==="month"&&p.billing_cycle.frequency===1;
}
export async function checkout(db:D1Database,uid:string,tier:Paid){
  await db.prepare("INSERT OR IGNORE INTO test_members(uid) VALUES(?)").bind(uid).run();
  const old=await db.prepare("SELECT txn FROM test_members WHERE uid=?").bind(uid).first<string>("txn");
  if(old){
    const t=await paddle<Transaction>("transactions/"+old);
    if(t.status==="draft"||t.status==="ready"){
      if(t.custom_data.owner===uid&&matches(t.items,tier))return old;
      await paddle("transactions/"+old,{status:"canceled"},"PATCH");
    }
    else if(t.status!=="canceled"){
      if(t.status!=="completed"||!t.subscription_id)throw Error("Processing");
      const sub=await paddle<Subscription>("subscriptions/"+t.subscription_id);
      if(sub.status!=="canceled")throw Error("Existing subscription");
    }
  }
  const tx=await paddle<Transaction>("transactions",{items:[{price_id:prices()[tier],quantity:1}],custom_data:{owner:uid,tier},collection_mode:"automatic"});
  if(!tx.id?.startsWith("txn_")||!matches(tx.items,tier))throw new BillingError("price_mismatch");
  const result=await db.prepare("UPDATE test_members SET txn=?,partner=NULL,invite=NULL,deadline=NULL WHERE uid=? AND txn IS ?").bind(tx.id,uid,old).run();
  if(!result.meta.changes)throw Error("Concurrent checkout");
  return tx.id;
}
export async function paid(db:D1Database,uid:string){
  const rows=await db.prepare("SELECT uid,txn,partner FROM test_members WHERE txn IS NOT NULL AND (uid=? OR partner=?) ORDER BY uid=? DESC").bind(uid,uid,uid).all<{uid:string;txn:string;partner:string|null}>();
  for(const row of rows.results){
    const t=await paddle<Transaction>("transactions/"+row.txn);
    const tier=t.custom_data?.tier;
    if(t.id!==row.txn||t.status!=="completed"||!t.subscription_id||!t.customer_id||t.custom_data?.owner!==row.uid||
      (tier!=="plus"&&tier!=="couple")||(row.uid!==uid&&tier!=="couple")||!matches(t.items,tier))continue;
    const sub=await paddle<Subscription>("subscriptions/"+t.subscription_id);
    const ends=Date.parse(sub.current_billing_period?.ends_at);
    if(sub.id!==t.subscription_id||sub.status!=="active"||sub.customer_id!==t.customer_id||!(ends>Date.now())||!matches(sub.items,tier))continue;
    return {tier,owner:row.uid,customer:t.customer_id,partner:row.partner,ends:ends/1000,cancel:sub.scheduled_change?.action==="cancel"};
  }
  return null;
}
export async function memberBudget(req:NextRequest,db:D1Database){
  if(!req.cookies.has(sessionName)||!enabled())return null;
  const user=await verified(req);
  if(!user)return null;
  const sub=await paid(db,user.id);
  return sub?{id:sub.owner,limit:plans[sub.tier].daily}:null;
}
