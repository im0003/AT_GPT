const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [name, file] of [["원본", "Z179-original.html"], ["재빌드", "dist/index.html"]]) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", (e) => errs.push("pageerror: " + e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 120)); });
    await p.goto("file:///home/claude/s26z/" + file); await p.waitForTimeout(2500);
    const txt = await p.evaluate(() => document.body.innerText);
    const tabs = await p.evaluate(() => [...document.querySelectorAll("nav button, .tabs button, [role=tab]")].map((e) => e.innerText.trim()).filter(Boolean));
    res[name] = { len: txt.length, foot: (txt.match(/빌드 [0-9A-Z-]+/) || [""])[0], errs: errs.slice(0, 5), tabs, txt };
    await ctx.close();
  }
  await b.close();
  const a = res["원본"], c = res["재빌드"];
  console.log("원본:", a.len, a.foot, "오류", a.errs.length, a.errs); console.log("재빌드:", c.len, c.foot, "오류", c.errs.length, c.errs);
  console.log("탭:", JSON.stringify(a.tabs), JSON.stringify(c.tabs));
  const norm=(t)=>t.replace(/[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?/g,"T"); console.log("첫 화면 글자 동일(시계 제외):", norm(a.txt)===norm(c.txt)); if(norm(a.txt)!==norm(c.txt)){const x=norm(a.txt).split("\n"),y=norm(c.txt).split("\n");x.forEach((l,i)=>{if(l!==y[i])console.log("차이:",l,"|",y[i])})}
  console.log(a.txt.slice(0, 200).replace(/\n/g, " | "));
})();
