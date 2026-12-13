
IROHA_BACKUP_JSON_KEYS.add('jp_listening_resume_v1');
(()=>{
'use strict';
const app=window.app,exam=app.exam,unit='photo-practice025';
const active=()=>IROHA_STORAGE.getItem('jp_exam_active_unit_v1')===unit;
// 2026-12-11 정리: 예전에는 여기서 소리 읽기 준비(prepareSpeech)에 끊어 읽기 겹을 하나 씌웠지만,
// 이미 꺼진 채(항상 다음 겹으로 그냥 넘김) 남아 있어서 그 겹과 거기에만 쓰던 표를 지웠어요.
const original=exam.speakQuestion;
(IROHA_COMMANDS.implement(exam,"speakQuestion","feature:076-photo025-audio.js:365",async function(id){
if(!active())return original.apply(this,arguments);
clearTimeout(this._autoAudioTimer);
const screen=document.getElementById('screen-exam'),q=this.question(id);
if(document.hidden||!screen?.classList.contains('active')||!q)return{ok:false,reason:'inactive'};
const token=this._examAudioToken=(Number(this._examAudioToken)||0)+1,view=this.view;
const valid=()=>token===this._examAudioToken&&active()&&this.view===view&&!document.hidden&&screen.classList.contains('active');
const rate=window.IROHA_LISTEN_SPEED.read(),labels=['いちばん','にばん','さんばん','よんばん'];
for(let i=0;i<q.choices.length;i++){
if(!valid())return{ok:false,reason:'stopped'};
const result=await app.media.speak(labels[i]+'。'+q.choices[i].reading,rate);
if(result?.ok===false)return result;
if(i<q.choices.length-1)await new Promise(resolve=>setTimeout(resolve,800));
}
return{ok:valid(),reason:valid()?'ended':'stopped'};
},undefined,{name:"",length:1}));
window.IROHA_PHOTO025=Object.freeze({unit,phrasePause:0,choicePause:800});
})();