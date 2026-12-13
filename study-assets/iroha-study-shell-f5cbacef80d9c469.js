
(()=>{
'use strict';
const app=window.app;
const store=window.IROHA_STORAGE;
const $=id=>document.getElementById(id);
const settingsKey='jp_ui_sections_v1';
const screenIds=['screen-study','screen-listening','screen-exam','screen-evening'];
const dynamicHeaderIds=new Set(['screen-study','screen-listening','screen-exam']);
const sessionLabels={
dailyword:'단어 복습',dailynew:'신규 단어',extra50:'추가 복습',
masteredcheck:'장기 단어 점검',examnew:'신규 단어'
};
let scheduled=false;
const text=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value;};
const flag=(node,name,enabled)=>{if(node&&node.classList.contains(name)!==enabled)node.classList.toggle(name,enabled);};
const attr=(node,name,value)=>{if(node&&node.getAttribute(name)!==value)node.setAttribute(name,value);};
function validateSettings(value){
if(!value||value.version!==1||!value.open||typeof value.open!=='object'
||Array.isArray(value.open)||Object.values(value.open).some(v=>typeof v!=='boolean'))
throw Error('접기 설정을 읽지 못했어요.');
return value;
}
function readSettings(){
const raw=store.getItem(settingsKey);
return raw?validateSettings(JSON.parse(raw)):{version:1,open:{}};
}
function installSection(details,id){
if(!details||details.dataset.uiSection)return;
details.dataset.uiSection=id;
try{
const prefs=readSettings();if(Object.hasOwn(prefs.open,id))details.open=prefs.open[id];
}catch(err){app.showToast(err.message);}
const summary=details.querySelector(':scope > summary');if(!summary)return;
const state=document.createElement('span');state.className='ui-section-state';summary.append(state);
let last=details.open;
const paint=()=>{text(state,details.open?'접기':'펼치기');attr(summary,'aria-expanded',String(details.open));};
paint();
details.addEventListener('toggle',()=>{
paint();if(last===details.open)return;
try{const prefs=readSettings();prefs.open[id]=details.open;store.setItem(settingsKey,JSON.stringify(validateSettings(prefs)));last=details.open;}
catch(err){app.showToast(err.message);}
});
}
function settingsSections(){
// Settings are already separated by tabs. Do not wrap entire panels or controls
// in an additional accordion; preserve independent chapter/material disclosures.
['studyScopeDetails'].forEach(id=>installSection($(id),id));
}
function activeLearning(screen){
if(!screen)return false;
switch(screen.id){
case'screen-study':case'screen-listening':return!document.querySelector('#complete-overlay.show,#complete-overlay.active');
case'screen-exam':return!!screen.querySelector('.exam-question-card,.exam-question,.exam-reading-rules,.reading-rules,.exam-vocab-word');
case'screen-evening':return screen.dataset.studyView==='question';
case'screen-library':return true;
default:return false;
}
}
function markWordRoles(){
for(const id of['qMainText','qSubMean','qSubHira']){
const node=$(id);if(!node)continue;
const value=node.textContent||'',korean=app.state.queue?.[app.state.idx]?.type==='word'&&/[가-힣]/u.test(value),jp=!korean&&/[ぁ-ゖァ-ヺ\u3400-\u9fff々]/u.test(value),kanji=/[\u3400-\u9fff々]/u.test(value);
let role;
if(id==='qSubHira'&&!kanji)role='reading';
else if(jp)role=app.state.queue?.[app.state.idx]?.type==='word'||[...value].length<=12&&!/[。！？]/.test(value)?'japanese-word':'japanese-sentence';
else role=id==='qMainText'?'meaning-question':'meaning-answer';
attr(node,'data-design-role',role);attr(node,'lang',jp||role==='reading'?'ja':'ko');
}
}
function makeBackIcon(back){
if(!back)return;
if(!back.hasAttribute('aria-label'))back.setAttribute('aria-label','뒤로');
flag(back,'iroha-shell-back',true);
if(back.querySelector('svg.design-back-icon'))return;
back.innerHTML=IROHA_STUDY_MARKUP.backIcon;
}
function updateHeader(page){
if(!dynamicHeaderIds.has(page.id))return;
const head=page.querySelector('header');if(!head)return;
let original,raw='',title='',phase='',counter='';
if(page.id==='screen-study'){
original=$('studyProgress');raw=original?.textContent||'';
title=sessionLabels[app.state.sessionKind]||'학습';
phase=($('qTypeLabel')?.textContent||'').replace(/\s*·\s*속으로 답하기/,'').replace(/\s+/g,' ').trim();
if(title==='장기 단어 점검')phase=phase.replace(/^장기 단어 점검\s*·\s*/u,'');
}else if(page.id==='screen-listening'){
original=$('listenProgress');raw=original?.textContent||'';title='청해';phase=raw.split('·').slice(1).join('·').trim();
}else if(page.id==='screen-exam'){
original=head.querySelector('.exam-head-copy');raw=$('examHeadTitle')?.textContent||'';
title=page.classList.contains('exam-reading')?'독해':'실전 교재';
phase=raw==='실전 교재'?'':raw;
counter=$('examView')?.querySelector('.exam-section-title>span')?.textContent||'';
for(const h of page.querySelectorAll('.exam-section-title h2'))
flag(h,'design-duplicate-heading',[raw.trim(),raw.split('·')[0].trim()].includes(h.textContent.trim()));
}
if(!original)return;
flag(head,'iroha-shell-header',true);
flag(original,'design-header-original',true);
let visual=head.querySelector(':scope > .design-header-progress');
if(!visual){
visual=document.createElement('div');visual.className='design-header-progress';
visual.setAttribute('role','group');
visual.innerHTML='<b class="design-header-title"></b><span class="design-header-count"></span><small class="design-header-phase"></small>';
original.after(visual);
}
const match=(counter||raw).match(/(\d+)\s*\/\s*(\d+)/);
const count=visual.querySelector('.design-header-count'),caption=visual.querySelector('.design-header-phase');
text(visual.querySelector('.design-header-title'),title);
text(count,match?match[1]+' / '+match[2]:'');text(caption,phase===title?'':phase);
if(count&&count.hidden===!!match)count.hidden=!match;if(caption&&caption.hidden===!!caption.textContent)caption.hidden=!caption.textContent;
attr(head,'aria-label',title+' · '+raw+(phase&&phase!==title?' · '+phase:''));
for(const item of page.querySelectorAll('.exam-section-title>span'))
if(/^\s*\d+\s*\/\s*\d+\s*$/.test(item.textContent))flag(item,'design-counter-original',true);
const back=head.querySelector('.btn-back');makeBackIcon(back);
for(const child of head.children)
if(child!==back&&child!==original&&child!==visual)flag(child,'design-header-tools',true);
}
function updateGradeLabels(page){
for(const button of page.querySelectorAll('.btn-eval')){
for(const extra of button.querySelectorAll('span,small'))extra.remove();
const label=button.querySelector('b');if(label)attr(button,'aria-label',label.textContent.trim());
if(label?.textContent==='보고 나니 알겠음')text(label,'보고 알겠음');
}
const source=window.IROHA_HAND_DOCK?.current();
if(source&&page.contains(source)&&source.dataset.handDockKind==='next')
attr(source,'data-design-action',/(?:home|goBack|goHome)\(/.test(source.getAttribute('onclick')||'')?'secondary':'primary');
}
const cleanTitle=value=>String(value).replace(/^\d+\s+(?=\S)/u,'');
const textbookTitles=new Map(app.exam.textbookCatalog()
.filter(book=>book.key==='listening').flatMap(book=>book.parts.flatMap(part=>part.units))
.filter(unit=>/^\d+\s/.test(unit.title)).map(unit=>[unit.title,cleanTitle(unit.title)]));
// 청해 단원 제목 앞의 번호를 떼요. 교재 목록 손질 단계 모음(IROHA_TEXTBOOK_STEPS)에 등록해요.
IROHA_TEXTBOOK_STEPS.add('study-shell:listening-titles',books=>books.map(book=>book.key!=='listening'?book:{...book,
parts:book.parts.map(part=>({...part,units:part.units.map(unit=>({...unit,title:cleanTitle(unit.title)}))}))}));
function fixTextbookLabels(){
for(const node of document.querySelectorAll('#examView h2,#examHeadTitle,#examView .exam-action span,#textbookPicker b,#textbookPicker strong,#textbookPicker .textbook-unit-title')){
if(node.children.length)continue;
const before=node.textContent;let after=before;
for(const[a,b]of textbookTitles)after=after.replace(a,b);
if(before!==after)node.textContent=after;
}
}
function refresh(){
scheduled=false;settingsSections();
const active=document.querySelector('.screen.active');
for(const id of screenIds){
const page=$(id);if(!page)continue;
flag(page,'ui-study-page',true);flag(page,'ui-learning-active',activeLearning(page));
const header=page.querySelector('header');
if(header){flag(header,'iroha-shell-header',true);makeBackIcon(header.querySelector('.btn-back'));}
if(page===active){updateHeader(page);updateGradeLabels(page);}
}
if(active?.id==='screen-study'){
markWordRoles();
flag($('qTypeLabel'),'design-stage-repeated',true);
const meta=active.querySelector('.rb-study-meta'),speaker=$('btnSpeaker');
flag(meta,'design-meta-empty',!speaker||getComputedStyle(speaker).display==='none');
}
for(const back of document.querySelectorAll('#screen-library .lib-sticky .btn-back,#screen-settings > .header .btn-back'))makeBackIcon(back);
for(const button of document.querySelectorAll('.furi-toggle')){
const page=button.closest('.screen');if(!page&&!button.closest('.top-app-bar'))continue;// 화면 밖 패널(품사접속, 오늘의 약점 등)의 버튼은 그 패널이 직접 관리
const visible=page===active&&activeLearning(page);
if(button.hidden===visible)button.hidden=!visible;
}
if(active?.id==='screen-exam'||document.querySelector('#textbookPicker:not([hidden])'))fixTextbookLabels();
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(refresh);}}
IROHA_APP_WATCH.add('study-shell',records=>{if(IROHA_APP_WATCH.affectsActive(records.filter(r=>r.type!=='attributes'||r.attributeName!=='disabled'),'#textbookPicker,#complete-overlay'))schedule();});
new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-text-size']});
const sync=app.syncFuriganaUI;
(IROHA_COMMANDS.register(app,"syncFuriganaUI","feature:093-iroha-study-shell.js:416",function(){
const result=(sync.apply(this,arguments));schedule();return result;},undefined,{name:"",length:0}));
IROHA_RESUME.add('study-shell',()=>{
for(const details of document.querySelectorAll('[data-ui-section]')){
try{const prefs=readSettings();if(Object.hasOwn(prefs.open,details.dataset.uiSection))details.open=prefs.open[details.dataset.uiSection];}catch{}
}
schedule();
});
IROHA_BACKUP_JSON_KEYS.add(settingsKey);
IROHA_BACKUP_VALIDATION.add('ui-sections',snapshot=>{if(snapshot[settingsKey])validateSettings(JSON.parse(snapshot[settingsKey]));return snapshot;});
const api=Object.freeze({refresh:schedule,schedule,settingsKey,read:readSettings,validate:validateSettings});
window.IROHA_STUDY_SHELL=api;
refresh();
})();