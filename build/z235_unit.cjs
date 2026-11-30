const fs=require("fs");const src=fs.readFileSync(__dirname+"/../src/app.js","utf8");
const i=src.indexOf("// DIP-BEGIN"),j=src.indexOf("function DipHist");
const bad=[];
const store={};const ls={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
const api=new Function("localStorage","Xx","bt",src.slice(i,j)+"\nreturn {DpScan,DpStat,DpLiveCheck,DpLive,DpSnapSave,DpSnapLoad,DpText};")(ls,async(id)=>REC[id],()=>({}));
// 합성 기록 (z234와 같은 데이터)
const pg={},cs={};let buy=0,sell=0;
const price=(m)=>m<=550?9800+(m-540)*50:m<=560?10300-(m-550)*30:m<=568?10000-(m-560)*60:m===569?9560:m===570?9610:9610+(m-570)*30;
for(let m=540;m<=580;m++){buy+=m>=569?9000:3000;sell+=m>=569?2000:4000;const k=String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0")+"00";pg[k]=[buy-sell,buy,sell,price(m)];cs[k]=[m>=569?115:95,m>=569?95:100,100,100,price(m)]}
const REC={"20261130:000001":{date:"20261130",code:"000001",name:"합성",pg,cs,hg:[]}};
// 눌림 직후(09:28=568분) → dip, 반등 확인(570분) → turn
const a=api.DpLiveCheck(REC["20261130:000001"],568),b=api.DpLiveCheck(REC["20261130:000001"],570);
if(!a||a.stage!=="dip")bad.push("눌림 단계 "+JSON.stringify(a&&a.stage));
if(!b||b.stage!=="turn")bad.push("전환 단계 "+JSON.stringify(b&&b.stage));
// 알림: 중복 방지
(async()=>{const msgs=[];
 const n1=await api.DpLive("20261130",["000001"],568,{"000001":"합성"},(t,x)=>msgs.push([t,x]));
 const n2=await api.DpLive("20261130",["000001"],569,{"000001":"합성"},(t,x)=>msgs.push([t,x]));
 if(n1!==1||n2!==0)bad.push("알림 건수 "+n1+","+n2);
 if(!/-1%.*-2%/.test(msgs[0]?.[1]||""))bad.push("저점 참고가 문구");
 const n3=await api.DpLive("20261130",["000001"],570,{"000001":"합성"},(t,x)=>msgs.push([t,x]));
 if(n3!==1||!/전환 포착/.test(msgs[1]?.[0]||"전환 포착"&&msgs[msgs.length-1][0]))bad.push("전환 알림 "+n3);
 // 스냅샷 저장·복사 텍스트
 const all=api.DpScan(REC["20261130:000001"]);api.DpSnapSave("20261130",all,1);
 const sn=api.DpSnapLoad();if(!sn["20261129"]||!sn["20261130"])bad.push("스냅샷");
 const t=api.DpText(sn);if(!t.includes("11/29(처음 계산)")||!t.includes("11/30"))bad.push("복사 텍스트");
 // 소스 확인
 for(const [k,m] of [["buyUntilMin: 550","매수 시간 제한"],["if (false && o.sell && e && e.qty > 0","매도 개입 차단"],["atgpt.trailrestore.v1","추적 손절 복구"],["SgThemeCodes(2)","테마 2종목"],["thmSet.has(le)","테마 종목 전체 수집"],["DpLive(I, ie, wt.minutes","알림 호출"],["DpAutoDone.has(I)","일일 자동 저장"]])src.includes(k)||bad.push(m);
 console.log(bad.length?"실패 "+bad.join(" | "):"OK z235");process.exit(bad.length?1:0)})();
