// Z220: 프로그램·가격 1분 표 — 키움 응답 해석과 경로 확인
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const i = src.indexOf("    async programRows(e) {"), j = src.indexOf("    async flowDaily(", i);
if (i < 0 || j < 0) { console.log("programRows 없음"); process.exit(1); }
const body = src.slice(i, j).replace("async programRows(e)", "async function programRows(e)");
const ro = (t) => { const v = Number(String(t ?? "").trim().replace(/^([+-])\1+/, "$1")); return Number.isFinite(v) ? v : NaN; };
const mk = new Function("ro", `${body}; return programRows;`)(ro);
const fake = { nowMs: () => Date.UTC(2026, 10, 27, 0, 5), call: async () => ({ prm_trde_trnsn: [
  { tm: "080100", cur_prc: "+358500", pre_sig: "2", pred_pre: "+9500", prm_netprps_qty: "-45", prm_netprps_amt: "-16" },
  { tm: "080200", cur_prc: "+361000", pre_sig: "2", pred_pre: "+12000", prm_netprps_qty: "-34", prm_netprps_amt: "-12" },
  { tm: "080000", cur_prc: "-349000", pre_sig: "5", pred_pre: "-500", prm_netprps_qty: "-10", prm_netprps_amt: "-3" },
  { tm: "080215", cur_prc: "+360500", pre_sig: "2", pred_pre: "+11500", prm_netprps_qty: "-40", prm_netprps_amt: "-14" },
  { tm: "080130", cur_prc: "+358000", pre_sig: "2", pred_pre: "+9000", prm_netprps_qty: "-50", prm_netprps_amt: "-17" },
  { tm: "합계", cur_prc: "0" }] }) };
mk.call(fake, "035420").then((r) => {
  const bad = [];
  if (!r.ok || r.rows.length !== 3 || r.rows.map((x) => x.tm.slice(0, 4)).join() !== "0802,0801,0800") bad.push("행 수 " + r.rows.length);
  if (r.rows[0].tm !== "080215" || r.rows[0].cur !== 360500 || r.rows[0].chg !== 11500 || r.rows[0].net !== -40) bad.push("최신 행 " + JSON.stringify(r.rows[0]));
  if (r.rows[2].cur !== 349000 || r.rows[2].chg !== -500) bad.push("하락 부호 " + JSON.stringify(r.rows[2]));
  if (!/\/api\\\/prog\\\//.test(src.replace(/\\\\/g, "\\")) && !src.includes("api\\/prog\\/")) bad.push("경로 없음");
  if (!src.includes("ProgTable, { code: w, card: true }")) bad.push("후보 행 연결 없음");
  console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z220");
  process.exit(bad.length ? 1 : 0);
});
