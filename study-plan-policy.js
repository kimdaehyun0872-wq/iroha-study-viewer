/* Deterministic bounded, mixed review selection. No data mutation outside
   the caller's existing record/plan store. */
(()=>{'use strict';
 // 청해·독해 하루 기본 10개: 오늘 로드맵 ②③ 칸과 같은 숫자 (2026-12-09)
 const LIMITS=Object.freeze({word:40,mastered:20,listening:10,reading:10});
 const TOTAL=Object.freeze({mastered:30,listening:30,reading:40});
 const uniq=xs=>[...new Set(xs.map(String).filter(Boolean))];
 function mix(rows,{key=r=>r.key,group=r=>r.group||'other',limit=Infinity,maxRun=2}={}){
  const seen=new Set(),pool=[];
  for(const row of rows){const id=String(key(row));if(!id||seen.has(id))continue;seen.add(id);pool.push(row);}
  const selected=[];let last=null,run=0;
  while(pool.length&&selected.length<limit){
   // Keep chronological/risk priority within each category, while choosing
   // the highest-ranked other category when the current run is too long.
   let i=0;
   if(run>=maxRun&&String(group(pool[0]))===last){const next=pool.findIndex(r=>String(group(r))!==last);if(next>=0)i=next;}
   const [row]=pool.splice(i,1),g=String(group(row));run=g===last?run+1:1;last=g;selected.push(row);
  }
  return selected;
 }
 // Completion records are never truncated, even if this version is installed
 // midway through a day in which the prior app assigned more work.
 function fixed({previous,day,cap,candidates=[],completed=[],key=r=>r.key,group=r=>r.group||'other',trim=false}){
  const done=uniq(completed);
  if(previous?.day===day&&Array.isArray(previous.keys)){
   // 같은 날 이미 정한 목록은 그대로 쓴다. 단, 한도가 줄었으면 푼 것은 모두 남기고 안 푼 것만 한도까지 줄인다.
   let keys=uniq(previous.keys);
   const solved=keys.filter(k=>done.includes(k)),open=keys.filter(k=>!done.includes(k));
   if(trim&&Number.isFinite(cap)&&keys.length>cap)keys=uniq([...solved,...open.slice(0,Math.max(0,cap-solved.length))]);
   return {day,keys,completed:done.filter(k=>keys.includes(k))};
  }
  const doneSet=new Set(done);
  const pending=mix(candidates.filter(r=>!doneSet.has(String(key(r)))),{key,group,limit:Math.max(0,cap-done.length)});
  return {day,keys:uniq([...done,...pending.map(key)]),completed:done};
 }
 const remaining=(plan,done)=>{const d=new Set(done);return plan.keys.filter(k=>!d.has(k));};
 // Spread only future successful long intervals by up to a narrow bound.
 // No deferral for weak items or existing schedules; deterministic tie-break.
 function spreadDelay({delay,quality,key,at,loads={}}){
  const DAY=86400000;if(quality<4||!Number.isFinite(delay)||delay<7*DAY)return delay;
  const days=Math.round(delay/DAY),width=Math.min(2,Math.floor(days*.08));
  if(!width)return delay;
  const date=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(t));
  let best=delay,bestScore=Infinity;
  for(let offset=-width;offset<=width;offset++){
   const d=Math.max(DAY,Math.min(45*DAY,delay+offset*DAY)),id=date(at+d);
   const score=Number(loads[id]||0)*3+Math.abs(offset);
   if(score<bestScore){bestScore=score;best=d;}
  }
  return best;
 }
 function homePlan(summary,wrong){
   const clean=(id,label,group,p,actual)=>{const original=Math.max(0,Number(p?.assigned)||0),answered=Math.min(original,Math.max(0,Number(p?.answered)||0));const value=actual??p?.remaining,remaining=Array.isArray(value)?value.length:value==null?original-answered:Math.max(0,Number(value)||0);return {id,label,group,assigned:answered+remaining,answered,remaining};};
   const rows=[clean('rbWordReviewBtn','단어·표현 복습','word',summary.word),clean('rbNewWordsBtn','신규 단어','word',summary.newlyAdded),clean('rbMasteredCheckBtn','장기 단어 점검','word',summary.mastered),clean('rbExamReviewHomeBtn','청해 복습','exam',summary.exam?.listening,summary.exam?.listening?.all),clean('rbExamReadingHomeBtn','독해 복습','exam',summary.exam?.reading,summary.exam?.reading?.all),clean('wrong-review','오답 복습','wrong',{assigned:wrong?.assigned,answered:wrong?.answered},wrong?.ready)];
   return {rows,assigned:rows.reduce((n,r)=>n+r.assigned,0),answered:rows.reduce((n,r)=>n+r.answered,0),remaining:rows.reduce((n,r)=>n+r.remaining,0)};
 }
 function extraWordRows(rows,plan,masteredKeys=[],dayKey=()=>'',records={}){
   const excluded=new Set([...(plan.reviewKeys||[]),...(plan.extraSeenKeys||[]),...(plan.extraAnswered||[]),...masteredKeys]);
   return rows.filter(r=>!excluded.has(r.key)&&!(records[r.key]?.lastReviewAt&&dayKey(records[r.key].lastReviewAt)===plan.date));
 }
 window.IROHA_DAILY_PLAN_V2=Object.freeze({LIMITS,TOTAL,uniq,mix,fixed,remaining,spreadDelay,homePlan,extraWordRows});
})();
