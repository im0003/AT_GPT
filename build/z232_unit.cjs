// Z232: 급등 신호 시뮬레이션(탐지·결과·요약) + 추가 매수 끄기
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const i = src.indexOf("// SURGE-BEGIN"), j = src.indexOf("// SURGE-END");
if (i < 0 || j < 0) { console.log("SURGE 블록 없음"); process.exit(1); }
const Un = (x) => Math.round(x * 100) / 100;
const api = new Function("localStorage", src.slice(i, j) + "\nreturn { SgDetect, SgOutcome, SgSimTarget, SgSummary, SgStore, SgRows, SgCollect, SgCfg };")({ getItem: () => null });
const bad = [];
// 09:00 시작, 평소 순매수 변화 ±1~3주, 09:30에 +40주 급증 + 가격 +0.8%, 이후 +1.6%까지 올랐다가 빠짐
const mk = () => { const r = {}; let net = 0, cur = 10000; for (let m = 540; m <= 600; m++) { const k = String(Math.floor(m / 60)).padStart(2, "0") + String(m % 60).padStart(2, "0"); net += (m % 3) - 1 + 1; if (m === 569) { net += 20; cur *= 1.004; } if (m === 570) { net += 25; cur *= 1.005; } if (m > 570 && m <= 574) cur *= 1.004; if (m > 574) cur *= 0.997; r[k] = [Math.round(cur), net]; } return { name: "테스트", r }; };
const day = mk(); const rows = api.SgRows(day);
const sigs = api.SgDetect(rows);
if (sigs.length !== 1 || sigs[0].m !== 570) bad.push("신호 " + JSON.stringify(sigs.map((s) => s.m)));
const out = api.SgOutcome(rows, sigs[0] || { m: 570, cur: rows.find((x) => x.m === 570).cur });
if (!out.done) bad.push("10분 뒤 자료인데 미확정");
if (!(out.peak > 1.0 && out.peakMin >= 3 && out.peakMin <= 6)) bad.push("최고 " + out.peak + " / " + out.peakMin);
if (!(api.SgSimTarget(out, 1, {}) > 0.7)) bad.push("목표 1% 도달 시 순수익 " + api.SgSimTarget(out, 1, {}));
if (!(api.SgSimTarget(out, 3, {}) < 0)) bad.push("3% 미도달은 10분 뒤 매도 " + api.SgSimTarget(out, 3, {}));
const all = api.SgStore({}, "20261130", "000001", "테스트", Object.entries(day.r).map(([k, v]) => ({ tm: k + "00", cur: v[0], net: v[1] })));
const items = api.SgCollect(all);
const sum = api.SgSummary(items);
if (items.length !== 1 || sum.done !== 1 || !sum.best || sum.best.enough) bad.push("요약 " + JSON.stringify(sum.best));
if (api.SgDetect(rows.filter((x) => x.m < 560)).length) bad.push("신호 전 구간에서 신호 발생");
// 장 시작 전·11:30 이후는 탐지 안 함
if (api.SgDetect(rows, { startMin: 600 }).length) bad.push("시간 제한");
// 추가 매수 끄기
if (!src.includes("o.buy && a.picked && !(e && e.qty > 0)")) bad.push("5초 개입 1회 제한 없음");
if (!src.includes("if (true || !l.on || a.session !== true || a.todayCount")) bad.push("눌림 저점 매수 끄기 없음");
console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z232 · 신호 " + sigs.length + "건 · 최고 +" + out.peak + "% (" + out.peakMin + "분 뒤)");
process.exit(bad.length ? 1 : 0);
