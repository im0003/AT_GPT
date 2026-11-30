const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  var PfSrc = {"),b=s.indexOf("  function PerfCard()");
const ra=s.indexOf("  var RULEVER ="),rb=s.indexOf("  try { setTimeout(RuleCheck");
const code="var PfSrc={stoploss:1,assist:1,supbuy:1,direct:1,\"\":1};"+s.slice(ra,rb)+s.slice(s.indexOf("  // PRE-BEGIN"),s.indexOf("  // PRE-END"))+s.slice(a,b);
const ls={};global.localStorage={getItem:k=>ls[k]??null};
const HD=15e-5,GD=2e-3,KD=35e-4;
const uo=({avg:t,price:e,qty:n,feeSide:a,tax:o=GD})=>{let l=t*n,s=e*n,i=a*(l+s)+o*s,r=s-l-i;return{buy:l,sell:s,cost:i,net:r,netPct:l>0?r/l*100:0}};
const K=(y,mo,d,h,mi)=>Date.UTC(y,mo-1,d,h,mi)-9*36e5; // KST -> epoch ms
// minute data: every stock has Mon 11/23 + Mon 11/16 bars: open 100, 09:05 bar close 110, close 120
const bars=()=>[[ "0900",100,100,100,100,1],["0905",110,110,110,110,1],["0930",115,115,115,115,1],["1500",120,120,120,120,1]];
const day=(k)=>({[k]:bars()});
const Vt=async c=>({days:{...day("20261120"),...day("20261123"),...day("20261116")}});
const Bn=(days,d)=>(days[d]||[]).map(r=>({m:+r[0].slice(0,2)*60+ +r[0].slice(2),o:r[1],h:r[2],l:r[3],c:r[4],v:r[5]}));
const ue=(k,d)=>{try{const v=JSON.parse(ls[k]);return v==null?d:v}catch{return d}},we=(k,v)=>{ls[k]=JSON.stringify(v)},bt=()=>({dateStr:"2026-11-25"});
const mk=()=>new Function("uo","KD","HD","Vt","Bn","localStorage","ue","we","bt",code+";return {PerfTradeBuild,PerfSelBuild,PfText,TradeDay};")(uo,KD,HD,Vt,Bn,global.localStorage,ue,we,bt);
(async()=>{
 // ---- trade stats
 ls["atgpt.tradelog.v1"]=JSON.stringify({"2026-11-17":{items:[{side:"buy",qty:10,price:1000,avg:0,src:""},{side:"sell",qty:10,price:1050,avg:1000,src:"stoploss"},{side:"sell",qty:5,price:990,avg:1000,src:"zzz"}]}});
 let f=mk(),t=f.PerfTradeBuild();
 if(t.tot.n!==2||!t.bySrc.stoploss||!t.bySrc[""]||!(t.tot.real>t.tot.mock))throw new Error("trade");
 // ---- weekday mapping
 if(f.TradeDay("2026-11-14")!=="2026-11-16"||f.TradeDay("2026-11-15")!=="2026-11-16"||f.TradeDay("2026-11-23")!=="2026-11-23")throw new Error("tradeday");
 // ---- classification scenarios on 2026-11-23 (Mon)
 const P=(d,code,name)=>({ev:"pick",d,code,name,ts:0});
 const ev=(type,code,h,mi,sec=0)=>({ev:type,d:"2026-11-23",code,name:code,ts:K(2026,11,23,h,mi)+sec*1000,px:null});
 const pickrec=[
  ev("pick","ADOPT",0,15),                                   // pre-open, kept -> adopt
  ev("pick","SWAP",7,50),ev("unpick","SWAP",8,55),          // pre-open pick, released 08:55 -> swap (after-rel from open)
  ev("pick","LATE",9,30),                                   // after open -> intra
  ev("pick","OOPS",8,0),ev("unpick","OOPS",8,0,11),         // 11 sec -> cancelled
  ev("pick","UNK",7,43),                                    // not in final, no unpick -> unk
  ev("pick","KEEP",8,0),ev("unpick","KEEP",9,30),           // released 09:30 -> swap (any release)
  ev("pick","SWAP2",8,10),ev("unpick","SWAP2",9,5),         // 09:05 -> swap, after-rel from 09:05 bar (110)
  ev("pick","LATEREL",9,30),ev("unpick","LATEREL",10,0),    // intraday pick released 10:00 -> swap (held 0, after 4.35)
 ];
 ls["atgpt.pickrec.v1"]=JSON.stringify(pickrec);
 ls["atgpt.pick.v1"]=JSON.stringify({"2026-11-23":[{code:"ADOPT",name:"a",theme:""},{code:"LATE",name:"l",theme:""}],"2026-11-14":[{code:"WKND",name:"w",theme:""}]});
 ls["atgpt.idx.v1"]=JSON.stringify([{ts:K(2026,11,23,9,0),d:"2026-11-23",k:{flu:-1,open:1000,cur:1000}},{ts:K(2026,11,23,15,0),d:"2026-11-23",k:{flu:-1,open:1000,cur:990}}]);
 f=mk();
 const sl=await f.PerfSelBuild();
 const by=Object.fromEntries(sl.rows.map(r=>[r.code,r]));
 console.log(sl.rows.map(r=>r.code+":"+r.cls+":"+r.d).join(" "), JSON.stringify(sl.g.swap), "cancelled",sl.cancelled,"mapped",sl.mapped);
 const need=(c,cls)=>{if(!by[c]||by[c].cls!==cls)throw new Error(c+" expected "+cls+" got "+(by[c]&&by[c].cls));};
 need("ADOPT","adopt");need("SWAP","swap");need("LATE","intra");need("UNK","unk");need("KEEP","swap");need("LATEREL","swap");need("SWAP2","swap");need("WKND","adopt");
 if(by.OOPS)throw new Error("oops should be cancelled");
 if(sl.cancelled!==1)throw new Error("cancelled count");
 if(by.WKND.d!=="2026-11-16"||sl.mapped!==1)throw new Error("weekend map");
 if(by.SWAP.afterRel!==20||by.SWAP2.afterRel!==+((120/110-1)*100).toFixed(2))throw new Error("afterRel "+by.SWAP.afterRel+" "+by.SWAP2.afterRel);
 if(by.KEEP.heldRet!==15||by.KEEP.afterRel!==+((120/115-1)*100).toFixed(2))throw new Error("keep held "+by.KEEP.heldRet+" "+by.KEEP.afterRel);
 if(by.LATEREL.heldRet!==0||by.LATEREL.afterRel!==+((120/115-1)*100).toFixed(2))throw new Error("laterel "+by.LATEREL.heldRet);
 if(by.SWAP.heldRet!==null)throw new Error("swap preopen heldRet should be null");
 if(by.LATE.atPick!==+((120/115-1)*100).toFixed(2))throw new Error("late atPick");
 if(by.ADOPT.atPick!==20||by.ADOPT.pickM!==-1&&by.ADOPT.pickM!==15)throw new Error("adopt atPick "+by.ADOPT.atPick+" "+by.ADOPT.pickM);
 if(sl.g.adopt.rows!==2||sl.g.swap.rows!==4||sl.g.intra.rows!==1||sl.g.unk.length!==1)throw new Error("groups "+JSON.stringify([sl.g.adopt.rows,sl.g.swap.rows,sl.g.intra.rows,sl.g.unk.length]));
 const x=f.PfText(t,sl);
 for(const k of ["[채택","[교체","선정→해제 구간","[장중 선정","[해제 시각 불명","주말 선정 1건","취소 1건"])if(!x.includes(k))throw new Error("text missing "+k+"\n"+x);
 if(!f.PfText(t,null).includes("계산하기를 누르지 않아"))throw new Error("null");
 console.log("OK perf+classify");
})().catch(e=>{console.error(e.message);process.exit(1)});
