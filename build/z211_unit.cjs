const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // SIM-BEGIN"),b=s.indexOf("  // EVT-END");if(a<0||b<0)throw new Error("block");
const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const uo=({avg,price,qty,feeSide})=>{const l=avg*qty,sl=price*qty,i=feeSide*(l+sl)+0.002*sl,r=sl-l-i;return{netPct:r/l*100}};
const mk=(f)=>{const r=[];let p=1000;for(let m=540;m<=930;m++){const c=1000*(1+f(m)/100),o=p;r.push({m,o,h:Math.max(o,c)+0.01,l:Math.min(o,c)-0.01,c,v:100+(m%7)*10});p=c}return r};
// entry at 570 (price 1000). dip then recover
const dipRec=mk(m=>m<=570?0:m<=600?-(m-570)*0.05:m<=660?-1.5+(m-600)*0.04:0.9);
const dipDown=mk(m=>m<=570?0:-(m-570)*0.03);
const rise=mk(m=>m<=570?0:m<=620?(m-570)*0.04:2+(m-620)*0.02);
const flowRec={date:"2026-11-20",code:"AAA",cs:{"091500":[88,90,95,100,990]},pg:{"090500":[100,0,0,0],"091400":[-300,0,0,0]},hg:[["091400",5000,3000,1,1,1,1]]};
const f=new Function("Vt","Bn","It","uo","HD","KD","Xs","localStorage",s.slice(a,b)+";return {EvInd,EvFeat,EvFind,EvFlow,EvTab,EvLines,PerfEvtBuild};")(async c=>({days:c==="AAA"?{"20261120":dipRec}:{}}),(d,k)=>d[k]||[],async()=>[],uo,15e-5,35e-4,async()=>[flowRec],global.localStorage);
(async()=>{
const i0=dipRec.findIndex(r=>r.m===570);
let e=f.EvFind(dipRec,i0,1000,"drop");if(!e||e.res!=="up")throw new Error("dipRec "+JSON.stringify(e));
e=f.EvFind(dipDown,i0,1000,"drop");if(!e||e.res!=="down")throw new Error("dipDown "+JSON.stringify(e));
e=f.EvFind(rise,i0,1000,"rise");if(!e||e.res!=="up")throw new Error("rise "+JSON.stringify(e));
if(f.EvFind(mk(()=>0),i0,1000,"drop")!==null)throw new Error("flat");
const ind=f.EvInd(dipDown),ft=f.EvFeat(dipDown,ind,i0+40,i0,1000);
if(!(ft.rsi<30)||!(ft.vwap<0)||!(ft.pk<0)||ft.t!==40)throw new Error("feat "+JSON.stringify(ft));
const fl=f.EvFlow(flowRec,9*60+16);if(!fl||fl.cs!==88||fl.br!==3000/5000&&Math.abs(fl.br-0.6)>1e-9||fl.pgd!==-400)throw new Error("flow "+JSON.stringify(fl));
if(f.EvFlow(flowRec,11*60)!==null)throw new Error("flow stale");
// full build
const days={"20261120":dipRec};const rowsOf=async()=>dipRec;
const buys=[{code:"AAA",d:"2026-11-20",t:0,price:1000,name:"가"}];
const r=await f.PerfEvtBuild(buys,async()=>dipRec,[],()=>({m:570}));
if(r.nb!==1||r.sets.buy.drop.length!==1||r.sets.buy.drop[0].res!=="up")throw new Error("build "+JSON.stringify(r.sets.buy.drop));
const r2=await f.PerfEvtBuild([],async()=>[],[{code:"AAA",day:"20261120",name:"가"}],()=>({m:570}));if(r2.sets.pat.drop.length!==1||r2.sets.pat.drop[0].res!=="up")throw new Error("pat "+JSON.stringify(r2.sets.pat));
const lines=f.EvLines(r).join("\n");if(!lines.includes("실제 매수 · 하락")||lines.includes("undefined")||lines.includes("NaN"))throw new Error("lines\n"+lines);
// tab with 30 synthetic events
const evs=[];for(let i=0;i<30;i++)evs.push({f:{rsi:i,vol:null},res:i>=20?"up":i<10?"down":"neu"});
const tab=f.EvTab(evs,"반등","추세하락");if(!tab[0].includes("RSI")||!tab[0].includes("높음"))throw new Error("tab "+tab.join("|"));
const ls=fs.readFileSync("src/app.js","utf8");if(ls.indexOf("out.sim = await PerfSimBuild")>ls.indexOf("out.evt = await PerfEvtBuild"))throw new Error("order");const rl=f.EvLines({nb:1,sets:{buy:{drop:Array.from({length:6},(_,i)=>({f:{vol:0.5,rsi:35},res:"up",day:"20261120",name:"x",m:600,fl:false})),rise:[]},pat:{drop:[],rise:[]}}}).join("\n");if(!rl.includes("후보 신호")||rl.includes("NaN"))throw new Error("rule "+rl);console.log("OK z211");console.log(lines.slice(0,600));
})().catch(e=>{console.error(e);process.exit(1)});
