/* Single viewport/scroll owner. Screen adapters describe existing markup, never
   replace the application controller, the active data or the storage adapter. */
window.IROHA_APP_LAYOUT=(()=>{
'use strict';
const app=window.app;
const specs=Object.freeze({
 'screen-zen':{mode:'tab',content:'.rb-home'},
 'screen-practice':{mode:'tab',content:'.rb-practice'},
 'screen-settings':{mode:'resource',header:':scope > .header',content:'#settingsArea'},
 'screen-library':{mode:'resource',header:'.lib-sticky > .header',fixed:'.lib-sticky',content:'.lib-scroll'},
 'screen-study':{mode:'learning',shell:':scope > .rb-study-shell',header:'.rb-study-head',content:'.study-box'},
 'screen-listening':{mode:'learning',shell:':scope > .listening-shell',header:'.rb-study-head',content:'.study-box'},
 'screen-exam':{mode:'learning',shell:':scope > .exam-shell',header:'.exam-head',content:'#examView'},
 'screen-evening':{mode:'learning',shell:':scope > :is(.rb-study-shell,.exam-shell,.transfer-shell)',header:':scope > :is(.rb-study-shell,.exam-shell,.transfer-shell) > :is(header,.transfer-header,.rb-study-head,.exam-head)',content:':scope > :is(.rb-study-shell,.exam-shell,.transfer-shell) > :is(.transfer-body,.iroha-shared-exam-view,.iroha-shared-native-listening)'}
});
const roles=['irohaLayoutShell','irohaLayoutInnerShell','irohaLayoutHeader','irohaLayoutFixed','irohaLayoutRoot','irohaLayoutScroll','irohaLayoutFooter'];
const mounted=new WeakMap();
let queued=false,activePage=null,refreshes=0;
function flag(node,role,value='true'){
 if(node&&node.dataset[role]!==value)node.dataset[role]=value;
}
function resolve(page){
 const spec=specs[page.id];if(!spec)return null;
 const shell=spec.shell?page.querySelector(spec.shell):page;
 const head=spec.header?page.querySelector(spec.header):null;
 const fixed=spec.fixed?page.querySelector(spec.fixed):head;
 let root=page.querySelector(spec.content),innerShell=null;
 if(page.id==='screen-evening'&&root?.classList.contains('iroha-shared-native-listening')){
  const card=root.querySelector('.study-box');
  if(card){innerShell=root;root=card;}
 }
 if(!shell||!root)return null;
 if(page.id==='screen-evening'&&root.classList.contains('transfer-body')){
  const progress=root.querySelector('.transfer-progress');
  if(progress&&root.parentElement===shell){root.before(progress);progress.dataset.irohaLayoutProgress='true';}
 }
 const inner=root.querySelector(':scope > .phone-scroll-body');
 const footer=root.querySelector(':scope > .phone-action-footer')||
  shell.querySelector(':scope > .phone-action-footer');
 return {spec,shell,innerShell,head,fixed,root,scroll:inner||root,footer};
}
function refresh(){
 queued=false;refreshes++;
 const page=document.querySelector('.screen.active');
 const view=page&&resolve(page);
 if(!view){
  document.documentElement.classList.remove('iroha-app-layout');activePage=null;return;
 }
 const {spec,shell,innerShell,head,fixed,root,scroll,footer}=view;
 document.documentElement.classList.add('iroha-app-layout');
 flag(page,'irohaLayout',spec.mode);
 const next={irohaLayoutShell:shell===page?null:shell,irohaLayoutInnerShell:innerShell,irohaLayoutHeader:head,irohaLayoutFixed:fixed===head?null:fixed,
  irohaLayoutRoot:root,irohaLayoutScroll:scroll,irohaLayoutFooter:footer};
 const previous=mounted.get(page)||{};
 for(const role of roles){
  if(previous[role]&&previous[role]!==next[role])delete previous[role].dataset[role];
  flag(next[role],role);
 }
 mounted.set(page,next);
 if(activePage!==page){activePage=page;scroll.scrollTop=0;scroll.scrollLeft=0;}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
IROHA_APP_WATCH.add('common-app-layout',records=>{
 const page=document.querySelector('.screen.active');
 if(records.some(r=>r.type==='attributes'&&r.attributeName==='class'&&r.target.classList?.contains('screen'))||
  page&&records.some(r=>r.type==='childList'&&page.contains(r.target)))schedule();
});
IROHA_SCREEN_HOOKS.add('common-layout',{after(){activePage=null;refresh();}});
IROHA_RESUME.add('common-app-layout',schedule);
refresh();
return Object.freeze({version:1,specs,resolve,refresh,schedule,stats:()=>({refreshes,active:activePage?.id||null})});
})();
(()=>{
'use strict';
const app=window.app;
const gradedChoices='.correct,.wrong';
const examQuestion='.exam-q-meta,.exam-jp,.reading-label-guide,.exam-options,.iroha-source-photo,.iroha-photo3-scene,.iroha-show-listen-options';
const seen=new WeakSet();
const originalPrompts=new WeakMap();

function fold(parent,anchor,nodes,label='문제 다시 보기'){
 if(!nodes.length)return null;
 let panel=parent.querySelector(':scope > .iroha-question-review');
 if(!panel){
  panel=document.createElement('details');
  panel.className='iroha-question-review';
  const summary=document.createElement('summary');
  summary.textContent=label;
  panel.append(summary);
  anchor.after(panel);
 }
 for(const node of nodes)panel.append(node);
 return panel;
}
function showFromTop(result){
 if(seen.has(result))return;
 seen.add(result);
 const scroll=result.closest('.phone-scroll-body,[data-iroha-layout-scroll],.exam-view');
 if(scroll)scroll.scrollTop=0;
}
function plainText(node){
 const copy=node.cloneNode(true);
 for(const note of copy.querySelectorAll('rp,rt'))note.remove();
 return copy.textContent.trim();
}
function choiceResult(anchor,options,selected){
 const answer=options.querySelector('.correct');
 if(!answer)return null;
 const wrong=options.querySelector('.wrong');
 const correct=!wrong;
 const summary=document.createElement('div');
 summary.className='iroha-choice-result '+(correct?'is-correct':'is-wrong');
 summary.setAttribute('role','status');
 const heading=document.createElement('strong');
 heading.textContent=correct?'정답입니다':'오답입니다';
 const line=document.createElement('p');
 line.textContent='정답 · '+plainText(answer);
 summary.append(heading,line);
 if(wrong||selected){
  const picked=document.createElement('p');
  picked.textContent='내 답 · '+plainText(wrong||selected);
  summary.append(picked);
 }
 anchor.before(summary);
 return summary;
}
function examResult(card){
 const feedback=card.querySelector('.exam-feedback');
 if(!feedback)return;
 const panel=card.querySelector(':scope > .iroha-question-review');
 const result=card.querySelector(':scope > .iroha-reading-result')||null;
 const content=feedback.closest('#examLessonFeedback,#examReviewFeedback')||feedback;
 const original=[...card.children].filter(node=>node.matches(examQuestion));
 const detail=card.classList.contains('reading-question')&&feedback.querySelector('.iroha-reading-detail');
 if(detail){
  // A restored answer can repaint the feedback for the same question.
  panel?.querySelector('.iroha-reading-detail')?.remove();
  if(detail.hasChildNodes())original.push(detail);
  const empty=panel&&!detail.hasChildNodes();
  if(empty)detail.remove();
 }
 if(!panel||original.length){
  card.prepend(...[result,content].filter(Boolean));
  const label=card.classList.contains('reading-question')?'문제·전체 해석 보기':undefined;
  const disclosure=fold(card,card.lastElementChild,original,label);
  const stem=disclosure?.querySelector('.exam-jp[hidden]');
  if(stem){stem.hidden=false;stem.removeAttribute('aria-hidden');}
 }
 if(card.closest('#screen-evening.iroha-review-exam:not(.exam-reading)')){
  const replay=card.querySelector('.iroha-unified-audio button');
  const footer=card.closest('.exam-shell')?.querySelector(':scope > .phone-action-footer');
  if(replay&&footer){footer.prepend(replay);replay.classList.add('iroha-docked-replay');}
 }
 showFromTop(result||content);
}
function listeningResult(page){
 const stage=page.querySelector('.listen-stage');
 const script=stage?.querySelector('.listen-script'),options=stage?.querySelector('.listen-options');
 if(!script||!options)return;
 const panel=stage.querySelector(':scope > .iroha-question-review');
 if(!options.querySelector(gradedChoices)){
  if(panel){panel.before(options);options.after(script);panel.remove();stage.querySelector('.iroha-choice-result')?.remove();}
  return;
 }
 if(panel)return;
 const result=choiceResult(script,options);
 stage.prepend(...[result,script].filter(Boolean));
 fold(stage,options,[options]);
 showFromTop(result||script);
}
function studyResult(page){
 const options=page.querySelector('#optContainer'),answer=page.querySelector('#answerArea');
 if(!options||!answer)return;
 const prompt=answer.closest('.study-prompt'),panel=options.closest('.iroha-question-review');
 const graded=options.querySelector(gradedChoices);
 if(!graded||answer.style.display!=='flex'||app.isMockExamActive?.()){
  if(panel){panel.before(options);panel.remove();prompt.querySelector('.iroha-choice-result')?.remove();}
  return;
 }
 if(panel)return;
 const selected=[...options.querySelectorAll('.btn-opt')].find(button=>originalPrompts.has(button));
 const original=originalPrompts.get(selected);
 const result=choiceResult(prompt.firstElementChild,options,selected);
 fold(options.parentElement,prompt,[original,options].filter(Boolean));
 showFromTop(result||answer);
}
function transferResult(page){
 const feedback=page.querySelector('.transfer-feedback');
 const question=page.querySelector('.transfer-question');
 if(!feedback||!question||question.closest('.iroha-question-review'))return;
 const options=page.querySelector('.transfer-options');
 const audio=question.querySelector('.evening-audio-shell');
 question.before(feedback);
 if(audio)feedback.append(audio);
 fold(feedback.parentElement,feedback,[question,options].filter(Boolean));
 showFromTop(feedback);
}

document.getElementById('screen-study').addEventListener('click',event=>{
 const button=event.target.closest('#optContainer .btn-opt');
 if(!button||button.disabled)return;
 const prompt=document.getElementById('qMainText')?.cloneNode(true);
 if(prompt){
  prompt.removeAttribute('id');
  prompt.removeAttribute('aria-live');
  originalPrompts.set(button,prompt);
 }
},true);

IROHA_APP_WATCH.add('result-first',records=>{
 const page=document.querySelector('.screen.active');
 if(!page||!records.some(record=>record.target===page||page.contains(record.target)))return;
 if(page.id==='screen-study')studyResult(page);
 else if(page.id==='screen-listening'){if(!app.listening.state?.mock)listeningResult(page);}
 else if(page.id==='screen-exam'||page.id==='screen-evening'){
  const card=page.querySelector('.exam-question-card');
  if(card)examResult(card);
  else if(page.id==='screen-evening'){
   if(page.querySelector('.listen-stage'))listeningResult(page);
   else transferResult(page);
  }
 }
});
})();
