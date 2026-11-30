const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // SIM-BEGIN"),b=s.indexOf("  // SIM-END");if(a<0||b<0)throw new Error("block");
const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const uo=({avg,price,qty,feeSide})=>{const l=avg*qty,sl=price*qty,i=feeSide*(l+sl)+0.002*sl,r=sl-l-i;return{netPct:r/l*100}};
// build day rows: open 1000; first 30 min shape; then afterwards path
const mkDay=(shape,after)=>{const r=[];let p=1000;for(let m=540;m<=930;m++){let c;if(m<=570)c=1000*(1+shape(m-540)/100);else c=1000*(1+after(m-570)/100);const o=p;r.push({m,o,h:Math.max(o,c)+0.5,l:Math.min(o,c)-0.5,c,v:1});p=c}return r};
const rise=(k)=>k*0.1; // +3% at 09:30
const up=(t)=>3+t*0.02>5?5:3+t*0.02, // keeps rising then flat at 5
 fall=(t)=>t<60?3+t*0.02:4.2-(t-60)*0.05; // rises to 4.8 then falls
const data={ // code -> days
 PICKAA:{"20261125":mkDay(rise,up)},
 MATCH1:{"20261120":mkDay(rise,fall),"20261121":mkDay(rise,fall)},
 MATCH2:{"20261119":mkDay((k)=>k*0.1+0.2,fall)},
 FAR000:{"20261118":mkDay((k)=>-k*0.1,up)},
 PICKAA2:{} };
const Vt=async c=>({code:c,name:c,days:data[c]||{}});
const Bn=(days,k)=>days[k]||[];
const It=async()=>Object.keys(data).map(c=>({code:c,name:c}));
store["atgpt.tradelog.v1"]=JSON.stringify({"2026-11-19":{items:[{side:"buy",code:"MATCH2"}]}});
const f=new Function("Vt","Bn","It","uo","HD","KD","localStorage",s.slice(a,b)+";return {SimPat,SimExit,PerfSimBuild};")(Vt,Bn,It,uo,15e-5,35e-4,global.localStorage);
(async()=>{
const p=f.SimPat(data.PICKAA["20261125"]);if(!p||p.v.length!==6||Math.abs(p.end-3)>0.2)throw new Error("pat "+JSON.stringify(p));
const rowsF=data.MATCH1["20261120"],pf=f.SimPat(rowsF);
const ea=f.SimExit(rowsF,pf,{act:1,tr:0.8,act2:3,tr2:1.5}),eb=f.SimExit(rowsF,pf,{act:3,tr:1.5,act2:3,tr2:1.5}),ec=f.SimExit(rowsF,pf,null);
if(ea.why!=="trail"||eb.why!=="close"||ec.why!=="close")throw new Error("exit "+JSON.stringify([ea,eb,ec]));
if(!(ea.pct>0)||!(ea.pct>eb.pct))throw new Error("pcts "+JSON.stringify([ea,eb,ec]));
// A trigger tighter than B -> after peak ~4.8: A (act2=3 -> tr2 1.5) same as B here; check tier1 case
const lowRows=data.MATCH1["20261120"].map(x=>x);
const r=await f.PerfSimBuild({rows:[{d:"2026-11-25",code:"PICKAA",name:"가"}]});
if(r.picks.length!==1)throw new Error("picks "+JSON.stringify(r.picks));
const k=r.picks[0];
if(k.n!==2)throw new Error("matches should be MATCH1x2 (MATCH2 excluded by buy, FAR000 too far, self excluded): "+JSON.stringify(k));
if(r.tot.n!==2||!(r.pool>=3))throw new Error("tot "+JSON.stringify(r));
if(!(Number.isFinite(k.a)&&Number.isFinite(k.b)&&Number.isFinite(k.c)))throw new Error("nums");
const e0=await f.PerfSimBuild({rows:[]});if(e0.picks.length!==0||e0.tot!==null)throw new Error("empty");
console.log("OK z209",JSON.stringify(k));
})().catch(e=>{console.error(e);process.exit(1)});
