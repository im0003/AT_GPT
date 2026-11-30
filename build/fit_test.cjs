const { chromium } = require("playwright"); const http = require("http"), fs = require("fs");
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(fs.readFileSync("dist/index.html")); }).listen(8769);
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript(() => {
    const of = window.fetch; window.__calls = [];
    window.fetch = async (u, o) => {
      const s = String(u);
      if (s.includes("/api/candles/")) {
        window.__calls.push(s);
        const d = new Date(Date.now() + 9 * 36e5), ymd = d.toISOString().slice(0, 10).replace(/-/g, ""); const pd = new Date(Date.now() + 9 * 36e5 - 864e5).toISOString().slice(0, 10).replace(/-/g, "");
        const c = []; let px = 10000;
        for (const day of [pd, ymd]) for (let m = 540; m <= 800; m++) { const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0"); const o = px; px = px * (1 + (day === ymd ? 0.0004 : 0.0001) + ((m % 7) - 3) * 0.0002); c.push({ ts: day + hh + mm + "00", t: hh + ":" + mm, o, h: Math.max(o, px) * 1.001, l: Math.min(o, px) * 0.999, c: px, v: 20000 + (m % 11) * 3000 }); }
        return new Response(JSON.stringify({ candles: c }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return of(u, o);
    };
  });
  await p.goto("http://localhost:8769/"); await p.waitForTimeout(500);
  await p.evaluate(() => { const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); localStorage.setItem("atgpt.pick.v1", JSON.stringify({ [d]: [{ code: "278470", name: "에이피알", theme: "관심종목" }] })); });
  await p.reload(); await p.waitForTimeout(800);
  await p.getByText("정보", { exact: true }).first().click(); await p.waitForTimeout(800);
  await p.getByText("오늘의 주도주 후보").first().click().catch(() => {}); await p.waitForTimeout(2500);
  const info = await p.evaluate(() => (document.body.innerText.match(/적합 \d+ · 시점 \d+|점수 [가-힣 ]+/g) || []).join(" | "));
  await p.getByText("오늘", { exact: true }).first().click(); await p.waitForTimeout(2500);
  const today = await p.evaluate(() => { const t = document.body.innerText; const i = t.indexOf("주도주 평가"); return i >= 0 ? t.slice(i, i + 520) : "카드 없음"; });
  console.log("정보탭:", info); console.log("오늘탭 본문:", (await p.evaluate(() => document.body.innerText)).replace(/\n/g, " / ").slice(0, 700)); console.log("오늘탭:", today.replace(/\n/g, " / ")); console.log("calls", await p.evaluate(() => window.__calls.length), "errs", errs.length, errs.slice(0, 2));
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message.slice(0, 300)); process.exit(1); });
