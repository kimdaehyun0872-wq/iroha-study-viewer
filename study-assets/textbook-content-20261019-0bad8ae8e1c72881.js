(()=>{"use strict";
const app=window.app,exam=app.exam;
const key=()=>IROHA_STORAGE.getItem("jp_exam_active_unit_v1");
const current=()=>exam.reviewInventory().find(unit=>unit.key===key());
const reading=()=>current()?.section==="reading";
const speak=exam.speakQuestion;
(IROHA_COMMANDS.register(exam,"speakQuestion","feature:033-textbook-content-20261019.js:315",function(id){
if(reading()&&this.question(id)?.kind)return this.speakReadingQuestion(id);return(speak.apply(this,arguments))},undefined,{name:"",length:1}));
const select=exam.selectUnit,activate=exam.activateReviewUnit;
(IROHA_COMMANDS.register(exam,"selectUnit","feature:033-textbook-content-20261019.js:317",function(unit){
if(unit!==key())this._readingRun=null;return(select.apply(this,arguments))},undefined,{name:"",length:1}));
(IROHA_COMMANDS.register(exam,"activateReviewUnit","feature:033-textbook-content-20261019.js:319",function(unit){
if(unit!==key())this._readingRun=null;return(activate.apply(this,arguments))},undefined,{name:"",length:1}));
})();