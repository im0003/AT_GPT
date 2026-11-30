const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");
const i=src.indexOf("// DIP-BEGIN"),j=src.indexOf("// DIP-END");
const bad=[];if(i<0||j<0){console.log("DIP 블록 없음");process.exit(1)}
const api=new Function(src.slice(i,j)+"\nreturn {DpScan,DpStat,DpSim,DpCfg};")();
// 합성: 09:20 고점 10000 → 9:28 9650(-3.5%) → 9:29 9690, 9:30 9730(+0.8% 2분) ; 이후 +2%까지
const pg={},cs={};let net=0,buy=0,sell=0;
const price=(m)=>{if(m<=560)return 10000-((m-540)*0);if(m<=568)return 10000-(m-560)*60;if(m===569)return 9560;if(m===570)return 9610;return 9610+(m-570)*30};
// 변동폭 3% 이상 확보를 위해 9:00~9:19에 10300까지 올렸다 내리기
const pr=(m)=>m<=550?9800+(m-540)*50:m<=560?10300-(m-550)*30:price(m);
for(let m=540;m<=600;m++){buy+=m>=569?9000:3000;sell+=m>=569?2000:4000;net=buy-sell;const k=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0");pg[k+"00"]=[net,buy,sell,pr(m)];cs[k+"00"]=[m>=569?115:95,m>=569?95:100,100,100,pr(m)]}
const ev=api.DpScan({date:"20261130",code:"000001",name:"합성",pg,cs});
if(!ev.length)bad.push("눌림 신호 없음");
const e=ev.find(x=>x.ok);
if(!e)bad.push("기준 통과 신호 없음 "+JSON.stringify(ev.map(x=>[x.m,x.dd.toFixed(1),x.p2.toFixed(2),x.bs.toFixed(2),x.csd,x.rng.toFixed(1)])));
// 고저폭 3% 미만 종목 제외
const flat={},cf={};for(let m=540;m<=600;m++){const k=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0");const p=10000+(m%2?30:-30)+(m>=569?0:0);flat[k+"00"]=[0,0,0,p];cf[k+"00"]=[100,100,100,100,p]}
if(api.DpScan({date:"1",code:"2",pg:flat,cs:cf}).length)bad.push("조용한 종목 제외 안 됨");
if(!(api.DpStat(ev).done>=0))bad.push("통계");
if(!src.includes("DipCard, {}"))bad.push("카드 연결 없음");
console.log(bad.length?"실패 "+bad.join(" | "):"OK z234 · 신호 "+ev.length+"건 / 통과 "+ev.filter(x=>x.ok).length);process.exit(bad.length?1:0);
