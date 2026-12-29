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
type Entry={mood:string,note:string,date:string};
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

export default function Journal(){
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
   {error&&<p role="alert">{error}</p>}
   <Editor key={String(ready)+day} {...{day,book,ready,select,setBook}}/>
 </section>
}
function Editor({day,book,ready,select,setBook}:{day:number,book:Book,ready:boolean,select:(n:number)=>void,setBook:(b:Book)=>void}){
 const saved=book[day];
 const [mood,feel]=useState(saved?.mood??"");
 const [note,write]=useState(saved?.note??"");
 const [status,say]=useState("");
 const [answer,reply]=useState("");
 const [busy,wait]=useState(false);
 const dirty=note!==(saved?.note??"")||mood!==(saved?.mood??"");
 useEffect(()=>{
   if(!dirty)return;
   const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
   window.addEventListener("beforeunload",warn);
   return ()=>window.removeEventListener("beforeunload",warn);
 },[dirty]);
 function go(n:number){
   if(n!==day&&(!dirty||confirm("Discard unsaved changes and switch days?")))select(n);
 }
 function save(remove=false){
   if(remove&&!confirm("Delete this day’s entry from this browser?"))return;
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
   <p>Only saved in this browser. Anyone using this browser profile can read it, even after logout. Clearing site data erases entries. Nothing is sent to your partner.</p>
   <button className={s.save} disabled={!ready||!dirty||(!note.trim()&&!mood)} onClick={()=>save()}>Save check-in</button>
   {saved&&<button onClick={()=>save(true)}>Delete entry</button>}
   <p role="status">{status||(dirty?"Unsaved changes":saved?"Saved · "+new Date(saved.date).toLocaleDateString():"")}</p>
   <details><summary>Want a conversation starter?</summary>
   <p>Generate a warm opening line with Cloudflare AI. Only the public question goes into the prompt. Your mood and note stay here. Uses one AI request from your daily allowance.</p>
   <button disabled={busy} onClick={ask}>{busy?"Thinking…":"Ask AI for an opener"}</button>
   <p aria-live="polite">{answer}</p></details>
 </>
}

