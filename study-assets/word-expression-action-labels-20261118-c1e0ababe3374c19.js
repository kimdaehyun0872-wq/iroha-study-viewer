(()=>{
'use strict';
const labels={rbWordReviewBtn:'단어·표현 복습',rbNewWordsBtn:'단어·표현 학습'};
const home=document.getElementById('screen-zen');if(!home)return;
function sync(){for(const [id,label] of Object.entries(labels)){
 const b=document.getElementById(id)?.querySelector('.rb-task-copy b');
 if(b&&b.textContent!==label)b.textContent=label;
}}
let queued=false;
new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync();});}).observe(home,{subtree:true,childList:true,characterData:true});
sync();})();