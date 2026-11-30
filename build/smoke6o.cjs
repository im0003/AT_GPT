const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 412, height: 900 } })).newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message)); const seen = new Set();
  await p.route("**/api/**", (r) => { const u = new URL(r.request().url()).pathname; seen.add(u);
    const body = u === "/api/index" ? { ok: true, kospi: { cur: 5100.12, fluRt: -3.2 }, kosdaq: { cur: 650.5, fluRt: -4.1 } } : u === "/api/health" ? { ok: true, mode: "server", session: { live: false } } : { ok: false, error: "mock" };
    r.fulfill({ status: u === "/api/index" || u === "/api/health" ? 200 : 404, contentType: "application/json", body: JSON.stringify(body) }); });
  await p.addInitScript(() => { localStorage.setItem("atgpt.idx.v1", JSON.stringify([{ ts: Date.parse("2026-11-19T09:36:00Z"), d: "2026-11-19", m: 1116, k: { cur: 5137.89, flu: 1.39 }, q: { cur: 684.81, flu: 3.32 } }])); });
  await p.goto("http://localhost:8766/index.html"); await p.waitForTimeout(3000);
  const t = await p.evaluate(() => document.body.innerText); console.log(t.slice(0, 300).replace(/\n+/g, " | ")); console.log([...seen].join(" "), errs.slice(0, 2));
  await p.screenshot({ path: "/home/claude/patch/m.png" }); await b.close();
})();
