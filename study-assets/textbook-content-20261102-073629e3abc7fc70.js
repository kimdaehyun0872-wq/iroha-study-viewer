(()=>{'use strict';const app=window.app,exam=app.exam,speak=exam.speakQuestion;(IROHA_COMMANDS.register(exam,"speakQuestion","feature:091-textbook-content-20261102.js:409",function(){
const release=window.IROHA_SPEECH_CONTROLS?.hold();try{return Promise.resolve((speak.apply(this,arguments))).finally(()=>release?.())}catch(error){release?.();throw error}},undefined,{name:"",length:0}));})();
(()=>{
'use strict';
const app=window.app,exam=app.exam,unit='reading-na-adj';
let rulesRetry=0;
IROHA_READING_RULES.add(unit,function(){
const view=document.getElementById('examView');
const screen=document.getElementById('screen-exam');
if(!screen.classList.contains('active'))return;
const loading=document.createElement('p');
loading.setAttribute('role','status');
loading.textContent='규칙을 불러오는 중';
view.replaceChildren(loading);
const current=()=>loading.isConnected&&this.view==='reading-rules'&&screen.classList.contains('active')&&IROHA_STORAGE.getItem('jp_exam_active_unit_v1')===unit;
return import(new URL('./study-textbook-rules.js?v=20261202-light20',document.baseURI).href+(rulesRetry?'&retry='+rulesRetry:''))
 .then(module=>{if(current())module.renderTextbookRules(app,this,furigana,escapeHTML);})
 .catch(()=>{
  if(!current())return;
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='다시 불러오기';
  retry.onclick=()=>{rulesRetry++;this.renderReadingRules();};
  loading.replaceChildren('규칙을 불러오지 못했어요. ',retry);
 });
});
IROHA_COMMANDS.extend(exam,'renderHub','content-20261102:na-hub',previous=>function(){
const result=(previous.apply(this,arguments));if(IROHA_STORAGE.getItem('jp_exam_active_unit_v1')===unit){const text=document.querySelector('#examView button[onclick*=\"openReadingRules\"] span');if(text)text.textContent='명사 수식 · 부정형 · 同じ 예외';}return result;},{name:"",length:0});
const photoUnit='photo-practice025';
const choiceMarkup=choice=>{
const display=(choice.displayParts||[]).map(part=>part.reading?furigana(part.text,part.reading):escapeHTML(part.text)).join('');
const full=String(choice.full||''),reading=String(choice.reading||'');
if(display.includes('<ruby>')||!full||!reading)return display||escapeHTML(full);
const fallback=furigana(full,reading);
return fallback.includes('<ruby>')?fallback:display||fallback;
};
function enhancePhotos(){
if(IROHA_STORAGE.getItem('jp_exam_active_unit_v1')!==photoUnit||!['lesson','review'].includes(exam.view))return;
const reviewing=exam.view==='review',state=reviewing?exam.review?.current:exam.lessonOptions,id=reviewing?exam.review?.rows?.[exam.review.idx]?.id:state?.qid,q=exam.question(Number(id));
if(!q||q.id<10||q.id>20)return;
const view=document.getElementById('examView'),card=view.querySelector('.exam-question-card');if(!card)return;
if(!card.querySelector('.iroha-source-photo')){const figure=document.createElement('figure'),image=document.createElement('img');figure.className='iroha-source-photo';image.src=q.photoSrc;image.alt=q.id+'번 문제 사진';image.decoding='async';figure.append(image);const anchor=card.querySelector('.exam-q-meta')||card.firstChild;card.insertBefore(figure,anchor);}
const options=state?.options||[];
view.querySelectorAll('.exam-choice-ja').forEach((node,index)=>{const option=options[index],full=option?.full||option?.answers?.[0]?.[0],choice=q.choices.find(c=>c.full===full);if(!choice?.displayParts)return;const markup=choiceMarkup(choice);if(node.innerHTML!==markup)node.innerHTML=markup;});
const answer=view.querySelector('.exam-feedback .reading-answer,.exam-feedback .jp');if(answer){const markup='ABCD'[q.correct]+'. '+choiceMarkup(q.choices[q.correct]);if(answer.innerHTML!==markup)answer.innerHTML=markup;}
}
for(const method of['renderLesson','renderReview','chooseLesson','chooseReview'])IROHA_COMMANDS.extend(exam,method,'content-20261102:photo-'+method,previous=>function(){
const result=(previous.apply(this,arguments));enhancePhotos();return result;},{name:"",length:0});
let photoQueued=false;const photoObserver=new MutationObserver(()=>{if(photoQueued)return;photoQueued=true;requestAnimationFrame(()=>{photoQueued=false;enhancePhotos();});});
photoObserver.observe(document.getElementById('examView'),{childList:true,subtree:true});
window.IROHA_CONTENT_20261102=Object.freeze({listeningUnit:'photo-practice025',sourceNumbers:[10,11,12,13,14,15,16,17,18,19,20],addedListeningQuestions:11,listeningTotal:20,readingUnit:unit,readingPages:[227,228],readingDrills:4,readingQuestions:6,audioMode:'existing-browser-tts',embeddedAudio:false,newWords:52,preservedListeningQuestions:9});
})();