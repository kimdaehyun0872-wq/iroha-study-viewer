(()=>{
'use strict';const app=window.app,archiveKey='jp_word_alias_archive_v1';
IROHA_GRADE_HOOKS.add('wrong-note-hours',{
when(){return this.state.sessionKind==='wrongnote'&&!IROHA_REVIEW_GATE.allowed();},
instead(){this.goHomeDirect();this.showToast('오답 복습은 19시부터 시작해요.');return false;}
});
const chooseReview=app.exam.chooseReview;(IROHA_COMMANDS.register(app.exam,"chooseReview","feature:077-learning-compat-runtime.js:369",function(){
if((this.review?.wrongOnly||this.review?._unifiedWrong)&&!IROHA_REVIEW_GATE.allowed())return app.showToast('오답 복습은 19시부터 시작해요.');return(chooseReview.apply(this,arguments));},undefined,{name:"",length:0}));
const wrong=app.startWrongNote;(IROHA_COMMANDS.register(app,"startWrongNote","feature:077-learning-compat-runtime.js:371",function(){
if(!IROHA_REVIEW_GATE.allowed())return app.showToast('오답 복습은 19시부터 시작해요.');return(wrong.apply(this,arguments));},undefined,{name:"",length:0}));
const examWrong=app.exam.startWrongReview;(IROHA_COMMANDS.register(app.exam,"startWrongReview","feature:077-learning-compat-runtime.js:373",function(){
if(!IROHA_REVIEW_GATE.allowed())return app.showToast('오답 복습은 19시부터 시작해요.');return(examWrong.apply(this,arguments));},undefined,{name:"",length:0}));
let timer=null;
function scheduleGate(){clearTimeout(timer);if(document.hidden)return;const now=Date.now(),local=new Date(now+9*3600000),boundary=new Date(local);boundary.setUTCHours(IROHA_REVIEW_GATE.allowed()?24:19,0,0,0);timer=setTimeout(()=>{app.renderZenHome();scheduleGate();},Math.max(20,boundary.getTime()-9*3600000-now+20));}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);});window.addEventListener('pagehide',()=>clearTimeout(timer));IROHA_RESUME.add('review-hours',()=>{app.renderZenHome();scheduleGate();});scheduleGate();
IROHA_BACKUP_VALIDATION.add('word-alias-archive',snapshot=>{if(snapshot[archiveKey]){const value=JSON.parse(snapshot[archiveKey]);if(value.version!==1||!value.records||typeof value.records!=='object'||Array.isArray(value.records))throw Error('단어 통합 이력을 확인해 주세요.');}return snapshot;});
})();