// Z230: 총 자산 계산 방식이 바뀐 빌드로 처음 열 때 '하루 시작 기준'을 한 번 새 방식으로 다시 잡는다(가짜 손실 한도 방지)
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const bad = [];
const i = src.indexOf('c.eqVer !== 3 && (c.dayStartEquity > 0');
if (i < 0) bad.push("마이그레이션 코드 없음");
const seg = src.slice(i, i + 420);
if (!/c\.dayStartEquity = lt\.equity\), c\.eqVer = 3\)/.test(seg)) bad.push("재설정 순서");
// 같은 식을 모의 상태로 실행
const run = (c, lt) => { const o = () => 0, d = () => {}; eval(seg.slice(0, seg.indexOf("), !c.dayStartEquity") + 1) + ";"); return c; };
const c1 = run({ dayStartEquity: 10816093, eqVer: undefined }, { equity: 10048809 });
if (c1.dayStartEquity !== 10048809 || c1.eqVer !== 3) bad.push("첫 실행 재설정 " + JSON.stringify(c1));
const c2 = run({ dayStartEquity: 10100000, eqVer: 3 }, { equity: 10048809 });
if (c2.dayStartEquity !== 10100000) bad.push("두 번째부터는 유지");
const c3 = run({ dayStartEquity: 0, eqVer: undefined }, { equity: 10048809 });
if (c3.eqVer !== 3 || c3.dayStartEquity !== 0) bad.push("기준 없을 때 " + JSON.stringify(c3));
console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z230");
process.exit(bad.length ? 1 : 0);
