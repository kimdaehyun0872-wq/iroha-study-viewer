// 소리 멈춤 모음 (2026-12-11 정리)
// 예전에는 단원 연습, 듣기 속도, 교재 녹음 세 기능이 각자 app.stopAllAudio를 한 겹씩 덧씌웠어요.
// 이제 이 파일이 한 겹만 씌우고, 각 기능은 IROHA_AUDIO_STOP.add(이름, 함수)로 자기 정리 함수를 등록해요.
// 실행 순서는 예전과 같아요: 나중에 등록한 것부터 먼저 부르고, 마지막에 원래 소리 멈춤을 불러요.
// 이 파일은 앱 화면 틀에서 단원 연습 스크립트 바로 앞에 불러야 해요(예전 첫 겹이 씌워지던 시점).
window.IROHA_AUDIO_STOP=(()=>{
'use strict';
const app=window.app,hooks=[];
IROHA_COMMANDS.extend(app,'stopAllAudio','audio-stop-hooks',previous=>function(){
for(let i=hooks.length-1;i>=0;i--)hooks[i].run();
return previous.apply(this,arguments);
});
function add(name,run){
if(typeof name!=='string'||!name||typeof run!=='function')throw new TypeError('소리 멈춤 등록이 올바르지 않아요: '+name);
if(hooks.some(h=>h.name===name))throw new Error('소리 멈춤 등록 중복: '+name);
hooks.push({name,run});
}
return Object.freeze({add,list:()=>hooks.map(h=>h.name).reverse()});
})();
