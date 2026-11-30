const fs = require("fs"), s = fs.readFileSync("src/app.js", "utf8");
const a = s.indexOf("  function CandCalc"), b = s.indexOf("  function CandBadge");
const Mc = new Map(), Sd = new Map();
const CandCalc = new Function("Mc", "Sd", s.slice(a, b) + "; return CandCalc;")(Mc, Sd);
Mc.set("A", { flu1: 6.2, tv: 4.5e10 }); Sd.set("A", { s: { foreign: 3000, inst: 4000, rows: [{ foreign: 800, inst: 500 }] } });
console.log("US테마+전자료", JSON.stringify(CandCalc("A", { us: 5.2, kw: 3 })));
console.log("자료 일부만", JSON.stringify(CandCalc("B", { kw: 1 })));
Mc.set("C", { flu1: -2, tv: 5e9 }); console.log("약한 종목", CandCalc("C", { us: -1, kw: -2 }).score);
console.log("없음", CandCalc("Z", {}));
