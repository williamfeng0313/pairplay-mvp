const ts=require("typescript"),fs=require("node:fs"),assert=require("node:assert/strict");
const secret="https://twolumi.com/daily-secret-question#roomSecret";
let clipboard="",sent,canvasQuestion,drawArgs,states=[],index=0,events=[];
const react={useState(initial){let key=index++;if(!(key in states))states[key]=initial;return [states[key],v=>states[key]=v]},
useRef(){return {current:{getContext:()=>({}),toBlob:fn=>fn(new Blob(["png"]))}}},useEffect:fn=>fn()};
function load(name){
 const out={},jsx=(tag,props)=>({tag,...props});
 const js=ts.transpile(fs.readFileSync("components/"+name+".tsx","utf8"),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX});
 new Function("exports","require",js)(out,id=>id==="react"?react:id==="react/jsx-runtime"?{jsx,jsxs:jsx}:id==="@/lib/challengeCard"?{drawChallenge:(_,q,...args)=>{canvasQuestion=q;drawArgs=args}}:{trackEvent:(...e)=>events.push(e)});
 return out.default;
}
const nav={clipboard:{writeText:async text=>clipboard=text}};
Object.defineProperty(globalThis,"navigator",{value:nav,configurable:true});
(async()=>{
 const invite=load("PartnerInvite")({url:secret}).children[0].onClick;
 await invite();assert.equal(clipboard,secret);clipboard="";
 nav.share=async()=>{throw new DOMException("Dismiss","AbortError")};await invite();assert.equal(clipboard,"");
 nav.share=async data=>sent=data;await invite();assert.equal(sent.url,secret);
 const card=load("DailyCard"),props={question:"What made you smile?",mine:"Private answer",id:"roomSecret"};
 states=[];index=0;card(props);index=0;
 const button=card(props).children.find(c=>c.tag==="button");assert(!button.disabled);nav.canShare=()=>true;await button.onClick();
 assert.equal(canvasQuestion,props.question);assert(sent.files[0].name.endsWith(".png"));assert(sent.text.includes("utm_campaign=daily_question"));
 assert(!/Private answer|roomSecret/.test(JSON.stringify([sent,events,drawArgs])));
 console.log("PASS: private invite, copy fallback, canceled share, card file, no private data in public share");
})().catch(e=>{console.error(e);process.exitCode=1});
const resultSource=fs.readFileSync("components/ShareResultCard.tsx","utf8");
assert(!resultSource.includes("location."),"Do not include private room paths in shared results");
const getURL=new Function("gameSlug",resultSource.slice(resultSource.indexOf("const publicPath"),resultSource.indexOf(";",resultSource.indexOf("const pageUrl"))+1)+"return pageUrl");
for(const [slug,path] of [["partner-quiz","/couple-quiz"],["couple-compatibility","/couple-compatibility-test"],["days-together","/days-together"],["room/SECRET","/games"]]){
 const link=new URL(getURL(slug));assert.equal(link.pathname,path);assert.equal(link.host,"twolumi.com");assert(!link.href.includes("SECRET"));
}
