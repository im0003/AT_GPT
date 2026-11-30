// Z227: 체결내역 조회가 실패한 날에도 저장해 둔 체결 행으로 평가를 만든다(체결 안 된 주문은 제외)
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const cut = (a, b) => { const i = src.indexOf(a); const j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("없음 " + a); return src.slice(i, j); };
const fe = cut("var FE = ", "  function L0(");
const l0 = cut("  function L0(", "  function _2(");
const fr = cut("  function FillRowsAsRaw(", "  function UsStale(");
const store = {};
const localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const code = `${fe.replace(/^var FE/, "var FE")}\n${l0}\n${fr}\nreturn { L0, FillRowsAsRaw };`;
const { L0, FillRowsAsRaw } = new Function("localStorage", code)(localStorage);
const D = "2026-11-27";
store["atgpt.fillrows.v1"] = JSON.stringify({ [D]: {
  "1|체결": { n: "1", c: "042510", s: "라온시큐어", i: "+매수", p: "18940", q: "47", st: "체결", t: "094200" },
  "2|체결": { n: "2", c: "356680", s: "엑스게이트", i: "+매수정정", p: "14310", q: "62", st: "체결", t: "094445" },
  "3|체결": { n: "3", c: "356680", s: "엑스게이트", i: "+매수", p: "14021", q: "100", st: "체결", t: "095452" },
  "4|체결": { n: "4", c: "042700", s: "한미반도체", i: "-매도", p: "155313", q: "8", st: "체결", t: "111414" },
  "5|접수": { n: "5", c: "356680", s: "엑스게이트", i: "-매도", p: "14430", q: "212", st: "접수", t: "141300" },
} });
const raw = FillRowsAsRaw(D);
const bad = [];
if (raw.length !== 4) bad.push("체결 행 수 " + raw.length);
const orders = [{ t: Date.parse(D + "T14:13:00+09:00"), code: "356680", side: "sell", qty: 212, price: 14430, avg: 14120, src: "user" }];
const ev = L0(raw, D, orders);
if (ev.some((e) => e.code === "356680" && e.side === "sell")) bad.push("체결 안 된 매도가 포함됨");
if (ev.filter((e) => e.side === "buy").length !== 3) bad.push("매수 수 " + ev.length);
const hm = ev.find((e) => e.code === "042700");
if (!hm || hm.side !== "sell" || hm.price !== 155313) bad.push("한미 매도");
if (FillRowsAsRaw("2026-11-28").length) bad.push("없는 날은 빈 목록");
console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z227");
process.exit(bad.length ? 1 : 0);
