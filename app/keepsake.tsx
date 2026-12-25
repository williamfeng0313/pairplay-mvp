"use client";
import {useState,useEffect} from "react";
import s from "./keepsake.module.css";

export async function post(body:object){
  const res=await fetch("/api/keepsakes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const json=await res.json();
  if(!res.ok)throw Object.assign(Error(json.error||"Please retry."),{status:res.status});
  return json;
}
export function useLink(){
  const [link,set]=useState<string|null>(null);
  useEffect(()=>{
    set(location.hash.slice(1));
    const reload=()=>location.reload();
    window.addEventListener("hashchange",reload);
    return ()=>window.removeEventListener("hashchange",reload);
  },[]);
  return link;
}
export function Copy({url}:{url:string}){
  const [text,set]=useState("Copy private link");
  return <div className={s.copy}>
    <input aria-label="Private link" readOnly value={url} onFocus={e=>e.currentTarget.select()}/>
    <button onClick={async()=>{try{await navigator.clipboard.writeText(url);set("Copied!")}catch{set("Select the link above to copy")}}}>{text}</button>
  </div>
}
