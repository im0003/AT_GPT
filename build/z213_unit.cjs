const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // COV-BEGIN"),b=s.indexOf("  // COV-END");if(a<0||b<0)throw new Error("block");
const st={};const ue=(k,d)=>k in st?JSON.parse(JSON.stringify(st[k])):d,we=(k,v)=>{st[k]=JSON.parse(JSON.stringify(v))};
const bars={AAA:{days:{"20261105":[1],"20261106":[1]}},BBB:{days:{"20261106":[1],"20261120":[1]}},CCC:{days:{}}};
const f=new Function("ue","we","It","Vt","Xs",s.slice(a,b)+";return {FlowHb,FlowPri,PerfCoverBuild};")(ue,we,async()=>Object.keys(bars).map(c=>({code:c})),async c=>bars[c],async()=>[{date:"2026-11-20",code:"AAA",cs:{"091500":[1]},pg:{"091500":[1],"093500":[2]},hg:[["091400"]]}]);
(async()=>{
for(const m of [540,541,541,545])f.FlowHb("20261126",m);
if(JSON.stringify(st["atgpt.flowhb.v1"]["20261126"])!=="[540,541,545]")throw new Error("hb "+JSON.stringify(st));
for(let i=0;i<15;i++)f.FlowHb("202611"+String(10+i),540);
if(Object.keys(st["atgpt.flowhb.v1"]).length!==12)throw new Error("trim");
st["atgpt.pick.v1"]={"2026-11-26":[{code:"P1"},{code:"P2"}],"2026-11-25":[{code:"OLD"}]};
const p=f.FlowPri([{code:"H1"}],"20261126");if(!p.has("H1")||!p.has("P1")||!p.has("P2")||p.has("OLD"))throw new Error("pri "+[...p]);
st["atgpt.idx.v1"]=[{d:"2026-06-01",ts:1,k:{cur:9000}},{d:"2026-11-20",ts:5,k:{cur:5000}},{d:"2026-11-20",ts:9,k:{cur:4900}}];
const c=await f.PerfCoverBuild();
if(c.bars.from!=="20261105"||c.bars.to!=="20261120"||c.bars.days!==3||c.bars.stocks!==2||c.bars.mo["2026-11"].d!==3)throw new Error("bars "+JSON.stringify(c.bars));
if(c.idx.from!=="2026-06-01"||c.idx.a!==9000||c.idx.b!==4900||c.idx.days!==2)throw new Error("idx "+JSON.stringify(c.idx));
if(c.flow["20261120"].cs!==1||c.flow["20261120"].pg!==2)throw new Error("flow");
console.log("OK z213");
})().catch(e=>{console.error(e);process.exit(1)});
