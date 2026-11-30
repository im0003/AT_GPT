const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 412, height: 900 } })).newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file:///home/claude/s26z/dist/index.html"); await p.waitForTimeout(1500);
  await p.getByText("정보", { exact: true }).first().click(); await p.waitForTimeout(900);
  await p.getByText("🚀 갭상승", { exact: false }).first().click(); await p.waitForTimeout(800);
  const btn = p.getByRole("button", { name: /갭상승 사건 찾기/ }); console.log("버튼 수", await btn.count());
  await btn.first().scrollIntoViewIfNeeded(); await btn.first().click(); await p.waitForTimeout(3000);
  const txt = await p.evaluate(() => document.body.innerText); const i = txt.indexOf("다음 날 09:30까지");
  console.log(i < 0 ? "카드 본문 없음" : txt.slice(i, i + 900).replace(/\n+/g, " | "));
  console.log("JS 예외:", errs.length, errs.slice(0, 3)); await b.close();
})();
