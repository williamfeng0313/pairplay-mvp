"use client";

import {useEffect,useState} from "react";
import {loginClient} from "@/lib/loginClient";
import s from "./login.module.css";

export default function AccountForm({signup=false}:{signup?:boolean}){
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [link,setLink]=useState(false);
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    let alive=true;
    async function check(){
      const res=await fetch("/api/account",{cache:"no-store"});
      if((await res.json()).signedIn&&alive)location.replace(new URLSearchParams(location.search).get("next")==="journey"?"/journey":"/membership");
    }
    void check().catch(()=>{});
    return ()=>{alive=false};
  },[]);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(busy)return;
    setBusy(true);setError("");
    try{
      const auth=loginClient().auth;
      const address=email.trim(),emailRedirectTo="https://twolumi.com/membership";
      if(link){
        const {error}=await auth.signInWithOtp({email:address,options:{shouldCreateUser:false,emailRedirectTo}});
        if(error)setError("Could not send a link. Check your address or try again later.");
        else setSent(true);
        return;
      }
      const {data,error}=signup?await auth.signUp({email:address,password,options:{emailRedirectTo}}):
        await auth.signInWithPassword({email:address,password});
      if(error){
        setError(error.status===429?"Too many attempts. Please wait and try again.":signup?"Could not sign up. Check the email and use a stronger password.":error.code==="email_not_confirmed"?"Confirm your email before logging in.":"Check your email and password or use the email link below.");
        return;
      }
      if(!data.session){setSent(true);return}
      const res=await fetch("/api/membership",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"session",token:data.session.access_token})});
      if(!res.ok){setError("Session could not start. Please try again.");return}
      location.replace(new URLSearchParams(location.search).get("next")==="journey"?"/journey":"/membership");
    }catch{setError("Couldn’t connect. Please try again.")}
    finally{setBusy(false)}
  }
  return <main className={s.wrap} data-clarity-mask="true">
    <section className={s.card}>
      <span className={s.tag}>TWOLUMI · ACCOUNT</span>
      <h1>{sent?"Check your inbox":signup?"Create your account":"Welcome back"}</h1>
      {sent?<><p role="status">If eligible, you’ll receive a link at <strong>{email}</strong>. Open it in this browser to finish signing in. Check spam if it doesn’t arrive.</p>
        <button onClick={()=>setSent(false)}>Use another email</button></>:<>
        <p>{signup?"Verify your email once, then log in with your password.":link?"Open the link in this browser to sign in and set a password.":"Log in with your email and password."}</p>
        <form onSubmit={submit}>
          <label htmlFor="account-email">Email address</label>
          <input id="account-email" value={email} onChange={e=>setEmail(e.target.value)} disabled={busy} type="email" autoComplete="username" placeholder="you@example.com" required maxLength={254}/>
          {!link&&<><label htmlFor="account-password">Password</label>
          <input id="account-password" type="password" autoComplete={signup?"new-password":"current-password"} required minLength={signup?8:1} value={password} disabled={busy} onChange={e=>setPassword(e.target.value)}/>
          {signup&&<small>Use at least 8 characters.</small>}</>}
          <button disabled={busy}>{busy?"Please wait…":signup?"Create account":link?"Send login link":"Log in"}</button>
          {error&&<p role="alert">{error}</p>}
        </form>
        {!signup&&<button className={s.alt} type="button" disabled={busy} onClick={()=>{setPassword("");setError("");setLink(!link)}}>{link?"Use password":"Forgot or never set a password? Email me a link"}</button>}
        <p>{signup?"Already have an account?":"New to TwoLumi?"} <a href={signup?"/login":"/signup"}>{signup?"Log in":"Sign up"}</a></p>
      </>}
      <small>We use Supabase for email verification. <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></small>
    </section>
    <a href="/">← Continue without an account</a>
  </main>
}
