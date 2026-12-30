const {DatabaseSync}=require("node:sqlite"),ts=require("typescript"),fs=require("fs"),assert=require("node:assert/strict")
const {NextRequest}=require("next/server")
const db=new DatabaseSync(":memory:")
const d1={
 prepare(q){let args=[];const stmt=db.prepare(q);return {bind(...a){args=a;return this},all(){return {results:stmt.all(...args)}},run(){return {meta:stmt.run(...args)}},batch(){return stmt.columns().length?{results:stmt.all(...args)}:this.run()}}},
 batch(stmts){db.exec("BEGIN");try{const out=stmts.map(s=>s.batch());db.exec("COMMIT");return out}catch(e){db.exec("ROLLBACK");throw e}}
}
const out={}
const js=ts.transpile(fs.readFileSync("app/api/journey/route.ts","utf8"),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
new Function("exports","require",js)(out,k=>k==="@opennextjs/cloudflare"?{getCloudflareContext:()=>({env:{DAILY_DB:d1}})}:k==="@/lib/membership"?{sessionName:"session",verified:req=>{const id=req.cookies.get("session").value;return {id,email:id+"@test.com"}}}:require(k))
async function call(id,action="load",fields={},expected=200){
 const r=await out.POST(new NextRequest("https://twolumi.com/api/journey",{method:"POST",headers:{origin:"https://twolumi.com","content-type":"application/json",cookie:id?"session="+id:""},body:JSON.stringify({account:id,action,...fields})}))
 assert.equal(r.status,expected,id+" "+action);return r.json()
}
const entry={day:0,mood:"Okay",note:"private",rev:null}
const first=async id=>(await call(id)).entries[0]
const received=async id=>(await call(id)).received.length
;(async()=>{
 await call("","load",{},401)
 await call("a")
 await call("a","save",entry)
 await call("a","save",entry,409)
 await call("a","save",{...entry,account:"b"},401)
 assert.equal((await first("a")).note,"private")
 const {code}=await call("a","invite",{email:"B@test.com"})
 await call("c","join",{code},400)
 await call("b","join",{code})
 await call("b","join",{code},400)
 const {pair}=await call("a")
 assert(pair);assert.equal(await received("b"),0)
 const watch=async(id,change)=>{
   const version=(await call(id)).version
   const waiting=call(id,"watch",{version})
   await new Promise(r=>setTimeout(r,80))
   await change()
   assert.deepEqual(await waiting,{changed:true})
   assert.notEqual((await call(id)).version,version)
 }
 await call("b","watch",{version:"bad"},400)
 await call("b","watch",{version:(await call("a")).version,account:"a"},401)
 const hidden=(await call("b")).version
 await watch("a",async()=>call("a","save",{...entry,note:"private edit",rev:(await first("a")).rev}))
 assert.equal((await call("b")).version,hidden)
 const share=async id=>call(id,"share",{pair,rev:(await first(id)).rev,day:0})
 await watch("b",()=>share("a"))
 assert.equal(await received("b"),1);assert.equal(await received("c"),0)
 await call("c","delete",{day:0,rev:(await first("a")).rev},409)
 await watch("b",async()=>call("a","hide",{day:0,rev:(await first("a")).rev}))
 assert.equal(await received("b"),0)
 await share("a")
 await call("a","save",{...entry,rev:(await first("a")).rev,note:"edited"})
 assert.equal(await received("b"),0)
 await call("b","save",entry);await share("b");await share("a")
 assert.equal(await received("a"),1)
 await watch("a",()=>call("b","disconnect",{pair}))
 assert.equal(await received("a")+await received("b"),0)
 const inv=await call("c","invite",{email:"a@test.com"})
 await call("a","join",{code:inv.code})
 assert.equal(await received("c"),0)
 await call("a","share",{day:0,rev:(await first("a")).rev,pair},409)
 await call("a","delete",{day:0,rev:(await first("a")).rev})
 assert.equal(await first("a"),undefined)
 console.log("PASS live watch, private sync, conflicts, verified recipient, bidirectional sharing, revocation, editing, unlink, new partner isolation and deletion")
})()
