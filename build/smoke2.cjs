const { chromium } = require("playwright");
const norm = (t) => t.replace(/[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?/g, "T").replace(/\?t=\d+/g, "").replace(/Z1(79|80|81|82|83|84|85|86|87|88|89|90|91|92|93|94|95|96|97|98|99|100|101|102|103|104|105|106|107|108|109|110|111|112|113|114|115|116|117|118|119|120|121|122|123|124|125|126|127|128|129|130|131|132|133|134|135|136|137|138|139|140|141)/g, "Z");
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const [name, file] of [["원본", "Z179-original.html"], ["재빌드", "dist/index.html"]]) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 900 } }); const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto("file:///home/claude/s26z/" + file); await p.waitForTimeout(1500); const texts = {};
    for (const t of ["오늘", "정보", "잔고", "설정"]) { await p.getByText(t, { exact: true }).first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900);
      const n = 0; await p.waitForTimeout(300);
      texts[t] = norm(await p.evaluate(() => document.body.innerText)); texts[t + "_n"] = n; }
    out[name] = { texts, errs }; await ctx.close();
  }
  await b.close(); const a = out["원본"], c = out["재빌드"];
  for (const t of ["오늘", "정보", "잔고", "설정"]) console.log(t, "글자수", a.texts[t].length, c.texts[t].length, "동일:", a.texts[t] === c.texts[t], "펼친 수", a.texts[t + "_n"], c.texts[t + "_n"]);
  console.log("실행 오류(JS 예외): 원본", a.errs.length, "재빌드", c.errs.length, c.errs.slice(0, 3));
})();
