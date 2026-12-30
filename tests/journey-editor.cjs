const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript')
const js=ts.transpile(fs.readFileSync('app/journey/Journal.tsx','utf8')+'\nexport {Editor,Partner}',{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX})
const m={},calls=[]
let hooks=[],i,allow=false
const react={useEffect(){},useState(x){const k=i++;if(!(k in hooks))hooks[k]=x;return [hooks[k],v=>hooks[k]=v]}}
new Function('exports','require','confirm',js)(m,k=>k==='react'?react:k.endsWith('.css')?{default:{}}:require(k),()=>allow)
const props={book:{0:{rev:'v1',note:'hello',mood:'Okay',date:new Date().toISOString()}},cloud:{pair:'testpair',received:[]},day:0,ready:true,update:(...a)=>calls.push(a)}
function render(){
 i=0
 const nodes=[]
 function visit(n){if(Array.isArray(n))n.forEach(visit);else if(n?.props){nodes.push(n);visit(n.props.children)}}
 visit(m.Editor(props));return nodes
}
const button=title=>render().find(n=>n.type==='button'&&n.props.children===title)
button('Share this entry').props.onClick()
assert.equal(calls.length,0)
allow=true
button('Share this entry').props.onClick()
assert.deepEqual(calls.pop(),['share',{day:0,rev:'v1',pair:'testpair'}])
props.book[0].shared=true
button('Stop sharing').props.onClick()
assert.equal(calls.pop()[0],'hide')
render().find(n=>n.type==='textarea').props.onChange({target:{value:'new note'}})
assert(button('Stop sharing').props.disabled)
button('Save check-in').props.onClick()
assert.deepEqual(calls.pop(),['save',{day:0,rev:'v1',mood:'Okay',note:'new note'}])
props.cloud.pair=null
assert(!button('Share this entry'))
console.log('PASS confirm, share, revoke, dirty lock, private save, disconnected UI')
props.book[0]={...props.book[0],rev:"v2",note:"remote update",shared:false}
const text=()=>render().find(n=>n.type==="textarea").props.value
assert.equal(text(),"new note")
assert(button("Save check-in").props.disabled)
button("Keep my draft").props.onClick()
button("Save check-in").props.onClick()
assert.equal(calls.pop()[1].rev,"v2")
props.book[0]={...props.book[0],rev:"v3",note:"another device"}
button("Use latest").props.onClick()
assert.equal(text(),"another device")
props.book[0]={...props.book[0],rev:"v4",note:"automatic"}
render()
assert.equal(text(),"automatic")
delete props.book[0]
render()
assert.equal(text(),"")
console.log("PASS concurrent edit protection, conflict choices, clean sync and deletion")
