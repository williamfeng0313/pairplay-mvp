"use client";
import {useState} from "react";
export default function PartnerInvite({url}:{url:string}){
 const [status,set]=useState("");
 async function invite(){
   set("");
   if(navigator.share){
     try{await navigator.share({title:"TwoLumi",text:"Play this private round with me on TwoLumi",url});return}
     catch(e){if((e as Error).name==="AbortError")return}
   }
   try{await navigator.clipboard.writeText(url);set("Private link copied. Send it only to your partner.")}
   catch{set("Select the private link above and copy it manually.")}
 }
 return <><button type="button" onClick={invite}>Invite partner</button>
 <small role="status">{status}</small></>
}
