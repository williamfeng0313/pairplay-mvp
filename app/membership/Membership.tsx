"use client";
import {useEffect,useState} from "react";
import {plans,price,type Tier,type Paid} from "@/lib/plans";
import {loginClient} from "@/lib/loginClient";
import s from "./plans.module.css";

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
  const [freshToken,setFreshToken]=useState("");
  const [saved,setSaved]=useState(false);
  const [invite,setInvite]=useState(""),[joining,setJoining]=useState("");
  const [demo,setDemo]=useState<"start"|"email"|"checkout"|"done">("start");
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  const preview=account?.mode==="preview";
  const current=account?.tier||"free";
  async function refresh(){
    const next=await api("status");
    setAccount(next);
    window.dispatchEvent(new Event("twolumi-account"));
  }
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
    const flowId=url.searchParams.get("sb_flow_id")||undefined;
    history.replaceState(history.state,"",url.pathname);
    void run(async()=>{
      try{
        const {data,error}=await loginClient().auth.exchangeCodeForSession(callback,{flowId});
        if(error||!data.session)throw Error("This link could not sign you in. Request a new link and open it in this browser.");
        await api("session",{token:data.session.access_token});
        setFreshToken(data.session.access_token);
      }catch(err){
        await refresh();
        throw err;
      }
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
      if(action==="refresh"){await refresh();return}
      const data=await api(action, action==="join"?{code:joining.trim()}:{tier:selected});
      if(action==="logout"&&typeof BroadcastChannel!=="undefined"){
        const channel=new BroadcastChannel("twolumi-signout");channel.postMessage("logout");channel.close();
      }
      if(action==="checkout"){await openCheckout(data.txn!,data.token!);return}
      if(action==="portal"&&data.url){
        const url=new URL(data.url);
        if(url.protocol==="https:"&&url.hostname.endsWith(".paddle.com"))location.assign(url.href);
        return;
      }
      if(action==="invite"){setInvite(data.code!);return}
      setInvite("");setJoining("");setFreshToken("");setSaved(false);await refresh();
    })
  }
  return <main className={s.page} data-clarity-mask="true">
    <a href="/ai-message-helper">← Message Helper</a>
    {error&&<p role="alert">{error}</p>}
    <header className={s.panel}>
      <span className={s.kicker}>TWOLUMI · {account?.mode==="test"?"PADDLE SANDBOX":"MEMBERSHIP PREVIEW"}</span>
      <h1>Membership &amp; pricing</h1>
      <p>Play games and use templates for free. Plus and Couple raise the daily limit for AI help with message drafts, conversation starters and activities for you and your partner.</p>
      <strong>Preview only. These monthly prices and limits are proposed. No real payments or renewals.</strong>
    </header>
    <section className={s.grid} aria-label="Monthly plans">
      {(Object.keys(plans) as Tier[]).map(key=><article key={key} className={s.plan} data-selected={key===selected}>
        <h2>{plans[key].name}</h2>
        <div><strong>{price(key)}</strong> USD / month</div>
        <b>Up to {plans[key].daily} AI requests per day{key==="couple"?" · shared":""}</b>
        <p>{plans[key].copy}</p>
        {key==="free"?<a href="/ai-message-helper">Use free tools →</a>:
          <button aria-pressed={key===selected} disabled={busy||current!=="free"} className={selected===key?"":s.minor}
            onClick={()=>{select(key);setDemo("start");setError("")}}>{selected===key?"Selected":"Choose"} {plans[key].name}</button>}
      </article>)}
    </section>
    <section className={s.panel} aria-labelledby="usage-heading">
      <h2 id="usage-heading">How daily limits work</h2>
      <p>All plans draw from the same pool of 100 cloud AI requests per day. If the pool runs out, AI requests pause even if you have some left. Limits reset at 00:00 UTC. Free templates and games stay available.</p>
      <p>On Couple, invite your partner with a private code. If you use 12 of your 30 requests, you have 18 left between you. Linking accounts does not share your drafts.</p>
      <a href="/ai-message-helper">Try the Message Helper</a> · <a href="/refund-policy">Refund policy</a>
    </section>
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
      {!account.email?<><h2>Log in to continue</h2>
        <p><a href="/login">Log in with your password</a> · <a href="/signup">Create an account</a></p>
      </>:<>
        <h2>{plans[current].name} · Test account</h2><p>{account.email}</p>
        {freshToken&&<details open><summary>Set or reset password (optional)</summary>
          <form onSubmit={e=>{
            e.preventDefault();
            const form=e.currentTarget;
            const password=String(new FormData(form).get("password")||"");
            void run(async()=>{
              const res=await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL+"/auth/v1/user",{
                method:"PUT",redirect:"error",headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,Authorization:"Bearer "+freshToken,"Content-Type":"application/json"},body:JSON.stringify({password})});
              if(!res.ok)throw Error("Could not set password. Try a different password or request a fresh login link.");
              form.reset();setFreshToken("");setSaved(true);
            });
          }}>
            <label>New password (8+ characters)<input required minLength={8} name="password" type="password" autoComplete="new-password"/></label>
            <button disabled={busy}>Save password</button>
          </form></details>}
        {saved&&<p role="status">Password saved. Use it next time you log in.</p>}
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

    <nav aria-label="Membership policies"><a href="/refund-policy">Refund policy</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a></nav>
  </main>
}
