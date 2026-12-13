
window.IROHA_PHOTO024=(()=>{
'use strict';
const app=window.app,exam=app.exam,unit='photo-practice024';
let queued=false;
const active=()=>IROHA_STORAGE.getItem('jp_exam_active_unit_v1')===unit;
const photos=JSON.parse(document.getElementById('photo024-media').textContent).photos;
const imageUrl=index=>photos[index]||'';
function photo(q){
const figure=document.createElement('figure'),frame=document.createElement('div'),image=document.createElement('img');
figure.className='iroha-source-photo p024-photo';figure.dataset.question=q.id;
frame.className='p024-photo-frame';frame.style.aspectRatio=String(q.photoClip.ratio);frame.style.maxWidth=Math.round(320*q.photoClip.ratio)+'px';
image.alt=q.id+'번 '+q.scene+' 사진';image.decoding='async';image.loading='lazy';image.src=imageUrl(q.id-1);
frame.append(image);figure.append(frame);return figure;
}
function enhanceExam(){
const screen=document.getElementById('screen-exam');screen.dataset.photo024=String(active());
if(!active())return;
const view=document.getElementById('examView'),id=exam.view==='review'?exam.review?.rows?.[exam.review.idx]?.id:exam.lessonOptions?.qid,q=exam.question(Number(id));
if(q){const old=view.querySelector('.iroha-photo3-scene');if(old)old.replaceWith(photo(q));}
}
for(const method of['renderLesson','renderReview','renderVocab','renderVocabRowsOnly']){const original=exam[method];(IROHA_COMMANDS.register(exam,method,"feature:069-photo024-runtime.js:362",function(){
const result=(original.apply(this,arguments));enhanceExam();return result},undefined,{name:"",length:0}))}
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhanceExam()})}
const observer=new MutationObserver(schedule);observer.observe(document.getElementById('examView'),{childList:true});
IROHA_RESUME.add('photo024',schedule);
function readingAlias(word){return app.getItemKey(word,'srs')==='sid:st-exam-station-vocab-003:meaning'?{...word,q:'切符'}:word}
schedule();
return Object.freeze({unit,readingAlias,refresh:schedule});
})();