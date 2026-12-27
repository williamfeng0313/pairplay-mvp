import {createClient} from "@supabase/supabase-js";
export function loginClient(){
  // Retain only the short-lived PKCE verifier between tabs, never access or refresh tokens.
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{
    flowType:"pkce",autoRefreshToken:false,detectSessionInUrl:false,storageKey:"tl-member",
    // Keep the exact Supabase allow-listed callback, without extra query parameters.
    experimental:{appendPkceFlowIdToRedirects:false},
    storage:{
      getItem:key=>key.endsWith("-code-verifier")?localStorage.getItem(key):null,
      setItem:(key,value)=>{if(key.endsWith("-code-verifier"))localStorage.setItem(key,value)},
      removeItem:key=>{if(key.endsWith("-code-verifier"))localStorage.removeItem(key)}
    }
  }});
}
