/* 2026-12-07: 복습 간격을 누구나 알 수 있는 계단으로 고정한다.
   알았음 → 한 칸 위로: 내일 → 3일 → 7일 → 14일 → 30일 → 졸업(90일)
   몰랐음 → 첫 칸(내일)으로.
   복습은 그날 0시(한국 시간)부터 나온다. 같은 날 다시 나오는 일은 없다.
   기존 기록은 지금 간격에서 바로 위 칸으로 이어진다(옮기는 작업 없음). */
(()=>{
'use strict';
const app=window.app;
if(!app?.srs)return;
const LADDER=Object.freeze([1,3,7,14,30]),GRADUATE=90,DAY=86400000;
const seoulDay=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(t));
const startOfSeoulDay=t=>Date.parse(seoulDay(t)+'T00:00:00+09:00');
function nextStep(interval){
 const i=Math.max(0,Number(interval)||0);
 for(const step of LADDER)if(step>i)return step;
 return GRADUATE;
}
function dueAt(now,days){return startOfSeoulDay(now)+days*DAY;}
function label(days){
 if(days>=GRADUATE)return '90일 뒤 · 장기 점검';
 if(days>=30)return '30일 뒤 · 졸업';
 if(days<=1)return '내일';
 return days+'일 뒤';
}
window.IROHA_REVIEW_LADDER=Object.freeze({LADDER,GRADUATE,nextStep,dueAt,label,seoulDay});

// 단어 복습
const srsProto=Object.getPrototypeOf(app.srs);
const originalPlan=srsProto._planItem;
if(typeof originalPlan==='function'){
 srsProto._planItem=function(key,quality,now=Date.now()){
  const q=Math.max(1,Math.min(5,Number(quality)||1));
  const prev=this.data[key]||{ef:2.5,interval:0,reps:0,lapses:0,successStreak:0,lastStudied:null};
  const prevInterval=Math.max(0,Number(prev.interval)||0),reps=Math.max(0,Number(prev.reps)||0);
  // 아직 복습일이 아닌 단어를 미리 맞힌 경우는 일정을 바꾸지 않는다(기존 규칙 유지).
  if(q>=3&&Number(prev.nextReviewDate)>now&&reps>0)
   return {item:Object.assign({},prev,{lastPracticeAt:now}),prevInterval,delayMs:Number(prev.nextReviewDate)-now,earlyReview:true};
  const item=Object.assign({lastPracticeAt:0},prev);
  item.lastReviewAt=now;item.lastQuality=q;item.lastStudied=new Date(now).toDateString();
  item.ef=Math.max(1.3,Math.min(3.2,Number(item.ef)||2.5));
  item.lapses=Math.max(0,Number(item.lapses)||0);
  item.successStreak=Math.max(0,Number(item.successStreak)||0);
  let days;
  if(q>=3){
   days=reps===0&&prevInterval===0?1:nextStep(prevInterval);
   item.reps=reps+1;item.successStreak+=1;
  }else{
   days=1;item.reps=0;item.successStreak=0;item.lapses+=1;item.ef=Math.max(1.3,item.ef-0.2);
  }
  item.interval=days;item.ladderStep=days;
  item.nextReviewDate=dueAt(now,days);
  return {item,prevInterval,delayMs:item.nextReviewDate-now};
 };
}
// 답한 뒤 다음 복습일을 짧게 알려 준다.
const originalUpdate=srsProto.updateItem;
if(typeof originalUpdate==='function'){
 srsProto.updateItem=function(key,quality,...rest){
  const result=originalUpdate.call(this,key,quality,...rest);
  try{
   const r=this.data[key];
   if(r&&Number(r.lastReviewAt)>=Date.now()-5000&&document.getElementById('screen-study')?.classList.contains('active')){
    const days=Number(r.interval)||1;
    app.showToast?.((Number(quality)>=3?'✓ ':'↺ ')+'다음 복습: '+label(days),1200);
   }
  }catch{}
  return result;
 };
}

// 청해·독해 문제 복습도 같은 계단. 기존 기록 처리(오답·일일 기록)는 그대로 거친 뒤 일정만 고친다.
const exam=app.exam;
if(exam&&typeof exam.scheduleQuestion==='function'&&window.IROHA_COMMANDS?.extend){
 IROHA_COMMANDS.extend(exam,'scheduleQuestion','feature:142-review-ladder.js:exam',previous=>function(id,quality){
    const key=String(id),before=this.data?.qSrs?.[key]?{...this.data.qSrs[key]}:null,t0=Date.now();
  const result=previous.apply(this,arguments);
  try{
   const after=this.data?.qSrs?.[key];
   if(after&&Number(after.last)>=t0){
    const q=Number(quality),prevInterval=Number(before?.interval)||0,prevReps=Number(before?.reps)||0;
    let days;
    if(q>=3){days=prevReps===0&&prevInterval===0?1:nextStep(prevInterval);after.reps=prevReps+1;}
    else{days=1;after.reps=0;}
    after.interval=days;after.next=dueAt(after.last,days);
    this.save();
   }
  }catch(error){console.warn('문제 복습 일정 계산 실패',error)}
  return result;
 },{name:'',length:2});
}

// 홈 묶음(오늘 복습·새로 배우기·선택) 아이콘
{const st=document.createElement('style');st.textContent="#homeGroup-review{--home-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235058df%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%205h7a3%203%200%200%201%203%203v13a3%203%200%200%200-3-3H3z%20M21%205h-5a3%203%200%200%200-3%203v13a3%203%200%200%201%203-3h5z%22%2F%3E%3C%2Fsvg%3E\");}#homeGroup-new{--home-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235058df%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2014v-3a8%208%200%200%201%2016%200v3%20M4%2012h3v8H4a2%202%200%200%201-2-2v-4a2%202%200%200%201%202-2z%20M20%2012h-3v8h3a2%202%200%200%200%202-2v-4a2%202%200%200%200-2-2z%22%2F%3E%3C%2Fsvg%3E\");}#homeGroup-extra{--home-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235058df%22%20stroke-width%3D%221.7%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2014v-3a8%208%200%200%201%2016%200v3%20M4%2012h3v8H4a2%202%200%200%201-2-2v-4a2%202%200%200%201%202-2z%20M20%2012h-3v8h3a2%202%200%200%200%202-2v-4a2%202%200%200%200-2-2z%22%2F%3E%3C%2Fsvg%3E\");}body #screen-zen.iroha-grouped-home #homeGroup-review{border-top:1px solid #e7e3f5;}#screen-zen.iroha-grouped-home #homeGroup-extra:not(.iroha-next-task){opacity:.85}";document.head.append(st);}

// 홈 '오늘 복습' 아래에 오늘 몰랐던 단어가 언제 다시 나오는지 알려 준다.
function missedToday(){
 try{const today=seoulDay(Date.now());let n=0;for(const r of Object.values(app.srs?.data||{})){const q=Number(r?.lastQuality),at=Number(r?.lastReviewAt);if((q===1||q===2)&&at>0&&seoulDay(at)===today)n++;}return n;}catch{return 0;}
}
function paintHomeNote(){
 const button=document.getElementById('homeGroup-review');if(!button)return;
 const copy=button.querySelector('.rb-task-copy');if(!copy||!copy.querySelector('small.home-count-summary'))return;
 let note=copy.querySelector('.iroha-missed-note');
 const n=missedToday(),text=n?'오늘 몰랐던 단어 '+n+'개 → 내일 단어 복습에 나와요':'';
 if(!note){note=document.createElement('small');note.className='iroha-missed-note';note.style.display='block';copy.append(note);}
 if(note.textContent!==text)note.textContent=text;
 note.hidden=!text;
}
document.addEventListener('iroha-home-updated',paintHomeNote);
setTimeout(paintHomeNote,0);
})();
