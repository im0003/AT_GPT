const { chromium } = require("playwright"); const fs = require("fs");
const cut = (f) => { const s = fs.readFileSync(f, "utf8"); const i = s.indexOf('var XD = "atgpt.bt"'), j = s.indexOf("  var N0 = /* @__PURE__ */ new Map()", i); return s.slice(i, j); };
const oldCode = cut("/home/claude/patch/app.js.z181"), newCode = cut("src/app.js");
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext()).newPage(); await p.goto("http://localhost:8765/");
  const r = await p.evaluate(async ([oldCode, newCode]) => {
    const mk = (code, db) => new Function(code.replace('"atgpt.bt"', JSON.stringify(db)) + "; return { Vo, Oo, Vt, qa, It, Wx };")();
    const hh = (m) => String(Math.floor(m / 60)).padStart(2, "0") + String(m % 60).padStart(2, "0");
    const stock = (i, nd) => { const days = {}; for (let d = 0; d < nd; d++) { const k = String(20260101 + d); const bars = []; for (let m = 540; m <= 930; m++) bars.push([hh(m), 100, 101, 99, 100, 1000]); days[k] = bars; } return { code: "S" + i, name: "종목" + i, days, daily: [], updatedAt: 1 + i }; };
    const out = {}; const N = 80, ND = 130;
    // 1) old build data (no summary rows), old It timing
    const O = mk(oldCode, "t_old"); for (let i = 0; i < N; i++) await O.qa(stock(i, ND));
    let t0 = performance.now(); const ro = await O.It(); out.oldIt_ms = Math.round(performance.now() - t0); out.oldCount = ro.length;
    // 2) same data, new code: first call migrates, second is fast
    const Nw = mk(newCode, "t_old");
    t0 = performance.now(); const r1 = await Nw.It(); out.newFirst_ms = Math.round(performance.now() - t0);
    t0 = performance.now(); const r2 = await Nw.It(); out.newSecond_ms = Math.round(performance.now() - t0);
    const key = (a) => JSON.stringify(a.slice().sort((x, y) => x.code < y.code ? -1 : 1));
    out.sameAsOld = key(ro) === key(r2) && r2.length === N;
    // 3) new write path updates summary
    await Nw.qa(stock(5, 40)); await Nw.qa(stock(999, 7)); const r3 = await Nw.It();
    out.s5days = r3.find((x) => x.code === "S5").dayCount; out.s999days = r3.find((x) => x.code === "S999")?.dayCount; out.n3 = r3.length;
    // 4) stale row cleanup: delete a stock raw (as an old build might), summary must drop it
    const db = await Nw.Vo(); await new Promise((ok) => { const tx = db.transaction("stocks", "readwrite"); tx.objectStore("stocks").delete("S7"); tx.oncomplete = ok; });
    const r4 = await Nw.It(); out.afterRawDelete = r4.length + " / S7 있음? " + r4.some((x) => x.code === "S7");
    // 5) stock written by old code after migration (no summary) is picked up
    await O.qa(stock(1234, 3)); const r5 = await Nw.It(); out.oldWriterPickedUp = r5.some((x) => x.code === "S1234" && x.dayCount === 3);
    // 6) concurrent calls
    const rr = await Promise.all([Nw.It(), Nw.It(), Nw.It()]); out.concurrent = rr.map((x) => x.length).join(",");
    // 7) Vt still returns full data; Wx clears both
    const v = await Nw.Vt("S3"); out.vtDays = Object.keys(v.days).length; await Nw.Wx(); const r6 = await Nw.It(); out.afterClear = r6.length;
    return out;
  }, [oldCode, newCode]);
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
