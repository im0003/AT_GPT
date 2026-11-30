const fs = require("fs"), s = fs.readFileSync("src/app.js", "utf8");
const a = s.indexOf("  var Xb = (t) =>"), b = s.indexOf("  var na = Ot(Kt(), 1), hc");
const c = s.indexOf("  function FitCalc"), d = s.indexOf("  async function FitUpdate");
const src = s.slice(a, b) + s.slice(c, d);
const bt = () => ({ dateStr: "2026-11-23", minutes: 12 * 60 });
const FitCalc = new Function("bt", src + "; return FitCalc;")(bt);
function mk(trend, volMul) { const out = []; let px = 10000; for (const [day, drift] of [["20261120", 0], ["20261123", trend]]) { if (day === "20261120") { } for (let m = 540; m <= 720; m++) { const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0"); const o = px; px = px * (1 + drift + ((m % 7) - 3) * 0.0002); out.push({ ts: day + hh + mm + "00", t: hh + ":" + mm, o, h: Math.max(o, px) * 1.001, l: Math.min(o, px) * 0.999, c: px, v: (20000 + (m % 11) * 3000) * (day === "20261123" ? volMul : 1) }); } } return out; }
for (const [nm, tr, vm, kf] of [["강한 상승", 0.0006, 2.5, -1], ["약보합", 0.0, 1, 0], ["하락", -0.0005, 0.5, 0]]) {
  const cs = mk(tr, vm), cur = cs[cs.length - 1].c, r = FitCalc(cs, cur, kf);
  console.log(nm, r ? `적합 ${r.fit} 시점 ${r.timing}` : "null", r ? r.fp.map((x) => x[1]).join(",") + " | " + r.tp.map((x) => x[1]).join(",") : "");
}
console.log("빈 데이터:", FitCalc([], 0, 0));
