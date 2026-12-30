"use client";
import {useEffect,useState} from "react";
import s from "./journey.module.css";

const prompts=[
"What tiny thing made you think of your partner today?",
"Which part of your day would you love to show them in a photo?",
"What sound reminds you of being together?",
"When did you last feel understood, even from far away?",
"What ordinary moment would you like to repeat together?",
"What do you enjoy doing on your own while you’re apart?",
"Which small ritual helped you feel close this week?",
"How could you ask for a little extra time together this week?",
"What does a comforting message sound like to you?",
"When is it easiest for you to talk across time zones?",
"What would you like your partner to know about your busiest days?",
"What helps you feel settled while waiting for a reply?",
"How would you like to say goodnight when one of you is busy?",
"What kind of support would feel good this weekend?",
"What do you wish you could say more clearly over text?",
"How could you check what a short reply meant before guessing?",
"What would be a kind way to ask for a pause during a hard call?",
"Which topic would you rather talk about by voice?",
"What question could help you understand your partner’s week?",
"How could you tell your partner when you only want to be heard?",
"What would make it easier to reconnect after a missed call?",
"What meal would you like to make together on video?",
"Which part of your neighborhood would you show them first?",
"What would a good low-energy date look like?",
"What shared goal feels small enough to start this week?",
"What could you both look forward to without booking a trip?",
"What would you like the first hour of your next visit to feel like?",
"Which habit would you like to keep when you live closer?",
"What have you learned about yourself during your time apart?",
"Which moment from these pages would you like to carry into next month?"
];
const moods=["Missing them","Lonely","Uneasy","Okay","Connected"];
const replies=[
"Missing someone can show up in the smallest moments. You could keep one of those moments here for your next call.",
"It can feel lonely even when you love each other. Is there someone nearby you’d enjoy spending a little time with?",
"You can leave a question unanswered today. What would make the next ten minutes a little easier?",
"An ordinary day counts. One sentence about something you noticed is plenty.",
"What helped you feel close today? Leave yourself a reminder for a busier week."
];
type Entry={shared?:boolean,rev?:string,mood:string,note:string,date:string};
type Book=Record<number,Entry>;
const key="twolumi.journey.v1";
function read():Book{
 const data=JSON.parse(localStorage.getItem(key)??"{}");
 if(!data||typeof data!=="object"||Array.isArray(data)||Object.entries(data).some(([k,v])=>{
   const e=v as Entry;
   return !prompts[Number(k)]||!e||typeof e.note!=="string"||typeof e.date!=="string"||typeof e.mood!=="string";
 }))throw Error();
 return data;
}

type Cloud={version:string,account:string,email:string,pair:string|null,pending:string|null,entries:(Entry&{day:number})[],received:(Entry&{day:number})[]};
async function api(body:object,signal?:AbortSignal){
 const r=await fetch("/api/journey",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(23000)]):AbortSignal.timeout(18000)});
 if(r.status===401&&(!("account" in body)||("action" in body&&body.action==="watch")))return null;
 const data=await r.json();
 if(!r.ok)throw Error(data.error||"Sync failed. Please retry.");
 return data;
}
export default function Journal(){
 const [cloud,setCloud]=useState<Cloud|null>();
 const [error,report]=useState("");
 const [busy,wait]=useState(false);
 const [code,invite]=useState("");
 const [day,select]=useState(0);
 const [version,bump]=useState(0);
 const [offline,setOffline]=useState(false);
 useEffect(()=>{
   let alive=true;
   api({action:"load"}).then((data:Cloud|null)=>{
     if(!alive)return;
     if(data){
       const latest=[...data.entries].sort((a,b)=>b.date.localeCompare(a.date))[0];
       const next=prompts.findIndex((_,i)=>!data.entries.some(e=>e.day===i));
       if(latest)select(new Date(latest.date).toDateString()===new Date().toDateString()||next<0?latest.day:next);
     }
     setCloud(data);
   }).catch(()=>{if(alive)report("Could not load your journal. Check your connection and reload.")});
   const restored=(e:PageTransitionEvent)=>{if(e.persisted)location.reload()};
   window.addEventListener("pageshow",restored);
   return ()=>{alive=false;window.removeEventListener("pageshow",restored)};
 },[]);
 useEffect(()=>{
   if(!cloud)return;
   let alive=true;
   const lock=()=>{if(alive){setCloud(undefined);invite("");report("Your session changed. Log in again to access your journal.")}};
   const current=cloud;
   let request:AbortController|undefined,timer:number|undefined;
   let backoff=1500;
   function stop(){
     request?.abort();window.clearTimeout(timer);
   }
   async function follow(){
     if(!alive||busy||document.hidden)return;
     const controller=new AbortController();
     request=controller;
     const {signal}=controller;
     try{
       const event=offline?{changed:true}:await api({action:"watch",account:current.account,version:current.version},signal);
       if(!alive||signal.aborted)return;
       if(!event){lock();return}
       if(event.changed||offline){
         const next:Cloud|null=await api({action:"load"},signal);
         if(!alive||signal.aborted)return;
         if(!next||next.account!==current.account){lock();return}
         if(current.pending!==next.pending)invite("");
         setOffline(false);setCloud(next);
         return;
       }
       backoff=1500;
       timer=window.setTimeout(follow,100);
     }catch{
       if(!alive||signal.aborted)return;
       setOffline(true);
       timer=window.setTimeout(follow,backoff);
       backoff=Math.min(15000,backoff*2);
     }
   }
   function resume(){
     stop();
     if(document.hidden||!navigator.onLine){setOffline(true);return}
     void follow();
   }
   const channel=typeof BroadcastChannel==="undefined"?null:new BroadcastChannel("twolumi-signout");
   if(channel)channel.onmessage=lock;
   document.addEventListener("visibilitychange",resume);
   window.addEventListener("online",resume);
   window.addEventListener("offline",resume);
   resume();
   return ()=>{alive=false;stop();channel?.close();document.removeEventListener("visibilitychange",resume);window.removeEventListener("online",resume);window.removeEventListener("offline",resume)};
 },[cloud,busy,offline]);
 async function update(action:string,fields:object={}){
   if(!cloud||busy)return;
   wait(true);report("");
   try{
     if(action!=="refresh"){
       const result=await api({action,account:cloud.account,...fields});
       if(result.code)invite(result.code);
     }
     const data:Cloud|null=await api({action:"load"});
     if(!data||data.account!==cloud.account){setCloud(undefined);invite("");report("Your session changed. Log in again.");return}
     if(!data.pending||action==="refresh")invite("");
     setOffline(false);setCloud(data);bump(v=>v+1);
   }catch(e){report(e instanceof Error?e.message:"Unable to sync. Retry.")}
   finally{wait(false)}
 }
 if(cloud===null)return <LocalJournal/>;
 if(!cloud)return <section className={s.sheet}>{error?<p role="alert">{error} <a href="/login?next=journey">Log in</a> · <a href="/journey">Retry</a> · <button onClick={()=>setCloud(null)}>Use device only</button></p>:"Opening your journal…"}</section>;
 const book=Object.fromEntries(cloud.entries.map(e=>[e.day,e]));
 return <section className={s.sheet} data-clarity-mask="true">
   <div className={s.identity}>☁ &nbsp; Account journal · {cloud.email}</div>
   <p role="status">{offline?"Reconnecting… Shared entries are hidden until sync resumes.":"Auto-sync on · Only entries you choose to share are visible to your partner."}</p>

   {error&&<p role="alert">{error} <a href="/journey">Reload</a></p>}
   <fieldset disabled={busy}>
    <Editor key={day+"-"+version} {...{book,day,select,cloud:offline?{...cloud,received:[]}:cloud,update,code}} ready setBook={()=>{}}/>
   </fieldset>
   {busy&&<p role="status">Syncing…</p>}
 </section>
}
type Update=(action:string,fields?:object)=>Promise<void>;
function Partner({cloud,code,update,dirty}:{cloud:Cloud,code:string,update:Update,dirty:boolean}){
 const [target,setTarget]=useState("");
 const [input,setInput]=useState("");
 const {pair,pending,received}=cloud;
 return <div className={s.partner}>
   <button disabled={dirty} onClick={()=>update("refresh")}>Refresh journal</button>
   <details open={!!code||undefined}>
    <summary>{pair?"Partner linked · "+received.length+" shared with you":"Connect with your partner"}</summary>
    {dirty&&<p>Save your changes before updating your connection.</p>}
    <fieldset disabled={dirty}>
    {pair?<><p>Compare connection ID <b>{pair.slice(0,8)}</b> with your partner before sharing. Linking alone reveals no entries. Changes appear automatically while this page is open.</p>
      {received.map(e=><details key={e.day}><summary>Day {e.day+1} · {new Date(e.date).toLocaleDateString()}</summary><b>{prompts[e.day]}</b><p className={s.entry}>{e.mood}{"\n"}{e.note}</p></details>)}
      <button onClick={()=>confirm("End this link and revoke access to all entries in both directions? Your own entries stay saved.")&&update("disconnect",{pair})}>Unlink partner</button></>:
     <><p>Use your partner’s verified TwoLumi email. Send the one-time code privately yourself. It expires in 24 hours. Linking never shares entries automatically.</p>
      <label>Partner’s email<input type="email" autoComplete="off" value={target} onChange={e=>setTarget(e.target.value)}/></label>
      <button disabled={!target.trim()} onClick={()=>update("invite",{email:target})}>{pending?"Replace code":"Create invitation"}</button>
      {pending&&<button onClick={()=>update("disconnect",{pair:pending})}>Cancel invitation</button>}
      {code&&<label>Copy this code before leaving<input readOnly onFocus={e=>e.target.select()} value={code}/></label>}
      <label>Received a code?<input autoComplete="off" placeholder="Paste your partner’s code" value={input} onChange={e=>setInput(e.target.value.trim())}/></label>
      <button disabled={!input} onClick={()=>confirm("Link your journal with the person who gave you this code? Any outgoing invitation will be canceled.")&&update("join",{code:input})}>Accept invitation</button></>}
    </fieldset>
   </details>
 </div>
}

export function LocalJournal(){
 const [book,setBook]=useState<Book>({});
 const [day,select]=useState(0);
 const [ready,setReady]=useState(false);
 const [error,report]=useState("");
 useEffect(()=>{
   try{
    const b=read();setBook(b);
    const latest=Object.keys(b).map(Number).sort((a,z)=>b[z].date.localeCompare(b[a].date))[0];
    if(latest!==undefined){
      const next=prompts.findIndex((_,i)=>!b[i]);
      select(new Date(b[latest].date).toDateString()===new Date().toDateString()||next<0?latest:next);
    }
   }catch{report("Storage is unavailable. You can still reflect here, but changes may not save.")}
   setReady(true);
 },[]);
 return <section className={s.sheet} data-clarity-mask="true">
   <p>Device journal · <a href="/login?next=journey">Log in to sync and share</a>. Existing notes stay on this device unless you import them.</p>
   {error&&<p role="alert">{error}</p>}
   <Editor key={String(ready)+day} {...{day,book,ready,select,setBook}}/>
 </section>
}
function Editor({day,book,ready,select,setBook,cloud,update,code}:{cloud?:Cloud,update?:Update,code?:string,day:number,book:Book,ready:boolean,select:(n:number)=>void,setBook:(b:Book)=>void}){
 const latest=book[day];
 const [base,setBase]=useState(latest);
 const saved=cloud?base:latest;
 const [mood,feel]=useState(saved?.mood??"");
 const [note,write]=useState(saved?.note??"");
 const [status,say]=useState("");
 const [answer,reply]=useState("");
 const [busy,wait]=useState(false);
 const changed=!!cloud&&latest?.rev!==base?.rev;
 function acceptLatest(){
   setBase(latest);feel(latest?.mood??"");write(latest?.note??"");say("");
 }
 const dirty=note!==(saved?.note??"")||mood!==(saved?.mood??"");
 useEffect(()=>{
   if(!dirty)return;
   const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
   window.addEventListener("beforeunload",warn);
   return ()=>window.removeEventListener("beforeunload",warn);
 },[dirty]);
 if(changed&&!dirty)acceptLatest();
 function go(n:number){
   if(n!==day&&(!dirty||confirm("Discard unsaved changes and switch days?")))select(n);
 }
 function save(remove=false){
   if(remove&&!confirm(cloud?"Delete this account entry and revoke its share on all devices?":"Delete this day’s entry from this browser?"))return;
   if(update){void update(remove?"delete":"save",{day,rev:saved?.rev??null,...(remove?{}:{mood,note})});return}
   try{
     const b=read();
     if(JSON.stringify(b[day])!==JSON.stringify(saved)){say("This entry changed in another tab. Copy your note before reloading.");return}
     if(remove)delete b[day];
     else b[day]={mood,note,date:new Date().toISOString()};
     localStorage.setItem(key,JSON.stringify(b));
     setBook(b);
     if(remove){feel("");write("")}
     say(remove?"Entry deleted.":"Saved in this browser.");
   }catch{say("Could not update storage. Copy your note somewhere safe before leaving.")}
 }
 async function ask(){
   wait(true);
   try{
     const res=await fetch("/api/message-helper",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(22000),
       body:JSON.stringify({task:"talk",tone:"Warm",consent:true,text:"I want to talk to my partner about this journal prompt. "+prompts[day]})});
     const data=await res.json();
     if(!res.ok||!data.answer)throw Error();
     reply(data.answer);
   }catch{reply("AI is unavailable right now. Try this instead: “I found a question I’d love to talk about. Would you like to take turns answering it?”")}
   finally{wait(false)}
 }
 return <>
   {cloud&&update&&<Partner cloud={cloud} code={code||""} update={update} dirty={dirty}/>}
   <details><summary>Explore all 30 prompts · {Object.keys(book).length} saved</summary>
   <div className={s.grid}>{prompts.map((_,i)=><button key={i} aria-current={day===i?"step":undefined} onClick={()=>go(i)} disabled={!ready}>{i+1}{book[i]?" ✓":""}</button>)}</div></details>

   <div className={s.row}><button disabled={!day||!ready} onClick={()=>go(day-1)}>← Back</button><b>Day {day+1} / 30</b><button disabled={day===29||!ready} onClick={()=>go(day+1)}>Next →</button></div>
   <span>{["Little moments","Naming needs","Listening well","Looking ahead"][Math.min(3,Math.floor(day/7))]}</span>
   <h2>{prompts[day]}</h2>
   <fieldset disabled={!ready}><legend>How are you feeling?</legend>
   {moods.map(m=><button key={m} aria-pressed={mood===m} onClick={()=>{feel(m===mood?"":m);say("")}}>{m}</button>)}</fieldset>
   {mood&&<p className={s.hint}>{replies[moods.indexOf(mood)]}</p>}
   <label htmlFor="note">A note for yourself</label>
   <textarea id="note" disabled={!ready} value={note} onChange={e=>{write(e.target.value);say("")}} maxLength={3000} rows={5} spellCheck={false} autoComplete="off" placeholder="One moment I want to remember…"/>
   {cloud?<p>{latest?.shared?"Shared with your partner. Saving edits makes this entry private again.":"Private to your account. Saving syncs the mood and note to your devices."} Saved changes sync automatically.</p>:<p>Only saved in this browser. Anyone using this browser profile can read it, even after logout. Clearing site data erases entries. Nothing is sent to your partner.</p>}
   {changed&&dirty&&<div role="alert">
     This day changed on another device. Your draft is still here.
     <p className={s.entry}>{latest?[latest.mood,latest.note].join("\n"):"The saved entry was deleted."}</p>
     <button onClick={()=>{if(confirm("Discard your draft and load the latest version?"))acceptLatest()}}>Use latest</button>
     <button onClick={()=>{setBase(latest);say("Draft kept. Save to replace the latest entry privately.")}}>Keep my draft</button>
   </div>}
   <button className={s.save} disabled={changed||!ready||!dirty||(!note.trim()&&!mood)} onClick={()=>save()}>Save check-in</button>
   {saved&&<button disabled={changed} onClick={()=>save(true)}>Delete entry</button>}
   {cloud&&update&&saved&&cloud.pair&&<button disabled={dirty} onClick={()=>{
      if(saved.shared||confirm("Share this saved mood and note with connection "+cloud.pair?.slice(0,8)+"? They may keep a copy even if you stop sharing."))void update(saved.shared?"hide":"share",{day,rev:saved.rev,pair:cloud.pair});
   }}>{saved.shared?"Stop sharing":"Share this entry"}</button>}
   {cloud&&!saved&&!dirty&&<button onClick={()=>{
     try{
       const local=read()[day];
       if(!local){say("No device entry for this day.");return}
       if(confirm("Load this browser’s note for day "+(day+1)+" into the editor? Only import your own writing. Review it before saving to your account.")){
         feel(local.mood);write(local.note);say("Review the device entry. Save to upload a private copy. The local original will remain.");
       }
     }catch{say("Could not read device entries.")}
   }}>Import this day from device</button>}
   <p role="status">{status||(dirty?"Unsaved changes":saved?"Saved · "+new Date(saved.date).toLocaleDateString():"")}</p>
   <details><summary>Want a conversation starter?</summary>
   <p>Generate a warm opening line with Cloudflare AI. Only the public question goes into the prompt. Your mood and note are excluded from the AI request. Uses one AI request from your daily allowance.</p>
   <button disabled={busy} onClick={ask}>{busy?"Thinking…":"Ask AI for an opener"}</button>
   <p aria-live="polite">{answer}</p></details>
 </>
}

