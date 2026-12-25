"use client";
import { useEffect, useState } from "react";

export default function DateClock(){
  const [local,setLocal]=useState("");
  const [zones,setZones]=useState<string[]>([]);
  const [zone,setZone]=useState("Europe/London");
  const [time,setTime]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    const here=Intl.DateTimeFormat().resolvedOptions().timeZone;
    setLocal(here);
    if(here==="Europe/London") setZone("America/New_York");
    setZones(["UTC",...(Intl.supportedValuesOf?.("timeZone") ?? ["America/New_York","Europe/London","Asia/Tokyo","Australia/Sydney"])]);
  },[]);
  const date=new Date(time);
  const valid=!!local && Number.isFinite(date.getTime()) && date.getHours()===Number(time.slice(11,13)) && date.getMinutes()===Number(time.slice(14,16));
  const format=(timeZone:string)=>date.toLocaleString("en-US",{timeZone,weekday:"short",month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
  const invite=valid ? "Date night? "+format(local)+" ("+local+") / "+format(zone)+" ("+zone+")" : "";
  const input={display:"block",width:"100%",minWidth:0,boxSizing:"border-box" as const,padding:12,border:"1px solid #dec9dd",borderRadius:12,fontSize:16,background:"white",color:"#382239",marginTop:6};
  return <section id="date-clock" style={{padding:"clamp(16px,4vw,32px)",margin:"24px 0",background:"#fff1f4",color:"#44213a",borderRadius:24}}>
    <h2 style={{margin:0,fontSize:25}}>One date, two time zones</h2>
    <p>Pick a time on your device’s clock. We’ll check the day and time for both of you.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,230px),1fr))",gap:16,margin:"18px 0"}}>
      <label style={{minWidth:0}}>Your time · {local}<input type="datetime-local" style={input} value={time} onChange={e=>{setTime(e.target.value);setNotice("")}} /></label>
      <label style={{minWidth:0}}>Partner’s time zone<select value={zone} style={input} onChange={e=>{setZone(e.target.value);setNotice("")}}>
        {zones.map(z=><option key={z} value={z}>{z.replaceAll("_"," ")}</option>)}
      </select></label>
    </div>
    <div aria-live="polite">{valid ? <><strong style={{display:"block",overflowWrap:"anywhere"}}>{invite}</strong>
      <button type="button" style={{background:"#77254d",color:"white",border:0,borderRadius:30,padding:"12px 20px",marginTop:14,cursor:"pointer"}} onClick={async()=>{try{await navigator.clipboard.writeText(invite);setNotice("Copied!")}catch{setNotice("Select the invitation above to copy it.")}}}>Copy invitation</button> {notice}</> : time ? "That local time is unavailable. Try another hour." : "Choose a date and time to preview your invitation."}</div>
  </section>
}
