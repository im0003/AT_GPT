const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // EVT-BEGIN"),b=s.indexOf("  // SEL-END");if(a<0||b<0)throw new Error("block");
const ck=(c,m)=>{if(!c)throw new Error(m)};
const day=(base,f)=>{const o=[];for(let m=540;m<=930;m++){const c=f?f(m,base):base;o.push({m,o:c,h:c+0.1,l:c-0.1,c,v:100})}return o};
const keys=[];for(let i=1;i<=25;i++)keys.push("202610"+String(i).padStart(2,"0"));const SD="20261105";
const stocks={};
for(let k=0;k<35;k++){const code="S"+k,days={};for(const d of keys)days[d]=day(100,(m)=>100+((m*7+k)%5)*0.05);
 days[SD]=day(100,(m)=>code==="S0"?(m<590?100:m<600?100+(m-590)*0.3:103):100+0.5);stocks[code]={code,name:"종목"+k,days}}
const rec={date:"2026-11-05",code:"S0",pg:{}};
for(let m=545;m<=600;m+=2){const hh=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0")+"00";rec.pg[hh]=[m<590?(m-545)*10:(590-545)*10+(m-590)*400,0,0,0]}
const f=new Function("It","Vt","Bn","SimPat","Xs",s.slice(a,b)+";return {PerfSellBuild,SelLines,SelMetrics,SelProg};")(async()=>Object.values(stocks).map(x=>({code:x.code})),async c=>stocks[c]||null,(days,k)=>days[k]||[],()=>null,async()=>[rec]);
const ts=(m)=>Date.UTC(2026,10,5,Math.floor(m/60)-9,m%60);const km=(t)=>{const d=new Date(t+9*36e5);return{date:d.toISOString().slice(0,10),m:d.getUTCHours()*60+d.getUTCMinutes()}};
(async()=>{
 const sells=[{d:"2026-11-05",code:"S0",name:"종목0",price:103,avg:101,qty:10,t:ts(600),src:""},{d:"2026-11-05",code:"S0",name:"종목0",price:103,avg:101,qty:5,t:ts(601),src:"assist"},{d:"2026-11-05",code:"S0",name:"종목0",price:103,avg:101,qty:5,t:ts(602),src:""},{d:"2026-11-05",code:"NOPE",name:"없음",price:10,avg:9,qty:1,t:ts(610),src:""}];
 const v=await f.PerfSellBuild(sells,km);
 ck(v.rows.length===3&&v.no===1,"rows "+v.rows.length+" no "+v.no);
 const r=v.rows[0];
 ck(Math.abs(r.pl-(103/101-1)*100)<1e-9,"pl");
 ck(r.upx>0&&r.plx>0,"upx "+JSON.stringify(r));
 ck(r.spd5>1.5&&r.spdx>1,"spd "+r.spd5+" "+r.spdx);
 ck(r.pos>90&&r.fh<=0.5,"pos "+r.pos+" fh "+r.fh);
 ck(r.pgx>1&&r.pgd>0,"pg "+r.pgx+" "+r.pgd);
 ck(r.mk!=null&&r.mk>0.03&&r.mk<0.3,"mk "+r.mk);
 ck(r.v5x!=null&&Math.abs(r.v5x-1)<1e-9,"v5x "+r.v5x);
 ck(r.spdTop!=null&&r.spdTop<10,"top "+r.spdTop);
 const L=f.SelLines(v);ck(L.some(x=>/수익 \+1\.98%/.test(x)),"line "+L[1]);
 ck(L.some(x=>/직접 매도 중 수익 난 것 2건/.test(x)||/2건뿐/.test(x)),"grp "+L.join("|"));
 ck(L.some(x=>/분봉이 모자라 빠진 매도 1건/.test(x)),"no");
 ck(f.SelLines({rows:[],no:2})[0].includes("분봉 부족 2건"),"empty");
 ck(f.SelLines(null)[0]==="계산하지 못했습니다.","null");
 // 프로그램 급증이 판 분에만 있어도 잡혀야 함
 const rec2={date:"2026-11-05",code:"S0",pg:{}};for(let m=546;m<=600;m+=2){const hh=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0")+"00";rec2.pg[hh]=[m<600?(m-546)*10:(598-546)*10+3000,0,0,0]}
 const mm=f.SelProg(rec2,600);ck(mm&&mm.d5>2000&&mm.x>5,"sale-minute surge "+JSON.stringify(mm));
 const mm2=f.SelProg(rec2,599);ck(mm2&&mm2.d5<100,"before sale minute "+JSON.stringify(mm2));
 // 기록 부족이면 프로그램 값은 비어야 함
 ck(f.SelProg({pg:{"090000":[1,0,0,0],"090200":[2,0,0,0]}},560)===null,"prog few");
 console.log("OK z215");
})().catch(e=>{console.error(e);process.exit(1)});
