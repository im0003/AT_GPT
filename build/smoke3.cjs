const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file:///home/claude/s26z/dist/index.html"); await p.waitForTimeout(1500);
  let found = null;
  for (const t of ["오늘", "정보", "잔고", "설정"]) {
    await p.getByText(t, { exact: true }).first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900);
    const has = await p.evaluate(() => document.body.innerText.includes("갭상승(09:30까지 +5%)")); if (has) { found = t; break; }
  }
  console.log("카드가 보이는 탭:", found);
  if (found) {
    await p.getByText("갭상승(09:30까지 +5%) 전날 특징").first().click(); await p.waitForTimeout(600);
    await p.getByRole("button", { name: "갭상승 사건 찾기" }).click(); await p.waitForTimeout(2500);
    const txt = await p.evaluate(() => document.body.innerText); const i = txt.indexOf("갭상승 사건 전날 특징");
    console.log(txt.slice(i, i + 700).replace(/\n+/g, " | "));
  }
  console.log("JS 예외:", errs.length, errs.slice(0, 3));
  await p.screenshot({ path: "/home/claude/patch/card.png" }); await b.close();
})();
