const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const mock of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    if (mock) await p.route("**/api/**", (r) => { const u = r.request().url(); const body = u.includes("/api/index") ? { ok: true, kospi: { cur: 5100.12, fluRt: -3.2, open: 5200, high: 5210, low: 5050 }, kosdaq: { cur: 650.5, fluRt: -4.1, open: 680, high: 681, low: 645 } } : { ok: true, mode: "server" }; r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }); });
    await p.addInitScript(() => { localStorage.setItem("atgpt.idx.v1", JSON.stringify([{ ts: Date.parse("2026-11-19T09:36:00Z"), d: "2026-11-19", m: 1116, k: { cur: 5137.89, flu: 1.39 }, q: { cur: 684.81, flu: 3.32 } }])); });
    await p.goto("http://localhost:8765/index.html"); await p.waitForTimeout(1500);
    await p.getByText("정보", { exact: true }).first().click(); await p.waitForTimeout(2500);
    const t = await p.evaluate(() => document.body.innerText); const i = t.indexOf("오늘 시장");
    console.log(mock ? "[모의 서버 응답]" : "[서버 없음]", t.slice(i, i + 260).replace(/\n+/g, " | "), "| 예외", errs.length, errs.slice(0, 2));
    await ctx.close();
  }
  await b.close();
})();
