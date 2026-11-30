const { chromium } = require("playwright"); const http = require("http"), fs = require("fs");
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(fs.readFileSync("dist/index.html")); }).listen(8767);
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8767/"); await p.waitForTimeout(500);
  await p.evaluate(() => { localStorage.setItem("atgpt.pick.v1", JSON.stringify({ "2026-11-20": [{ code: "430690", name: "한싹", theme: "x" }] })); });
  await p.reload(); await p.waitForTimeout(24000);
  const r = await p.evaluate(() => ({ tried: localStorage.getItem("atgpt.autosave.v1") }));
  console.log("autosave key:", r.tried, "| errs", errs.length, errs.slice(0, 2));
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message.slice(0, 300)); process.exit(1); });
