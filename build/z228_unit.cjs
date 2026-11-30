// Z228: 총 자산 — 키움 추정자산 > D+2예수금+평가 > 주문가능+평가 (추정 보정 사용 안 함)
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const cut = (a, b) => { const i = src.indexOf(a); const j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("없음 " + a); return src.slice(i, j); };
const body = cut("  function V4(t) {", "  function vk(t, e, n) {") + cut("  function xk(t, e) {", "  function Gc(t) {");
const $e = (v, d = 0) => { const n = Number(String(v ?? "").replace(/[+,]/g, "")); return String(v ?? "") === "" || !Number.isFinite(n) ? d : n; };
const on = (v) => Math.abs($e(v)), or = (v) => String(v || "").replace(/\D/g, "").padStart(6, "0").slice(-6);
const qo = (t, keys) => { const d = t?.data || t || {}; for (const k of keys) if (Array.isArray(d[k])) return d[k]; return []; };
const { xk } = new Function("$e", "on", "or", "qo", body + "\nreturn { xk };")($e, on, or, qo);
const rows = { acnt_evlt_remn_indv_tot: [
  { stk_cd: "A042510", stk_nm: "라온시큐어", rmnd_qty: "95", pur_pric: "18768", cur_prc: "18830", evlt_amt: "1788850", evltv_prft: "-10207", prft_rt: "-0.57" },
  { stk_cd: "A356680", stk_nm: "엑스게이트", rmnd_qty: "212", pur_pric: "14120", cur_prc: "14290", evlt_amt: "3029480", evltv_prft: "8992", prft_rt: "0.30" }], tot_evlt_amt: "4818330" };
const bad = [], chk = (n, a, b) => { if (a !== b) bad.push(`${n}: ${a} ≠ ${b}`); };
const a1 = xk({ entr: "8788293", d2_entra: "5212619", ord_alow_amt: "5230919" }, rows);
chk("주문가능", a1.equity, 5230919 + a1.stockEval); chk("라벨", a1.equitySrc, "주문가능+평가"); chk("참고값", a1.eqAlt.d2 + "/" + a1.eqAlt.entr, "5212619/8788293");
const a2 = xk({ entr: "8788293", ord_alow_amt: "5230919" }, rows);
chk("주문가능2", a2.equity, 5230919 + a2.stockEval); chk("없는 값은 null", a2.eqAlt.d2, null);
const a3 = xk({ entr: "8788293", d2_entra: "5212619" }, { ...rows, prsm_dpst_aset_amt: "10030000" });
chk("추정자산은 참고만", a3.eqAlt.prsm, 10030000);
if (a1.equity < 10.0e6 || a1.equity > 10.1e6) bad.push("총자산이 1천만 원 근처가 아님 " + a1.equity);
console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z228 · 총자산 " + a1.equity);
process.exit(bad.length ? 1 : 0);
