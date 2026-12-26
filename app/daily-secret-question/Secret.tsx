"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import s from "../together.module.css";

type Room = {question:string; today?:number; id?:string; expires?:number; role?:"owner"|"guest"; mine?:string; theirs?:string};
const last = "tl-secret-last";
function deviceKey(){
  const name="tl-secret-browser";
  const value=localStorage.getItem(name) || crypto.randomUUID();
  localStorage.setItem(name,value);
  return value;
}
async function request(data:object):Promise<Room>{
  const response=await fetch("/api/daily-secret",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,key:deviceKey()})});
  const body=await response.json();
  if(!response.ok) throw new Error(body.error || "Please try again.");
  return body;
}
export default function Secret({ children }: { children: React.ReactNode }){
  const [room,setRoom]=useState<Room>();
  const [answer,setAnswer]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [recent,setRecent]=useState("");
  const [expired,setExpired]=useState(false);
  const waiting=room?.role==="owner" && !room.mine;
  const url=room?.id ? location.origin+"/daily-secret-question#"+room.id : "";
  useEffect(()=>{
    let live=true;
    const id=location.hash.slice(1);
    const reload=()=>location.reload();
    window.addEventListener("hashchange",reload);
    request(id?{action:"read",id}:{action:"today"}).then(r=>{
      if(!live)return;
      setRoom(r);
      if(!id){
        const [prev,until]=(localStorage.getItem(last)||"").split(":");
        if(Number(until)>Date.now()) setRecent(prev);
      }
    }).catch(e=>{if(live)setError(e.message)});
    return ()=>{live=false;window.removeEventListener("hashchange",reload)};
  },[]);
  useEffect(()=>{
    if(!room?.expires)return;
    const timer=setTimeout(()=>setExpired(true),Math.max(0,room.expires-Date.now()));
    return ()=>clearTimeout(timer);
  },[room?.expires]);
  useEffect(()=>{
    if(!waiting||expired)return;
    const poll=setInterval(async()=>{
      if(document.hidden)return;
      try{
        const r=await request({action:"read",id:room?.id});
        if(r.mine)setRoom(r);
        setError("");
      }catch(e){setError((e as Error).message)}
    },15000);
    return ()=>clearInterval(poll);
  },[waiting,room?.id,expired]);
  async function submit(){
    if(!room||busy)return;
    setBusy(true);setError("");
    try{
      const r=await request({action:room.id?"answer":"create",id:room.id,today:room.today,answer});
      history.replaceState(null,"","#"+r.id);
      setRoom(r);setAnswer("");setNotice("");
      localStorage.setItem(last,r.id+":"+r.expires);
    }catch(e){setError((e as Error).message)}
    finally{setBusy(false)}
  }
  return <main className={s.wrap}>
    <Link href="/">← TwoLumi</Link>
    <section data-nosnippet="" className={s.sheet}>
      <p className={s.tag}>01 + 01 · PRIVATE REVEAL</p>
      <h1>Daily Secret Question</h1>
      {expired?<p>This round has expired.</p>:room?<>
        <h2>{room.question}</h2>
        {room.mine?<div className={s.answers}>
          <article><b>Your answer</b><p>{room.mine}</p></article>
          <article><b>Their answer</b><p>{room.theirs}</p></article>
        </div>:waiting?<>
          <p>Your answer is locked. Send this link privately. The first person to answer gets the second seat.</p>
          <input aria-label="Invitation link" onFocus={e=>e.target.select()} readOnly value={url}/>
          <button onClick={async()=>{try{await navigator.clipboard.writeText(url);setNotice("Invitation copied.")}catch{setNotice("Select the link above to copy it.")}}}>Copy invitation</button>
          <p role="status">{notice} Waiting for your partner… This page checks every 15 seconds.</p>
        </>:<form onSubmit={e=>{e.preventDefault();submit()}}>
          <p>{room.id?"Your partner has answered. Submit yours to reveal both.":"Answer first, then invite your partner. Both replies stay hidden until the second answer is in."}</p>
          <label>Your answer<textarea rows={4} required maxLength={500} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="A little thing I’ve been thinking about…"/></label>
          <small>{answer.length}/500 · Answers cannot be edited.</small>
          <button disabled={busy||!answer.trim()}>{busy?"Saving…":room.id?"Lock & reveal both":"Lock my answer & get link"}</button>
        </form>}
        <small>{room.expires?"Closes "+new Date(room.expires).toLocaleString():"New question at midnight UTC · Invitations last 48 hours."} Return in this browser. Each partner needs a separate browser or device. Replies are stored on our server. Avoid sensitive details.</small>
        {recent&&<p><a href={"#"+recent}>Reopen your last round →</a></p>}
      </>:!error&&<p>Opening your question…</p>}
      {error&&<p role="alert">{error} <button onClick={()=>location.reload()}>Retry</button></p>}
      {(room?.id||error)&&<p><a href="/daily-secret-question">Start a new round</a></p>}
    </section>
    <Link href="/next-hug">Count down to your next hug →</Link>
    {children}
  </main>
}
