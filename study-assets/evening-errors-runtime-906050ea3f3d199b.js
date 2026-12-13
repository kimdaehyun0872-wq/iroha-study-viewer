
window.IROHA_EVENING_ERRORS=(()=>{
'use strict';
const app=window.app,store=IROHA_STORAGE,KEY='jp_evening_errors_v1';
const $=id=>document.getElementById(id),esc=value=>escapeHTML(String(value??'')),plain=value=>String(value??'').replace(/<[^>]*>/gu,'').slice(0,12000);
const day=(time=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(time));
const allowed=()=>true;
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v),finite=v=>Number.isFinite(v)&&v>=0,clone=v=>structuredClone(v),hash=value=>{let h=2166136261;for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
const norm=value=>plain(value).normalize('NFKC').replace(/[ァ-ヶ]/gu,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s。、,.!?！？]/gu,'');
const parts=value=>[{t:plain(value),r:''}],part=(t,r='')=>({t:plain(t),r:plain(r)}),text=ps=>ps.map(p=>p.t).join('');
const line=(t,r='')=>({speaker:'',parts:[part(t,r)]});
const qText=q=>(q.full||q.q||q.j||'').toString();
let view='empty',busy=false,active=null,counter=0,cacheRaw,cacheState;
let selectedFilter='all';
// 2026-12-08 오늘 틀린 문제 연습: practice only. It never changes jp_evening_errors_v1
// records, schedules or daily counts. Correct answers drop out of today's list;
// misses are counted so tomorrow's wrong review shows them first.
const PKEY='jp_today_wrong_practice_v1';
let practiceMode=false,pRaw,pParsed;
function freshPractice(date,prev){return{version:1,date,words:{},misses:{},cleared:[],prev:prev||{date:'',misses:{}},seq:0,tasks:[],index:0,answers:{},draft:{taskId:'complete',selected:[],input:'',hinted:false,revealed:false}}}
function practiceRead(){
 const today=day();let raw=null;try{raw=store.getItem(PKEY)}catch{}
 let s=null;
 if(raw!==null&&raw===pRaw&&pParsed)s=clone(pParsed);
 else{try{s=raw?JSON.parse(raw):null}catch{s=null}pRaw=raw;pParsed=object(s)?clone(s):null;}
 if(!object(s)||s.version!==1||typeof s.date!=='string')return freshPractice(today,null);
 const misses=object(s.misses)?s.misses:{};
 if(s.date!==today){
  const had=Object.keys(misses).length;
  return freshPractice(today,had?{date:s.date,misses}:(object(s.prev)&&object(s.prev.misses)?s.prev:null));
 }
 s.words=object(s.words)?s.words:{};
 s.misses=misses;s.cleared=Array.isArray(s.cleared)?s.cleared.filter(v=>typeof v==='string'):[];
 s.prev=object(s.prev)&&object(s.prev.misses)?s.prev:{date:'',misses:{}};
 s.tasks=Array.isArray(s.tasks)?s.tasks.filter(t=>object(t)&&typeof t.id==='string'&&typeof t.recordId==='string'):[];
 s.answers=object(s.answers)?s.answers:{};s.seq=Number(s.seq)||0;
 s.tried=Array.isArray(s.tried)?s.tried.filter(v=>typeof v==='string'):[];
 s.index=Number.isInteger(s.index)&&s.index>=0?Math.min(s.index,s.tasks.length):0;
 if(!object(s.draft)||s.draft.taskId!==(s.tasks[s.index]?.id||'complete'))s.draft={taskId:s.tasks[s.index]?.id||'complete',selected:[],input:'',hinted:false,revealed:false};
 if(!Array.isArray(s.draft.selected))s.draft.selected=[];
 return s;
}
function practiceWrite(s){
 if(store.status().unsaved)throw Error('미저장 기록을 먼저 다시 저장해 주세요.');
 const raw=JSON.stringify(s);if(raw.length>2000000)throw Error('연습 기록이 너무 커요.');
 store.setItem(PKEY,raw);pRaw=raw;pParsed=clone(s);
}
// Miss counts from the last practice day before today: shown first in wrong review.
function practiceBoostMap(){try{return practiceRead().prev?.misses||{}}catch{return{}}}
// Words: misses seen today in the word study record (jp_srs_v6), plus those
// captured as they happen, so a word later answered right today still counts.
let wordMapCache=null;
function wordMap(){
 if(wordMapCache&&Date.now()-wordMapCache.at<30000)return wordMapCache.map;
 let map=new Map;try{map=app._rbMap(app._rbCombinedWords())}catch{}
 wordMapCache={at:Date.now(),map};return map;
}
function todayWordMisses(state){
 const today=day(),out=new Map(Object.entries(state.words||{}).filter(([,at])=>day(Number(at))===today).map(([k,at])=>[k,Number(at)]));
 try{for(const[key,r]of Object.entries(app.srs?.data||{})){const q=Number(r?.lastQuality),at=Number(r?.lastReviewAt);if((q===1||q===2)&&at>0&&day(at)===today&&!out.has(key))out.set(key,at);}}catch{}
 return out;
}
function wordRow(id){
 if(!id.startsWith('wordp:'))return null;
 const key=id.slice(6),raw=wordMap().get(key);if(!raw)return null;
 const d=studyDescriptor(raw,'srs');if(!d||!d.question.answerText)return null;
 const at=Number(practiceRead().words?.[key])||Number(app.srs?.data?.[key]?.lastReviewAt)||Date.now();
 return{...d,id,lastAt:at,firstAt:at,count:1,status:'pending',practiceWord:true};
}
const rowFor=(root,id)=>root.records[id]||wordRow(id);
function todayWrongRows(root,state=practiceRead()){
 const today=day(),cleared=new Set(state.cleared);
 const rows=Object.values(root.records).filter(r=>r.family!=='word'&&(Number(r.lastAt)>0&&day(r.lastAt)===today||Number(r.lastReviewAt)>0&&r.lastReviewCorrect===false&&day(r.lastReviewAt)===today));
 const words=wordMap();
 for(const[key]of todayWordMisses(state)){if(!words.has(key))continue;const row=wordRow('wordp:'+key);if(row)rows.push(row);}
 return rows.map(row=>({row,cleared:cleared.has(row.id)}));
}
const wordCapture=[];let wordCaptureTimer=null;
function flushWordCapture(){
 wordCaptureTimer=null;if(!wordCapture.length)return;
 if(store.status().unsaved){wordCaptureTimer=setTimeout(flushWordCapture,3000);return;}
 try{
  const P=practiceRead(),items=wordCapture.splice(0);let changed=false;
  for(const{key,at}of items){if(day(at)!==P.date)continue;if(Number(P.words[key])!==at){P.words[key]=at;changed=true;}const i=P.cleared.indexOf('wordp:'+key);if(i>=0){P.cleared.splice(i,1);changed=true;}}
  if(changed){practiceWrite(P);setTimeout(mountHomePractice,0);}
 }catch(error){console.warn('오늘 틀린 단어를 기록하지 못했어요',error)}
}
window.addEventListener('study-sync-local-write',event=>{
 const d=event.detail;if(!d||d.key!=='jp_srs_v6'||window.__studyApplyingRemote||d.previous===d.value)return;
 try{
  const before=JSON.parse(d.previous||'{}'),after=JSON.parse(d.value||'{}'),now=Date.now();
  for(const[key,r]of Object.entries(after)){const q=Number(r?.lastQuality),at=Number(r?.lastReviewAt);
   if((q===1||q===2)&&at>0&&Math.abs(now-at)<120000&&Number(before?.[key]?.lastReviewAt)!==at)wordCapture.push({key,at});}
  if(wordCapture.length&&!wordCaptureTimer)wordCaptureTimer=setTimeout(flushWordCapture,50);
 }catch{}
});
function practiceCounts(){
 // 하루 1바퀴 (2026-12-10): 오늘 연습에서 한 번 푼 문제는 다시 나오지 않는다.
 try{const root=read(),state=practiceRead(),tried=new Set(state.tried),rows=todayWrongRows(root,state);return{total:rows.length,left:rows.filter(x=>!x.cleared&&!tried.has(x.row.id)).length,tried:tried.size}}catch{return{total:0,left:0,tried:0}}
}
const dueDateFormat=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'});
const dueTimeFormat=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'numeric',minute:'2-digit',hour12:true});
function dueLabel(at,now=Date.now()){
 const dueDay=day(at);
 const date=dueDay===day(now)?'오늘':dueDay===day(now+86400000)?'내일':dueDateFormat.format(at);
 const midnight=(at+9*3600000)%86400000===0;
 return date+' '+(midnight?'0시':dueTimeFormat.format(at));
}
const reviewGroup=family=>family==='word'?'word':family==='exam-listening'||family==='listening'?'listening':family==='exam-reading'?'reading':family==='kanji-reading'?'kanji':family==='grammar'?'grammar':'other';
const reviewFilters=Object.freeze([
 {id:'all',name:'전체 오답',description:'모든 유형'},
 {id:'retry',name:'재오답 복습',description:'이전 복습에서 다시 틀린 문제'},
 {id:'listening',name:'청해 오답',description:'듣기·보기 선택'},
 {id:'reading',name:'독해 오답',description:'지문·해설'},
 {id:'kanji',name:'한자 오답',description:'한자 카드 오답으로 만든 예문 · 단어 읽기 오답'},
 {id:'grammar',name:'문법 오답',description:'문법·활용'},
 {id:'other',name:'기타 오답',description:'예문·회화·응용'}
]);
const tokens=new WeakMap,pendingCaptures=[];
const isRetryRow=row=>row.status==='pending'&&row.lastReviewCorrect===false&&Number(row.lastReviewAt)>=Number(row.lastAt);
const matchesFilter=(row,filter)=>filter==='all'||(filter==='retry'?isRetryRow(row):reviewGroup(row.family)===filter);
function token(value,index=0){if(!object(value)&&!Array.isArray(value))return'event:'+Date.now()+':'+(++counter);if(!tokens.has(value))tokens.set(value,Date.now()+':'+(++counter));return tokens.get(value)+':'+index;}
function fail(){throw Error('통합 오답 기록의 형식을 확인해 주세요. 기존 기록은 유지했어요.')}
function validate(root){
if(!object(root)||root.version!==1||!object(root.records)||!object(root.migration)||Object.keys(root.records).length>10000)fail();
const validQuestion=q=>{
if(!object(q)||!['choice','input','order','recall'].includes(q.mode)||typeof q.prompt!=='string'||!Array.isArray(q.lines)||!Array.isArray(q.options)||q.options.length>20||typeof q.answer!=='string'||typeof q.answerText!=='string'||!Array.isArray(q.translation)||q.translation.some(v=>typeof v!=='string')||typeof q.explanation!=='string'||typeof q.audio!=='string'||typeof q.sensitive!=='boolean'||typeof q.audioFirst!=='boolean'||!Array.isArray(q.chunks)||q.chunks.length>40||!Array.isArray(q.orders)||!Array.isArray(q.accepted)||q.accepted.some(v=>typeof v!=='string'))return false;
const ps=values=>Array.isArray(values)&&values.length<=80&&values.every(p=>object(p)&&typeof p.t==='string'&&typeof p.r==='string'&&p.t.length<=12000&&p.r.length<=12000);
if(!q.lines.every(l=>object(l)&&typeof l.speaker==='string'&&ps(l.parts))||!q.options.every(o=>object(o)&&typeof o.id==='string'&&ps(o.parts))||new Set(q.options.map(o=>o.id)).size!==q.options.length||!q.chunks.every(ps)||!q.orders.every(order=>Array.isArray(order)&&order.every(i=>Number.isInteger(i)&&i>=0&&i<q.chunks.length)))return false;
if(q.mode==='choice'&&(q.options.length<2||!q.options.some(o=>o.id===q.answer)))return false;
if(q.mode==='input'&&!q.accepted.length||q.mode==='order'&&(!q.chunks.length||!Number.isInteger(q.orderLength)||q.orderLength<1||q.orderLength>q.chunks.length))return false;
return true;
};
for(const[id,r]of Object.entries(root.records))if(!object(r)||r.id!==id||typeof r.family!=='string'||typeof r.title!=='string'||typeof r.sourceKey!=='string'||!finite(r.firstAt)||!finite(r.lastAt)||!finite(r.resolvedAt)||!Number.isInteger(r.count)||r.count<1||!['pending','done'].includes(r.status)||typeof r.lastEvent!=='string'||typeof r.checkedDay!=='string'||!validQuestion(r.question))fail();
for(const r of Object.values(root.records)){
 if(r.confirmationAt!==undefined&&!finite(r.confirmationAt)||r.recheckAfter!==undefined&&!finite(r.recheckAfter))fail();
 if(r.reviewWrongCount!==undefined&&(!Number.isInteger(r.reviewWrongCount)||r.reviewWrongCount<0))fail();
 if(r.reviewAttempts!==undefined&&(!Number.isInteger(r.reviewAttempts)||r.reviewAttempts<0))fail();
 if(r.correctStreak!==undefined&&(!Number.isInteger(r.correctStreak)||r.correctStreak<0||r.correctStreak>4))fail();
 }
if(root.dailyChecks!==undefined&&root.dailyChecks!==null){const d=root.dailyChecks;if(!object(d)||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!object(d.answers)||Object.keys(d.answers).length>10000||Object.values(d.answers).some(a=>!object(a)||typeof a.correct!=='boolean'||typeof a.hinted!=='boolean'||!Array.isArray(a.selected)||a.selected.some(v=>typeof v!=='string')||!finite(a.at)))fail();}
const session=root.session;if(session){
if(!object(session)||typeof session.date!=='string'||!Array.isArray(session.tasks)||session.tasks.length>10000||!Number.isInteger(session.index)||session.index<0||session.index>session.tasks.length||!object(session.answers)||!object(session.draft))fail();
const seen=new Set;for(const task of session.tasks){if(!object(task)||typeof task.id!=='string'||seen.has(task.id)||!root.records[task.recordId]||!finite(task.errorAt))fail();seen.add(task.id)}
for(const[id,a]of Object.entries(session.answers))if(!seen.has(id)||!object(a)||typeof a.correct!=='boolean'||typeof a.hinted!=='boolean'||!Array.isArray(a.selected)||a.selected.some(v=>typeof v!=='string')||!finite(a.at))fail();
for(let i=0;i<session.index;i++)if(!session.answers[session.tasks[i].id])fail();
const d=session.draft;if(d.taskId!==(session.tasks[session.index]?.id||'complete')||!Array.isArray(d.selected)||d.selected.some(v=>typeof v!=='string')||typeof d.input!=='string'||d.input.length>12000||typeof d.hinted!=='boolean'||typeof d.revealed!=='boolean')fail();
}
return root;
}
const emptyQuestion=()=>({mode:'recall',prompt:'정답을 떠올린 뒤 확인하세요.',lines:[],options:[],answer:'',answerText:'',translation:[],explanation:'',audio:'',sensitive:false,audioFirst:false,chunks:[],orders:[],accepted:[],orderLength:0,looseOrder:false,image:null});
function choiceQuestion(q,values,answer){
const unique=[...new Set(values.map(plain).filter(Boolean))];
const idx=unique.findIndex(value=>norm(value)===norm(answer));
if(unique.length>=2&&idx>=0){q.mode='choice';q.options=unique.map((value,index)=>({id:String(index),parts:parts(value)}));q.answer=String(idx);q.answerText=unique[idx]}
return q;
}
function optionText(button){const copy=button.cloneNode(true);copy.querySelectorAll('rt,rp,svg,.opt-index,.opt-letter,.choice-index,.ui-choice-index,.option-letter,.design-option-index').forEach(n=>n.remove());return plain(button.dataset.optionText||copy.textContent).trim().replace(/^[A-D]\s*/u,'');}
function domText(id){const node=$(id);if(!node)return'';const copy=node.cloneNode(true);copy.querySelectorAll('rt,rp').forEach(n=>n.remove());return plain(copy.textContent).trim();}
function studyDescriptor(raw,mode=raw?._qmode||app.state.mode||'srs',settings={}){
if(!raw)return null;const q=emptyQuestion(),reading=settings.reading===true||settings.reading!==false&&(raw._kanjiCauseFocus==='reading'||raw._weakKind==='reading'||mode==='reading');
const canonical=app._v17CanonicalKey?.(app.getItemKey(raw,mode))||app.getItemKey(raw,mode);
const family=reading?'kanji-reading':raw.type==='word'?'word':raw._gmKey||['grammar','conj','particle','cloze','confuse'].includes(mode)?'grammar':raw.type==='dialogue'?'dialogue':raw.type==='sentence'?'sentence':'exercise';
const title=reading?'읽기 오답':family==='word'?'단어':family==='grammar'?'문법·활용':family==='dialogue'?'대화':family==='sentence'?'예문':'응용 학습';
const sourceKey=family==='grammar'?(raw._gmKey||canonical)+'|'+hash((raw.q||'')+'|'+(raw.a||'')+'|'+(raw.formLabel||'')):canonical||hash(qText(raw)+'|'+(raw.a||raw.m||''));
const answer=settings.answer??raw.a??raw.m??'';
q.prompt=reading?'한자를 보고 읽는 법과 뜻을 떠올리세요.':family==='grammar'?(raw.desc||raw.formLabel||'뜻에 맞는 표현을 고르세요.'):'뜻을 떠올려 보세요.';
q.lines=[line(raw.q||raw.j||raw.full||'',reading?'':raw.h||'')];q.answerText=reading?[raw.h,raw.a||raw.m].filter(Boolean).join('\n'):plain(answer);q.translation=[plain(raw.m||raw.a||'')].filter(Boolean);q.explanation=plain(raw.explanation||raw.desc||raw.grammarDesc||'');q.audio=plain(raw.h||raw.full||raw.q||'');q.sensitive=reading;
const context=raw._contextTask;
if(context){q.prompt=plain(context.prompt);q.lines=[line(raw.q||raw.full||'',raw.h||'')];q.explanation=plain(context.explanation);choiceQuestion(q,context.options||[],context.answer)}
else{
const values=settings.options||raw.opts||raw.options||[];
choiceQuestion(q,values.map(v=>typeof v==='string'?v:v.full||v.text||v.label||''),answer);
if(settings.live&&q.mode==='choice'){const live=domText('qMainText');if(live)q.lines=[line(live)];}
}
if(isExamVocabReadingItem(raw,mode)){
 q.readingQuestion=true;q.sensitive=true;q.prompt='한자의 읽는 법을 고르세요.';
}
if(raw._masteredDirection==='produce'){q.mode='recall';q.prompt='뜻을 보고 일본어를 떠올리세요.';q.lines=[line(raw.a||raw.m||'')];q.answerText=[raw.q,raw.h].filter(Boolean).join(' · ');q.audio=raw.h||raw.q||'';q.sensitive=true;}
if(raw._masteredDirection==='recognize'&&family==='word'){q.mode='recall';q.prompt='읽는 법과 뜻을 떠올리세요.';q.lines=[line(raw.q||raw.k||'',raw.h||'')];q.answerText=plain(raw.a||raw.m||'');q.sensitive=true;}
return{id:family+':'+hash(sourceKey),family,title,sourceKey,question:q};
}
function listeningDescriptor(raw){
if(!raw)return null;const q=emptyQuestion();q.prompt='일본어를 듣고 뜻을 확인하세요.';q.lines=[line(raw.j||raw.q||'',raw.h||'')];q.audio=plain(raw.h||raw.j||raw.q||'');q.audioFirst=true;q.answerText=plain(raw.m||raw.a||'');q.translation=[q.answerText];choiceQuestion(q,[...document.querySelectorAll('#listenOptions .listen-opt')].map(optionText),q.answerText);
const sourceKey=raw.contentId||hash((raw.j||raw.q||'')+'|'+q.answerText);
return{id:'listening:'+sourceKey,family:'listening',title:'듣기',sourceKey,question:q};
}
function examDescriptor(unit,id,options=null){
const row=app.exam.reviewInventory().find(r=>r.key===unit),source=row?.questions.find(q=>String(q.id)===String(id));if(!source)return null;const q=emptyQuestion();
q.prompt=plain(source.prompt||'사진 장면에 맞는 표현을 고르세요.');q.translation=[plain(source.ko||'')];q.explanation=plain(source.evidence||'');q.audio=plain(source.reading||source.full||'');
if(source.choices){q.mode='choice';q.options=source.choices.map((o,i)=>({id:String(i),parts:[part(o.full||o.text||o.label||'',o.reading||'')]}));q.answer=String(source.correct);q.answerText=source.kind==='error'?String.fromCharCode(65+source.correct)+' · '+plain(source.correction||source.choices[source.correct]?.full||''):text(q.options[source.correct]?.parts||[]);
if(source.kind==='response')q.lines=[line(source.blankFull||source.full,source.blankReading||source.reading)];else if(source.kind==='blank')q.lines=[line(source.full,source.reading||source.studyReading||'')];else if(source.kind&&source.segments)q.lines=[{speaker:'',parts:source.segments.map((p,i)=>typeof p==='string'?part(p,source.segmentReadings?.[i]||''):{...part(p.text||p.t||'',source.segmentReadings?.[i]||''),label:p.label||'',hideReading:isReadingQuestion(source),...(p.wholeSentence===true?{wholeSentence:true}:{})})}];else if(source.kind)q.lines=[line(source.studyFull||source.full,source.studyReading||source.reading)];
q.sensitive=!!source.kind;q.readingQuestion=isReadingQuestion(source);
if(!source.kind){q.image={unit,id:String(id)};q.prompt='사진을 보고 알맞은 문장을 고르세요.';q.audio=q.options.map(o=>o.parts.map(p=>p.r||p.t).join('')).join('。');}
}else{
q.prompt='문장을 듣고 빈칸에 들어갈 표현을 확인하세요.';q.audioFirst=false;
q.lines=[line(examListeningBlank(source),source.blankReading||'')];
const opts=options||[];const correct=opts.find(o=>o.id===source.id),answer=correct?(correct.answers||[]).map(a=>a[0]).join(' / '):(source.answers||[]).map(a=>a[0]).join(' / ');q.answerText=answer;
choiceQuestion(q,opts.map(o=>(o.answers||[]).map(a=>a[0]).join(' / ')),answer);
 const readings=new Map();for(const option of opts){const pairs=option.answers||[],written=pairs.map(a=>a[0]).join(' / '),sound=pairs.map(a=>a[1]).join(' / ');if(!written||!sound)continue;if(!readings.has(written))readings.set(written,new Set());readings.get(written).add(sound);}
 for(const option of q.options)for(const p of option.parts){const sounds=readings.get(p.t);if(!p.r&&sounds?.size===1)p.r=[...sounds][0];}
}
return{id:'exam:'+unit+':'+id,family:row.section==='reading'?'exam-reading':'exam-listening',title:row.section==='reading'?'교재 독해':'교재 청해',sourceKey:unit+':'+id,question:q};
}
function newRoot(){return{version:1,records:{},session:null,dailyChecks:null,migration:{legacyImported:false}}}
function wordDirection(q){return q?.prompt==='뜻을 보고 일본어를 떠올리세요.'?'produce':q?.prompt==='읽는 법과 뜻을 떠올리세요.'?'recognize':'meaning';}
function directionalDescriptor(root,descriptor){
 if(descriptor.family!=='word')return descriptor;
 const base='word:'+hash(descriptor.sourceKey),direction=wordDirection(descriptor.question),existing=root.records[base];
 const specific=base+':'+direction;
 // Reuse legacy IDs of the same direction; never overwrite the opposite direction.
 const id=root.records[specific]?specific:existing&&wordDirection(existing.question)===direction&&existing.sourceKey===descriptor.sourceKey?base:direction==='meaning'&&!existing?base:specific;
 return {...descriptor,id};
}
function addTo(root,descriptor,event,at=Date.now(),imported=false){
if(!descriptor||!descriptor.question.answerText)return false;
// 2026-12-06: word mistakes are left to the word review's own schedule.
if(descriptor.family==='word')return false;
descriptor=directionalDescriptor(root,descriptor);const prior=root.records[descriptor.id];if(prior?.lastEvent===event)return false;
if(!imported&&prior?.imported&&prior.lastAt>=at)return false;
if(imported&&prior)return false;
const recordedAt=imported?(finite(at)?at:0):(finite(at)?Math.min(at,Date.now()):Date.now());
const now=Math.max(recordedAt,prior?prior.lastAt+1:0);
root.records[descriptor.id]={...descriptor,firstAt:prior?.firstAt??now,lastAt:now,count:(prior?.count||0)+1,countIncludesReview:true,status:'pending',resolvedAt:prior?.resolvedAt||0,checkedDay:'',lastEvent:event,imported,reviewWrongCount:prior?.reviewWrongCount||0,reviewAttempts:prior?.reviewAttempts||0,correctStreak:0};return true;
}
function importCardSentences(entries){
 if(!Array.isArray(entries)||!entries.length||store.status().unsaved)return;
 const root=read();
 let changed=false;
 for(const entry of entries){
  const example=entry?.example;
  if(!/^[a-f0-9]{24}$/u.test(entry?.id||'')||!finite(entry.at)||entry.at<=0||entry.at>Date.now()||
     !object(example)||!['before','target','after','targetReading','reading','translation'].every(key=>typeof example[key]==='string')||
     !example.target||!example.targetReading||!example.reading)continue;
  const id='kanji-card-sentence:'+entry.id;
  const q=emptyQuestion();
  q.prompt='굵게 표시된 단어의 읽는 법을 떠올리세요.';
  q.lines=[{speaker:'',parts:[part(example.before),{...part(example.target),wholeSentence:true},part(example.after)]}];
  q.answerText=plain(example.targetReading);
  q.audio=plain(example.reading);
  q.translation=[plain(example.translation)].filter(Boolean);
  q.sensitive=true;
  q.kanjiSentence=true;
  const why={voicing:'탁음·반탁음',long:'장음',sokuon:'촉음(っ)',yoon:'요음(ゃゅょ)',word:'다른 단어와 혼동',other:'읽기 혼동',unknown:'몰랐음'}[entry.reason];
  q.readingCue=[plain(example.cue||''),why?'지난번 실수 · '+why:''].filter(Boolean).join(' · ');
  const prior=root.records[id];
  if(!prior||entry.at>prior.lastAt){
   const descriptor={id,family:'kanji-reading',title:'문장 속 한자 읽기',sourceKey:id,question:q};
   changed=addTo(root,descriptor,id+':'+entry.at,entry.at)||changed;
  }else if(entry.at===prior.lastAt&&prior.question.kanjiSentence){
   const previous=prior.question;
   if(previous.answerText!==q.answerText||JSON.stringify(previous.lines)!==JSON.stringify(q.lines)||
      previous.audio!==q.audio||JSON.stringify(previous.translation)!==JSON.stringify(q.translation)||
      previous.readingCue!==q.readingCue){
    // Refresh the prompt carried by an existing record without regrading it.
    prior.question={...previous,lines:q.lines,answerText:q.answerText,audio:q.audio,translation:q.translation,readingCue:q.readingCue};
    changed=true;
   }
  }
 }
 if(!changed)return;
 write(root);
 refreshHome();
 if(screen.classList.contains('active')&&(view==='select'||view==='empty')){view='select';render();}
}
function importLegacy(root){
if(root.migration.legacyImported)return root;
const get=(key,fallback)=>{const raw=store.getItem(key);if(raw===null)return fallback;return JSON.parse(raw)};
const put=(descriptor,at)=>addTo(root,descriptor,'legacy:'+descriptor?.id+':'+(at||0),Number(at)||Date.now(),true);
for(const raw of app.loadWrongNote().items||[]){const item=app.rehydrateWrongNoteItem(raw);if(item&&!item._gmUnavailable)put(studyDescriptor(item,item._qmode||'srs'),raw.lastWrongAt||raw.last||raw.at)}
const words=app._rbMap(app._rbCombinedWords());
for(const[key,record]of Object.entries(app.srs.data||{}))if(record.lastQuality>0&&record.lastQuality<3&&words.has(key))put(studyDescriptor(words.get(key),'srs'),record.lastReviewAt||record.lastPracticeAt);
for(const unit of app.exam.reviewInventory()){for(const[id,r]of Object.entries(unit.data.wrong||{}))if(Number(r?.count)>0)put(examDescriptor(unit.key,id),r.last);for(const[id,r]of Object.entries(unit.data.qSrs||{}))if(r.lastQuality>0&&r.lastQuality<3)put(examDescriptor(unit.key,id),r.last)}
const readings=get('jp_kanji_reading_v1',{records:{}}),causes=get('jp_kanji_wrong_reasons_v1',{records:{}});
for(const[key,r]of Object.entries(readings.records||{}))if(r.quality<3&&words.has(key))put(studyDescriptor(words.get(key),'srs',{reading:true}),r.lastAt);
for(const[key,r]of Object.entries(causes.records||{}))if(words.has(key)){if(r.reading)put(studyDescriptor(words.get(key),'srs',{reading:true}),r.at);if(r.meaning)put(studyDescriptor(words.get(key),'srs'),r.at)}
// A read may run in two tabs before either tab has saved. Keep this upgrade deterministic.
root.migration={legacyImported:true};return root;
}
// Prior versions required two correct reviews. Honor already-correct pending
// records when upgrading to the one-correct rule, without erasing attempts.
function reconcileSession(root,session){
 const before=session.tasks.length;
 session.tasks=session.tasks.filter(t=>session.answers[t.id]||(root.records[t.recordId]?.status==='pending'&&root.records[t.recordId].lastAt===t.errorAt));
 const taskId=session.tasks[session.index]?.id||'complete';
 if(session.draft.taskId!==taskId)session.draft=emptyDraft(taskId);
 return before!==session.tasks.length;
}
function upgradeOneCorrect(root){
 let changed=false;
 for(const record of Object.values(root.records)){
  if(record.status!=='pending'||record.confirmationAt||!(record.correctStreak>=1||record.lastReviewCorrect===true))continue;
  record.status='done';record.correctStreak=1;
  record.resolvedAt=record.lastReviewAt||record.lastAt||Date.now();changed=true;
 }
 if(changed&&root.session){
  const session=root.session;
  // Remove unattempted retries of newly resolved records, retaining history.
  reconcileSession(root,session);
 }
 return changed;
}
function normalizeFixedSession(root){
 const session=root.session;if(!session||session.roundPolicy===1||session.roundPolicy===2)return false;
 const seen=new Set(session.tasks.filter(t=>session.answers[t.id]).map(t=>t.recordId));
 session.tasks=session.tasks.filter(t=>{if(session.answers[t.id])return true;const row=root.records[t.recordId];if(seen.has(t.recordId)||row?.status!=='pending'||row.lastAt!==t.errorAt)return false;seen.add(t.recordId);return true;});
 const currentId=session.tasks[session.index]?.id||'complete';
 if(session.draft.taskId!==currentId)session.draft=emptyDraft(currentId);
 session.roundPolicy=1;session.roundId='legacy:'+session.date;
 return true;
}
function upgradeDrillOrder(root){
 if(!root.session)return false;let changed=false;
 for(const task of root.session.tasks)if(!root.session.answers[task.id]&&task.drillOrderV2!==true){task.drillOrderV2=true;changed=true;}
 return changed;
}
function upgradeWrongCounts(root){let changed=false;for(const row of Object.values(root.records))if(row.countIncludesReview!==true){row.count+=(row.reviewWrongCount||0);row.countIncludesReview=true;changed=true;}return changed;}
function read(){const raw=store.getItem(KEY);if(raw!==null&&raw===cacheRaw&&cacheState)return clone(cacheState);const state=raw===null?importLegacy(newRoot()):validate(JSON.parse(raw));const upgraded=upgradeOneCorrect(state),fixed=normalizeFixedSession(state),order=upgradeDrillOrder(state),counts=upgradeWrongCounts(state);if(raw===null||upgraded||fixed||order||counts){write(state);return clone(state)}cacheRaw=raw;cacheState=clone(state);return state}
function write(state){
if(store.status().unsaved)throw Error('미저장 기록을 먼저 다시 저장해 주세요.');validate(state);
// Preserve completed records too; never silently prune learning history.
const raw=JSON.stringify(state);
if(raw.length>4800000)throw Error('오답 기록을 저장할 공간이 부족해요. 백업과 저장 상태를 확인해 주세요.');
if(store.getItem(KEY)!==raw)store.setItem(KEY,raw);cacheRaw=raw;cacheState=clone(state);
if(store.status().unsaved)throw Error('오답 기록이 아직 저장되지 않았어요. 다시 저장한 뒤 이어가 주세요.');
}
function record(descriptor,event=active?.token||token(null),at=Date.now()){
if(!descriptor)return false;
try{const root=read();if(!addTo(root,descriptor,event,at))return false;write(root);refreshHome();return true}
catch(error){pendingCaptures.push({descriptor,event,at});app.showToast('오답 기록 저장을 확인해 주세요. '+error.message,4000);return false}
}
function currentStudy(live=false,answer){const q=app.state.queue?.[app.state.idx];if(!q)return null;const options=live?[...document.querySelectorAll('#optContainer .btn-opt')].map(optionText):undefined;return studyDescriptor(q,q._qmode||app.state.mode||'srs',{live,options,answer})}
function observe(owner,name,before,after){
if(typeof owner?.[name]!=='function')return;
const around=function(next,args){
const info=before?.call(this,args);if(!info)return next(args);const saved=active;active={token:info.token,descriptor:info.descriptor};let result;try{result=next(args)}finally{active=saved}after?.call(this,info,args,result);return result};
if(owner===app&&name==='evaluate'){IROHA_GRADE_HOOKS.add('evening-errors-record',{around});return;}
const previous=owner[name];(IROHA_COMMANDS.register(owner,name,"feature:085-evening-errors-runtime.js:379",function(...args){
return around.call(this,nextArgs=>previous.apply(this,nextArgs),args)},undefined,{name:"",length:0}));
}
const studyToken=()=>'study:'+token(app.state.queue,app.state.idx);
observe(app,'addWrongNote',function(args){return{token:active?.token||studyToken(),descriptor:active?.descriptor||studyDescriptor(args[0],args[1]||args[0]?._qmode||app.state.mode||'srs'),at:Date.now()}},function(info){record(info.descriptor,info.token,info.at)});
for(const name of['revealGrammar','revealConj','revealParticle'])observe(app,name,function(args){return args[1]===false?{token:studyToken(),descriptor:studyDescriptor(args[0],args[0]?._qmode||app.state.mode,{live:true,options:[...document.querySelectorAll('#optContainer .btn-opt')].map(optionText)}),at:Date.now()}:null},function(info){record(info.descriptor,info.token,info.at)});
observe(app,'showQuizAnswer',function(args){return args[2]===false?{token:studyToken(),descriptor:studyDescriptor(args[0],args[0]?._qmode||app.state.mode,{live:true,answer:args[3],options:[...document.querySelectorAll('#optContainer .btn-opt')].map(optionText)}),at:Date.now()}:null},function(info){record(info.descriptor,info.token,info.at)});
observe(app,'submitMockChoice',function(args){return args[1]===false&&!app.state._answerReady?{token:studyToken(),descriptor:currentStudy(true),at:Date.now()}:null},function(info){if(app.state._answerReady)record(info.descriptor,info.token,info.at)});
observe(app,'selectContextMeaning',function(){const q=app.state.queue?.[app.state.idx];return q&&!app.state._answerReady?{token:studyToken(),descriptor:studyDescriptor(q,'srs'),at:Date.now()}:null},function(info){if(app._contextSelection?.correct===false)record(info.descriptor,info.token,info.at)});
observe(app,'evaluate',function(args){return app.state.queue?.[app.state.idx]?{token:studyToken(),descriptor:currentStudy(),index:app.state.idx,queue:app.state.queue,quality:Number(args[0]),at:Date.now()}:null},function(info){if(info.quality<3&&(app.state.idx>info.index||app.state.queue!==info.queue))record(info.descriptor,info.token,info.at)});
for(const name of['answerListening','nextListening'])observe(app.listening,name,function(args){const s=this.state,q=s?.queue?.[s.idx];if(!q||name==='answerListening'&&(s.answered||s.mock)||name==='nextListening'&&(!s.mock||!s.answered))return null;return{token:'listen:'+token(s.queue,s.idx),descriptor:listeningDescriptor(q),state:s,index:s.idx,wasAnswered:s.answered,wrong:(name==='nextListening'?s.mockSelectedValue:args[1])!==q.m,at:Date.now()}},function(info){if(info.wrong&&(info.state.answered||info.state.idx>info.index))record(info.descriptor,info.token,info.at)});
observe(app.exam,'scheduleQuestion',function(args){if(Number(args[1])>=3)return null;const unit=store.getItem('jp_exam_active_unit_v1')||'people',state=this.view==='review'?this.review?.current:this.lessonOptions;return{token:'exam:'+unit+':'+token(state||this.data,args[0]),descriptor:examDescriptor(unit,args[0],state?.options),at:Date.now()}},function(info){record(info.descriptor,info.token,info.at)});
document.getElementById('optContainer').addEventListener('click',event=>{
const button=event.target.closest('.btn-opt');if(!button||!button.classList.contains('wrong')||app.state.sessionKind==='wrongnote')return;
const correct=document.querySelector('#optContainer .btn-opt.correct');record(currentStudy(true,correct?optionText(correct):undefined),studyToken());
});
const screen=document.createElement('div');screen.id='screen-evening';screen.className='screen transfer-page';screen.setAttribute('aria-hidden','true');document.querySelector('.app-container').append(screen);
/* A single shared renderer owns every wrong-review family. */
const emptyDraft=id=>({taskId:id||'complete',selected:[],input:'',hinted:false,revealed:false});
// One eligible inventory owns badges, choices and the actual review queue.
// Legacy fixedDayPlan/session.extra remain in stored history, but have no effect.
// 2026-12-07 ladder: miss → tomorrow, correct → check 3 days later, second correct resolves (then the normal review ladder continues).
// 2026-12-06 lighter rule: a new mistake first comes back the next day; a
// correct answer is checked once more 7 days later, and that second correct
// day resolves it. At most WRONG_DAILY_CAP reviews a day (answers today
// count); the rest wait for the next day, retries and oldest first.
const WRONG_DAILY_CAP=1000;
// Order for the daily 30: missed again in review, then new mistakes (so a
// mistake made today is seen tomorrow), then 7-day checks, oldest first.
let rankBoost={};
const wrongRank=row=>Number(rankBoost[row.id])>0?-1:isRetryRow(row)?0:row.recheckAfter?2:1;
const wrongPriority=(a,b)=>wrongRank(a)-wrongRank(b)||(Number(a.recheckAfter)||a.lastAt)-(Number(b.recheckAfter)||b.lastAt)||a.id.localeCompare(b.id);
function wrongAvailability(root,now=Date.now()){
 const today=day(now);
 const nextMidnight=Date.parse(today+'T00:00:00+09:00')+86400000;
 const midnightAfter=t=>Date.parse(day(t)+'T00:00:00+09:00')+86400000;
 let ready=[];
 const retry={count:0,nextAt:null},confirmation={count:0,nextAt:null},fresh={count:0,nextAt:null},carried={count:0,nextAt:null};
 const add=(group,due)=>{group.count++;group.nextAt=group.nextAt===null?due:Math.min(group.nextAt,due);};
 for(const row of Object.values(root.records)){
  if(row.status!=='pending'||row.family==='word')continue;
  const unreviewed=!(Number(row.lastReviewAt)>=Number(row.lastAt));
  const recheck=Number(row.recheckAfter)>0&&Number(row.confirmationAt)>0?Math.min(Number(row.recheckAfter),Date.parse(day(Number(row.confirmationAt))+'T00:00:00+09:00')+3*86400000):Number(row.recheckAfter)||0;
  const due=Math.max(row.checkedDay===today?nextMidnight:0,recheck,unreviewed&&row.lastAt?midnightAfter(row.lastAt):0);
  if(due<=now){ready.push(row);continue;}
  add(row.recheckAfter?confirmation:unreviewed?fresh:retry,due);
 }
 const answers=root.dailyChecks?.date===today?root.dailyChecks.answers:root.session?.date===today?root.session.answers:{};
 const quota=Math.max(0,WRONG_DAILY_CAP-Object.keys(answers||{}).length);
 if(ready.length>quota){rankBoost=practiceBoostMap();ready.sort(wrongPriority);for(const row of ready.slice(quota))add(carried,nextMidnight);ready=ready.slice(0,quota);}
 const waiting=retry.count+confirmation.count+fresh.count+carried.count;
 const refreshAt=waiting?Math.min(nextMidnight,retry.nextAt??Infinity,confirmation.nextAt??Infinity,fresh.nextAt??Infinity):null;
 return {ready,waiting,retry,confirmation,fresh,carried,refreshAt,cap:WRONG_DAILY_CAP};
}
function wrongBatch(root,filter='all',availability=wrongAvailability(root)){
 const eligible=availability.ready.filter(row=>matchesFilter(row,filter)).sort((a,b)=>Number(isRetryRow(b))-Number(isRetryRow(a))||a.lastAt-b.lastAt||a.id.localeCompare(b.id));
 const selected=[],boost=practiceBoostMap(),b=row=>Number(boost[row.id])||0;
 // Questions missed during yesterday's practice come first, most-missed first.
 selected.push(...eligible.filter(row=>b(row)>0).sort((x,y)=>b(y)-b(x)||x.lastAt-y.lastAt||x.id.localeCompare(y.id)));
 for(const tier of [eligible.filter(row=>!b(row)&&isRetryRow(row)),eligible.filter(row=>!b(row)&&!isRetryRow(row))]){
  const buckets=new Map();for(const row of tier){if(!buckets.has(row.family))buckets.set(row.family,[]);buckets.get(row.family).push(row);}
  while([...buckets.values()].some(items=>items.length))for(const items of buckets.values())if(items.length)selected.push(items.shift());
 }
 return {rows:selected,filter,total:eligible.length};
}
function summary(){
 const root=read(),now=Date.now(),date=day(now),{ready,waiting,retry,confirmation,refreshAt}=wrongAvailability(root,now);
 const answers=root.dailyChecks?.date===date?root.dailyChecks.answers:root.session?.date===date?root.session.answers:{},answered=Object.keys(answers).length;
 return {total:Object.keys(root.records).length,ready:allowed()?ready.length:0,readyTotal:allowed()?ready.length:0,retryReady:allowed()?ready.filter(isRetryRow).length:0,reserved:waiting,retry,confirmation,refreshAt,assigned:answered+ready.length,answered,normal:[],exam:[],writing:[]};
}
function header(phase,count=''){
return IROHA_STUDY_MARKUP.header({
eventName:'evening',back:'home',backLabel:'홈으로',title:'오답 복습',count,phase,escape:esc
});
}
function openScreen(){app.stopAllAudio();$('iroha-home-choices')?.close();if(!screen.classList.contains('active'))app.pushNav();app.switchScreen('evening');render()}
function start(filter=null){
practiceMode=false;
if(filter===null||filter===undefined){view='select';return openScreen()}
if(!reviewFilters.some(f=>f.id===filter))return app.showToast('지원하지 않는 오답 유형이에요.');
selectedFilter=filter;
if(store.status().unsaved)return app.showToast('미저장 기록을 먼저 다시 저장해 주세요.');
try{
const root=read(),date=day(),batch=wrongBatch(root,filter),rows=batch.rows;
selectedFilter=batch.filter;
if(!rows.length){view='empty';return openScreen();}
 for(const row of rows){if(row.family!=='exam-listening'||row.question.mode==='choice')continue;
  const p=row.sourceKey.lastIndexOf(':'),unit=row.sourceKey.slice(0,p),id=row.sourceKey.slice(p+1);
  const source=app.exam.reviewInventory().find(u=>u.key===unit)?.questions.find(q=>String(q.id)===id);
  if(!source||source.choices||!Array.isArray(source.answers))continue;
  app.exam.activateReviewUnit(unit);
  const choices=app.exam.makeQOptions(source)?.options||[];
  const fresh=examDescriptor(unit,id,choices);
  if(fresh?.question.mode==='choice'&&fresh.question.options.length>=2)row.question=fresh.question;
 }
 const session={date,filter:batch.filter,roundPolicy:2,roundId:Date.now().toString(36)+':'+Math.random().toString(36).slice(2),tasks:[],index:0,answers:{},draft:emptyDraft()};
 session.tasks=rows.map(row=>({id:row.id+':'+row.lastAt+':round:'+session.roundId,recordId:row.id,errorAt:row.lastAt,drillOrderV2:true}));
// New entries use only eligible, ungraded records; earlier results remain in dailyChecks.
if(!session.tasks.length){root.session=session;write(root);view='empty';return openScreen()}
if(session.draft.taskId!==(session.tasks[session.index]?.id||'complete'))session.draft=emptyDraft(session.tasks[session.index]?.id);root.session=session;write(root);view=session.index>=session.tasks.length?'complete':'question';openScreen();
}catch(error){app.showToast(error.message,3500)}
}
function current(root=read()){
if(practiceMode){const P=practiceRead(),task=P.tasks[P.index];return{root,session:P,task,row:task&&rowFor(root,task.recordId),draft:P.draft,practice:true}}
const session=root.session,task=session?.tasks[session.index];if(!session||session.date!==day())throw Error('날짜가 바뀌었어요. 홈의 오답 복습에서 다시 시작해 주세요.');return{root,session,task,row:task&&root.records[task.recordId],draft:session.draft}}
function partsHTML(ps,reading=true,answer='',concealTargets=false){return ps.map(p=>{
const hidden=!reading||concealTargets&&p.hideReading===true;
const r=hidden?'':p.r||window.IROHA_LEARNING_AUDIT?.knownReading?.(p.t)||'';
const value=hidden?'<span data-answer-concealed="reading">'+esc(p.t)+'</span>':questionFurigana(p.t,r,answer);
if(p.wholeSentence===true)return'<u class="reading-sentence-target" data-question-emphasis="cue" data-reading-kind="whole" lang="ja">'+value+'</u>';
return Object.hasOwn(p,'label')&&typeof p.label==='string'?'<span class="reading-segment"'+(p.label?' data-reading-label="'+esc(p.label)+'"':'')+'>'+(p.label?'<b>'+esc(p.label)+'</b>':'')+'<u data-question-emphasis="cue" lang="ja">'+value+'</u></span>':value;
}).join('')}
function questionPrompt(q){
if(!questionHasAnswer(q.prompt,q.answerText))return q.prompt;
const cue=q.translation.filter(value=>!questionHasAnswer(value,q.answerText)).join(' ');
return'문장의 뜻에 맞는 표현을 고르세요.'+(cue?'\n'+cue:'');
}
function photoHTML(ref){
if(!ref)return'';const source=app.exam.reviewInventory().find(r=>r.key===ref.unit)?.questions.find(q=>String(q.id)===ref.id);if(!source)return'';
let src=source.photoSrc;if(ref.unit==='photo-practice024'){const media=JSON.parse($('photo024-media').textContent);src=media.photos[Number(ref.id)-1]}
return src?'<figure class="evening-photo"><img src="'+esc(src)+'" alt="'+esc(source.scene||'문제 사진')+'"></figure>':source.scene?'<p class="evening-scene">'+esc(source.scene)+'</p>':'';
}
function selectionHTML(available=wrongAvailability(read())){
 const count=available.ready.length,now=Date.now();
 const muted='color:#6b6585;font-size:.8125rem;line-height:1.55';
 let html=header('')+'<main class="transfer-body evening-scope-body"><div class="evening-scope-content">';
 // 1) 메인 동작: 큰 버튼 하나
 html+=count
  ? '<button type="button" class="ui-action ui-action-primary evening-scope-start" data-evening="start" data-value="all" style="width:100%">오답 복습 시작 · '+count+'문제</button>'
  : '<p class="evening-scope-empty">지금 풀 수 있는 오답이 없어요.</p>';
 // 2) 유형만 골라 풀기: 작은 칩 (유형 칩의 합 = 시작 버튼 숫자, 재오답은 그중 일부)
 if(count){
  const chip='display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 12px;border:1px solid #d9ddfb;border-radius:999px;background:#fff;color:#2c3550;font:inherit;font-size:.875rem;cursor:pointer';
  const chips=[];let retryChip='';
  for(const filter of reviewFilters){
   if(filter.id==='all')continue;
   const n=available.ready.filter(row=>matchesFilter(row,filter.id)).length;
   if(!n)continue;
   const label=filter.id==='retry'?'재오답만':filter.name.replace(/\s*오답$/,'');
   const b='<button type="button" class="evening-scope-chip" data-evening="start" data-value="'+filter.id+'" style="'+chip+'" title="'+esc(filter.description)+'">'+esc(label)+' <b style="color:#6c5ce7">'+n+'</b></button>';
   if(filter.id==='retry')retryChip=b;else chips.push(b);
  }
  if(chips.length>1||retryChip)html+='<div class="evening-scope-chips" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0"><span style="'+muted+'">유형만 풀기</span>'+(chips.length>1?chips.join(''):'')+retryChip+'</div>';
 }
 // 3) 보조 동작: 오늘 틀린 문제 연습
 html+=practiceEntryHTML();
 // 4) 대기 현황: 한 줄
 if(available.waiting){
  const groups=[available.confirmation,available.retry,available.fresh,available.carried].filter(g=>g&&g.count&&g.nextAt);
  const first=groups.length?Math.min(...groups.map(g=>g.nextAt)):0;
  html+='<p class="evening-scope-waiting-line" style="margin:16px 0 0;padding:12px 14px;border:1px solid #e7e3f5;border-radius:14px;background:#fff;font-size:.875rem;color:#4a4366">복습 대기 <b>'+available.waiting+'문제</b>'+(first?' · <time datetime="'+new Date(first).toISOString()+'">'+esc(dueLabel(first,now))+'</time>부터 순차적으로':'')+'</p>';
 }
 // 5) 규칙 설명: 접어 두기
 html+=rulesHTML(available,now);
 return html+'</div></main>';
}
function rulesHTML(available,now=Date.now()){
 let missed=0;
 try{const today=day();for(const r of Object.values(app.srs?.data||{})){const q=Number(r?.lastQuality),at=Number(r?.lastReviewAt);if((q===1||q===2)&&at>0&&day(at)===today)missed++;}}catch{}
 const li=t=>'<li style="margin:2px 0">'+t+'</li>';
 const groups=[
  {label:'3일 뒤 확인',desc:'한 번 맞힌 문제. 한 번 더 맞히면 목록에서 빠져요.',...available.confirmation},
  {label:'다시 틀린 문제',desc:'다시 풀다가 또 틀린 문제. 다음 날 다시 나와요.',...available.retry},
  {label:'새로 틀린 문제',desc:'처음 틀린 문제. 다음 날 나와요.',...(available.fresh||{count:0})},
  {label:'하루 '+(available.cap||50)+'개 초과분',desc:'하루 최대 '+(available.cap||50)+'문제까지라 다음 날로 넘겼어요.',...(available.carried||{count:0})}
 ].filter(g=>g.count).sort((a,b)=>a.nextAt-b.nextAt);
 const waitRows=groups.map(g=>li('<b>'+g.label+' '+g.count+'개</b> · '+esc(dueLabel(g.nextAt,now))+'부터 — '+esc(g.desc))).join('');
 return '<details class="evening-scope-rules" style="margin-top:12px;padding:10px 14px;border:1px solid #e7e3f5;border-radius:14px;background:#f7f5ff;font-size:.875rem;line-height:1.6;color:#4a4366">'+
  '<summary style="cursor:pointer;font-weight:600;color:#4a5370">ⓘ 복습 규칙 보기</summary>'+
  '<p style="margin:10px 0 2px"><b>오답 복습</b></p><ul style="margin:0;padding-left:18px">'+
   li('이 화면에는 청해·독해 문제와 한자 읽기만 나와요.')+
   li('틀리면 다음 날, 맞히면 3일 뒤 한 번 더 확인하고, 그때도 맞히면 목록에서 빠져요.')+
   li('유형 칩의 숫자를 더하면 시작 버튼 숫자와 같아요. <b>재오답만</b>은 그중 이전 복습에서 또 틀린 문제만 모은 거예요.')+
   li('단어는 홈의 <b>오늘 복습 → 단어 복습</b>에서 다시 나와요.'+(missed?' 오늘 몰랐던 단어 <b>'+missed+'개</b>는 내일 단어 복습 앞쪽에 나와요.':''))+
  '</ul>'+
  '<p style="margin:10px 0 2px"><b>오늘 틀린 문제 연습</b></p><ul style="margin:0;padding-left:18px">'+
   li('연습용이에요. 여기서 맞혀도 오답 기록과 복습 일정은 바뀌지 않아요.')+
   li('맞힌 문제는 오늘 목록에서 빠지고, 틀린 문제는 연습 끝에 다시 나와요.')+
   li('내일 오답 복습에는 그대로 나오고, 연습 때 틀렸던 문제가 앞쪽에 먼저 나와요(많이 틀린 순).')+
   li('대상: 오늘 틀린(몰랐음 포함) 단어·청해·독해·한자 읽기·문법 문제')+
  '</ul>'+
  (waitRows?'<p style="margin:10px 0 2px"><b>복습 대기 '+available.waiting+'문제</b></p><ul style="margin:0;padding-left:18px">'+waitRows+'</ul>':'')+
 '</details>';
}
function reviewQuestion(row){
const touchOnly=q=>{
if(q?.mode!=='input')return q;
const options=Array.isArray(q.options)?q.options:[];
if(options.length>=2&&options.some(option=>option.id===q.answer))return{...q,mode:'choice'};
return{...q,mode:'recall',sensitive:true};
};
if(row.family==='transfer-grammar')return touchOnly(row.question);
if(row.family==='exam-listening'&&window.IROHA_RECORDED_AUDIO){const p=row.sourceKey.lastIndexOf(':'),unit=row.sourceKey.slice(0,p),id=row.sourceKey.slice(p+1);return touchOnly(IROHA_RECORDED_AUDIO.refreshQuestion(unit,id,row.question));}
if(row.family==='exam-reading'){
 const p=row.sourceKey.lastIndexOf(':'),unit=row.sourceKey.slice(0,p),id=row.sourceKey.slice(p+1),fresh=examDescriptor(unit,id)?.question;
 if(fresh){
  const old=row.question;const source=app.exam.reviewInventory().find(u=>u.key===unit)?.questions.find(z=>String(z.id)===id);
  const options=old.options.map(opt=>{
   const id=Number(opt.id),candidate=source?.choices?.[id];
   if(!candidate||!Number.isInteger(id)||id<0||candidate.full!==text(opt.parts))return opt;
   return {...opt,parts:[part(candidate.full,candidate.reading||'')]};
  });
  // Never overwrite a persisted answer id or order: correctness is based on stable option ids.
  return touchOnly({...old,options,lines:fresh.lines?.length?fresh.lines:old.lines,prompt:fresh.prompt||old.prompt,
    readingQuestion:fresh.readingQuestion,answerText:fresh.answerText||old.answerText,
    ...(source?.studyFull?{studyFull:source.studyFull,studyReading:source.studyReading||source.reading||''}:{})});
 }
}return touchOnly(row.question);}
function reviewOptions(row,task,q){
 return q.options.slice().sort((a,b)=>parseInt(hash(task.id+'|'+b.id),36)-parseInt(hash(task.id+'|'+a.id),36));
}
function answerPronunciation(row,q){return partsHTML([part(q.answerText)])}
function isExamVocabReadingReview(row,q){
 if(row?.family!=='exercise'||q?.mode!=='choice')return false;
 if(q.readingQuestion===true)return true;
 // Existing persisted examvocab records have a stable reading skill key.
 // Limit the shape fallback to a kana answer that equals the audio and a
 // kanji question body, so ordinary meaning questions retain their hints.
 const kana=/^[ぁ-ゖァ-ヺー\s・]+$/u,kanji=/[\u3400-\u9fff々]/u;
 const written=(q.lines||[]).map(l=>text(l.parts||[])).join('');
 return /:reading$/u.test(String(row.sourceKey||''))&&kana.test(q.answerText||'')&&kanji.test(written)
  ||kana.test(q.answerText||'')&&norm(q.answerText)===norm(q.audio)&&kanji.test(written);
}
function questionHTML(snapshot=current()){
const{root,session,task,row,draft}=snapshot;if(!task){view='complete';return practiceMode?practiceCompleteHTML(root):completeHTML(root)}const result=session.answers[task.id],q=reviewQuestion(row);
if(row.family==='word'&&q.mode==='recall'){
 return IROHA_WORD_ENGINE.reviewCard(q,session,draft,result,
  (title,count)=>header(title.replace(' · 단어 복습',''),count),row.sourceKey);
}
// Reuse the actual textbook practice presentation and the daily listening template.
if(row.family==='exam-reading'||row.family==='exam-listening'||row.family==='listening'){
 const answered=!!result,section=row.family==='exam-reading'?'reading':'listening';
 const position=(session.index+1)+' / '+session.tasks.length;
 const ownHeader=IROHA_SHARED_EXAM_VIEW.reviewHeader(row.family==='listening'?'daily-listening':section,position);
 let body='';
 if(row.family==='listening'){
  body=IROHA_SHARED_EXAM_VIEW.dailyListening({q,answer:answered?{...result}:null,position,mastery:''});
 }else{
  const ix=row.sourceKey.lastIndexOf(':'),unit=row.sourceKey.slice(0,ix),id=row.sourceKey.slice(ix+1);
  const sourceUnit=app.exam.reviewInventory().find(u=>u.key===unit);
  const source=sourceUnit?.questions.find(item=>String(item.id)===id);
  if(!source)throw Error('오답 복습 원본 교재 문제를 찾지 못했어요.');
  const hideOptions=section==='listening'&&window.IROHA_LISTEN_FIRST.enabled()&&!answered&&!draft.optionsOpened;
  const displayQ=source.kind==='drill'&&task.drillOrderV2?{...q,options:examDrillOrder(q.options,task.id)}:q;
  body=IROHA_SHARED_EXAM_VIEW.exam({section,row:{unit,id},source,q:displayQ,answer:answered?{correct:result.correct,selected:result.selected[0]}:null,title:sourceUnit.title,position,adapter:'evening',hideOptions,mastery:''});
 }
 // The normal practice page uses a fixed footer rather than an inline review-only action.
 // Keep the exact footer structure and change only the event routing for review state.
 const footer=answered&&row.family!=='listening' ? '<footer class="phone-action-footer" aria-label="학습 버튼"><button type="button" class="exam-btn primary reading-next ui-action ui-action-primary hand-docked" data-evening="next" data-hand-dock-kind="next" data-hand-columns="1" data-ui-component="primary-action" data-design-action="primary">다음 문제</button></footer>' : '';
 const progress=row.family==='exam-reading'
  ? IROHA_QUIZ_CORE.progress({index:session.index,total:session.tasks.length,adapter:'evening'}).replace('class="transfer-progress"','class="transfer-progress" data-iroha-layout-progress="true"')
  : '';
 return ownHeader+progress+'<main class="'+(row.family==='listening'?'iroha-shared-native-listening rb-study-shell listening-shell':'iroha-shared-exam-view exam-view')+'">'+body+'</main>'+footer;
}
// Non-word errors retain their existing mixed-review shell.
const vocabReadingTest=isExamVocabReadingReview(row,q),concealed=!result&&!draft.revealed,kanjiRecall=row.family==='kanji-reading'&&q.mode==='recall',hideReading=concealed&&(row.family==='kanji-reading'||vocabReadingTest);
let head=header(row.family==='exam-listening'?'청해 오답':row.family==='exam-reading'?'독해 오답':kanjiRecall?(q.kanjiSentence?row.title:'읽기 오답'):row.title,(session.index+1)+' / '+session.tasks.length);
if(kanjiRecall&&concealed)head=head.replace(/<button[^>]*data-evening="furigana"[^>]*>[\s\S]*?<\/button>/,window.IROHA_READING.html(app.furiOn,true,'','transfer-furi iroha-reading-lock'));
let html=head+'<main class="transfer-body'+(kanjiRecall?' iroha-kanji-recall':'')+'">'+IROHA_QUIZ_CORE.progress({index:session.index,total:session.tasks.length,adapter:'evening'})+'<section class="transfer-question'+(kanjiRecall?' kr-card iroha-kanji-prompt':'')+'"><h2 id="eveningQuestionTitle" tabindex="-1">'+esc(kanjiRecall&&concealed?(q.kanjiSentence?q.prompt:'읽는 법과 뜻을 떠올리세요.'):concealed&&(row.family==='exam-listening'||row.family==='listening')?q.prompt:concealed?questionPrompt(q):q.prompt)+'</h2>'+photoHTML(q.image);
const visibleCloze=false;
const canPlay=q.audio&&(!concealed||!(vocabReadingTest||kanjiRecall));
const audio=canPlay?'<div class="evening-audio-shell"><button type="button" class="text-btn evening-audio" aria-label="'+(q.kanjiSentence?'문장 듣기':'발음 듣기')+'" data-evening="audio" data-listening-label="'+(q.audioFirst?'문제 듣기':q.kanjiSentence?'문장 듣기':'일본어 듣기')+'">'+(q.audioFirst?'문제 듣기':q.kanjiSentence?'문장 듣기':'일본어 듣기')+'</button><span id="eveningAudioStatus" class="evening-audio-status" role="status" aria-live="polite"></span></div>':'';
if(kanjiRecall){
 html+='<div class="iroha-kanji-focus"><div class="kr-word iroha-kanji-word'+(q.kanjiSentence?' iroha-kanji-sentence':'')+'" lang="ja" aria-label="'+esc(q.lines.map(l=>l.parts.map(p=>p.t).join('')).join(' '))+'">'+q.lines.map(l=>partsHTML(l.parts,false,q.answerText,true)).join(' ')+'</div>'+audio+'</div>';
 if(q.kanjiSentence&&concealed&&q.readingCue)html+='<p class="ko">'+esc(q.readingCue)+'</p>';
 if(!concealed)html+='<div class="iroha-kanji-answer"><span class="kr-reading kr-visible" lang="ja">'+esc(q.kanjiSentence?q.answerText:q.audio||q.answerText.split('\n')[0])+'</span><span class="kr-meaning">'+esc(q.translation.join(' · '))+'</span></div>';
}else{
 if(!q.audioFirst||visibleCloze||result||draft.hinted)html+='<div class="transfer-passage">'+q.lines.map(l=>'<div class="transfer-line">'+(l.speaker?'<span class="transfer-speaker">'+esc(l.speaker)+'</span>':'')+'<p lang="ja">'+partsHTML(l.parts,!hideReading,q.answerText,concealed)+'</p></div>').join('')+'</div>';
 html+=audio;
}
html+='</section>';
if(result){
 html+='<section class="transfer-feedback '+(result.correct?'is-correct':'is-wrong')+'">'+
  '<h3 class="evening-grade-head">'+(result.correct?'정답입니다':'오답입니다')+'</h3>'+
  '<div class="transfer-answer"><strong lang="ja">'+answerPronunciation(row,q)+'</strong></div>'+
  q.translation.filter(Boolean).map(t=>'<p class="ko">'+esc(t)+'</p>').join('')+
  (q.explanation?'<section class="evening-explanation"><h3>정답 근거·해설</h3><p>'+esc(q.explanation)+'</p></section>':'')+
  '<button type="button" class="transfer-primary" data-evening="next">'+(session.index+1>=session.tasks.length?'결과 보기':'다음 문제')+'</button></section>';
 if(q.mode==='choice')html+=IROHA_QUIZ_CORE.choiceOptions({adapter:'evening',options:reviewOptions(row,task,q),renderParts:parts=>partsHTML(parts,true),answer:{correct:result.correct,selected:result.selected[0]},answerId:q.answer});
}else{
if(q.mode==='choice'){const options=reviewOptions(row,task,q);html+=IROHA_QUIZ_CORE.choiceOptions({adapter:'evening',options,renderParts:parts=>partsHTML(parts,row.family==='exam-reading'||!(concealed&&row.family==='kanji-reading'))})}
else if(q.mode==='input')html+='<form id="eveningInputForm"><label for="eveningInput">빈칸 표현을 입력하세요</label><input id="eveningInput" class="transfer-input" lang="ja" autocomplete="off" spellcheck="false" value="'+esc(draft.input)+'"><button type="submit" form="eveningInputForm" class="transfer-primary">정답 확인</button></form>';
else if(q.mode==='order'){html+='<div class="transfer-arranged">'+(draft.selected.length?draft.selected.map((i,j)=>'<button type="button" class="transfer-token" data-evening="remove" data-value="'+j+'">'+partsHTML(q.chunks[Number(i)])+'</button>').join(''):'<span>아래 조각을 순서대로 누르세요</span>')+'</div><div class="transfer-token-pool">'+q.chunks.map((ps,i)=>({ps,i})).sort((a,b)=>parseInt(hash(task.id+'|'+b.i),36)-parseInt(hash(task.id+'|'+a.i),36)).filter(o=>!draft.selected.includes(String(o.i))).map(o=>'<button type="button" class="transfer-token" data-evening="chunk" data-value="'+o.i+'">'+partsHTML(o.ps)+'</button>').join('')+'</div><button type="button" class="transfer-primary" data-evening="check" '+(draft.selected.length!==q.orderLength?'disabled':'')+'>정답 확인</button>'}
else if(!draft.revealed)html+='<button type="button" class="transfer-primary" data-evening="reveal">정답 확인</button>';
else html+=(kanjiRecall?'':'<div class="transfer-answer"><strong lang="ja">'+answerPronunciation(row,q)+'</strong></div><div class="evening-recall-explanation">'+q.translation.filter(Boolean).map(t=>'<p class="ko">'+esc(t)+'</p>').join('')+'</div>')+(row.family==='word'?'<div class="word-review-grades" role="group" aria-label="단어를 기억한 정도">'+IROHA_WORD_ENGINE.grades('review')+'</div>':'<div class="evening-self"><button type="button" class="transfer-secondary" data-evening="self-wrong">다시 확인할게요</button><button type="button" class="transfer-primary" data-evening="self-good">맞혔어요</button></div>');
if(q.mode!=='recall')html+='<div class="transfer-help"><button type="button" class="transfer-text" data-evening="hint">힌트 보기</button><button type="button" class="transfer-text" data-evening="unknown">모르겠어요</button></div>';
if(draft.hinted&&!result&&q.translation.length&&row.family!=='exam-listening'&&row.family!=='listening')html+='<aside class="transfer-hint"><p>'+esc(q.translation.join(' '))+'</p></aside>';
}
return html+'</main>';
}
function completeHTML(root=read()){
 const session=root.session,latest=new Map();
 for(const task of session?.tasks||[]){const answer=session.answers[task.id];if(answer)latest.set(task.recordId,{task,answer});}
 const complete=latest.size,total=new Set((session?.tasks||[]).map(t=>t.recordId)).size;
 const solved=[...latest.values()].filter(({task,answer})=>answer.correct&&root.records[task.recordId]?.status==='done'&&root.records[task.recordId].lastAt===task.errorAt).length;
 const repeated=[...latest.values()].filter(({answer})=>!answer.correct).length;
 const available=wrongAvailability(root),next=available.ready.length;
 return header('복습 완료')+'<main class="transfer-body"><section class="transfer-complete iroha-shared-completion"><div class="iroha-completion-check" aria-hidden="true">✓</div><h2>오답 복습 완료</h2><p>이번 복습 '+complete+' / '+total+'개 · 해결 '+solved+'개 · 재오답 '+repeated+'개</p><p>지금 복습할 오답 '+next+'개</p><p>다음 복습일 대기 '+available.waiting+'개</p><div class="iroha-completion-actions">'+(next?'<button type="button" class="transfer-secondary" data-evening="select">다음 복습 선택 · '+next+'문제</button>':'')+'<button type="button" class="transfer-secondary" data-evening="home">홈으로</button></div></section></main>';
}
function practiceEntryHTML(){
 const {total,left}=practiceCounts();if(!total)return'';
 const wrap='margin:16px 0 0';
 if(!left)return '<p class="evening-practice-entry" style="'+wrap+';padding:12px 14px;border:1px solid #d9ddfb;border-radius:14px;background:#f5f6ff;font-size:.875rem;color:#4a4366">오늘 틀린 '+total+'문제를 연습에서 모두 맞혔어요.</p>';
 return '<section class="evening-practice-entry" aria-label="오늘 틀린 문제 연습" style="'+wrap+'">'+
  '<button type="button" class="ui-action" data-evening="practice" style="width:100%;min-height:48px;border:1.5px solid #6c5ce7;border-radius:12px;background:#fff;color:#6c5ce7;font:inherit;font-weight:650;font-size:.9375rem;cursor:pointer">오늘 틀린 문제 연습 · '+left+'문제</button>'+
  '<p style="margin:6px 2px 0;color:#6b6585;font-size:.8125rem">연습용이라 기록과 복습 일정은 바뀌지 않아요.</p></section>';
}
function startPractice(){
 if(store.status().unsaved)return app.showToast('미저장 기록을 먼저 다시 저장해 주세요.');
 try{
  const root=read(),P=practiceRead();
  // 이어 풀기는 남은 문제 목록이 홈에 보이는 '남은 문제'와 똑같을 때만 한다 (2026-12-09).
  // 그 사이 새로 틀린 문제가 생겼거나 이미 맞힌 문제가 섞여 있으면 지금 기준으로 새 목록을 만든다.
  const triedIds=new Set(P.tried||[]);
  const openIds=new Set(todayWrongRows(root,P).filter(x=>!x.cleared&&!triedIds.has(x.row.id)).map(x=>x.row.id));
  const restIds=P.tasks.slice(P.index).map(t=>t.recordId);
  const resumable=P.index<P.tasks.length&&restIds.every(id=>rowFor(root,id)&&openIds.has(id))&&new Set(restIds).size===openIds.size;
  if(!resumable){
   const rows=todayWrongRows(root,P).filter(x=>!x.cleared&&!triedIds.has(x.row.id)).map(x=>x.row).sort((a,b)=>(Number(P.misses[b.id])||0)-(Number(P.misses[a.id])||0)||a.lastAt-b.lastAt||a.id.localeCompare(b.id));
   if(!rows.length){app.showToast(triedIds.size?'오늘 연습은 1바퀴 다 했어요. 틀린 건 내일 오답 복습에 먼저 나와요.':todayWrongRows(root,P).length?'오늘 틀린 문제를 연습에서 모두 맞혔어요.':'오늘 틀린 문제가 아직 없어요.');practiceMode=false;view='select';return openScreen();}
   let changed=false;
   for(const row of rows){if(row.family!=='exam-listening'||row.question.mode==='choice')continue;
    const p=row.sourceKey.lastIndexOf(':'),unit=row.sourceKey.slice(0,p),id=row.sourceKey.slice(p+1);
    const source=app.exam.reviewInventory().find(u=>u.key===unit)?.questions.find(q=>String(q.id)===id);
    if(!source||source.choices||!Array.isArray(source.answers))continue;
    app.exam.activateReviewUnit(unit);
    const fresh=examDescriptor(unit,id,app.exam.makeQOptions(source)?.options||[]);
    if(fresh?.question.mode==='choice'&&fresh.question.options.length>=2){root.records[row.id].question=fresh.question;changed=true;}
   }
   if(changed)write(root);
   P.seq=(P.seq||0)+1;
   P.tasks=rows.map(row=>({id:'practice:'+row.id+':s'+P.seq,recordId:row.id,errorAt:row.lastAt,drillOrderV2:true}));
   P.index=0;P.answers={};P.draft=emptyDraft(P.tasks[0].id);
   practiceWrite(P);
  }
  practiceMode=true;view='question';openScreen();
 }catch(error){app.showToast(error.message,3500)}
}
function practiceCompleteHTML(root=read()){
 const P=practiceRead(),rows=todayWrongRows(root,P),triedSet=new Set(P.tried||[]),left=rows.filter(x=>!x.cleared&&!triedSet.has(x.row.id)).length;
 const missed=Object.values(P.misses).reduce((a,n)=>a+(Number(n)||0),0),hard=Object.values(P.misses).filter(n=>Number(n)>0).length;
 return header('연습 완료')+'<main class="transfer-body"><section class="transfer-complete iroha-shared-completion"><div class="iroha-completion-check" aria-hidden="true">✓</div><h2>오늘 틀린 문제 연습</h2>'+
  '<p>'+(left?'아직 안 푼 문제 '+left+'개':'오늘 연습 1바퀴 끝! 다시 연습은 하루 1바퀴까지예요.')+'</p>'+
  (hard?'<p>오늘 연습에서 틀린 문제 '+hard+'개 (총 '+missed+'번) → 내일 오답 복습 앞쪽에 먼저 나와요.</p>':'')+
  '<p style="color:#6b6585;font-size:.875rem">연습 기록은 오답 복습 일정에 반영되지 않아요. 내일 오답 복습에는 그대로 나와요.</p>'+
  '<div class="iroha-completion-actions">'+(left?'<button type="button" class="transfer-primary" data-evening="practice">남은 '+left+'문제 다시 풀기</button>':'')+
  '<button type="button" class="transfer-secondary" data-evening="select">오답 복습 화면</button><button type="button" class="transfer-secondary" data-evening="home">홈으로</button></div></section></main>';
}
function mountHomePractice(){
 try{
  // The grouped home menu shows only .iroha-home-group rows in the shared task list.
  const anchor=document.getElementById('rbExamReviewHomeBtn'),list=anchor?.parentElement||document.querySelector('#screen-zen .rb-task-list');
  let btn=document.getElementById('irohaTodayPracticeBtn');
  document.getElementById('irohaTodayPracticeCard')?.remove();
  if(!list)return;
  const {total,left,tried}=practiceCounts();
  if(!btn){btn=document.createElement('button');btn.type='button';btn.id='irohaTodayPracticeBtn';btn.className='rb-task iroha-home-group iroha-practice-btn';btn.addEventListener('click',()=>startPractice());}
  const conn=document.getElementById('rbConnBtn');
  if(btn.parentElement!==list||(conn&&conn.parentElement===list&&btn.nextElementSibling!==conn))conn&&conn.parentElement===list?list.insertBefore(btn,conn):list.append(btn);
  const key=total+':'+left+':'+(tried||0);if(btn.dataset.count===key)return;btn.dataset.count=key;
  btn.classList.toggle('done',!left);btn.setAttribute('aria-label','오늘 틀린 문제 연습, 남은 '+left+'문제');
  btn.innerHTML='<span class="rb-task-state" aria-hidden="true">'+(left?'↻':'✓')+'</span><span class="rb-task-copy"><b>오늘 틀린 문제 연습</b><small>'+(left?'연습용 · 하루 1바퀴 · 남은 '+left+'개':(tried?'오늘 연습 1바퀴 완료 · 하루 1바퀴까지':total?'오늘 틀린 '+total+'문제 모두 맞힘':'오늘 틀린 문제가 아직 없어요 · 틀리면 여기 모여요'))+'</small></span><strong>'+(left||'완료')+'</strong><i aria-hidden="true">›</i>';
 }catch(error){console.warn('오늘 틀린 문제 연습 버튼을 갱신하지 못했어요',error)}
}
document.addEventListener('iroha-home-updated',()=>setTimeout(mountHomePractice,0));
document.addEventListener('iroha-home-update',()=>setTimeout(mountHomePractice,0));
let selectionRefreshTimer;
function render(focusHeading=true){
clearTimeout(selectionRefreshTimer);
let overview;
try{
 const root=view==='question'||view==='complete'?read():null;
 if(view==='question'&&!practiceMode&&root.session?.date!==day())view='empty';
 const snapshot=view==='question'?current(root):null;
 if(snapshot&&!snapshot.task)view='complete';
 // Word errors share the *actual* screen-study DOM and component, while the
 // unified error session retains exclusive ownership of record updates.
 // All record families, including words, use screen-evening.
 if(!screen.classList.contains('active'))app.switchScreen('evening');
 screen.dataset.studyView=view;screen.dataset.kanjiRecall=String(view==='question'&&snapshot?.row?.family==='kanji-reading'&&reviewQuestion(snapshot.row).mode==='recall');
 screen.dataset.readingConcealed=String(view==='question'&&screen.dataset.kanjiRecall==='true'&&!snapshot.draft.revealed&&!snapshot.session.answers[snapshot.task.id]);
 const group=view==='question'?reviewGroup(snapshot.row?.family):'other';
 screen.classList.toggle('exam-reading',group==='reading');
 screen.classList.toggle('iroha-review-exam',group==='reading'||group==='listening');
 if(view==='select'||view==='empty')overview=wrongAvailability(read());
 const family=view==='question'?snapshot.row?.family:'';screen.classList.toggle('iroha-daily-listening-review',family==='listening');
 screen.innerHTML='<div class="'+(family==='listening'?'rb-study-shell listening-shell':(group==='reading'||group==='listening'?'exam-shell':'rb-study-shell transfer-shell'))+'">'+(view==='question'?questionHTML(snapshot):view==='complete'?(practiceMode?practiceCompleteHTML(root):completeHTML(root)):selectionHTML(overview))+'</div>';
 if(practiceMode&&view==='question'){const m=screen.querySelector('main');if(m){const P=snapshot.session,left=new Set(P.tasks.slice(P.index).map(t=>t.recordId)).size;m.insertAdjacentHTML('afterbegin','<p class="evening-practice-banner" role="note" style="margin:0 0 10px;padding:8px 12px;border-radius:12px;background:#f1eeff;color:#3a3f8f;font-size:.8125rem;line-height:1.5"><b>오늘 틀린 문제 연습</b> · 남은 '+left+'문제<br>연습용이라 오답 기록·복습 일정에는 반영되지 않아요. 하루 1바퀴만 풀어요. 틀린 문제는 내일 오답 복습 앞쪽에 먼저 나와요.</p>')}}
 if(overview?.refreshAt!=null){
  selectionRefreshTimer=setTimeout(()=>{
   if(screen.classList.contains('active')&&(view==='select'||view==='empty'))render(false);
  },Math.max(0,overview.refreshAt-Date.now()+30));
 }
 if(view==='complete'&&!practiceMode&&root?.session){
  const misses=root.session.tasks.flatMap(task=>{
   const row=root.records[task.recordId];
   if(root.session.answers[task.id]?.correct!==false||row?.family!=='exam-listening')return [];
   const [unit,id]=row.sourceKey.split(':');
   return [{unit,id}];
  });
  window.IROHA_CAR_LISTENING?.mountWrongButton(screen.querySelector('.transfer-complete'),misses);
 }
}catch(error){if(!screen.classList.contains('active'))app.switchScreen('evening');screen.innerHTML='<div class="rb-study-shell transfer-shell">'+header('기록 확인')+'<main class="transfer-body"><p role="alert">'+esc(error.message)+'</p><button class="transfer-primary" data-evening="home">홈으로</button></main></div>'}
app.syncFuriganaUI();window.IROHA_READING_ENGINE?.syncGates();window.IROHA_SHARED_UI?.refresh(screen);window.IROHA_READING_QA_20261119?.refresh();window.IROHA_STUDY_READABILITY?.refresh();IROHA_HAND_DOCK.refresh();
 if(focusHeading){
  const focus=screen.querySelector(overview?'.design-header-title':'#eveningResult,#eveningQuestionTitle,h2');
  if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true})}
 }
}
function save(s){if(s.practice)practiceWrite(s.session);else write(s.root)}
function guard(){if(store.status().unsaved){app.showToast('미저장 기록을 먼저 다시 저장해 주세요.');return false}return true}
function patch(fn){if(!guard())return false;const s=current();if(!s.task||s.session.answers[s.task.id])return false;fn(s.draft);save(s);render();return true}
function reveal(){
 const {row,draft}=current();
 if(!draft||draft.revealed||!patch(d=>{d.revealed=true}))return;
 if((row.family==='word'||isExamVocabReadingReview(row,reviewQuestion(row)))&&app.getAudioPreferences().autoTTS)void playReviewAudio();
}
function grade(action){
if(!guard()||busy)return;busy=true;
try{
const{root,session,task,row,draft}=current();if(!task||session.answers[task.id])return;const q=reviewQuestion(row);let correct=false,selected=[...draft.selected];
const wordGrade=row.family==='word'?IROHA_WORD_ENGINE.resolve(action):null;
if(wordGrade){if(!draft.revealed)return;correct=wordGrade.quality>=3;if(wordGrade.quality===2)draft.hinted=true;}
else if(action==='self-good'){if(q.mode!=='recall'||!draft.revealed)return;correct=true}
else if(action==='self-wrong'||action==='self-partial'){if(q.mode!=='recall'||!draft.revealed)return;if(action==='self-partial')draft.hinted=true}
else if(action!=='unknown'){
if(q.mode==='choice'){if(!q.options.some(o=>o.id===selected[0]))return;correct=IROHA_QUIZ_CORE.selectedIsCorrect(selected[0],q.answer,q.options)}
else if(q.mode==='input'){selected=[draft.input];if(!draft.input.trim())return;correct=IROHA_QUIZ_CORE.textIsCorrect(draft.input,q.accepted,norm)}
else if(q.mode==='order'){if(selected.length!==q.orderLength)return;const order=selected.map(Number);correct=q.looseOrder?order.length===q.chunks.length&&order.every((value,index)=>value===index):q.orders.some(expected=>expected.length===order.length&&expected.every((value,i)=>value===order[i]));}
}
const result={correct,hinted:draft.hinted,selected,at:Date.now()};session.answers[task.id]=result;
if(practiceMode){
 const P=session;
 if(!P.tried.includes(row.id))P.tried.push(row.id);
 if(correct){if(!P.cleared.includes(row.id))P.cleared.push(row.id);}
 else{P.misses[row.id]=(Number(P.misses[row.id])||0)+1;}
 if(q.mode==='recall'&&['self-good','self-wrong','self-partial'].includes(action)){P.index++;P.draft=emptyDraft(P.tasks[P.index]?.id);view=P.index>=P.tasks.length?'complete':'question';}
 practiceWrite(P);render();refreshHome();return;
}
if(root.dailyChecks?.date!==day())root.dailyChecks={date:day(),answers:{...session.answers}};root.dailyChecks.answers[task.id]=result;
if(row.lastAt===task.errorAt){
 row.checkedDay=day();row.lastReviewAt=result.at;row.lastReviewCorrect=correct;
 row.reviewAttempts=(row.reviewAttempts||0)+1;
 if(!correct){row.reviewWrongCount=(row.reviewWrongCount||0)+1;row.count=(row.count||0)+1;}
 const priorConfirmation=Number(row.confirmationAt)||0;
 // Spaced confirmations: a correct answer is checked again after 1, then 3,
 // then 7 days; only a fourth correct day resolves it. A miss starts over.
 const priorStreak=Math.min(3,Number(row.correctStreak)||0);
 row.correctStreak=correct?(priorConfirmation&&day(priorConfirmation)!==day(result.at)?priorStreak+1:Math.max(1,priorStreak)):0;
 if(correct&&row.correctStreak>=2){row.status='done';row.resolvedAt=result.at;delete row.recheckAfter;delete row.confirmationAt;}
 else{row.status='pending';if(correct){row.confirmationAt=result.at;row.recheckAfter=Date.parse(day(result.at)+'T00:00:00+09:00')+3*86400000;}else{delete row.confirmationAt;delete row.recheckAfter;}}
 }
// Fixed round: failed items remain pending. Never append or remove tasks during grading.
if((row.family==='word'||q.mode==='recall')&&['self-good','self-wrong','self-partial'].includes(action)){
session.index++;
session.draft=emptyDraft(session.tasks[session.index]?.id);
view=session.index>=session.tasks.length?'complete':'question';
}
write(root);render();refreshHome();
if(q.mode==='choice'&&(row.family==='word'||isExamVocabReadingReview(row,q))&&app.getAudioPreferences().autoTTS)void playReviewAudio();
}catch(error){if(!store.status().unsaved||!window.__studySyncReadingSaveFailed?.())app.showToast(error.message,3500)}finally{busy=false}
}
function next(){reviewAudioSerial++;app.stopAllAudio();if(!guard())return;const s=current(),{session,task}=s;if(!task||!session.answers[task.id])return;session.index++;session.draft=emptyDraft(session.tasks[session.index]?.id);save(s);view=session.index>=session.tasks.length?'complete':'question';render()}
let reviewAudioSerial=0;
async function playReviewAudio(){
 const token=++reviewAudioSerial,button=screen.querySelector('button[data-evening="audio"]'),label=screen.querySelector('#eveningAudioStatus');
 if(!button||!label||button.disabled||button.hasAttribute('aria-busy'))return;
 let s;try{s=current()}catch(error){app.showToast(error.message,2500);return}
 const q=reviewQuestion(s.row);if(!q.audio)return;
 if((isExamVocabReadingReview(s.row,q)||s.row.family==='kanji-reading'&&q.mode==='recall')&&!s.draft.revealed&&!s.session.answers[s.task.id])return;
 if(s.row.family==='word'&&['뜻을 보고 일본어를 떠올리세요.','읽는 법과 뜻을 떠올리세요.'].includes(q.prompt)&&!s.draft.revealed&&!s.session.answers[s.task.id]){
  app.showToast('정답 공개 후 일본어 발음을 들을 수 있어요.');return;
 }
 if(q.sensitive&&!s.draft.revealed&&!s.session.answers[s.task.id])patch(d=>{d.hinted=true});
 const currentButton=screen.querySelector('button[data-evening="audio"]'),currentLabel=screen.querySelector('#eveningAudioStatus');
 if(!currentButton||!currentLabel)return;
 currentLabel.textContent='';currentButton.setAttribute('aria-busy','true');
 const releaseWakeLock=s.row.family==='listening'||s.row.family==='exam-listening'?window.IROHA_LISTENING_WAKE_LOCK?.hold():null;
 try{
  const result=s.row.family==='exam-listening'&&window.IROHA_LISTENING_PACE?
   await IROHA_LISTENING_PACE.evening(s.row,currentButton):await app.media.speak(q.audio,s.row.family==='listening'?window.IROHA_LISTEN_SPEED.read():.9);
  if(token!==reviewAudioSerial||!currentLabel.isConnected)return;
  if(result?.reason==='interrupted'){currentLabel.textContent='이어서 듣기를 누르면 멈춘 위치부터 재생해요.';return;}
  if(['stopped','hidden','inactive','superseded'].includes(result?.reason)){currentLabel.textContent='';return;}
  if(result?.ok===false){currentLabel.textContent='음성을 재생하지 못했어요. 다시 눌러 주세요.';if(!currentButton.dataset.speechRetry)app.showToast('음성 재생에 실패했어요. 기기 음성 설정과 볼륨을 확인해 주세요.',3500)}
  else currentLabel.textContent='';
 }catch(error){
  if(token===reviewAudioSerial&&currentLabel.isConnected){currentLabel.textContent='음성을 재생하지 못했어요. 다시 눌러 주세요.';app.showToast('음성 재생에 실패했어요. 다시 시도해 주세요.',3500)}
 }finally{releaseWakeLock?.();currentButton.removeAttribute('aria-busy')}
}
function dispatch(action,value){
try{
if(action==='practice')return startPractice();
if(action==='home'){practiceMode=false;reviewAudioSerial++;app.stopAllAudio();app.goHome();return}if(action==='start')return start(value||selectedFilter);if(action==='select'){return start()}
if(action==='options')return patch(d=>{d.optionsOpened=true});
if(action==='rate'){IROHA_SHARED_UI.setPlaybackRate(value);return render();}
if(action==='furigana')return app.toggleFurigana();
if(action==='audio')return playReviewAudio();
if(action==='choice'){const s=current(),{session,task}=s;if(!task||session.answers[task.id]||!allowed())return;session.draft.selected=[value];save(s);return grade('check')}
if(action==='chunk')return patch(d=>{const q=current().row.question;if(d.selected.length<q.orderLength&&!d.selected.includes(value))d.selected.push(value)});
if(action==='remove')return patch(d=>d.selected.splice(Number(value),1));if(action==='hint')return patch(d=>{d.hinted=true});if(action==='reveal')return reveal();
if(['check','unknown','self-good','self-wrong','self-partial'].includes(action))return grade(action);if(action==='next')return next();
}catch(error){app.showToast(error.message,3500)}
}
screen.addEventListener('click',event=>{const button=event.target.closest('button[data-evening]');if(button&&!button.disabled)dispatch(button.dataset.evening,button.dataset.value)});
screen.addEventListener('change',event=>{if(event.target.matches('select[data-evening-rate-select]'))dispatch('rate',event.target.value)});
screen.addEventListener('submit',event=>{if(event.target.id==='eveningInputForm'){event.preventDefault();dispatch('check')}});
screen.addEventListener('input',event=>{if(event.target.id!=='eveningInput')return;try{if(!guard())return;const s=current(),{session,task}=s;if(task&&!session.answers[task.id]){session.draft.input=event.target.value;save(s)}}catch(error){app.showToast(error.message,3000)}});
function refreshHome(){
 try{window.IROHA_HOME_ACTIONS?.refresh();}catch(error){console.warn('오답 홈 요약을 갱신하지 못했어요',error)}
 setTimeout(mountHomePractice,0);
}
const oldGate=window.IROHA_REVIEW_GATE;window.IROHA_REVIEW_GATE=Object.freeze({...oldGate,allowed});
(app["startWrongNote"]=start);(app["openUnifiedWrongRecords"]=start);(app["filterUnifiedWrongRecords"]=start);(app["unifiedWrongSummary"]=summary);
(app.exam["startWrongReview"]=start);(app["openExamWrong"]=start);
const oldChooseReview=app.exam.chooseReview;(IROHA_COMMANDS.register(app.exam,"chooseReview","feature:085-evening-errors-runtime.js:381",function(){
if(this.review?.wrongOnly||this.review?._unifiedWrong)return start();return(oldChooseReview.apply(this,arguments))},undefined,{name:"",length:0}));
IROHA_GRADE_HOOKS.add('evening-errors',{
when(){return this.state.sessionKind==='wrongnote';},
instead(){return start();}
});
IROHA_QUESTION_HOOKS.add('evening-errors',{when(){return this.state.sessionKind==='wrongnote';},instead(){return start();}});


IROHA_BACKUP_JSON_KEYS.add(KEY);IROHA_BACKUP_JSON_KEYS.add(PKEY);IROHA_BACKUP_VALIDATION.add('evening-errors',snapshot=>{if(snapshot[KEY])validate(JSON.parse(snapshot[KEY]));return snapshot});
IROHA_RESUME.add('evening-errors',()=>{cacheRaw=undefined;cacheState=null;pRaw=undefined;pParsed=null;if(pendingCaptures.length&&!store.status().unsaved){const copy=pendingCaptures.splice(0);for(const item of copy)record(item.descriptor,item.event,item.at)}refreshHome();if(screen.classList.contains('active'))render()});
refreshHome();
setInterval(()=>{if(document.getElementById('screen-zen')?.classList.contains('active'))mountHomePractice()},4000);
return Object.freeze({startPractice,practiceKey:PKEY,key:KEY,version:1,allowed,read,validate,summary,dueLabel,record,renderParts:partsHTML,studyDescriptor,listeningDescriptor,examDescriptor,start,refreshHome,wrongAvailability,wrongBatch,importCardSentences});
})();
