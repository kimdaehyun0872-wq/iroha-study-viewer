
window.IROHA_READING_ENGINE=(()=>{'use strict';
const app=window.app;
const kanji=/[\u3400-\u9fff々]/u;
const kana=/[ぁ-ゖァ-ヺー]/u;
const nonReading=/[\u3400-\u9fff々가-힣ㄱ-ㅎㅏ-ㅣ]/u;
const trim=v=>String(v??'').trim();
const canonical=v=>String(v??'').normalize('NFKC').replace(/[\s\u3000]+/g,'');
const readingKey=v=>canonical(v).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const sources=new Map(),lexicon=new Map(),prefixes=new Map();
let supplied=0,conflicts=0,changed=0,runs=0,scheduled=false;
const add=(text,reading)=>{
const word=trim(text),sound=trim(reading);
if(!word||!sound||word===sound||word.length>800||sound.length>950||
!kanji.test(word)||!kana.test(sound)||nonReading.test(sound))return;
const key=canonical(word),soundKey=readingKey(sound);
if(!sources.has(key))sources.set(key,new Map());
const group=sources.get(key);
if(!group.has(soundKey))group.set(soundKey,{word,sound});
if(/^[\u3400-\u9fff々0-9０-９]+$/u.test(word)){
if(!lexicon.has(key))lexicon.set(key,new Set());
for(const reading of soundKey.split(/[／/]/))if(reading)lexicon.get(key).add(reading);
}
supplied++;
};
let indexed=false;
function ensureIndex(){
if(indexed)return;
sources.clear();lexicon.clear();prefixes.clear();supplied=0;conflicts=0;
const addCore=q=>{add(q?.q,q?.h);add(q?.full,q?.reading||q?.h);add(q?.raw?.ex_j,q?.raw?.ex_h);};
for(const q of window.IROHA_IDENTITY?.allCoreItems?.()||[])addCore(q);
for(const q of app?._rbCombinedWords?.()||[])addCore(q);
for(const q of app?.exam?.speechRows?.()||[])add(q.full,q.reading);
for(const unit of app?.exam?.reviewInventory?.()||[]){
for(const q of unit.questions||[]){
add(q.full,q.reading);add(q.studyFull,q.studyReading);
for(const c of q.choices||[]){
add(c.full||c.text,c.reading);
for(const p of c.displayParts||[])add(p.text,p.reading);
}
for(const a of q.answers||[])if(Array.isArray(a))add(a[0],a[1]);
if(q.segments&&q.segmentReadings)q.segments.forEach((seg,i)=>add(typeof seg==='string'?seg:seg?.text,q.segmentReadings[i]));
}
}
for(const q of [] )
for(const l of q.lines||[])for(const p of l.parts||[])add(p?.t,p?.r);
for(const[word,sound]of Object.entries(window.IROHA_EXAM_FEEDBACK_READINGS||{}))add(word,sound);
for(const[word,sound]of[['盛ん','さかん'],['静か','しずか'],['便利','べんり'],
['豊か','ゆたか'],['大事','だいじ'],['苦手','にがて'],['得意','とくい'],
['上手','じょうず'],['下手','へた'],['真面目','まじめ'],['柔らか','やわらか'],
['楽','らく'],['今は','いまは'],['今、','いま、']])add(word,sound);
window.IROHA_SAFE_RUBY_LEXICON=lexicon;
for(const[,group]of sources){
if(group.size!==1){conflicts++;continue;}
const item=[...group.values()][0];
if(item.word.length>260)continue;
const first=item.word[0];if(!prefixes.has(first))prefixes.set(first,[]);
prefixes.get(first).push(item);
}
for(const group of prefixes.values())group.sort((a,b)=>b.word.length-a.word.length||a.word.localeCompare(b.word));
indexed=true;
}
const escape=value=>escapeHTML(String(value??''));
function render(text,reading){
const surface=String(text??''),sound=String(reading??'');
if(!surface||!sound||!kanji.test(surface)||nonReading.test(sound))return escape(surface);
return furigana(surface,sound);
}
function markupFor(text,explicitReading){
ensureIndex();
const surface=String(text??'');
if(explicitReading)return render(surface,explicitReading);
const exact=sources.get(canonical(surface));
if(exact?.size===1){
const html=render(surface,[...exact.values()][0].sound);
if(html.includes('<ruby'))return html;
}
let found=false;const markup=[];
for(let i=0;i<surface.length;){
const entry=(prefixes.get(surface[i])||[]).find(candidate=>surface.startsWith(candidate.word,i));
if(!entry){markup.push(escape(surface[i++]));continue;}
const html=render(entry.word,entry.sound);
if(html.includes('<ruby')){markup.push(html);found=true;}else markup.push(escape(entry.word));
i+=entry.word.length;
}
return found?markup.join(''):null;
}
const targets=[
'#qMainText','#qSubMean','.btn-opt','.gm-jp',
'.exam-jp','.exam-choice-ja','.exam-feedback .jp',
'.exam-feedback .reading-answer','.exam-feedback .meaningful-reason',
'.exam-example-jp','.exam-vocab-word','.exam-vocab-book-ja','.reading-rules .rule-jp',
'.reading-rules .rule-example','.lib-vocab-word','.lib-sentence-ja',
'.chat-ja','#listenScriptJa','.transfer-line p',
'.word-review-prompt .q-main','.writing-prompt .jp'
].join(',');
function concealed(screen,root){
return screen.id==='screen-study'&&
(screen.classList.contains('iroha-reading-review')&&!app?.state?._answerReady||isStudyReadingTestPending(app))&&root.closest('#qMainText');
}
function refresh(){
if(window.IROHA_READING_QA_20261119?.refresh)return IROHA_READING_QA_20261119.refresh();
runs++;
if(!app?.furiOn||app.mockState)return 0;
const screen=document.querySelector('.screen.active');if(!screen)return 0;
const roots=screen.querySelectorAll(targets);if(!roots.length)return 0;
ensureIndex();
let count=0;
for(const root of roots){
if(root.closest('[data-answer-concealed],[data-invalid-spelling],[data-word-answer-written],[data-explicit-answer-reading],.iroha-reading-result-note')||concealed(screen,root)||root.parentElement?.closest(targets))continue;
const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
acceptNode(node){return node.parentElement?.closest('ruby,rt,rp,script,style,textarea,[data-answer-concealed],[data-invalid-spelling],[data-word-answer-written],[data-explicit-answer-reading],.iroha-reading-result-note')?
NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}
});
const nodes=[];while(walker.nextNode())if(kanji.test(walker.currentNode.data))nodes.push(walker.currentNode);
for(const node of nodes){
if(!node.isConnected)continue;
const html=markupFor(node.data);
if(!html?.includes('<ruby'))continue;
const template=document.createElement('template');template.innerHTML=html;
node.replaceWith(template.content);count++;
}
}
changed+=count;
return count;
}
function schedule(){
if(scheduled)return;
scheduled=true;
requestAnimationFrame(()=>{scheduled=false;try{refresh()}catch(err){console.warn('공통 읽기 표시:',err);}});
}
function syncGates(){
const on=!!app?.furiOn&&!app.mockState;
for(const id of['screen-evening']){
const screen=document.getElementById(id);if(!screen)continue;
screen.classList.toggle('transfer-show-furi',on);
for(const btn of screen.querySelectorAll('button.transfer-furi,[data-transfer-action="furigana"],[data-evening="furigana"]')){
 window.IROHA_READING.paint(btn,!!app?.furiOn,!!app?.mockState||btn.classList.contains('iroha-reading-lock'));
}
}
}
if(window.IROHA_COMMANDS){
IROHA_COMMANDS.extend(app,'syncFuriganaUI','common-reading:state',previous=>function(...args){
const result=previous.apply(this,arguments);
syncGates();
return result;},{name:"",length:0});
IROHA_FURIGANA_TOGGLE.after('common-reading',()=>{syncGates();});
IROHA_SCREEN_HOOKS.add('common-reading',{
before(screen){if(app.furiOn&&!app.mockState&&!['zen','practice','settings'].includes(screen))ensureIndex();},
after(){syncGates();schedule();}
});
}
const api=Object.freeze({version:'2.0.0',refresh,schedule,syncGates,render,markupFor,
stats:()=>Object.freeze({indexed,sourcePairs:supplied,unique:sources.size,ambiguous:conflicts,
lexical:lexicon.size,patchedNodes:changed,refreshes:runs})});
window.IROHA_FURIGANA_REPAIR=api;
syncGates();schedule();
return api;
})();