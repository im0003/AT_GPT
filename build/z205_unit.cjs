const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf('  var DkKey ='),b=s.indexOf('  function DkBox()');
if(a<0||b<0)throw new Error("dk block");
const st={};
const calls=[];
class d0{constructor(o){this.baseUrl=o.baseUrl;this.appKey=o.appKey}_fetch(e){calls.push(["fetch",e]);return Promise.resolve("F")}call(e,n,a){calls.push(["call",e,n]);return Promise.resolve({ok:1})}async candles(){return []}}
const ue=(k,d)=>{try{const v=JSON.parse(st[k]);return v==null?d:v}catch{return d}};
const fh=()=>({});
const f=new Function("d0","ue","fh",s.slice(a,b)+";return {DkCls,DkClient,DkLoad,DkCheck};")(d0,ue,fh);
(async()=>{
if(f.DkClient()!==null)throw new Error("no key must give null");
st["atgpt.dconn.v1"]=JSON.stringify({appKey:"K",appSecret:"S"});
const c=f.DkClient();if(!c)throw new Error("client");
if(c.baseUrl!=="https://api.kiwoom.com")throw new Error("base fixed");
if(f.DkClient()!==c)throw new Error("cache");
// allowed: ka query
await c.call("/api/dostk/stkinfo","ka10001",{});
// blocked: order, account, non-ka
for(const [p,id] of [["/api/dostk/ordr","kt10000"],["/api/dostk/ordr","ka10001"],["/api/dostk/acnt","kt00001"],["/api/dostk/acnt","ka10001"],["/api/dostk/stkinfo","kt10001"],["/api/dostk/stkinfo","ka1000"]]){
  let blocked=false;try{await c.call(p,id,{})}catch(e){blocked=true}
  if(!blocked)throw new Error("not blocked "+p+" "+id);
}
if(calls.filter(x=>x[0]==="call").length!==1)throw new Error("only the ka query may reach base: "+JSON.stringify(calls));
// fetch to non-live host blocked
let bad=false;try{c._fetch("https://mockapi.kiwoom.com/x")}catch(e){bad=true}
if(!bad)throw new Error("host not enforced");
c._fetch("https://api.kiwoom.com/oauth2/token");
const out=await f.DkCheck("005930");if(!out.length)throw new Error("check empty");
if((await f.DkCheck("12"))[0].indexOf("6자리")<0)throw new Error("code validation");
console.log("OK z205");
})().catch(e=>{console.error(e);process.exit(1)});
