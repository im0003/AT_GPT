const { chromium } = require("playwright"); const http = require("http"), fs = require("fs");
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(fs.readFileSync("dist/index.html")); }).listen(8768);
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 900 }, acceptDownloads: true }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8768/"); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.setItem("atgpt.pick.v1", JSON.stringify({ "2026-11-20": [{ code: "278470", name: "에이피알", theme: "x" }] })); localStorage.setItem("atgpt.pickrec.v1", JSON.stringify([{ ts: Date.now(), d: "20261123", code: "278470", name: "에이피알", ev: "pick", px: 250000 }])); localStorage.setItem("atgpt.usrec.v1", JSON.stringify({ "20261120": { themes: [] } })); localStorage.setItem("atgpt.settings.v6", JSON.stringify({ secret: "KEY" })); });
  await p.reload(); await p.waitForTimeout(1200);
  await p.getByText("설정", { exact: true }).first().click(); await p.waitForTimeout(600);
  await p.getByText("테스트·진단").first().click().catch(() => {}); await p.waitForTimeout(400);
  await p.getByText("🗂 전체 기록 내려받기").first().click(); await p.waitForTimeout(400);
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 15000 }), p.getByRole("button", { name: "전체 기록 내려받기" }).click()]);
  console.log(await p.evaluate(() => (document.body.innerText.match(/분봉 저장 현황[^\n]*|받을 분봉 없음[^\n]*/) || ["없음"])[0]));
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message.slice(0, 300)); process.exit(1); });
