
(()=>{
'use strict';
const app=window.app,words=window.IROHA_WORD_ENGINE;
if(!app||!words)return;
IROHA_QUESTION_HOOKS.add('word-view',{after({args}){IROHA_WORD_VIEW.afterStudy(this,'loadQuestion',args);}});
const previousReveal=app.revealAnswer;
if(typeof previousReveal!=='function')throw Error('공통 단어 엔진 연결 실패: revealAnswer');
(IROHA_COMMANDS.register(app,'revealAnswer',"feature:096-iroha-word-study-adapter.js:418",function(...args){
const result=(previousReveal.apply(this,args));
IROHA_WORD_VIEW.afterStudy(this,'revealAnswer',args);
return result;
},undefined,{name:"",length:0}));
function refreshAutoPronunciation(){
 const page=document.querySelector('.screen.active');
 if(!page)return;
 const word=app.state?.queue?.[app.state.idx]?.type==='word';
 const study=page.id==='screen-study';
 const meta=study?page.querySelector('.rb-study-meta'):null;
 const prompt=study&&word&&!app.isMockExamActive?.()?page.querySelector('.rb-study-card .study-prompt'):
  page.id==='screen-evening'?page.querySelector('.word-review-card .word-review-prompt'):null;
 const speaker=study?page.querySelector('#btnSpeaker'):prompt?.querySelector('.word-review-audio');
 let tools=page.querySelector('.word-card-tools');
 if(!prompt){
  if(tools&&study&&speaker&&meta)meta.append(speaker);
  tools?.remove();
  return;
 }
 if(!tools){
  tools=document.createElement('div');
  tools.className='word-card-tools';
  prompt.prepend(tools);
 }
 if(speaker&&speaker.parentElement!==tools)tools.prepend(speaker);
 let control=tools.querySelector('[data-word-auto-tts]');
 if(!control){
  control=document.createElement('button');
  control.type='button';
  control.dataset.wordAutoTts='';
  control.className='iroha-word-auto-tts';
  control.setAttribute('role','switch');
  control.setAttribute('aria-label','자동 발음');
  control.append('자동 발음');
  control.addEventListener('click',()=>{
   app.toggleAudioPreference('autoTTS');
   if(!app.getAudioPreferences().autoTTS)app.stopAllAudio();
   refreshAutoPronunciation();
  });
  tools.append(control);
 }
 const checked=String(app.getAudioPreferences().autoTTS);
 if(control.getAttribute('aria-checked')!==checked)control.setAttribute('aria-checked',checked);
}
IROHA_APP_WATCH.add('word-auto-pronunciation',records=>{
 if(IROHA_APP_WATCH.affectsActive(records))refreshAutoPronunciation();
});
IROHA_RESUME.add('word-auto-pronunciation',refreshAutoPronunciation);
})();
IROHA_COMPLETE_HOOKS.install(window.app);