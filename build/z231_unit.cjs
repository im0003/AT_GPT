// Z231: 오늘 손익(거래 기준) — 체결내역 조회 실패일에도 저장된 체결 행으로 계산, 자산 증감은 참고로만
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../src/app.js", "utf8");
const bad = [];
if (!src.includes('let M = u?.[d]?.raw, $ = M ? ts(M) : [];\n        if ($.length || ($ = FillRowsAsRaw(d)), !$.length) return null;')) bad.push("체결 행 대체 경로 없음");
if (!src.includes("하루 시작 대비 자산 증감 ")) bad.push("자산 증감 참고 표시 없음");
console.log(bad.length ? "실패 " + bad.join(" | ") : "OK z231");
process.exit(bad.length ? 1 : 0);
