const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");const bad=[];
// 1) 문구 교체 확인
if(src.includes('"절반 매도 후보"')||src.includes("확정 후보"))bad.push("old text remains");
if(!src.includes("오늘 상승폭 알림")||!src.includes("평단 기준 참고"))bad.push("new text missing");
if(src.includes('"1초 단위 갱신"'))bad.push("old label remains");
// 2) 뒤로 가기 시뮬레이션
const i=src.indexOf("// BACKNAV-BEGIN"),j=src.indexOf("// BACKNAV-END");
const code=src.slice(i,j);
const calls={push:0,back:0,tab:[],toast:0};
let handlers=[];let tabNow="info";
const win={addEventListener:(n,f)=>{handlers.push(f)},removeEventListener:(n,f)=>{handlers=handlers.filter(x=>x!==f)},scrollTo(){}};
const hist={state:null,pushState(){calls.push++;hist.state={s26:1}},back(){calls.back++}};
const doc={createElement:()=>({style:{},remove(){}, set textContent(v){calls.toast++}}),body:{appendChild(){}}};
const Sa={useRef:(v)=>({current:v}),useEffect:(f)=>{f()}};
const run=new Function("Sa","$","T","window","history","document","setTimeout",code);
run(Sa,tabNow,(t)=>{calls.tab.push(t);tabNow=t},win,hist,doc,(f)=>{});
const fire=()=>handlers.slice().forEach(h=>h());
if(calls.push!==1)bad.push("initial push "+calls.push);
fire(); // 정보 탭에서 뒤로 → 오늘
if(calls.tab[0]!=="today"||calls.back!==0)bad.push("tab->today "+JSON.stringify(calls));
// 이제 오늘 탭: BkRef는 렌더마다 갱신되므로 테스트에서는 새로 실행
handlers=[];calls.tab=[];calls.push=0;
const run2=new Function("Sa","$","T","window","history","document","setTimeout",code);
hist.state=null;
run2(Sa,"today",(t)=>calls.tab.push(t),win,hist,doc,()=>{});
fire(); if(calls.toast!==1||calls.back!==0)bad.push("first back on today "+JSON.stringify(calls));
fire(); if(calls.back!==1)bad.push("second back should exit "+JSON.stringify(calls));
// 3) 새로고침 직후(이미 s26 상태)면 추가로 쌓지 않음
handlers=[];calls.push=0;hist.state={s26:1};run2(Sa,"today",()=>{},win,hist,doc,()=>{});
if(calls.push!==0)bad.push("reload pushes again");
// 4) QuoteAge 존재
if(!src.includes("function QuoteAge")||!src.includes("시세 지연"))bad.push("QuoteAge");
if(bad.length){console.log("FAIL",bad);process.exit(1)}console.log("z239 ok");
