
window.IROHA_PROGRESS=(()=>{
'use strict';
const key='jp_learning_progress_counter_v1',store=IROHA_STORAGE;
function validate(value){
if(!value||value.version!==1||typeof value.epoch!=='string'||!value.epoch||value.epoch.length>100||
!Number.isSafeInteger(value.total)||value.total<0||value.total>1e9||!Number.isFinite(value.startedAt)||value.startedAt<0)
throw new Error('추가 학습량 기록의 형식을 확인해 주세요.');
return value;
}
function read(){const raw=store.getItem(key);return raw===null?null:validate(JSON.parse(raw));}
function validateBaseline(value){if(value&&(Object.hasOwn(value,'learningEpoch')||Object.hasOwn(value,'learningTotal'))&&
(typeof value.learningEpoch!=='string'||!value.learningEpoch||value.learningEpoch.length>100||!Number.isSafeInteger(value.learningTotal)||value.learningTotal<0||value.learningTotal>1e9))throw new Error('백업 기준 학습량의 형식을 확인해 주세요.');return value;}
function checkpoint(){
let value=read();
if(!value){value={version:1,epoch:Date.now().toString(36)+'-'+(globalThis.crypto?.randomUUID?.()||String(performance.now())),total:0,startedAt:Date.now()};store.setItem(key,JSON.stringify(value));}
return{...value};
}
function record(){const value=checkpoint();value.total++;store.setItem(key,JSON.stringify(validate(value)));return value.total;}
IROHA_BACKUP_JSON_KEYS.add(key);
IROHA_BACKUP_VALIDATION.add('learning-progress-counter',snapshot=>{if(snapshot[key])validate(JSON.parse(snapshot[key]));if(snapshot.jp_last_backup_v1)validateBaseline(JSON.parse(snapshot.jp_last_backup_v1));return snapshot;});
return Object.freeze({key,read,value:()=>read()||{epoch:null,total:0},checkpoint,record,validate,validateBaseline});
})();
(()=>{
'use strict';
const clone=value=>value==null?value:structuredClone(value);
function differences(before,after){
return[...new Set([...Object.keys(before),...Object.keys(after)])].sort()
.filter(key=>before[key]!==after[key])
.map(key=>({key,before:before[key]??null,after:after[key]??null}));
}
function restoreChanges(storage,changes){
if(storage.status().unsaved)throw new Error('미저장 기록을 먼저 저장해 주세요.');
for(const row of changes)if(storage.getItem(row.key)!==row.after)
throw new Error('직전 평가 이후 기록이 변경되어 정정할 수 없어요. 현재 기록은 유지했어요.');
const write=(row,field)=>{
const value=row[field];
if(value===null)storage.removeItem(row.key);
else storage.setItem(row.key,value);
if(storage.getItem(row.key)!==value)throw new Error('정정 기록 저장 확인 실패');
};
try{
storage.transaction(()=>{for(const row of changes)write(row,'before');});
}catch(failure){
try{
storage.transaction(()=>{for(const row of changes)write(row,'after');});
}catch{
throw Object.assign(new Error('평가 정정과 원래 기록 복구를 완료하지 못했어요. 학습을 멈추고 설정에서 원본 기록을 보관해 주세요.'),{unrecovered:true});
}
throw new Error('평가 정정을 취소하고 기존 평가를 유지했어요. '+failure.message);
}
}
function nextAction(actions){
const id=actions?.next();
return id&&!actions.state(id).disabled&&actions.state(id).count>0?id:null;
}
const policy=Object.freeze({differences,restoreChanges,nextAction});
window.IROHA_DETAIL_POLICY=policy;
const app=window.app,storage=window.IROHA_STORAGE;
if(!app||!storage)return;
const $=id=>document.getElementById(id);
const day=()=>IROHA_REVIEW_POLICY.day();
const screen=()=>document.querySelector('.screen.active')?.id||'';
const parse=(key,fallback)=>{
const value=storage.getItem(key);
return value===null?fallback:JSON.parse(value);
};
const fields=['todayNewCount','pendingQuality','_roundCounted','_lastGraduatedAt','_masteredCheckDay'];
const timers=['_gradeTimer','_quizAnswerTimer','_optHideTimer','_optHideTimer2','_progressTimer','_autoTTSTimer','_quickAnswerTTSTimer'];
let pending=null,last=null,acting=false,restoring=false,blocked=false,queued=false;
let settleTimer=null;
const completeNodes=new WeakSet();
function snapshot(){return app.backup.captureStorageSnapshot();}
function appCheckpoint(){
return{
state:clone(app.state),
fields:Object.fromEntries(fields.map(key=>[key,{present:Object.hasOwn(app,key),value:app[key]}])),
listening:{state:clone(app.listening.state),options:[...document.querySelectorAll('#listenOptions .listen-opt')].map(button=>button._listenValue||button.textContent)},
wrong:app._captureWrongSession?.(),
examUnit:storage.getItem('jp_exam_active_unit_v1')||'people',
exam:Object.fromEntries(['view','stack','review','lessonOptions','_readingRun','_rbHomeReview','_unifiedResult','_listenGateKey','_listenGateRevealed']
.map(key=>[key,{present:Object.hasOwn(app.exam,key),value:clone(app.exam[key])}])),
};
}
function identity(){
if(screen()==='screen-study')return{screen:screen(),queue:app.state.queue,index:app.state.idx,kind:app.state.sessionKind};
if(screen()==='screen-exam')return{screen:screen(),exam:JSON.stringify([app.exam.view,storage.getItem('jp_exam_active_unit_v1'),app.exam.review?.idx,app.exam.review?.current?.answered,app.exam.lessonOptions?.qid,app.exam.lessonOptions?.answered])};
if(screen()==='screen-listening')return{screen:screen(),listening:JSON.stringify([app.listening.state?.idx,app.listening.state?.answered,app.listening.state?.queue?.[app.listening.state?.idx]?.j])};
return{screen:screen()};
}
function matchesIdentity(value){
if(screen()!==value.screen)return false;
if(value.screen==='screen-study')return app.state.queue===value.queue&&app.state.idx===value.index&&app.state.sessionKind===value.kind;
if(value.screen==='screen-listening')return identity().listening===value.listening;
return value.screen==='screen-exam'&&identity().exam===value.exam;
}
function clear(){
pending=null;last=null;
clearTimeout(settleTimer);settleTimer=null;
schedule();
}
function canCorrect(){
if(!last||pending||restoring||blocked||app.isEvaluating||day()!==last.day||storage.status().unsaved)return false;
if(!matchesIdentity(last.identity))return false;
return last.changes.every(row=>storage.getItem(row.key)===row.after);
}
function settle(){
if(!pending||!pending.accepted||!pending.ready||app.isEvaluating||acting||restoring)return;
const item=pending;
pending=null;
if(storage.status().unsaved||item.day!==day()){last=null;schedule();return;}
try{
const changes=differences(item.before,snapshot());
last=changes.length?{...item,changes,identity:identity()}:null;
}catch{last=null;}
schedule();
}
function capture(kind,action,accepted,count=true){
if(restoring||acting)return action();
if(blocked)return app.showToast('기록 복구 상태를 먼저 확인해 주세요.',3000);
if(storage.status().unsaved)return action();
let item;
try{item={kind,before:snapshot(),checkpoint:['study','exam','listening'].includes(kind)?appCheckpoint():null,day:day(),accepted:false,ready:false};}
catch{clear();return action();}
last=null;pending=item;acting=true;
let result;
try{result=action();}
catch(error){pending=null;throw error;}
finally{acting=false;}
if(!accepted(result)||storage.status().unsaved){pending=null;schedule();return result;}
if(count){try{IROHA_PROGRESS.record();}catch(error){last=null;pending=null;app.showToast(error.message,3000);schedule();return result;}}
item.accepted=true;
settle();
if(pending){
clearTimeout(settleTimer);
settleTimer=setTimeout(()=>{if(pending===item){item.ready=true;settle();}},180);
}
return result;
}
function stopTimers(){
for(const name of timers)clearTimeout(app[name]);
app.stopAllAudio();
app._studyViewEpoch=(Number(app._studyViewEpoch)||0)+1;
}
function restoreStudy(checkpoint){
app.state=clone(checkpoint.state);
for(const[key,saved]of Object.entries(checkpoint.fields)){
if(saved.present)app[key]=saved.value;else delete app[key];
}
app._restoreWrongSession?.(checkpoint.wrong);
if(checkpoint.examUnit)app.exam.restoreReviewUnitFromStorage(checkpoint.examUnit);
for(const[key,saved]of Object.entries(checkpoint.exam)){
if(saved.present)app.exam[key]=clone(saved.value);else delete app.exam[key];
}
if($('complete-overlay'))$('complete-overlay').style.display='none';
app.isEvaluating=false;
app.switchScreen('study');
app.loadQuestion();
for(const[key,value]of Object.entries(checkpoint.state))
if(/hint/i.test(key))app.state[key]=clone(value);
if(checkpoint.state._answerReady&&app.state.mode==='srs')app.revealAnswer();
app.isEvaluating=false;
}
function restoreExam(checkpoint){
app._restoreWrongSession?.(checkpoint.wrong);
if(checkpoint.examUnit)app.exam.restoreReviewUnitFromStorage(checkpoint.examUnit);
for(const[key,saved]of Object.entries(checkpoint.exam)){
if(saved.present)app.exam[key]=clone(saved.value);else delete app.exam[key];
}
app.isEvaluating=false;
$('complete-overlay').style.display='none';
app.switchScreen('exam');
app.exam.render();
}
function restoreListening(checkpoint){
const rate=app.listening.state?.rate;
app.listening.state=clone(checkpoint.listening.state);
if(rate!==undefined)app.listening.state.rate=rate;
app.switchScreen('listening');app.listening.loadListening();
const options=$('listenOptions');
options.replaceChildren(...checkpoint.listening.options.map(text=>{
const button=document.createElement('button');button.type='button';button.className='listen-opt';button.textContent=text;button._listenValue=text;
button.onclick=()=>app.listening.answerListening(button,text);return button;
}));
}
function correct(){
if(!canCorrect()){clear();return app.showToast('지금은 직전 평가를 정정할 수 없어요. 저장 상태와 현재 학습을 확인해 주세요.',3000);}
const item=last;
restoring=true;
try{
stopTimers();
restoreChanges(storage,item.changes);
last=null;
app.srs.data=parse(app.srs.storageKey,{});
app.skillData=parse('jp_skill_v1',{});
app.recentServed=parse('jp_recent_served_v2',[]);
app.loadTodayNewCount?.();
if(item.kind==='study')restoreStudy(item.checkpoint);
else if(item.kind==='exam')restoreExam(item.checkpoint);
else if(item.kind==='listening')restoreListening(item.checkpoint);


app.renderZenHome();
app.showToast('직전 평가를 되돌렸어요. 같은 문제를 다시 평가해 주세요.',2500);
}catch(error){
blocked||=!!error.unrecovered;
last=null;
app.showToast(error.message,4500);
}finally{restoring=false;schedule();}
}
IROHA_GRADE_HOOKS.add("one-step-correction",{around(next,gradeArgs){
const state=this.state;
if(this.mockState||this.isEvaluating||!state?._answerReady||!state.queue?.[state.idx]||screen()!=='screen-study')return(next(gradeArgs));
const index=state.idx,args=gradeArgs;
return capture('study',()=>next(args),()=>this.state.idx>index);
}});
IROHA_QUESTION_HOOKS.add('learning-details',{after(){
if(!restoring)queueMicrotask(()=>{settle();schedule();});
}});
IROHA_SCREEN_HOOKS.add('learning-details',{after(){
if(!pending&&!acting&&!restoring&&last&&screen()!==last.identity.screen)clear();
}});
let correctionButton;
function undoButton(parent){
 const visible=!!parent&&canCorrect();
 if(!visible){
  if(correctionButton){correctionButton.hidden=true;correctionButton.disabled=true;}
  return;
 }
 const target=parent.querySelector('.phone-scroll-body')||parent;
 if(!correctionButton){
  correctionButton=document.createElement('button');
  correctionButton.id='previousAnswerCorrection';correctionButton.type='button';
  correctionButton.className='detail-correct ui-action ui-action-secondary';
  correctionButton.textContent='이전 답안 수정';correctionButton.onclick=correct;
 }
 if(correctionButton.parentElement!==target)target.append(correctionButton);
 correctionButton.hidden=false;correctionButton.disabled=false;
}
function advance(){
if(storage.status().unsaved||blocked)return app.showToast('기록을 먼저 저장한 뒤 다음 학습을 시작해 주세요.',2500);
app.stopAllAudio();
app.renderZenHome();
const id=nextAction(window.IROHA_HOME_ACTIONS);
clear();
if($('complete-overlay'))$('complete-overlay').style.display='none';
app.goHomeDirect();
if(id)window.IROHA_HOME_ACTIONS.run(id);
else app.switchTab('practice');
}
function nextButton(parent,id){
if(!parent)return;
parent=parent.querySelector('.phone-scroll-body')||parent;
if(!completeNodes.has(parent)){
completeNodes.add(parent);
window.IROHA_HOME_ACTIONS.refresh(app.getStudySummary());
}
let button=$(id);
const available=!storage.status().unsaved&&!blocked&&!!nextAction(window.IROHA_HOME_ACTIONS);
let created=false;
if(!button&&available){
button=document.createElement('button');button.type='button';button.id=id;
button.className='detail-next ui-action ui-action-primary';button.textContent='다음 학습';button.onclick=advance;
if(id==='detailCompleteNext'&&$('completeBackBtn')?.parentElement===parent)parent.insertBefore(button,$('completeBackBtn'));
else parent.append(button);
created=true;
}
if(button){
const changed=created||button.hidden===available;
if(button.parentElement!==parent)parent.append(button);
button.hidden=!available;button.disabled=!available;
if(changed&&id==='detailCompleteNext')window.IROHA_SHARED_UI?.refresh?.();
}
}
function refresh(){
const current=screen(),overlay=$('complete-overlay');
const completed=overlay&&getComputedStyle(overlay).display!=='none';
const examComplete=current==='screen-exam'&&$('examView')?.querySelector('.exam-complete');
const correctionParents={
 'screen-study':'#screen-study .study-box',
 'screen-listening':'#screen-listening .listening-shell',
 'screen-exam':'#examView'
};
const parentSelector=correctionParents[current];
undoButton(!completed&&!examComplete&&parentSelector?document.querySelector(parentSelector):null);
if(completed&&!app.mockState)nextButton($('completeBackBtn')?.parentElement,'detailCompleteNext');
else if($('detailCompleteNext'))$('detailCompleteNext').hidden=true;
if(examComplete&&!examComplete.querySelector('button[onclick^="app.continueExamReview("]')){
nextButton(examComplete,'detailExamNext');
}
}
function schedule(){
if(queued)return;
queued=true;
requestAnimationFrame(()=>{queued=false;refresh();});
}
IROHA_COMPLETE_HOOKS.add("module-19:showCompleteScreen:4",function(){
const result=undefined;
const parent=$('completeBackBtn')?.parentElement;
if(parent)completeNodes.delete(parent);
if(!restoring)queueMicrotask(()=>{settle();schedule();});
return result;
});
for(const name of['renderLesson','renderReview']){
IROHA_COMMANDS.extend(app.exam,name,"module-19:dynamic:5",previous=>function(){
const result=(previous.apply(this,arguments));schedule();return result;},{name:"",length:0});
}
for(const name of['chooseLesson','chooseReview','markUnsure']){
if(typeof app.exam[name]!=='function')continue;
IROHA_COMMANDS.extend(app.exam,name,'details:exam-'+name,previousMethod=>function(){
if(restoring||acting||app.mockState)return(previousMethod.apply(this,arguments));
if(name==='markUnsure'){
const previous=last,valid=previous?.kind==='exam'&&canCorrect();
const waiting=pending?.kind==='exam'&&pending.accepted;
acting=true;let result;
try{result=(previousMethod.apply(this,arguments));}finally{acting=false;}
if(valid&&!storage.status().unsaved){
previous.changes=differences(previous.before,snapshot());previous.identity=identity();last=previous;
}else if(!waiting)clear();
schedule();return result;
}
const session=this.view==='review'?this.review?.current:this.lessonOptions;
const answered=!!session?.answered,args=arguments;
if(!session||(answered&&name!=='markUnsure'))return(previousMethod.apply(this,args));
return capture('exam',()=>previousMethod.apply(this,args),()=>
name==='markUnsure'||!answered&&!!(this.view==='review'?this.review?.current?.answered:this.lessonOptions?.answered),name!=='markUnsure');
},{name:"",length:0});
}
IROHA_COMMANDS.extend(app.listening,'answerListening','details:listening-answer',previous=>function(){
if(this.state?.mock||app.mockState||this.state?.answered||!this.state)return(previous.apply(this,arguments));
const args=arguments;
return capture('listening',()=>previous.apply(this,args),()=>!!this.state?.answered);
},{name:"",length:0});
IROHA_COMMANDS.extend(app.listening,'nextListening','details:listening-next',previous=>function(){
clear();return(previous.apply(this,arguments));},{name:"",length:0});
IROHA_APP_WATCH.add('learning-details',records=>{if(records.some(record=>record.type==='childList'))schedule()});
window.addEventListener('iroha-storage-status',()=>{if(storage.status().unsaved)clear();schedule();});
window.addEventListener('pagehide',clear);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&last&&last.day!==day())clear();});
window.IROHA_DETAILS=Object.freeze({version:1,correct,advance,canCorrect,clear,refresh});
schedule();
})();