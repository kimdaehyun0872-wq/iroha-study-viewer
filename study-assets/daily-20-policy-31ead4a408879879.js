
window.IROHA_DAILY_20=(()=>{
'use strict';
const limit=20, newExamLimit=10, listeningReviewLimit=30, readingLimit=40, allReviewLimit=70, sectionLimit=section=>section==='reading'?readingLimit:listeningReviewLimit;
const day=t=>IROHA_REVIEW_POLICY.day(t??Date.now());
const unique=values=>[...new Set(values)];
function grammar(plan){
const selected=new Set();
for(const kind of['new','review']){
const rows=plan.items.filter(row=>row.kind===kind);
let slots=Math.max(0,limit-rows.reduce((n,row)=>n+Number(plan.progress[row.key]?.done||0),0));
for(const row of rows)if(plan.progress[row.key]?.done>0)selected.add(row.key);
for(const row of rows){
const progress=plan.progress[row.key];
const remaining=Math.max(0,progress.total-progress.done);
if(!remaining||!slots)continue;
selected.add(row.key);
slots-=Math.min(slots,remaining);
}
}
plan.items=plan.items.filter(row=>selected.has(row.key));
plan.dailyLimit=limit;
plan.done=['new','review'].every(kind=>grammarView(plan,kind).done);
return plan;
}
function grammarView(plan,kind){
const rows=plan.items.filter(row=>row.kind===kind);
const answered=rows.reduce((n,row)=>n+Number(plan.progress[row.key]?.done||0),0);
const pending=rows.reduce((n,row)=>n+Math.max(0,plan.progress[row.key].total-plan.progress[row.key].done),0);
const remaining=Math.min(pending,Math.max(0,limit-answered));
return{assigned:answered+remaining,answered,remaining,done:!remaining};
}
function unit(exam){
const key=IROHA_STORAGE.getItem('jp_exam_active_unit_v1')||'people';
return exam.reviewInventory().find(row=>row.key===key);
}
function ledger(data){
if(data.dailyLearning?.date===day())return data.dailyLearning;
const graded=Object.entries(data.qSrs||{}).filter(([,row])=>Number(row.last)>0&&day(row.last)===day()).map(([id])=>Number(id));
const legacyReview=data.dailyReview?.date===day()?Math.max(0,Number(data.dailyReview.done)||0):0;
return{version:1,date:day(), new:[],review:[],legacyIds:graded,
legacyNew:graded.length,legacyReview};
}
function examProgress(exam,section,kind){
let answered=0,totalAnswered=0,unlearned=0;
for(const row of exam.reviewInventory().filter(row=>row.section===section)){
const record=ledger(row.data);
const excluded=new Set(row.questions.filter(question=>row.section==='reading'&&question.kind==='drill').map(question=>Number(question.id)));
const included=ids=>ids.filter(id=>!excluded.has(Number(id)));
const learned=included(record.new),reviewed=included(record.review),legacy=included(record.legacyIds);
const excludedLegacy=record.legacyIds.length-legacy.length;
const legacyNew=Math.max(0,Number(record.legacyNew||0)-excludedLegacy),legacyReview=Math.max(0,Number(record.legacyReview||0)-excludedLegacy);
answered+=(kind==='new'?learned:reviewed).length+(kind==='new'?legacyNew:legacyReview);
totalAnswered+=unique([...learned,...reviewed,...legacy]).length+Math.max(0,legacyReview-legacy.length);
if(kind==='new')unlearned+=row.questions.filter(question=>!(row.section==='reading'&&question.kind==='drill')&&!row.data.qSrs?.[String(question.id)]).length;
}
const remaining=kind==='new'?unlearned:Math.max(0,sectionLimit(section)-answered);
return{answered,remaining,totalAnswered};
}
function examKind(exam,id){return exam.data.qSrs?.[String(id)]?'review':'new';}
function canExam(exam,id,kind=examKind(exam,id)){
const current=unit(exam);
if(!current||!current.questions.some(question=>Number(question.id)===Number(id)))return false;
// 신규(처음 푸는) 청해·독해는 하루 10개씩 (2026-12-10)
if(kind==='new')return examProgress(exam,current.section,'new').answered<newExamLimit;
if(exam.view==='lesson')return true;
return examProgress(exam,current.section,'review').remaining>0;
}
function recordExam(exam,id,quality){
const record=ledger(exam.data),numeric=Number(id);
if(Number(quality)===2&&exam.view==='lesson'&&
(record.new.includes(numeric)||record.review.includes(numeric)))return;
const kind=exam.view==='review'?'review':examKind(exam,id);
record[kind]=unique([...record[kind],numeric]);
exam.data.dailyLearning=record;
if(kind==='review')exam.data.dailyReview={date:record.date,done:record.review.length+Number(record.legacyReview||0)};
}
const fixedKey='jp_fixed_exam_plan_v1';
function fixedPlan(exam,section,rows){
 const nowDay=day(),storage=IROHA_STORAGE;
 let root;
 try{root=JSON.parse(storage.getItem(fixedKey)||'null')}catch{throw Error('오늘 교재 복습 계획을 확인해 주세요.')}
 if(!root||root.date!==nowDay)root={version:1,date:nowDay,sections:{}};
 if(!root.sections||typeof root.sections!=='object')throw Error('오늘 교재 복습 계획을 확인해 주세요.');
 const inventory=new Map(exam.reviewInventory().filter(u=>u.section===section).map(u=>[u.key,u]));
 const done=[];
 for(const u of inventory.values()){const l=ledger(u.data);for(const id of [...l.review,...l.legacyIds])if(u.questions.some(q=>Number(q.id)===Number(id)&&!(section==='reading'&&q.kind==='drill')))done.push(u.key+':'+id);}
 const candidates=rows.filter(row=>inventory.has(row.unit));
 const key=row=>row.unit+':'+row.id,group=row=>{const u=inventory.get(row.unit),q=u?.questions.find(q=>Number(q.id)===Number(row.id));return (q?.kind||u?.key||'other')+'|'+(u?.key||'');};
 const plan=window.IROHA_DAILY_PLAN_V2.fixed({previous:root.sections[section],day:nowDay,cap:window.IROHA_DAILY_PLAN_V2.LIMITS[section],candidates,completed:done,key,group,trim:true});
 if(!window.IROHA_HOME_BOOT_PENDING){const next={day:plan.day,keys:plan.keys,completed:plan.completed};if(JSON.stringify(root.sections[section])!==JSON.stringify(next)){root.sections[section]=next;storage.setItem(fixedKey,JSON.stringify(root));}}
 return plan;
}
// 추가(미리 복습) 문제 목록을 그날 한 번 정해 저장한다 (2026-12-09).
// 홈에 보이는 개수와 들어가서 푸는 문제가 항상 같은 목록에서 나온다.
// 저장한 목록을 다 풀면(또는 더 이상 복습 대상이 아니면) 그때 새 목록을 만든다.
const extraKey='jp_extra_exam_plan_v1';
function todayDone(exam,section){
 const done=new Set();
 for(const u of exam.reviewInventory().filter(u=>u.section===section)){const l=ledger(u.data);for(const id of [...l.review,...l.legacyIds])done.add(u.key+':'+id);}
 return done;
}
function frozenExtra(exam,fresh,{key,rowsByKey,allFixed,inventory,room}){
 const nowDay=day(),storage=IROHA_STORAGE;
 let root;
 try{root=JSON.parse(storage.getItem(extraKey)||'null')}catch{root=null}
 if(!root||root.version!==1||root.date!==nowDay||!root.sections||typeof root.sections!=='object')root={version:1,date:nowDay,sections:{}};
 const out=[];let changed=false;
 for(const section of['listening','reading']){
  const done=todayDone(exam,section);
  const saved=Array.isArray(root.sections[section])?root.sections[section]:[];
  let pending=saved.filter(k=>!done.has(k)&&rowsByKey.has(k)&&!allFixed.has(k)&&inventory.get(rowsByKey.get(k).unit)?.section===section);
  if(!pending.length){
   const next=fresh.filter(row=>inventory.get(row.unit)?.section===section).map(key);
   if(JSON.stringify(next)!==JSON.stringify(saved)){root.sections[section]=next;changed=true;}
   pending=next;
  }
  out.push(...pending.slice(0,room[section]).map(k=>rowsByKey.get(k)));
 }
 if(changed&&!window.IROHA_HOME_BOOT_PENDING){try{storage.setItem(extraKey,JSON.stringify(root))}catch{}}
 return out;
}
function filterExamDue(exam,rows,limited=false){
const inventory=new Map(exam.reviewInventory().map(row=>[row.key,row]));
const seen=new Set();
const slots=Object.fromEntries(['listening','reading'].map(section=>[section,examProgress(exam,section,'review').remaining]));
const ordered=rows.slice().sort((a,b)=>Number(a.r?.next||0)-Number(b.r?.next||0)||(a.unit+':'+a.id).localeCompare(b.unit+':'+b.id)).filter(row=>{
const source=inventory.get(row.unit),key=row.unit+':'+row.id;
if(!source||seen.has(key)||!source.questions.some(question=>Number(question.id)===Number(row.id)&&!(source.section==='reading'&&question.kind==='drill')))return false;
seen.add(key);
return true;
});
if(!limited)return ordered;
const key=row=>row.unit+':'+row.id;
const plans=Object.fromEntries(['listening','reading'].map(section=>[section,fixedPlan(exam,section,ordered)]));
const selected=new Set(Object.values(plans).flatMap(plan=>plan.keys.filter(k=>!plan.completed.includes(k))));
const allFixed=new Set(Object.values(plans).flatMap(plan=>plan.keys));
const rowsByKey=new Map(ordered.map(row=>[key(row),row]));
if(limited==='extra'){
 const room=Object.fromEntries(['listening','reading'].map(s=>[s,Math.max(0,slots[s]-plans[s].keys.filter(k=>selected.has(k)&&rowsByKey.has(k)).length)]));
 const eligible=ordered.filter(row=>!allFixed.has(key(row))&&slots[inventory.get(row.unit).section]>0);
 const fresh=window.IROHA_DAILY_PLAN_V2.mix(eligible,{key,group:row=>row.unit}).filter(row=>{const s=inventory.get(row.unit).section;if(slots[s]<=plans[s].keys.filter(k=>selected.has(k)&&rowsByKey.has(k)).length)return false;slots[s]--;return true;});
 return frozenExtra(exam,fresh,{key,rowsByKey,allFixed,inventory,room});
}
return Object.values(plans).flatMap(plan=>plan.keys.filter(k=>selected.has(k)&&rowsByKey.has(k)).map(k=>rowsByKey.get(k)));
}
function newCount(exam,section,available){
return Math.max(0,Number(available)||0);
}
function examSummary(exam,rows){
rows=filterExamDue(exam,rows,true);
const result={all:rows.length,assigned:0,answered:0,selected:rows.length,batch:Math.min(allReviewLimit,rows.length)};
const inventory=new Map(exam.reviewInventory().map(row=>[row.key,row]));
for(const section of['listening','reading']){
const selected=rows.filter(row=>inventory.get(row.unit)?.section===section);
const plan=fixedPlan(exam,section,exam.allDueQuestions());const answered=plan.completed.length;
result[section]={all:selected.length,assigned:plan.keys.length,answered,batch:Math.min(sectionLimit(section),selected.length),
wrong:selected.filter(row=>Number(inventory.get(row.unit)?.data.wrong?.[row.id]?.count)>0).length};
result.assigned+=result[section].assigned;
result.answered+=answered;
}
return result;
}
if(typeof IROHA_BACKUP_JSON_KEYS!=='undefined'){IROHA_BACKUP_JSON_KEYS.add(fixedKey);IROHA_BACKUP_JSON_KEYS.add(extraKey);}
if(typeof IROHA_BACKUP_VALIDATION!=='undefined')IROHA_BACKUP_VALIDATION.add('fixed-exam-plan',snapshot=>{
 const raw=snapshot[fixedKey];if(raw===undefined)return snapshot;
 const v=JSON.parse(raw),date=x=>typeof x==='string'&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(x);
 if(!v||v.version!==1||!date(v.date)||!v.sections||typeof v.sections!=='object'||Array.isArray(v.sections))throw Error('교재 복습 계획 형식을 확인해 주세요.');
 for(const [section,p] of Object.entries(v.sections)){if(!['listening','reading'].includes(section)||p.day!==v.date||!Array.isArray(p.keys)||p.keys.length>2000||new Set(p.keys).size!==p.keys.length||p.keys.some(k=>typeof k!=='string'||!/^.{1,160}:[0-9]+$/.test(k)))throw Error('교재 복습 계획 항목을 확인해 주세요.');}
 return snapshot;
});
return Object.freeze({limit,newExamLimit,readingLimit,allReviewLimit,sectionLimit,day,grammar,grammarView,unit,ledger,examProgress,examKind,canExam,recordExam,filterExamDue,newCount,examSummary,fixedPlan});
})();