const fs = require("fs");
const src = fs.readFileSync(""+process.cwd()+"/src/app.js", "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("cut " + a); return src.slice(i, j); };
const code = cut("var xf = {", "function hO(") + cut("var GP = {", "var x = Ot(Kt(), 1)");
const Co = (t) => { if (Array.isArray(t)) { const [e, n, a, o, l, s] = t, i = String(e); return { m: Number(i.slice(0, 2)) * 60 + Number(i.slice(2, 4)), o: n, h: a, l: o, c: l, v: s }; } return null; };
const Bn = (t, e) => (t[e] || []).map(Co).filter((n) => n && n.c > 0 && n.m >= 540 && n.m <= 930).sort((n, a) => n.m - a.m);
const api = new Function("Co", "Bn", code + "; return { GpS, GpScan, GpAn, GpExport, GP };")(Co, Bn);
let seed = 12345; const rnd = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296;
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + String(m % 60).padStart(2, "0");
const sc = api.GpS(); let rawEvents = 0, rawRows = 0, hotRows = 0, hotEv = 0;
for (let s = 0; s < 60; s++) {
  const days = {}; let prevClose = 10000, prevHot = false; const dts = [];
  for (let d = 0; d < 120; d++) { const dt = new Date(Date.UTC(2026, 0, 1 + d + Math.floor(d / 5) * 2)); const ds = dt.toISOString().slice(0, 10).replace(/-/g, ""); dts.push(ds); }
  for (let d = 0; d < 120; d++) {
    const wild = s % 2 === 0; const hot = rnd() < 0.15; const gapUp = d > 0 && rnd() < (wild ? 0.15 : prevHot ? 0.5 : 0.02); const gapDn = !gapUp && d > 0 && rnd() < (wild ? 0.15 : 0.02);
    const gap = d === 0 ? 0 : gapUp ? 0.06 : gapDn ? -0.06 : (rnd() - 0.5) * 0.01;
    const open = prevClose * (1 + gap), ret = hot ? 0.1 : (rnd() - 0.5) * 0.02, close = open * (1 + ret);
    const bars = []; let px = open;
    for (let m = 540; m <= 930; m++) {
      const f = (m - 540) / 390, tgt = (open + (close - open) * f) * (wild ? 1 + 0.08 * Math.sin(f * Math.PI * 2) : 1); const o = px, c = m === 930 ? close : tgt * (1 + (rnd() - 0.5) * 0.0004);
      const h = Math.max(o, c) * 1.0003, l = Math.min(o, c) * 0.9997; let v = hot ? 5000 : 1000; if (hot && m >= 890) v *= 2;
      bars.push([hhmm(m), o, h, l, c, v]); px = c;
    }
    days[dts[d]] = bars;
    if (d > 0) { const hi = Math.max(...bars.filter((b) => +b[0].slice(0, 2) * 60 + +b[0].slice(2) <= 570).map((b) => b[2])); rawRows++; const ev = hi >= prevClose * 1.05; ev && rawEvents++; if (prevHot) { hotRows++; ev && hotEv++; } }
    prevClose = close; prevHot = hot;
  }
  api.GpScan(days, null, sc, "S" + s, "종목" + s);
}
const r = api.GpAn(sc, { basis: "any", noLimit: false });
console.log("base 상승/하락 %", r.base.rate.toFixed(1), r.base.dRate.toFixed(1), "하락건수", r.base.d); console.log("rows", sc.rows.length, "raw", rawRows, "| events app", r.nE, "raw", rawEvents, "| base rate %", r.base.rate.toFixed(2));
console.log("전날 hot 후 사건 확률(직접)", (hotEv / hotRows * 100).toFixed(1), "%");
for (const f of r.feats) { console.log("■", f.t); for (const b of f.bins) console.log("  ", b.lb.padEnd(18), String(b.s.n).padStart(5), String(b.s.e).padStart(4), b.s.rate == null ? "-" : b.s.rate.toFixed(1) + "%", "x" + (b.L == null ? "-" : b.L.toFixed(1)), "반대", b.s.dRate == null ? "-" : b.s.dRate.toFixed(1) + "%", "앞/뒤", b.L1 == null ? "-" : b.L1.toFixed(1), b.L2 == null ? "-" : b.L2.toFixed(1), b.flag, "| 순방향차", b.N1 == null ? "-" : b.N1.toFixed(1), b.N2 == null ? "-" : b.N2.toFixed(1), b.flag2); }
console.log("perDay", r.perDay, "days", r.days);
const ex = api.GpExport(sc, { basis: "any", noLimit: false }); console.log("export", ex.counts, JSON.stringify(ex.events[0]), ex.def.basis);
const r2 = api.GpAn(sc, { basis: "open", noLimit: true }); console.log("open기준 ok", r2.ok, r2.nE, r2.n, "(전체", r.n, ")");
