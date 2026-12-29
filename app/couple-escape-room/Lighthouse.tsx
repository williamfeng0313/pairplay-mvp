"use client";
import {useState,useEffect,useRef} from "react";
import PartnerInvite from "@/components/PartnerInvite";
import {post,useLink} from "../keepsake";
import s from "../keepsake.module.css";
type Room={invite?:boolean;waiting?:boolean;done?:boolean;elapsed?:number;started?:number;now?:number;
  stage:number;role:string;name:string;story:string;clue:string;hint:string;ready:boolean;other:boolean;wrong:boolean};
function key(){
  const name="tl-lantern-player";
  const v=localStorage.getItem(name)||crypto.randomUUID();
  localStorage.setItem(name,v);return v;
}
function clock(ms:number){
  const sec=Math.floor(Math.max(0,ms)/1000);
  return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
}
export default function Lighthouse(){
  const id=useLink();
  const [room,setRoom]=useState<Room>();
  const [guess,setGuess]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [time,setTime]=useState(0);
  const seq=useRef(0);
  async function act(action:string){
    const turn=++seq.current;
    setBusy(true);setError("");
    try{
      const r=await post({id,action,key:key(),guess,stage:room?.stage});
      if(action==="create"){location.replace("/couple-escape-room#"+r.id);return}
      if(r.stage!==room?.stage||r.ready)setGuess("");
      if(turn===seq.current)setRoom(r);
    }catch(e){setError((e as Error).message)}finally{setBusy(false)}
  }
  const stop=room?.done||room?.invite||busy;
  useEffect(()=>{
    if(!id||stop)return;
    let live=true;
    async function read(){
      if(document.hidden)return;
      const turn=++seq.current;
      try{
        const r=await post({action:"read",id,key:key()});
        if(live&&turn===seq.current){
          setRoom(old=>old?.stage===r.stage&&old?.wrong?{...r,wrong:true}:r);
          setError("");
        }
      }catch(e){if(live&&turn===seq.current){
          setError((e as Error).message);
          if([400,403,404].includes((e as {status:number}).status)){clearInterval(timer);setRoom(undefined)}
        }}
    }
    read();const timer=setInterval(read,5000);
    return ()=>{live=false;clearInterval(timer)};
  },[id,stop]);
  useEffect(()=>{
    if(!room?.started)return;
    const start=Date.now()-(room.now!-room.started);
    setTime(Date.now()-start);
    const timer=setInterval(()=>setTime(Date.now()-start),1000);
    return ()=>clearInterval(timer);
  },[room?.started,room?.now]);
  return <section data-nosnippet="" className={s.tower}>
    <div className={s.sky} aria-hidden><i/><span>✦</span></div>
    <span className={s.kicker}>COUPLE ESCAPE ROOM · 01</span>
    <h1>The Last Lighthouse</h1>
    {id===null?null:!id||room?.invite?<><p>A storm split your crew. One of you has the ship’s log. The other has the lighthouse keys. Can you bring the light back?</p>
      <p>Five locks · Two browsers · One shared timer</p>
      <button disabled={busy} onClick={()=>act(id?"join":"create")}>{id?"Join as Keeper":"Create a room"}</button>
      <small>Call or message each other to trade clues. Both players must enter the correct code. Rooms close after 24 hours.</small>
    </>:!room?!error&&<p>Finding the lighthouse…</p>:room.waiting?<><h2>Waiting for your Keeper</h2>
      <p>Send this link privately. Your partner must open it in another browser and tap Join. The clock starts when they do.</p>
      <input aria-label="Private link" readOnly value={location.origin+location.pathname+location.hash} onFocus={e=>e.currentTarget.select()}/><PartnerInvite url={location.origin+location.pathname+location.hash}/><small>Keep this tab or bookmark the link. Stay in this browser to resume.</small>
    </>:room.done?<><h2>The light is back!</h2><p>The beam sweeps over the bay. Two shadows meet at the pier.</p>
      <div className={s.result}>5 / 5 locks · {clock(room.elapsed!)}</div>
      <button disabled={busy} onClick={()=>act("create")}>Play again with new codes</button>
    </>:<>
      <div className={s.meter}><b>{room.role}</b><span>Lock {room.stage+1} / 5</span><time>{clock(time)}</time></div>
      <progress value={room.stage} max={5}/>
      <h2>{room.name}</h2><p>{room.story}</p>
      <div className={s.clue}><b>YOUR CLUE</b><p>{room.clue}</p></div>
      <details key={room.stage}><summary>Need a hint?</summary><p>{room.hint}</p></details>
      {room.ready?<p role="status">Correct! Waiting for your partner’s code…</p>:<form onSubmit={e=>{e.preventDefault();act("solve")}}>
        <label>Enter the shared code<input autoComplete="off" maxLength={12} required value={guess} onChange={e=>setGuess(e.target.value)}/></label>
        <button disabled={busy||!guess.trim()}>Try the lock</button>
        {room.wrong&&<p role="alert">Still locked. Compare your clues and try again.</p>}
        {room.other&&<p>Your partner is ready.</p>}
      </form>}
      <small>Progress refreshes every five seconds. Stay in this browser.</small>
    </>}
    {error&&<p role="alert">{error}</p>}
    {id&&<p><a href="/couple-escape-room">Start a different room →</a></p>}
  </section>
}
