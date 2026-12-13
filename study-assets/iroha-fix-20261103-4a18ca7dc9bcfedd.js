
(()=>{
'use strict';
const app=window.app,exam=app.exam,store=window.IROHA_STORAGE;
const $=id=>document.getElementById(id);
const uiPrefsKey='jp_ui_sections_v1',tabKey='jp_settings_panel_v1';
function sectionPreferences(){
try{const v=JSON.parse(store.getItem(uiPrefsKey)||'{"version":1,"open":{}}');
if(v.version===1&&v.open&&typeof v.open==='object'&&!Array.isArray(v.open))return v;
}catch(error){console.warn('접기 설정 읽기 실패',error)}
return{version:1,open:{}};
}
let currentTab=null;
function selectPanel(panel,persist=true){
 const area=$('settingsArea');if(!area)return;
 if(panel==='reading')panel='scope';
 const valid=['scope','audio','data'];if(!valid.includes(panel))panel='scope';
 const changed=currentTab!==panel;currentTab=panel;
 for(const p of area.querySelectorAll(':scope > .set-group[data-settings-panel]')){
   const selected=p.dataset.settingsPanel===panel;
   p.hidden=!selected;p.setAttribute('aria-hidden',String(!selected));
   if(selected&&changed)p.scrollTop=0;
 }
 for(const button of area.querySelectorAll('.iroha-settings-tab')){
   const selected=button.dataset.settingsPanel===panel;
   button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;
 }
 if(persist){try{store.setItem(tabKey,panel)}catch{app.showToast('설정 탭을 저장하지 못했어요.')}}
}
function unwrapDisclosure(details){
 if(!details)return;
 const inner=details.querySelector(':scope > .ui-section-body');
 const children=inner?[...inner.children]:[...details.children].filter(el=>el.tagName!=='SUMMARY');
 for(const child of children)details.before(child);
 details.remove();
}
function createGlobalReadingSwitch(audio,reading){
 let group=$('iroha-global-reading');
 if(!group){
   group=document.createElement('div');group.id='iroha-global-reading';group.className='audio-policy-row';
   group.innerHTML='<span><b>읽는 법 표시</b></span><button type="button" class="audio-switch" role="switch" id="iroha-global-reading-switch" aria-label="읽는 법 표시"></button><span class="global-reading-mode-status" hidden>학습 종류별 설정 사용 중</span>';
   const anchor=reading.querySelector('.feature-mode-enable');
   if(anchor)reading.insertBefore(group,anchor);else reading.append(group);
   group.querySelector('button').addEventListener('click',()=>{
     try{
       if(store.status().unsaved)return app.showToast('미저장 기록을 먼저 확인해 주세요.');
       const next=store.getItem('jp_furi')==='off';
       store.setItem('jp_furi',next?'on':'off');
       app.furiOn=next;app.syncFuriganaUI();
       window.IROHA_FURIGANA_REPAIR?.refresh();
       window.IROHA_EXAM_FEEDBACK_FURIGANA?.refresh();
       window.IROHA_LEARNING_AUDIT?.refreshFurigana();
       refreshGlobalReadingSwitch();
     }catch(error){app.showToast('읽는 법 설정을 저장하지 못했어요. '+error.message,3000);}
   });
 }
 refreshGlobalReadingSwitch();
}
function refreshGlobalReadingSwitch(){
 const button=$('iroha-global-reading-switch');if(!button)return;
 let enabled=false;
 try{enabled=!!window.IROHA_FURIGANA_MODES?.read().enabled}catch{}
 const on=store.getItem('jp_furi')!=='off';
 button.textContent=on?'켜짐':'꺼짐';
 button.setAttribute('aria-checked',String(on));
 button.disabled=enabled;
 button.hidden=enabled;
 button.nextElementSibling.hidden=!enabled;
 const options=$('furiganaModeSettings')?.querySelector('.feature-mode-options');
 if(options)options.hidden=!enabled;
}
function mountQuestionSize(panel){
 let row=$('iroha-question-size-row');
 const sizes=['normal','large','xlarge'];
 if(!row){
   row=document.createElement('div');row.id='iroha-question-size-row';
   row.className='setting-row listening-question-settings';
   row.innerHTML='<label class="setting-label" for="iroha-question-size">청해 문제 글자 크기</label><select class="setting-select" id="iroha-question-size"><option value="normal">기본</option><option value="large">크게</option><option value="xlarge">아주 크게</option></select>';
   panel.prepend(row);
   const control=row.querySelector('select');
   control.addEventListener('change',()=>{
     const preferences=sectionPreferences();
     try{
       store.setItem(uiPrefsKey,JSON.stringify({...preferences,listeningQuestionSize:control.value}));
       document.documentElement.dataset.listeningQuestionSize=control.value;
     }catch{
       control.value=preferences.listeningQuestionSize||'normal';
       app.showToast('글자 크기를 저장하지 못했어요.');
     }
   });
 }
 const saved=sectionPreferences().listeningQuestionSize;
 const size=sizes.includes(saved)?saved:'normal';
 row.querySelector('select').value=size;
 document.documentElement.dataset.listeningQuestionSize=size;
}
function mountAudioSettings(audio){
 let row=$('iroha-listening-settings');
 if(!row){
   row=document.createElement('div');row.id='iroha-listening-settings';row.className='setting-row';
   row.innerHTML='<label class="setting-label" for="iroha-listening-rate"><b>청해 배속</b><small>교재 원음과 일반 청해에 함께 적용</small></label><select class="setting-select" id="iroha-listening-rate"></select>';
   window.IROHA_SHARED_UI.populateSpeedSelect(row.querySelector('select'));
   audio.prepend(row);
 }
 row.querySelector('select').value=String(window.IROHA_LISTEN_SPEED.read());
 const autoplay=$('autoTTSSetting')?.closest('.audio-policy-row');
 if(autoplay&&row.nextElementSibling!==autoplay)row.after(autoplay);
 let advanced=$('iroha-voice-advanced');
 if(!advanced){
   advanced=document.createElement('details');advanced.id='iroha-voice-advanced';
   const summary=document.createElement('summary');summary.textContent='음성 세부 설정';
   advanced.append(summary);audio.append(advanced);
   const title=audio.querySelector(':scope > .set-group-title');
   const voice=$('jaVoiceSelect')?.closest('.setting-row');
   const effects=$('feedbackSoundSetting')?.closest('.audio-policy-row');
   const preview=audio.querySelector('.voice-preview');
   for(const item of [title,voice,preview,effects])if(item)advanced.append(item);
   if(title)title.hidden=true;
 }
 window.IROHA_VOICE_AUDIO?.mountSettings(advanced);
}
function setupSettings(){
 const area=$('settingsArea'),scope=$('iroha-settings-panel-scope'),audio=$('iroha-settings-panel-audio');
 const data=$('iroha-settings-panel-data'),reading=$('furiganaModeSettings');
 if(!area||!scope||!audio||!data||!reading)return;
 // Restore original controls directly into their panels, removing nested accordions.
 unwrapDisclosure(scope.querySelector(':scope > details[data-ui-section="learning-scope"]'));
 unwrapDisclosure(scope.querySelector('details[data-ui-section="feature-menus"]'));
 const readingWrapper=reading.closest('details[data-ui-section="reading-preferences"]');
 if(readingWrapper)unwrapDisclosure(readingWrapper);
 unwrapDisclosure(audio.querySelector(':scope > details[data-ui-section="voice-preferences"]'));
 // Move the original nodes, preserving listeners, values, IDs and storage.
 let display=$('iroha-settings-panel-reading');
 if(!display){
   display=document.createElement('div');display.id='iroha-settings-panel-reading';display.className='iroha-settings-subsection';
 }
 // 2026-12-07: 화면 설정을 학습 탭 아래쪽 섹션으로 합쳐 탭을 3개로 줄인다.
 display.removeAttribute('data-settings-panel');display.removeAttribute('role');display.removeAttribute('aria-labelledby');
 display.removeAttribute('aria-hidden');display.hidden=false;
 if(reading.parentElement!==display)display.prepend(reading);
 mountQuestionSize(display);
 const context=$('irohaHomonymSettingGroup');
 if(context&&context.parentElement!==display)display.append(context);
 // Show section headings without another accordion layer.
 const scopeTitle=scope.querySelector(':scope > .set-group-title');
 if(scopeTitle){scopeTitle.hidden=false;scopeTitle.textContent='학습 범위';}
 mountAudioSettings(audio);
 window.IROHA_LISTEN_FIRST?.mountSettings(scope);
 let displayTitle=$('iroha-settings-display-title');
 if(!displayTitle){displayTitle=document.createElement('div');displayTitle.id='iroha-settings-display-title';displayTitle.className='set-group-title';displayTitle.textContent='화면';}
 display.prepend(displayTitle);
 scope.append(display);
 const heading=reading.querySelector(':scope > h3');
 if(heading){heading.hidden=false;heading.textContent='읽는 법';}
 const options=reading.querySelector('.feature-mode-options');
 const advanced=reading.querySelector('#furiganaModeEnabled');
 if(advanced){
   const label=advanced.closest('label');
   if(label){for(const n of label.childNodes){if(n.nodeType===Node.TEXT_NODE&&n.textContent.trim())n.textContent=' 학습 종류별로 따로 설정';}}
   if(!advanced.dataset.irohaSettingsBound){
     advanced.addEventListener('change',()=>requestAnimationFrame(refreshGlobalReadingSwitch));
     advanced.dataset.irohaSettingsBound='1';
   }
 }
 createGlobalReadingSwitch(display,reading);
 // Add only semantic headings to the data screen; don't replace existing controls.
 const tabs=area.querySelector('.iroha-settings-tabs');if(!tabs)return;
 const tabInfo={scope:'학습',audio:'음성',data:'기록'};
 for(const button of [...tabs.querySelectorAll('[data-settings-panel]')]){
   const panel=button.dataset.settingsPanel;
   if(!(panel in tabInfo)){button.remove();continue;}
   button.textContent=tabInfo[panel];button.onclick=()=>selectPanel(panel);
   button.id='iroha-settings-tab-'+panel;button.setAttribute('aria-controls',({scope:scope.id,audio:audio.id,data:data.id})[panel]);
 }
 for(const key of Object.keys(tabInfo)){const button=tabs.querySelector('[data-settings-panel="'+key+'"]');if(button)tabs.append(button);}
 for(const panel of [scope,audio,data]){panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','iroha-settings-tab-'+panel.dataset.settingsPanel);}
 let desired=currentTab;
 if(!desired){try{desired=store.getItem(tabKey)||'scope'}catch{desired='scope'}}
 selectPanel(desired,false);
 refreshGlobalReadingSwitch();
}
{const css=document.createElement('style');css.textContent='html body.iroha-modern .iroha-settings-tabs{grid-template-columns:repeat(3,minmax(0,1fr))!important}#screen-settings #iroha-settings-panel-reading.iroha-settings-subsection{margin:20px 0 0;padding:16px 0 0;border-top:1px solid var(--app-line,#e4e7eb)}#screen-settings #iroha-settings-panel-reading>#iroha-settings-display-title{margin-bottom:8px}';document.head.append(css);}
const oldOpenSettings=app.openSettings;
if(typeof oldOpenSettings==='function')(IROHA_COMMANDS.register(app,"openSettings","feature:099-iroha-fix-20261103.js:420",function(...args){
const result=(oldOpenSettings.apply(this,args));
requestAnimationFrame(()=>requestAnimationFrame(setupSettings));
return result;
},undefined,{name:"",length:0}));
(app["selectSettingsPanel"]=selectPanel);
setupSettings();
IROHA_QUESTION_HOOKS.add('clear-obsolete-choices',{after(){
const options=$('optContainer');
if(options&&options.style.display==='none'){
options.replaceChildren();options.hidden=true;options.style.setProperty('display','none','important');
}else if(options){options.hidden=false}
}});
const optionalRenders=['renderUnifiedOptions','renderGrammarOptions','renderParticleOptions',
'renderConjOptions','renderExamVocabOptions','renderAdvancedOptions'];
for(const name of optionalRenders)if(typeof app[name]==='function'){
IROHA_COMMANDS.extend(app,name,'fix-20261103:visible-'+name,previous=>function(...args){
const options=$('optContainer');if(options)options.hidden=false;
return(previous.apply(this,args));
},{name:"",length:0});
}
const norm=value=>String(value??'').replace(/<[^>]*>/g,'').replace(/[\s。、！？!?.,，·「」『』"'()（）]/g,'').trim();
const readableText=node=>{const copy=node.cloneNode(true);copy.querySelectorAll('rt,rp').forEach(x=>x.remove());return norm(copy.textContent)};
function auditChoices(){
const screen=$('screen-study'),choices=$('optContainer'),stem=$('qMainText');
if(!screen?.classList.contains('active')||!choices||!stem||choices.hidden)return;
const buttons=[...choices.querySelectorAll(':scope > button.btn-opt')]
.filter(button=>!button.hidden);
if(buttons.length<2||buttons.every(button=>button.disabled))return;
const current=readableText(stem),optionTexts=buttons.map(readableText);
if(!current||!optionTexts.includes(current))return;
const q=app.state?.queue?.[app.state.idx];if(!q)return;
const alternatives=[q.m,q.desc,q.raw?.m,q.h,q.raw?.h]
.map(v=>String(v||'').trim()).filter(v=>v&&norm(v)!==current
&&!optionTexts.includes(norm(v))&&norm(v).length>1);
if(alternatives.length){stem.textContent=alternatives[0];stem.dataset.quizPromptCorrected='true';}
else{
choices.hidden=true;
stem.textContent='문제와 선택지가 같아 이 문항을 건너뛸 수 있어요.';
let nextBtn=$('btnNext');if(nextBtn){nextBtn.style.display='flex';nextBtn.textContent='다음 문제';}
console.warn('동일한 문제·보기 감지',q.type,q.q);
}
}
let scheduled=false;
IROHA_APP_WATCH.add('fix-20261103:question-integrity',records=>{
if(!$('screen-study')?.classList.contains('active'))return;
if(!records.some(r=>(r.type==='childList'||r.type==='characterData')&&$('screen-study')?.contains(r.target)))return;
if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;auditChoices()})}
});
function enforceListeningGate(){
const card=$('screen-exam')?.querySelector('#examView .exam-question-card');
if(!card)return;
const gated=card.classList.contains('iroha-listen-gated');
for(const selector of['.exam-jp','.exam-options']){
const el=card.querySelector(selector);if(!el)continue;
if(gated&&el.hidden){
if(el.style.getPropertyValue('display')!=='none'||el.style.getPropertyPriority('display')!=='important')
el.style.setProperty('display','none','important');
}else if(el.style.getPropertyValue('display')==='none'&&el.style.getPropertyPriority('display')==='important'){
el.style.removeProperty('display');
}
}
}
let listeningFrame=false;
IROHA_APP_WATCH.add('fix-20261103:listening-gate',records=>{
const screen=$('screen-exam');
if(!screen?.classList.contains('active'))return;
if(!records.some(r=>screen.contains(r.target)&&(r.type==='childList'||['class','hidden','style'].includes(r.attributeName))))return;
if(!listeningFrame){listeningFrame=true;requestAnimationFrame(()=>{listeningFrame=false;enforceListeningGate()})}
});
IROHA_COMMANDS.extend(exam,'speakQuestion','fix-20261103:auto-reveal-transcript',previous=>function(id,...args){
const view=this.view,key=this._listenGateKey,unit=store.getItem('jp_exam_active_unit_v1');
const result=(previous.call(this,id,...args));
return Promise.resolve(result).then(outcome=>{
const screen=$('screen-exam'),card=screen?.querySelector('#examView .exam-question-card');
const active=view===this.view&&key===this._listenGateKey
&&unit===store.getItem('jp_exam_active_unit_v1')
&&screen.classList.contains('active')&&card?.classList.contains('iroha-listen-gated');
if(active&&outcome?.ok!==false&&!document.hidden){
card.querySelector('.iroha-show-listen-options')?.click();enforceListeningGate();
}
return outcome;
});
},{name:"",length:1});
window.IROHA_PATCH_20261103=Object.freeze({version:1,setupSettings,selectPanel,auditChoices});
})();