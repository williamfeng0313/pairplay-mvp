const {DatabaseSync}=require('node:sqlite'),ts=require('typescript'),fs=require('fs'),assert=require('node:assert/strict');
const {NextRequest}=require('next/server');
const db=new DatabaseSync(':memory:');
const d1={prepare(sql){let args=[];const stmt=db.prepare(sql);return {bind(...v){args=v;return this},run(){return {meta:stmt.run(...args)}},first(key){return stmt.get(...args)?.[key]??null},all(){return {results:stmt.all(...args)}}}}}
const user=id=>({id,email:id+'@example.com',email_confirmed_at:id==='pending'?null:'confirmed'})
const mockAuth={getUser:async id=>({data:{user:user(id)}}),verifyOtp:async()=>({data:{session:{access_token:'a',expires_in:600},user:user('a')}})}
const cache={}
function load(file){
 if(cache[file])return cache[file]
 const exports=cache[file]={};const src=ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
 new Function('exports','require',src)(exports,id=>id==='@opennextjs/cloudflare'?{getCloudflareContext:()=>({env:{DAILY_DB:d1}})}:id==='@supabase/supabase-js'?{createClient:()=>({auth:mockAuth})}:id.startsWith('@/')?load(id.slice(2)+'.ts'):id==='./plans'?load('lib/plans.ts'):require(id));return exports
}
const {POST}=load('app/api/membership/route.ts')
const {memberBudget}=load('lib/membership.ts')
const request=(id,body)=>new NextRequest('https://twolumi.com/api/membership',{method:'POST',headers:{origin:'https://twolumi.com','content-type':'application/json',cookie:id?'__Host-tl-member='+id:''},body:JSON.stringify(body)})
const send=(id,action,data={})=>POST(request(id,{action,...data}))
const read=async(...args)=>(await send(...args)).json()
const budget=id=>memberBudget(request(id,{}),d1)
let tx,sub
global.fetch=async(url,opt)=>{
 assert(url.startsWith('https://sandbox-api.paddle.com/'))
 if(url.endsWith('/transactions')){
 const b=JSON.parse(opt.body)
 tx={id:'txn_test',status:'draft',custom_data:b.custom_data,items:[{quantity:1,price:{id:b.items[0].price_id,unit_price:{amount:'799',currency_code:'USD'},billing_cycle:{interval:'month',frequency:1}}}]}
 }
 return Response.json({data:url.includes('/subscriptions/')?sub:tx})
}
;(async()=>{
 process.env.MEMBERSHIP_MODE='off'
 assert.equal((await read(null,'status')).mode,'preview')
 assert.equal((await send('a','checkout',{tier:'plus'})).status,403)
 Object.assign(process.env,{MEMBERSHIP_MODE:'sandbox',PADDLE_TEST_KEY:'fake_sdbx',PADDLE_TEST_CLIENT:'test_dummy',PADDLE_TEST_PLUS:'pri_plus',PADDLE_TEST_COUPLE:'pri_couple',NEXT_PUBLIC_SUPABASE_URL:'mock',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'mock'})
 for(const id of [null,'pending'])assert.equal((await send(id,'checkout',{tier:'plus'})).status,401)
 assert.match((await send(null,'verify',{email:'a@example.com',code:'123456'})).headers.get('set-cookie'),/HttpOnly/)
 const okFetch=global.fetch
 global.fetch=async()=>Response.json({error:{code:'forbidden',detail:'private'}},{status:403})
 const denied=await send('a','checkout',{tier:'couple'})
 assert.equal(denied.status,502)
 const msg=(await denied.json()).error
 assert.match(msg,/paddle_403_forbidden/)
 assert.doesNotMatch(msg,/private/)
 global.fetch=okFetch
 assert.equal((await read('a','checkout',{tier:'couple'})).txn,'txn_test')
 assert.equal(await budget('a'),null)
 Object.assign(tx,{status:'completed',subscription_id:'sub_demo',customer_id:'ctm_demo'})
 sub={id:'sub_demo',customer_id:'ctm_demo',items:tx.items,status:'active',current_billing_period:{ends_at:new Date(Date.now()+86400000).toISOString()}}
 assert.deepEqual(await budget('a'),{id:'a',limit:30})
 const {code}=await read('a','invite')
 assert.equal((await send('b','join',{code})).status,200)
 assert.equal((await send('c','join',{code})).status,400)
 assert.deepEqual(await budget('b'),await budget('a'))
 assert.equal((await send('b','portal')).status,400)
 sub.status='canceled';assert.equal(await budget('b'),null)
 sub.status='active';sub.current_billing_period.ends_at='2000-01-01';assert.equal(await budget('a'),null)
 sub.current_billing_period.ends_at=new Date(Date.now()+86400000).toISOString()
 tx.custom_data.tier='plus';assert.equal(await budget('a'),null)
 tx.items[0].price.id='pri_plus';tx.items[0].price.unit_price.amount='499';assert.equal((await budget('a')).limit,15);assert.equal(await budget('b'),null)
 console.log('PASS preview, auth, sandbox, amount, paid period, expiration, cancellation, single-use partner seat and quota')
})().catch(e=>{console.error(e);process.exit(1)})
