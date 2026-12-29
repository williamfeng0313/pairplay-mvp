"use client";
import {useEffect,useState} from "react";
import {Copy,post,useLink} from "../keepsake";
import {letters} from "../open-when-letter-ideas/letters";
import s from "../keepsake.module.css";

const occasions=["you miss me","you can’t sleep","you need a little courage","we’ve had a hard day","you want to smile","the time comes"];
const date=(t:number)=>new Date(t).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});
type LetterInfo={opens:number;expires:number;occasion:number;now:number};
export default function Letter(){
  const link=useLink();
  const [occasion,setOccasion]=useState(0),[when,setWhen]=useState("");
  const [text,setText]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [info,setInfo]=useState<LetterInfo>(),[url,setUrl]=useState("");
  const [remaining,setRemaining]=useState(0);
  useEffect(()=>{
    if(!link)return;
    let live=true;
    const [id,key]=link.split(".");
    if(!key||!/^[0-9a-f]{64}$/.test(key)){setError("This letter link is incomplete.");return}
    post({action:"inspect",id}).then(r=>{if(live){setRemaining(r.opens-r.now);setInfo(r)}}).catch(e=>setError(e.message));
    return ()=>{live=false};
  },[link]);
  useEffect(()=>{
    if(!info||!info.opens)return;
    const due=Date.now()+info.opens-info.now;
    const timer=setInterval(()=>setRemaining(due-Date.now()),1000);
    return ()=>clearInterval(timer);
  },[info]);
  useEffect(()=>{
    if(location.hash)return;
    const sample=letters[Number(new URLSearchParams(location.search).get("example"))-1];
    if(sample){setText(prev=>prev||sample[1]);setOccasion(sample[2])}
  },[]);
  async function seal(){
    setBusy(true);setError("");
    try{
      const opens=when?new Date(when).getTime():0;
      if(when){
        const d=new Date(opens);
        if(!Number.isFinite(opens)||new Date(opens-d.getTimezoneOffset()*60000).toISOString().slice(0,16)!==when)throw Error("Choose a valid local time.");
      }
      if((occasion===5&&!when)||(when&&(!Number.isFinite(opens)||opens<=Date.now()||opens>Date.now()+365*86400000)))
        throw Error("Choose a future time within 365 days.");
      const raw=crypto.getRandomValues(new Uint8Array(32));
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt"]);
      const result=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(text.trim()));
      const sealed=btoa(String.fromCharCode(...iv,...new Uint8Array(result)));
      const r=await post({action:"seal",occasion,opens,sealed});
      const secret=Array.from(raw,x=>x.toString(16).padStart(2,"0")).join("");
      setUrl(location.origin+"/open-when#"+r.id+"."+secret);
      setInfo({...r,opens,occasion,now:Date.now()});setText("");
    }catch(e){setError((e as Error).message)}finally{setBusy(false)}
  }
  async function open(){
    setBusy(true);setError("");
    try{
      const [id,secret]=link!.split(".");
      const r=await post({action:"open",id});
      if(!r.sealed)throw Error("Still sealed. Try again at the opening time.");
      const bytes=Uint8Array.from(atob(r.sealed),c=>c.charCodeAt(0));
      const key=await crypto.subtle.importKey("raw",Uint8Array.from(secret.match(/../g)!,v=>parseInt(v,16)),"AES-GCM",false,["decrypt"]);
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12)},key,bytes.slice(12));
      setText(new TextDecoder().decode(plain));
    }catch(e){setError(e instanceof DOMException?"Check that you have the complete link.":(e as Error).message)}finally{setBusy(false)}
  }
  const mins=Math.ceil(remaining/60000);
  return <section data-nosnippet="" className={s.paper}>
    <div className={s.stamp} aria-hidden>♥</div>
    <span className={s.kicker}>TWO LUMI · PERSONAL POST</span>
    <h1>Open When…</h1>
    {link===null?null:url?<><h2>Your letter is sealed.</h2>
      <p>Copy this link before leaving. It includes the only key to your letter. Send it privately to your partner.</p>
      <Copy url={url}/>
      <p>{info?.opens?"Opens "+date(info.opens):"Ready to open now"} · Expires {date(info!.expires)}</p>
    </>:link?info?<><h2>Open when {occasions[info.occasion]}.</h2>
      {text?<article className={s.note}>{text}</article>:<>
        <div className={s.envelope} aria-hidden><span>♥</span></div>
        {remaining>0?<p>Sealed until {date(info.opens)} · {Math.floor(mins/1440)}d {Math.floor(mins/60)%24}h {mins%60}m left</p>:
        <button disabled={busy} onClick={open}>Open my letter</button>}</>}
      <small>Available until {date(info.expires)} on your local clock.</small>
    </>:!error&&<p>Checking the seal…</p>:<form onSubmit={e=>{e.preventDefault();seal()}}>
      <label>Choose a moment<select value={occasion} onChange={e=>setOccasion(+e.target.value)}>
        {occasions.map((o,i)=><option value={i} key={o}>Open when {o}</option>)}
      </select></label>
      <label>Your letter<textarea maxLength={2400} rows={7} required value={text} onChange={e=>setText(e.target.value)} placeholder="If I were beside you right now, I’d…"/></label>
      <small>{text.length} / 2400 · Include your name if you like.</small>
      <label>Unlock at {occasion===5?"":"(optional)"} · {Intl.DateTimeFormat().resolvedOptions().timeZone}
        <input type="datetime-local" value={when} required={occasion===5} onChange={e=>setWhen(e.target.value)}/></label>
      <p>Leave the time blank to let them decide when to open it. Scheduled letters unlock within a year. Each link lasts 30 days from unlock.</p>
      <button disabled={busy||!text.trim()}>Seal my letter</button>
      <small>Encrypted in this browser. Anyone with the full link can read it after unlock. We can’t recover a lost link.</small>
    </form>}
    {error&&<p role="alert">{error}</p>}
    {(link||url)&&<p><a href="/open-when">Write a new letter →</a></p>}
  </section>
}
