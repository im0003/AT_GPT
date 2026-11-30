const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");
const i=src.indexOf("// PBACK-BEGIN"),j=src.indexOf("// PBACK-END");
const api=new Function(src.slice(i,j).replace(/async function PbRun[\s\S]*$/,"")+"\nreturn {PbDay,PbGroup,PbReport,PbCfg,PbMed};")();
const bad=[];
// 합성: 09:00~ 기준가 1000, 09:12까지 1030으로 상승(고저폭 3%↑) 후 눌림 -3.2% → 반등 → 이후 상승
const rows=[];let px=1000;
const path=[];for(let m=540;m<=560;m++){let p;if(m<=550)p=1000+(m-540)*3.2;else if(m===551)p=1032*0.96;else if(m===552)p=1032*0.96;else if(m===553)p=1032*0.96*1.004;else p=1032*0.96*1.004*(1+0.003*(m-553));path.push([m,p]);}
let prev=1000;for(const [m,p] of path){rows.push({m,o:prev,h:Math.max(prev,p)*1.0005,l:Math.min(prev,p)*0.9995,c:p,v:100});prev=p;}
const r=api.PbDay(rows,6);
const F=r.events.filter(e=>e.v==="F");
if(F.length<1)bad.push("fixed dip event missing "+r.events.length);
else{const e=F[0];if(e.m!==553)bad.push("signal minute "+e.m);if(!(e.dd<=-3))bad.push("dd "+e.dd);if(!(e.ret[1]>=1.5-1e-9))bad.push("target hit expected "+JSON.stringify(e.ret));}
if(!r.events.some(e=>e.v==="V"))bad.push("vol-adjusted event missing");
if(!(r.ctl.n>0))bad.push("ctl empty");
// 평소 폭이 아주 크면(변동폭 상한 6%) -3%는 변동폭 기준이 더 엄격: avg=20 -> 임계 -6 이라 V 없음
const r2=api.PbDay(rows,20);
if(r2.events.some(e=>e.v==="V"))bad.push("V should need -6% when avg=20");
// 급락 없는 평탄 구간은 신호 없음
const flat=[];for(let m=540;m<=600;m++)flat.push({m,o:1000,h:1001,l:999,c:1000,v:50});
if(api.PbDay(flat,6).events.length)bad.push("flat should have no events");
// 리포트: 건수 부족이면 근거 없음 표시
const ev=[];for(let k=0;k<20;k++)ev.push({v:"F",date:"2026070"+(1+k%9),code:"A"+k,m:553,rng:4,bs:.6,sg:3,dd:-3.5,ret:[1,1.5,2],mae:-.5});
const ctl={};for(let k=1;k<=9;k++)ctl["2026070"+k]={n:100,hit:[10,5,3],sum:[0,0,0]};
const txt=api.PbReport(ev,ctl);
if(!txt.includes("근거 없음(건수 부족)")||!txt.includes("고정 −3% 눌림")||!txt.includes("변동폭 기준 눌림"))bad.push("report text");
// 충분한 건수·양호한 결과 합격 경로
const ev2=[];for(let k=0;k<400;k++)ev2.push({v:"F",date:"2026"+String(7+Math.floor(k/100)).padStart(2,"0")+String(1+k%25).padStart(2,"0"),code:"C"+(k%50),m:553,rng:4,bs:.6,sg:3,dd:-3.5,ret:[1,1.5,2],mae:-.5});
const ctl2={};for(const e of ev2)ctl2[e.date]=ctl2[e.date]||{n:100,hit:[10,5,3],sum:[0,-100,0]};
const g=api.PbGroup(ev2,{n:1000,hit:[100,50,30],sum:[0,0,0]},"20260901",100,1);
if(!g.pass)bad.push("pass path "+JSON.stringify(g.ok));
if(bad.length){console.log("FAIL",bad);process.exit(1)}console.log("z241 ok");
