const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  var RULEVER ="),b=s.indexOf("  try { setTimeout(RuleCheck");
if(a<0||b<0)throw new Error("block not found");
const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const ue=(k,d)=>{try{const v=JSON.parse(store[k]);return v==null?d:v}catch{return d}},we=(k,v)=>{store[k]=JSON.stringify(v)};
const bt=()=>({dateStr:"2026-11-25"});
const uo=({avg,price,qty,feeSide})=>({net:(price-avg)*qty-price*qty*(feeSide+0.002)});
const rows=[];for(let m=540;m<=930;m++){const c=1000+(m-540)*0.1;rows.push({m,o:c,h:c+1,l:c-1,c,v:1})}
const Vt=async code=>({days:{"20261125":code==="NOMIN"?[]:rows}});
const Bn=(days,dk)=>days[dk]||[];
const TradeDay=d=>d;
const f=new Function("ue","we","bt","uo","Vt","Bn","TradeDay","HD","KD","localStorage","var PfSrc={stoploss:1,assist:1,supbuy:1,direct:1,\"\":1};"+s.slice(a,b)+s.slice(s.indexOf("  // PRE-BEGIN"),s.indexOf("  // PRE-END"))+";return {RuleCheck,RuleNote,RuleLines,PerfExtraBuild,PfExLines};")(ue,we,bt,uo,Vt,Bn,TradeDay,15e-5,35e-4,global.localStorage);
(async()=>{
// rules: baseline then change
store["atgpt.settings.v6"]=JSON.stringify({assist:{on:false,secs:5},supbuy:{on:true},risk:{maxLossPct:1}});
f.RuleCheck();let r=JSON.parse(store["atgpt.rules.v1"]);if(r.log.length!==1||r.start!=="2026-11-25")throw new Error("baseline "+JSON.stringify(r));
f.RuleCheck();if(JSON.parse(store["atgpt.rules.v1"]).log.length!==1)throw new Error("dup baseline");
f.RuleNote({stopLossPct:5,stopGraceMin:20});r=JSON.parse(store["atgpt.rules.v1"]);if(r.log.length!==2||!r.log[1].chg.includes("stop"))throw new Error("stop change "+JSON.stringify(r.log[1]));
store["atgpt.settings.v6"]=JSON.stringify({assist:{on:false,secs:8},supbuy:{on:true},risk:{maxLossPct:1}});
f.RuleCheck();r=JSON.parse(store["atgpt.rules.v1"]);const last=r.log[r.log.length-1];if(!last.chg.includes("assist")||last.chg.includes("risk"))throw new Error("assist change "+JSON.stringify(last.chg));
const ln=f.RuleLines();if(!ln[1].includes("2회")&&!ln[1].includes("규칙 변경"))throw new Error("lines "+ln[1]);
// extra
const kstMs=(h,mi)=>Date.UTC(2026,10,25,h,mi)-9*36e5;
store["atgpt.tradelog.v1"]=JSON.stringify({"2026-11-25":{items:[
 {t:kstMs(9,30),code:"AAA",name:"가",side:"buy",qty:10,price:1000,avg:1000,src:""},
 {t:kstMs(10,0),code:"AAA",name:"가",side:"sell",qty:10,price:1000,avg:1000,src:"assist"},
 {t:kstMs(10,5),code:"AAA",name:"가",side:"sell",qty:1,price:1000,avg:1000,src:"stoploss",why:"자동 추적손절"},
 {t:kstMs(10,0),code:"NOMIN",name:"나",side:"sell",qty:5,price:100,avg:101,src:"assist"}]}});
store["atgpt.pick.v1"]=JSON.stringify({"2026-11-25":[{code:"AAA",name:"가"}]});
store["atgpt.fitrec.v1"]=JSON.stringify([{d:"2026-11-25",code:"CCC",name:"다",fit:50,timing:50},{d:"2026-11-25",code:"AAA",name:"가",fit:60,timing:60}]);
const ex=await f.PerfExtraBuild({rows:[{d:"2026-11-25",code:"AAA",intra:3}]});
if(ex.slip.length!==3||ex.slip[0].n!==3)throw new Error("slip "+JSON.stringify(ex.slip));
if(!(ex.slip[2].tot<ex.slip[0].tot))throw new Error("slip order");
if(ex.assist.n!==1||ex.assist.no!==1)throw new Error("assist "+JSON.stringify(ex.assist));
if(!(ex.assist.a5>0))throw new Error("assist a5 "+ex.assist.a5);
if(ex.mfe.n!==1||!(ex.mfe.mfe>0)||!(ex.mfe.mae<ex.mfe.mfe))throw new Error("mfe "+JSON.stringify(ex.mfe));
if(!ex.ctl||ex.ctl.days!==1||ex.ctl.nCtl!==1)throw new Error("ctl "+JSON.stringify(ex.ctl));
if(ex.since.tn!==3||ex.since.sn!==1)throw new Error("since "+JSON.stringify(ex.since));
if(!ex.sold||ex.sold.length!==3)throw new Error("sold "+JSON.stringify(ex.sold));
if(!ex.sold.some(r=>r.src==="trail"))throw new Error("no trail");
const s0=ex.sold.find(r=>r.code==="AAA"&&r.src==="assist");if(s0.hold!==30||!(s0.up>0)||!(s0.a5>0)||s0.src!=="assist")throw new Error("sold0 "+JSON.stringify(s0));
const s1=ex.sold.find(r=>r.code==="NOMIN");if(s1.a5!==undefined&&s1.a5!==null)throw new Error("sold1 "+JSON.stringify(s1));
const vv={};for(const k of ["A1","A0","B1","B0","C1","C0","H1","H0"])vv[k]={real:0.5,mock:-0.3,win:1,worst:-1.2};const l3=f.PfExLines({...ex,abcBuy:{n:2,no:1,v:vv},sim:{picks:[],pool:0,tot:null,abc:{n:40,v:vv}}}).join("\n");if(!l3.includes("A 목표+2%: 손절 O 평균")||!l3.includes("표본이 작아 참고만")||l3.includes("undefined")||l3.includes("NaN"))throw new Error("item12 fmt\n"+l3);const cv={bars:{stocks:2,from:"20261105",to:"20261120",days:3,mo:{"2026-11":{d:3,sd:5}}},idx:{from:"2026-06-01",to:"2026-11-20",days:2,a:9000,b:4900},flow:{"20261120":{st:1,cs:2,pg:3,hg:4}},hb:{"20261126":[540,541,560,561]}};const l4=f.PfExLines({...ex,cover:cv}).join("\n");if(!l4.includes("14. 우리가 가진 데이터")||!l4.includes("끊긴 구간 09:01~09:20")||l4.includes("undefined")||l4.includes("NaN"))throw new Error("item14\n"+l4);const lines=f.PfExLines(ex);if(!lines.join("\n").includes("13. 눌림 후 반등"))throw new Error("no item13");if(!lines.join("\n").includes("12. 청산 규칙"))throw new Error("no item12");console.log(lines.filter((x,i)=>lines.findIndex(y=>y.startsWith("12."))<=i).join("\n").slice(0,900));if(!lines.join("\n").includes("9. 매도 상황"))throw new Error("no item9");if(lines.length<10||!lines.join("").includes("슬리피지"))throw new Error("lines");
// empty safe
store["atgpt.tradelog.v1"]="{}";const e2=await f.PerfExtraBuild(null);const l2=f.PfExLines(e2);if(!l2.length)throw new Error("empty lines");
console.log("OK z201");
})().catch(e=>{console.error(e);process.exit(1)});
