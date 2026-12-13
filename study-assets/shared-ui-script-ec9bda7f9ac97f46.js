
(()=>{'use strict';
const app=window.app,exam=app.exam,meanings=new WeakMap,filters={all:'전체',new:'처음',learning:'학습',settling:'정착',mastered:'장기'};
let sequence=0,queued=false;const searchFrames=new WeakMap,listeningSpeed=window.IROHA_LISTEN_SPEED,speeds=listeningSpeed.rates;
const svg=(path,cls='ui-mask-icon')=>{const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');icon.setAttribute('class',cls);const shape=document.createElementNS(icon.namespaceURI,'path');shape.setAttribute('d',path);icon.append(shape);return icon};
const eye=open=>svg(open?'m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.6 10.6 0 0 1 12 5c5.5 0 9 7 9 7a16 16 0 0 1-3.1 3.8M6.1 6.1A16.5 16.5 0 0 0 3 12s3.5 7 9 7a10.4 10.4 0 0 0 5-1.4':'M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Zm12 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0');
const speaker=()=>svg('M11 5 6 9H3v6h3l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14');
const promptTemplates=new Map;
function prompt(label,open){const key=String(open)+'|'+label;let node=promptTemplates.get(key);if(!node){node=document.createElement('span');node.className='ui-mask-prompt';node.append(eye(open),document.createTextNode(label));promptTemplates.set(key,node)}return node.cloneNode(true)}
function meaningLabel(button,open){
 const noun=button.dataset.answerKind==='translation'?'해석':'뜻';
 return noun+(open?' 가리기':' 보기');
}
function paintMeaning(button,open){const model=meanings.get(button);if(!model)return;button.classList.toggle('reveal',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',meaningLabel(button,open));model.answer.hidden=!open;model.prompt.replaceWith(model.prompt=prompt(meaningLabel(button,open),open));if(open)button.setAttribute('aria-describedby',model.answer.id);else button.removeAttribute('aria-describedby')}
function fillMeaningAnswer(button,answer,text){
 const structured=text==null?[...button.querySelectorAll('.lib-word-gloss')]:[];
 if(!structured.length){answer.textContent=text??button.textContent;return;}
 for(const source of structured){
  const copy=source.cloneNode(true),name=copy.querySelector('.lib-word-gloss-label');
  if(name)name.after(document.createTextNode(' — '));
  answer.append(copy);
 }
}
function meaning(button,text){if(meanings.has(button))return;const open=button.classList.contains('reveal'),answer=document.createElement('span'),label=prompt(meaningLabel(button,open),open);answer.className='ui-mask-answer';answer.lang='ko';answer.id='ui-meaning-'+(++sequence);fillMeaningAnswer(button,answer,text);answer.hidden=!open;button.type='button';button.classList.add('ui-meaning-mask');button.setAttribute('aria-controls',answer.id);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',meaningLabel(button,open));if(open)button.setAttribute('aria-describedby',answer.id);else button.removeAttribute('aria-describedby');button.replaceChildren(label,answer);meanings.set(button,{answer,prompt:label})}
function toggleMeaning(button){if(!button)return;meaning(button);paintMeaning(button,button.getAttribute('aria-expanded')!=='true')}
(app["toggleLibraryMeaning"]=toggleMeaning);(exam["toggleMeaning"]=toggleMeaning);
function cloze(button){const open=button.classList.contains('revealed');if(!button.classList.contains('ui-cloze-mask'))button.classList.add('ui-cloze-mask');button.setAttribute('aria-label',open?'정답 가리기':'정답 보기');button.setAttribute('aria-expanded',String(open));if(!open&&!button.querySelector('.ui-mask-prompt'))button.replaceChildren(prompt('정답 보기',false))}
const inline=exam.toggleInlineExample;(IROHA_COMMANDS.register(exam,"toggleInlineExample","feature:031-shared-ui-script.js:309",function(button){
const result=(inline.apply(this,arguments));cloze(button);return result},undefined,{name:"",length:1}));
function disclosure(details){const summary=details.querySelector(':scope>summary');if(!summary)return;if(!details.classList.contains('ui-disclosure'))details.classList.add('ui-disclosure');summary.setAttribute('aria-expanded',String(details.open));if(details.classList.contains('gr-note-card')){const label=summary.querySelector('.gr-open-label'),text=details.open?'접기 ⌃':'열기 ⌄';if(label&&label.textContent!==text)label.textContent=text}else{const text=details.open?'뜻 가리기':'뜻 보기';if(summary.textContent!==text)summary.replaceChildren(prompt(text,details.open))}}
function search(input,event){if(input.id==='libVocabSearch')return app.queueLibraryVocabSearch(input.value,event);exam.vocabQuery=input.value;cancelAnimationFrame(searchFrames.get(input));if(event?.isComposing)return;searchFrames.set(input,requestAnimationFrame(()=>{if(input.isConnected&&document.getElementById('screen-exam').classList.contains('active'))exam.renderVocabRowsOnly()}))}
function setPlaybackRate(value){
 const rate=Number(value);if(!speeds.includes(rate))return false;
 app.stopAllAudio();
 try{IROHA_STORAGE.setItem(listeningSpeed.key,String(rate));}
 catch{app.showToast('재생 속도를 저장하지 못했어요. 저장 상태를 확인해 주세요.',2500);return false;}
 if(app.listening.state)app.listening.state.rate=rate;
 for(const select of document.querySelectorAll('select[data-listening-speed]'))select.value=String(rate);
 return true;
}
(app.listening["setListeningRate"]=setPlaybackRate);
const listenLoad=app.listening.loadListening;(IROHA_COMMANDS.register(app.listening,"loadListening","feature:031-shared-ui-script.js:311",function(){
 if(this.state&&!this.state.mock)this.state.rate=listeningSpeed.read();
 return(listenLoad.apply(this,arguments));
},undefined,{name:"",length:0}));
function populateSpeedSelect(select){
 select.dataset.listeningSpeed='';
 for(const rate of speeds){
  const option=document.createElement('option');
  option.value=String(rate);option.textContent=rate.toFixed(1)+'배';
  select.append(option);
 }
 select.onchange=()=>{setPlaybackRate(select.value);select.value=String(listeningSpeed.read());};
 select.value=String(listeningSpeed.read());
}
function createSpeedControl(){
 const label=document.createElement('label'),text=document.createElement('span'),select=document.createElement('select');
 label.className='ui-speed';text.textContent='재생 속도';
 populateSpeedSelect(select);
 label.append(text,select);
 return label;
}
function speedControl(parent){
 if(!parent)return;
 let select=parent.querySelector('.ui-speed select');
 if(!select){
  const label=createSpeedControl();
  parent.replaceChildren(label);
  select=label.querySelector('select');
 }
 const value=String(listeningSpeed.read());if(select.value!==value)select.value=value;
}
function action(button,variant='primary'){if(!button)return;if(!button.classList.contains('ui-action'))button.classList.add('ui-action');button.classList.toggle('ui-action-primary',variant==='primary');button.classList.toggle('ui-action-secondary',variant==='secondary')}
function completion(){const back=document.getElementById('completeBackBtn');if(back?.textContent.trim())back.setAttribute('aria-label',back.textContent.trim());const overlay=document.getElementById('complete-overlay');if(!overlay)return;overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','completeTitle');overlay.setAttribute('aria-describedby','completeSub');const current=app.state?.sessionKind;const subtitle=document.getElementById('completeSub');if(!app.mockState&&['dailyword','dailynew','extra50','examnew'].includes(current)&&subtitle?.textContent)subtitle.textContent='';const continueButtons=[...overlay.querySelectorAll('#newWordsContinue,#detailCompleteNext:not([hidden])')];for(const button of continueButtons)action(button);action(document.getElementById('completeBackBtn'),continueButtons.length?'secondary':'primary')}
function syncAudio(button){
 if(!button?.matches?.('#btnSpeaker,.word-review-audio,.listen-play,.exam-mini-play,.exam-audio,.exam-example-audio,.evening-audio,.iroha-photo3-all-audio,.iroha-photo3-play,.exam-replay,.iroha-reading-sentence-audio'))return;
 if(!button.classList.contains('ui-audio-button'))button.classList.add('ui-audio-button');
 const playing=button.getAttribute('aria-pressed')==='true';
 const state=playing?'playing':'idle';
 const label=button.dataset.speechRetry?'다시 듣기':button.dataset.listeningLabel||'';
 if(button.querySelector('svg')&&button.dataset.uiAudioState===state&&button.dataset.uiAudioLabel===label)return;
 // 듣기 버튼 통일 (2026-12-09): 스피커 아이콘 + 글자, 재생 중에는 네모 아이콘 + '멈춤'
 const text=playing?'멈춤':(label||'듣기');
 button.dataset.uiAudioLabel=label;
 button.replaceChildren(playing?svg('M6 6h12v12H6z'):speaker(),...(text?[document.createTextNode(text)]:[]));
 button.dataset.uiAudioState=state;
}
function syncExamCompletion(){const card=document.querySelector('#examView .exam-complete');if(!card)return;const mark=card.querySelector('.mark');if(mark&&!mark.querySelector('svg')){mark.replaceChildren(svg('m5 12 4 4L19 6'));mark.setAttribute('aria-hidden','true');}const next=card.querySelector('#detailExamNext:not([hidden])');const restart=card.querySelector('.exam-row-actions button[onclick*="start"]');const hub=card.querySelector('.exam-row-actions button[onclick*=".go("]');action(restart,'secondary');action(hub,next?'secondary':'primary');if(next)action(next,'primary');}
function syncNextDock(){window.IROHA_HAND_DOCK?.refresh();}
for(const[owner,name]of[[app,'showNextBtn'],[app,'showQuizAnswer'],[app,'nextQuestion'],[app.listening,'answerListening'],[app.listening,'loadListening'],[exam,'chooseLesson'],[exam,'chooseReview'],[exam,'nextLesson'],[exam,'nextReview']]){const previous=owner[name];if(typeof previous==='function')IROHA_COMMANDS.extend(owner,name,"module-13:dynamic:1",previous=>function(){
try{return(previous.apply(this,arguments))}finally{syncNextDock()}},{name:"",length:0})}
IROHA_QUESTION_HOOKS.add('next-dock',{always:()=>syncNextDock()});
window.addEventListener('resize',syncNextDock,{passive:true});
function studyControls(){
for(const button of document.querySelectorAll('#optContainer .btn-opt,#listenOptions .listen-opt,#examView .exam-choice'))button.classList.add('ui-choice');
for(const button of document.querySelectorAll('#btnNext,#listenNext,.kr-primary,.btn-main-action,.exam-btn.primary'))if(!button.closest('#complete-overlay')&&!button.getAttribute('onclick')?.includes('filterUnifiedWrongRecords'))action(button,button.classList.contains('kr-secondary')?'secondary':'primary');
for(const button of document.querySelectorAll('#examView button[onclick*="filterUnifiedWrongRecords"]')){button.classList.remove('ui-action','ui-action-primary','ui-action-secondary');button.classList.add('ui-filter');button.setAttribute('aria-pressed',String(button.classList.contains('primary')));button.parentElement.setAttribute('role','group');button.parentElement.setAttribute('aria-label','오답 범위')}
for(const button of document.querySelectorAll('.kr-hints>button'))action(button,'secondary');
for(const button of document.querySelectorAll('button[aria-label="닫기"],.iroha-menu-close,.home-choices-close,.lib-ch-drawer-close,[data-picker-close]'))if(!button.dataset.uiClose){button.classList.add('ui-close');button.setAttribute('aria-label','닫기');button.replaceChildren(svg('m6 6 12 12M18 6 6 18'));button.dataset.uiClose='1'}
for(const button of document.querySelectorAll('#btnSpeaker,.listen-play,.exam-mini-play,.exam-audio,.exam-example-audio,.evening-audio,.iroha-photo3-all-audio,.iroha-photo3-play,.exam-replay,.iroha-reading-sentence-audio'))syncAudio(button);
const question=app.state?.queue?.[app.state.idx];if(app.state?.mode==='srs'&&question?.type==='word'&&question._weakKind!=='reading'&&question._kanjiCauseFocus!=='reading')for(const button of document.querySelectorAll('#evalContainer .btn-eval')){const quality=Number(button.getAttribute('onclick')?.match(/evaluate\((\d+)/)?.[1]),label=button.querySelector('b'),text=quality===1?'모름':quality===4?'혼자 떠올림':null;if(label&&text&&label.textContent!==text)label.textContent=text}
const japanese=document.getElementById('listenScriptJa'),reading=document.getElementById('listenScriptH');if(japanese&&reading){const ruby=!!japanese.querySelector('ruby');let inline=ruby;if(!ruby){let value=japanese.textContent;if(japanese.querySelector('rt,rp')){const clone=japanese.cloneNode(true);clone.querySelectorAll('rt,rp').forEach(node=>node.remove());value=clone.textContent;}const normal=text=>text.normalize('NFKC').replace(/\s/g,'');inline=normal(value)===normal(reading.textContent);}const result=String(inline);if(reading.dataset.uiInlineReading!==result)reading.dataset.uiInlineReading=result;}
for(const empty of document.querySelectorAll('.exam-empty,.lib-vocab-empty td')){if(!empty.classList.contains('ui-empty'))empty.classList.add('ui-empty');if(empty.getAttribute('role')!=='status')empty.setAttribute('role','status')}
speedControl(document.querySelector('.listen-speed'));completion();
}
function prepareSpeech(node){if(!node.classList.contains('ui-speech-text')||!node.classList.contains('iroha-speech-text'))node.classList.add('ui-speech-text','iroha-speech-text');if(node.getAttribute('role')!=='button')node.setAttribute('role','button');if(node.tabIndex!==0)node.tabIndex=0;if(!node.dataset.uiSpeech){const clone=node.cloneNode(true);clone.querySelectorAll('rt,rp').forEach(el=>el.remove());node.setAttribute('aria-label','일본어 듣기 · '+clone.textContent.trim());node.dataset.uiSpeech='1'}}
function refreshLibraryContent(scope){
 for(const button of scope.querySelectorAll('.lib-mask'))meaning(button);
 for(const node of scope.querySelectorAll('.lib-resource-speech'))prepareSpeech(node);
 for(const details of scope.querySelectorAll('.gr-note-card'))disclosure(details);
}
function refresh(scope=document,runGlobal=true){
if(scope===document)refreshLibraryContent(document.getElementById('libResults'));
for(const button of scope.querySelectorAll('#screen-exam .exam-vocab-mask'))meaning(button);
for(const button of scope.querySelectorAll('#screen-exam .exam-inline-mask'))cloze(button);
for(const button of scope.querySelectorAll('#screen-exam .exam-vocab-filters button')){const key=button.getAttribute('onclick')?.match(/setVocabFilter\(['"]([^'"]+)/)?.[1];if(!filters[key])continue;button.dataset.memoryFilter=key;if(button.textContent!==filters[key])button.textContent=filters[key];button.setAttribute('aria-pressed',String(button.classList.contains('active')));button.type='button'}
for(const group of scope.querySelectorAll('.exam-vocab-filters')){group.setAttribute('role','group');group.setAttribute('aria-label','기억 상태')}
for(const input of scope.querySelectorAll('#libVocabSearch,#screen-exam .exam-vocab-search'))if(!input.dataset.uiSearch){input.type='search';input.placeholder='단어·읽기·뜻 검색';input.setAttribute('aria-label','단어·읽기·뜻 검색');input.autocomplete='off';input.spellcheck=false;input.oninput=event=>search(input,event);input.addEventListener('compositionend',()=>search(input,{isComposing:false}));input.dataset.uiSearch='1'}
for(const node of scope.querySelectorAll('#screen-exam .exam-vocab-word[onclick]'))prepareSpeech(node);
for(const button of scope.querySelectorAll('#screen-exam .exam-example-audio'))if(!button.dataset.uiSpeech){button.replaceChildren(speaker());button.dataset.uiSpeech='1';button.title=button.getAttribute('aria-label')||'일본어 듣기'}
for(const details of scope.querySelectorAll('#screen-exam .feedback-translation'))disclosure(details);
if(runGlobal){studyControls();syncExamCompletion();syncNextDock();}
}
const pendingScopes=new Set;
function schedule(scope=document){pendingScopes.add(scope);if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const scopes=pendingScopes.has(document)?[document]:[...pendingScopes].filter(node=>node.isConnected);pendingScopes.clear();for(const root of scopes)refresh(root,false);if(scopes.length){studyControls();syncExamCompletion();syncNextDock();}})}
IROHA_APP_WATCH.add('shared-ui',records=>{
const scopes=new Set();
for(const record of records){
if(record.type!=='childList')continue;
const node=record.target.nodeType===1?record.target:record.target.parentElement;
const screen=node?.closest?.('.screen');
if(screen){
if(['screen-exam','screen-study','screen-listening'].includes(screen.id))scopes.add(screen);
}else if(node?.closest?.('#complete-overlay,#textbookPicker,#irohaMenuDrawer,#libChapterDrawerOverlay,.feature-dialog')||
[...record.addedNodes].some(n=>n.nodeType===1&&n.matches?.('#complete-overlay,#textbookPicker,#irohaMenuDrawer,#libChapterDrawerOverlay,.feature-dialog'))){
scopes.add(document);
}
}
if(scopes.has(document))schedule(document);
else for(const scope of scopes)schedule(scope);
});
document.addEventListener('toggle',event=>{if(event.target.matches?.('#screen-library .gr-note-card,#screen-exam .feedback-translation'))disclosure(event.target)},true);
document.addEventListener('keydown',event=>{if(event.key!=='Tab'||document.querySelector('dialog[open]'))return;const visible=node=>node&&node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden';const overlay=document.getElementById('complete-overlay'),modal=visible(overlay)?overlay:document.querySelector('#libChapterDrawerOverlay.open section,#irohaMenuDrawer.open,#textbookPicker:not([hidden]) .textbook-picker');if(!visible(modal))return;const nodes=[...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(visible);if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&(document.activeElement===first||!modal.contains(document.activeElement))){event.preventDefault();last.focus()}else if(!event.shiftKey&&(document.activeElement===last||!modal.contains(document.activeElement))){event.preventDefault();first.focus()}});
function afterRender(owner,name){const render=owner[name];if(typeof render!=='function')return;IROHA_COMMANDS.extend(owner,name,"module-13:dynamic:2",previous=>function(){
const result=(previous.apply(this,arguments));refresh(document.getElementById('screen-exam'));return result},{name:"",length:0})}
for(const name of['renderVocab','renderVocabRowsOnly'])afterRender(exam,name);
refresh();window.IROHA_SHARED_UI=Object.freeze({version:4,refresh,refreshLibraryContent,toggleMeaning,syncAudio,setPlaybackRate,populateSpeedSelect,createSpeedControl,speeds:Object.freeze(speeds),filters:Object.freeze(filters)});
})();