import fs from 'node:fs/promises';
const groups=[
{id:'ai_semis',name:'AI·반도체',kr:['반도체_설계(fabless)','반도체_생산','반도체_후공정','반도체_전공정장비'],symbols:['NVDA','AMD','AVGO','MRVL','MU','TSM','ASML']},
{id:'datacenter_power',name:'데이터센터·전력',kr:['스마트 그리드','전력설비','전력저장장치(ESS)'],symbols:['VRT','ETN','GEV','CEG','VST','PWR','HUBB']},
{id:'robotics',name:'로봇·자동화',kr:['로봇_지능형','공장자동화'],symbols:['ISRG','TER','SYM','ROK','ABB']},
{id:'defense_space',name:'방산·우주',kr:['방위산업','우주항공'],symbols:['LMT','RTX','RKLB','ASTS','NOC']},
{id:'software_ai',name:'AI 소프트웨어',kr:['클라우드 컴퓨팅','SI(시스템통합)'],symbols:['PLTR','NOW','SNOW','CRM','ORCL']},
{id:'batteries_ev',name:'전기차·배터리',kr:['2차전지_완제품','2차전지_소재(양극화물질등)'],symbols:['TSLA','RIVN','ALB','QS','ON']},
{id:'biotech',name:'바이오·제약',kr:['신약개발/기술수출','바이오_바이오시밀러/베터'],symbols:['LLY','VRTX','MRNA','REGN','AMGN']}];
async function getChart(sym,range='5d',interval='1d') {const u=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}`;const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 AT_GPT/1.0'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`${sym} HTTP ${r.status}`);const j=await r.json(),v=j.chart?.result?.[0];if(!v)throw Error(`${sym} missing`);return v;}
const syms=[...new Set(['SPY','QQQ','DIA','IWM','^GSPC','^IXIC','^DJI',...groups.flatMap(x=>x.symbols)])],quotes={},fail=[];
for(const s of syms){try{const r=await getChart(s),q=r.indicators.quote[0],c=(q.close||[]).filter(Number.isFinite),last=c.at(-1),prev=c.at(-2);if(last>0)quotes[s]={sym:s,name:r.meta.shortName||r.meta.longName||s,price:+last.toFixed(3),chg:prev>0?+((last/prev-1)*100).toFixed(2):0};else throw Error('invalid close');}catch(e){fail.push(String(e.message||e));}}
const old=await fs.readFile('us.json','utf8').then(JSON.parse).catch(()=>null),indices=['SPY','QQQ','DIA','IWM','^GSPC','^IXIC','^DJI'].filter(s=>quotes[s]).map(s=>quotes[s]);
if(indices.length<4&&old?.indices?.length>=4)throw Error('Too few benchmark quotes; preserving previous file');
const krIdx={};for(const [sym,key] of [['^KS11','KOSPI'],['^KQ11','KOSDAQ']]){try{const r=await getChart(sym,'6mo','1d'),q=r.indicators.quote[0];krIdx[key]=(r.timestamp||[]).map((t,i)=>[new Date(t*1000).toISOString().slice(0,10).replaceAll('-',''),q.open?.[i]??null,q.high?.[i]??null,q.low?.[i]??null,q.close?.[i]??null,q.volume?.[i]??0]).filter(x=>Number.isFinite(x[4]));}catch(e){fail.push(String(e.message||e));}}
if(!krIdx.KOSPI?.length&&!old?.krIdx?.KOSPI?.length)throw Error('KOSPI history unavailable; refusing initial publish');
const themes=groups.map(g=>{const members=g.symbols.map(s=>quotes[s]).filter(Boolean),avg=members.length?+(members.reduce((a,x)=>a+x.chg,0)/members.length).toFixed(2):0;return {...g,avg,members:members.map(x=>({...x}))};});
const data={version:1,updatedAt:new Date().toISOString(),indices,themes,krIdx:Object.keys(krIdx).length?krIdx:old.krIdx,krFail:fail.slice(0,12),source:'Yahoo Finance chart endpoint; delayed data may apply'};
await fs.writeFile('us.json',JSON.stringify(data,null,2)+'\n');console.log(`us.json: ${indices.length} benchmarks, ${themes.length} themes, KOSPI ${data.krIdx.KOSPI?.length||0} rows, KOSDAQ ${data.krIdx.KOSDAQ?.length||0} rows`);
