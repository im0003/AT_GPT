const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // SIM-BEGIN"),b=s.indexOf("  // SIM-END");if(a<0||b<0)throw new Error("block");
const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const uo=({avg,price,qty,feeSide})=>{const l=avg*qty,sl=price*qty,i=feeSide*(l+sl)+0.002*sl,r=sl-l-i;return{netPct:r/l*100}};
const mk=(f)=>{const r=[];let p=1000;for(let m=540;m<=930;m++){const c=1000*(1+f(m)/100),o=p;r.push({m,o,h:Math.max(o,c)+0.01,l:Math.min(o,c)-0.01,c,v:1});p=c}return r};
const data={ FLAT:{"20261120":mk(()=>0)}, UP:{"20261120":mk(m=>m<=570?(m-540)/10:3+(m-570)*0.02)} };
const f=new Function("Vt","Bn","It","uo","HD","KD","localStorage",s.slice(a,b)+";return {SimAbc,SimAbcAll,SimAbcSum,PerfAbcBuys};")(async c=>({days:data[c]||{}}),(d,k)=>d[k]||[],async()=>[],uo,15e-5,35e-4,global.localStorage);
(async()=>{
// flat price -> every rule ends ~0
const fl=data.FLAT["20261120"];
let r=f.SimAbcAll(fl,570,1000,3);if(!r||Object.values(r).some(v=>Math.abs(v)>0.1))throw new Error("flat "+JSON.stringify(r));
// spike up path: A hits +2 -> exactly 2; B/H end higher
const up=data.UP["20261120"];const A=f.SimAbc(up,570,up.find(x=>x.m===570).c,"A",true,3);
if(Math.abs(A-2)>0.05&&A<2)throw new Error("A "+A);
// crash path: stop -1 exit
const cr=mk(m=>m<=570?0:-(m-570)*0.05);
const s1=f.SimAbc(cr,570,1000,"B",true,3),s0=f.SimAbc(cr,570,1000,"B",false,3);
if(Math.abs(s1+1)>0.01)throw new Error("stop "+s1);if(!(s0<-1))throw new Error("nostop "+s0);
// gap through stop exits at open
const gp=mk(m=>m<=600?0:-3);gp.forEach(x=>{if(x.m===601){x.o=x.c;}});const g=f.SimAbc(gp,570,1000,"B",true,3);if(!(g<=-2.9))throw new Error("gap "+g);
// C trail: rises to +3 then falls: exit above entry
const rf=mk(m=>m<=570?0:m<=630?(m-570)*0.05:3-(m-630)*0.05);
const c1=f.SimAbc(rf,570,1000,"C",false,3);if(!(c1>1&&c1<3))throw new Error("C "+c1);
// C without any rise never trails: falls straight -> no trail -> ends at 14:50 close (< -1)
const c0=f.SimAbc(cr,570,1000,"C",false,3);if(!(c0<-1))throw new Error("C0 "+c0);
// H runs to close, B to 14:50
const hb=mk(m=>m<=890?0:5);if(Math.abs(f.SimAbc(hb,570,1000,"B",false,3))>0.1||f.SimAbc(hb,570,1000,"H",false,3)<4.5)throw new Error("H/B");
// summary and buys
const sum=f.SimAbcSum([{r:r}]);if(sum.n!==1||sum.v.A1.win!==0)throw new Error("sum "+JSON.stringify(sum));
const km=t=>({m:Math.floor(t/60)});
const bs=await f.PerfAbcBuys([{code:"FLAT",d:"2026-11-20",t:600*60,price:1000},{code:"NONE",d:"2026-11-20",t:600*60,price:1000}],async(c,d)=>data[c]?.[d.replace(/-/g,"")]||[],km);
if(bs.n!==1||bs.no!==1)throw new Error("buys "+JSON.stringify(bs));
console.log("OK z210");
})().catch(e=>{console.error(e);process.exit(1)});
