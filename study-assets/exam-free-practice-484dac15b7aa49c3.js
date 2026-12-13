window.IROHA_EXAM_PRACTICE=(()=>{
'use strict';
const app=window.app,exam=app.exam,store=IROHA_STORAGE,KEY='jp_exam_practice_v1',$=id=>document.getElementById(id),esc=v=>escapeHTML(String(v??''));
// 단원 연습 하루 20문제 (2026-12-10). 기록은 이 기기 저장소의 작은 키 하나에만 남긴다.
const PDAY=20,PDAY_KEY='jp_exam_practice_day_v1';
const pday=()=>{const d=IROHA_REVIEW_POLICY.day();try{const v=JSON.parse(store.getItem(PDAY_KEY)||'null');return v&&v.d===d&&Number.isInteger(v.n)?v:{d,n:0}}catch{return{d,n:0}}};
const pdayAdd=()=>{const v=pday();v.n++;try{store.setItem(PDAY_KEY,JSON.stringify(v))}catch{}return v.n};
const limitHTML=()=>'<section class="exam-card exam-complete iu-done"><div class="iu-check" aria-hidden="true">✓</div><h2>오늘 단원 연습 '+PDAY+'문제 끝!</h2><p>단원 연습은 하루 '+PDAY+'문제까지예요. 내일 이어서 해요.</p><p style="color:#6b6585;font-size:.875rem">하던 곳은 그대로 저장돼 있어서 내일 이어서 풀 수 있어요.</p><div class="exam-row-actions iu-actions"><button type="button" class="exam-btn primary" data-practice="hub">교재로</button><button type="button" class="exam-btn" onclick="app.goHomeDirect()">홈으로</button></div></section>';
let audioTimer=null,audioEpoch=0,spoken='',busy=false,cacheRaw=null,cacheRoot=null;const waits=new Map;
const catalog=new Map(exam.reviewInventory().map(u=>[u.key,u])),sources=new Map([...catalog.values()].flatMap(u=>u.questions.map(q=>[u.key+':'+q.id,q])));
const inventory=()=>[...catalog.values()],unitFor=key=>catalog.get(key),sourceFor=row=>sources.get(row.unit+':'+row.id);
function progressFor(unit){
if(typeof unit==='string')unit=exam.reviewInventory().find(row=>row.key===unit);
if(!unit)return{done:0,total:0,complete:false,ids:[]};
const questions=unit.questions,valid=new Set(questions.map(q=>String(q.id))),progress=unit.data.progress||{},seen=new Set;
const add=id=>{id=String(id);if(valid.has(id))seen.add(id)};
for(const id of Array.isArray(progress.attempted)?progress.attempted:[])add(id);
const rawOrder=Array.isArray(progress.order)?progress.order:[],order=[...new Set(rawOrder.map(String).filter(id=>valid.has(id)))];
const sequence=order.length===questions.length?order:questions.map(q=>String(q.id));
for(const id of sequence.slice(0,Math.min(questions.length,Math.max(0,Math.floor(Number(progress.index)||0)))))add(id);
for(const[id,record]of Object.entries(unit.data.qSrs||{}))if(record&&typeof record==='object'&&[record.last,record.next,record.reps,record.lapses].some(v=>Number.isFinite(Number(v))&&Number(v)>0))add(id);
return{done:seen.size,total:valid.size,complete:valid.size>0&&seen.size===valid.size,ids:questions.map(q=>String(q.id)).filter(id=>seen.has(id))};
}
function sectionProgress(section='listening'){
const units=exam.reviewInventory().filter(u=>u.section===section).map(progressFor),done=units.reduce((n,u)=>n+u.done,0),total=units.reduce((n,u)=>n+u.total,0);
return{done,total,complete:total>0&&done===total};
}
// 청해 단원마다 푼 문제 수(studied)를 붙여요. 교재 목록 손질 단계 모음(IROHA_TEXTBOOK_STEPS)에 등록해요.
IROHA_TEXTBOOK_STEPS.add('exam-free-practice:studied',function(books){
const records=new Map(this.reviewInventory().map(u=>[u.key,u]));
return books.map(section=>section.key!=='listening'?section:{...section,parts:section.parts.map(part=>({...part,units:part.units.map(unit=>({...unit,studied:progressFor(records.get(unit.key)).done}))}))});
});
const part1Summary=exam.part1Summary;(IROHA_COMMANDS.register(exam,"part1Summary","feature:087-exam-free-practice.js:391",function(){
return{...(part1Summary.apply(this,arguments)),studied:sectionProgress().done}},undefined,{name:"",length:0}));
const scopeKey=r=>JSON.stringify([r.section,r.unitFilter||'',r.kind]);
function validateRun(r){
const bad=()=>{throw Error('실전 연습 기록을 확인해 주세요.')};if(!r||typeof r!=='object'||Array.isArray(r))bad();
if(!r.id||!['listening','reading'].includes(r.section)||typeof r.unitFilter!=='string'||!['all','practical','drills'].includes(r.kind)||!Array.isArray(r.rows)||r.rows.length>10000||!r.rows.length||!Number.isInteger(r.index)||r.index<0||r.index>r.rows.length||!r.answers||typeof r.answers!=='object'||Array.isArray(r.answers))bad();
if(r.openOptions!==undefined&&(!r.openOptions||typeof r.openOptions!=='object'||Array.isArray(r.openOptions)||Object.values(r.openOptions).some(v=>typeof v!=='boolean')))bad();
const ids=new Set;for(const row of r.rows){const key=row.unit+':'+row.id;if(!sourceFor(row)||ids.has(key))bad();ids.add(key)}
for(const[k,a]of Object.entries(r.answers))if(!ids.has(k)||!a||typeof a.correct!=='boolean'||typeof a.selected!=='string'||!Number.isFinite(a.at)||a.at<0)bad();
for(let i=0;i<r.index;i++)if(!r.answers[r.rows[i].unit+':'+r.rows[i].id])bad();
if(r.questions!==undefined){if(!r.questions||typeof r.questions!=='object'||Array.isArray(r.questions)||Object.keys(r.questions).length>r.rows.length)bad();for(const[key,q]of Object.entries(r.questions)){if(!ids.has(key)||q.mode!=='choice')bad();IROHA_EVENING_ERRORS.validate({version:1,records:{probe:{id:'probe',family:'exam',title:'연습',sourceKey:key,question:q,firstAt:0,lastAt:0,count:1,status:'pending',resolvedAt:0,checkedDay:'',lastEvent:''}},session:null,migration:{}})}}return r;
}
function validate(root){
 const bad=()=>{throw Error('실전 연습 기록을 확인해 주세요.')};
 if(!root||root.version!==1||!Object.hasOwn(root,'run'))bad();
 if(root.run!==null)validateRun(root.run);
 if(root.parked!==undefined){
  if(!root.parked||typeof root.parked!=='object'||Array.isArray(root.parked)||Object.keys(root.parked).length>160)bad();
  for(const [key,run]of Object.entries(root.parked)){
   validateRun(run);
   if(scopeKey(run)!==key||run.index>=run.rows.length||root.run&&key===scopeKey(root.run))bad();
  }
 }
 return root;
}
function read(){const raw=store.getItem(KEY);if(raw!==null&&raw===cacheRaw&&cacheRoot)return structuredClone(cacheRoot);const root=raw===null?{version:1,run:null}:validate(JSON.parse(raw));cacheRaw=raw;cacheRoot=structuredClone(root);return root}
function save(root){if(store.status().unsaved)throw Error('미저장 기록을 먼저 확인해 주세요.');const raw=JSON.stringify(validate(root));store.setItem(KEY,raw);if(store.status().unsaved||store.getItem(KEY)!==raw)throw Error('연습 기록을 저장하지 못했어요.');cacheRaw=raw;cacheRoot=structuredClone(root)}
function cancel(){audioEpoch++;clearTimeout(audioTimer);audioTimer=null;for(const[t,resolve]of waits){clearTimeout(t);resolve(false)}waits.clear()}
function wait(ms,epoch){return new Promise(resolve=>{const t=setTimeout(()=>{waits.delete(t);resolve(epoch===audioEpoch)},ms);waits.set(t,resolve)})}
function active(){return exam.view==='practice'&&$('screen-exam').classList.contains('active')}
function context(){const root=read(),run=root.run,row=run?.rows[run.index];return{root,run,row,key:row&&row.unit+':'+row.id,source:row&&sourceFor(row)}}
function compile(row){const source=sourceFor(row);if(!source)throw Error('연습 문제를 찾지 못했어요.');if(!source.choices)exam.activateReviewUnit(row.unit);const options=source.choices?null:exam.makeQOptions(source).options;return IROHA_EVENING_ERRORS.examDescriptor(row.unit,row.id,options).question}
function ps(parts,reading=true,answer='',concealTargets=false){return IROHA_EVENING_ERRORS.renderParts(parts,reading,answer,concealTargets)}
function image(source,row){let src=source.photoSrc;if(row.unit==='photo-practice024'){const media=JSON.parse($('photo024-media').textContent);src=media.photos[Number(row.id)-1]}return src?'<figure class="iroha-source-photo"><img src="'+esc(src)+'" alt="'+esc(source.scene||'문제 사진')+'" decoding="async"></figure>':source.scene?'<div class="iroha-photo3-scene"><small>장면 설명</small><b>'+esc(source.scene)+'</b></div>':''}
function question(run,row){const key=row.unit+':'+row.id;run.questions=run.questions||{};let changed=false;
 if(!run.questions[key]){run.questions[key]=compile(row);changed=true;}
 if(sourceFor(row)?.kind==='drill'&&!run.answers[key]&&!run.questions[key].drillOrderV2){
  const entry=run.questions[key];run.questions[key]={...entry,options:examDrillOrder(entry.options,run.id+':'+key),drillOrderV2:true};changed=true;
 }
 if(changed){const root=read();if(root.run?.id!==run.id)throw Error('연습 회차가 달라졌어요.');root.run=run;save(root);}
 const saved=run.questions[key];if(sourceFor(row)?.audioTextRevision&&window.IROHA_RECORDED_AUDIO)return IROHA_RECORDED_AUDIO.refreshQuestion(row.unit,row.id,saved);if(sourceFor(row)?.kind){const fresh=IROHA_EVENING_ERRORS.examDescriptor(row.unit,row.id)?.question;if(fresh)return{...saved,lines:fresh.lines,prompt:fresh.prompt,readingQuestion:fresh.readingQuestion};}return saved}
async function speak(control){
const{run,row,source}=context();if(!active()||!row||document.hidden)return;cancel();if(source?.audioRef)return IROHA_RECORDED_AUDIO.playStudy(source.audioRef,'practice',control);const epoch=audioEpoch,id=run.id,index=run.index;
const valid=()=>epoch===audioEpoch&&active()&&!document.hidden&&read().run?.id===id&&read().run?.index===index;
const release=window.IROHA_SPEECH_CONTROLS?.hold();try{
const rows=window.IROHA_LISTENING_PACE?IROHA_LISTENING_PACE.rows(source,question(run,row)):[source.tts||source.reading||source.full];
for(let i=0;i<rows.length&&valid();i++){const result=await app.media.speak(rows[i],window.IROHA_LISTEN_SPEED.read());if(result?.ok===false||!valid())return result;if(i<rows.length-1&&!await wait(3000,epoch))return}return{ok:true};}finally{release?.()}
}
function schedule(run,row){if(sourceFor(row)?.audioRef)return;const key=run.id+':'+run.index;if(spoken===key)return;spoken=key;const epoch=audioEpoch;audioTimer=setTimeout(()=>{audioTimer=null;if(epoch===audioEpoch&&active()&&!document.hidden){const c=context();if(c.run?.id===run.id&&c.run.index===run.index&&!c.run.answers[c.key])speak()}},3000)}
function render(){
try{
const{run,row,key,source}=context();if(!run)return exam.go('hub');$('screen-exam').classList.toggle('exam-reading',run.section==='reading');exam.setHead(run.section==='reading'?'독해 연습':'청해 연습','단원 연습');
if(row&&!run.answers[key]&&pday().n>=PDAY){app.stopAllAudio();$('examView').innerHTML=limitHTML();return}
if(!row){
 const answers=Object.values(run.answers),good=answers.filter(a=>a.correct).length,view=$('examView');
 view.innerHTML='<section class="exam-card exam-complete"><h2>연습 완료</h2><p>'+good+' / '+answers.length+'문제 정답</p><div class="exam-row-actions"><button type="button" class="exam-btn primary" data-practice="again">다시 연습</button><button type="button" class="exam-btn" data-practice="hub">교재로</button></div></section>';
 if(run.section==='listening')window.IROHA_CAR_LISTENING.mountWrongButton(view.querySelector('.exam-complete'),run.rows.filter(row=>run.answers[row.unit+':'+row.id]?.correct===false));
 return;
}
const q=question(run,row),answer=run.answers[key],hideOptions=run.section==='listening'&&window.IROHA_LISTEN_FIRST.enabled()&&!answer&&!run.openOptions?.[key];
const canMarkUnsure=run.section==='reading'&&source?.kind!=='drill'&&answer?.correct;
const reviewRecord=canMarkUnsure?exam.reviewInventory().find(unit=>unit.key===row.unit)?.data.qSrs?.[row.id]:null;
const unsure=canMarkUnsure?Number(reviewRecord?.practiceUnsureAt)>=answer.at:null;
const html=window.IROHA_SHARED_EXAM_VIEW.exam({section:run.section,row,source,q,answer,title:unitFor(row.unit)?.title||'실전 문제',position:(run.index+1)+' / '+run.rows.length,adapter:'practice',hideOptions,unsure});
$('examView').innerHTML=html;app.syncFuriganaUI();IROHA_HAND_DOCK.refresh();if(!answer&&run.section==='listening')schedule(run,row);
}catch(error){app.showToast(error.message,3500)}
}
function start(section=null,unitKey=null,kind='all',fresh=false){
if(store.status().unsaved)return app.showToast('미저장 기록을 먼저 확인해 주세요.');
try{
app.stopAllAudio();const unit=unitKey?unitFor(unitKey):!section?unitFor(store.getItem('jp_exam_active_unit_v1')||'people'):null;section=unit?.section||section;if(!['reading','listening'].includes(section))return;
if(unitKey&&!unit)return app.showToast('해당 연습 단원을 찾지 못했어요.');
unitKey=unit?.key||'';const root=read(),old=root.run,target=scopeKey({section,unitFilter:unitKey,kind});
root.parked=root.parked||{};
if(old&&scopeKey(old)!==target&&old.index<old.rows.length)root.parked[scopeKey(old)]=old;
const prior=old&&scopeKey(old)===target?old:root.parked[target];
delete root.parked[target];
if(!fresh&&prior&&prior.index<prior.rows.length)root.run=prior;
else{
const rows=inventory().filter(u=>u.section===section&&(!unitKey||u.key===unitKey)).flatMap(u=>u.questions.filter(q=>kind==='all'||(kind==='drills'?q.kind==='drill':q.kind!=='drill')).map(q=>({unit:u.key,id:String(q.id)})));
if(!rows.length)return app.showToast('이 범위에는 연습 문제가 없어요.');root.run={id:Date.now().toString(36)+':'+Math.random().toString(36).slice(2),section,unitFilter:unitKey,kind,rows:app.shuffle(rows),index:0,answers:{},questions:{}};
}
save(root);exam.review=null;exam._readingRun=null;if(!$('screen-exam').classList.contains('active'))app.pushNav();app.switchScreen('exam');exam.go('practice');
}catch(error){app.showToast(error.message,3500)}
}
function choose(value){
if(busy||!active()||store.status().unsaved)return;busy=true;
try{const{root,run,row,key}=context();if(!row||run.answers[key])return;if(pday().n>=PDAY){app.stopAllAudio();$('examView').innerHTML=limitHTML();return}const q=question(run,row);if(!q.options.some(o=>o.id===value))return;app.stopAllAudio();const correct=IROHA_QUIZ_CORE.selectedIsCorrect(value,q.answer,q.options);run.answers[key]={selected:value,correct,at:Date.now()};save(root);pdayAdd();if(!correct)IROHA_EVENING_ERRORS.record({id:'exam:'+row.unit+':'+row.id,family:run.section==='reading'?'exam-reading':'exam-listening',title:run.section==='reading'?'교재 독해':'교재 청해',sourceKey:row.unit+':'+row.id,question:q},'exam-practice:'+run.id+':'+run.index);render()}catch(error){if(!store.status().unsaved||!window.__studySyncReadingSaveFailed?.())app.showToast(error.message,3500)}finally{busy=false}
}
function markUnsure(button){
 if(!active()||store.status().unsaved)return;
 try{
  const {run,row,key}=context();
  const answer=run?.answers[key];
  if(run?.section!=='reading'||!row||!answer?.correct)return;
  if(exam.markReadingPracticeUnsure(row.unit,row.id,answer.at)){
   button.disabled=true;
   button.textContent='복습에 추가됨';
  }
 }catch(error){app.showToast(error.message,3500)}
}
function next(){try{const{root,run,row,key}=context();if(!row||!run.answers[key]||store.status().unsaved)return;app.stopAllAudio();run.index++;save(root);render()}catch(error){app.showToast(error.message,3500)}}
function addButton(){
if(active())return;const view=$('examView'),complete=view.querySelector('.exam-complete');if(exam.view!=='hub'&&!complete)return;
const unit=exam.reviewInventory().find(u=>u.key===(store.getItem('jp_exam_active_unit_v1')||'people'));if(!unit)return;
const progress=unit.section==='listening'?progressFor(unit):null,reading=unit.section==='reading'?exam.readingProgress():null,finished=progress?.complete||!!(reading?.practical.total&&reading.practical.done>=reading.practical.total);
for(const reset of view.querySelectorAll('button[onclick*="startLesson(true)"],button[onclick*="startReading("][onclick*="true"]')){if(reset.getAttribute('onclick')?.includes("startReading('drills'"))continue;reset.remove();}
if(exam.view==='hub'){
if(progress){const metric=view.querySelector('.exam-metric');if(metric){metric.querySelector('small').textContent=progress.complete?'진도 완료':'진도';metric.querySelector('b').textContent=progress.done+'/'+progress.total}const bar=view.querySelector('.exam-progress i');if(bar)bar.style.width=(progress.total?100*progress.done/progress.total:0)+'%';}
const button=unit.section==='listening'?view.querySelector('.exam-hub-actions button[onclick*="openExamLesson"]'):view.querySelector('button[onclick*="startReading"][onclick*="practical"]');
if(button&&finished){
 if(progress?.complete)button.remove();
 else{
  const status=document.createElement('p');
  status.className='exam-hub-status';
  status.textContent='실전 학습 완료';
  button.replaceWith(status);
 }
}
view.querySelector('.exam-hub-actions button[onclick*="openExamVocab"] span')?.remove();
}
if(!view.querySelector('[data-practice="start"]')){const box=document.createElement('section');box.className='exam-card ui-practice-entry';box.innerHTML='<button type="button" class="exam-action" data-practice="start"><b>단원 연습</b><span>현재 단원 진행 기록 유지 · 하루 '+PDAY+'문제</span></button>';(view.querySelector('.phone-scroll-body')||view).append(box);}
}
$('screen-exam').addEventListener('click',event=>{
 const button=event.target.closest('[data-practice]');
 if(!button||button.disabled)return;
 const action=button.dataset.practice;
 if(action==='start')start();
 else if(action==='choice')choose(button.dataset.value);
 else if(action==='options'){
  try{
   const current=context();
   if(!current.row||store.status().unsaved)return;
   current.run.openOptions=current.run.openOptions||{};
   current.run.openOptions[current.key]=true;
   save(current.root);
   render();
   $('examView').querySelector('.exam-choice')?.focus({preventScroll:true});
  }catch(error){app.showToast(error.message,3500)}
 }else if(action==='next')next();
 else if(action==='audio')speak(button);
 else if(action==='unsure')markUnsure(button);
 else if(action==='hub'){app.stopAllAudio();exam.go('hub');}
 else if(action==='again'){const run=read().run;start(run.section,run.unitFilter,run.kind,true);}
});

IROHA_AUDIO_STOP.add('exam-practice',()=>{cancel();});
const renderExam=exam.render;(IROHA_COMMANDS.register(exam,"render","feature:087-exam-free-practice.js:395",function(){
if(this.view==='practice')return render();const result=(renderExam.apply(this,arguments));addButton();return result},undefined,{name:"",length:0}));
for(const name of['renderHub','renderLesson','renderReview']){const previous=exam[name];(IROHA_COMMANDS.register(exam,name,"feature:087-exam-free-practice.js:397",function(){
const result=(previous.apply(this,arguments));addButton();return result},undefined,{name:"",length:0}))}
const lesson=exam.startLesson;(IROHA_COMMANDS.register(exam,"startLesson","feature:087-exam-free-practice.js:399",function(reset=false){
const unit=exam.reviewInventory().find(u=>u.key===(store.getItem('jp_exam_active_unit_v1')||'people'));
if(reset)return;
if(unit?.section==='listening'){
if(store.status().unsaved)return app.showToast('미저장 기록을 먼저 확인해 주세요.');
const progress=progressFor(unit);if(progress.complete)return;
if(progress.done){this.data.progress={...this.data.progress,attempted:progress.ids.map(Number),index:progress.done};this.save()}
}
return(lesson.apply(this,arguments));
},undefined,{name:"",length:0}));
function reconcileLegacyReadingDrills(){
let run;try{run=read().run}catch{return}
if(!run||run.section!=='reading'||run.kind!=='drills')return;
const grouped=new Map;
for(const row of run.rows){
if(!run.answers[row.unit+':'+row.id])continue;
const unit=unitFor(row.unit);
if(!unit||unit.section!=='reading'||!unit.questions.some(q=>q.kind==='drill'&&String(q.id)===String(row.id)))continue;
if(!grouped.has(row.unit))grouped.set(row.unit,new Set);
grouped.get(row.unit).add(Number(row.id));
}
for(const[key,ids]of grouped){
const unit=unitFor(key);let saved;
try{saved=JSON.parse(store.getItem(unit.dataKey)||'{}')}catch{continue}
if(!saved||typeof saved!=='object'||Array.isArray(saved))continue;
const progress=saved.progress&&typeof saved.progress==='object'&&!Array.isArray(saved.progress)?saved.progress:{};
const seen=new Set((Array.isArray(progress.attempted)?progress.attempted:[]).map(Number));
const previousSize=seen.size;for(const id of ids)seen.add(id);
if(seen.size===previousSize)continue;
saved.progress={...progress,attempted:[...seen]};
const serialized=JSON.stringify(saved);
try{if(store.status().unsaved)continue;store.setItem(unit.dataKey,serialized);if(store.status().unsaved||store.getItem(unit.dataKey)!==serialized)continue;
if(store.getItem('jp_exam_active_unit_v1')===key)exam.data=saved;
}catch(error){console.warn('독해 활용 연습 기록 동기화 보류',error)}
}
}
const priorReadingProgress=exam.readingProgress;
(IROHA_COMMANDS.register(exam,"readingProgress","feature:087-exam-free-practice.js:401",function(){
reconcileLegacyReadingDrills();return(priorReadingProgress.apply(this,arguments))},undefined,{name:"",length:0}));
const reading=exam.startReading;(IROHA_COMMANDS.register(exam,"startReading","feature:087-exam-free-practice.js:403",function(kind='practical',reset=false){
if(kind==='drills')return(reading.apply(this,arguments));
if(reset)return;
const p=this.readingProgress();if(p.practical.total&&p.practical.done>=p.practical.total)return;
return(reading.apply(this,arguments))
},undefined,{name:"",length:0}));
(app["startExamPractice"]=start);(exam["startPractice"]=start);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
IROHA_RESUME.add('exam-practice',()=>{if(active()){spoken='';render()}});
IROHA_BACKUP_JSON_KEYS.add(KEY);IROHA_BACKUP_VALIDATION.add('exam-practice',snapshot=>{if(snapshot[KEY])validate(JSON.parse(snapshot[KEY]));return snapshot});
return Object.freeze({key:KEY,start,read,validate,render,speak,cancel,active,progressFor,sectionProgress});
})();