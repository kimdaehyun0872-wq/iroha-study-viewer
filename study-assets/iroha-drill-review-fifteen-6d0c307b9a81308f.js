
/* Optional review: conjugation drills live outside the 40-question reading-review quota.
   No extra storage keys: the existing per-unit qSrs + dailyLearning records are reused. */
window.IROHA_DRILL_REVIEW=(()=>{
'use strict';
const limit=15;
const $=id=>document.getElementById(id);
const day=ms=>IROHA_REVIEW_POLICY.day(ms??Date.now());
const key=row=>row.unit+':'+row.id;
function inventory(){return window.app.exam.reviewInventory().filter(unit=>unit.section==='reading');}
function doneToday(units){
  const seen=new Set(), today=day();
  for(const unit of units){
    const drills=new Set(unit.questions.filter(q=>q.kind==='drill').map(q=>String(q.id)));
    const log=unit.data.dailyLearning;
    if(log?.date===today){
      for(const id of log.review||[])if(drills.has(String(id)))seen.add(unit.key+':'+id);
    }
    // Older backups sometimes have no dailyLearning: last review timestamps remain authoritative.
    for(const [id,record] of Object.entries(unit.data.qSrs||{})){
      if(drills.has(id)&&Number(record?.last)>0&&day(Number(record.last))===today)
        seen.add(unit.key+':'+id);
    }
  }
  return seen;
}
function status(now=Date.now()){
  const units=inventory(), done=doneToday(units), rows=[];
  for(const unit of units){
    const eligible=new Set(unit.questions.filter(q=>q.kind==='drill').map(q=>String(q.id)));
    for(const [id,record] of Object.entries(unit.data.qSrs||{})){
      if(!eligible.has(id)||!Number.isFinite(Number(record?.next))||Number(record.next)>now)continue;
      const row={unit:unit.key,id:Number(id),r:record};
      if(!done.has(key(row)))rows.push(row);
    }
    if(unit.key==='reading-verb-forms244'){
      for(const question of unit.questions){
        const id=String(question.id);
        if(!Object.prototype.hasOwnProperty.call(unit.data.qSrs||{},id)&&!done.has(unit.key+':'+id))
          rows.push({unit:unit.key,id:Number(id),r:{next:now+Number(id)}});
      }
    }
  }
  rows.sort((a,b)=>Number(a.r.next)-Number(b.r.next)||key(a).localeCompare(key(b)));
  const answered=done.size, available=Math.max(0,limit-answered);
  return {limit,answered,available,waiting:rows.length,rows:rows.slice(0,available)};
}
function finish(session){
  const s=status();
  window.app.stopAllAudio();
  $('screen-exam').classList.add('exam-reading');
  window.app.exam.setHead('활용 복습','오늘 활용 복습 완료');
  $('examView').innerHTML='<section class="exam-card exam-complete exam-review-complete">'+
   '<h2>오늘 활용 복습 완료</h2><p>이번 복습 '+(session.correct+session.wrong)+'문제 · 맞음 '+session.correct+' · 놓침 '+session.wrong+'</p>'+
   '<p>오늘 '+s.answered+'/'+limit+'문제 학습 · 다음 일정 대기 '+s.waiting+'문제</p>'+
   '<p>활용 연습은 독해 복습 40문제에 포함되지 않아요.</p>'+
   '<div class="exam-review-actions"><button class="exam-btn" type="button" onclick="app.goHomeDirect()">홈으로</button></div></section>';
  return true;
}
function start(){
  const app=window.app, exam=app.exam, storage=window.IROHA_STORAGE;
  if(storage.status().unsaved){app.showToast('미저장 기록을 먼저 저장해 주세요.');return false;}
  const s=status();
  if(!s.rows.length){
    app.showToast(s.available?'지금 복습할 활용 문제가 없어요.':'오늘 활용 복습 15문제를 완료했어요.');return false;
  }
  app.stopAllAudio();
  $('complete-overlay').style.display='none';
  exam.review={rows:s.rows,idx:0,current:null,correct:0,wrong:0,
    wrongOnly:false,allUnits:true,originUnit:storage.getItem('jp_exam_active_unit_v1'),_drillReview:true};
  exam.stack=[];exam._rbHomeReview=true;
  app.pushNav();app.switchScreen('exam');exam.view='review';exam.renderReview();
  return true;
}
function install(){
  const exam=window.app.exam;
  IROHA_COMMANDS.extend(exam,'renderReview','optional:drill-review-fifteen:complete',previous=>function(){
        const session=this.review;
    if(session?._drillReview&&session.idx>=session.rows.length)return finish(session);
    const result=previous.apply(this,arguments);
    if(session?._drillReview&&this.review===session&&session.idx<session.rows.length){
      $('screen-exam').classList.add('exam-reading');
      this.setHead('활용 복습',`${session.idx+1}/${session.rows.length} · 하루 최대 ${limit}문제`);
    }
    return result;
  },{name:'',length:0});
}
return Object.freeze({limit,status,start,install});
})();
