"use client";
import {useEffect,useState} from "react";
import {plans,price,type Tier,type Paid} from "@/lib/plans";
import {createClient} from "@supabase/supabase-js";
import s from "./plans.module.css";

function loginClient(){
  // Retain only the short-lived PKCE verifier between tabs, never access or refresh tokens.
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{
    flowType:"pkce",autoRefreshToken:false,detectSessionInUrl:false,storageKey:"tl-member",
    storage:{
      getItem:key=>key.endsWith("-code-verifier")?localStorage.getItem(key):null,
      setItem:(key,value)=>{if(key.endsWith("-code-verifier"))localStorage.setItem(key,value)},
      removeItem:key=>{if(key.endsWith("-code-verifier"))localStorage.removeItem(key)}
    }
  }});
}
type Account={mode:"preview"|"test";tier?:Tier;email?:string;owner?:boolean;paired?:boolean;ends?:number;cancel?:boolean};
type ResponseData=Account&{error?:string;code?:string;txn?:string;token?:string;url?:string};
async function api(action:string,body:object={}):Promise<ResponseData>{
  const r=await fetch("/api/membership",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...body}),cache:"no-store"});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||"Please sign in again.");
  return data;
}
type Paddle={Environment:{set:(mode:string)=>void};Initialize:(options:object)=>void;Checkout:{open:(options:object)=>void}};
let configured=false;
async function openCheckout(txn:string,token:string){
  if(!token.startsWith("test_")||!txn.startsWith("txn_"))throw Error("Sandbox required.");
  const w=window as Window&{Paddle?:Paddle};
  if(!w.Paddle)await new Promise<void>((resolve,reject)=>{
    const script=document.createElement("script");
    script.onload=()=>resolve();script.onerror=()=>reject(Error("Paddle could not load."));
    script.src="https://cdn.paddle.com/paddle/v2/paddle.js";document.head.append(script);
  });
  const paddle=w.Paddle!;
  if(!configured){
    paddle.Environment.set("sandbox");
    paddle.Initialize({token,eventCallback:(event:{name:string})=>{
      if(event.name==="checkout.completed")location.replace("/membership");
    }});
    configured=true;
  }
  if(!new URL(location.href).searchParams.has("_ptxn"))paddle.Checkout.open({transactionId:txn});
}
export default function Membership(){
  const [account,setAccount]=useState<Account>();
  const [selected,select]=useState<Paid>("plus");
  const [email,setEmail]=useState(""),[code,setCode]=useState(""),[sent,setSent]=useState(false);
  const [invite,setInvite]=useState(""),[joining,setJoining]=useState("");
  const [demo,setDemo]=useState<"start"|"email"|"checkout"|"done">("start");
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const preview=account?.mode==="preview";
  const current=account?.tier||"free";
  async function refresh(){setAccount(await api("status"))}
  useEffect(()=>{
    const url=new URL(location.href);
    const callback=url.searchParams.get("code");
    if(!callback && /^txn_[a-z0-9]{26}$/.test(url.searchParams.get("_ptxn")||"")){
      void run(async()=>{
        const status=await api("status");
        setAccount(status);
        if(status.mode==="test"&&status.token)await openCheckout(url.searchParams.get("_ptxn")!,status.token);
      });
      return;
    }
    if(!callback){void refresh().catch(()=>setError("Unable to load membership. Please reload."));return}
    history.replaceState(null,"",url.pathname);
    void run(async()=>{
      const {data,error}=await loginClient().auth.exchangeCodeForSession(callback);
      if(error||!data.session)throw Error("Open the latest email link in the browser where you started.");
      await api("session",{token:data.session.access_token});
      await refresh();
    });
  },[]);
  async function run(work:()=>Promise<void>){
    setBusy(true);setError("");
    try{await work()}catch(e){setError(e instanceof Error?e.message:"Please try again.")}
    finally{setBusy(false)}
  }
  function accountAction(action:string){
    void run(async()=>{
      if(action==="send"){
        const {error}=await loginClient().auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:"https://twolumi.com/membership"}});
        if(error)throw Error("Could not send email. Check the email or try again later.");
        setSent(true);return;
      }
      if(action==="refresh"){await refresh();return}
      const data=await api(action, action==="verify"?{email:email.trim(),code}:action==="join"?{code:joining.trim()}:{tier:selected});
      if(action==="checkout"){await openCheckout(data.txn!,data.token!);return}
      if(action==="portal"&&data.url){
        const url=new URL(data.url);
        if(url.protocol==="https:"&&url.hostname.endsWith(".paddle.com"))location.assign(url.href);
        return;
      }
      if(action==="invite"){setInvite(data.code!);return}
      setInvite("");setJoining("");setEmail("");setCode("");setSent(false);await refresh();
    })
  }
  return <main className={s.page} data-clarity-mask="true">
    <a href="/ai-message-helper">← Message Helper</a>
    <header className={s.panel}>
      <span className={s.kicker}>TWOLUMI · {account?.mode==="test"?"PADDLE SANDBOX":"MEMBERSHIP PREVIEW"}</span>
      <h1>More time for two.</h1>
      <p>Start free. Try a monthly plan for more AI messages, conversation ideas and virtual dates.</p>
      <strong>No real payments. Prices and limits are proposed.</strong>
    </header>
    <section className={s.grid} aria-label="Monthly plans">
      {(Object.keys(plans) as Tier[]).map(key=><article key={key} className={s.plan} data-selected={key===selected}>
        <h2>{plans[key].name}</h2>
        <div><strong>{price(key)}</strong> USD / month</div>
        <b>{plans[key].daily} AI requests per day{key==="couple"?" · shared":""}</b>
        <p>{plans[key].copy}</p>
        {key==="free"?<a href="/ai-message-helper">Use free tools →</a>:
          <button aria-pressed={key===selected} disabled={busy||current!=="free"} className={selected===key?"":s.minor}
            onClick={()=>{select(key);setDemo("start");setError("")}}>{selected===key?"Selected":"Choose"} {plans[key].name}</button>}
      </article>)}
    </section>
    <small>All plans share a site limit of 100 requests per day. Limits reset at 00:00 UTC. Templates remain free. A Couple membership shares a quota, never your drafts.</small>
    {preview&&<section className={s.panel}>
      <span className={s.kicker}>INTERACTIVE DEMO · NO ACCOUNT REQUIRED</span>
      <h2>{plans[selected].name} · {price(selected)} USD / month</h2>
      <p>This walkthrough uses a fictional email and cannot activate benefits or send mail.</p>
      {demo==="start"&&<button onClick={()=>setDemo("email")}>Preview email verification</button>}
      {demo==="email"&&<><p>In the test store, enter the one-time code sent to your email to sign in.</p><button onClick={()=>setDemo("checkout")}>Simulate verification for alex@example.com</button></>}
      {demo==="checkout"&&<><p>Review monthly renewal at {price(selected)} USD. In the test store, Paddle handles checkout. No card needed in this demo.</p><button onClick={()=>setDemo("done")}>Simulate checkout</button></>}
      {demo==="done"&&<><p role="status">Demo complete. {plans[selected].daily} daily requests{selected==="couple"?" shared by two verified accounts. Invite your partner with a private one-use code.":" for one account."} No subscription was created.</p></>}
      {demo!=="start"&&<button className={s.minor} onClick={()=>setDemo("start")}>Reset demo</button>}
    </section>}
    {account?.mode==="test"&&<section className={s.panel}>
      {!account.email?<><h2>Verify your email</h2>
        <p>Use a test account. Your email goes to Supabase to create or access your account. Sign-in lasts up to one hour.</p>
        <label>Email<input type="email" autoComplete="email" value={email} disabled={sent||busy} onChange={e=>setEmail(e.target.value)}/></label>
        {!sent?<button disabled={busy||!email.trim()} onClick={()=>accountAction("send")}>Send sign-in email</button>:<>
          <p>Open the latest sign-in link in this browser. If you received a numeric code instead, enter it below.</p><label>One-time email code<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)}/></label>
          <button disabled={busy||!code} onClick={()=>accountAction("verify")}>Verify email</button>
          <button disabled={busy} className={s.minor} onClick={()=>{setSent(false);setCode("")}}>Change email or resend</button></>}
      </>:<>
        <h2>{plans[current].name} · Test account</h2><p>{account.email}</p>
        {current==="free"?<>
          <p>Paddle Sandbox · {plans[selected].name} · {price(selected)} USD monthly until canceled. Use test details only. After payment, refresh to confirm your subscription.</p>
          <button disabled={busy} onClick={()=>accountAction("checkout")}>Open Paddle test checkout</button>
          <label>Already invited? Enter your partner’s code<input value={joining} autoComplete="off" onChange={e=>setJoining(e.target.value)}/></label>
          <button disabled={busy||!joining.trim()} onClick={()=>accountAction("join")}>Join Couple</button>
        </>:<>
          {account.ends&&<p>{account.cancel?"Access ends":"Renews"} {new Date(account.ends*1000).toLocaleDateString("en-US")}</p>}
          {account.owner&&<button disabled={busy} onClick={()=>accountAction("portal")}>Manage in Paddle</button>}
          {current==="couple"&&(account.paired?<button disabled={busy} onClick={()=>{if(confirm("Remove the shared seat?"))accountAction("unlink")}}>Disconnect partners</button>:<>
            <button disabled={busy} onClick={()=>accountAction("invite")}>Create partner code</button>
            {invite&&<p>Share privately. Expires in 24 hours. A new code replaces it. <code>{invite}</code></p>}
          </>)}
        </>}
        <button className={s.minor} disabled={busy} onClick={()=>accountAction("refresh")}>Refresh status</button>
        <button className={s.minor} disabled={busy} onClick={()=>accountAction("logout")}>Sign out</button>
      </>}
    </section>}
    {busy&&<p role="status">Working…</p>}
    {error&&<p role="alert">{error}</p>}
    <a href="/privacy">Privacy</a>
  </main>
}
