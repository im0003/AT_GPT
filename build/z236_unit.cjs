const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");
const i=src.indexOf("// SHADOW-BEGIN"),j=src.indexOf("// SHADOW-END");
const bad=[];const store={};const ls={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const api=new Function("localStorage",src.slice(i,j)+"\nreturn {ShSync,ShEval,ShCompare,ShWhy,ShLoad,ShCfg};")(ls);
// 실제 앱의 ns/ai/ei를 소스에서 가져와 연결
const g=(re)=>{const m=src.match(re);if(!m)throw new Error("not found "+re);return m[0]};
const code=[ "var gr = [\"ratio\", \"prog\", \"cs\"];", g(/var X0 = \{[^}]*\}/)+";",g(/var Rg = 1, vw = [^;]*?, ai = \(t\) => Object.fromEntries\(vw.map\(\(e, n\) => \[e, t\[2 \+ n\] \?\? null\]\)\);/).replace(/^var Rg = 1, /,"var ")];
let nsSrc=src.slice(src.indexOf("function ns(t, e = null)"),src.indexOf("var ei = (t) =>"));
let eiSrc=src.slice(src.indexOf("var ei = (t) =>"),src.indexOf("function I0("));
const helpers=new Function(code.join("\n")+"\n"+nsSrc+"\n"+eiSrc+"\nreturn {ns,ai,ei,X0};")();
const cfg={...helpers.X0};
const D="20261130";const t0=Date.parse("2026-11-30T09:10:00+09:00");
// 1) 보유 → 동기화
api.ShSync(D,[{code:"000001",name:"합성",qty:10,avg:10000,cur:10000}],t0);
// 행: [t, px, ratioSB, lastDq, bigX, cs, rsi, rsiPrev, mM, mH, mHP, g60]
const row=(px,ratio,dq,cs)=>[0,px,ratio,dq,0,cs,50,50,0,0,0,0];
// 2) 상승 후 하락: 고점 10400(+4%) → 10240(-1.54%) → 추적 손절 기준
api.ShEval(D,"000001",row(10400,1.2,100,120),10400,t0+60e3,cfg,helpers.ns,helpers.ai,helpers.ei);
let ev=api.ShEval(D,"000001",row(10240,0.5,-300,90),10240,t0+120e3,cfg,helpers.ns,helpers.ai,helpers.ei);
if(!ev||!ev.some(e=>e.kind==="trail"))bad.push("추적 손절 판단 없음 "+JSON.stringify(ev));
if(!ev||!ev.some(e=>e.kind==="ind"))bad.push("지표 판단 없음(잔량비 0.5, 프로그램 -300, 체결강도 90) "+JSON.stringify(ev&&ev.map(e=>e.kind)));
// 3) 내가 팔아서 보유 없음 → 그래도 계속 기록
api.ShSync(D,[],t0+180e3);
let r0=api.ShLoad()[D]["000001"];if(r0.holding!==false)bad.push("보유 해제 표시");
let ev2=api.ShEval(D,"000001",row(9800,0.4,-500,80),9800,t0+20*60e3,cfg,helpers.ns,helpers.ai,helpers.ei);
if(!ev2||!ev2.some(e=>e.kind==="stop"&&e.holding===false))bad.push("보유 없이도 판단 기록 안 됨 "+JSON.stringify(ev2));
// 4) 쿨다운: 같은 종류는 10분 내 중복 없음
let ev3=api.ShEval(D,"000001",row(9790,0.4,-500,80),9790,t0+21*60e3,cfg,helpers.ns,helpers.ai,helpers.ei);
if(ev3&&ev3.length)bad.push("쿨다운 무시 "+ev3.length);
// 5) 비교
const r=api.ShLoad()[D]["000001"];const cmp=api.ShCompare(r,[{p:10300,q:10,t:t0+90e3}]);
if(!cmp.first||cmp.mine.px!==10300||!(cmp.vsMine<0))bad.push("비교 "+JSON.stringify(cmp.vsMine));
if(!r.ev[0].why.includes("잔량비")||!r.ev[0].why.includes("기준"))bad.push("근거 문구");
for(const [k,m] of [["shCodes.includes(v)","per-minute 평가 연결"],["ShSync(dk, m, Date.now())","보유 동기화"],["ShadowCard, {}","카드 연결"]])src.includes(k)||bad.push(m);
console.log(bad.length?"실패 "+bad.join(" | "):"OK z236 · 판단 "+r.ev.map(e=>e.kind).join(","));process.exit(bad.length?1:0);
