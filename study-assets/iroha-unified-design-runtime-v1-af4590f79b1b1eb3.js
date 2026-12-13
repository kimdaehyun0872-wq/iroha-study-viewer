
window.IROHA_DESIGN_SYSTEM=(()=>{'use strict';
const version='2.0.0';
const definitions=Object.freeze({
card:'.rb-study-card,.word-review-card,.transfer-hero,.transfer-lesson,.transfer-complete,.transfer-error,.exam-card,.exam-question-card,.lib-vocab-row,.rb-task,.rb-tile,.writing-card,.kr-card',
'primary-action':'.btn-main-action,.flashcard-cover-inline,.transfer-primary,.word-review-reveal,.writing-check,.writing-next,.ui-action-primary,.kr-primary,.exam-btn.primary',
'secondary-action':'.btn-speaker-study,.transfer-secondary,.ui-action-secondary,.kr-secondary,.exam-btn:not(.primary)',
progress:'.progress-bar,.transfer-progress,.rb-progress,.writing-progress,.kr-progress',
japanese:'.q-main,.gm-jp,.exam-jp,.exam-choice-ja,.exam-example-jp,.exam-vocab-word,.lib-vocab-word,.lib-sentence-ja,.chat-ja,.kr-word,.listen-script-ja,.word-review-prompt,.writing-prompt .jp'
});
const allSelectors=Object.values(definitions).join(',');
const root=document.querySelector('.app-container');
let scheduled=false,updated=0,runs=0;
function mark(node){
if(node.nodeType!==Node.ELEMENT_NODE)return 0;
let count=0;
for(const[role,selector]of Object.entries(definitions)){
if(node.matches(selector)&&node.dataset.uiComponent!==role){
node.dataset.uiComponent=role;count++;
}
}
return count;
}
function refresh(scope=root){
if(!scope)return 0;
runs++;let count=mark(scope);
for(const item of scope.querySelectorAll(allSelectors))count+=mark(item);
updated+=count;
return count;
}
const candidates=new Set();
function schedule(){
if(scheduled)return;
scheduled=true;
requestAnimationFrame(()=>{
scheduled=false;
if(candidates.has(root))refresh(document.querySelector('.screen.active')||root);
else for(const node of candidates){if(node?.isConnected)refresh(node);}
candidates.clear();
window.IROHA_READING_ENGINE?.syncGates();
window.IROHA_READING_ENGINE?.schedule();
});
}
function onChanges(records){
let rescan=false;
for(const record of records){
if(record.type==='childList'){
const parent=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
if(parent?.closest?.('ruby,rt,rp,script,style'))continue;
if(record.addedNodes.length){
rescan=true;
for(const node of record.addedNodes)if(node.nodeType===Node.ELEMENT_NODE)candidates.add(node);
}
}else if(record.type==='attributes'&&record.attributeName==='class'&&
record.target.classList?.contains('screen')){
rescan=true;
candidates.add(record.target);
}
}
if(rescan)schedule();
}
IROHA_APP_WATCH.add('common-presentation-v2',onChanges);
refresh(document.querySelector('.screen.active')||root);
window.IROHA_READING_ENGINE?.schedule();
return Object.freeze({version,roles:definitions,refresh,schedule,
stats:()=>Object.freeze({...Object.fromEntries(Object.keys(definitions).map(role=>[
role,root?.querySelectorAll('[data-ui-component="'+role+'"]').length||0])),updates:updated,refreshes:runs})});
})();
window.IROHA_PRESENTATION=Object.freeze({
version:'2.0.0',design:window.IROHA_DESIGN_SYSTEM,reading:window.IROHA_READING_ENGINE,
refresh:()=>{window.IROHA_DESIGN_SYSTEM?.schedule();window.IROHA_READING_ENGINE?.schedule();}
});
window.IROHA_QUESTION_EMPHASIS=(()=>{
'use strict';
const surfaces='.screen.active,dialog[open],[role="dialog"]';
const cues='.grammar-blank,.transfer-blank,.exam-vocab-target,u,.ui-cloze-mask,.question-correction-target';
const excluded='input,textarea,select,script,style,svg,canvas,code,pre,rt,rp,[hidden],[aria-hidden="true"],[inert],dialog:not([open])';
const rawExcluded='button,a';
const blank=/〔\s*[_＿]{2,}\s*〕|[_＿]{2,}|（[\s　]*）|\([\s　]+\)/gu;
let scheduled=false;
function hidden(node){
if(node.closest(excluded))return true;
for(let el=node;el;el=el.parentElement){
if(el.style?.display==='none'||el.style?.visibility==='hidden')return true;
}
return false;
}
function highlightQuotedTargets(root){
if(hidden(root)||root.querySelector('.question-correction-target'))return 0;
const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){const parent=node.parentElement;return!parent||parent.closest(excluded+','+rawExcluded)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
const nodes=[];let text='',node;
while(node=walker.nextNode()){nodes.push({node,start:text.length});text+=node.data;}
const matches=[...text.matchAll(/「[^「」\n]+」/gu)].filter(match=>match[0].slice(1,-1).trim());
for(const match of matches.reverse()){
const start=match.index,end=start+match[0].length;
const first=nodes.find(row=>row.start<=start&&row.start+row.node.length>start),last=nodes.find(row=>row.start<end&&row.start+row.node.length>=end);
if(!first||!last)continue;
const range=document.createRange();range.setStart(first.node,start-first.start);range.setEnd(last.node,end-last.start);
const mark=document.createElement('span');mark.className='question-correction-target';mark.dataset.questionEmphasis='cue';
mark.append(range.extractContents());range.insertNode(mark);
}
return matches.length;
}
function blankMatches(text){
return[...text.matchAll(blank)].filter(match=>!/^_+$/u.test(match[0])||
!/[A-Za-z0-9_]/u.test(text[match.index-1]||'')&&!/[A-Za-z0-9_]/u.test(text[match.index+match[0].length]||''));
}
function refresh(scope=document){
if(!scope)return 0;
let pages=[...(scope.matches?.(surfaces)?[scope]:[]),...scope.querySelectorAll(surfaces)];
if(!pages.length&&scope.closest?.(surfaces))pages=[scope];
pages=pages.filter((page,i)=>!pages.some((other,j)=>i!==j&&other.contains(page)));
let changed=0;
for(const page of pages){
if(hidden(page))continue;
for(const root of page.querySelectorAll('.transfer-question .transfer-passage p,.exam-jp,.reading-stem,#qMainText'))changed+=highlightQuotedTargets(root);
for(const mark of page.querySelectorAll('[data-question-emphasis]')){
const kind=mark.dataset.questionEmphasis;
if(kind==='cue'&&(!mark.matches(cues)||hidden(mark))){mark.removeAttribute('data-question-emphasis');changed++;}
if(kind==='blank'&&(!blankMatches(mark.textContent).some(m=>m.index===0&&m[0]===mark.textContent)||hidden(mark)||mark.closest(rawExcluded))){mark.replaceWith(...mark.childNodes);changed++;}
}
const targets=[...(page.matches?.(cues)?[page]:[]),...page.querySelectorAll(cues)];
for(const cue of targets){
if(!hidden(cue)&&cue.dataset.questionEmphasis!=='cue'){
cue.dataset.questionEmphasis='cue';changed++;
}
}
const walker=document.createTreeWalker(page,NodeFilter.SHOW_TEXT,{
acceptNode(node){const parent=node.parentElement;return!parent||parent.closest(cues+',[data-question-emphasis],'+rawExcluded)||hidden(parent)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}
});
const nodes=[];while(walker.nextNode())if(/[＿_（(〔]/u.test(walker.currentNode.data))nodes.push(walker.currentNode);
for(const node of nodes){
const matches=blankMatches(node.data);if(!matches.length)continue;
const fragment=document.createDocumentFragment();let start=0;
for(const match of matches){
fragment.append(document.createTextNode(node.data.slice(start,match.index)));
const span=document.createElement('span');span.dataset.questionEmphasis='blank';span.textContent=match[0];fragment.append(span);
start=match.index+match[0].length;changed++;
}
fragment.append(document.createTextNode(node.data.slice(start)));node.replaceWith(fragment);
}
}
return changed;
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();});}
IROHA_APP_WATCH.add('question-emphasis',records=>{
if(records.some(r=>r.type==='childList'||r.type==='characterData'||r.type==='attributes'&&['class','style','hidden','aria-hidden'].includes(r.attributeName)))schedule();
});
refresh();
return Object.freeze({refresh,schedule,selectors:Object.freeze({surfaces,cues})});
})();