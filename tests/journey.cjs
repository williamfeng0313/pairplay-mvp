const assert=require("node:assert/strict"),ts=require("typescript"),fs=require("fs")
const src=fs.readFileSync("app/journey/Journal.tsx","utf8")
const code=ts.transpile(src,{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
let hooks=[],i,store={},effects=[],sent,allow=true
const react={useState(v){let k=i++;if(!(k in hooks))hooks[k]=v;return [hooks[k],x=>hooks[k]=x]},useEffect(fn,deps){if(!deps.length)effects.push(fn)}}
const m={}
new Function("exports","require","localStorage","fetch","confirm",code)(m,id=>id==="react"?react:id.endsWith(".css")?{default:{}}:require(id),{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},async(url,opt)=>{sent=JSON.parse(opt.body);return Response.json({answer:"ok"})},()=>allow)
function render(c,props){i=0;const nodes=[];function visit(n){if(Array.isArray(n))n.forEach(visit);else if(n?.props){nodes.push(n);visit(n.props.children)}}visit(c(props));return nodes}
function load(){hooks=[];effects=[];render(m.LocalJournal);effects[0]();const ed=render(m.LocalJournal).find(n=>typeof n.type==="function");hooks=[];return ()=>render(ed.type,ed.props)}
;(async()=>{
let page=load()
const btn=label=>page().find(n=>n.type==="button"&&n.props.children===label).props.onClick
const note=()=>page().find(n=>n.type==="textarea").props
assert.equal(page().filter(n=>n.props["aria-current"]!==undefined||Array.isArray(n.props.children)&&n.type==="button").length,30)
btn("Lonely")();note().onChange({target:{value:"PRIVATE_TEST"}})
await btn("Ask AI for an opener")()
assert(!/PRIVATE_TEST|Lonely/.test(JSON.stringify(sent)))
btn("Save check-in")()
page=load();assert.equal(note().value,"PRIVATE_TEST")
allow=false;btn("Delete entry")();page=load();assert.equal(note().value,"PRIVATE_TEST")
allow=true;btn("Delete entry")();page=load();assert.equal(note().value,"")
console.log("PASS 30 prompts, private AI payload, save, restore and confirmed deletion")
})()
