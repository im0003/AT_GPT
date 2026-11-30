const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");const bad=[];
const need=["M = async (fast) =>","setInterval(() => M(true), 5e3)","clearInterval($f)","(fast ? 1 : 2)","fast && Q.forEach((tt) => X.delete(tt.code))","자동 첫 진입 점검(09:10 마감)","logJ: lj","p.current.lj && p.current.lj(\"info\""];
for(const n of need) if(!src.includes(n)) bad.push("missing "+n);
if(/[^.]Gt\("info", `🤖 자동 첫 진입/.test(src)) bad.push("Gt used out of scope");
// 문법 확인: 빌드가 되었는지
if(!fs.readFileSync(__dirname+"/../dist/index.html","utf8").includes("ATGPT-1.0.0"))bad.push("dist not AT_GPT");
if(bad.length){console.log("FAIL",bad);process.exit(1)}console.log("z240 ok");
