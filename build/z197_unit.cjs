const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  function FillRowsSave("),b=s.indexOf("  var RULEVER =");
const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const f=new Function("localStorage",s.slice(a,b)+";return {FillRowsSave,UsStale};")(global.localStorage);
// FillRows: dedupe + merge
f.FillRowsSave("2026-11-24",{cntr:[{ord_no:"1",stk_cd:"A",stk_nm:"가",io_tp_nm:"-매도",cntr_pric:"100",cntr_qty:"5",ord_stt:"체결"}]});
f.FillRowsSave("2026-11-24",{cntr:[{ord_no:"1",stk_cd:"A",stk_nm:"가",io_tp_nm:"-매도",cntr_pric:"100",cntr_qty:"5",ord_stt:"체결"},{ord_no:"2",stk_cd:"B",stk_nm:"나",io_tp_nm:"+매수",cntr_pric:"50",cntr_qty:"2",ord_stt:"체결"}]});
f.FillRowsSave("2026-11-25",JSON.stringify({cntr:[{ord_no:"9",ord_stt:"체결"}]}));
f.FillRowsSave("2026-11-26",{cntr:[]});
const o=JSON.parse(store["atgpt.fillrows.v1"]);
if(Object.keys(o["2026-11-24"]).length!==2||!o["2026-11-25"]||o["2026-11-26"])throw new Error("fillrows "+JSON.stringify(o));
// UsStale: KST times -> ms (KST = UTC+9)
const kst=(y,m,d,h,mi)=>Date.UTC(y,m-1,d,h,mi)-9*36e5;
const t=(ses,when)=>f.UsStale(ses,when);
if(t("20261123",kst(2026,11,24,7,0))!=="")throw new Error("11/24 07:00 with 11/23 should be fresh");
if(t("20261120",kst(2026,11,24,7,0))==="")throw new Error("11/24 07:00 with 11/20 should be stale");
if(t("20261120",kst(2026,11,24,6,30))!=="")throw new Error("11/24 06:30 expects 11/20 (not yet closed+40min)");
if(t("20261120",kst(2026,11,23,12,0))!=="")throw new Error("Mon noon expects Fri 11/20");
if(t("20261123",kst(2026,11,25,12,0))==="")throw new Error("Wed noon with 11/23 stale");
if(t("",kst(2026,11,24,7,0))!=="")throw new Error("empty");
console.log("OK z197");
