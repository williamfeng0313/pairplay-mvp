const fs=require("node:fs"),ts=require("typescript"),assert=require("node:assert/strict");
const source=fs.readFileSync("app/membership/Membership.tsx","utf8");
const js=ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX});
async function check(fail){
  let effect,flow,events=0;
  const requests=[],location={href:"https://twolumi.com/membership?code=sample&sb_flow_id=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"};
  const mocks={
    react:{useEffect:f=>effect=f,useState:x=>[x,()=>{}]},
    "react/jsx-runtime":{jsx:()=>null,jsxs:()=>null},
    "@/lib/plans":{plans:{free:{},plus:{},couple:{}},price:()=>""},
    "@/lib/loginClient":{loginClient:()=>({auth:{exchangeCodeForSession:async(code,opts)=>{
      flow=opts?.flowId;
      return {data:{session:fail?null:{access_token:"fake"}},error:fail};
    }}})}
  };
  const out={};
  new Function("exports","require","location","history","window","fetch",js)(out,id=>mocks[id]||{default:{}},location,
    {replaceState:(_,__,path)=>location.href=path},{dispatchEvent:()=>events++},
    async(_,req)=>{requests.push(JSON.parse(req.body).action);return {ok:true,json:async()=>({mode:"test"})}});
  out.default();effect();await new Promise(setImmediate);
  assert.equal(location.href,"/membership");
  assert.equal(flow,"a".repeat(32));
  assert.deepEqual(requests,fail?["status"]:["session","status"]);
  assert.ok(events>0);
}
check(false).then(()=>check(true)).then(()=>console.log("Login return OK"));
