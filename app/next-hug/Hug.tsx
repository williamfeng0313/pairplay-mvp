"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import s from "../together.module.css";

const storage="tl-next-hug";
function localInput(t:number){
  return new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16);
}
function saveCard(label:string,date:string){
  const canvas=document.createElement("canvas");
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext("2d")!;
  const bg=ctx.createLinearGradient(0,0,1080,1350);
  bg.addColorStop(0,"#ffe4e2");bg.addColorStop(1,"#dbd6ff");
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
  ctx.textAlign="center";
  ctx.fillStyle="#44244b";
  ctx.font="bold 44px Georgia";ctx.fillText("TwoLumi",540,155);
  ctx.font="bold 60px Georgia";ctx.fillText("Our next hug",540,350);
  for(const [x,color] of [[455,"#e24e78"],[625,"#7351d2"]] as const){
    ctx.strokeStyle=color;ctx.lineWidth=18;ctx.beginPath();ctx.arc(x,565,137,0,2*Math.PI);ctx.stroke();
  }
  ctx.font="bold 88px Arial";ctx.fillText(label,540,895,950);
  ctx.font="40px Arial";ctx.fillText(date,540,992,960);
  ctx.font="30px Arial";ctx.fillText("twolumi.com/next-hug",540,1220);
  const a=document.createElement("a");a.href=canvas.toDataURL();a.download="our-next-hug.png";a.click();
}
export default function Hug({ children }: { children: React.ReactNode }){
  const [target,setTarget]=useState(0),[now,setNow]=useState(0);
  const [input,setInput]=useState(""),[zone,setZone]=useState("");
  const [notice,setNotice]=useState(""),[editing,setEditing]=useState(true);
  const [shared,setShared]=useState(false);
  useEffect(()=>{
    function load(){
      setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
      const hash=location.hash.slice(1);
      let saved="";
      try{saved=localStorage.getItem(storage)||""}catch{}
      const t=Number(hash||saved);
      setNotice("");
      if(Number.isSafeInteger(t)&&t>0&&t<253402214400000){
        setTarget(t);setInput(localInput(t));setEditing(false);setShared(!!hash);
      }else{
        setEditing(true);setTarget(0);setInput("");setShared(false);
        if(hash)setNotice("That countdown link is invalid. Choose a date below.");
      }
      setNow(Date.now());
    }
    load();window.addEventListener("hashchange",load);
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>{clearInterval(timer);window.removeEventListener("hashchange",load)};
  },[]);
  function save(t:number){
    setTarget(t);setEditing(false);setShared(false);setNow(Date.now());
    history.replaceState(null,"",location.pathname);
    try{localStorage.setItem(storage,String(t));setNotice("Saved on this browser.")}catch{setNotice("Storage unavailable. Keep the link to reopen it.")}
  }
  const seconds=Math.max(0,Math.ceil((target-now)/1000));
  const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  const date=new Date(target).toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
  const url=target?location.origin+"/next-hug#"+target:"";
  return <main className={s.wrap}>
    <Link href="/">← TwoLumi</Link>
    <section data-nosnippet="" className={s.sheet}>
      <p className={s.tag}>TWO PLACES · ONE MOMENT</p>
      <h1>Our Next Hug</h1>
      {editing?<form onSubmit={e=>{
        e.preventDefault();const t=new Date(input).getTime();
        if(!Number.isFinite(t)||t<=Date.now()||localInput(t)!==input){setNotice("Choose a valid future time in your time zone.");return}
        save(t);
      }}>
        <p>When will you see each other again? Use your local time. Your partner’s link will show the same moment in their time zone.</p>
        <label>Meeting time · {zone}<input type="datetime-local" required max="9999-12-30T23:59" value={input} onChange={e=>setInput(e.target.value)}/></label>
        <button>Start countdown</button>
        {target>0&&<button type="button" className={s.light} onClick={()=>{setEditing(false);setNotice("")}}>Cancel</button>}
      </form>:<>
        <h2>{seconds?date:"It’s hug time!"}</h2>
        <div className={s.clock}>{values.map((v,i)=><div key={i}><b>{String(v).padStart(2,"0")}</b>{["Days","Hours","Min","Sec"][i]}</div>)}</div>
        <p>{seconds?"":"Planned for "+date+" · "}{zone}</p>
        {shared&&<button className={s.light} onClick={()=>save(target)}>Save on this browser</button>}
        <button onClick={async()=>{try{await navigator.clipboard.writeText(url);setNotice("Link copied. Share it with your partner.")}catch{setNotice(url)}}}>Copy countdown link</button>
        <button className={s.light} onClick={()=>saveCard(seconds?values[0]+"d "+values[1]+"h "+values[2]+"m left":"It’s hug time!",date)}>Download card</button>
        <button className={s.light} onClick={()=>{setEditing(true);setInput(localInput(target));setNotice("")}}>Change date</button>
        <small>Links contain only the meeting time. If plans change, send a new link.</small>
      </>}
      <p role="status">{notice}</p>
    </section>
    <Link href="/daily-secret-question">Try today’s secret question →</Link>
    {children}
  </main>
}
