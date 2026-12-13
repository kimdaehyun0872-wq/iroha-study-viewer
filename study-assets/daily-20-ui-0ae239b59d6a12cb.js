(()=>{
'use strict';
const app=window.app,exam=app.exam,policy=IROHA_DAILY_20,storage=IROHA_STORAGE;
const $=id=>document.getElementById(id);
const labels={listening:'청해',reading:'독해'};
function ready(){
if(!storage.status().unsaved)return true;
app.showToast('미저장 기록을 먼저 다시 저장해 주세요.');
return false;
}
function completeNew(){
app.stopAllAudio();
const sec=policy.unit(exam)?.section;
if(sec&&policy.examProgress(exam,sec,'new').answered>=policy.newExamLimit){$('examView').innerHTML='<section class="exam-card exam-complete iu-done"><div class="iu-check" aria-hidden="true">✓</div><h2>오늘 신규 '+labels[sec]+' '+policy.newExamLimit+'문제 끝!</h2><p>처음 푸는 '+labels[sec]+' 문제는 하루 '+policy.newExamLimit+'개까지예요. 남은 문제는 내일 이어서 나와요.</p><div class="exam-review-actions iu-actions"><button type="button" class="exam-btn primary" onclick="app.goHomeDirect()">홈으로</button></div></section>';return;}
$('examView').innerHTML='<section class="exam-card exam-complete"><h2>문제를 불러오지 못했어요</h2><p>교재 화면으로 돌아가 다시 시작해 주세요. 기존 학습 기록은 유지돼요.</p><button type="button" class="exam-btn" onclick="app.openExamHub()">교재로 돌아가기</button></section>';
}
function currentQuestion(){
if(policy.unit(exam)?.section==='reading'&&exam._readingRun)return exam.question(exam._readingRun.ids[exam._readingRun.index]);
const progress=exam.data.progress;
return exam.question(progress.order?.[progress.index])||policy.unit(exam)?.questions[progress.index];
}
function dueRows(section){
const inventory=new Map(exam.reviewInventory().map(unit=>[unit.key,unit]));
return policy.filterExamDue(exam,exam.allDueQuestions(),arguments[1]?'extra':true).filter(row=>!section||inventory.get(row.unit)?.section===section);
}
// 오늘 로드맵에서 시작하면 그 칸에 보이는 '남은 문제' 수만큼만 낸다 (2026-12-09).
function sessionCap(section){
 const cap=window.__irohaSessionCap;window.__irohaSessionCap=null;
 return cap&&cap.section===section&&Number(cap.n)>0?Number(cap.n):Infinity;
}
function startReview(section,push,extra=false){
if(!ready())return false;
const rows=dueRows(section,extra);
if(!rows.length)return app.showToast('지금 복습할 문제가 없어요.');
app.stopAllAudio();
$('complete-overlay').style.display='none';
exam.review={rows:rows.slice(0,Math.min(section?policy.sectionLimit(section):policy.allReviewLimit,sessionCap(section))),idx:0,current:null,correct:0,wrong:0,
wrongOnly:false,allUnits:true,originUnit:storage.getItem('jp_exam_active_unit_v1'),_homeSection:section,_extraFixedReview:extra};
exam.stack=[];
exam._rbHomeReview=true;
if(push)app.pushNav();
app.switchScreen('exam');
exam.view='review';
exam.renderReview();
return true;
}
(app["openExamReviewHome"]=function(section='listening'){return startReview(section,true);});
(app["continueExamReview"]=function(section,extra=false){return startReview(section||null,false,extra);});
app.startExtraExamReview=section=>startReview(section,true,true);
(app["openExamNewHome"]=function(section='listening'){
if(!ready())return false;
const unit=exam.reviewInventory().find(unit=>unit.section===section&&unit.questions.some(question=>
!(section==='reading'&&question.kind==='drill')&&!unit.data.qSrs?.[String(question.id)]));
if(!unit)return app.showToast('미학습 '+labels[section]+' 문제가 없어요.');
exam.review=null;
exam._readingRun=null;
exam._rbHomeReview=false;
this.openExamHub();
exam.selectUnit(unit.key);
return true;
});
function pendingRetry(section){
const now=Date.now(),day=IROHA_REVIEW_POLICY.day();
const dates=exam.reviewInventory().filter(unit=>!section||unit.section===section).flatMap(unit=>
Object.values(unit.data.qSrs||{}).filter(record=>Number(record.lastQuality)<3&&Number(record.next)>now&&
IROHA_REVIEW_POLICY.day(Number(record.next))===day).map(record=>Number(record.next)));
if(!dates.length)return'';
const date=new Date(Math.min(...dates));
return'<p>오늘 놓친 문제는 '+String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0')+'부터 다시 복습할 수 있어요.</p>';
}
function completeReview(session){
app.stopAllAudio();
const section=session._homeSection||(session.allUnits?null:policy.unit(exam)?.section);
const left=dueRows(section,session._extraFixedReview).length;
const label=labels[section]||'실전교재';
const sections=section?[section]:['listening','reading'];
const answered=sections.reduce((total,section)=>total+policy.examProgress(exam,section,'review').answered,0);
$('screen-exam').classList.toggle('exam-reading',section==='reading');
const capped=section&&policy.examProgress(exam,section,'review').remaining===0;
const title=capped?'오늘 '+label+' 복습 '+policy.sectionLimit(section)+'개 완료':(left?'이번 복습 묶음 완료':'지금 가능한 복습 완료');
exam.setHead(label+' 복습',title);
$('examView').innerHTML='<section class="exam-card exam-complete exam-review-complete"><h2>'+title+
'</h2><p>이번 복습 '+(session.correct+session.wrong)+'문제 · 맞음 '+session.correct+' · 놓침 '+session.wrong+
'</p><p>오늘 복습 '+answered+'개 완료 · 지금 가능 '+left+'문제</p>'+(capped?'<p>복습은 다음 날 이어갈 수 있어요. 단원 연습은 하루 20문제까지 할 수 있어요.</p>':pendingRetry(section))+'<div class="exam-review-actions">'+
(left?'<button type="button" class="exam-btn primary" onclick="app.continueExamReview(\''+(section||'')+'\','+Boolean(session._extraFixedReview)+')">남은 복습 계속하기 · 다음 '+Math.min(section?policy.sectionLimit(section):policy.allReviewLimit,left)+'문제 →</button>':'')+
'<button type="button" class="exam-btn" onclick="app.goHomeDirect()">홈으로</button></div></section>';
}
IROHA_COMMANDS.extend(exam,"renderLesson","module-17:renderLesson:1",previous=>function(){
const question=currentQuestion();
if(question&&!this.lessonOptions?.answered&&!policy.canExam(this,question.id))return completeNew();
return(previous.apply(this,arguments));
},{name:"",length:0});
function reviewAllowed(session){
if(session?._drillReview||session?.wrongOnly||session?._unifiedWrong)return true;
const row=session?.rows[session.idx];
if(!row||session.current?.answered)return true;
const section=session.allUnits?exam.reviewInventory().find(unit=>unit.key===row.unit)?.section:policy.unit(exam)?.section;
return!!section&&policy.examProgress(exam,section,'review').remaining>0;
}
IROHA_COMMANDS.extend(exam,"renderReview","module-17:renderReview:2",previous=>function(){
const session=this.review;
if(session&&((!session.wrongOnly&&session.idx>=session.rows.length)||!reviewAllowed(session)))return completeReview(session);
return(previous.apply(this,arguments));
},{name:"",length:0});
IROHA_COMMANDS.extend(exam,"chooseLesson","module-17:chooseLesson:3",previous=>function(){
const question=currentQuestion();
if(question&&!this.lessonOptions?.answered&&!policy.canExam(this,question.id))return completeNew();
return(previous.apply(this,arguments));
},{name:"",length:0});
IROHA_COMMANDS.extend(exam,"chooseReview","module-17:chooseReview:4",previous=>function(){
if(this.review&&!reviewAllowed(this.review))return completeReview(this.review);
return(previous.apply(this,arguments));
},{name:"",length:0});
IROHA_COMMANDS.extend(app,"renderExamHome","module-17:renderExamHome:5",previous=>function(summary){
const result=(previous.apply(this,arguments));
for(const section of['listening','reading']){
const prefix=section==='reading'?'rbExamReadingHome':'rbExamReviewHome';
const button=$(prefix+'Btn'),pending=Number(summary[section]?.all)||0;
const detail='오늘 기본 복습 '+(summary[section]?.answered||0)+'/'+(summary[section]?.assigned||0)+' · 남음 '+pending+'문제';
button.disabled=!pending;
button.classList.toggle('done',!pending);
button.setAttribute('aria-disabled',String(!pending));
button.setAttribute('aria-label',labels[section]+' 복습 · '+detail);
$(prefix+'Sub').textContent=detail;
$(prefix+'Count').textContent=pending?String(pending):'완료';
$(prefix+'State').textContent=pending?'○':'✓';
}
return result;
},{name:"",length:1});
IROHA_BACKUP_VALIDATION.add('daily-exam-learning',snapshot=>{
for(const[key,raw]of Object.entries(snapshot)){
if(!key.startsWith('jp_exam_book_'))continue;
const value=JSON.parse(raw).dailyLearning;
if(value==null)continue;
if(value.version!==1||!/^\d{4}-\d{2}-\d{2}$/.test(value.date)||['new','review','legacyIds'].some(kind=>!Array.isArray(value[kind])||value[kind].length>10000||value[kind].some(id=>!Number.isInteger(id)||id<1)||new Set(value[kind]).size!==value[kind].length)||['legacyNew','legacyReview'].some(kind=>!Number.isInteger(value[kind])||value[kind]<0))throw new Error('실전교재 하루 학습 기록의 형식이 올바르지 않아요.');
}
return snapshot;
});
})();