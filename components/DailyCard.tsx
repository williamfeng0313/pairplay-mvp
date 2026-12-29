"use client";
import {useEffect,useRef,useState} from "react";
import {drawChallenge} from "@/lib/challengeCard";
import {trackEvent} from "@/lib/analytics";

export default function DailyCard({question}:{question:string}){
 const ref=useRef<HTMLCanvasElement>(null);
 const [file,setFile]=useState<File>();
 const [status,setStatus]=useState("");
 useEffect(()=>{
   const canvas=ref.current,ctx=canvas?.getContext("2d");
   if(!canvas||!ctx)return;
   let active=true;
   drawChallenge(ctx,question,"DAILY CHALLENGE","Take a guess. Then ask your partner.",question.length%4,"twolumi.com/daily-secret-question");
   canvas.toBlob(b=>{if(!active)return;if(b)setFile(new File([b],"twolumi-challenge.png",{type:"image/png"}));else setStatus("Save the preview with a long press.")});
   return ()=>{active=false};
 },[question]);
 function save(){
   if(!file)return;
   const link=document.createElement("a");link.href=URL.createObjectURL(file);link.download=file.name;link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),10000);
   trackEvent("share_card_save",{game:"daily_question",method:"download"});
 }
 async function share(){
   if(!file)return;
   try{
     if(navigator.canShare?.({files:[file]})&&navigator.share){
       await navigator.share({files:[file],text:"Try a question for two: https://twolumi.com/daily-secret-question?utm_source=share&utm_medium=referral&utm_campaign=daily_question"});
       trackEvent("share_card_share",{game:"daily_question",method:"native"});return;
     }
   }catch(e){if((e as Error).name==="AbortError")return}
   save();setStatus("Share the saved image from your device.");
 }
 return <details style={{marginTop:18}}>
   <summary style={{cursor:"pointer",fontWeight:700}}>Share a daily challenge card</summary>
   <p>Only the question appears on the card. Your answers and private invitation stay out of it.</p>
   <canvas ref={ref} width={1080} height={1620} aria-label="Question card preview" style={{width:"100%",maxWidth:310,height:"auto",display:"block",margin:"16px auto",borderRadius:18}}/>
   <button type="button" disabled={!file} onClick={share}>Share card</button>{" "}
   <button type="button" disabled={!file} onClick={save}>Save image</button>
   <p role="status">{status}</p>
 </details>
}
