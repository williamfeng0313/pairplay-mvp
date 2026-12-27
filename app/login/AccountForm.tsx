"use client";

import {useEffect,useState} from "react";
import {loginClient} from "@/lib/loginClient";
import s from "./login.module.css";

export default function AccountForm({signup=false}:{signup?:boolean}){
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    let alive=true;
    async function check(){
      const res=await fetch("/api/account",{cache:"no-store"});
      if((await res.json()).signedIn&&alive)location.replace("/membership");
    }
    void check().catch(()=>{});
    return ()=>{alive=false};
  },[]);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(busy)return;
    setBusy(true);setError("");
    try{
      const result=await loginClient().auth.signInWithOtp({
        email:email.trim(),options:{shouldCreateUser:signup,emailRedirectTo:"https://twolumi.com/membership"}
      });
      if(result.error){
        setError(result.error.status===429?"Email limit reached. Please try again later.":"Couldn’t send the link. Check your email address and beta access.");
      }else setSent(true);
    }catch{setError("Couldn’t connect. Please try again.")}
    finally{setBusy(false)}
  }
  return <main className={s.wrap} data-clarity-mask="true">
    <section className={s.card}>
      <span className={s.tag}>TWOLUMI · ACCOUNT BETA</span>
      <h1>{sent?"Check your inbox":signup?"Create your account":"Welcome back"}</h1>
      {sent?<><p role="status">If eligible, you’ll receive a link at <strong>{email}</strong>. Open it in this browser to finish signing in. Check spam if it doesn’t arrive.</p>
        <button onClick={()=>setSent(false)}>Use another email</button></>:<>
        <p>{signup?"Sign up free with your email. No password or payment required.":"Log in with the email you used to sign up. We’ll send you a one-time link."}</p>
        <p className={s.note}>Email access is currently limited to project team members. Everyone can use the free tools without signing in.</p>
        <form onSubmit={submit}>
          <label htmlFor="account-email">Email address</label>
          <input id="account-email" value={email} onChange={e=>setEmail(e.target.value)} disabled={busy} type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/>
          <button disabled={busy}>{busy?"Sending…":signup?"Send sign-up link":"Send login link"}</button>
          {error&&<p role="alert">{error}</p>}
        </form>
        <p>{signup?"Already have an account?":"New to TwoLumi?"} <a href={signup?"/login":"/signup"}>{signup?"Log in":"Sign up"}</a></p>
      </>}
      <small>We use Supabase for email verification. <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></small>
    </section>
    <a href="/">← Continue without an account</a>
  </main>
}
