window.IROHA_MASTERED_BALANCE=(()=>{
'use strict';
const app=window.app,store=IROHA_STORAGE,KEY='jp_mastered_word_check_v1',DAY=86400000,LIMIT=30,BASE=20,TARGET=15,hash=value=>{let h=2166136261;for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
// Risk-first long-term retrieval audit. Preserve previous results and normal SRS schedules.
const VERSION=5, DIRS=['produce','recognize'];
const num=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
function plan(state,words){
 const date=app._todayStr(),now=Date.now(),midnight=new Date;midnight.setHours(0,0,0,0);state.history=state.history||{};
 const same=state.date===date,upgrade=state.balanceVersion!==VERSION;
 const answered=same?[...new Set(state.answered||[])].filter(k=>app.srs.data[k]):[],done=new Set(answered);
 const qualified=key=>{const r=app.srs.data[key],w=words.get(key);return !!(w&&IROHA_LEARNING_SCOPE.allowed(w)&&r&&String(w.q||w.k||'').trim()&&String(w.a||w.m||'').trim()&&num(r.interval)>=14&&(num(r.successStreak)>=2||num(r.reps)>=4)&&num(r.lastQuality)>=3)};
 const tier=k=>app.srs.isMastered(app.srs.data[k])?'long':'settling';
 const chapter=k=>String(words.get(k)?.ch||words.get(k)?.raw?.ch||0);
 const hist=k=>state.history[k]||{};
 const cooldown=k=>{const h=hist(k),a=h.directions?.produce,b=h.directions?.recognize;return h.correct===false?7:a?.correct&&b?.correct?(num(a.streak)>=2&&num(b.streak)>=2?28:21):h.correct===true?7:0};
 const eligible=k=>qualified(k)&&num(app.srs.data[k].nextReviewDate)>now&&num(app.srs.data[k].lastReviewAt)<midnight.getTime()&&now-num(hist(k).at)>=cooldown(k)*DAY;
 const pending=new Map();
 try{const wrong=JSON.parse(store.getItem('jp_evening_errors_v1')||'{}');for(const row of Object.values(wrong.records||{})){
 if(row.family!=='word'||row.status!=='pending')continue;
 const d=row.question?.prompt==='뜻을 보고 일본어를 떠올리세요.'?'produce':row.question?.prompt==='읽는 법과 뜻을 떠올리세요.'?'recognize':null;
 if(d){if(!pending.has(row.sourceKey))pending.set(row.sourceKey,new Set());pending.get(row.sourceKey).add(d);}
 }}catch{} // No data loss or suppression if the unrelated wrong-note store cannot be read.
 const can=(k,d)=>!pending.get(k)?.has(d);
 const dirs={},tiers={},counts=new Map(),tierCounts={long:0,settling:0},directionCounts={long:{produce:0,recognize:0},settling:{produce:0,recognize:0}};
 const selected=[],seen=new Set();
 function add(k,d,t){if(seen.has(k)||selected.length>=Math.max(LIMIT,answered.length))return;seen.add(k);selected.push(k);tiers[k]=t;dirs[k]=d;tierCounts[t]++;directionCounts[t][d]++;counts.set(chapter(k),(counts.get(chapter(k))||0)+1)}
 for(const k of answered){const h=hist(k),d=state.directions?.[k]||h.direction;add(k,DIRS.includes(d)?d:'produce',state.tiers?.[k]==='long'?'long':state.tiers?.[k]==='settling'?'settling':tier(k));if(!DIRS.includes(d)){delete dirs[k];directionCounts[tiers[k]].produce--;}}
 if(same)for(const k of state.keys||[]){const d=state.directions?.[k]==='recognize'?'recognize':'produce';if(!done.has(k)&&words.has(k)&&app.srs.data[k])add(k,d,state.tiers?.[k]==='long'?'long':state.tiers?.[k]==='settling'?'settling':tier(k));}
 const age=at=>Math.max(0,(now-num(at))/DAY);
 const skills=app.skillData||{};
 function score(k,d){const r=app.srs.data[k],h=hist(k),dh=h.directions?.[d],other=h.directions?.[d==='produce'?'recognize':'produce'];
  const sinceReview=age(r.lastReviewAt||r.lastPracticeAt||now),sinceCheck=h.at?age(h.at):sinceReview;
  const sid=k.startsWith('sid:')?k.split(':')[1]:'';
  const kind=d==='produce'?'recall':'meaning',skill=sid?skills['sk:'+sid+':'+kind]?.[kind]:null;
  const risk= Math.min(30,8*Math.log2(1+num(r.lapses))) + (num(r.lastQuality)===3?8:0) + Math.min(10,num(r.avgResponseMs)/1000) + (skill?16*num(skill.wrong)/Math.max(1,num(skill.seen)):0);
  const directional=dh?(dh.correct===false?28: -Math.min(18,6*num(dh.streak))) : (other?18:12);
  const slowRecall=num(dh?.responseSamples)>0?Math.min(8,Math.max(0,num(dh.avgResponseMs)/1000-3)):0;
  const previousFailure=h.correct===false?20:0;
  const freshness=h.at?Math.min(10,sinceCheck/4):12;
  return risk+directional+slowRecall+previousFailure+freshness+Math.min(24,24*sinceReview/Math.max(14,num(r.interval)))+Math.min(60,(dh?.at?age(dh.at):sinceCheck)*0.6)-(h.correct===true&&!dh&&!other?6:0);
 }
 let assignedWord=new Set();try{const daily=JSON.parse(store.getItem('jp_rebuild_daily_plan_v1')||'{}');if(String(daily.date||'').replace(/-(0)([1-9])(?=-|$)/g,'-$2')===String(date).replace(/-(0)([1-9])(?=-|$)/g,'-$2'))assignedWord=new Set([...(daily.reviewKeys||[]),...(daily.newKeys||[]),...(daily.extraKeys||[]),...(daily.extraSeenKeys||[])]);}catch{}
 const candidates=[...words.keys()].filter(k=>!seen.has(k)&&!assignedWord.has(k)&&eligible(k)&&DIRS.some(d=>can(k,d)));
 const scores=new Map(candidates.map(k=>[k,{produce:score(k,'produce'),recognize:score(k,'recognize')}]));
 const quotas={produce:10,recognize:5};
 while((!same||upgrade)&&selected.length<LIMIT&&candidates.length){
  const available=['long','settling'].filter(t=>candidates.some(k=>tier(k)===t));
  available.sort((a,b)=>Number(tierCounts[a]>=TARGET)-Number(tierCounts[b]>=TARGET)||tierCounts[a]-tierCounts[b]);
  const t=available[0];
  // Two production recalls per recognition recall, independently within each tier.
  const ds=DIRS.slice().sort((a,b)=>Number(directionCounts[t][a]>=quotas[a])-Number(directionCounts[t][b]>=quotas[b])||directionCounts[t][a]/quotas[a]-directionCounts[t][b]/quotas[b]);
  const d=ds.find(d=>candidates.some(k=>tier(k)===t&&can(k,d)));
  let best=-1,bestValue=-Infinity;
  for(let i=0;i<candidates.length;i++){const k=candidates[i];if(tier(k)!==t||!can(k,d))continue;const value=scores.get(k)[d]-3*(counts.get(chapter(k))||0)+parseInt(hash(date+'|'+k+'|'+d),36)/4294967296;if(value>bestValue){best=i;bestValue=value}}
  if(best<0)break;add(candidates.splice(best,1)[0],d,t);
 }
 const previousBase=same?(Array.isArray(state.baseKeys)?state.baseKeys:(state.keys||[])):[];
 const baseKeys=same&&previousBase.length?previousBase.filter(k=>seen.has(k)):selected.slice(0,BASE);
 // Never increase a fixed base, or reassign an additional item to the base.
 const baseSet=new Set(baseKeys),extraKeys=selected.filter(k=>!baseSet.has(k));
 Object.assign(state,{baseKeys,extraKeys,version:1,srsPolicy:44,balanceVersion:VERSION,limit:LIMIT,minInterval:14,poolSize:[...words.keys()].filter(qualified).length,date,keys:selected,directions:dirs,tiers,answered:answered.filter(k=>seen.has(k)),failed:(same&&state.failed||[]).filter(k=>done.has(k)),shared:(same&&state.shared||[]).filter(k=>seen.has(k))});
 const raw=JSON.stringify(state);if(store.getItem(KEY)!==raw)store.setItem(KEY,raw);return state;
}
function direction(key){try{const p=JSON.parse(store.getItem(KEY)||'{}');return p.directions?.[key]==='recognize'?'recognize':'produce'}catch{return 'produce'}}
(IROHA_SRS_V44["masteredPlan"]=plan);
IROHA_MASTERED_CHECK.limit=BASE;
const reviewPolicy=IROHA_REVIEW_POLICY;window.IROHA_REVIEW_POLICY=Object.freeze({...reviewPolicy,masteredResult(record,quality,at){return Number(quality)>=3?{...record,masteredCheckAt:at,lastPracticeAt:at}:reviewPolicy.masteredResult(record,quality,at)}});
IROHA_HOME_V17.addAfterRender('mastered-candidate-count',()=>{try{const p=IROHA_MASTERED_CHECK.plan(),node=document.getElementById('rbMasteredCheckSub');if(node)node.textContent=(IROHA_MASTERED_CHECK.progress().done?'기본 장기 점검 완료':'기본 '+IROHA_MASTERED_CHECK.progress().answered+' / '+IROHA_MASTERED_CHECK.progress().assigned+'개 점검');}catch{}});
const afterLoad=function(){return IROHA_WORD_VIEW.afterMasteredLoad.apply(this,arguments)};
const afterReveal=function(){return IROHA_WORD_VIEW.afterMasteredReveal.apply(this,arguments)};
if(document.getElementById('screen-zen')?.classList.contains('active'))app.renderZenHome();
return Object.freeze({version:VERSION,limit:LIMIT,plan,direction,afterLoad,afterReveal});
})();