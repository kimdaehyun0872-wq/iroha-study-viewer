// 읽는 법 켜기·끄기 뒤처리 모음 (2026-12-11 정리)
// 예전에는 읽는 법 복구(common-reading)와 읽는 법 일관성(reading-consistency) 두 기능이
// 각자 app.toggleFurigana를 한 겹씩 덧씌워서, 켜기·끄기가 끝난 뒤 자기 화면 정리를 했어요.
// 이제 이 파일이 한 겹만 씌우고, 각 기능은 IROHA_FURIGANA_TOGGLE.after(이름, 함수)로 뒤처리를 등록해요.
// 실행 순서는 예전과 같아요: 원래 켜기·끄기(학습 종류별 기억 포함)를 먼저 하고,
// 그 결과를 그대로 돌려주기 전에 먼저 등록한 뒤처리부터 차례로 불러요.
// 켜기·끄기 중에 오류가 나면 예전처럼 뒤처리는 부르지 않아요.
// 이 파일은 앱 화면 틀에서 학습 종류별 읽는 법(iroha-furigana-modes) 스크립트 바로 뒤에 불러야 해요.
window.IROHA_FURIGANA_TOGGLE=(()=>{
'use strict';
const app=window.app,hooks=[];
IROHA_COMMANDS.extend(app,'toggleFurigana','furigana-toggle-hooks',previous=>function(){
const result=previous.apply(this,arguments);
for(const hook of hooks)hook.run();
return result;
});
function after(name,run){
if(typeof name!=='string'||!name||typeof run!=='function')throw new TypeError('읽는 법 뒤처리 등록이 올바르지 않아요: '+name);
if(hooks.some(h=>h.name===name))throw new Error('읽는 법 뒤처리 등록 중복: '+name);
hooks.push({name,run});
}
return Object.freeze({after,list:()=>hooks.map(h=>h.name)});
})();
