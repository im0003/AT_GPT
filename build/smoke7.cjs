const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 412, height: 900 } })).newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message)); const seen = new Set();
  await p.route("**/api/**", (r) => { const u = new URL(r.request().url()).pathname; seen.add(u);
    const body = u === "/api/index" ? { ok: true, kospi: { cur: 5100.12, fluRt: -3.2 }, kosdaq: { cur: 650.5, fluRt: -4.1 } } : u === "/api/health" ? { ok: true, serverTime: Date.now(), mode: "mock", hasCredentials: true, session: { live: false, exchange: "KRX" }, limits: {}, config: {}, day: {}, stopLossEvents: [], autoSells: [], watcher: {} } : { ok: false, error: "mock" };
    r.fulfill({ status: u === "/api/index" || u === "/api/health" ? 200 : 404, contentType: "application/json", body: JSON.stringify(body) }); });
  await p.addInitScript(() => { localStorage.setItem("atgpt.idx.v1", JSON.stringify([{ ts: Date.parse("2026-11-19T09:36:00Z"), d: "2026-11-19", m: 1116, k: { cur: 5137.89, flu: 1.39 }, q: { cur: 684.81, flu: 3.32 } }])); });
  await p.goto("http://localhost:8765/index.html"); await p.waitForTimeout(2500); await p.getByText("정보", { exact: true }).first().click({ timeout: 8000 }).catch((e)=>console.log("탭 클릭 실패")); await p.waitForTimeout(3000);
  const t = await p.evaluate(() => document.body.innerText); const i0=t.indexOf("오늘 시장");console.log(t.slice(Math.max(0,i0), i0+260).replace(/\n+/g, " | ")); console.log([...seen].join(" "), errs.slice(0, 2));
  await p.getByText("장 시황 브리핑").first().click().catch(()=>{}); await p.waitForTimeout(1500); const t2=await p.evaluate(()=>document.body.innerText); const j=t2.indexOf("지수 동향"); console.log("브리핑:", t2.slice(j, j+200).replace(/\n+/g," | ")); await p.screenshot({ path: "/home/claude/patch/m.png" }); await b.close();
})();
