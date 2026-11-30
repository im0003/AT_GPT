const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8");
const a=s.indexOf("  // EVT-BEGIN"),b=s.indexOf("  // VAL-END");if(a<0||b<0)throw new Error("block");
const f=new Function("It","Vt","Bn","SimPat","Xs",s.slice(a,b)+";return {VaShape,VaNormal,VaJudge,VaLines,EvTab,VaMed};")(async()=>[],async()=>null,()=>[],()=>null,async()=>[]);
const ck=(c,m)=>{if(!c)throw new Error(m)};
// 1) VaShape: 새 저점, 반등 시도, 재시험
const mk=(l,c)=>({m:570,o:c,h:Math.max(l,c)+0.1,l,c,v:10});
let r=[];for(let i=0;i<30;i++)r.push(mk(100-i*0.1,100-i*0.1));
// 마지막 10봉: 하락 → 저점 → 반등 +0.5% → 저점 재접근
let base=r.length;const seq=[[97,97.1],[96.5,96.6],[96,96.2],[95.5,95.6],[95,95.2],[95.4,96.0],[95.8,96.1],[95.6,95.9],[95.2,95.5],[95.05,95.3]];
for(const [l,c] of seq)r.push(mk(l,c));
let sh=f.VaShape(r,r.length-1);
ck(sh&&sh.bn===1&&sh.rt===1,"shape bn/rt "+JSON.stringify(sh));
ck(sh.nl>=3,"nl "+sh.nl);ck(sh.tsp<0,"tsp");
let r2=r.slice(0,r.length-5);sh=f.VaShape(r2,r2.length-1);ck(sh.bn===0&&sh.rt===0,"no bounce "+JSON.stringify(sh));
ck(f.VaShape(r.slice(0,8),7)===null,"short");
// 2) VaNormal: 20일 미만이면 null, 중앙값
const keys=[];for(let i=0;i<25;i++)keys.push("202610"+String(i+1).padStart(2,"0"));
const day=k=>{let o=[];for(let m=560;m<=600;m++)o.push({m,o:100,h:101,l:99,c:100,v:100+(k.slice(-2)==="05"?9999:0)});return o};
let nm=f.VaNormal(keys,day,"20261030",580);ck(nm&&Math.abs(nm.rg-2)<1e-9&&nm.vv===500,"norm "+JSON.stringify(nm));
ck(f.VaNormal(keys.slice(0,10),day,"20261030",580)===null,"norm few");
// 3) VaJudge
const rnd=(()=>{let x=12345;return()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}})();
const evs=[],dm={};
for(let d=0;d<30;d++){const dk="2026"+String(7+Math.floor(d/20)).padStart(2,"0")+String(1+d%20).padStart(2,"0");dm[dk]=d%2?1:-1;
 for(let i=0;i<40;i++){const hi=i%2,noise=rnd(),
  up=rnd()<(hi?0.8:0.3),rev=d>=20?(hi?0.3:0.8):(hi?0.8:0.3),up2=rnd()<rev;
  evs.push({side:"drop",day:dk,res:up?"up":(rnd()<0.5?"down":"neu"),f:{vol:hi?1.5:0.2,rp:noise,tsp:rnd(),bn:hi,rt:rnd()<0.5?1:0,nl:Math.floor(rnd()*4),t:rnd()*60,sab:rnd()*100,ndr:rnd(),nvol:rnd(),nvw:rnd()}});
  // rev: 학습에서만 맞는 특징
  evs[evs.length-1].f.rp=hi?(d<20?0.9:0.1)+rnd()*0.05:(d<20?0.1:0.9)+rnd()*0.05;
  evs[evs.length-1].res=(d<20?up:up2)?"up":evs[evs.length-1].res==="up"?"neu":evs[evs.length-1].res;
 }}
// vol 은 학습·검증 모두 같은 방향이 되도록 res 를 vol 기준으로 다시 정함
for(const e of evs){const hi=e.f.vol>1;e.res=(rnd()<(hi?0.8:0.3))?"up":"neu"}
// rp 는 학습에서만 방향이 맞고 검증에서 뒤집힘
for(const e of evs){const d=e.day;const idx=Object.keys(dm).sort().indexOf(d);}
const v=f.VaJudge(evs,dm,100);
ck(!v.few&&v.nDays===30&&v.nTr===20,"judge dims "+JSON.stringify([v.nDays,v.nTr]));
const vol=v.rows.find(r=>r.tl==="반등"&&r.k==="vol");ck(vol&&vol.v==="통과","vol pass "+JSON.stringify(vol));
const noisy=v.rows.filter(r=>r.tl==="반등"&&["tsp","t","sab","nvol"].includes(r.k));ck(noisy.every(r=>r.v!=="통과"),"noise pass "+JSON.stringify(noisy.map(r=>[r.k,r.v])));
// 장세·검증 뒤집힘: 학습에서만 맞는 신호는 통과 못 함
const evs2=evs.map(e=>({...e,f:{...e.f}}));const ds=[...new Set(evs2.map(e=>e.day))].sort();
for(const e of evs2){const late=ds.indexOf(e.day)>=20;if(late){const hi=e.f.vol>1;e.res=(rnd()<(hi?0.3:0.8))?"up":"neu"}}
const v2=f.VaJudge(evs2,dm,100),vol2=v2.rows.find(r=>r.tl==="반등"&&r.k==="vol");ck(vol2.v!=="통과"&&vol2.c[1]===false,"flip must fail "+JSON.stringify(vol2));
// 표본 부족
const v3=f.VaJudge(evs.filter(e=>ds.indexOf(e.day)<5),dm,10);ck(v3.few===true,"few");
// 같은 입력은 같은 결과(고정 시드)
const v4=f.VaJudge(evs,dm,100);ck(JSON.stringify(v4.thr)===JSON.stringify(v.thr),"deterministic");
const L=f.VaLines(v);ck(L.some(x=>/통과/.test(x))&&L.some(x=>/하락 구간 한정/.test(x)),"lines");ck(f.VaLines(v3)[1].includes("표본 부족"),"few line");
// 4) EvTab 빈 높음 구간
const ev=[];for(let i=0;i<40;i++)ev.push({f:{pk:i<14?0:-(1+i%4)},res:i%3?"up":"down"});
const t=f.EvTab(ev,"길게","반납").join("\n");ck(/≥|높음\(/.test(t)&&!/구간별 \d+\/\d+\/0건/.test(t),"evtab "+t);
console.log("OK z214",v.rows.filter(r=>r.v==="통과").length,"pass;",vol.t1.d.toFixed(0),vol.te.d.toFixed(0));
