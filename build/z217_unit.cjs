// Z217: 매매 시점 연구 — 스트리밍 계산이 기존 방식(B0/P2)과 같은 결과인지
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const lines = src.split("\n");
const grab = (re) => { const i = lines.findIndex((l) => re.test(l)); if (i < 0) throw new Error("없음 " + re); return i; };
const fnBlock = (name) => { const i = grab(new RegExp("^  function " + name + "\\(")); let j = i + 1; while (!/^  }/.test(lines[j])) j++; return lines.slice(i, j + 1).join("\n"); };
const yh = lines.slice(grab(/^  var yh = /), grab(/^  var yh = /) + 5).join("\n");
const eD = "var eD = (t) => Number(String(t).slice(8, 10)) * 60 + Number(String(t).slice(10, 12));";
const a = grab(/^  var vg = /), b = grab(/^  function ru\(/);
const vgBlock = lines.slice(a, b).join("\n");
const from = grab(/^  function ti\(/), to = grab(/STUDY-STREAM-END/);
const code = [yh, eD, fnBlock("hn"), fnBlock("co"), fnBlock("sa"), vgBlock, fnBlock("ru"), lines.slice(from, to + 1).join("\n"), "return { ti, B0, P2, z2, B2, StudyAcc };"].join("\n");
const M = new Function(code)();
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const mkDays = (n0) => { const days = {}; let p = 10000; for (let d = 0; d < n0; d++) { const key = `2026${String(9 + Math.floor(d / 20)).padStart(2, "0")}${String(1 + (d % 20)).padStart(2, "0")}`; const rows = []; for (let m = 540; m <= 930; m++) { const o = p; p = Math.max(100, p * (1 + (rnd() - 0.5) * 0.004)); const h = Math.max(o, p) * 1.0005, l = Math.min(o, p) * 0.9995; const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0"); rows.push([`${hh}${mm}`, o, h, l, p, 100 + Math.floor(rnd() * 900)]); } days[key] = rows; } return days; };
const stocks = [mkDays(30), mkDays(30), mkDays(30)];
const cfg = { horizon: 10, leaderMinRise: 0 };
const R = stocks.map((d) => M.ti("S" + Math.random(), d, cfg));
const U = M.B0(R, M.z2(), cfg), H = M.B0(R, M.B2(), cfg), E = M.P2(R, cfg);
const acc = M.StudyAcc(M.z2(), M.B2(), cfg); R.forEach((r, i) => acc.feed(r, i));
const S = acc.finish();
let bad = 0; const near = (x, y) => (x === y) || Math.abs(x - y) <= 0.03;
const cmp = (n, x, y) => { for (const k of ["n", "avg", "net", "win", "mfe", "mae", "edge", "h1", "h2", "months", "stocks", "top1"]) { if (x[k] === undefined && y[k] === undefined) continue; const ok = typeof x[k] === "number" ? near(x[k], y[k]) : x[k] === y[k]; if (!ok) { bad++; console.log("차이", n, k, x[k], y[k]); } } };
if (R[0].length < 1000) { console.log("자료가 너무 적음", R[0].length); process.exit(1); }
cmp("base", U.base, S.res.base); cmp("baseH", H.base, S.heat.base);
U.rows.forEach((r, i) => { if (r.name !== S.res.rows[i].name || r.pass !== S.res.rows[i].pass) { bad++; console.log("이름/통과 차이", r.name); } cmp(r.name, r, S.res.rows[i]); });
H.rows.forEach((r, i) => { if (r.name !== S.heat.rows[i].name || r.pass !== S.heat.rows[i].pass) { bad++; console.log("이름/통과 차이", r.name); } cmp(r.name, r, S.heat.rows[i]); });
for (const g of ["low", "high", "all"]) for (const k of ["n", "rsi", "d20", "d60", "vm", "vwap", "dd"]) if (!near(E[g][k], S.prof[g][k])) { bad++; console.log("프로필 차이", g, k, E[g][k], S.prof[g][k]); }
const withHits = U.rows.filter((r) => r.n > 30).length;
console.log(`조건 ${U.rows.length + H.rows.length}개 비교 · 30건↑ 조건 ${withHits}개 · 기준 ${U.base.n}건 · 차이 ${bad}건`);
if (bad || !withHits || S.res.rows.length !== U.rows.length) { console.log("실패"); process.exit(1); }
console.log("통과");
