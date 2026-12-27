const fs=require("node:fs"),ts=require("typescript"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const store=new Map(),links=[],out={};
global.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
process.env.NEXT_PUBLIC_SUPABASE_URL="https://example.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="mock";
global.fetch=async(url,opts)=>{
  const body=JSON.parse(opts.body);
  if(String(url).includes("/otp")){
    const redirect=new URL(new URL(url).searchParams.get("redirect_to"));
    links.push([redirect.searchParams.get("sb_flow_id"),body.code_challenge]);
  }else{
    const [,challenge]=links[Number(body.auth_code)];
    assert.equal(createHash("sha256").update(body.code_verifier).digest("base64url"),challenge);
    return Response.json({error:"stop"},{status:400});
  }
  return Response.json({});
};
new Function("exports","require",ts.transpile(fs.readFileSync("lib/loginClient.ts","utf8"),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(out,require);
(async()=>{
 const auth=out.loginClient().auth;
 for(let i=0;i<2;i++)assert.equal((await auth.signInWithOtp({email:"test@example.invalid",options:{emailRedirectTo:"https://twolumi.com/membership"}})).error,null);
 assert.ok(links[0][0]&&links[0][0]!==links[1][0]);
 for(const i of [0,1]){
   const {error}=await auth.exchangeCodeForSession(String(i),{flowId:links[i][0]});
   assert.equal(error.status,400);
 }
 console.log("Two email challenges matched");
})();
