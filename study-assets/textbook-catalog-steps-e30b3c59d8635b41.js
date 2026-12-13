// 교재 목록 손질 단계 모음 (2026-12-11 정리)
// 예전에는 단원 연습(exam-free-practice), 앱 화면 정리(iroha-study-shell), 독해 장별 묶음(iroha-reading-groups)
// 세 기능이 각자 exam.textbookCatalog를 한 겹씩 덧씌워서 교재 목록을 고쳤어요.
// 이제 이 파일이 한 겹만 씌우고, 각 기능은 IROHA_TEXTBOOK_STEPS.add(이름, 함수)로 손질 단계를 등록해요.
// 함수는 (교재 목록, exam)을 받아 고친 목록을 돌려줘요. this는 예전처럼 exam이에요.
// 단계는 등록한 순서대로 적용돼요. 예전 덧씌우기 순서와 같아요(먼저 불린 파일의 손질이 먼저).
// 이 파일은 앱 화면 틀에서 단원 연습(exam-free-practice) 스크립트 바로 앞에 불러야 해요.
window.IROHA_TEXTBOOK_STEPS=(()=>{
'use strict';
const exam=window.app.exam,steps=[];
IROHA_COMMANDS.extend(exam,'textbookCatalog','textbook-catalog-steps',previous=>function(){
let books=previous.apply(this,arguments);
for(const step of steps)books=step.run.call(this,books,this);
return books;
});
function add(name,run){
if(typeof name!=='string'||!name||typeof run!=='function')throw new TypeError('교재 목록 손질 등록이 올바르지 않아요: '+name);
if(steps.some(s=>s.name===name))throw new Error('교재 목록 손질 등록 중복: '+name);
steps.push({name,run});
}
return Object.freeze({add,list:()=>steps.map(s=>s.name)});
})();
