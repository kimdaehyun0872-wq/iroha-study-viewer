(()=>{
"use strict";
const e="iroha_storage_revision_v1",t=new Map,n=new Map,s={};
let r=null,a=!1,i=!1,o=0,c=!1,l=!0,d=!1,u=null,h=null;
const m=()=>{c||(c=!0,queueMicrotask(()=>{c=!1,window.dispatchEvent(new Event("iroha-storage-status"));}));};
try{
r=window.IROHA_SESSION_STORAGE.getItem(e);
for(let e=0;e<window.IROHA_SESSION_STORAGE.length;e++){
const t=window.IROHA_SESSION_STORAGE.key(e);
t?.startsWith("jp_")&&(s[t]=window.IROHA_SESSION_STORAGE.getItem(t));
}
}
catch(e){
a=!0,m();
}
const p=()=>{try{
i||window.IROHA_SESSION_STORAGE.getItem(e)===r||(i=!0,m());
}
catch(e){
a=!0,m();
}return!i&&!a;},g=(n,s)=>{if(!p())
throw Object.assign(new Error("최신 기록과 저장 상태를 먼저 확인해 주세요."),{name:i?"IROHAConflictError":"IROHAStorageError"});const previousRaw=window.IROHA_SESSION_STORAGE.getItem(n);if(previousRaw===s&&!t.has(n))
return;if(null===s?window.IROHA_SESSION_STORAGE.removeItem(n):window.IROHA_SESSION_STORAGE.setItem(n,s),window.IROHA_SESSION_STORAGE.getItem(n)!==s)
throw new Error("저장 결과 확인 실패");const a=Date.now().toString(36)+":"+Math.random().toString(36).slice(2);window.IROHA_SESSION_STORAGE.setItem(e,a),r=a;window.dispatchEvent(new CustomEvent("study-sync-local-write",{detail:{key:n,previous:previousRaw,value:s}}));},y=(e,s)=>{if(e=String(e),l){
if(d)
throw new Error("기존 기록 변경 내용을 먼저 확인해 주세요.");
return p(),void n.set(e,s);
}if(d)
throw new Error("기존 기록 변경 내용을 먼저 확인해 주세요.");if(h)
h.set(e,s);
else{
if(o)
return g(e,s);
try{
g(e,s),t.delete(e)&&m();
}
catch(n){
if("IROHAConflictError"===n.name)
throw n;
if(t.set(e,s),m(),u?.())
return;
throw n;
}
}},f={getItem(e){if(e=String(e),h?.has(e))
return h.get(e);if(l&&n.has(e))
return n.get(e);if(!o&&t.has(e))
return t.get(e);try{
return window.IROHA_SESSION_STORAGE.getItem(e);
}
catch(e){
throw a=!0,m(),e;
}},setItem:(e,t)=>y(e,String(t)),removeItem:e=>y(e,null),status:()=>(p(),{pending:t.size,readFailed:a,conflict:i,migrationPending:d,unsaved:t.size>0||a||i||d}),recoveryEntries:()=>Object.fromEntries(t),retry(){if(i||d)
return!1;if(l)
return location.reload(),!1;try{
window.IROHA_SESSION_STORAGE.getItem("jp_srs_v6"),a=!1;
}
catch(e){
a=!0;
}if(!p())
return!1;for(const[e,n]of t)
try{
g(e,n),t.delete(e);
}
catch(e){}return m(),!f.status().unsaved;},grade(e,t){const n=u;u=t;try{
return e();
}
finally{
u=n;
}},transaction(e){const n=()=>{const n=h,s=new Map(n||[]);h=s;try{
const r=e();
for(const[e,r]of s)
(n||t).set(e,r);
return m(),r;
}
finally{
h=n;
}},s=()=>u&&!a&&!i&&!d&&!l;if(f.status().unsaved){
if(s()&&t.size)
return n();
throw Object.assign(new Error("미저장 기록과 기존 기록 변경을 먼저 확인해 주세요."),{name:"IROHAStorageError"});
}try{
o++;
try{
return e();
}
finally{
o--;
}
}
catch(e){
if(s()&&["IROHAStorageError","QuotaExceededError","SecurityError"].includes(e.name))
return n();
throw e;
}}};
function b(e){return Array.isArray(e)?e.map(b):e&&"object"==typeof e?Object.fromEntries(Object.keys(e).sort().map(t=>[t,b(e[t])])):e;}
function w(e,t){try{
const n=JSON.parse(t);
if(!n||"object"!=typeof n||Array.isArray(n))
return t;
if("jp_srs_v6"===e){
const records={};
for(const[key,value]of Object.entries(n)){
if(!value||typeof value!=="object"||Array.isArray(value)){
records[key]=value;
continue;
}
const record={...value};
for(const field of["responseSamples","avgResponseMs","lastResponseMs"])
if(record[field]===0)
delete record[field];
records[key]=record;
}
return JSON.stringify(records);
}
if("jp_mastered_word_check_v1"===e&&n.history&&"object"==typeof n.history&&!Array.isArray(n.history))
return JSON.stringify(n.history);
if("jp_kanji_reading_v1"===e&&n.records&&"object"==typeof n.records&&!Array.isArray(n.records))
return JSON.stringify(n.records);
if("jp_wrongnote"===e&&Array.isArray(n.items))
return JSON.stringify(n.items);
}
catch(e){}return t;}
function v(){return[...n].filter(([e,t])=>Object.hasOwn(s,e)&&(e=>/^jp_(srs|skill|wrongnote|chapter_done|growth|daily_activity|study_days|weak|mock|grammar_mastery_srs|kanji|mastered_word_check)/.test(e))(e)&&!function(e,t){if(e===t)
return!0;try{
return JSON.stringify(b(JSON.parse(e)))===JSON.stringify(b(JSON.parse(t)));
}
catch(e){
return!1;
}}(s[e]===t?s[e]:w(e,s[e]),s[e]===t?t:w(e,t))).map(([e,t])=>({key:e,before:s[e],after:t}));}
function _(){if(!p())
throw new Error("다른 탭의 최신 기록과 저장 상태를 확인한 뒤 다시 열어 주세요.");const t=[];try{
for(const[e,s]of n){
const n=window.IROHA_SESSION_STORAGE.getItem(e);
n!==s&&(t.push([e,n,s]),g(e,s));
}
}
catch(n){
let s=!0;
for(const[e,n,r]of t.reverse())
try{
const t=window.IROHA_SESSION_STORAGE.getItem(e);
if(t!==r&&t!==n){
s=!1;
continue;
}
null===n?window.IROHA_SESSION_STORAGE.removeItem(e):window.IROHA_SESSION_STORAGE.setItem(e,n),window.IROHA_SESSION_STORAGE.getItem(e)!==n&&(s=!1);
}
catch(e){
s=!1;
}
if(!i)
try{
null===r?window.IROHA_SESSION_STORAGE.removeItem(e):window.IROHA_SESSION_STORAGE.setItem(e,r);
}
catch(e){
s=!1;
}
throw d=!0,m(),new Error(s?"기록을 저장하지 못해 기존 값으로 되돌렸어요. 저장 공간을 확인한 뒤 다시 적용해 주세요.":"기록 정리를 완료하지 못했어요. 서버에 보관한 원본은 유지됩니다. DB 연결 후 다시 시도해 주세요.");
}return l=!1,d=!1,n.clear(),m(),!0;}
window.IROHA_STORAGE=Object.freeze(f),window.IROHA_STARTUP_RECORDS=Object.freeze({original:()=>({...s}),changes:v,prepare:()=>a||i?(m(),!1):(d=v().length>0,d||_(),d),apply:_,pending:()=>d}),window.addEventListener("beforeunload",e=>{(t.size||a)&&(e.preventDefault(),e.returnValue="");});
})(),(()=>{
"use strict";
const e=(e=Date.now())=>{const t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;},t=(e,t)=>e._v17CanonicalKey?.(t)||String(t);
const readingIndexes=new WeakMap;
// Historical reading results are still used by wrong-answer review.
function readLegacyReading(){const raw=window.IROHA_STORAGE.getItem("jp_kanji_reading_v1");return raw===null?{version:1,records:{},daily:null}:JSON.parse(raw); }
function n(e,n,s){const r=t(e,n),a=(s||readLegacyReading()).records||{};if(a[r]||a[n])
return a[r]||a[n];let index=readingIndexes.get(a);if(!index||index.canonical!==e._v17CanonicalKey){
const keys=new Map;
for(const key of Object.keys(a)){
const target=t(e,key);
if(!keys.has(target))
keys.set(target,key);
}
index={canonical:e._v17CanonicalKey,keys};
readingIndexes.set(a,index);
}return a[index.keys.get(r)];}
function s(t,s,r){const a=n(t,s,r)?.nextDate;return!a||!/^\d{4}-\d{2}-\d{2}$/.test(a)||a<=e();}
window.IROHA_REVIEW_POLICY=Object.freeze({day:e,commit:function(e,t){const entries=t.map(([key,value])=>[key,JSON.stringify(value)]),n=entries.map(([key])=>[key,e.getItem(key)]);return e.transaction(()=>{const attempted=[];try{
for(let index=0;index<entries.length;index++){
const [key,serialized]=entries[index];
// Do not skip a duplicate key: the previous entry may have changed it.
if(serialized===n[index][1]&&!attempted.some(([prior])=>prior===key))continue;
attempted.push(n[index]);e.setItem(key,serialized);
}
}
catch(t){
let s=!0;
for(const[t,r]of attempted.reverse())
try{
null===r?e.removeItem(t):e.setItem(t,r);
}
catch(e){
s=!1;
}
if(!s)
throw Object.assign(new Error("학습 기록 저장과 복구를 완료하지 못했어요. 임시 기록을 보관하고 저장 상태를 확인해 주세요."),{name:"IROHAStorageError"});
throw t;
}});},masteredResult:function(e,t,n){if(t<3)
return{...e,ef:2.5,interval:0,reps:0,successStreak:0,lastQuality:1,lapses:(Number(e?.lapses)||0)+1,lastReviewAt:n,lastStudied:new Date(n).toDateString(),nextReviewDate:n+3e5,masteredCheckAt:n};const s=Math.max(30,Math.min(45,Number(e?.interval)||30));return{...e,interval:s,lastQuality:4,lastReviewAt:n,lastPracticeAt:n,lastStudied:new Date(n).toDateString(),masteredCheckAt:n,nextReviewDate:Number(e?.nextReviewDate)>n?Number(e.nextReviewDate):n+864e5*s};},checkedInMasteredToday:function(t){return!!t&&e(Number(t.masteredCheckAt)||0)===e()&&Number(t.lastQuality)>=3;},readLegacyReading,readingDue:s,readingRecord:n,wrongRows:function(e,n,r,a=!1){const i=e._rbMap(e._rbCombinedWords()),o=readLegacyReading(),c=[];for(const s of n){
const n=t(e,e.getItemKey(s,"srs")),a=r.records[n];
a?.meaning?c.push({...s,_kanjiCauseFocus:"meaning"}):(!a?.reading||Number(e.srs.data[n]?.lastQuality)<3&&Number(e.srs.data[n]?.lastReviewAt)>Number(a.at))&&c.push(s);
}for(const[key,cause]of Object.entries(r.records))
if(i.has(key)){
if(cause.meaning)
c.push({...i.get(key),type:"word",_qmode:"srs",_kanjiCauseFocus:"meaning"});
if(cause.reading&&(a||s(e,key,o)))
c.push({...i.get(key),type:"word",_qmode:"srs",_kanjiCauseFocus:"reading"});
}const l=new Set;return c.filter(n=>{const s=t(e,e.getItemKey(n,"srs"))+"|"+(n._kanjiCauseFocus||"general");return!l.has(s)&&(l.add(s),!0);});}});
})();
const CoreDB=IROHA_DATA.decode("core-main");
function syncCoreDBChapters(){const e=new Set((Array.isArray(CoreDB.chapters)?CoreDB.chapters:[]).map(Number).filter(e=>Number.isInteger(e)&&e>0));return[CoreDB.master,CoreDB.grammar,CoreDB.dialogue].forEach(t=>{(Array.isArray(t)?t:[]).forEach(t=>{const n=Number(t&&t.ch);Number.isInteger(n)&&n>0&&e.add(n);});}),CoreDB.chapters=[...e].sort((e,t)=>e-t),CoreDB.chapters;}
CoreDB.master.push(...IROHA_DATA.decode("core-master-supplement-01")),CoreDB.grammar.push(...IROHA_DATA.decode("core-grammar-supplement-02")),CoreDB.dialogue.push(IROHA_DATA.decode("d003")),CoreDB.master.push(...IROHA_DATA.decode("core-master-supplement-03")),CoreDB.grammar.push(...IROHA_DATA.decode("core-grammar-supplement-04")),CoreDB.dialogue.push(IROHA_DATA.decode("d004")),CoreDB.sentences=[];
const WORD_SENSE_KEY_OVERRIDES=Object.freeze({"19|あげる":"raise-hand","23|あげる":"give","23|かかる":"cost-time","24|かかる":"lock-catch"}),WORD_SENSE_MEANING_EQUIVALENTS=Object.freeze({父:["아버지 (자기 아버지를 남에게 말할 때)","아버지 (자기 아버지)"],荷物:["짐, 수하물","짐"],遊ぶ:["놀다 (1그룹)","놀다"],分かる:["알다, 이해하다","알다 / 이해하다"],両親:["부모님","부모님 / 양친"],最近:["최근","최근 / 요즘"],忘れる:["잊어버리다","잊다 / 잊어버리다"],遅い:["늦다 (い형용사)","늦다"],帰る:["돌아가다/돌아오다","돌아가다 / 돌아오다"],予定:["예정","예정 / 계획"]}),LEGACY_AMBIGUOUS_WORD_MIGRATIONS=Object.freeze({あげる:["word:あげる:raise-hand","word:あげる:give"],かかる:["word:かかる:cost-time","word:かかる:lock-catch"]});
function validateCoreDB(){const e=[],t=[],n=new Map,s=new Map,r=/[ぁ-んァ-ヶ一-龯々]/,a=/[가-힣]/,i=e=>String(null==e?"":e).trim(),o=(t,n,s)=>e.push({code:t,location:n,message:s});return(Array.isArray(CoreDB.master)?CoreDB.master:[]).forEach((e,c)=>{const l=`master[${c}]`,d=Number(e&&e.ch);(!Number.isInteger(d)||d<=0)&&o("INVALID_CHAPTER",l,"ch는 1 이상의 정수여야 합니다."),e&&i(e.type)||o("MISSING_TYPE",l,"type이 없습니다."),e&&i(e.k)||o("MISSING_JAPANESE",l,"k(일본어)가 없습니다."),e&&i(e.m)||o("MISSING_MEANING",l,"m(한국어 뜻)이 없습니다."),e&&"word"===e.type&&!i(e.h)&&o("MISSING_READING",l,"단어는 h(읽기)가 필요합니다."),e&&Object.prototype.hasOwnProperty.call(e,"quiz")&&"boolean"!=typeof e.quiz&&o("INVALID_QUIZ_FLAG",l,"quiz는 true/false만 사용할 수 있습니다."),e&&i(e.h)&&a.test(i(e.h))&&o("KOREAN_IN_READING",l,"h에는 한국어가 들어가면 안 됩니다.");const u=e?[i(e.ex_j),i(e.ex_h),i(e.ex_m)]:["","",""];if(u.some(Boolean)&&!u.every(Boolean)&&o("INCOMPLETE_EXAMPLE",l,"ex_j / ex_h / ex_m은 세 필드를 함께 입력하세요."),u[0]&&!r.test(u[0])&&t.push({code:"EXAMPLE_JP_CHECK",location:l,message:"ex_j에서 일본어 문자를 찾지 못했습니다."}),u[1]&&a.test(u[1])&&o("KOREAN_IN_EXAMPLE_READING",l,"ex_h에는 한국어가 들어가면 안 됩니다."),e&&Number.isInteger(d)&&i(e.type)&&i(e.k)){
const t=`${d}|${i(e.type)}|${i(e.k)}`;
if(n.set(t,(n.get(t)||0)+1),"word"===e.type){
const t=i(e.k).replace(/\s+/g,"");
s.has(t)||s.set(t,[]),s.get(t).push({ch:d,meaning:i(e.m),loc:l});
}
}}),[...n.entries()].filter(([,e])=>e>1).forEach(([e,t])=>o("DUPLICATE_MASTER",e,`동일 항목이 ${t}개 있습니다.`)),s.forEach((e,n)=>{!Array.isArray(e)||e.length<2||[...new Set(e.map(e=>e.meaning).filter(Boolean))].length<2||(WORD_SENSE_MEANING_EQUIVALENTS[n]&&e.every(e=>WORD_SENSE_MEANING_EQUIVALENTS[n].includes(e.meaning))?t.push({code:"APPROVED_SENSE_GLOSS_VARIANTS",location:n,message:`같은 학습 의미의 승인된 번역 표현 차이입니다. 복습 기록은 공유합니다: ${e.map(e=>`${e.ch}장 ${e.meaning}`).join(" / ")}` }):e.filter(e=>!WORD_SENSE_KEY_OVERRIDES[`${e.ch}|${n}`]).length?o("UNRESOLVED_WORD_SENSE",n,`같은 표제어에 다른 뜻이 있으나 의미 ID가 없습니다: ${e.map(e=>`${e.ch}장 ${e.meaning}`).join(" / ")}`):t.push({code:"RESOLVED_WORD_SENSE",location:n,message:`다의어 의미 ID 분리: ${e.map(e=>`${e.ch}장 ${e.meaning}`).join(" / ")}` }));}),(Array.isArray(CoreDB.grammar)?CoreDB.grammar:[]).forEach((e,t)=>{const n=`grammar[${t}]`,s=Number(e&&e.ch);(!Number.isInteger(s)||s<=0)&&o("INVALID_GRAMMAR_CHAPTER",n,"문법 ch가 올바르지 않습니다."),e&&i(e.title)&&i(e.content)||o("MISSING_GRAMMAR_FIELD",n,"title/content가 필요합니다.");}),(Array.isArray(CoreDB.dialogue)?CoreDB.dialogue:[]).forEach((e,t)=>{const n=`dialogue[${t}]`,s=Number(e&&e.ch);(!Number.isInteger(s)||s<=0)&&o("INVALID_DIALOGUE_CHAPTER",n,"회화 ch가 올바르지 않습니다."),e&&Array.isArray(e.lines)&&0!==e.lines.length||o("MISSING_DIALOGUE_LINES",n,"회화 lines가 비어 있습니다."),(e&&Array.isArray(e.lines)?e.lines:[]).forEach((e,t)=>{i(e&&e.j)&&i(e&&e.h)&&i(e&&e.m)||o("MISSING_DIALOGUE_FIELD",`${n}.lines[${t}]`,"j/h/m이 모두 필요합니다."),e&&i(e.h)&&a.test(i(e.h))&&o("KOREAN_IN_DIALOGUE_READING",`${n}.lines[${t}]`,"회화 h에는 한국어가 들어가면 안 됩니다.");});}),{ok:0===e.length,issueCount:e.length,warningCount:t.length,issues:e,warnings:t,stats:{chapters:CoreDB.chapters.length,maxChapter:CoreDB.chapters.length?Math.max(...CoreDB.chapters):0,master:Array.isArray(CoreDB.master)?CoreDB.master.length:0,words:Array.isArray(CoreDB.master)?CoreDB.master.filter(e=>e&&"word"===e.type).length:0,grammar:Array.isArray(CoreDB.grammar)?CoreDB.grammar.length:0,dialogue:Array.isArray(CoreDB.dialogue)?CoreDB.dialogue.length:0}};}
function createPuzzleBlocks(e){const t=(e=String(e).trim()).split(/\s+/).filter(e=>e.length>0);return t.length>=2?t:autoSplitJa(e);}
function autoSplitJa(e){let t="";const n=e.match(/[。、！？!?]+$/);n&&(t=n[0],e=e.slice(0,-t.length));const s=["には","では","から","まで","より","ねん","がつ"],r=["は","が","を","に","で","へ","と","も","の","や","か"];let a=[],i="",o=0;for(;o<e.length;){
let t=null;
for(const n of s)
if(e.substr(o,n.length)===n){
t=n;
break;
}
if(!t)
for(const n of r)
if(e[o]===n){
if("で"===n&&/^で(す|した|しょう|も)/.test(e.slice(o)))
break;
t=n;
break;
}
t&&i.length>0?(a.push(i+t),i="",o+=t.length):(i+=e[o],o++);
}i.length>0&&a.push(i);const c=["じゃありません","じゃないです","ではありません","ですか","でした","でしょう","です"];let l=[];return a.forEach(e=>{let t=!1;for(const n of c)
if(e.length>n.length&&e.endsWith(n)){
const s=e.slice(0,-n.length);
if(s.length>0){
l.push(s),l.push(n),t=!0;
break;
}
}t||l.push(e);}),a=l,t&&a.length>0&&(a[a.length-1]+=t),a.length>0?a:[e+t];}
function escapeHTML(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function _toHira(e){return String(e).replace(/[\u30a1-\u30f6]/g,e=>String.fromCharCode(e.charCodeAt(0)-96));}
function _readingComparable(e){return _toHira(e).replace(/[ヶヵゖゕ]/g,"か").replace(/[\s。、，,.「」『』【】〔〕（）()［］\[\]・･！？!?：:；;…~～]/g,"").replace(/[가-힣ㄱ-ㅎㅏ-ㅣ]/g,"");}
for(const row of CoreDB.master){const meanings={"泊まる":"숙박하다 · 배가 정박하다","聞く":"듣다 · 묻다","教える":"가르치다 · 알려주다","飲む":"마시다 · 약을 먹다"};if(row.type==="word"&&Object.hasOwn(meanings,row.k))row.m=meanings[row.k];}
for(const row of CoreDB.master)if(row.type==="word"&&row.k==="いま"&&row.h==="いま")row.libraryVariants=[{k:"今",h:"いま",m:row.m}];
syncCoreDBChapters(),window.IROHA_DATA_AUDIT=validateCoreDB();
const ConfuseDB=IROHA_DATA.decode("d005");
function blankFurigana(e,t,n,s,targetIndex){e=String(e||""),n=String(n||"");const r=targetIndex===undefined?e.indexOf(n):targetIndex;
if(targetIndex!==undefined&&(!Number.isInteger(r)||r<0||e.slice(r,r+n.length)!==n))
throw new RangeError("빈칸 대상 위치가 원문과 일치하지 않습니다.");if(-1===r||!n)
return furigana(e,t);const a=furigana(e,t);if("undefined"==typeof document)
return escapeHTML(e.slice(0,r))+s+escapeHTML(e.slice(r+n.length));const i=document.createElement("template");i.innerHTML=a;const o=r,c=r+n.length;let l=0,d=!1,u="";return Array.from(i.content.childNodes).forEach(e=>{const t=(e=>e.nodeType===Node.TEXT_NODE?e.textContent||"":e.nodeType===Node.ELEMENT_NODE&&"RUBY"===e.tagName?Array.from(e.childNodes).filter(e=>!(e.nodeType===Node.ELEMENT_NODE&&"RT"===e.tagName)).map(e=>e.textContent||"").join(""):e.textContent||"")(e),n=l,r=l+t.length;if(r>o&&n<c){
const e=Math.max(0,o-n),r=Math.min(t.length,c-n);
e>0&&(u+=escapeHTML(t.slice(0,e))),d||(u+=s,d=!0),r<t.length&&(u+=escapeHTML(t.slice(r)));
}
else
u+=(e=>e.nodeType===Node.TEXT_NODE?escapeHTML(e.textContent||""):e.outerHTML)(e);l=r;}),d?u:escapeHTML(e.slice(0,r))+s+escapeHTML(e.slice(r+n.length));}
function questionHasAnswer(text,answer){
const compact=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'');
const source=compact(text);
return String(answer||'').split(/\n|[／/]| · /u).some(value=>{const part=compact(value);return part&&!/^[A-D]$/u.test(part)&&source.includes(part);});
}
function isReadingQuestion(source){
return source?.kind==='meaning'&&(source.group==='reading'||/표기|읽|読み/u.test(source.prompt||''));
}
/* Presentation-only: never change the item, correct option or review state.
   Mixed reading/orthography prompts are classified by the marked target and
   the actual answer's surface/reading, not by the global furigana preference. */
function examAnswerConceal(source){
 const none={stem:false,choices:false};
 if(!isReadingQuestion(source))return none;
 const prompt=String(source.prompt||'');
 const marked=(source.segments||[]).filter(p=>p&&typeof p==='object');
 const target=String(marked[0]?.text??marked[0]?.t??'');
 const correct=source.choices?.[source.correct];
 const answer=String(correct?.full||correct?.text||source.answers?.[0]?.[0]||'');
 const sound=String(correct?.reading||source.answers?.[0]?.[1]||'');
 const kanji=/[\u3400-\u9fff々]/u,kana=/^[ぁ-ゖァ-ヺー\s・]+$/u;
 const norm=v=>String(v).normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s+/g,'');
 const explicitReading=/올바른 읽기|읽는 법|발음|読み方/u.test(prompt)&&!/표기/u.test(prompt);
 const explicitSpelling=/한자 표기/u.test(prompt)&&!/읽기/u.test(prompt);
 if(explicitReading)return {stem:true,choices:false};
 if(explicitSpelling)return {stem:false,choices:true};
 if(/표기|읽기|읽는 법|読み/u.test(prompt)&&target){
  if(kanji.test(target)&&kana.test(answer))return {stem:true,choices:false};
  if(kana.test(target)&&kanji.test(answer)&&norm(target)===norm(sound))return {stem:false,choices:true};
 }
 return none;
}
/* Deterministic per-round presentation order, with stable answer IDs.
   Only independently scored conjugation drills may use this function. */
/* A printed erroneous kanji spelling is not a vocabulary reading.
   Match canonical source text as well as newly compiled choices so that old
   stored descriptors preserve ordering, IDs, and correct/incorrect results. */
function examInvalidSpelling(source,choice){
 const text=String(choice?.full??choice?.text??(Array.isArray(choice?.parts)?choice.parts.map(p=>p?.t??p?.text??'').join(''):''));
 return !!source?.choices?.some(c=>c.invalidSpelling===true&&String(c.full??c.text??'')===text);
}
function examChoiceMarkup(source,choice,render,conceal=false){
 const text=String(choice?.full??choice?.text??(Array.isArray(choice?.parts)?choice.parts.map(p=>p?.t??p?.text??'').join(''):''));
 if(conceal)return '<span data-answer-concealed="reading">'+escapeHTML(text)+'</span>';
 if(examInvalidSpelling(source,choice))return '<span data-invalid-spelling="true">'+escapeHTML(text)+'</span>';
 return render();
}
function examDrillOrder(options,seed){
 const out=options.slice();let state=2166136261;
 for(const char of String(seed))state=Math.imul(state^char.charCodeAt(0),16777619)>>>0;
 for(let i=out.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function examDrillPrompt(source){
 const prompt=String(source?.prompt||'');
 const arrow=prompt.indexOf('→'),base=String(source?.choices?.[source.correct]?.full||source?.answers?.[0]?.[0]||'').trim();
 const meaning=String(source?.ko||'').trim();
 if(source?.kind==='drill'&&arrow>=0&&base&&prompt.slice(0,arrow).trim()===base&&/[가-힣]/u.test(meaning))
  return meaning+' '+prompt.slice(arrow);
 return prompt;
}
function examListeningBlank(source){
 if(typeof source?.blankFull==='string'&&source.blankFull.trim())return source.blankFull;
 let stem=String(source?.full||'');
 for(const pair of source?.answers||[])if(pair?.[0])stem=stem.replace(pair[0],'＿＿');
 return stem;
}
function isExamVocabReadingItem(item,mode){
 return item?.vocabType==='reading'&&(mode==='examvocab'||item._qmode==='examvocab'||item.type==='examvocab');
}
function isStudyReadingTestPending(app){
 const state=app?.state;
 if(!state||state._answerReady)return false;
 const item=state.queue?.[state.idx];
 return isExamVocabReadingItem(item,state.mode)||(
  state.sessionKind==='masteredcheck'&&state.mode==='srs'&&item?.type==='word'&&item._masteredDirection==='recognize'
 );
}
/* Align the canonical complete sentence first, then mask the exact display
   gaps. A ruby token crossing a gap is never emitted, preventing answer leakage. */
function examMaskedFurigana(source,masked){
 const view=String(masked??'');
 const pieces=view.split(/([_＿]{2,})/u),isGap=x=>/^[_＿]{2,}$/u.test(x);
 if(!pieces.some(isGap))return furigana(view,source?.reading||'');
 const mark=v=>'<span data-question-emphasis="blank">'+escapeHTML(v)+'</span>';
 const plain=()=>pieces.map(p=>isGap(p)?mark(p):escapeHTML(p)).join('');
 const supplied=String(source?.blankReading||source?.reading||'');
 const maskedReading=()=>{if((supplied.match(/[_＿]{2,}/gu)||[]).length!==pieces.filter(isGap).length||/[\u3400-\u9fff々]/u.test(supplied))return '';
  const value=furigana(view,supplied);return value.includes('<ruby')&&!/[\u3400-\u9fff々]/u.test(value.replace(/<ruby\b[^>]*>[\s\S]*?<\/ruby>/gu,''))?value.replace(/[_＿]{2,}/gu,mark):'';
 };
 const explicit=maskedReading();
 const regexEscape=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('^'+pieces.map(p=>isGap(p)?'([\\s\\S]+?)':regexEscape(p)).join('')+'$','u');
 const candidates=source?.kind==='blank'?[[source.studyFull,source.studyReading],[source.full,source.reading]]:[[source?.full,source?.reading],[source?.studyFull,source?.studyReading]];
 for(const [full,reading] of candidates){
  if(typeof full!=='string'||!reading||/[_＿]{2,}/u.test(full))continue;
  const matched=pattern.exec(full);if(!matched)continue;
  let cursor=0,capture=1;const gaps=[];
  for(const piece of pieces){if(isGap(piece)){const text=matched[capture++];gaps.push({start:cursor,end:cursor+text.length,marker:piece});cursor+=text.length;}else cursor+=piece.length;}
  if(cursor!==full.length)continue;
  const ruby=furigana(full,reading);if(!ruby.includes('<ruby'))continue;
  const template=document.createElement('template');template.innerHTML=ruby;
  const tokens=[];cursor=0;
  for(const node of template.content.childNodes){
   const isRuby=node.nodeType===Node.ELEMENT_NODE&&node.tagName==='RUBY';
   const text=isRuby?Array.from(node.childNodes).filter(n=>!(n.nodeType===Node.ELEMENT_NODE&&['RT','RP'].includes(n.tagName))).map(n=>n.textContent||'').join(''):node.textContent||'';
   tokens.push({start:cursor,end:cursor+text.length,text,html:isRuby?node.outerHTML:escapeHTML(text)});cursor+=text.length;
  }
  if(cursor!==full.length||tokens.map(t=>t.text).join('')!==full)continue;
  const visible=(start,end)=>tokens.filter(t=>t.end>start&&t.start<end).map(t=>t.start>=start&&t.end<=end?t.html:escapeHTML(t.text.slice(Math.max(0,start-t.start),Math.min(t.text.length,end-t.start)))).join('');
  let result='',pos=0;
  for(const gap of gaps){result+=visible(pos,gap.start)+mark(gap.marker);pos=gap.end;}
  const rendered=result+visible(pos,full.length);
  return explicit&&/[\u3400-\u9fff々]/u.test(rendered.replace(/<ruby\b[^>]*>[\s\S]*?<\/ruby>/gu,''))?explicit:rendered;
 }
 // A malformed or punctuation-mismatched source can only display its masked
 // surface. Never substitute the complete original when alignment fails.
 return explicit||plain();
}
/* Japanese punctuation is a break opportunity when the line needs it.
   Preserve authored breaks, ruby groups, and answer masks. */
function readingLayoutMarkup(markup){
 const chunks=String(markup||'').split(/(<ruby\b[^>]*>[\s\S]*?<\/ruby>|<[^>]*>)/gu);
 const hasFollowing=i=>chunks.slice(i+1).some(x=>x.startsWith('<ruby')||(!x.startsWith('<')&&x.trim()));
 return chunks.map((x,i)=>x.startsWith('<')?x:x.replace(/([。！？])(?=\S)|([。！？])(?=$)|、/gu,(m,a,b)=>m==='、'?'、<wbr>':a||hasFollowing(i)?m+'<wbr>':m)).join('');
}
function questionFurigana(written,reading,answer){
const source=String(written||''),gaps=[...source.matchAll(/〔\s*[_＿]+\s*〕|[_＿]{2,}|（[\s　]*）|\([\s　]+\)/gu)];
if(!gaps.length)return furigana(source,reading);
if(gaps.length!==1||!answer)return escapeHTML(source);
const gap=gaps[0],full=source.slice(0,gap.index)+answer+source.slice(gap.index+gap[0].length);
return questionBlankFurigana(source,full,reading,answer,escapeHTML(gap[0]));
}
function questionBlankFurigana(question,full,reading,answer,marker){
const source=String(question||''),value=String(answer||'');
const gaps=[...source.matchAll(/〔\s*[_＿]+\s*〕|[_＿]{2,}|（[\s　]*）|\([\s　]+\)/gu)];
if(gaps.length!==1||!value)
return escapeHTML(source);
const gap=gaps[0],start=gap.index;
const filled=source.slice(0,start)+value+source.slice(start+gap[0].length);
const compact=text=>String(text||'').replace(/\s+/g,'');
if(compact(filled)===compact(full))
return blankFurigana(filled,reading,value,marker,start);
const reference=String(full||''),offset=reference?filled.indexOf(reference):-1;
const index=start-offset;
if(offset>=0&&index>=0&&reference.slice(index,index+value.length)===value)
return escapeHTML(filled.slice(0,offset))+blankFurigana(reference,reading,value,marker,index)+escapeHTML(filled.slice(offset+reference.length));
return escapeHTML(source.slice(0,start))+marker+escapeHTML(source.slice(start+gap[0].length));
}
function furigana(written,reading){
const source=String(written??'');
const supplied=String(reading??'');
if(!source||!supplied||source===supplied||!/[\u3400-\u9fff々]/u.test(source))
return escapeHTML(source);
if(/[\u3400-\u9fff々가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(supplied))
return escapeHTML(source);
const hira=value=>String(value).normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
// Paired dot-delimited vocabulary is multiple independent words, not one
// pronunciation alignment. Splitting both sides prevents ruby spillover.
if(/[・･]/u.test(source)&&/[・･]/u.test(supplied)){
 const left=source.split(/([・･])/u),right=supplied.split(/([・･])/u);
 if(left.length===right.length&&left.length>=3&&
    left.every((piece,index)=>index%2===0?!!piece:piece==='・'||piece==='･')&&
    right.every((piece,index)=>index%2===0?!!piece:piece==='・'||piece==='･')){
   return left.map((piece,index)=>index%2===1?escapeHTML(piece):furigana(piece,right[index])).join('');
 }
}
const alternatives=[...new Set(supplied.split(/[／/]/).map(value=>hira(value).trim()).filter(Boolean))];
if(/^[\u3400-\u9fff々]+$/u.test(source)&&alternatives.length>1&&alternatives.every(value=>/^[ぁ-ゖー]+$/u.test(value)))
return '<ruby>'+escapeHTML(source)+'<rt>'+escapeHTML(alternatives.join('／'))+'</rt></ruby>';
const compact=value=>hira(value).replace(/[\s\u3000。、，,.「」『』【】〔〕（）()［］\[\]・･！？!?：:；;…~～〜\-–—\/_＿]/g,'');
const spoken=compact(supplied);
// Spaces in the reading mark word breaks; prefer ruby that ends on one.
const breaks=new Set();{let count=0;for(const c of supplied){if(/\s/u.test(c))breaks.add(count);else count+=compact(c).length;}}
if(!spoken||spoken.length>900||source.length>750)
return escapeHTML(source);
const chunks=source.match(/\([ぁ-ゖァ-ヺー\s]*\)|（[ぁ-ゖァ-ヺー\s]*）|[\u3400-\u9fff々0-9０-９ヶヵゕゖ]+|[ぁ-ゖァ-ヺー]+|[A-Za-zＡ-Ｚａ-ｚ%％]+|[\s\S]/g)||[];
const segments=chunks.map(text=>{
const kanji=/[\u3400-\u9fff々]/u.test(text);
const kana=/^[ぁ-ゖァ-ヺー]+$/u.test(text);
const opaque=!kanji&&/^[A-Za-zＡ-Ｚａ-ｚ0-9０-９%％]+$/u.test(text);
return{text,type:kanji?'kanji':kana?'kana':opaque?'opaque':'separator',norm:compact(text)};
});
const memo=new Map();
const dictionary=typeof window==='undefined'?null:window.IROHA_SAFE_RUBY_LEXICON;
function solve(i,pos){
const key=i*(spoken.length+1)+pos;
if(memo.has(key))
return memo.get(key);
if(i===segments.length){
const tail=pos===spoken.length?{cost:0,end:pos}:null;
memo.set(key,tail);
return tail;
}
const seg=segments[i];
if(seg.type==='separator'){
const next=solve(i+1,pos);
const result=next?{cost:next.cost,end:pos}:null;
memo.set(key,result);
return result;
}
if(seg.type==='kana'){
const length=seg.norm.length;
if(!spoken.startsWith(seg.norm,pos)){
memo.set(key,null);
return null;
}
const next=solve(i+1,pos+length);
const result=next?{cost:next.cost,end:pos+length}:null;
memo.set(key,result);
return result;
}
let best=null;
const kanjiCount=(seg.text.match(/[\u3400-\u9fff々]/g)||[]).length;
const numCount=(seg.text.match(/[0-9０-９]/g)||[]).length;
const typical=seg.type==='kanji'?1.85*kanjiCount+1.8*numCount:2*seg.text.length;
const maxSlice=seg.type==='kanji'?7*kanjiCount+7*numCount+3:8*seg.text.length+7;
const min=seg.type==='kanji'?1:0;
const maximum=Math.min(spoken.length-pos,maxSlice);
const known=dictionary?.get(hira(seg.text))||dictionary?.get(seg.text);
for(let length=min;length<=maximum;length++){
const slice=spoken.slice(pos,pos+length);
if(seg.type==='kanji'&&!/[ぁ-ゖー]/u.test(slice))
continue;
const next=solve(i+1,pos+length);
if(!next)
continue;
let cost=Math.pow(length-typical,2)*0.52;
if(seg.type==='kanji'){
if(known&&known.size===1)
cost+=known.has(slice)?-15:7;
if(/[A-Za-z]/.test(slice))
cost+=45;
// A reading never begins with a small kana, a long mark or ん.
if(/^[ぁぃぅぇぉっゃゅょゎゕゖーん]/u.test(slice))
cost+=60;
if(/^\s/u.test(segments[i+1]?.text||'')&&breaks.has(pos+length))
cost-=6;
}
else if(seg.norm&&slice===seg.norm)
cost-=8;
const total=cost+next.cost;
if(!best||total<best.cost)
best={cost:total,end:pos+length};
}
memo.set(key,best);
return best;
}
const alignment=solve(0,0);
if(!alignment)
return escapeHTML(source);
let position=0;
let out='';
for(let i=0;i<segments.length;i++){
const seg=segments[i],next=memo.get(i*(spoken.length+1)+position);
if(!next)
return escapeHTML(source);
const value=spoken.slice(position,next.end);
if(seg.type==='kanji'&&/[ぁ-ゖー]/u.test(value))
out+='<ruby>'+escapeHTML(seg.text)+'<rt>'+escapeHTML(value)+'</rt></ruby>';
else
out+=escapeHTML(seg.text);
position=next.end;
}
return out;
}
CoreDB.master.push(...IROHA_DATA.decode("d006")),CoreDB.grammar.push(...IROHA_DATA.decode("d007")),CoreDB.dialogue.push(...IROHA_DATA.decode("d008")),CoreDB.master.push(...IROHA_DATA.decode("d009")),CoreDB.grammar.push(...IROHA_DATA.decode("d010")),CoreDB.dialogue.push(...IROHA_DATA.decode("d011")),CoreDB.grammar.push(...IROHA_DATA.decode("core-grammar-supplement-05")),syncCoreDBChapters();
const Chapter28GrammarQuestions=IROHA_DATA.decode("d012");
Chapter28GrammarQuestions.push(...IROHA_DATA.decode("d013"));
const ConjugationDB=IROHA_DATA.decode("d014");
function conjugate(e,t,n){const s=e.trim().split(" ")[0];if("いらっしゃる"===s&&"masu"===n)
return"いらっしゃいます";if("いく"===s)
return{te:"いって",nai:"いかない",ta:"いった",masu:"いきます",tai:"いきたい",teiru:"いっている"}[n];if(3===t)
return/する$/.test(s)?s.slice(0,-2)+{te:"して",nai:"しない",ta:"した",masu:"します",tai:"したい",teiru:"している"}[n]:{te:"きて",nai:"こない",ta:"きた",masu:"きます",tai:"きたい",teiru:"きている"}[n];if(2===t){
const e=s.slice(0,-1);
return{te:e+"て",nai:e+"ない",ta:e+"た",masu:e+"ます",tai:e+"たい",teiru:e+"ている"}[n];
}const r=s.slice(-1),a=s.slice(0,-1),i={te:{く:"いて",ぐ:"いで",す:"して",つ:"って",む:"んで",ぶ:"んで",ぬ:"んで",う:"って",る:"って"},nai:{く:"かない",ぐ:"がない",す:"さない",つ:"たない",む:"まない",ぶ:"ばない",ぬ:"なない",う:"わない",る:"らない"},ta:{く:"いた",ぐ:"いだ",す:"した",つ:"った",む:"んだ",ぶ:"んだ",ぬ:"んだ",う:"った",る:"った"},masu:{く:"きます",ぐ:"ぎます",す:"します",つ:"ちます",む:"みます",ぶ:"びます",ぬ:"にます",う:"います",る:"ります"},tai:{く:"きたい",ぐ:"ぎたい",す:"したい",つ:"ちたい",む:"みたい",ぶ:"びたい",ぬ:"にたい",う:"いたい",る:"りたい"},teiru:{く:"いている",ぐ:"いでいる",す:"している",つ:"っている",む:"んでいる",ぶ:"んでいる",ぬ:"んでいる",う:"っている",る:"っている"}},o=i[n]&&i[n][r];return o?a+o:null;}
function classifyVerbs(){const e={する:"する",くる:"くる",来る:"くる"},t=[];return CoreDB.master.forEach(n=>{if("word"!==n.type)
return;if(!/[うくぐすつぬぶむる]$/.test((n.k||"").trim())||n.k==="～やれば できる")
return;if(!/[\u3041-\u309f\u30a0-\u30ff]/.test(n.h||""))
return;if(!/다(?:\s*\([123]그룹(?: 동사)?\))?$/.test((n.m||"").trim()))
return;const s=(n.h||"").trim().replace(/\s+/g,"");if(!s)
return;if(s.endsWith("ます"))
return;if(s.endsWith("する")&&"する"!==s)
return void t.push({...n,group:3,baseH:s});if(e[n.k]||e[s])
return void t.push({...n,group:3,baseH:e[n.k]||e[s]||s});const r=["着る","見る","寝る","起きる","降りる","借りる","足りる","似る","煮る","落ちる"],a=["かえる","はいる","はしる","しる","いる","かぎる","へる","しゃべる","まいる","きる","きにいる"];if(s.endsWith("る")){
if(r.includes(n.k))
return void t.push({...n,group:2,baseH:s});
if(a.includes(s))
return void t.push({...n,group:1,baseH:s});
const e=s.slice(-2,-1);
if(/[いえきけぎげにねびべみめりれてでせぜ]/.test(e))
return void t.push({...n,group:2,baseH:s});
}/[うくぐすつむぬぶる]$/.test(s)&&t.push({...n,group:1,baseH:s});}),t;}
const IROHA_NO_TAI_QUESTION_WORDS=new Set(["降る","雨が降る","おなかがすく","事故にあう","開く","増える","寒くなる","困る"]);
function buildConjugationPool(e){const t=classifyVerbs(),n=[];return t.forEach(t=>{e.forEach(e=>{if(Array.isArray(t.allowedForms)&&!t.allowedForms.includes(e))
return;if("tai"===e&&IROHA_NO_TAI_QUESTION_WORDS.has(t.k))
return;const s=conjugate(t.baseH,t.group,e);if(!s)
return;const r=ConjugationDB.forms.find(t=>t.id===e);n.push({type:"conj",ch:t.ch,q:t.k,h:t.baseH,a:s,m:t.m,formId:e,formLabel:r?.label||e,group:t.group,baseH:t.baseH});});}),n;}
function classifyAdjectives(){const e=[];return CoreDB.master.forEach(t=>{if("word"!==t.type)
return;if(!/다(?:\s*\(い형용사\))?$/.test((t.m||"").trim()))
return;const n=(t.h||"").trim().split(" ")[0];n&&("心配"===t.k?e.push({...t,adjType:"na",baseH:n}):/する$|くる$/.test(n)||(n.endsWith("だ")?e.push({...t,adjType:"na",baseH:n}):n.endsWith("い")&&/[いぃ]$/.test((t.k||"").trim())&&e.push({...t,adjType:"i",baseH:n})));}),e;}
function conjugateAdj(e,t,n){const s=e.trim().split(" ")[0];if("i"===t){
if("いい"===s||"よい"===s)
return{a_nai:"よくない",a_ta:"よかった",a_te:"よくて"}[n];
const e=s.slice(0,-1);
return{a_nai:e+"くない",a_ta:e+"かった",a_te:e+"くて"}[n];
}if("na"===t){
const e=s.slice(0,-1);
return{a_nai:e+"じゃない",a_ta:e+"だった",a_te:e+"で"}[n];
}return null;}
function buildAdjPool(e){const t=classifyAdjectives(),n=[];return t.forEach(t=>{e.forEach(e=>{const s=conjugateAdj(t.baseH,t.adjType,e);if(!s)
return;const r=ConjugationDB.adjForms.find(t=>t.id===e);n.push({type:"conj",ch:t.ch,q:t.k,h:t.baseH,a:s,m:t.m,formId:e,formLabel:r?.label||e,adjType:t.adjType,baseH:t.baseH,isAdj:!0});});}),n;}
const ParticleDB=IROHA_DATA.decode("d015"),GrammarPatternDB=IROHA_DATA.decode("d016");
function normalizeExerciseText(e){return String(e||"").replace(/\s+/g,"").trim();}
function getExerciseSentenceRows(e=null){const t=e?new Set([...e].map(Number)):null,n=new Map;CoreDB.dialogue.forEach(e=>{const t=Number(e&&e.ch);n.has(t)||n.set(t,new Set),(e&&Array.isArray(e.lines)?e.lines:[]).forEach(e=>{const s=normalizeExerciseText(e&&e.j);s&&n.get(t).add(s);});});const s=new Set;return CoreDB.master.filter(e=>{if(!e||"sentence"!==e.type||!e.ex_j)
return!1;const r=Number(e.ch);if(t&&!t.has(r))
return!1;const a=normalizeExerciseText(e.ex_j);if(!a)
return!1;if(n.has(r)&&n.get(r).has(a))
return!1;const i=`${r}|${a}`;return!s.has(i)&&(s.add(i),!0);});}
function initSentenceDB(){CoreDB.sentences.length=0,getExerciseSentenceRows().forEach(e=>{const t=createPuzzleBlocks(e.ex_j);CoreDB.sentences.push({ch:e.ch,j:e.ex_j,h:e.ex_h,m:e.ex_m,key:e.k,blocks:t});});}
function safeStorageGet(e,t=null){try{
const n=window.IROHA_STORAGE.getItem(e);
return null===n?t:n;
}
catch(e){
return t;
}}
function safeStorageSet(e,t){try{
return window.IROHA_STORAGE.setItem(e,t),!0;
}
catch(e){
return!1;
}}
function safeStorageRemove(e){try{
return window.IROHA_STORAGE.removeItem(e),!0;
}
catch(e){
return!1;
}}
initSentenceDB();
const IROHA_DOM=Object.freeze({setText(e,t){const n=document.getElementById(e);return n&&(n.textContent=null==t?"":String(t)),n;},setPercentWidth(e,t){const n=document.getElementById(e);return n&&(n.style.width=`${Math.max(0,Math.min(100,Number(t)||0))}%`),n;}});
function getWordSenseStorageKey(e){if(!e||"object"!=typeof e||"word"!==e.type)
return"";const t=e.raw&&"object"==typeof e.raw?e.raw:e,n=Number(e.ch||t.ch||0),s=String(e.q||e.k||t.k||"").replace(/\s+/g,"").trim();if(!n||!s)
return"";const r=WORD_SENSE_KEY_OVERRIDES[`${n}|${s}`];return r?`word:${s}:${r}` :"";}
safeStorageRemove("jp_chapter_done_v1");
CoreDB.master.push(...IROHA_DATA.decode("core-master-supplement-06"));
const IROHA_LEXEMES=(()=>{
'use strict';
const kana=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const forms=new Map;
const adjectives=[['静か','しずか'],['きれい','きれい'],['便利','べんり'],['上手','じょうず'],['下手','へた'],['有名','ゆうめい'],['簡単','かんたん'],['親切','しんせつ'],['にぎやか','にぎやか'],['好き','すき'],['嫌い','きらい'],['真面目','まじめ'],['不便','ふべん'],['大変','たいへん'],['丈夫','じょうぶ'],['必要','ひつよう'],['暇','ひま'],['変','へん'],['大事','だいじ'],['いや','いや'],['素直','すなお'],['新鮮','しんせん'],['豊か','ゆたか'],['盛ん','さかん'],['柔らか','やわらか'],['のどか','のどか'],['楽','らく'],['苦手','にがて']];
const endings=['','だ','な','に','で','です','だった','でした','なら','ならば','ではない','じゃない','ではありません','ではなかった','ではありませんでした','なので'];
function add(surface,reading,base,baseReading,form){const canonical=kana(base)+'|'+kana(baseReading);if(!forms.has(canonical))forms.set(canonical,{base,reading:baseReading,form:''});forms.set(kana(surface)+'|'+kana(reading),{base,reading:baseReading,form});}
for(const[stem,reading]of adjectives){
const base=stem==='真面目'?'まじめだ':stem+'だ';
for(const ending of endings)add(stem+ending,reading+ending,base,reading+'だ',ending==='な'?'명사 수식 ～な':ending==='に'?'동작 수식 ～に':ending==='で'?'상태 연결 ～で':ending.startsWith('なら')?'가정형 ～なら':ending?'な형용사 활용':'な형용사 어간');
}
for(const[surface,reading,base,baseReading]of[['綺麗','きれい','きれいだ','きれいだ'],['賑やか','にぎやか','にぎやかだ','にぎやかだ'],['嫌','いや','いやだ','いやだ'],['まじめ','まじめ','まじめだ','まじめだ']])
for(const ending of endings)add(surface+ending,reading+ending,base,baseReading,'표기·활용 차이');
for(const ending of['','だ','なら','ならば'])add('同じ'+ending,'おなじ'+ending,'同じ','おなじ',ending.startsWith('なら')?'가정형 ～なら':'同じ의 활용');
add('親しく','したしく','親しい','したしい','い형용사 변화형 ～くなる');
for(const[surface,reading,base]of[['眼鏡','めがね','めがね'],['メガネ','めがね','めがね'],['友だち','ともだち','友達'],['子ども','こども','子供'],['ごはん','ごはん','ご飯']])add(surface,reading,base,reading,'같은 단어의 표기 차이');
function resolve(surface,reading){return forms.get(kana(surface)+'|'+kana(reading))||{base:String(surface||''),reading:String(reading||''),form:''};}
function signature(row){
const text=row.q||row.k||row.jp||'',reading=row.h||row.reading||'',item=resolve(text,reading);
if(!forms.has(kana(text)+'|'+kana(reading)))return'';
return kana(item.base)+'|'+kana(item.reading);
}
function merge(records,kind='related'){
const rows=records.filter(value=>value!==undefined&&value!==null);
if(!rows.length)return undefined;
const time=row=>Math.max(...['lastReviewAt','lastPracticeAt','lastAt','at','last','vocabLastAt','readingAt','updatedAt'].map(field=>Number(row?.[field])||0),Date.parse(row?.lastStudied||'')||0);
const ordered=rows.slice().sort((a,b)=>time(b)-time(a)||(Number(b?.lapses)||0)-(Number(a?.lapses)||0));
if(!ordered[0]||typeof ordered[0]!=='object'||Array.isArray(ordered[0]))return structuredClone(ordered[0]);
if(kind==='skills'){
const result={};
for(const row of rows)for(const[field,value]of Object.entries(row))result[field]=result[field]===undefined?structuredClone(value):merge([result[field],value]);
return result;
}
if(kind==='srs-progress'){
const progressed=rows.slice().sort((a,b)=>(Number(b.interval)||0)-(Number(a.interval)||0)||(Number(b.reps)||0)-(Number(a.reps)||0)||time(b)-time(a));
const latest=rows.slice().sort((a,b)=>(Number(b.lastReviewAt)||time(b))-(Number(a.lastReviewAt)||time(a)))[0];
const result={...(Number(latest?.lastQuality)>0&&Number(latest.lastQuality)<3?latest:progressed[0])};
result.lapses=Math.max(...rows.map(row=>Number(row.lapses)||0));
result.lastPracticeAt=Math.max(...rows.map(row=>Number(row.lastPracticeAt)||0));
const first=rows.map(row=>Number(row.firstLearnedAt)).filter(value=>Number.isFinite(value)&&value>0);
if(first.length)result.firstLearnedAt=Math.min(...first);
return result;
}
const result={...ordered[0]};
if(kind==='srs'){
for(const field of['nextReviewDate','interval','firstLearnedAt']){
const values=rows.map(row=>Number(row[field])).filter(value=>Number.isFinite(value)&&value>0);
if(values.length)result[field]=Math.min(...values);
}
result.lapses=Math.max(...rows.map(row=>Number(row.lapses)||0));
}
return result;
}
return Object.freeze({resolve,signature,kana,merge,sameReading:(a,ar,b,br)=>kana(resolve(a,ar).reading)===kana(resolve(b,br).reading)});
})();
const IROHA_IDENTITY=(()=>{const e=e=>String(e||"").replace(/<[^>]*>/g,"").replace(/[\s。、！？!?「」『』（）()［］\[\]【】…：:・･，,]/g,"").trim(),t=(e,t=3)=>String(Math.max(0,Number(e)||0)).padStart(t,"0"),n=e=>{let t=2166136261;const n=String(e||"");for(let e=0;e<n.length;e++)
t^=n.charCodeAt(e),t=Math.imul(t,16777619)>>>0;return t.toString(16).padStart(8,"0");},s=new Map,r=new Map,a=new Map,i=new Map,o=new Map,c=new Map,l=[],d=(e,t,n)=>{t&&(e.has(t)||e.set(t,[]),e.get(t).push(n));},u=(t,n=[])=>{if(!t||!t.contentId)
return;l.push(t);const i=n.map(e=>String(e||"").trim()).find(Boolean)||t.contentId;s.set(t.contentId,i),t.studyId&&s.set(t.studyId,i),n.forEach(n=>((t,n)=>{const s=e(n);s&&(d(r,`${Number(t.ch)||0}|${s}`,t),d(a,s,t));})(t,n));},h=new Map;(CoreDB.grammar||[]).forEach(e=>{const n=Number(e&&e.ch)||0,s=(h.get(n)||0)+1;h.set(n,s),e.contentId=e.contentId||`c${t(n,2)}-g${t(s)}`,e.studyId=e.studyId||`st-${e.contentId}`,u(e,[e.title]);});const m=new Map;(CoreDB.master||[]).forEach(e=>{const n=Number(e&&e.ch)||0,s=e&&"word"===e.type?"w":e&&"sentence"===e.type?"e":"m",r=`${n}|${s}`,a=(m.get(r)||0)+1;m.set(r,a),e.contentId=e.contentId||`c${t(n,2)}-${s}${t(a)}`;});const p=new Map;(CoreDB.dialogue||[]).forEach(e=>{const n=Number(e&&e.ch)||0,s=(p.get(n)||0)+1;p.set(n,s),e.sceneId=e.sceneId||`c${t(n,2)}-d${t(s,2)}`,(e.lines||[]).forEach((n,s)=>{n.contentId=n.contentId||`${e.sceneId}-l${t(s+1,2)}`;});});const g=new Map,y=(e,t)=>{g.has(t)||g.set(t,`st-${e.contentId}`),e.studyId=e.studyId||g.get(t);};(CoreDB.master||[]).forEach(t=>{if(t)
if("word"===t.type){
const n=e(t.k),s=WORD_SENSE_KEY_OVERRIDES[`${Number(t.ch)||0}|${n}`]||"";
y(t,s?`word|${n}|${s}` :`word|${n}`),d(i,`${Number(t.ch)||0}|${n}`,t),d(o,n,t),u(t,[t.k,t.h,t.m]);
}
else if("sentence"===t.type){
const n=t.ex_j||t.k||"";
y(t,`sentence|${e(n)}`),u(t,[t.ex_j,t.k,t.h]);
}
else
t.studyId=t.studyId||`st-${t.contentId}`,u(t,[t.k,t.h,t.m]);}),(CoreDB.dialogue||[]).forEach(t=>{[(t.lines||[]).map(e=>`${e.speaker?e.speaker+"：":""}${String(e.j||"").trim()}`).join("\n"),(t.lines||[]).map(e=>String(e.j||"").trim()).join("\n")].forEach(n=>{const s=e(n);s&&c.set(s,t);}),s.set(t.sceneId,`${Number(t.ch)||0}장 회화`),(t.lines||[]).forEach(n=>{y(n,`dialogue|${e(n.j)}`),n.ch=Number(n.ch)||Number(t.ch)||0,u(n,[n.j,n.h,n.m]);});}),(CoreDB.sentences||[]).forEach(t=>{const n=(r.get(`${Number(t.ch)||0}|${e(t.j)}`)||[])[0];n&&(t.contentId=n.contentId,t.studyId=n.studyId);});const f=(e,t=0)=>Array.isArray(e)&&e.length?e.find(e=>Number(e.ch)===Number(t))||e[0]:null,b=(t,n=0)=>{const s=e(t);return f(i.get(`${Number(n)||0}|${s}`),n)||f(o.get(s),n);},w=r=>{const a=Number(r&&(r.ch||r.raw&&r.raw.ch))||0,i=String(r&&(r.full||r.j||r.q||r.target||r.a)||"unknown"),o=`dyn-c${t(a,2)}-${n(`${r&&(r._qmode||r.type)||"x"}|${e(i)}`)}`,c={contentId:o,studyId:`st-${o}`,ch:a,_dynamic:!0};return s.set(o,i||o),s.set(c.studyId,i||c.studyId),c;},v=t=>{if(!t||"object"!=typeof t)
return w(t);const n=t.raw&&"object"==typeof t.raw?t.raw:t;if(t.contentId||n.contentId)
return{contentId:t.contentId||n.contentId,studyId:t.studyId||n.studyId||`st-${t.contentId||n.contentId}`,ch:Number(t.ch||n.ch)||0,sceneId:t.sceneId||n.sceneId||""};const s=Number(t.ch||n.ch)||0,i=String(t._qmode||t.type||"");if("word"===t.type||"conj"===t.type||"conj"===i){
const e=b(t.q||t.k||n.k,s);
if(e)
return e;
}if("examvocab"===i||"examvocab"===t.type){
const e=b(t.target||t.q,s);
if(e&&"reading"===t.vocabType)
return e;
}const o=c.get(e(t.full||t.q));if(o)
return{contentId:o.sceneId,studyId:`st-${o.sceneId}`,sceneId:o.sceneId,ch:Number(o.ch)||s};for(const i of[t.full,t.j,t.q,n.ex_j,n.j,n.k]){
const t=e(i);
if(!t)
continue;
const n=f(r.get(`${s}|${t}`),s);
if(n)
return n;
const o=f(a.get(t),s);
if(o)
return o;
}return w(t);},_=s=>{const r=e(s&&(s.targetText||s.a)),a=(GrammarPatternDB&&Array.isArray(GrammarPatternDB.patterns)?GrammarPatternDB.patterns:[]).findIndex(t=>e(t&&t.p)===r);return a>=0?`gp${t(a+1)}` :`gp-${n(r||s&&s.desc||"")}`;},S=e=>{const s=String(e||"").replace(/\s+/g,""),r=ParticleDB&&Array.isArray(ParticleDB.list)?ParticleDB.list.indexOf(s):-1;return r>=0?`pt${t(r+1,2)}` :`pt-${n(s)}`;},x=(e,t="")=>String(t||e&&e._qmode||e&&e.type||"srs").toLowerCase(),k=(s,r="")=>{if(s&&s.questionId)
return String(s.questionId);const a=x(s,r),i=v(s);if("srs"===a||["word","sentence","dialogue"].includes(a))
return`qid:${i.studyId}:${s&&"word"===s.type?"meaning":"recall"}`;if("conj"===a||s&&"conj"===s.type)
return`qid:${i.studyId}:conj:${cleanText(s.formId,50)||"base"}`;if("listen"===a||"listen-exam"===a)
return`qid:${i.studyId}:listen`;if("grammar"===a)
return`qid:${i.contentId}:grammar:${_(s)}`;if("particle"===a){
const n=String(s&&s.q||""),r=n.search(/（\s*　?\s*）|〔\s*___\s*〕/),a=r>=0?e(n.slice(0,r)).length:Number(s&&s.targetIndex)||0;
return`qid:${i.contentId}:particle:${t(a,3)}:${S(s&&s.a)}`;
}if("cloze"===a)
return`qid:${i.contentId}:cloze:${t(Number(s&&s.targetIndex)||0,3)}`;if("confuse"===a)
return`qid:${i.contentId}:confuse:${n(s&&(s.pair||s.a)||"")}`;if("examvocab"===a){
const e=b(s&&(s.target||s.q),Number(s&&s.ch)||0);
return`qid:${s&&"reading"===s.vocabType&&e?e.studyId:i.contentId}:examvocab:${cleanText(s&&s.vocabType,30)||"meaning"}:${t(Number(s&&s.targetIndex)||0,3)}`;
}return"advanced"===a?`qid:${i.contentId}:advanced:${cleanText(s&&s.advType,30)||"meaning"}:${t(Number(s&&s.targetIndex)||0,3)}` :`qid:${i.contentId}:${a||"practice"}:${n(s&&(s.formId||s.target||s.a||s.q)||"")}`;},A=(e,t="")=>{const r=v(e),a=x(e),i=String(t||"").toLowerCase()||("advanced"===a?"reading":a);let o="";if("listen"===i)
o=`sk:${r.studyId}:listen`;
else if("conj"===i)
o=`sk:${r.studyId}:conj:${cleanText(e&&e.formId,50)||"base"}`;
else if("particle"===i)
o=`sk:particle:${S(e&&e.a)}`;
else if("grammar"===i&&"grammar"===a)
o=`sk:grammar:${_(e)}`;
else if("grammar"===i&&"confuse"===a)
o=`sk:confuse:${n(e&&(e.pair||e.a)||"")}`;
else if("grammar"===i&&"cloze"===a){
const t=b(e&&e.a,Number(e&&e.ch)||0);
o=t?`sk:${t.studyId}:meaning` :`sk:cloze:${n(e&&e.a||"")}`;
}
else if("meaning"===i&&"examvocab"===a){
const t=b(e&&(e.target||e.q),Number(e&&e.ch)||0);
o=`sk:${t?t.studyId:r.studyId}:${e&&"reading"===e.vocabType?"reading":"meaning"}`;
}
else
o="reading"===i?`sk:${r.studyId}:reading` :"recall"===i?`sk:${r.studyId}:recall` :"quick"===i?`sk:${r.studyId}:quick` :"meaning"===i?`sk:${r.studyId}:meaning` :`sk:${r.studyId}:${i||"mixed"}`;const c=s.get(r.studyId)||s.get(r.contentId)||String(e&&(e.q||e.j||e.full)||o);return s.set(o,c),window.IROHA_WORD_ALIASES?.canonical(o)||o;},I=()=>{const e=[];return(CoreDB.master||[]).forEach(t=>{"word"===t.type&&e.push({type:"word",ch:t.ch,q:t.k,h:t.h,a:t.m,raw:t,contentId:t.contentId,studyId:t.studyId});}),getExerciseSentenceRows(CoreDB.chapters).forEach(t=>e.push({type:"sentence",ch:t.ch,q:t.ex_j,h:t.ex_h,a:t.ex_m,raw:t,contentId:t.contentId,studyId:t.studyId})),(CoreDB.dialogue||[]).forEach(t=>(t.lines||[]).forEach(n=>e.push({type:"dialogue",ch:t.ch,q:n.j,h:n.h,a:n.m,raw:n,contentId:n.contentId,studyId:n.studyId}))),e;};return Object.freeze({norm:e,hash:n,sourceFor:v,questionId:k,skillId:A,skillIdsForItem:e=>{const t=x(e),n=new Set;return e&&"word"===e.type&&["meaning","quick","listen"].forEach(e=>n.add(e)),!e||"sentence"!==e.type&&"dialogue"!==e.type||["recall","listen"].forEach(e=>n.add(e)),"grammar"!==t&&"cloze"!==t&&"confuse"!==t||n.add("grammar"),"particle"===t&&n.add("particle"),"conj"===t&&n.add("conj"),"advanced"===t&&n.add("reading"),"examvocab"===t&&n.add("meaning"),[...n].map(t=>A(e,t));},srsKey:(e,t="")=>{if(!e||"object"!=typeof e)
return"";const n=x(e,t),s=v(e);return"conj"===n||"conj"===e.type?`sid:${s.studyId}:conj:${cleanText(e.formId,50)||"base"}` :"srs"===n||["word","sentence","dialogue"].includes(e.type)?`sid:${s.studyId}:${"word"===e.type?"meaning":"recall"}` :k(e,n);},baseKey:e=>{if(!e)
return"";const t=v(e);return window.IROHA_WORD_ALIASES?.canonical(t&&t.studyId?`bid:${t.studyId}` :k(e))||(t&&t.studyId?`bid:${t.studyId}` :k(e));},labelFor:e=>s.get(String(e||""))||"",allCoreItems:I,findWord:b,audit:()=>{const e=l.map(e=>e.contentId).filter(Boolean),t=e.filter((t,n)=>e.indexOf(t)!==n),n=I(),s=n.filter(e=>v(e)._dynamic).length;return{version:1,contentCount:e.length,uniqueContentCount:new Set(e).size,studyItemCount:n.length,uniqueStudyCount:new Set(n.map(e=>v(e).studyId)).size,duplicateContentIds:[...new Set(t)],unresolved:s};}});})();
function getLegacySRSKey(e,t=""){return e&&"object"==typeof e?("conj"===(t||e._qmode||e.type||"")||"conj"===e.type)&&e.q&&e.formId?`conj:${e.q}:${e.formId}` :getWordSenseStorageKey(e)||String(e.q||e.j||e.full||e.k||"").trim():"";}
function getSRSKey(e,t=""){return IROHA_IDENTITY.srsKey(e,t);}
function sanitizeQuestionHTML(e){const t=document.createElement("template");t.innerHTML=String(e||"");const n=new Set(["SPAN","RUBY","RT"]),s=e=>{Array.from(e.children).forEach(e=>{n.has(e.tagName)?(Array.from(e.attributes).forEach(t=>e.removeAttribute(t.name)),"SPAN"===e.tagName&&(e.className="grammar-blank"),s(e)):e.replaceWith(document.createTextNode(e.textContent||""));});};return s(t.content),t.innerHTML;}
function cleanText(e,t=500){return"string"!=typeof e?"":e.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/[<>]/g,"").trim().slice(0,t);}
const CONTENT_KEY_ALIASES=Object.freeze(IROHA_DATA.decode("d017"));
function normalizeSRSData(e){const t={};return!e||"object"!=typeof e||Array.isArray(e)||Object.entries(e).slice(0,2e4).forEach(([e,n])=>{const s=cleanText(e,300);if(!s||!n||"object"!=typeof n||Array.isArray(n))
return;const r=Math.max(0,Math.min(60,Number.parseInt(n.interval,10)||0)),a=Math.max(0,Math.min(1e5,Number.parseInt(n.reps,10)||0)),i=Number(n.nextReviewDate),o=Math.max(0,Math.min(99,Number.parseInt(n.responseSamples,10)||0)),c=Math.max(0,Math.min(36e5,Number(n.avgResponseMs)||0)),l=Math.max(0,Math.min(36e5,Number(n.lastResponseMs)||0));t[s]={ef:Math.max(1.3,Math.min(3.5,Number(n.ef)||2.5)),interval:r,reps:a,lapses:Math.max(0,Math.min(1e5,Number.parseInt(n.lapses,10)||0)),successStreak:Math.max(0,Math.min(1e5,Number.parseInt(n.successStreak,10)||0)),lastQuality:Math.max(0,Math.min(5,Number.parseInt(n.lastQuality,10)||0)),nextReviewDate:Number.isFinite(i)&&i>0?i:Date.now(),lastStudied:cleanText(n.lastStudied,80)||null,lastReviewAt:Number.isFinite(Number(n.lastReviewAt))?Math.max(0,Number(n.lastReviewAt)):0,lastPracticeAt:Number.isFinite(Number(n.lastPracticeAt))?Math.max(0,Number(n.lastPracticeAt)):0,responseSamples:o,avgResponseMs:c,lastResponseMs:l},Object.hasOwn(n,"lastPracticeAt")||delete t[s].lastPracticeAt,Number.isFinite(Number(n.firstLearnedAt))&&Number(n.firstLearnedAt)>0&&(t[s].firstLearnedAt=Number(n.firstLearnedAt)),Number.isFinite(Number(n.masteredCheckAt))&&Number(n.masteredCheckAt)>0&&(t[s].masteredCheckAt=Number(n.masteredCheckAt));}),t;}
class SRSEngine{
constructor(){this.storageKey="jp_srs_v6";try{
this.data=JSON.parse(safeStorageGet(this.storageKey,"{}"));
}
catch(e){
this.data={};
}this.migrateContentAliases(),this.migrateAmbiguousWordSenseKeys(),this.migrateStableIdentityKeys(true),this.migrateRecords();}
migrateContentAliases(){Object.entries(CONTENT_KEY_ALIASES||{}).forEach(([e,t])=>{if(!(e&&t&&e!==t&&this.data&&this.data[e]))
return;const n=this.data[e],s=this.data[t];if(s){
const e=e=>1e5*Math.max(0,Number(e&&e.reps)||0)+100*Math.max(0,Number(e&&e.interval)||0)+Math.max(0,Number(e&&e.successStreak)||0);
e(n)>e(s)&&(this.data[t]=Object.assign({},s,n));
}
else
this.data[t]=n;delete this.data[e];});}
migrateAmbiguousWordSenseKeys(){if(!this.data||"object"!=typeof this.data)
return;const e=Date.now();let t=!1;Object.entries(LEGACY_AMBIGUOUS_WORD_MIGRATIONS||{}).forEach(([n,s])=>{const r=this.data[n];r&&"object"==typeof r&&((s||[]).forEach(t=>{t&&!this.data[t]&&(this.data[t]=Object.assign({},r,{interval:Math.min(1,Math.max(0,Number(r.interval)||0)),reps:Math.min(1,Math.max(0,Number(r.reps)||0)),successStreak:0,lastQuality:0,nextReviewDate:e}));}),delete this.data[n],t=!0);}),t&&(safeStorageSet("jp_srs_sense_migration_v1",JSON.stringify({version:1,migratedAt:new Date(e).toISOString()})),safeStorageSet(this.storageKey,JSON.stringify(this.data)));}
migrateStableIdentityKeys(deferPersist=false){this.data&&"object"==typeof this.data&&!Array.isArray(this.data)||(this.data={});const e=new Map,t=(t,n="srs")=>{const s=getLegacySRSKey(t,n),r=getSRSKey(t,n);s&&r&&s!==r&&(e.has(s)||e.set(s,new Set),e.get(s).add(r));};IROHA_IDENTITY.allCoreItems().forEach(e=>t(e,"srs"));try{
const e=(ConjugationDB.forms||[]).map(e=>e.id),n=(ConjugationDB.adjForms||[]).map(e=>e.id);
[...buildConjugationPool(e),...buildAdjPool(n)].forEach(e=>t(e,"conj"));
}
catch(e){}const n=e=>1e6*Math.max(0,Number(e&&e.reps)||0)+1e4*Math.max(0,Number(e&&e.interval)||0)+100*Math.max(0,Number(e&&e.successStreak)||0)+Math.max(0,Number(e&&e.lastQuality)||0),s=(e,t)=>{if(!e)
return Object.assign({},t);if(!t)
return Object.assign({},e);const s=n(t)>n(e)?t:e,r=s===t?e:t,a=Object.assign({},r,s);return a.lapses=Math.max(Number(e.lapses)||0,Number(t.lapses)||0),a.responseSamples=Math.max(Number(e.responseSamples)||0,Number(t.responseSamples)||0),a.avgResponseMs||(a.avgResponseMs=Number(e.avgResponseMs)||Number(t.avgResponseMs)||0),a.lastResponseMs||(a.lastResponseMs=Number(e.lastResponseMs)||Number(t.lastResponseMs)||0),a;};let r=0,a=0,i=0;for(const[t,n]of e.entries()){
if(!Object.prototype.hasOwnProperty.call(this.data,t))
continue;
const e=[...n];
e.length>1&&i++,e.forEach(n=>{Object.prototype.hasOwnProperty.call(this.data,n)&&a++;const r=e.length>1?Object.assign({},this.data[t],{interval:Math.min(1,Math.max(0,Number(this.data[t].interval)||0)),reps:Math.min(1,Math.max(0,Number(this.data[t].reps)||0)),successStreak:0,lastQuality:0,nextReviewDate:Date.now()}):this.data[t];this.data[n]=s(this.data[n],r);}),delete this.data[t],r++;
}const o=Object.entries(this.data).filter(([e])=>!/^(?:sid:|qid:)/.test(e));o.length&&safeStorageSet("jp_srs_legacy_unresolved_v1",JSON.stringify({version:1,archivedAt:new Date().toISOString(),rows:Object.fromEntries(o.slice(0,5e3))}));let c=null;try{
c=JSON.parse(safeStorageGet("jp_identity_migration_v1","null"));
}
catch(e){}return!r&&c&&1===Number(c.version)||safeStorageSet("jp_identity_migration_v1",JSON.stringify({version:1,migratedAt:new Date().toISOString(),srsMigrated:r,srsCollisions:a,srsAmbiguous:i,srsUnresolved:o.length})),deferPersist||safeStorageSet(this.storageKey,JSON.stringify(this.data)),{migrated:r,collisions:a,ambiguous:i,unresolved:o.length};}
migrateRecords(){const e=Date.now();Object.keys(this.data||{}).forEach(t=>{const n=this.data[t];if(!n||"object"!=typeof n)
return void delete this.data[t];n.ef=Number.isFinite(Number(n.ef))?Number(n.ef):2.5,n.interval=Math.max(0,Math.min(60,parseInt(n.interval,10)||0)),n.reps=Math.max(0,parseInt(n.reps,10)||0),n.lapses=Math.max(0,parseInt(n.lapses,10)||0),n.successStreak=Math.max(0,parseInt(n.successStreak,10)||0),n.nextReviewDate||(n.nextReviewDate=e);const s=Number(n.lastReviewAt),r=Number.isFinite(s)&&s>0?s+7776e6:e+7776e6;n.nextReviewDate=Math.min(Number(n.nextReviewDate)||e,r);}),safeStorageSet(this.storageKey,JSON.stringify(this.data));}
_planItem(e,t,n=Date.now()){const s=Math.max(1,Math.min(5,Number(t)||1)),r=this.data[e]||{ef:2.5,interval:0,reps:0,lapses:0,successStreak:0,lastStudied:null},a=Object.assign({lastPracticeAt:0},r),i=Math.max(0,Number(a.interval)||0),o=Math.max(0,Number(a.reps)||0);if(s>=3&&Number(r.nextReviewDate)>n&&o>0)
return{item:Object.assign({},r,{lastPracticeAt:n}),prevInterval:i,delayMs:Number(r.nextReviewDate)-n,earlyReview:!0};a.lastReviewAt=n,a.ef=Math.max(1.3,Math.min(3.2,Number(a.ef)||2.5)),a.lapses=Math.max(0,Number(a.lapses)||0),a.successStreak=Math.max(0,Number(a.successStreak)||0),a.lastQuality=s,a.lastStudied=new Date(n).toDateString();let c=0;return s<=1?(a.lapses+=1,a.successStreak=0,a.ef=Math.max(1.3,a.ef-0.2),i>=5||o>=3?(a.interval=Math.max(1,Math.round(0.35*Math.max(1,i))),a.reps=Math.max(1,Math.min(o,2)),c=18e5):(a.reps=0,a.interval=0,c=3e5)):2===s?(a.successStreak=0,a.ef=Math.max(1.3,a.ef-0.1),a.interval=i>=4?Math.max(1,Math.round(0.55*i)):0,a.reps=Math.max(0,Math.min(o,2)),c=i>=4?432e5:18e5):3===s?(a.ef=Math.max(1.35,a.ef-0.12),a.successStreak+=1,a.interval=0===o?1:1===o?2:Math.max(i+1,Math.round(1.3*Math.max(1,i))),a.reps=o+1,c=0===o?432e5:1===o?864e5:864e5*a.interval):s>=5?(a.ef=Math.min(3.2,a.ef+0.12),a.successStreak+=1,a.interval=0===o?3:1===o?7:2===o?15:3===o?30:Math.max(i+2,Math.round(Math.max(1,i)*a.ef*1.18)),a.reps=o+1,c=864e5*a.interval):(a.ef=Math.max(1.6,Math.min(3,a.ef)),a.successStreak+=1,a.interval=(()=>{const L=[1,2,4,7,14,21,30,45,60,90],easy=Number(r.lastQuality)>=4&&a.successStreak>=3,at=o<4?o:L.findIndex(e=>e>i);return L[Math.min(L.length-1,(at<0?L.length-1:at)+(easy?1:0))];})(),a.reps=o+1,c=864e5*a.interval),s>=3&&0===o&&0===i&&(a.interval=1,c=864e5),s>=3&&Number(r.lastQuality)>0&&Number(r.lastQuality)<3&&(Number(r.lapses)>0||o>0)&&(a.interval=1,a.reps=1,c=864e5),a.interval=Math.max(0,Math.min(90,Number(a.interval)||0)),c=Math.min(Math.max(6e4,c),7776e6),a.nextReviewDate=n+c,(()=>{
 if(s<4||c<14*864e5)return;
 const loads={},fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'});
 for(const [key,record] of Object.entries(this.data)){
  const at=Number(record.nextReviewDate);if(key===e||!Number.isFinite(at)||at<n)continue;
  const d=fmt.format(new Date(at));loads[d]=(loads[d]||0)+1;
 }
 c=window.IROHA_DAILY_PLAN_V2.spreadDelay({delay:c,quality:s,key:e,at:n,loads});
 a.interval=Math.max(1,Math.min(90,Math.round(c/864e5)));a.nextReviewDate=n+c;
 })(),{item:a,prevInterval:i,delayMs:c};}
formatPreviewDelay(e){const t=Math.max(1,Math.round(Number(e) / 6e4));if(t<60)
return`${t}분`;const n=Math.round(t/ 60);if(n<24)
return`${n}시간`;const s=Math.round(n/ 24);return`${Math.min(90,s)}일`;}
previewItem(e,t){return this.formatPreviewDelay(this._planItem(e,t,Date.now()).delayMs);}
isMastered(e){if(!e||"object"!=typeof e)
return!1;const t=Math.max(0,Number(e.interval)||0),n=Math.max(0,Number(e.successStreak)||0),s=Math.max(0,Number(e.reps)||0);return t>=30&&(n>=2||s>=4);}
recordResponseTime(e,t){const n=this.data[e],s=Math.max(0,Math.round(Number(t)||0));if(!n||!s)
return;const r=Math.max(0,Number(n.responseSamples)||0),a=Math.max(0,Number(n.avgResponseMs)||0),next={...n,lastResponseMs:s,responseSamples:Math.min(99,r+1),avgResponseMs:a?Math.round(0.8*a+0.2*s):s};
if(next.lastResponseMs===n.lastResponseMs&&next.responseSamples===n.responseSamples&&next.avgResponseMs===n.avgResponseMs)return true;
const data={...this.data,[e]:next};if(!safeStorageSet(this.storageKey,JSON.stringify(data)))return false;this.data=data;return true;}
updateItem(e,t,sentenceIndex){const n=this.isMastered(this.data[e]),s=this._planItem(e,t,Date.now());
if(sentenceIndex===0||sentenceIndex===1){
 s.item.sentenceReviewIndex=sentenceIndex;
 s.item.sentenceReviewFollowup=sentenceIndex===0&&Number(t)>=3;
}
const r=Object.assign({},this.data,{[e]:s.item});if(!safeStorageSet(this.storageKey,JSON.stringify(r))){
const e=new Error("복습 기록을 저장하지 못했어요. 저장 공간을 확인하고 다시 평가해 주세요.");
throw e.name="IROHAStorageError",e;
}return this.data=r,!n&&this.isMastered(s.item);}
}
class MediaEngine{
constructor(){if(this.synth="undefined"!=typeof window&&window.speechSynthesis?window.speechSynthesis:null,this.voices=[],this.isInitialized=!1,this.unlocked=!1,this.selectedVoiceURI=safeStorageGet("jp_voice_uri",""),this.isIOS="undefined"!=typeof navigator&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||"MacIntel"===navigator.platform&&navigator.maxTouchPoints>1),!this.synth)
return;this.loadVoices(),void 0!==this.synth.onvoiceschanged&&(this.synth.onvoiceschanged=()=>{this.loadVoices(),this._jaVoice=void 0,window.app&&"function"==typeof window.app.renderVoiceOptions&&window.app.renderVoiceOptions();});let e=0;const t=setInterval(()=>{this.loadVoices(),e++,(this.voices.length>0||e>10)&&clearInterval(t);},250);this._installUnlock();}
_installUnlock(){if(!this.synth)
return;const e=()=>{if(!this.unlocked)
try{
const e=new SpeechSynthesisUtterance("");
e.volume=0,e.rate=1,this.synth.speak(e),this.synth.cancel(),this.loadVoices(),this.unlocked=!0;
}
catch{}};["touchend","touchstart","click","pointerdown"].forEach(t=>{document.addEventListener(t,e,{once:!1,passive:!0});});}
loadVoices(){if(!this.synth)
return;let e=[];try{
e=this.synth.getVoices()||[];
}
catch{}this.voices=e,this.isInitialized=e.length>0,this._jaVoice=void 0;}
getJapaneseVoices(){return 0===this.voices.length&&this.loadVoices(),this.voices.filter(e=>/^ja(?:[-_]|$)/i.test(e.lang||"")).sort((e,t)=>(e.name||"").localeCompare(t.name||"","ja"));}
setJapaneseVoice(e){this.selectedVoiceURI=e||"",this._jaVoice=void 0,safeStorageSet("jp_voice_uri",this.selectedVoiceURI);}
pickJaVoice(){if(!this.synth)
return null;if(void 0!==this._jaVoice)
return this._jaVoice;0===this.voices.length&&this.loadVoices();const e=this.getJapaneseVoices();if(this.selectedVoiceURI){
const t=e.find(e=>e.voiceURI===this.selectedVoiceURI||e.name===this.selectedVoiceURI);
if(t)
return this._jaVoice=t,t;
}const t=e=>{const t=(e.name||"").toLowerCase();let n=0;return t.includes("premium")&&(n+=10),t.includes("enhanced")&&(n+=9),t.includes("siri")&&(n+=8),t.includes("neural")&&(n+=7),t.includes("natural")&&(n+=7),(t.includes("kyoko")||t.includes("otoya")||t.includes("o-ren")||t.includes("nanami"))&&(n+=5),t.includes("google")&&(n+=4),!1===e.localService&&(n+=3),n;};return e.sort((e,n)=>t(n)-t(e)),this._jaVoice=e[0]||null,this._jaVoice;}
}
Object.defineProperties(MediaEngine.prototype,{
speak:{value:undefined,writable:true,configurable:true},
stop:{value:undefined,writable:true,configurable:true}
});
const IROHA_BACKUP_JSON_KEYS=new Set(["jp_srs_v6","jp_skill_v1","jp_wrongnote","jp_active_ch","jp_quick_stats_v1","jp_growth_v1","jp_daily_activity_v1","jp_study_days_v1","jp_weak_streak_v1","jp_weak_escape_v1","jp_recent_served_v2","jp_daily_round_counts_v2","jp_vocab_round_state_v3","jp_daily40_known_today_v1","jp_daily40_session_v1","jp_smart_daily_v1","jp_smart_daily_session_v1","jp_srs_sense_migration_v1","jp_skill_legacy_ambiguous_v1","jp_identity_migration_v1","jp_srs_legacy_unresolved_v1","jp_skill_legacy_unresolved_v2","jp_content_inventory_v1","jp_fresh_content_batches_v1","jp_weak_rescue_schedule_v1","jp_word_check_v1","jp_word_check_preferences_v1"]);
/* Restore performance and rollback hardening: 2026-11-11 */
class BackupManager{
constructor(e){this.app=e;}
validateStorageSnapshot(e,t={}){const n=!!t.allowEmpty;if(!e||"object"!=typeof e||Array.isArray(e))
throw new Error("학습 기록의 형식이 올바르지 않습니다.");const s=Object.entries(e);if(s.length>500)
throw new Error("학습 기록 항목 수가 비정상적으로 많습니다.");const r={};let a=0;for(const[e,n]of s)
if("string"==typeof e&&e.startsWith("jp_")&&!e.startsWith("jp_restore_probe_")){
if("string"!=typeof n)
throw new Error(`저장 항목 형식 오류: ${e}`);
if(n.length>5242880)
throw new Error(`저장 항목이 너무 큽니다: ${e}`);
if(a+=e.length+n.length,a>12582912)
throw new Error("학습 기록 크기가 허용 범위를 초과했습니다.");
if(IROHA_BACKUP_JSON_KEYS.has(e)&&n.trim()){
let s;
try{
s=JSON.parse(n);
}
catch(t){
throw new Error(`손상된 JSON 저장 항목: ${e}`);
}
if("jp_srs_v6"===e){
if(!s||"object"!=typeof s||Array.isArray(s))
throw new Error("SRS 저장 구조가 올바르지 않습니다.");
const e=Object.entries(s);
if(e.length>2e4||e.some(([e,t])=>!e||!t||"object"!=typeof t||Array.isArray(t)))
throw new Error("SRS 학습 기록이 손상되었습니다.");
}
if("jp_skill_v1"===e){
if(!s||"object"!=typeof s||Array.isArray(s))
throw new Error("숙련도 저장 구조가 올바르지 않습니다.");
const e=Object.entries(s);
if(e.length>2e4||e.some(([e,t])=>!e||!t||"object"!=typeof t||Array.isArray(t)))
throw new Error("숙련도 기록이 손상되었습니다.");
}
if("jp_wrongnote"===e&&(!s||"object"!=typeof s||!Array.isArray(s.items)||s.items.length>1e4))
throw new Error("오답 기록 저장 구조가 올바르지 않습니다.");
if(["jp_growth_v1","jp_study_days_v1","jp_weak_escape_v1","jp_recent_served_v2"].includes(e)&&!Array.isArray(s))
throw new Error(`목록형 저장 구조가 올바르지 않습니다: ${e}`);
if("jp_active_ch"===e&&!Array.isArray(s))
throw new Error("학습 범위 저장 구조가 올바르지 않습니다.");
if("jp_content_inventory_v1"===e&&(!s||"object"!=typeof s||!Array.isArray(s.keys)||s.keys.length>1e4))
throw new Error("콘텐츠 기준선 저장 구조가 올바르지 않습니다.");
if("jp_fresh_content_batches_v1"===e&&(!s||"object"!=typeof s||!Array.isArray(s.batches)||s.batches.length>64))
throw new Error("신규 수업 복습 저장 구조가 올바르지 않습니다.");
}
r[e]=n;
}if(!n&&!Object.keys(r).length)
throw new Error("학습 기록이 비어 있습니다.");return r;}
normalizeWrongNote(e,t=!0){let n=e;if("string"==typeof n)
try{
n=JSON.parse(n);
}
catch(e){
n=null;
}const s={date:t?this.app._todayStr():cleanText(n&&n.date,30)||this.app._todayStr(),items:[]};if(!n||"object"!=typeof n||!Array.isArray(n.items))
return s;const r=new Set(["srs","particle","grammar","cloze","confuse","conj","advanced","examvocab"]);return n.items.slice(0,1e4).forEach(e=>{if(!e||"object"!=typeof e||Array.isArray(e))
return;const t=r.has(e._qmode)?e._qmode:"srs",n={type:cleanText(e.type,30),ch:Number(e.ch)||null,contentId:cleanText(e.contentId,160),studyId:cleanText(e.studyId,160),questionId:cleanText(e.questionId,240),skillId:cleanText(e.skillId,240),sceneId:cleanText(e.sceneId,160),q:cleanText(e.q,500),qBlank:cleanText(e.qBlank,1200),j:cleanText(e.j,500),h:cleanText(e.h,500),a:cleanText(e.a,500),m:cleanText(e.m,500),full:cleanText(e.full,500),formId:cleanText(e.formId,50),formLabel:cleanText(e.formLabel,100),baseH:cleanText(e.baseH,200),_gmContentVersion:Number(e._gmContentVersion)||0,qReading:cleanText(e.qReading,1e3),optionReadings:e.optionReadings&&"object"==typeof e.optionReadings?Object.fromEntries(Object.entries(e.optionReadings).slice(0,100).map(([e,t])=>[cleanText(e,500),cleanText(t,500)])):{},explanation:cleanText(e.explanation,1e3),exampleJ:cleanText(e.exampleJ,500),exampleH:cleanText(e.exampleH,500),exampleK:cleanText(e.exampleK,500),_gmKey:cleanText(e._gmKey,240),_gmStage:cleanText(e._gmStage,100),group:Number(e.group)||null,adjType:cleanText(e.adjType,20),isAdj:!!e.isAdj,vocabType:cleanText(e.vocabType,30),advType:cleanText(e.advType,30),target:cleanText(e.target,200),targetIndex:Number.isFinite(Number(e.targetIndex))?Number(e.targetIndex):null,desc:cleanText(e.desc,500),pair:cleanText(e.pair,100),_qmode:t};if(!n.q&&!n.j)
return;Array.isArray(e.opts)&&(n.opts=e.opts.map(e=>cleanText(e,200)).filter(Boolean).slice(0,8)),Array.isArray(e.options)&&(n.options=e.options.map(e=>cleanText(e,200)).filter(Boolean).slice(0,8));const a=IROHA_IDENTITY.sourceFor(n);n.contentId=n.contentId||cleanText(a&&a.contentId,160),n.studyId=n.studyId||cleanText(a&&a.studyId,160),n.sceneId=n.sceneId||cleanText(a&&a.sceneId,160),n.questionId=n.questionId||cleanText(IROHA_IDENTITY.questionId(n,t),240);const i="conj"===t?"conj":"particle"===t?"particle":"advanced"===t?"reading":"examvocab"===t?"meaning":["grammar","cloze","confuse"].includes(t)?"grammar":"sentence"===n.type||"dialogue"===n.type?"recall":"meaning";n.skillId=n.skillId||cleanText(IROHA_IDENTITY.skillId(n,i),240),s.items.push(n);}),s;}
captureStorageSnapshot(){const e={};try{
for(let t=0;t<window.IROHA_SESSION_STORAGE.length;t++){
const n=window.IROHA_SESSION_STORAGE.key(t);
if(!n||!n.startsWith("jp_"))
continue;
const s=window.IROHA_STORAGE.getItem(n);
null!==s&&(e[n]=s);
}
}
catch(e){
throw new Error("학습 기록을 읽지 못했어요. 다시 시도해 주세요.");
}return e;}
}
class ListeningManager{
constructor(e){this.app=e,this.state=null;}
loadListening(){this.app.stopAllAudio();const e=this.state;if(!e||e.idx>=e.queue.length)
return void this.finishListening();const t=e.queue[e.idx];this.app.noteServed(t,"listen"),e.answered=!1,document.getElementById("screen-listening").classList.remove("answered"),document.getElementById("listenProgress").textContent=e.mock?`JPT형 청해 · ${e.idx+1} / ${e.queue.length}` :`${e.idx+1} / ${e.queue.length}${t.ch?" · "+t.ch+"장":""}`,document.getElementById("listenScore").textContent=e.mock?`응답 ${e.idx}/${e.queue.length}` :`정답 ${e.correct}`,document.getElementById("listenProgFill").style.width=e.idx/ e.queue.length*100+"%",document.getElementById("listenScript").style.display="none",document.getElementById("listenNext").style.display="none",document.querySelectorAll(".listen-speed button").forEach(t=>{t.classList.toggle("active",Math.abs(parseFloat(t.dataset.rate)-e.rate)<0.01);});const n=this.app.pickMeaningDistractors(t.m,(e.optionRows||[]).filter(e=>e.m!==t.m),3,{source:t,mode:e.mock?"mock-listen":"listen"}),s=this.app.shuffle([t.m,...n]),r=document.getElementById("listenOptions");r.innerHTML="",s.forEach(e=>{const t=document.createElement("button");t.type="button",t.className="listen-opt",t.textContent=e,t._listenValue=e,t.onclick=()=>this.answerListening(t,e),r.appendChild(t);});const a=e.idx;this._playTimer=setTimeout(()=>{this.state===e&&e.idx===a&&!e.answered&&!document.hidden&&document.getElementById("screen-listening")?.classList.contains("active")&&this.playListening();},3000);}
playListening(){clearTimeout(this._playTimer),clearTimeout(this._answerTTSTimer);const e=this.state;return!document.hidden&&document.getElementById("screen-listening")?.classList.contains("active")&&e&&e.queue[e.idx]?this.app.media.speak(e.queue[e.idx].h||e.queue[e.idx].j,e.rate):Promise.resolve({ok:!1,reason:"inactive"});}
setListeningRate(e){if(this.state){
this.state.rate=e;
try{
window.IROHA_STORAGE.setItem("jp_listen_rate",String(e));
}
catch{}
document.querySelectorAll(".listen-speed button").forEach(t=>{t.classList.toggle("active",Math.abs(parseFloat(t.dataset.rate)-e)<0.01);}),this.playListening();
}}
answerListening(e,t){const n=this.state;if(!n)
return;const s=n.queue[n.idx];if(!s)
return;if(n.mock)
return n.answered=!0,n.mockSelectedValue=t,document.getElementById("screen-listening").classList.add("answered"),document.querySelectorAll("#listenOptions .listen-opt").forEach(e=>{e.disabled=!1,e.classList.remove("exam-picked");}),e.classList.add("exam-picked"),document.getElementById("listenScore").textContent=`응답 ${n.idx+1}/${n.queue.length}`,document.getElementById("listenScript").style.display="none",document.getElementById("listenNext").style.display="flex",void(document.getElementById("listenNext").textContent="다음 문제");if(n.answered)
return;n.answered=!0,document.getElementById("screen-listening").classList.add("answered");const r=t===s.m;r&&n.correct++,this.app.recordSkill(s.j,"listen",r),document.querySelectorAll("#listenOptions .listen-opt").forEach(e=>{e.disabled=!0;}),e.classList.add(r?"correct":"wrong"),document.querySelectorAll("#listenOptions .listen-opt").forEach(e=>{e._listenValue===s.m&&e.classList.add("correct");}),document.getElementById("listenScore").textContent=`정답 ${n.correct}`;const a={type:"dialogue",ch:s.ch,q:s.j,h:s.h,a:s.m,m:s.m};r?this.app.removeWrongNoteItem(a,"srs"):this.app.addWrongNote(a,"srs"),document.getElementById("listenScriptJa").innerHTML=furigana(s.j,s.h),document.getElementById("listenScriptH").textContent=s.h,document.getElementById("listenScriptKo").textContent=s.m,document.getElementById("listenScript").style.display="block",document.getElementById("listenNext").style.display="flex",this._answerTTSTimer=setTimeout(()=>{this.state===n&&n.queue[n.idx]===s&&n.answered&&!document.hidden&&document.getElementById("screen-listening").classList.contains("active")&&this.app.media.speak(s.h||s.j,n.rate);},3000);}
nextListening(){const e=this.state;if(e&&e.answered){
if(e.mock){
const t=e.queue[e.idx],n=e.mockSelectedValue===t.m;
n&&e.correct++,this.app.recordSkill(t.j,"listen",n);
const s={type:"dialogue",ch:t.ch,q:t.j,h:t.h,a:t.m,m:t.m};
n?this.app.removeWrongNoteItem(s,"srs"):(this.app.addWrongNote(s,"srs"),this.app.mockState&&Array.isArray(this.app.mockState.wrongItems)&&this.app.mockState.wrongItems.push({kind:"listen",ch:Number(t.ch)||0,q:t.j,a:t.m})),e.mockSelectedValue=null;
}
e.idx++,this.loadListening();
}}
finishListening(){const e=this.state;if(!e)
return;if(e.mock)
return this.app.mockState.listenCorrect=e.correct,this.app.mockState.listenTotal=e.queue.length,this.app.mockState.listenFinished=!0,this.app.mockState.breakdown.listen={correct:e.correct,total:e.queue.length},void this.app.start("review",this.app.mockState&&this.app.mockState.reviewTarget||30);const t=e.queue.length,n=t?Math.round(e.correct/ t*100):0;try{
window.IROHA_STORAGE.setItem("jp_listen_last",JSON.stringify({date:new Date().toDateString(),correct:e.correct,total:t}));
}
catch{}this.app.hideMockReport(),document.getElementById("completeTotal").textContent=t,document.getElementById("completeEmoji").textContent=n>=80?"✓":"🎧",document.getElementById("completeTitle").textContent=`사운드 퀘스트 ${e.correct} / ${t}`,document.getElementById("completeSub").textContent=`${n}% 정답 · 틀린 문장은 대본을 보고 다시 들어보세요`,document.getElementById("complete-overlay").style.display="flex";}
}
window.IROHA_APPLICATION=(()=>{
'use strict';
class SessionService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
getStage(e){const t=this.context.srs.data[this.actions.getItemKey(e,"srs")],n=t?t.reps:0;return n<=1?0:n<=3||["sentence","dialogue"].includes(e.type)?1:2;}
nextQuestion(){
const $platform=this.platform;
const e=this.context.state.idx;this.actions.evaluate(this.context.pendingQuality),this.context.state.idx>e&&($platform.document.getElementById("btnNext").style.display="none");}
getWeekendKey(e=new this.platform.Date){
const $platform=this.platform;
const t=new $platform.Date(e),n=t.getDay();return 0!==n&&6!==n?"":(t.setHours(0,0,0,0),0===n&&t.setDate(t.getDate()-1),`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`);}
markMockWeekendDone(e=new this.platform.Date,t=null){
const $data=this.data;
const $platform=this.platform;
const n=this.actions.getWeekendKey(e);n&&(0,$data.safeStorageSet)("jp_mock_week_done_v2",JSON.stringify({key:n,completedAt:$platform.Date.now(),estimate:t&&Number(t.estimate)||0}));}
cancelMockSession(){if(!this.context.mockState)
return;const e=Array.isArray(this.context.mockState.prevActiveChapters)?this.context.mockState.prevActiveChapters:null;this.context.mockState=null,e&&e.length&&(this.context.activeChapters=new Set(e)),this.context.listening&&this.context.listening.state&&this.context.listening.state.mock&&(this.context.listening.state=null),this.actions.syncFuriganaUI();}
goPreviousFromComplete(e=!1){
const $platform=this.platform;
const t=$platform.document.getElementById("complete-overlay");t&&(t.style.display="none"),this.actions.hideMockReport(),"function"==typeof this.context.renderDailyFinishReport&&this.actions.renderDailyFinishReport(!1);const n=$platform.document.querySelector(".screen.active"),s=n?n.id.replace("screen-",""):"",r=new Set(["study","listening"]);if(!r.has(s))
return;this.context.media&&this.context.media.stop(),this.context.state.queue=[],this.context.state.idx=0,this.context.state.sessionKind="",this.context.state.baseMode=null,this.context.state.fromWrongNote=!1;const a=$platform.document.getElementById("screen-study");a&&a.classList.remove("lowcheck-mode","lowcheck-revealed"),this.context.isEvaluating=!1,this.context.listening&&this.context.listening.state&&(this.context.listening.state=null);let i=-1;for(let e=this.context.screenStack.length-1;e>=0;e--){
const t=this.context.screenStack[e];
if(t&&!r.has(t.screen)){
i=e;
break;
}
}const o=t=>{const n=e?1:0,s=Math.max(0,t-n);s>0&&(this.context.navDepth=Math.max(0,this.context.navDepth-s),this.context._suppressNextPopstate=!0,$platform.setTimeout(()=>{try{
$platform.history.go(-s);
}
catch(e){
this.context._suppressNextPopstate=!1;
}},0));};if(i>=0){
const e=this.context.screenStack[i],t=this.context.screenStack.length-i;
return this.context.screenStack=this.context.screenStack.slice(0,i),o(t),this.actions.switchScreen(e.screen),"zen"===e.screen&&this.actions.renderZenHome(),e.callback&&e.callback(),void this.actions.updateDashboard();
}const c=this.context.navDepth+(e?1:0),l=Math.min(c,Math.max(1,this.context.screenStack.length));this.context.screenStack=[],o(l),this.context.navDepth=0,this.actions.switchScreen("zen"),this.actions.renderZenHome(),this.actions.updateDashboard();}
start(e,t=null){
const $data=this.data;
const $platform=this.platform;
const n=$platform.document.getElementById("screen-study");n&&n.classList.remove("lowcheck-mode","lowcheck-revealed"),this.context.mockState&&"review"!==e&&this.actions.cancelMockSession();const s=!!this.context._startingLowStudy;this.context.state.sessionKind=s?"lowstudy":this.context._startingToday?"today":"",this.context._startingToday=!1,this.context._startingLowStudy=!1;const r=s?[...$data.CoreDB.chapters]:[...this.context.activeChapters];if(0===r.length)
return void this.actions.showToast("학습할 챕터를 먼저 선택해 주세요 👆");this.context.state.mode=e,this.context.state.fromWrongNote=!1,this.context.state.baseMode=null,this.context.state.queue=[],this.context.state.idx=0,this.context.state.progressPct=0,this.context.isEvaluating=!1;let a=Number(t||10)||10,i=this.actions.getUnifiedPool(r);if("conj"===e){
const e=this.actions.getUnlockedForms(),t=e.filter(e=>!e.startsWith("a_")),n=e.filter(e=>e.startsWith("a_")),s=[...(0,$data.buildConjugationPool)(t),...(0,$data.buildAdjPool)(n)].filter(e=>r.includes(this.actions.itemChapter(e)));
if(0===s.length)
return void this.actions.showToast("동사가 없어요.");
this.context.state.queue=this.actions.pickTrainingQueue(s,a,"conj",{purpose:"practice"});
}
else if("particle"===e){
const e=this.actions.buildParticlePool(r);
if(0===e.length)
return void this.actions.showToast("이 장에서는 조사 문제를 만들 수 없어요.");
this.context.state.queue=this.actions.pickTrainingQueue(e,a,"particle",{purpose:"practice"});
}
else if("grammar"===e){
const e=this.actions.buildGrammarPool(r);
if(0===e.length)
return void this.actions.showToast("이 장에서는 문법 빈칸 문제를 만들 수 없어요.");
this.context.state.queue=this.actions.pickTrainingQueue(e,a,"grammar",{purpose:"practice"});
}
else if("cloze"===e){
const e=this.actions.buildClozePool(r);
if(0===e.length)
return void this.actions.showToast("이 장에서는 빈칸 문제를 만들 수 없어요.");
this.context.state.queue=this.actions.pickTrainingQueue(e,a,"cloze",{purpose:"practice"});
}
else if("confuse"===e){
const e=this.actions.buildConfusePool(r);
if(0===e.length)
return void this.actions.showToast("비교 퀴즈가 없어요.");
this.context.state.queue=this.actions.pickTrainingQueue(e,a,"confuse",{purpose:"practice"});
}
else if("mix"===e){
const e=this.actions.buildMixedQueue(r,a,"practice");
if(0===e.length)
return void this.actions.showToast("낼 문제가 없어요.");
this.context.state.queue=e,this.context.state.baseMode="mix";
}
else if("review"===e){
this.context.mockState&&(this.context.mockState.reviewStarted=!0);
const e=this.context.mockState?this.actions.buildWeekendExamQueue(r,a):this.actions.buildStoryQueue(r,a,"practice");
if(0===e.length)
return void this.actions.showToast("복습할 문법·독해 문제가 없어요.");
this.context.state.queue=e,this.context.state.baseMode="review";
}
else if("srs"===e){
if("lowstudy"===this.context.state.sessionKind)
this.context.state.queue=this.actions.buildLowStudyQueue(i,a);
else{
this.context.state.queue=this.actions.buildSRSQueue(i,a,this.context.sessionNewCap);
const e=this.actions.buildParticlePool(r);
if(e.length>0&&this.context.state.queue.length>=5){
const t=Math.max(1,Math.round(0.12*this.context.state.queue.length)),n=this.actions.pickTrainingQueue(e,t,"particle",{purpose:"practice"}).map(e=>Object.assign({},e,{_qmode:"particle"})),s=this.context.state.queue.map((e,t)=>({it:e,idx:t})).filter(e=>e.idx>0&&!!this.context.srs.data[(0,$data.getSRSKey)(e.it,"srs")]).map(e=>e.idx);
this.actions.shuffle(s),this.context.state.queue.forEach(e=>{e._qmode||(e._qmode="srs");}),n.slice(0,s.length).forEach((e,t)=>{this.context.state.queue.splice(s[t],1,e);}),this.context.state.baseMode="mix";
}
}
}
else
this.context.state.queue=this.actions.pickTrainingQueue(i,a,e||"practice",{purpose:"practice"});0!==this.context.state.queue.length?(this.actions.pushNav(),this.actions.switchScreen("study"),this.actions.loadQuestion()):this.actions.showToast("학습할 내용이 없어요.");}
resolveQuestionMode(e,t="srs"){const n=["particle","grammar","cloze","confuse","advanced","examvocab","conj"];if(e&&["word","sentence","dialogue"].includes(e.type))
return"srs";if(e&&n.includes(e.type))
return e.type;const s=e&&"conjugation"===e._qmode?"conj":e&&e._qmode;return n.includes(s)||"srs"===s?s:n.includes(t)||"srs"===t?t:"srs";}
normalizeStudyQuestion(e,t="srs"){
const $data=this.data;
if(!e||"object"!=typeof e)
return null;const n=e=>"string"==typeof e&&e.trim()&&!/undefined|\[object Object\]|\bNaN\b/.test(e);let s=Object.assign({},e);const r=this.actions.resolveQuestionMode(s,t);if(!n(s.q)||!n(s.a)||["grammar","cloze","confuse","particle"].includes(r)&&!n(s.full)){
let t=null;
if("srs"===r){
const e=$data.IROHA_IDENTITY.allCoreItems().filter(e=>!(s.ch&&Number(e.ch)!==Number(s.ch)||s.type&&e.type!==s.type));
t=e.find(e=>s.contentId&&e.contentId===s.contentId)||e.find(e=>s.studyId&&e.studyId===s.studyId)||e.find(e=>n(s.q)&&e.q===s.q);
}
else
try{
t=this.actions.rehydrateWrongNoteItem(Object.assign({},s,{_qmode:r}));
}
catch(e){}
if(t){
for(const e of["q","a","h","m","full","formId","formLabel","baseH"])
!n(s[e])&&n(t[e])&&(s[e]=t[e]);
for(const e of["opts","options","group","isAdj"])
null==s[e]&&null!=t[e]&&(s[e]=t[e]);
}
}if("srs"===r&&!n(s.a)&&n(s.m)&&(s.a=s.m),!n(s.q)||!n(s.a)||["grammar","cloze","confuse","particle"].includes(r)&&!n(s.full))
return null;s._qmode=r,s.h=n(s.h)?s.h:"",s.m=n(s.m)?s.m:"srs"===r?s.a:"";for(const e of["opts","options"])
Array.isArray(s[e])&&(s[e]=[...new Set(s[e].filter(n))],s[e].includes(s.a)||s[e].unshift(s.a),s[e].length<2&&delete s[e]);return s;}
_baseLoadQuestion(){
const $platform=this.platform;
if(!this.context.state.queue||0===this.context.state.queue.length)
return;
if(this.context.state.idx>=this.context.state.queue.length)
return void this.actions.showCompleteScreen();
const e=this.context.state.queue[this.context.state.idx],t=this.actions.normalizeStudyQuestion(e,this.context.state.mode);
if(this.context.state._answerReady=!1,this.context.pendingQuality=null,!t)
return this.context.media&&this.context.media.stop(),this.actions.switchScreen("zen"),void this.actions.showToast("이 문항의 정답 데이터를 복원하지 못했어요. 학습 기록은 바꾸지 않았어요.",4e3);
this.context.state.queue[this.context.state.idx]=t,this.context.state.mode=t._qmode,$platform.clearTimeout(this.context._optHideTimer),$platform.clearTimeout(this.context._optHideTimer2);
this.actions._resetStudyOptions(),"mix"!==this.context.state.baseMode&&"review"!==this.context.state.baseMode||!t._qmode||(this.context.state.mode=t._qmode);
const s=this.context.state.mode;
"srs"===s?(this.context._recallShownAt="undefined"!=typeof $platform.performance&&$platform.performance.now?$platform.performance.now():$platform.Date.now(),this.context._recallResponseMs=null):(this.context._recallShownAt=null,this.context._recallResponseMs=null);
const r=this.actions.isMockExamActive();
this.actions._presentStudyTheme();
this.actions.registerNewExposure(t),this.actions.noteServed(t,s);
this.actions._presentStudyFrame(t,s,r);
this.actions._presentStudyBody(t,s,r);
this.actions._scheduleStudyLayout();
}
_buildSRSQueueCore(e,t=20,n=null){
const $data=this.data;
const $platform=this.platform;
const s=$platform.Date.now(),r=[],a=[];(e||[]).forEach(e=>{const t=this.context.srs.data[(0,$data.getSRSKey)(e,"srs")];t?Number(t.nextReviewDate)<=s&&r.push(e):a.push(e);});const i=null===n?this.actions.getNewCap():Math.max(0,Number(n)||0),o=Math.max(0,i-this.context.todayNewCount);let c=0.28;r.length>=3*t?c=0.1:r.length>=1.5*t?c=0.15:r.length>=t&&(c=0.2);const l=this.actions.getGrowthBalanceChapters(!1).length?Math.min(t,this.actions.getGrowthBalanceSlotCount(t)):0,d=this.actions.pickGrowthBalancedItems(e,l,Math.min(o,l)),u=new Set(d.map(e=>this.actions.studyBaseKey(e))),h=d.filter(e=>!this.context.srs.data[(0,$data.getSRSKey)(e,"srs")]).length,m=a.filter(e=>!u.has(this.actions.studyBaseKey(e))),p=r.filter(e=>!u.has(this.actions.studyBaseKey(e))),g=Math.min(o,a.length,Math.max(0,Math.ceil(t*c))),y=Math.max(0,Math.min(m.length,g-h)),f=this.actions.pickTrainingQueue(m,y,"srs-new",{purpose:"practice"});f.forEach(e=>u.add(this.actions.studyBaseKey(e)));const b=Math.max(0,t-d.length),w=Math.max(0,b-f.length),v=this.actions.pickTrainingQueue(p.filter(e=>!u.has(this.actions.studyBaseKey(e))),w,"srs",{purpose:"today"});v.forEach(e=>u.add(this.actions.studyBaseKey(e)));let _=this.actions._interleaveQueues(v,f,b),S=this.actions._interleaveQueues(_,d,t);if(S.length<t){
const n=new Set(S.map(e=>this.actions.studyBaseKey(e))),s=(e||[]).filter(e=>!n.has(this.actions.studyBaseKey(e))),r=this.actions.pickTrainingQueue(s,t-S.length,"srs-fill",{purpose:"practice"});
S=S.concat(r);
}return S.slice(0,t);}

}
class QuestionsService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
_mockRows(e){
const $data=this.data;
const t=new Set(e||[]),n=[],s=new Set,r=(e,r,a,i)=>{if(!t.has(e)||!r||!i)
return;const o=this.actions._normStudyText(r);o&&!s.has(o)&&(s.add(o),n.push({ch:e,j:r,h:a||"",m:i}));};return(0,$data.getExerciseSentenceRows)(t).forEach(e=>r(e.ch,e.ex_j,e.ex_h,e.ex_m)),$data.CoreDB.dialogue.forEach(e=>e.lines.forEach(t=>r(e.ch,t.j,t.h,t.m))),n;}
_similarDistractors(e,t,n,s=3){const r=String(t[n]||""),a=e.filter(e=>e!==t&&e[n]&&e[n]!==r);if("m"===n)
return this.actions.pickMeaningDistractors(r,a,s,{source:t,mode:"advanced-meaning"});const i=e=>{const s=String(e[n]||""),a=String(r||"");let i=Math.max(-5,6-0.45*Math.abs([...s].length-[...a].length));const o=a.replace(/[。！？!?\s]/g,""),c=s.replace(/[。！？!?\s]/g,"");o.slice(-4)&&o.slice(-4)===c.slice(-4)&&(i+=5),t.ch===e.ch&&(i+=2);const l=new Set([...o]);let d=0;return[...new Set([...c])].forEach(e=>{l.has(e)&&d++;}),i+=Math.min(5,0.35*d),i+0.25*Math.random();},o=a.map(e=>({x:e,score:i(e)})).sort((e,t)=>t.score-e.score).map(e=>e.x),c=[];for(const e of o){
const t=String(e[n]||"");
if(t&&!c.includes(t)&&c.push(t),c.length>=s)
break;
}return c;}
buildAdvancedPool(e){const t=this.actions._mockRows(e),n=[];return t.forEach((e,s)=>{if(s%2==0){
const s=this.actions._similarDistractors(t,e,"m",3);
3===s.length&&n.push({type:"advanced",ch:e.ch,_qmode:"advanced",advType:"meaning",q:e.j,h:e.h,a:e.m,opts:[e.m,...s],full:e.j,m:e.m,desc:"문장 전체 의미 판단"});
}
else{
const s=this.actions.pickJapaneseDistractors(e.j,t.filter(t=>t!==e),3,{source:e,mode:"advanced-reverse"});
3===s.length&&n.push({type:"advanced",ch:e.ch,_qmode:"advanced",advType:"reverse",q:e.m,h:"",a:e.j,opts:[e.j,...s],full:e.j,m:e.m,desc:"한국어 문맥에 맞는 일본어 문장 선택"});
}}),n;}
buildExamVocabPool(e){
const $data=this.data;
const t=new Set(e||[...this.context.activeChapters]),n=$data.CoreDB.master.filter(e=>t.has(e.ch)&&"word"===e.type&&this.actions._isEligibleQuizLexeme(e)),s=[],r=new Set,a=(e,t)=>this.actions.getQuizMeaningText(e,t),i=e=>e&&e.length<=80&&!/\n/.test(e),o=n.filter(e=>/[一-龯々]/.test(e.k)&&e.h&&e.h!==e.k&&/^[ぁ-んァ-ンー\s]+$/.test(e.h));o.forEach(e=>{const t=this.actions.pickReadingDistractors(e,o.filter(t=>t!==e),3);3===t.length&&s.push({type:"examvocab",ch:e.ch,_qmode:"examvocab",vocabType:"reading",q:e.k,a:e.h,opts:[e.h,...t],full:e.k,h:e.h,m:e.m,target:e.k,desc:"한자 읽기"});});const c=this.actions._mockRows(e);return n.forEach(e=>{const t=a(e,e.m);if(!i(t))
return;const o=c.find(t=>t.ch===e.ch&&this.actions._findQuizTermIndex(t.j,e.k)>=0&&this.actions._isStrongClozeContext(t.j,e.k,this.actions._findQuizTermIndex(t.j,e.k)));if(!o)
return;const l=this.actions._findQuizTermIndex(o.j,e.k),d=this.actions._clozeLexClass(e.k),u=n.filter(t=>t!==e&&this.actions._clozeLexClass(t.k)===d&&i(a(t,t.m))).map(e=>({m:a(e,e.m),ch:e.ch,q:e.k,h:e.h})),h=n.filter(t=>t!==e&&i(a(t,t.m))).map(e=>({m:a(e,e.m),ch:e.ch,q:e.k,h:e.h})),m=u.length>=3?u:u.concat(h),p=this.actions.pickMeaningDistractors(t,m,3,{source:{ch:e.ch,q:e.k,h:e.h},mode:"exam-vocab"});if(p.length<3)
return;const g="m:"+this.actions._normStudyText(o.j)+":"+e.k;r.has(g)||(r.add(g),s.push({type:"examvocab",ch:e.ch,_qmode:"examvocab",vocabType:"meaning",q:o.j,a:t,opts:[t,...p],full:o.j,h:o.h,m:o.m,target:e.k,targetIndex:l,desc:"문맥 속 어휘 의미"}));}),s.filter(e=>$data.IROHA_LEARNING_SCOPE.allowed(e));}
buildMiniReadingPool(e){
const $data=this.data;
const t=new Set(e||[...this.context.activeChapters]),n=($data.CoreDB.dialogue||[]).filter(e=>t.has(Number(e.ch))&&Array.isArray(e.lines)&&e.lines.length>=3),s=[];n.forEach((e,t)=>(e.lines||[]).forEach((n,r)=>{const a=String(n&&n.m||"").trim();a&&s.push({ch:Number(e.ch)||0,sceneIndex:t,lineIndex:r,m:a,j:String(n.j||""),h:String(n.h||"")});}));const r=/^(네|아니요|그래요|그렇군요|알겠습니다|감사합니다|좋아요|좋겠네요|처음 뵙겠습니다)[.!?]?$/,a=[];return n.forEach((e,t)=>{const n=(e.lines||[]).filter(e=>e&&e.j&&e.m);if(n.length<3)
return;const i=n.map((e,t)=>({line:e,lineIndex:t,score:[...String(e.m||"")].length+(/[0-9０-９]/.test(String(e.j||""))?4:0)+(/[一-龯々]/.test(String(e.j||""))?2:0)})).filter(e=>String(e.line.m||"").trim().length>=7&&!r.test(String(e.line.m||"").trim()));if(!i.length)
return;i.sort((e,t)=>t.score-e.score||e.lineIndex-t.lineIndex);const o=i[t%Math.min(2,i.length)]||i[0],c=String(o.line.m||"").trim(),l=new Set(n.map(e=>this.actions._normStudyText(e.m))),d=s.filter(e=>e.sceneIndex!==t&&e.m&&!l.has(this.actions._normStudyText(e.m))).map(e=>({m:e.m,ch:e.ch,q:e.j,h:e.h})),u=this.actions.pickMeaningDistractors(c,d,3,{source:{ch:Number(e.ch)||0,q:String(o.line.j||""),h:String(o.line.h||"")},mode:"jpt-reading"});if(3!==u.length)
return;const h=n.map(e=>`${e.speaker?e.speaker+"：":""}${String(e.j||"").trim()}`).join("\n"),m=n.map(e=>String(e.h||"").trim()).filter(Boolean).join(" / ");a.push({type:"advanced",ch:Number(e.ch)||0,_qmode:"advanced",advType:"passage",q:h,h:m,a:c,opts:[c,...u],full:h,m:"다음 대화에서 실제로 언급된 내용은?",desc:"대화 내용 이해"});}),a;}
buildWeekendExamQueue(e,t=30){const n=this.actions.buildGrammarPool(e).map(e=>Object.assign({},e,{_qmode:"grammar"})),s=this.actions.buildExamVocabPool(e).map(e=>Object.assign({},e,{_qmode:"examvocab"})),r=this.actions.buildClozePool(e).map(e=>Object.assign({},e,{_qmode:"cloze"})),a=this.actions.buildParticlePool(e).map(e=>Object.assign({},e,{_qmode:"particle"})),i=this.actions.buildMiniReadingPool(e).map(e=>Object.assign({},e,{_qmode:"advanced"})),o=[[s.filter(e=>"reading"===e.vocabType),3,"examvocab"],[s.filter(e=>"meaning"===e.vocabType),3,"examvocab"],[n,6,"grammar"],[r,6,"cloze"],[a,4,"particle"],[i,8,"advanced"]];let c=[];const l=new Set,d=e=>{const t=this.actions.studyBaseKey(e)||this.actions._normStudyText(e.full||e.q||e.j||"");return`${e&&e._qmode||e&&e.type||""}|${t}|${this.actions._normStudyText(e&&e.a||"")}`;},u=(e,t,n)=>{const s=(e||[]).filter(e=>!l.has(d(e))),r=this.actions.pickTrainingQueue(s,t,n,{purpose:"exam"});r.forEach(e=>l.add(d(e))),c.push(...r);};const quotas=apportionQuestionMix(o.map(([items,weight])=>({weight,capacity:items.length})),t);if(o.forEach(([items,weight,mode],index)=>u(items,quotas[index],mode)),c.length<t){
const e=s.concat(n,r,a,i).filter(e=>!l.has(d(e))&&Array.isArray(e.opts)&&new Set(e.opts).size>=4&&e.opts.includes(e.a));
u(e,t-c.length,"exam-fill");
}return interleaveQuestionMix(c,t);}
getUnlockedForms(){
const $data=this.data;
return[...$data.ConjugationDB.forms,...$data.ConjugationDB.adjForms].filter(e=>e.defaultOn).map(e=>e.id);}
getConjTipKey(e){if(e.isAdj){
const t=e.baseH.trim().split(" ")[0];
if("いい"===t||"よい"===t)
return"ii";
const n=e.formId.replace("a_","");
return("i"===e.adjType?"i_":"na_")+n;
}return 3===e.group?e.baseH.includes("する")?"g3_suru":"g3_kuru":2===e.group?"g2":{く:"g1_ku",ぐ:"g1_gu",す:"g1_su",つ:"g1_tsu",む:"g1_mu",ぶ:"g1_bu",う:"g1_u",る:"g1_ru"}[e.baseH.trim().split(" ")[0].slice(-1)]||"g2";}
makeConjDistractors(e){
const $data=this.data;
const t=new Set;if(e.isAdj){
const n="i"===e.adjType?"na":"i",s=(0,$data.conjugateAdj)(e.baseH,n,e.formId);
s&&s!==e.a&&t.add(s),["a_nai","a_ta","a_te"].filter(t=>t!==e.formId).forEach(n=>{const s=(0,$data.conjugateAdj)(e.baseH,e.adjType,n);s&&s!==e.a&&t.size<2&&t.add(s);});
const r=(0,$data.buildAdjPool)([e.formId]).filter(t=>t.a!==e.a&&t.q!==e.q).map(e=>e.a);
for(const e of this.actions.shuffle([...new Set(r)])){
if(t.size>=3)
break;
t.add(e);
}
return[...t].slice(0,3);
}const n=(0,$data.conjugate)(e.baseH,2===e.group?1:2,e.formId);n&&n!==e.a&&t.add(n),["te","nai","ta","masu"].filter(t=>t!==e.formId).forEach(n=>{const s=(0,$data.conjugate)(e.baseH,e.group,n);s&&s!==e.a&&t.size<2&&t.add(s);});const s=(0,$data.buildConjugationPool)([e.formId]).filter(t=>t.a!==e.a&&t.q!==e.q).map(e=>e.a);for(const e of this.actions.shuffle([...new Set(s)])){
if(t.size>=3)
break;
t.add(e);
}return[...t].slice(0,3);}
_particleBlankFuri(question,full,reading,answer){
const $data=this.data;
return(0,$data.questionBlankFurigana)(question,full,reading,answer,'<span class="grammar-blank">（　）</span>');
}
_particleOptions(answer,question,full){
const equivalent=new Set([String(answer||"")]);
for(const group of[["に","へ"],["は","が","も"],["と","や"],["から","より"],["が","の"]]){
if(group.includes(answer))for(const particle of group)equivalent.add(particle);
}
const data=this.data;
const candidates=(data.ParticleDB.confuse[answer]||[]).concat(data.ParticleDB.list);
const options=[answer];
for(const candidate of candidates){
if(candidate&&!equivalent.has(candidate)&&!options.includes(candidate))options.push(candidate);
if(options.length===4)break;
}
return options.length===4?options:[];
}
buildParticlePool(e){
const $data=this.data;
const t=[],n=new Set;return $data.CoreDB.sentences.filter(t=>e.includes(t.ch)).forEach(e=>{const s=[];e.blocks.forEach((t,n)=>{if(n===e.blocks.length-1)
return;const r=(t.match(/[。、！？!?]+$/)||[""])[0],a=r?t.slice(0,-r.length):t;for(const e of $data.ParticleDB.list)
if(a.length>e.length&&a.endsWith(e)){
const t=a.slice(0,-e.length);
if(1===t.length&&/^[ぁ-ん]$/.test(t))
break;
if(/[ぁぃぅぇぉゃゅょっ]$/.test(t))
break;
if(["とても","どうも","いつも","でも","それでも","けれども","こちらこそ"].includes(a))
break;
s.push({idx:n,p:e,blanked:t+"（\u3000）"+r});
break;
}}),this.actions.shuffle(s).slice(0,2).forEach(s=>{const r=e.blocks.map((e,t)=>t===s.idx?s.blanked:e).join(" ");if(n.has(r))
return;n.add(r);const a=this.actions._particleOptions(s.p,r,e.j);4===a.length&&t.push({type:"particle",ch:e.ch,q:r,a:s.p,opts:a,full:e.j,h:e.h,m:e.m,qBlank:this.actions._particleBlankFuri(r,e.j,e.h,s.p)});});}),t;}
_grammarCompactMap(e){const t=String(e||"");let n="";const s=[];for(let e=0;e<t.length;e++)
/\s/.test(t[e])||(n+=t[e],s.push(e));return{raw:t,compact:n,map:s};}
_isValidGrammarPatternMatch(e,t,n,s){const r=String(t||"").replace(/\s+/g,""),a=e.slice(0,n),i=e.slice(s);return a.slice(-1),"ば"===r?/[れら]$/.test(a):"ても"===r?!/と$/.test(a)&&n>0:"でも"===r?!(!a||/[。、！？!?]$/.test(a)||/(?:それ|これ|あれ|いつ|どこ|だれ|誰|なん|何|どちら|どれ)$/.test(a)):"後で"===r?/(?:た|だ|の)$/.test(a):"前に"===r?/(?:う|く|ぐ|す|つ|ぬ|ぶ|む|る|の)$/.test(a):"たり"===r?e.split("たり").length-1>=2:!("たら"===r&&/^[ぁ-んァ-ヶ]/.test(i)&&!/^(?:いい|どう|世界|中止|手伝|美術館)/.test(i));}
_findGrammarPatternMatch(e,t){const n=this.actions._grammarCompactMap(e),s=String(t||"").replace(/\s+/g,"");if(!s)
return null;let r=0;for(;r<=n.compact.length-s.length;){
const e=n.compact.indexOf(s,r);
if(e<0)
return null;
const a=e+s.length;
if(this.actions._isValidGrammarPatternMatch(n.compact,t,e,a)){
const t=n.map[e],s=n.map[a-1]+1;
return{start:t,end:s,text:n.raw.slice(t,s)};
}
r=e+1;
}return null;}
_curatedGrammarDistractors(e,t,n,s){const r=String(e||""),a=String(t||"").slice(0,n).replace(/\s+$/g,""),i=String(t||"").slice(s).replace(/^\s+/g,""),o=a.replace(/\s+/g,""),c=o.slice(-1),l={でも:["なら","だったら","なので"],後で:["ので","から","けれど"],前に:["ために","ので","なら"],たり:["たら","てから","たので"],ながら:["に 行って","始めて","たいので"],"と 思います":["と 言いました","と 考えています","と 思って います"],"か どうか":["か","のか","かどうかを"],ています:["ていました","ていません","ていますか"],てください:["ても いいです","ては いけません","ています"],"て あります":["ています","て おきます","て しまいました"],"ても いいです":["ては いけません","てください","ています"],"ないで ください":["なければ なりません","なくても いいです","なくては いけません"],"なければ なりません":["なくても いいです","ないで ください","なくては いけません"],"なくても いい":["なければ なりません","ないで ください","なくては いけません"],"なくても いいです":["なければ なりません","ないで ください","なくては いけません"],"ように しています":["ことに しています","つもりです","ように しました"],"ことに しています":["ように しています","つもりです","ことに します"],"ことに します":["ことに しています","つもりです","ように します"],かもしれません:["と 思います","はずです","でしょう"],"た ところです":["た ばかりです","た 後です","た ことが あります"],"た ことが あります":["た ことが ありません","た ばかりです","た ところです"],"ことが あります":["ことが ありません","ことが ありました","ことは ありません"],"ことが ありますか":["ことが ありませんか","ことが あります","ことは ありませんか"],"ことが ありません":["ことが あります","ことが ありませんか","ことは ありません"],てもらえますか:["てもらいたい","てください","てほしいです"],てもらいたい:["てもらえますか","てください","てほしいです"],てもらう:["てくれる","てあげる","てもらえますか"],てくれる:["てもらう","てあげる","てください"],てあげる:["てくれる","てもらう","てください"],ようですね:["らしいですね","そうですね","はずですね"],ようです:["らしいです","そうです","はずです"],らしいんです:["ようなんです","そうなんです","はずなんです"],らしいです:["ようです","そうです","はずです"],そうです:["ようです","らしいです","はずです"],そうで:["ようで","らしくて","はずで"],"ほうが いいです":["ところです","ばかりです","ことが あります"],"ほうが いい":["ところだ","ばかりだ","ことが ある"]};return"ば"===r?[]:"たら"===r?/^いい(?:です|でしょう)?か/.test(i.replace(/^[、，,。]*/,""))?[]:["たり","たので","たけれど"]:"ても"===r?"く"===c?["なかったら","ないと","なくて"]:"ん"===c?["だら","でから","だり"]:"っ"===c||"し"===c||"い"===c?["たら","てから","たり"]:["たら","ると","ながら"]:"ほうが いいです"===r||"ほうが いい"===r?/ない$/.test(o)?r.endsWith("です")?["つもりです","ことに します","わけでは ありません"]:["つもりだ","ことに する","わけでは ない"]:r.endsWith("です")?["ところです","ばかりです","ことが あります"]:["ところだ","ばかりだ","ことが ある"]:l[r]?l[r].slice():null;}
buildGrammarPool(e){
const $data=this.data;
const t=e.includes(28)?$data.Chapter28GrammarQuestions.map(e=>Object.assign({},e,{opts:e.opts.slice()})):[],n=new Set,s=[];return(0,$data.getExerciseSentenceRows)(e).forEach(e=>s.push({ch:e.ch,j:e.ex_j,h:e.ex_h,m:e.ex_m})),$data.CoreDB.dialogue.filter(t=>e.includes(t.ch)).forEach(e=>e.lines.forEach(t=>s.push({ch:e.ch,j:t.j,h:t.h,m:t.m}))),s.forEach(e=>{const s=new Set($data.GrammarPatternDB.patterns.map(e=>String(e.p||"").replace(/\s+/g,""))),r=$data.GrammarPatternDB.patterns.slice().filter(e=>{const t=String(e.p||"").replace(/\s+/g,""),n=t.replace(/(?:よね|ねよ|よ|ね)$/,"");return n===t||!s.has(n);}).sort((e,t)=>t.p.replace(/\s+/g,"").length-e.p.replace(/\s+/g,"").length);for(const s of r){
const r=this.actions._findGrammarPatternMatch(e.j,s.p);
if(!r)
continue;
const a=e.j.slice(0,r.start)+"〔 ___ 〕"+e.j.slice(r.end);
if(n.has(a))
continue;
n.add(a);
const i=(0,$data.blankFurigana)(e.j,e.h,r.text,"<span class=\"grammar-blank\">〔 ___ 〕</span>",r.start),o=this.actions._curatedGrammarDistractors(s.p,e.j,r.start,r.end),c=null===o?this.actions.pickGrammarDistractors(s.p,3):o;
if(!Array.isArray(c)||c.length<3)
continue;
const l=[s.p,...c.slice(0,3)].filter((e,t,n)=>e&&n.indexOf(e)===t);
if(4===l.length){
t.push({type:"grammar",ch:e.ch,q:a,qBlank:i,a:s.p,opts:l,full:e.j,h:e.h,m:e.m,desc:s.desc,targetIndex:r.start,targetText:r.text});
break;
}
}}),t;}
_isEligibleQuizLexeme(e){const t=String("string"==typeof e?e:e&&e.k||"").trim();return!(!t||t.length<2||t.length>14||t.startsWith("~")||e&&"object"==typeof e&&!1===e.quiz||/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(t)||/[~〜～]/.test(t)||/[。！？!?]/.test(t)||/\s/.test(t)||(t.match(/[・･、,／/]/g)||[]).length>=2);}
_findQuizTermIndex(e,t){if(e=String(e||""),t=String(t||""),!e||!t)
return-1;const n=e=>!e||/[\s。、！？!?「」『』（）()［］\[\]【】…]/.test(e);let s=0;for(;s<=e.length-t.length;){
const r=e.indexOf(t,s);
if(r<0)
return-1;
const a=r>0?e[r-1]:"",i=e[r+t.length]||"",o=e.slice(r+t.length),c=n(a)||/[はがをにでへともやかの]/.test(a),l=n(i)||/^(?:は|が|を|に|で|へ|と|も|の|から|まで|より|です|でした|だ|だった|では|じゃ|か|ね|よ)/.test(o);
if(c&&l)
return r;
s=r+1;
}return-1;}
_isStrongClozeContext(e,t,n){if(n<0)
return!1;const s=(e.slice(0,n)+"〔 ___ 〕"+e.slice(n+t.length)).replace(/\s+/g,"");return!(s.replace("〔___〕","").replace(/[。、！？!?「」『』（）()・…]/g,"").length<6||/^(?:[^。！？]{0,10}(?:は|が|も))?〔___〕(?:です|でした|だ|だった|ではありません|じゃありません|ではない|じゃない)(?:か)?[。！？!?]?$/.test(s)||/^〔___〕(?:は|が)[^。！？]{0,10}(?:です|でした|だ|だった|好きです)[。！？!?]?$/.test(s)||/^〔___〕が好きです[。！？!?]?$/.test(s));}
_clozeLexClass(e){return e=String(e||""),/する$/.test(e)||/(?:くる|来る)$/.test(e)||/[うくぐすつぬぶむる]$/.test(e)&&!/(?:ある|いる)$/.test(e)?"verb":/だ$/.test(e)?"na-adj":/い$/.test(e)&&e.length>=2&&!/(?:ください|はい)$/.test(e)?"i-adj":/^[ァ-ヶー]+$/.test(e)?"katakana":/^[ぁ-んー]+$/.test(e)&&e.length<=5?"kana":"noun";}
_clozeTargetScore(e,t,n){const s=String(e&&e.k||"");if(!s)
return-9999;let r=0;const a=this.actions._clozeLexClass(s),i=[...s].length;Number(e.ch)===Number(t&&t.ch)&&(r+=8),/[一-龯々]/.test(s)&&(r+=4),"verb"!==a&&"noun"!==a||(r+=3),i>=2&&i<=6?r+=3:i>8&&(r-=2),r+=new Map([["ください",-18],["いい",-15],["どう",-14],["はい",-14],["そう",-12],["これ",-10],["それ",-10],["あれ",-10],["ここ",-10],["そこ",-10],["どこ",-10],["今日",-7],["明日",-7],["昨日",-7],["一番",-5],["日本語",-3]]).get(s)||0;const o=String(t&&t.j||""),c=o.slice(0,n).replace(/\s+/g,"").length,l=o.slice(n+s.length).replace(/\s+/g,"").length;return c>=3&&l>=3&&(r+=2),r;}
_makeClozeDistractors(e,t,n,s=3){const r=t.k,a=this.actions._clozeLexClass(r),i=e.filter(e=>e!==t&&this.actions._isEligibleQuizLexeme(e)&&e.k!==r&&!n.includes(e.k)).filter(e=>this.actions._clozeLexClass(e.k)===a),o=e=>/[一-龯々]/.test(e)?"kanji":/^[ぁ-んー]+$/.test(e)?"hira":/^[ァ-ヶー]+$/.test(e)?"kata":"mixed",c=[];return(e=>e.slice().map(e=>{let n=this.actions._meaningSimilarityScore(t.m,e.m,t,e);return n+=Math.max(-4,5-1.2*Math.abs([...String(e.k)].length-[...String(r)].length)),o(e.k)===o(r)&&(n+=2),"verb"===a&&String(e.h||e.k).slice(-1)===String(t.h||r).slice(-1)&&(n+=3),"i-adj"!==a&&"na-adj"!==a||String(e.k).slice(-1)!==String(r).slice(-1)||(n+=2),{w:e,score:n+0.12*Math.random()};}).sort((e,t)=>t.score-e.score).map(e=>e.w))(i).forEach(e=>{e&&e.k&&!c.includes(e.k)&&c.length<s&&c.push(e.k);}),c.slice(0,s);}
buildClozePool(e){
const $data=this.data;
const t=new Set(e||[...this.context.activeChapters]),n=$data.CoreDB.master.filter(e=>t.has(e.ch)&&"word"===e.type&&this.actions._isEligibleQuizLexeme(e)),s=[];(0,$data.getExerciseSentenceRows)(t).forEach(e=>s.push({ch:e.ch,j:e.ex_j,h:e.ex_h,m:e.ex_m})),$data.CoreDB.dialogue.filter(e=>t.has(e.ch)).forEach(e=>e.lines.forEach(t=>s.push({ch:e.ch,j:t.j,h:t.h,m:t.m})));const r=new Set,a=[],i=new Map;return s.forEach(e=>{const t=new Map;n.forEach(n=>{if((0,$data.getWordSenseStorageKey)(n)&&Number(n.ch)!==Number(e.ch))
return;const s=this.actions._findQuizTermIndex(e.j,n.k);if(s<0||!this.actions._isStrongClozeContext(e.j,n.k,s))
return;const r=(0,$data.getWordSenseStorageKey)(n)||n.k,a={w:n,idx:s,score:this.actions._clozeTargetScore(n,e,s)};(!t.has(r)||a.score>t.get(r).score)&&t.set(r,a);});const s=[...t.values()].sort((e,t)=>t.score-e.score||t.w.k.length-e.w.k.length);if(!s.length)
return;let o=null,c=[];for(const t of s){
if((i.get(t.w.k)||0)>=(["ください","いい","どう","はい","そう","これ","それ","あれ","ここ","そこ","どこ","今日","明日","昨日"].includes(t.w.k)?1:2))
continue;
const s=this.actions._makeClozeDistractors(n,t.w,e.j,3);
if(!(s.length<3)){
o=t,c=s;
break;
}
}if(!o)
return;const{w:l,idx:d}=o,u=e.j.slice(0,d)+"〔 ___ 〕"+e.j.slice(d+l.k.length);if(r.has(u))
return;r.add(u),i.set(l.k,(i.get(l.k)||0)+1);const h=(0,$data.blankFurigana)(e.j,e.h,l.k,"<span class=\"grammar-blank\">〔 ___ 〕</span>",d);a.push({type:"cloze",ch:e.ch,q:u,qBlank:h,a:l.k,opts:[l.k,...c],full:e.j,h:e.h,m:e.m,desc:l.m,targetIndex:d,targetScore:o.score});}),a;}
buildConfusePool(e){
const $data=this.data;
const t=new Set(e||[...this.context.activeChapters]),n=e=>{const t=this.actions._normStudyText(e);for(const e of $data.CoreDB.master)
if(e.ex_j&&this.actions._normStudyText(e.ex_j)===t&&e.ex_h)
return e.ex_h;for(const e of $data.CoreDB.dialogue)
for(const n of e.lines)
if(this.actions._normStudyText(n.j)===t&&n.h)
return n.h;for(const e of $data.CoreDB.sentences)
if(this.actions._normStudyText(e.j)===t&&e.h)
return e.h;return"";};return $data.ConfuseDB.items.map(e=>{const t=Number(e.ch)||this.actions.itemChapter({full:e.full}),s=e.h||n(e.full),canonical=e.blank.replace("〔 ___ 〕",e.a),canonicalReading=e.blankReading||n(canonical),a=(0,$data.questionBlankFurigana)(e.blank,canonicalReading?canonical:e.full,canonicalReading||s,e.a,"<span class=\"grammar-blank\">〔 ___ 〕</span>");return{type:"confuse",ch:t,q:e.blank,qBlank:a,a:e.a,opts:[e.a,e.b],full:e.full,h:s||"",m:e.m,desc:e.desc,pair:e.pair};}).filter(e=>e.ch?t.has(e.ch):t.size===$data.CoreDB.chapters.length);}
_normStudyText(e){return String(e||"").replace(/<[^>]*>/g,"").replace(/\s+/g,"").trim();}
studyBaseKey(e){
const $data=this.data;
if(!e)
return"";const t=$data.IROHA_IDENTITY.baseKey(e);if(t)
return e.formId?`${t}:form:${(0,$data.cleanText)(e.formId,50)}` :t;const n=e.full||e.q||e.j||e.k||"";return this.actions._normStudyText(n)+(e.formId?":"+e.formId:"");}
_ensureChapterIndex(){
const $data=this.data;
if(this.context._chapterIndex)
return this.context._chapterIndex;const e=new Map,t=(t,n)=>{const s=this.actions._normStudyText(t);s&&n&&!e.has(s)&&e.set(s,Number(n));};return $data.CoreDB.master.forEach(e=>t(e.k,e.ch)),$data.CoreDB.dialogue.forEach(e=>e.lines.forEach(n=>t(n.j,e.ch))),$data.CoreDB.sentences.forEach(e=>t(e.j,e.ch)),this.context._chapterIndex=e,e;}
itemChapter(e){if(!e)
return null;if(Number(e.ch))
return Number(e.ch);if(e.raw&&Number(e.raw.ch))
return Number(e.raw.ch);const t=this.actions._ensureChapterIndex();for(const n of[e.full,e.q,e.j,e.k]){
const e=t.get(this.actions._normStudyText(n));
if(e)
return e;
}return null;}
_cleanRecentServed(){
const $platform=this.platform;
const e=$platform.Date.now()-12096e5;return this.context.recentServed=(this.context.recentServed||[]).filter(t=>t&&t.key&&Number(t.at)>=e).slice(-420),this.context.recentServed;}
noteServed(e,t=""){
const $data=this.data;
const $platform=this.platform;
if(!e)
return;const n=this.actions.studyBaseKey(e);if(!n)
return;const s=$platform.Date.now(),r=this.actions._cleanRecentServed(),a=r[r.length-1];a&&a.key===n&&a.mode===t&&s-a.at<15e3||(r.push({key:n,ch:this.actions.itemChapter(e),mode:t||e._qmode||e.type||"",at:s}),this.context.recentServed=r.slice(-420),(0,$data.safeStorageSet)("jp_recent_served_v2",JSON.stringify(this.context.recentServed)),"function"==typeof this.context.markStudyDay&&this.actions.markStudyDay(new $platform.Date(s)));}
recentPenalty(e,t="",n=1){
const $platform=this.platform;
const s=this.actions.studyBaseKey(e);if(!s)
return 0;const r=$platform.Date.now(),a=this.actions._cleanRecentServed();let i=0,o=0,c=0;for(let e=a.length-1;e>=0;e--){
const n=a[e];
if(n.key===s&&(i||(i=n.at),o||n.mode!==t||(o=n.at),r-n.at<=2592e5&&c++,i&&(o||!t)&&c>=3))
break;
}let l=0;const d=i?r-i:1/ 0;return d<18e5?l+=70:d<216e5?l+=42:d<864e5?l+=26:d<2592e5&&(l+=11),o&&r-o<864e5&&(l+=10),c>1&&(l+=Math.min(24,7*(c-1))),l*n;}
_skillLookupKeys(e){
const $data=this.data;
const t=$data.IROHA_IDENTITY.skillIdsForItem(e).filter(Boolean);return t.length?t:[(0,$data.getSRSKey)(e,e&&(e._qmode||e.type)||""),e&&e.full,e&&e.q,e&&e.j].map(e=>this.actions._normStudyText(e)).filter(Boolean);}
_skillSeenCount(e){const t=[...new Set(this.actions._skillLookupKeys(e))];let n=0;return t.forEach(e=>{const t=this.context.skillData&&this.context.skillData[e];t&&Object.values(t).forEach(e=>{e&&e.seen&&(n+=Number(e.seen)||0);});}),n;}
_skillWeakScore(e,t=""){const n=[...new Set(this.actions._skillLookupKeys(e))];let s=0;return n.forEach(e=>{const n=this.context.skillData&&this.context.skillData[e];n&&Object.entries(n).forEach(([e,n])=>{if(!n||!n.seen)
return;if(t&&e!==t&&"mixed"!==t)
return;const r=(n.correct||0) / Math.max(1,n.seen);r<0.5?s=Math.max(s,34):r<0.7?s=Math.max(s,22):r<0.85&&(s=Math.max(s,9));});}),s;}
_baseCandidateScore(e,t="practice",n=""){
const $data=this.data;
const $platform=this.platform;
const s=$platform.Date.now(),r=(0,$data.getSRSKey)(e,e._qmode||e.type||n||"srs"),a=this.context.srs.data[r]||null,i=this.actions._skillSeenCount(e),o=!a&&0===i,c=this.actions.itemChapter(e),l=[...this.context.activeChapters],d=l.length?Math.max(...l):null;let u=1.5*Math.random();"exam"===t?u+=10:(o&&(u+="quick"===t?-18:18),a&&a.nextReviewDate<=s&&(u+=("today"===t?72:42)+1.2*Math.min(30,Math.max(0,(s-a.nextReviewDate) / 864e5))),a&&Number(a.lastQuality)<3&&(u+="quick"===t?62:35),a&&a.reps<=2&&(u+=10),a&&this.context.srs.isMastered(a)&&a.nextReviewDate>s&&(u-=24),u+=this.actions._skillWeakScore(e,"listen"===n?"listen":""),o&&d&&c===d&&["today","practice","listen"].includes(t)&&(u+=26));const h="quick"===t?0.35:"exam"===t?1.15:1;return u-=this.actions.recentPenalty(e,n||t,h),u;}
pickTrainingQueue(e,t,n="practice",s={}){
const $data=this.data;
const r=s.purpose||"practice",a=new Map;(e||[]).forEach(e=>{const t=this.actions.studyBaseKey(e)||(0,$data.getSRSKey)(e,e._qmode||e.type||n);t&&!a.has(t)&&a.set(t,e);});const i=[...a.values()].map(e=>({item:e,baseScore:this.actions.candidateScore(e,r,n),ch:this.actions.itemChapter(e),base:this.actions._normStudyText(e.q||e.j||e.full||"")})),o=[],c=new Map,l=new Map;let d=null;for(;o.length<t&&i.length;){
let e=0,t=-1/ 0;
i.forEach((n,s)=>{const r=n.ch&&c.get(n.ch)||0,a=n.base&&l.get(n.base)||0;let i=n.baseScore-18*r-22*a;n.ch&&n.ch===d&&(i-=14),i>t&&(t=i,e=s);});
const n=i.splice(e,1)[0];
o.push(n.item),n.ch&&c.set(n.ch,(c.get(n.ch)||0)+1),n.base&&l.set(n.base,(l.get(n.base)||0)+1),d=n.ch||d;
}return o;}
_interleaveQueues(e,t,n){const s=[...e],r=[...t],a=[];let i=0;for(;a.length<n&&(s.length||r.length);)
r.length&&(1===a.length||i>=2||!s.length)?(a.push(r.shift()),i=0):s.length?(a.push(s.shift()),i++):r.length&&a.push(r.shift());return a;}
buildStoryQueue(chapters,limit,purpose="practice"){
const count=Math.max(0,Math.floor(Number(limit)||0));
if(!count)return[];
const mark=(items,mode)=>items.map(item=>Object.assign({},item,{_qmode:mode}));
const groups=[
{mode:"grammar",weight:0.20,items:mark(this.actions.buildGrammarPool(chapters),"grammar")},
{mode:"cloze",weight:0.18,items:mark(this.actions.buildClozePool(chapters),"cloze")},
{mode:"particle",weight:0.10,items:mark(this.actions.buildParticlePool(chapters),"particle")},
{mode:"confuse",weight:0.07,items:mark(this.actions.buildConfusePool(chapters),"confuse")},
{mode:"advanced",weight:0.20,items:mark(this.actions.buildAdvancedPool(chapters),"advanced")},
{mode:"advanced",weight:0.25,items:mark(this.actions.buildMiniReadingPool(chapters),"advanced")}
];
const selected=selectQuestionPortions(this.actions,groups,count,purpose);
const family=item=>["grammar","particle","cloze","confuse"].includes(item.type)?"blank":item.advType==="passage"?"passage":"sentence";
return interleaveQuestionMix(selected,count,family);
}
buildMixedQueue(chapters,limit,purpose="practice"){
const data=this.data;
const count=Math.max(0,Math.floor(Number(limit)||0));
if(!count)return[];
const forms=this.actions.getUnlockedForms();
const verbs=forms.filter(form=>!form.startsWith("a_"));
const adjectives=forms.filter(form=>form.startsWith("a_"));
const mark=(items,mode)=>items.map(item=>Object.assign({},item,{_qmode:mode}));
const vocabulary=mark(this.actions.buildExamVocabPool(chapters),"examvocab");
const sentences=mark(this.actions.buildAdvancedPool(chapters),"advanced");
const groups=[
{mode:"story",weight:0.40,preselected:true,items:interleaveQuestionMix(selectQuestionPortions(this.actions,[
{mode:"grammar",weight:.35,items:mark(this.actions.buildGrammarPool(chapters),"grammar")},
{mode:"cloze",weight:.30,items:mark(this.actions.buildClozePool(chapters),"cloze")},
{mode:"particle",weight:.20,items:mark(this.actions.buildParticlePool(chapters),"particle")},
{mode:"confuse",weight:.15,items:mark(this.actions.buildConfusePool(chapters),"confuse")}
],count,purpose),count,item=>item.type,true)},
{mode:"conj",weight:0.15,items:mark([...data.buildConjugationPool(verbs),...data.buildAdjPool(adjectives)].filter(item=>chapters.includes(this.actions.itemChapter(item))),"conj")},
{mode:"examvocab",weight:0.075,items:vocabulary.filter(item=>item.vocabType==="reading")},
{mode:"examvocab",weight:0.075,items:vocabulary.filter(item=>item.vocabType==="meaning")},
{mode:"advanced",weight:0.075,items:sentences.filter(item=>item.advType==="meaning")},
{mode:"advanced",weight:0.075,items:sentences.filter(item=>item.advType==="reverse")},
{mode:"advanced",weight:0.15,items:mark(this.actions.buildMiniReadingPool(chapters),"advanced")}
];
const selected=selectQuestionPortions(this.actions,groups,count,purpose);
const family=item=>["grammar","particle","cloze","confuse"].includes(item.type)?"blank":item.type==="advanced"?(item.advType==="passage"?"passage":"sentence"):item.type;
return interleaveQuestionMix(selected,count,family);
}
_containsKatakana(e){return/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e||""));}
_isActiveStudyWord(e){const t=String(e&&(e.k||e.q)||"").trim();return!(!e||"word"!==e.type||!t);}
getUnifiedPool(e){
const $data=this.data;
let t=[],n=new Set;const s=(e,s,r,a,i)=>{if(!s)
return;const o={type:e,q:s,h:r,a:a,raw:i,ch:i&&i.ch?i.ch:null,contentId:i&&i.contentId?i.contentId:"",studyId:i&&i.studyId?i.studyId:"",sceneId:i&&i.sceneId?i.sceneId:""},c="word"===e?(this.actions._v17CanonicalKey?.((0,$data.getSRSKey)(o,"srs"))||(0,$data.getSRSKey)(o,"srs")):(0,$data.getWordSenseStorageKey)(o)||`${e}|${s.replace(/\s+/g,"")}`;n.has(c)||(n.add(c),t.push(o));},r=e?new Set(e):this.context.activeChapters;return $data.CoreDB.master.filter(e=>r.has(e.ch)).forEach(e=>{this.actions._isActiveStudyWord(e)&&s("word",e.k,e.h,e.m,e);}),(0,$data.getExerciseSentenceRows)(r).forEach(e=>s("sentence",e.ex_j,e.ex_h,e.ex_m,e)),$data.CoreDB.dialogue.filter(e=>r.has(e.ch)).forEach(e=>{e.lines.forEach(t=>s("dialogue",t.j,t.h,t.m,Object.assign({},t,{ch:e.ch})));}),t;}
}
function apportionQuestionMix(groups,requested){
const count=Math.max(0,Math.floor(Number(requested)||0));
const quotas=groups.map(()=>0);
const active=groups.map((group,index)=>({...group,index})).filter(group=>group.capacity>0&&group.weight>0);
const target=Math.min(count,active.reduce((sum,group)=>sum+group.capacity,0));
const totalWeight=active.reduce((sum,group)=>sum+group.weight,0);
if(target>=active.length)for(const group of active)quotas[group.index]=1;
let allocated=quotas.reduce((sum,n)=>sum+n,0);
while(allocated<target){
const candidates=active.filter(group=>quotas[group.index]<group.capacity);
candidates.sort((a,b)=>(b.weight*target/ totalWeight-quotas[b.index])-(a.weight*target/ totalWeight-quotas[a.index])||a.index-b.index);
if(!candidates.length)break;
quotas[candidates[0].index]++;allocated++;
}
return quotas;
}
function interleaveQuestionMix(items,limit,family=item=>item._qmode||item.type||"x",coverAll=false){
const groups=new Map();
for(const item of items.slice(0,limit)){const key=family(item);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
const result=[];let previous="";
if(coverAll)for(const[key,rows]of groups){if(result.length>=limit)break;result.push(rows.shift());previous=key;}
while(result.length<Math.min(limit,items.length)){
const available=[...groups.entries()].filter(([,rows])=>rows.length).sort((a,b)=>b[1].length-a[1].length);
if(!available.length)break;
const[key,rows]=available.find(([key])=>key!==previous)||available[0];
result.push(rows.shift());previous=key;
}
return result;
}
function selectQuestionPortions(actions,groups,count,purpose){
const quotas=apportionQuestionMix(groups.map(group=>({weight:group.weight,capacity:group.items.length})),count);
const selected=[],seen=new Set();
const key=item=>actions.studyBaseKey(item)||actions._normStudyText(item.full||item.q||item.j||"");
groups.forEach((group,index)=>{
const candidates=group.items.filter(item=>!seen.has(key(item)));
for(const item of(group.preselected?candidates.slice(0,quotas[index]):actions.pickTrainingQueue(candidates,quotas[index],group.mode,{purpose}))){
const id=key(item);if(id&&!seen.has(id)){seen.add(id);selected.push(item);}
}
});
if(selected.length<count){
const candidates=groups.flatMap(group=>group.items).filter(item=>!seen.has(key(item)));
for(const item of actions.pickTrainingQueue(candidates,count-selected.length,"mixed-fill",{purpose})){
const id=key(item);if(id&&!seen.has(id)){seen.add(id);selected.push(item);}
}
}
return selected;
}
class ChoicesService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
_meaningKind(e){const t=String(e||"").trim(),n=/[?？]$/.test(t),s=t.replace(/[.!?？]+$/g,"");return s?n||/(?:니까|인가요|나요|까요|예요|이에요|죠|습니까요)$/.test(s)?"question":/(?:주세요|주십시오|십시오|하세요|으세요|세요|합시다|읍시다)$/.test(s)?"request":/(?:습니다|입니다|했습니다|됐습니다|었습니다|았습니다|였습니다|예요|이에요|해요|돼요|네요|군요|거든요|는데요|겠죠|겁니다|것입니다|모릅니다|모르겠습니다)$/.test(s)?"sentence":/다$/.test(s)?"predicate":/^[-+]?\d/.test(s)?"number":"noun":"other";}
_meaningDomains(e){const t=String(e||"").toLowerCase();return[["travel",/여행|관광|공항|비행기|전철|기차|버스|택시|호텔|숙박|예약|출발|도착|교통|티켓|승차|하차|길을|길이|길로|역에서|역으로/],["school",/학교|대학|학생|선생|교수|수업|시험|공부|숙제|전공|경제학|문법|독해|듣기|교과서|도서관|배우|가르치/],["work",/회사|직장|사원|업무|회의|출근|퇴근|무역|통역|발표|일하|아르바이트|사장/],["family",/아빠|엄마|부모|가족|형|누나|언니|오빠|동생|할아버지|할머니|아들|딸|남편|아내|친구|사람/],["food",/밥|식사|음식|아침밥|점심|저녁|빵|고기|생선|야채|과일|사과|물|커피|차를|맥주|먹|마시|맛있|배고/],["time",/오늘|어제|내일|모레|그저께|아침|오전|오후|저녁|밤|시각|시간|분|요일|주말|이번 주|다음 주|지난 주|월요일|화요일|수요일|목요일|금요일|토요일|일요일|날짜|년|월|일째/],["place",/집|방|건물|가게|백화점|병원|은행|우체국|공원|화장실|교실|사무실|도시|나라|한국|일본|서울|도쿄|장소/],["shopping",/쇼핑|사다|팔다|가격|돈|엔|원|비싸|싸다|가게|백화점|물건|선물|계산|카드/],["health",/병원|의사|약|감기|아프|건강|몸|머리|배가|열이|피곤|쉬다/],["weather",/날씨|비가|비는|눈이|바람|덥|춥|맑|흐리|봄|여름|가을|겨울/],["hobby",/취미|스포츠|운동|음악|영화|사진|게임|테니스|축구|야구|노래|춤|독서|책을|재미있|재미없/],["preference",/좋아하|좋아합니다|좋아해|싫어하|싫어합니다|싫어해|원하|싶/],["emotion",/기쁘|슬프|무섭|걱정|행복|마음|기분/],["thought",/생각|알고|알다|모르|기억/],["quantity",/많|적|몇|하나|둘|셋|개|명|마리|권|잔|번|정도|전부|모두/]].filter(([,e])=>e.test(t)).map(([e])=>e);}
_meaningTokens(e){const t=new Set(["저는","나는","제가","우리는","그는","그녀는","이것은","그것은","저것은","합니다","입니다","있습니다","없습니다","했습니다","됩니다","주세요"]);return String(e||"").replace(/[.,!?()\[\]{}·/]/g," ").split(/\s+/).map(e=>e.replace(/(?:은|는|이|가|을|를|에|에서|에게|한테|으로|로|와|과|도|만|의|부터|까지)$/,"").trim()).filter(e=>e.length>=2&&!t.has(e));}
_choiceFeatures(e){const t=String(e||"").trim();if(this.context._choiceFeatureCache||(this.context._choiceFeatureCache=new Map),this.context._choiceFeatureCache.has(t))
return this.context._choiceFeatureCache.get(t);const n=[...t.replace(/[\s.,!?()[\]{}·/]/g,"")],s=[];for(let e=0;e<n.length-1;e++)
s.push(n[e]+n[e+1]);const r={kind:this.actions._meaningKind(t),domains:this.actions._meaningDomains(t),tokens:this.actions._meaningTokens(t),grams:s};return this.context._choiceFeatureCache.size>3e3&&this.context._choiceFeatureCache.clear(),this.context._choiceFeatureCache.set(t,r),r;}
_jaChoiceGrams(e){const t=String(e||"");if(this.context._jaChoiceGramCache||(this.context._jaChoiceGramCache=new Map),this.context._jaChoiceGramCache.has(t))
return this.context._jaChoiceGramCache.get(t);const n=[...t.replace(/[\s。、！？!?]/g,"")],s=[];for(let e=0;e<n.length-1;e++)
s.push(n[e]+n[e+1]);return this.context._jaChoiceGramCache.size>3e3&&this.context._jaChoiceGramCache.clear(),this.context._jaChoiceGramCache.set(t,s),s;}
_meaningSimilarityScore(e,t,n=null,s=null){const r=String(e||"").trim(),a=String(t||"").trim();if(!r||!a||r===a)
return-9999;const i=this.actions._choiceFeatures(r),o=this.actions._choiceFeatures(a),c=i.kind,l=o.kind,d=new Set(["sentence","question","request"]);let u=0;c===l?u+=8:d.has(c)&&d.has(l)?u+=3:u-=5;const h=i.domains,m=o.domains,p=h.filter(e=>m.includes(e)).length;p?u+=10+Math.min(4,2*p):h.length&&(u-=3);const g=[...r].length,y=[...a].length;u+=Math.max(-5,5-0.45*Math.abs(g-y));const f=r.split(/\s+/).length,b=a.split(/\s+/).length;u+=Math.max(-2,2-Math.abs(f-b));const w=new Set(i.tokens),v=new Set(o.tokens);let _=0;w.forEach(e=>{v.has(e)&&_++;}),u+=Math.min(7,2.2*_);const S=new Set(o.grams);let x=0;i.grams.forEach(e=>{S.has(e)&&x++;}),u+=Math.min(8,0.65*x);const k=e=>String(e||"").replace(/[.!?]+$/g,"").slice(-4);if(k(r)&&k(r)===k(a)&&(u+=2.5),n&&s&&n.ch&&s.ch&&Number(n.ch)===Number(s.ch)&&(u+=1.5),n&&s&&(n.j||n.q)&&(s.j||s.q)){
const e=String(n.j||n.q),t=String(s.j||s.q);
u+=Math.max(-2,2-0.12*Math.abs([...e].length-[...t].length));
const r=e.replace(/[。！？!?\s]/g,"").slice(-3),a=t.replace(/[。！？!?\s]/g,"").slice(-3);
r&&r===a&&(u+=2);
const i=new Set(this.actions._jaChoiceGrams(t));
let o=0;
this.actions._jaChoiceGrams(e).forEach(e=>{i.has(e)&&o++;}),u+=Math.min(7,0.55*o);
}return u;}
_hardKoreanVariants(e,t=null,n=4){const s=String(e||"").trim();if(!s)
return[];const r=(s.match(/[.!?]+$/)||[""])[0],a=r?s.slice(0,-r.length):s,i=[],o=e=>{(e=String(e||"").trim())&&e!==a&&!i.includes(e)&&i.push(e+r);},c=(e,t)=>!!e.test(a)&&(t.forEach(t=>o(a.replace(e,t))),!0),l=a.match(/(\d{1,4})/);if(l){
const e=Number(l[1]);
[e+1,Math.max(0,e-1),e>=10?e+5:e+2].forEach(t=>{t!==e&&o(a.replace(l[1],String(t)));});
}if(c(/좋아합니다$/,["좋아하지 않습니다","좋아했습니다","싫어합니다"]),c(/싫어합니다$/,["싫어하지 않습니다","싫어했습니다","좋아합니다"]),c(/가고 싶습니다$/,["가고 싶지 않습니다","갔습니다","갈 예정입니다"]),c(/오고 싶습니다$/,["오고 싶지 않습니다","왔습니다","올 예정입니다"]),c(/먹고 싶습니다$/,["먹고 싶지 않습니다","먹었습니다","먹을 예정입니다"]),c(/마시고 싶습니다$/,["마시고 싶지 않습니다","마셨습니다","마실 예정입니다"]),c(/하고 싶습니다$/,["하고 싶지 않습니다","했습니다","할 예정입니다"]),c(/할 수 있습니다$/,["할 수 없습니다","할 수 있었습니다","해야 합니다"]),c(/수 있습니다$/,["수 없습니다","수 있었습니다"]),c(/있습니다$/,["없습니다","있었습니다","있을지도 모릅니다"]),c(/없습니다$/,["있습니다","없었습니다","없을지도 모릅니다"]),c(/갑니다$/,["가지 않습니다","갔습니다","가려고 합니다"]),c(/옵니다$/,["오지 않습니다","왔습니다","오려고 합니다"]),c(/먹습니다$/,["먹지 않습니다","먹었습니다","먹으려고 합니다"]),c(/마십니다$/,["마시지 않습니다","마셨습니다","마시려고 합니다"]),c(/봅니다$/,["보지 않습니다","봤습니다","보려고 합니다"]),c(/읽습니다$/,["읽지 않습니다","읽었습니다","읽으려고 합니다"]),c(/삽니다$/,["사지 않습니다","샀습니다","사려고 합니다"]),c(/팝니다$/,["팔지 않습니다","팔았습니다","팔려고 합니다"]),c(/만납니다$/,["만나지 않습니다","만났습니다","만나려고 합니다"]),c(/공부합니다$/,["공부하지 않습니다","공부했습니다","공부하려고 합니다"]),c(/일합니다$/,["일하지 않습니다","일했습니다","일하려고 합니다"]),c(/운동합니다$/,["운동하지 않습니다","운동했습니다","운동하려고 합니다"]),c(/좋습니다$/,["좋지 않습니다","좋았습니다","나쁩니다"]),c(/나쁩니다$/,["나쁘지 않습니다","나빴습니다","좋습니다"]),c(/큽니다$/,["크지 않습니다","컸습니다","작습니다"]),c(/작습니다$/,["작지 않습니다","작았습니다","큽니다"]),c(/많습니다$/,["많지 않습니다","많았습니다","적습니다"]),c(/적습니다$/,["적지 않습니다","적었습니다","많습니다"]),c(/비쌉니다$/,["비싸지 않습니다","비쌌습니다","쌉니다"]),c(/쌉니다$/,["싸지 않습니다","쌌습니다","비쌉니다"]),c(/쉽습니다$/,["쉽지 않습니다","쉬웠습니다","어렵습니다"]),c(/어렵습니다$/,["어렵지 않습니다","어려웠습니다","쉽습니다"]),c(/해야 합니다$/,["하지 않아도 됩니다","하면 안 됩니다","할 수 있습니다"]),c(/하지 않아도 됩니다$/,["해야 합니다","하면 안 됩니다"]),/합니다$/.test(a)){
const e=a.slice(0,-3);
o(e+"하지 않습니다"),o(e+"했습니다");
}if(/됩니다$/.test(a)){
const e=a.slice(0,-3);
o(e+"되지 않습니다"),o(e+"되었습니다");
}if(/습니다$/.test(a)&&!/(?:있습니다|없습니다)$/.test(a)){
const e=a.slice(0,-3);
o(e+"지 않습니다");
}if(/집니다$/.test(a)){
const e=a.slice(0,-3);
o(e+"지지 않습니다");
}if(/하지 않습니다$/.test(a)){
const e=a.slice(0,-7);
o(e+"합니다");
}if(/주세요$/.test(a)&&o(a.replace(/주세요$/,"주지 마세요")),/하세요$/.test(a)&&o(a.replace(/하세요$/,"하지 마세요")),/오세요$/.test(a)&&o(a.replace(/오세요$/,"오지 마세요")),/가세요$/.test(a)&&o(a.replace(/가세요$/,"가지 마세요")),/습니까$/.test(a)&&!/(?:있습니까|없습니까)$/.test(a)){
const e=a.slice(0,-3);
o(e+"지 않습니까");
}const d=e=>{const t=[...String(e||"").replace(/[^가-힣]/g,"")];if(!t.length)
return!0;const n=t[t.length-1].charCodeAt(0)-44032;return!(n>=0&&n<=11171)||n%28!=0;},u=a.match(/^(.*?)([^\s]+)입니다$/);if(u){
const e=u[2],t=u[1];
o(t+e+(d(e)?"이":"가")+" 아닙니다"),o(t+e+(d(e)?"이었습니다":"였습니다"));
}const h=a.match(/^(.*?)([^\s]+)입니까$/);if(h){
const e=h[2],t=h[1];
o(t+e+(d(e)?"이":"가")+" 아닙니까"),o(t+e+(d(e)?"이었습니까":"였습니까"));
}const m=a.match(/^(.*?)([^\s]+)(?:이|가) 아닙니다$/);m&&o(m[1]+m[2]+"입니다"),c(/좋아합니까$/,["좋아하지 않습니까","좋아했습니까","싫어합니까"]),c(/싫어합니까$/,["싫어하지 않습니까","싫어했습니까","좋아합니까"]),c(/갑니까$/,["가지 않습니까","갔습니까","가고 싶습니까"]),c(/옵니까$/,["오지 않습니까","왔습니까","오고 싶습니까"]),c(/먹습니까$/,["먹지 않습니까","먹었습니까","먹고 싶습니까"]),c(/마십니까$/,["마시지 않습니까","마셨습니까","마시고 싶습니까"]),c(/있습니까$/,["없습니까","있었습니까","있을 것 같습니까"]),c(/없습니까$/,["있습니까","없었습니까","없을 것 같습니까"]),c(/할 수 있습니까$/,["할 수 없습니까","할 수 있었습니까","해야 합니까"]);const p=String(t&&(t.j||t.q)||"");if(/します[。！？!?]?$/.test(p)&&/합니다$/.test(a)&&i.length<n){
const e=a.slice(0,-3);
o(e+"하지 않습니다"),o(e+"했습니다"),o(e+"하려고 합니다");
}if(/しますか[。！？!?]?$/.test(p)&&/합니까$/.test(a)&&i.length<n){
const e=a.slice(0,-3);
o(e+"하지 않습니까"),o(e+"했습니까"),o(e+"하려고 합니까");
}return i.slice(0,n);}
_hardJapaneseVariants(e,t=4){const n=String(e||"").trim();if(!n)
return[];const s=(n.match(/[。！？!?]+$/)||[""])[0],r=s?n.slice(0,-s.length):n,a=[],i=e=>{(e=String(e||"").trim())&&e!==r&&!a.includes(e)&&a.push(e+s);},o=(e,t)=>!!e.test(r)&&(t.forEach(t=>i(r.replace(e,t))),!0),c=r.match(/(\d{1,4})/);if(c){
const e=Number(c[1]);
[e+1,Math.max(0,e-1),e>=10?e+5:e+2].forEach(t=>{t!==e&&i(r.replace(c[1],String(t)));});
}return o(/たいです$/,["たくないです","たかったです","たいですか"]),o(/て います$/,["て いません","て いました","て いますか"]),o(/ています$/,["ていません","ていました","ていますか"]),o(/ました$/,["ませんでした","ます","ましたか"]),o(/ません$/,["ます","ました","ませんでした"]),o(/ます$/,["ません","ました","ますか"]),o(/あります$/,["ありません","ありました","ありますか"]),o(/います$/,["いません","いました","いますか"]),o(/できます$/,["できません","できました","できますか"]),o(/好きです$/,["好きでは ありません","好きでした","嫌いです"]),o(/嫌いです$/,["嫌いでは ありません","嫌いでした","好きです"]),o(/大丈夫です$/,["大丈夫では ありません","大丈夫でした","大丈夫ですか"]),a.slice(0,t);}
pickMeaningDistractors(e,t,n=3,s={}){const r=s.source||null,a=this.actions._choiceFeatures(e),i=a.domains,o=a.kind,c=[],l=new Set([String(e||"").trim()]);(t||[]).forEach(t=>{const n=t&&"object"==typeof t?t:{m:String(t||"")},s=String(n.m??n.a??n.value??"").trim();if(!s||l.has(s))
return;l.add(s);const a=this.actions._choiceFeatures(s),i=a.kind,o=a.domains,d=this.actions._meaningSimilarityScore(e,s,r,n)+0.12*Math.random();c.push({value:s,obj:n,kind:i,domains:o,score:d});}),c.sort((e,t)=>t.score-e.score);const d=c.filter(e=>i.length&&e.domains.some(e=>i.includes(e))&&e.kind===o),u=c.filter(e=>e.kind===o),h=[],m=t=>{(t=String(t||"").trim())&&t!==String(e||"").trim()&&!h.includes(t)&&h.length<n&&h.push(t);},p=e=>{e&&m(e.value);};["sentence","predicate","question","request"].includes(o)&&this.actions._hardKoreanVariants(e,r,n).forEach(m);const g=d.slice(0,Math.min(12,d.length));this.actions.shuffle(g).forEach(p);const y=u.slice(0,Math.min(18,u.length));return this.actions.shuffle(y).forEach(p),c.forEach(p),h.slice(0,n);}
pickJapaneseDistractors(e,t,n=3,s={}){const r=s.source||null,a=[],i=t=>{(t=String(t||"").trim())&&t!==String(e||"").trim()&&!a.includes(t)&&a.length<n&&a.push(t);};this.actions._hardJapaneseVariants(e,n).forEach(i);const o=String(e||"");return(t||[]).map(e=>{const t=e&&"object"==typeof e?e:{j:String(e||"")},n=String(t.j??t.q??t.value??"").trim();if(!n||n===o)
return null;let s=Math.max(-6,8-0.45*Math.abs([...n].length-[...o].length));const a=o.replace(/[。！？!?\s]/g,""),i=n.replace(/[。！？!?\s]/g,""),c=e=>e.slice(-5);c(a)&&c(a)===c(i)&&(s+=7);const l=new Set(a.split(/[、，,]/).filter(Boolean));let d=0;return l.forEach(e=>{e&&i.includes(e)&&d++;}),s+=2*d,r&&t&&r.ch&&t.ch&&Number(r.ch)===Number(t.ch)&&(s+=1.5),{v:n,sc:s+0.12*Math.random()};}).filter(Boolean).sort((e,t)=>t.sc-e.sc).forEach(e=>i(e.v)),a.slice(0,n);}
pickGrammarDistractors(e,t=3){
const $data=this.data;
const n=$data.GrammarPatternDB.patterns.find(t=>t.p===e),s=$data.GrammarPatternDB.patterns.filter(t=>t.p!==e),r={condition:["condition","concession","correlation"],concession:["concession","condition"],giving:["giving","request"],request:["request","giving"],habit:["habit","decision"],decision:["decision","habit"],experience:["experience","exp"],exp:["exp","experience"],uncertain:["uncertain","opinion"],opinion:["opinion","uncertain"],te:["te","prohibit","must"],prohibit:["prohibit","te","must"],must:["must","prohibit","te"]},a=["ない","ても","こと","よう","たら","ば","ところ","もら","くれ","あげ","すぎ","から","ほう","あります","つもり","予定"],i=t=>{let s=0;n&&(t.group===n.group?s+=28:(r[n.group]||[]).includes(t.group)&&(s+=12),n.desc&&t.desc&&n.desc===t.desc&&(s+=5)),s+=Math.max(-5,7-1.1*Math.abs([...t.p].length-[...e].length)),a.forEach(n=>{e.includes(n)&&t.p.includes(n)&&(s+=4);});const i=String(e),o=String(t.p);return i[0]===o[0]&&(s+=1.5),i.slice(-2)===o.slice(-2)&&(s+=2),s+0.08*Math.random();};return s.map(e=>({p:e.p,sc:i(e)})).sort((e,t)=>t.sc-e.sc).map(e=>e.p).filter((e,t,n)=>n.indexOf(e)===t).slice(0,t);}
_readingSimilarityScore(e,t,n=null,s=null){const r=String(e||"").replace(/\s+/g,""),a=String(t||"").replace(/\s+/g,"");if(!r||!a||r===a)
return-9999;let i=0;i+=Math.max(-4,6-2*Math.abs([...r].length-[...a].length)),r[0]===a[0]&&(i+=4),r.slice(-1)===a.slice(-1)&&(i+=2);const o=e=>{const t=[...e],n=[];for(let e=0;e<t.length-1;e++)
n.push(t[e]+t[e+1]);return n;},c=new Set(o(a));return i+=2*o(r).filter(e=>c.has(e)).length,n&&s&&n.ch===s.ch&&(i+=1),i;}
pickReadingDistractors(e,t,n=3){const s=String(e&&e.h||""),r=new Set([s]),a=[];return(t||[]).forEach(t=>{t&&t.h&&!r.has(t.h)&&(r.add(t.h),a.push({w:t,score:this.actions._readingSimilarityScore(s,t.h,e,t)+0.15*Math.random()}));}),a.sort((e,t)=>t.score-e.score),a.slice(0,n).map(e=>e.w.h);}
getQuizMeaningText(e,t){const n=String(t||"").trim();if(!n)
return"";const s=n.replace(/\s*\([^()]*\)\s*$/,"").trim(),r=String(e&&(e.k||e.q||e.target||e.raw&&e.raw.k)||"").trim();return/[・･]/.test(r)?s.replace(/\s*[／/]\s*/g," / ").trim():s.split(/[／/]/)[0].trim();}
makeMeaningDistractors(e,t){const n=this.actions.getQuizMeaningText(e,e[t]),s=n,r=[],a=e=>{(e=e&&e.trim())&&e!==s&&e!==n&&!r.includes(e)&&r.push(e);};/있다$/.test(s)?(a(s.replace(/있다$/,"없다")),a(s.replace(/있다$/,"있었다"))):/없다$/.test(s)?(a(s.replace(/없다$/,"있다")),a(s.replace(/없다$/,"없었다"))):/하다$/.test(s)?(a(s.replace(/하다$/,"했다")),a(s.replace(/하다$/,"하지 않다"))):/되다$/.test(s)?(a(s.replace(/되다$/,"됐다")),a(s.replace(/되다$/,"되지 않다"))):/이다$/.test(s)?a(s.replace(/이다$/,"이 아니다")):/다$/.test(s)&&s.length>=2&&a(s.slice(0,-1)+"지 않다");const i=this.actions.getUnifiedPool().filter(t=>t.type===e.type&&t.q!==e.q).map(e=>({m:this.actions.getQuizMeaningText(e,e.a||e.m),ch:e.ch,q:e.q,h:e.h})).filter(e=>e.m&&e.m!==s&&e.m!==n),o=r.map(t=>({m:t,ch:e.ch,q:e.q})).concat(i);return this.actions.pickMeaningDistractors(n,o,3,{source:e,mode:"srs-meaning"});}
}
class EvaluationService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
isMockExamActive(){return!(!this.context.mockState||!this.context.state||"review"!==this.context.state.baseMode);}
submitMockChoice(e,t){
const $platform=this.platform;
if(!e||this.context.state._answerReady)
return;this.context.state._answerReady=!0;const n=e&&e.parentElement;n&&Array.from(n.children).forEach(e=>e.disabled=!0),e&&e.classList.add("exam-picked"),this.context.state.ttsLocked=!1,this.context.pendingQuality=t?3:1;const s=this.context.state,r=this.context.state.idx,a=this.context.pendingQuality;$platform.setTimeout(()=>{this.context.state===s&&this.context.state.idx===r&&this.actions.evaluate(a);},160);}
_baseEvaluate(e){
const $platform=this.platform;
const entryScreen=$platform.document.getElementById("screen-study");
if(this.context.isEvaluating||!entryScreen||!entryScreen.classList.contains("active")||!this.context.state||!Array.isArray(this.context.state.queue)||!this.context.state.queue[this.context.state.idx]||!this.context.state._answerReady)
return!1;
const score=Number(e);
if(e==null||!Number.isInteger(score)||score<0||score>5)
return!1;
e=score===0?1:score;
try{if(!this.context.state.queue||0===this.context.state.queue.length)
return;if(!$platform.document.getElementById("screen-study").classList.contains("active"))
return;if(this.context.isEvaluating)
return;this.context.isEvaluating=!0;const t=this.context.state.queue[this.context.state.idx];if(!t)
return void(this.context.isEvaluating=!1);if(t._dailySentence&&!this.context.state._answerReady){this.context.isEvaluating=!1;return!1;}const n=this.actions.getItemKey(t);let s=!1;const r=["srs","conj"].includes(this.context.state.mode),a=r&&!this.context.srs.data[n];(r||["particle","grammar","cloze","confuse","advanced","examvocab"].includes(this.context.state.mode))&&(e<3?(r&&this.context.srs.updateItem(n,e,t._dailySentence?.index),this.actions.addWrongNote(t)):r&&(s=this.context.srs.updateItem(n,e,t._dailySentence?.index),a&&"conj"===this.context.state.mode&&this.actions.announceConjugationUnlock())),s&&(n.length>14&&n.slice(0,14),this.context._lastGraduatedAt=$platform.Date.now());const i=n,o="conj"===this.context.state.mode?"conj":"particle"===this.context.state.mode?"particle":"advanced"===this.context.state.mode?"reading":"examvocab"===this.context.state.mode?"meaning":["grammar","cloze","confuse"].includes(this.context.state.mode)?"grammar":"sentence"===t.type||"dialogue"===t.type?"recall":"meaning";if(this.actions.recordSkill(i,o,e>=3),e>=3&&this.actions.removeWrongNoteItem(t,t._qmode||this.context.state.mode),this.context.mockState&&"review"===this.context.state.baseMode){
const n=this.context.state.mode||t._qmode||"reading";
this.context.mockState.breakdown[n]||(this.context.mockState.breakdown[n]={correct:0,total:0}),this.context.mockState.breakdown[n].total++,this.context.mockState.reviewTotal++,e>=3?(this.context.mockState.breakdown[n].correct++,this.context.mockState.reviewCorrect++):Array.isArray(this.context.mockState.wrongItems)&&this.context.mockState.wrongItems.push({kind:n,ch:this.actions.itemChapter(t)||0,q:t.full||t.q||t.j||"",a:t.a||t.m||""});
}this.context.state.idx++;const c=this.context.state.queue,l=this.context.state.idx,d=this.context._studyViewEpoch;this.context._gradeTimer=$platform.setTimeout(()=>{this.context.state.queue===c&&this.context.state.idx===l&&this.context._studyViewEpoch===d&&$platform.document.getElementById("screen-study")?.classList.contains("active")&&(this.actions.loadQuestion(),this.context.isEvaluating=!1);},80);
}
catch(error){
this.context.isEvaluating=!1;
if(error.name!=="IROHAStorageError")throw error;
this.actions.showToast(error.message,4e3);
return!1;
}
}
}
class PresentationService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
syncFuriganaUI(){
const $platform=this.platform;
const locked=!!this.context.mockState;$platform.document.body.classList.toggle("furi-off",!this.context.furiOn);$platform.document.body.classList.toggle("mock-exam-active",locked);for(const button of $platform.document.querySelectorAll(".furi-toggle,#btnFuri,.v7-modal-furi"))
window.IROHA_READING.paint(button,this.context.furiOn,locked||button.classList.contains("iroha-reading-lock"));
}
paintReadingButtonState(){
const on=!!this.platform.window.app?.furiOn;
for(const button of this.platform.document.querySelectorAll('.furi-toggle,#btnFuri,.v7-modal-furi')){
if(button.classList.contains('exam-lock'))continue;
window.IROHA_READING.paint(button,on,false);
}
}
toggleFurigana(){
const $data=this.data;
const $platform=this.platform;
this.context.mockState?this.actions.showToast("JPT형 진단 중에는 읽는 법을 가려요",1500):(this.context.furiOn=!this.context.furiOn,(0,$data.safeStorageSet)("jp_furi",this.context.furiOn?"on":"off"),this.actions.syncFuriganaUI(),this.actions.showToast(this.context.furiOn?"읽는 법 켜짐":"읽는 법 꺼짐",1100));}
showMastered(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("mastered-modal"),t=$platform.document.getElementById("masteredChapterSelect");if(!e||!t)
return;t.options.length||(t.innerHTML="<option value=\"all\">모든 장</option>"+$data.CoreDB.chapters.map(e=>`<option value="${e}">${e}장</option>`).join(""));const n=null==this.context.masteredChapterFilter?"all":String(this.context.masteredChapterFilter);[...t.options].some(e=>e.value===n)?t.value=n:(this.context.masteredChapterFilter="all",t.value="all"),this.actions.renderMasteredList(),this.actions.syncFuriganaUI(),"flex"!==e.style.display&&this.actions.pushNav(),e.style.display="flex";}
setMasteredChapter(e){this.context.masteredChapterFilter="all"===e?"all":Number(e),this.actions.renderMasteredList();}
renderMasteredList(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("mastered-list"),t=$platform.document.getElementById("masteredFilterCount");if(!e)
return;const n=null==this.context.masteredChapterFilter?"all":this.context.masteredChapterFilter,s=("all"===n?[...new Map(this.actions._rbCombinedWords().concat(this.actions.getUnifiedPool($data.CoreDB.chapters).filter(e=>"word"!==e.type)).map(e=>[this.actions.getItemKey(e,"srs"),e])).values()]:this.actions.getUnifiedPool([Number(n)])).filter(e=>{if("all"!==n&&Number(e.ch)!==Number(n))
return!1;const t=this.context.srs.data[(0,$data.getSRSKey)(e,"srs")];return!(!t||!this.context.srs.isMastered(t));}).sort((e,t)=>(Number(e.ch)||0)-(Number(t.ch)||0)||String(e.q).localeCompare(String(t.q),"ja"));if(t&&(t.textContent=`${s.length}개`),!s.length){
const t="all"===n?"모든 장":`${n}장`;
return void(e.innerHTML=`<div class="mastered-empty">${(0,$data.escapeHTML)(t)}에는 아직 장기 기억 항목이 없습니다.<br>복습을 이어가면 이곳에 쌓여요.</div>`);
}const r={word:"단어",sentence:"예문",dialogue:"회화"};e.innerHTML="",s.forEach(t=>{const n=$platform.document.createElement("div");n.className="mastered-item";const s=$platform.document.createElement("div");s.className="mastered-item-copy";const a=$platform.document.createElement("span");a.className="mastered-item-meta",a.textContent=`${t.ch||"-"}장 · ${r[t.type]||t.type||"학습"}`;const i=$platform.document.createElement("div");i.className="mastered-item-ja",i.innerHTML=(0,$data.furigana)(t.q,t.h);const o=$platform.document.createElement("div");o.className="mastered-item-mean",o.textContent=t.a||t.m||"",s.append(a,i,o);const c=$platform.document.createElement("button");c.type="button",c.textContent="복습으로",c.onclick=()=>this.actions.cancelMastered((0,$data.getSRSKey)(t,"srs")),n.append(s,c),e.appendChild(n);}),this.actions.syncFuriganaUI();}
cancelMastered(e){
const $data=this.data;
const $platform=this.platform;
let t=this.context.srs.data[e];t&&(t.interval=0,t.reps=0,t.ef=2.5,t.nextReviewDate=$platform.Date.now()-1e4,(0,$data.safeStorageSet)(this.context.srs.storageKey,JSON.stringify(this.context.srs.data))),this.actions.updateDashboard(),this.actions.renderMasteredList();}
openSettings(){
const $platform=this.platform;
this.context.navDepth++,$platform.history.pushState({depth:this.context.navDepth},"");const e=$platform.document.querySelector(".screen.active"),t=e?e.id.replace("screen-",""):"zen";this.context.screenStack.push({screen:t}),this.actions.switchScreen("settings"),this.actions.renderPracChips(),this.actions.renderVoiceOptions();}
renderExamBlank(e){
const $data=this.data;
let t=(0,$data.escapeHTML)(String(e||""));return t=t.replace(/〔\s*___\s*〕/g,"<span class=\"grammar-blank exam-blank\">〔 ___ 〕</span>"),t=t.replace(/（[\s　]*）/g,"<span class=\"grammar-blank exam-blank\">（\u3000）</span>"),t;}
renderExamVocabOptions(e){
const $data=this.data;
const $platform=this.platform;
const t=$platform.document.getElementById("optContainer");t.style.display="grid",t.innerHTML="",t.style.gridTemplateColumns="reading"===e.vocabType?"1fr 1fr":"1fr",this.actions.shuffle([...(e.opts||[])]).forEach(n=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.innerText=n,s.onclick=()=>{if(s.disabled)
return;const r=n===e.a;if(this.actions.isMockExamActive())
this.actions.submitMockChoice(s,r);
else{
if(Array.from(t.children).forEach(e=>e.disabled=!0),s.classList.add(r?"correct":"wrong"),r||Array.from(t.children).forEach(t=>{t.innerText===e.a&&t.classList.add("correct");}),"lowcheck"===this.context.state.sessionKind){
const t=$platform.document.getElementById("qMainText"),n=$platform.document.getElementById("qSubMean"),s=$platform.document.getElementById("qSubHira"),r=$platform.document.getElementById("answerArea");
t&&(t.innerHTML=(0,$data.furigana)(e.q,e.h||""),t.style.fontSize="40px"),s&&(s.style.display="none"),n&&(n.innerText=e.a||e.m||""),r&&(r.style.display="flex"),this.context.state.ttsLocked=!1;
const a=$platform.document.getElementById("btnSpeaker");
a&&(a.style.display="flex");
const i=$platform.document.getElementById("screen-study");
i&&i.classList.add("lowcheck-revealed");
}
this.actions.showMeaningfulFeedback?.(e,n,r,e.a),this.actions.showNextBtn(r?3:1);
}},t.appendChild(s);});}
renderAdvancedOptions(e){
const $platform=this.platform;
const t=$platform.document.getElementById("optContainer");t.style.display="grid",t.innerHTML="",t.style.gridTemplateColumns="1fr",this.actions.shuffle([...(e.opts||[])]).forEach(n=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.innerText=n,s.onclick=()=>{if(s.disabled)
return;const r=n===e.a;this.actions.isMockExamActive()?this.actions.submitMockChoice(s,r):(Array.from(t.children).forEach(e=>e.disabled=!0),s.classList.add(r?"correct":"wrong"),r||Array.from(t.children).forEach(t=>{t.innerText===e.a&&t.classList.add("correct");}),$platform.document.getElementById("qSubMean").innerText=e.m||"",$platform.document.getElementById("answerArea").style.display="flex",this.actions.showMeaningfulFeedback?.(e,n,r,e.a),this.actions.showNextBtn(r?3:1));},t.appendChild(s);});}
renderConjOptions(e){
const $data=this.data;
const $platform=this.platform;
const t=$platform.document.getElementById("optContainer");if(t.style.display="grid",t.innerHTML="",t.style.gridTemplateColumns="1fr 1fr",(!e.baseH||!e.isAdj&&!e.group)&&this.context.state.fromWrongNote){
const t=this.actions.rehydrateWrongNoteItem(e);
Object.assign(e,t);
}let n=[];try{
n=this.actions.makeConjDistractors(e);
}
catch(e){
n=[];
}const s=[e.a,...n].filter(Boolean);if(s.length<2){
const t=[...(0,$data.buildConjugationPool)(this.actions.getUnlockedForms().filter(e=>!e.startsWith("a_"))),...(0,$data.buildAdjPool)(this.actions.getUnlockedForms().filter(e=>e.startsWith("a_")))].filter(t=>t.a&&t.a!==e.a&&(!e.formId||t.formId===e.formId));
for(const e of this.actions.shuffle(t))
if(s.includes(e.a)||s.push(e.a),s.length>=4)
break;
}this.actions.shuffle(s).forEach(n=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.classList.add('iroha-conjugation-option'),s.innerText=n,s.onclick=()=>{if(s.disabled)
return;Array.from(t.children).forEach(e=>e.disabled=!0),this.context.state.ttsLocked=!1;const r=n===e.a;this.actions.isMockExamActive()?this.actions.submitMockChoice(s,r):(s.classList.add(r?"correct":"wrong"),r||Array.from(t.children).forEach(t=>{t.innerText===e.a&&t.classList.add("correct");}),this.actions.revealConj(e,r,n),this.actions.collapseOptions(t,r?180:320,()=>this.actions.showNextBtn(r?3:1)));},t.appendChild(s);});}
revealConj(e,t){
const $data=this.data;
const $platform=this.platform;
const n=$platform.document.getElementById("qCueHint");if(t)
n.style.display="none";
else{
const t=this.actions.getConjTipKey(e),s=e.isAdj?$data.ConjugationDB.adjTips[t]:$data.ConjugationDB.tips[t];
n.innerText=s||"정답: "+e.a,n.style.display="inline-block";
}$platform.document.getElementById("qMainText").innerHTML=(0,$data.furigana)(e.q,e.h),$platform.document.getElementById("qSubHira").innerText=e.a+"  ("+e.formLabel+")",$platform.document.getElementById("qSubMean").innerText=e.m,$platform.document.getElementById("answerArea").style.display="flex",$platform.document.getElementById("btnSpeaker").style.display="flex";}
announceConjugationUnlock(){
const $data=this.data;
const $platform=this.platform;
const e=Object.keys(this.context.srs.data).filter(e=>e.startsWith("conj:")).length;[...$data.ConjugationDB.forms,...$data.ConjugationDB.adjForms].forEach(t=>{e===t.unlockAt&&$platform.setTimeout(()=>this.actions.showToast("🔓 해금: "+t.label+" ("+t.desc+")",3e3),900);});}
renderGrammarOptions(e){
const $platform=this.platform;
const t=$platform.document.getElementById("optContainer");let n;if(t.style.display="grid",t.innerHTML="",t.style.gridTemplateColumns="1fr",e.opts)
n=this.actions.shuffle([...e.opts]);
else{
const t=this.actions.pickGrammarDistractors(e.a,3);
n=this.actions.shuffle([e.a,...t]);
}n.forEach(n=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.style.justifyContent="flex-start",s.style.fontSize="16px",s.style.fontWeight="500",s.innerText=n,s.dataset.optionText=n,s.onclick=()=>{if(s.disabled)
return;Array.from(t.children).forEach(e=>e.disabled=!0),this.context.state.ttsLocked=!1;const r=n===e.a;this.actions.isMockExamActive()?this.actions.submitMockChoice(s,r):(r?s.classList.add("correct"):(s.classList.add("wrong"),Array.from(t.children).forEach(t=>{t.innerText===e.a&&t.classList.add("correct");})),this.actions.revealGrammar(e,r,n),this.actions.collapseOptions(t,r?180:320,()=>this.actions.showNextBtn(r?3:1)));},t.appendChild(s);});}
revealGrammar(e,t){
const $data=this.data;
const $platform=this.platform;
let n=(0,$data.furigana)(e.full,e.h);try{
const t=e.a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
n=n.replace(new RegExp(t),"<span style=\"color:var(--seal-red); font-weight:900;\">"+e.a+"</span>");
}
catch{}$platform.document.getElementById("qMainText").innerHTML=n;const s=$platform.document.getElementById("qCueHint");!t&&e.desc?(s.innerText="💡 "+e.desc+": "+e.a,s.style.display="inline-block"):s.style.display="none",$platform.document.getElementById("qSubHira").style.display="none",$platform.document.getElementById("qSubMean").innerText=e.m,$platform.document.getElementById("answerArea").style.display="flex",$platform.document.getElementById("btnSpeaker").style.display="flex",this.actions.autoTTS();}
renderParticleOptions(e){
const $data=this.data;
const $platform=this.platform;
const t=$platform.document.getElementById("optContainer");t.style.display="grid",t.innerHTML="",t.style.gridTemplateColumns="1fr 1fr";let n=Array.isArray(e.opts)&&4===e.opts.length?e.opts.slice():this.actions._particleOptions(e.a,e.q,e.full);4!==n.length&&(n=[e.a,...($data.ParticleDB.confuse[e.a]||[]),...$data.ParticleDB.list].filter((e,t,n)=>e&&n.indexOf(e)===t).slice(0,4)),n=this.actions.shuffle(n),n.forEach(n=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.style.justifyContent="flex-start",s.style.fontSize="16px",s.style.fontWeight="500",s.innerText=n,s.onclick=()=>{if(s.disabled)
return;Array.from(t.children).forEach(e=>e.disabled=!0),this.context.state.ttsLocked=!1;const r=n===e.a;this.actions.isMockExamActive()?this.actions.submitMockChoice(s,r):(r?s.classList.add("correct"):(s.classList.add("wrong"),Array.from(t.children).forEach(t=>{t.innerText===e.a&&t.classList.add("correct");})),this.actions.revealParticle(e,r,n),this.actions.collapseOptions(t,r?180:320,()=>this.actions.showNextBtn(r?3:1)));},t.appendChild(s);});}
revealParticle(e,t){
const $data=this.data;
const $platform=this.platform;
$platform.document.getElementById("qMainText").innerHTML=(0,$data.furigana)(e.full,e.h);const n=$platform.document.getElementById("qCueHint");t?n.style.display="none":(n.innerText=$data.ParticleDB.tips[e.a]||"",n.style.display="inline-block"),$platform.document.getElementById("qSubHira").style.display="none",$platform.document.getElementById("qSubMean").innerText=e.m,$platform.document.getElementById("answerArea").style.display="flex",$platform.document.getElementById("btnSpeaker").style.display="flex",this.actions.autoTTS();}
getSentenceBlankTarget(e){
const $data=this.data;
const t=String(e&&e.q||"");if(!t)
return"";const n=[...t.replace(/[\s。、！？!?「」『』（）()]/g,"")].length,s=e=>{const t=[...String(e||"")].length;return t>=n||t>=Math.max(5,Math.ceil(0.72*n));},r=e&&e.raw&&e.raw.k?String(e.raw.k):"";if(r&&r.length>=2&&[...r].length<=10&&!/\s/.test(r)&&t.includes(r)&&!/[。！？!?、，]/.test(r)&&!s(r))
return r;const a=this.actions.itemChapter(e),i=[],o=(e,n=!1)=>{if(!(e=String(e||"").trim())||[...e].length<2&&!/[\u3400-\u9fff\u3005]/.test(e)||[...e].length>10||/[~〜～\s。！？!?、，]/.test(e))
return;if(this.actions._findQuizTermIndex(t,e)<0||s(e))
return;let r=Math.min(8,[...e].length);/[\u3400-\u9fff\u3005]/.test(e)&&(r+=4),/^(?:私|わたし|僕|あなた|これ|それ|あれ|ここ|そこ|あそこ|今日)$/.test(e)&&(r-=5),/^(?:何|誰|どこ|どう|いつ|どれ|どちら)$/.test(e)&&(r-=2),n||(r+=2),i.push({term:e,score:r});};if($data.CoreDB.master.filter(e=>(!a||e.ch===a)&&this.actions._isActiveStudyWord(e)).forEach(e=>{const t=String(e.k||"");(t.match(/[・･]/g)||[]).length>=1&&!/[~〜～]/.test(t)?t.split(/[・･]/).forEach(e=>o(e,!0)):o(t,!1);}),i.sort((e,t)=>t.score-e.score||[...t.term].length-[...e.term].length),i.length)
return i[0].term;const c=t.replace(/([。！？!?、，])/g,"$1 ").split(/\s+/).map(e=>e.replace(/^[「『（(【\[]+|[」』）)】\]。！？!?、，]+$/g,"")).filter(Boolean),l=/(?:は|が|を|に|へ|で|と|も|の|や|か|ね|よ)$/,d=/^(?:でも|しかし|そして|それから|だから|では|じゃ|また|まだ|もう|私|わたし|僕|あなた|これ|それ|あれ|ここ|そこ|あそこ)$/,u=/^(?:どう|どこ|だれ|誰|何|いつ|どちら|どれ|なぜ|どうして)/,h=/(?:です|ます|ません|ました|でした|でしょう|ましょう|たいです|ほしいです|欲しいです|ています|ていました)$/,m=/(?:たい|ほしい|欲しい|ない|なかった|する|した|して|いる|いた|ある|あった|なる|なった|始め|終わ|思います|思いました)$/,p=c.map((e,t)=>{let n=0;const r=[...e].length;(r<2||r>14||s(e))&&(n-=30),d.test(e)&&(n-=16),u.test(e)&&(n-=12),h.test(e)?n+=18:m.test(e)&&(n+=11),/[\u3400-\u9fff\u3005]/.test(e)&&(n+=5),l.test(e)&&!h.test(e)&&(n-=6),/さんの$/.test(e)&&(n-=8),/^(?:ですか|ますか|どうですか)$/.test(e)&&(n-=12),n+=Math.min(5,0.45*r);const a=(c.length-1) / 2;return n-=0.18*Math.abs(t-a),{surface:e,score:n};}).filter(e=>e.score>-20&&!s(e.surface)&&t.includes(e.surface));if(p.sort((e,t)=>t.score-e.score),p.length)
return p[0].surface;const g=t.replace(/[。！？!?]+$/g,""),y=g.match(/(?:ですね|ですよ|ですか|です|でした|ますか|ます|ました|ません)$/);if(y){
const e=g.slice(0,g.length-y[0].length).split(/[\s、，,はがをにでへとも]/).filter(Boolean),t=e.length?e[e.length-1]:"";
if(t&&[...t].length>=2&&[...t].length<=8&&!s(t)&&!/[。！？!?、，]/.test(t))
return t;
}return"";}
blankSentenceHTML(e){
const $data=this.data;
const t=String(e&&e.q||""),n=this.actions.getSentenceBlankTarget(e);return n?(0,$data.blankFurigana)(t,e&&e.h,n,"<span class=\"grammar-blank recall-blank\">（\u3000\u3000）</span>"):(0,$data.furigana)(t,e&&e.h);}
buildHintText(e,t){
const $data=this.data;
const n=[...String(e||"")];let s=!0;const r=n.map((e,n)=>{if(/[\s、。！？!?]/.test(e))
return s=!0,e;const r=s;return s=!1,t>=1&&r||t>=2&&n%2==0?e:"○";}).join(""),a=Math.min(3,t+1),i=t<2?"한 번 더 누르면 조금 더 보여요":"마지막 힌트예요";return"<span class=\"hint-kicker\">HINT "+a+" / 3</span><strong class=\"hint-mask\">"+(0,$data.escapeHTML)(r)+"</strong><span class=\"hint-action\">"+i+"</span>";}
collapseOptions(options,delay,showNext){
 // The result view keeps the graded choices in an expandable panel.
 showNext?.();}
showNextBtn(e){
const $platform=this.platform;
if(this.context.state&&"srs"===this.context.state.mode&&null==this.context._recallResponseMs&&null!=this.context._recallShownAt){
const e="undefined"!=typeof $platform.performance&&$platform.performance.now?$platform.performance.now():$platform.Date.now();
this.context._recallResponseMs=Math.max(0,e-this.context._recallShownAt);
}this.context.state._answerReady=!0,this.context.pendingQuality=e,$platform.document.getElementById("btnNext").style.display="flex";}
showQuizAnswer(e){
const $data=this.data;
const $platform=this.platform;
$platform.document.getElementById("qMainText").innerHTML=(0,$data.furigana)(e.q,e.h),$platform.document.getElementById("qMainText").style.fontSize="sentence"===e.type||"dialogue"===e.type?"24px":"34px",$platform.document.getElementById("qCueHint").style.display="none",$platform.document.getElementById("qSubHira").style.display="none",$platform.document.getElementById("qSubMean").innerText=e.a||e.m||"",$platform.document.getElementById("answerArea").style.display="flex",this.context.state.ttsLocked=!1,$platform.document.getElementById("btnSpeaker").style.display="flex","function"==typeof this.context.applyAdaptiveStudyTypography&&this.actions.applyAdaptiveStudyTypography(),this.actions.autoTTS();}
buildMockReport(e){
const $platform=this.platform;
const t=Number(e.listenTotal)||0,n=Number(e.listenCorrect)||0,s=Number(e.reviewTotal)||0,r=Number(e.reviewCorrect)||0,a=t+s,i=n+r,o=e.breakdown||{},c={listen:"청해",grammar:"문법",cloze:"어휘·문맥",examvocab:"어휘·한자",particle:"조사",confuse:"표현 구별",conj:"활용",advanced:"심화 독해"},l=Object.entries(o).filter(([,e])=>e&&e.total>0).map(([e,t])=>({key:e,label:c[e]||e,total:t.total,correct:t.correct,rate:t.correct/ t.total})),d=l.slice().sort((e,t)=>t.rate-e.rate||t.total-e.total),u=l.slice().sort((e,t)=>e.rate-t.rate||t.total-e.total),h=d[0]||{label:"-",rate:0},m=u[0]||{label:"-",rate:0},p=this.actions.estimateMockJpt(i,a),g=l.length?Math.max(...l.map(e=>e.rate))-Math.min(...l.map(e=>e.rate)):0,y=l.length>=2&&m.rate>=0.9&&g<=0.05,f=y?"전 영역 안정":h.label,b=y?"뚜렷한 약점 없음":m.label,w=y?"다음 추천: 실전 감각 유지 · 다음 주 JPT형 누적진단":`다음 추천: ${{listen:"사운드 퀘스트",grammar:"문법 빈칸",cloze:"문맥 학습",examvocab:"단어 복습",particle:"조사 집중",confuse:"비교 퀴즈",conj:"활용 드릴",advanced:"심화 독해"}[m.key]||"오늘 자동루틴"} · 약점 5~10문제만 집중`;return{date:$platform.Date.now(),correct:i,total:a,listenCorrect:n,listenTotal:t,readCorrect:r,readTotal:s,estimate:p,scoreModel:6,targetScore:550,breakdown:o,strong:f,weak:b,next:w,durationSec:Math.max(0,Math.round(($platform.Date.now()-(Number(e.startedAt)||$platform.Date.now())) / 1e3)),wrongItems:Array.isArray(e.wrongItems)?e.wrongItems.slice(0,40):[]};}
renderMockReport(e){
const $data=this.data;
const $platform=this.platform;
const t=$platform.document.getElementById("mockReportBox");if(!t||!e)
return;t.classList.add("show"),t.classList.remove("expanded");const n=$platform.document.getElementById("complete-overlay");n&&n.classList.add("mock-result-mode");const s=(e,t)=>t?Math.round(e/ t*100):0;$platform.document.getElementById("mockReportScore").textContent=e.estimate,$platform.document.getElementById("mockReportListen").textContent=`${s(e.listenCorrect,e.listenTotal)}% · ${e.listenCorrect}/${e.listenTotal}`,$platform.document.getElementById("mockReportRead").textContent=`${s(e.readCorrect,e.readTotal)}% · ${e.readCorrect}/${e.readTotal}`,$platform.document.getElementById("mockReportStrong").textContent=e.strong||"-",$platform.document.getElementById("mockReportWeak").textContent=e.weak||"-";const r=$platform.document.getElementById("mockReportBreakdown");if(r){
const t={listen:"청해",grammar:"문법",cloze:"어휘·문맥",examvocab:"어휘",particle:"조사",confuse:"표현",conj:"활용",advanced:"심화"};
r.innerHTML=Object.entries(e.breakdown||{}).filter(([,e])=>e&&e.total>0).map(([e,n])=>`<span>${(0,$data.escapeHTML)(t[e]||e)} ${Math.round((Number(n.correct)||0) / (Number(n.total)||1)*100)}%</span>`).join("");
}const a=$platform.document.getElementById("mockReportNext");a&&(a.textContent=String(e.next||"다음 추천: 실전 감각 유지").replace(/^다음 추천:\s*/,"다음 · "));const i=$platform.document.getElementById("mockReportWrong");if(i){
const t=Array.isArray(e.wrongItems)?e.wrongItems:[],n=Math.max(0,(Number(e.total)||0)-(Number(e.correct)||0));
if(t.length||0!==n){
if(t.length){
const e=t.slice(0,3).map(e=>`${e.ch?e.ch+"장 · ":""}${e.q}`).join(" / ");
i.innerHTML=`<b>틀린 문제 ${t.length}개</b><span>${(0,$data.escapeHTML)(e)}${t.length>3?` · 외 ${t.length-3}개` :""}</span>`;
}
else
i.innerHTML=`<b>오답 ${n}개</b><span>이 회차는 개별 오답 문항 저장 기능이 추가되기 전 기록입니다.</span>`;
}
else
i.innerHTML="<b>틀린 문제 0개</b><span>이번 챌린지는 오답 없이 깔끔하게 끝냈어요.</span>";
}const o=$platform.document.getElementById("mockReportDetailBtn");if(o){
const t=Math.max(0,(Number(e.total)||0)-(Number(e.correct)||0));
o.textContent="상세 리포트"+(t?` · 오답 ${t}` :""),o.dataset.label=o.textContent,o.setAttribute("aria-expanded","false");
}}
hideMockReport(){
const $platform=this.platform;
const e=$platform.document.getElementById("mockReportBox");e&&e.classList.remove("show","expanded");const t=$platform.document.getElementById("complete-overlay");t&&t.classList.remove("mock-result-mode");}
showMockReportOverlay(e,t="최근 JPT형 누적진단"){
const $platform=this.platform;
if(!e)
return;const n=$platform.document.getElementById("irohaCompleteSave");n&&(n.hidden=!0),$platform.document.getElementById("completeEmoji").textContent=Number(e.estimate)>=550?"冠":"試",$platform.document.getElementById("completeTitle").textContent=`JPT형 누적진단 · ${e.correct}/${e.total}`;const s=e.durationSec?Math.floor(e.durationSec/ 60):0,r=e.durationSec?e.durationSec%60:0,a=e.durationSec?`${s}:${String(r).padStart(2,"0")}` :"";$platform.document.getElementById("completeSub").textContent=`학습 지수 ${e.estimate} · ${a?a+" · ":""}${e.weak&&"뚜렷한 약점 없음"!==e.weak?"다음 "+e.weak:e.strong}`,$platform.document.getElementById("completeTotal").textContent=e.total,this.actions.renderMockReport(e),$platform.document.getElementById("complete-overlay").style.display="flex";}
shuffle(e){for(let t=e.length-1;t>0;t--){
const n=Math.floor(Math.random()*(t+1));
[e[t],e[n]]=[e[n],e[t]];
}return e;}
getQuickStats(){
const $data=this.data;
try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_quick_stats_v1","{}"))||{};
return{sessions:Math.max(0,Number.parseInt(e.sessions,10)||0),minutes:Math.max(0,Number.parseInt(e.minutes,10)||0),cards:Math.max(0,Number.parseInt(e.cards,10)||0),known:Math.max(0,Number.parseInt(e.known,10)||0),lastAt:Number(e.lastAt)||0};
}
catch{
return{sessions:0,minutes:0,cards:0,known:0,lastAt:0};
}}
showToast(){}
_baseShowCompleteScreen(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("completeBackBtn");e&&(e.textContent="이전으로",e.onclick=()=>this.actions.goPreviousFromComplete());const t=this.context.state.queue.length;this.context.sessionNewCap=null;let n=t,s="학습 완료",r=`${t}문항 완료`;if(this.context.mockState){
const e=this.context.mockState;
n=e.listenTotal+e.reviewTotal;
const t=e.listenCorrect+e.reviewCorrect,a=!!(e.listenFinished&&e.reviewStarted&&e.listenTotal>=(e.listenTarget||20)&&e.reviewTotal>=(e.reviewTarget||30)),i=this.actions.buildMockReport(e);
s=`JPT형 누적진단 · ${t}/${n}`,r=`학습 지수 ${i.estimate} · 청해 ${e.listenTotal?Math.round(e.listenCorrect/ e.listenTotal*100):0}% · 종합 ${e.reviewTotal?Math.round(e.reviewCorrect/ e.reviewTotal*100):0}%`,a&&((0,$data.safeStorageSet)("jp_mock_last",String($platform.Date.now())),this.actions.markMockWeekendDone(new $platform.Date,i)),(a?this.actions.saveMockReport(i):{isPB:!1}).isPB&&(r+=` · NEW PB 지수 ${i.estimate}!`),this.actions.renderMockReport(i);
const o=Array.isArray(e.prevActiveChapters)?e.prevActiveChapters:null;
this.context.mockState=null,o&&o.length&&(this.context.activeChapters=new Set(o)),this.actions.syncFuriganaUI();
}
else
this.actions.hideMockReport(),"today"===this.context.state.sessionKind?(0,$data.safeStorageSet)("jp_daily_done_day_v1",this.actions._todayStr()):"lowstudy"===this.context.state.sessionKind&&((0,$data.safeStorageSet)("jp_lowstudy_done_day_v1",this.actions._todayStr()),s="새 단어 집중 완료!",r=`새 단어 우선 학습 ${n}개를 마쳤어요 · 기록은 기존 SRS에 바로 반영됐어요`);const a=this.actions.getSkillWeaknesses(1)[0];a&&(r+=` · 다음엔 ${{listen:"청해",meaning:"단어 뜻",recall:"문장·회화",conj:"활용",particle:"조사",grammar:"문법"}[a.skill]||a.skill} 유형을 한 번 더 연습해요`),$platform.document.getElementById("completeTotal").textContent=n,$platform.document.getElementById("completeEmoji").textContent="✓",$platform.document.getElementById("completeTitle").textContent=s,$platform.document.getElementById("completeSub").textContent=r,$platform.document.getElementById("complete-overlay").style.display="flex";}
_presentStudyBody(t,s,r){if("particle"===s)return this.actions._presentParticleQuestion(t,s,r);
if("examvocab"===s)return this.actions._presentVocabularyQuestion(t,s,r);
if("grammar"===s||"cloze"===s||"confuse"===s)return this.actions._presentGrammarQuestion(t,s,r);
if("advanced"===s)return this.actions._presentAdvancedQuestion(t,s,r);
if("conj"===s)return this.actions._presentConjugationQuestion(t,s,r);
if("srs"===s)return this.actions._presentRecallQuestion(t,s,r);}
_presentParticleQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
$platform.document.getElementById("qTypeLabel").innerText=r?"JPT형 · 조사":"조사 빈칸",$platform.document.getElementById("qTypeLabel").classList.add("stage-1"),$platform.document.getElementById("qMainText").innerHTML=r?this.actions.renderExamBlank(t.q):(0,$data.sanitizeQuestionHTML)(t.qBlank||t.q),$platform.document.getElementById("qMainText").style.fontSize="24px";
const e=$platform.document.getElementById("qCueHint");
(e.innerText=t.m,e.classList.add("hint-panel","passive"),e.style.display="flex"),this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",this.actions.renderParticleOptions(t);
}}
_presentVocabularyQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
$platform.document.getElementById("qTypeLabel").innerText="reading"===t.vocabType?"JPT형 · 한자 읽기":"JPT형 · 문맥 어휘 · 밑줄 뜻",$platform.document.getElementById("qTypeLabel").classList.add("stage-1");
const e=$platform.document.getElementById("qMainText");
if("meaning"===t.vocabType){
const n=Number.isFinite(t.targetIndex)?t.targetIndex:this.actions._findQuizTermIndex(t.q,t.target);
e.innerHTML=n>=0?(0,$data.escapeHTML)(t.q.slice(0,n))+"<span class=\"exam-vocab-target\">"+(0,$data.escapeHTML)(t.target)+"</span>"+(0,$data.escapeHTML)(t.q.slice(n+t.target.length)):(0,$data.escapeHTML)(t.q),e.style.fontSize="23px";
}
else
e.innerHTML=(0,$data.escapeHTML)(t.q),e.style.fontSize="40px";
this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",this.actions.renderExamVocabOptions(t);
}}
_presentGrammarQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
const e={grammar:"문법 빈칸",cloze:"어휘·문맥",confuse:"표현 구별"};
$platform.document.getElementById("qTypeLabel").innerText=r&&"cloze"===s?"의미에 맞는 빈칸":(r?"JPT형 · ":"")+e[s]+(!r&&"confuse"===s&&t.pair?" · "+t.pair:""),$platform.document.getElementById("qTypeLabel").classList.add("stage-1"),$platform.document.getElementById("qMainText").innerHTML=r?this.actions.renderExamBlank(t.q):(0,$data.sanitizeQuestionHTML)(t.qBlank||t.q),$platform.document.getElementById("qMainText").style.fontSize="22px";
const n=$platform.document.getElementById("qCueHint");
r&&"cloze"!==s||(n.innerText=[t.m,"grammar"===s?t.desc:""].filter(value=>value&&!questionHasAnswer(value,t.a)).join("  "),n.classList.add("hint-panel","passive"),n.style.display="flex"),this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",this.actions.renderGrammarOptions(t);
}}
_presentAdvancedQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
const e="passage"===t.advType;
$platform.document.getElementById("qTypeLabel").innerText=e?"JPT형 · 대화 독해 · 내용 일치":"reverse"===t.advType?"심화 · 문장 선택":"심화 · 문장 독해",$platform.document.getElementById("qTypeLabel").classList.add("stage-2");
const n=$platform.document.getElementById("qMainText");
n.innerHTML=e?(0,$data.escapeHTML)(t.q).replace(/\n/g,"<br>"):"reverse"===t.advType||r?(0,$data.escapeHTML)(t.q):(0,$data.furigana)(t.q,t.h),n.style.fontSize=e?"19px":"reverse"===t.advType?"21px":"24px";
const s=$platform.document.getElementById("qCueHint");
e&&s&&(s.textContent="대화에서 실제로 언급된 내용은?",s.classList.add("hint-panel","passive"),s.style.display="flex"),this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",this.actions.renderAdvancedOptions(t);
}}
_presentConjugationQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
$platform.document.getElementById("qTypeLabel").innerText=(r?"JPT · 활용 · ":"활용 드릴 · ")+t.formLabel,$platform.document.getElementById("qTypeLabel").classList.add("stage-1");
const e=$platform.document.getElementById("qMainText");
e.innerHTML=r?(0,$data.escapeHTML)(t.q):(0,$data.furigana)(t.q,t.h),e.style.fontSize="38px",r||($platform.document.getElementById("qCueHint").innerText=t.formLabel+"으로 바꾸면?  ("+t.m+")",$platform.document.getElementById("qCueHint").classList.add("hint-panel","passive"),$platform.document.getElementById("qCueHint").style.display="flex"),this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",this.actions.renderConjOptions(t);
}}
_presentRecallQuestion(t,s,r){
const $data=this.data;
const $platform=this.platform;
{
const e=this.actions.getStage(t);
this.context.state.stage=e;
const n="sentence"===t.type||"dialogue"===t.type,s=$platform.document.getElementById("qMainText"),r=$platform.document.getElementById("qCueHint");
0===e?($platform.document.getElementById("qTypeLabel").innerText="1단계 · 의미 회상",$platform.document.getElementById("qTypeLabel").classList.add("stage-0"),s.innerHTML=(0,$data.furigana)(t.q,t.h),s.style.fontSize=n?"var(--study-question-size)":"var(--study-card-word)",$platform.document.getElementById("qSubHira").innerText=t.h,$platform.document.getElementById("qSubMean").innerText=t.a||t.m,$platform.document.getElementById("flashcardCover").style.display="flex"):1!==e||n?1===e&&n?this.actions.getSentenceBlankTarget(t)?($platform.document.getElementById("qTypeLabel").innerText="2단계 · 빈칸 회상",$platform.document.getElementById("qTypeLabel").classList.add("stage-1"),s.innerHTML=this.actions.blankSentenceHTML(t),s.style.fontSize="24px",r.innerText=t.a||t.m,r.classList.add("hint-panel","passive"),r.style.display="flex",$platform.document.getElementById("qSubHira").innerText=t.h,$platform.document.getElementById("qSubMean").innerText=t.q,this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",$platform.document.getElementById("flashcardCover").style.display="flex"):($platform.document.getElementById("qTypeLabel").innerText="2단계 · 문장 회상",$platform.document.getElementById("qTypeLabel").classList.add("stage-1"),s.innerHTML=(0,$data.furigana)(t.q,t.h),s.style.fontSize="24px",$platform.document.getElementById("qSubHira").innerText=t.h,$platform.document.getElementById("qSubMean").innerText=t.a||t.m,$platform.document.getElementById("flashcardCover").style.display="flex"):($platform.document.getElementById("qTypeLabel").innerText="3단계 · 단어 회상",$platform.document.getElementById("qTypeLabel").classList.add("stage-2"),s.innerText=t.a||t.m,s.style.fontSize="30px",t.h&&(this.context.state.hintLevel=0,r.innerHTML=this.actions.buildHintText(t.h,0),r.style.display="flex",r.classList.add("hint-tap","hint-panel","progressive"),r.onclick=()=>{"flex"!==$platform.document.getElementById("answerArea").style.display&&(this.context.state.hintLevel=Math.min(2,this.context.state.hintLevel+1),r.innerHTML=this.actions.buildHintText(t.h,this.context.state.hintLevel));}),$platform.document.getElementById("qSubHira").innerText=t.h,$platform.document.getElementById("qSubMean").innerText=t.q,this.context.state.ttsLocked=!0,$platform.document.getElementById("btnSpeaker").style.display="none",$platform.document.getElementById("flashcardCover").style.display="flex"):($platform.document.getElementById("qTypeLabel").innerText="2단계 · 형식 전환",$platform.document.getElementById("qTypeLabel").classList.add("stage-1"),s.innerHTML=(0,$data.furigana)(t.q,t.h),s.style.fontSize="34px",this.actions.renderUnifiedOptions(t,"a"));
}}
_presentStudyTheme(){
const $platform=this.platform;
const a=$platform.document.getElementById("screen-study");if(a){
const e=Math.floor($platform.Date.now() / 864e5);
a.classList.remove("study-theme-0","study-theme-1","study-theme-2"),a.classList.add("study-theme-"+e%3);
}}
_presentStudyFrame(t,s,r){
const $data=this.data;
const $platform=this.platform;
const i=this.actions.itemChapter(t);
$platform.document.getElementById("studyProgress").innerText=r?`JPT형 · ${this.context.state.idx+1} / ${this.context.state.queue.length}` :`${this.context.state.idx+1} / ${this.context.state.queue.length}${i?" · "+i+"장":""}`,$platform.clearTimeout(this.context._progressTimer);
const o=this.context.state.idx,c=o/ Math.max(1,this.context.state.queue.length)*100;
this.context.state.progressPct=Math.max(this.context.state.progressPct||0,c),this.context._progressTimer=$platform.setTimeout(()=>{this.context.state.idx===o&&($platform.document.getElementById("studyProgFill").style.width=`${this.context.state.progressPct}%`);},40),$platform.document.getElementById("btnSpeaker").style.display="flex",$platform.clearTimeout(this.context._optHideTimer),this.context.media&&this.context.media.stop();
const l=$platform.document.querySelector("#screen-study .study-box");
l&&(l.scrollTop=0),$platform.clearTimeout(this.context._autoTTSTimer),$data.IROHA_STUDY_LIFECYCLE.resetQuestion(this.application);}
_scheduleStudyLayout(){
const $platform=this.platform;
$platform.requestAnimationFrame(()=>{this.actions.tuneOptionLayout(),this.actions.fitStudyNoScroll();});}
_resetStudyOptions(){
const $data=this.data;
$data.IROHA_STUDY_LIFECYCLE.resetOptions();}
tuneOptionLayout(){
const $platform=this.platform;
const e=$platform.document.getElementById("optContainer");if(!e)
return;const t=[...e.querySelectorAll(".btn-opt")].some(e=>[...String(e.innerText||"").trim()].length>=7);e.classList.toggle("single-options",t);}
fitStudyNoScroll(){
const $platform=this.platform;
const e=$platform.document.getElementById("screen-study"),t=e&&e.querySelector(".study-box");e&&t&&(e.classList.remove("study-fit-1","study-fit-2"),t.scrollHeight>t.clientHeight+1&&e.classList.add("study-fit-1"),t.scrollHeight>t.clientHeight+1&&e.classList.add("study-fit-2"));}
revealAnswer(){
const $data=this.data;
const $platform=this.platform;
if(this.context.state._answerReady=!0,this.context.state&&"srs"===this.context.state.mode&&null==this.context._recallResponseMs&&null!=this.context._recallShownAt){
const e="undefined"!=typeof $platform.performance&&$platform.performance.now?$platform.performance.now():$platform.Date.now();
this.context._recallResponseMs=Math.max(0,e-this.context._recallShownAt);
}$data.IROHA_STUDY_LIFECYCLE.revealAnswerArea(),this.actions.autoTTS();const e=this.context.state.queue[this.context.state.idx];if(e&&"srs"===this.context.state.mode&&(2===this.context.state.stage?($platform.document.getElementById("qCueHint").style.display="none",$platform.document.getElementById("qSubMean").innerHTML=(0,$data.furigana)(e.q,e.h),$platform.document.getElementById("qSubHira").style.display="none"):($platform.document.getElementById("qMainText").innerHTML=(0,$data.furigana)(e.q,e.h),$platform.document.getElementById("qSubHira").style.display="none",$platform.document.getElementById("qSubMean").innerText=e.a||e.m||"",$platform.document.getElementById("qCueHint").style.display="none")),$platform.document.getElementById("btnSpeaker").style.display="flex","srs"===this.context.state.mode){
const t=$platform.document.getElementById("evalContainer"),n=this.actions.getItemKey(e,"srs"),s=[{q:1,label:"몰라",cls:"bg-again"},{q:4,label:"알아",cls:"bg-good"}];
t.classList.add("anki-eval"),t.innerHTML=s.map(e=>{const t=this.context.srs.previewItem(n,e.q);return`<button type="button" class="btn-eval ${e.cls}" onclick="window.app.evaluate(${e.q})"><b>${e.label}</b></button>`;}).join(""),t.style.visibility="visible",t.style.pointerEvents="auto",t.style.opacity="1",t.setAttribute("aria-hidden","false");
}"function"==typeof this.context.applyAdaptiveStudyTypography&&this.actions.applyAdaptiveStudyTypography(),$platform.requestAnimationFrame(()=>{"function"==typeof this.context.applyAdaptiveStudyTypography&&this.actions.applyAdaptiveStudyTypography(),this.actions.fitStudyNoScroll();});}
renderUnifiedOptions(e,t){
const $platform=this.platform;
const n=$platform.document.getElementById("optContainer");n.style.display="grid",n.innerHTML="",n.style.gridTemplateColumns="1fr";let s=[];const r=e.options||"a"!==t||"word"!==e.type?e[t]:this.actions.getQuizMeaningText(e,e[t]);if(e.options)
s=e.options;
else{
const n=this.actions.makeMeaningDistractors(e,t);
s=this.actions.shuffle([r,...n]);
}s.forEach(t=>{const s=$platform.document.createElement("button");s.type="button",s.className="btn-opt notranslate",s.innerText=t,s.onclick=()=>{if(s.disabled)
return;Array.from(n.children).forEach(e=>e.disabled=!0);const a=e.options?e.a:r,i=t===a;i?s.classList.add("correct"):(s.classList.add("wrong"),Array.from(n.children).forEach(e=>{e.innerText===a&&e.classList.add("correct");})),this.context._quizAnswerTimer=$platform.setTimeout(()=>{this.context.state.queue[this.context.state.idx]===e&&$platform.document.getElementById("screen-study")?.classList.contains("active")&&(this.actions.showQuizAnswer(e,t,i,a),this.actions.showNextBtn(i?3:1));},i?180:320);},n.appendChild(s);});}
renderDailyFinishReport(e=!0){
const $data=this.data;
const $platform=this.platform;
const t=$platform.document.getElementById("dailyFinishReport");if(!t)
return;if(!e)
return void t.classList.remove("show");const n=this.actions.loadDailyActivity();if(!n.total)
return void t.classList.remove("show");const s=this.actions.getGrowthMetrics(),r=this.actions.getJptQuestStatus(s),a=Math.round(n.correct/ n.total*100),i=this.actions.getRecentEscapes(1).filter(e=>new $platform.Date(Number(e.at)).toDateString()===new $platform.Date().toDateString()).length,o=this.actions.getDetailedWeaknesses(1)[0];$data.IROHA_DOM.setText("dailyFinishTitle",`${Math.max(1,n.sessions)}번째 학습 · 오늘 누적`),$data.IROHA_DOM.setText("dailyFinishAttempts",`${n.total}문제`),$data.IROHA_DOM.setText("dailyFinishAccuracy",`${a}%`),$data.IROHA_DOM.setText("dailyFinishRecovered",`오답 ${n.recovered} · 탈출 ${i}`),$data.IROHA_DOM.setText("dailyFinishJpt",r.gap>0?`지수 ${s.estimate} · 목표까지 ${r.gap}` :`지수 ${s.estimate} · 550 목표권`),$data.IROHA_DOM.setText("dailyFinishNext",o?`다음 집중: ${o.label} · ${o.text} (${Math.round(100*o.rate)}%)` :"다음 집중: 균형 유지 · Smart Daily 다음 단계를 이어가세요."),t.classList.add("show");}
completeSession(base,args){
const app=this.application,steps=app.studyFlow;
const dailyWordCompletion=steps.dailyWordCompletion?.before.apply(app,args);
const grammarCompletion=steps.grammarCompletion?.before.apply(app,args);
const extraReviewCompletion=steps.extraReviewCompletion?.before.apply(app,args);
const examNewPlanCompletion=steps.examNewPlanCompletion?.before.apply(app,args);
const dailySessionCompletion=steps.dailySessionCompletion?.before.apply(app,args);
const examNewCompletion=steps.examNewCompletion?.before.apply(app,args);
const result=base.apply(app,args);
steps.examNewCompletion?.after.call(app,examNewCompletion,result,args);
steps.dailySessionCompletion?.after.call(app,dailySessionCompletion,result,args);
steps.examNewPlanCompletion?.after.call(app,examNewPlanCompletion,result,args);
steps.waitingReviewCompletion?.after.call(app,undefined,result,args);
steps.extraReviewCompletion?.after.call(app,extraReviewCompletion,result,args);
steps.grammarCompletion?.after.call(app,grammarCompletion,result,args);
steps.dailyWordCompletion?.after.call(app,dailyWordCompletion,result,args);
return result;
}
}
const growthSkillLabels={listen:"청해",meaning:"단어 뜻",recall:"문장·회화",conj:"활용",particle:"조사",grammar:"문법",quick:"빠른 복습",reading:"심화독해",advanced:"심화독해"};
const trackedWeakSkills=new Set(["listen","meaning","recall","conj","particle","grammar"]);
class ProgressService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
archiveAmbiguousLegacySkillKeys(){
const $data=this.data;
const $platform=this.platform;
if(!this.context.skillData||"object"!=typeof this.context.skillData)
return;const e={};if(["あげる","かかる"].forEach(t=>{const n=String(t).replace(/\s+/g,"");this.context.skillData[n]&&(e[n]=this.context.skillData[n],delete this.context.skillData[n]);}),!Object.keys(e).length)
return;let t={};try{
t=JSON.parse((0,$data.safeStorageGet)("jp_skill_legacy_ambiguous_v1","{}"))||{};
}
catch(e){
t={};
}(0,$data.safeStorageSet)("jp_skill_legacy_ambiguous_v1",JSON.stringify({version:1,migratedAt:new $platform.Date().toISOString(),rows:Object.assign({},t.rows||{},e)})),(0,$data.safeStorageSet)("jp_skill_v1",JSON.stringify(this.context.skillData));}
migrateSkillContentAliases(){
const $data=this.data;
const e=e=>String(e||"").replace(/\s+/g,"");let t=!1;Object.entries($data.CONTENT_KEY_ALIASES||{}).forEach(([n,s])=>{const r=e(n),a=e(s);if(!r||!a||r===a||!this.context.skillData[r])
return;const i=this.context.skillData[r]||{},o=this.context.skillData[a]||{};Object.entries(i).forEach(([e,t])=>{if(o[e]){
const n=o[e]||{},s=t||{};
o[e]={seen:Math.max(Number(n.seen)||0,Number(s.seen)||0),correct:Math.max(Number(n.correct)||0,Number(s.correct)||0),wrong:Math.max(Number(n.wrong)||0,Number(s.wrong)||0),last:Math.max(Number(n.last)||0,Number(s.last)||0)};
}
else
o[e]=t;}),this.context.skillData[a]=o,delete this.context.skillData[r],t=!0;}),t&&(0,$data.safeStorageSet)("jp_skill_v1",JSON.stringify(this.context.skillData));}
loadTodayNewCount(){
const $platform=this.platform;
try{
const e=JSON.parse($platform.window.IROHA_STORAGE.getItem("jp_today_new")||"null");
this.context.todayNewCount=e&&e.date===new $platform.Date().toDateString()&&e.count||0;
}
catch(e){
this.context.todayNewCount=0;
}}
saveTodayNewCount(){
const $platform=this.platform;
try{
$platform.window.IROHA_STORAGE.setItem("jp_today_new",JSON.stringify({date:new $platform.Date().toDateString(),count:this.context.todayNewCount}));
}
catch{}}
getItemKey(e,t=this.context.state.mode){
const $data=this.data;
return(0,$data.getSRSKey)(e,t);}
registerNewExposure(e){if(!e||e._newCounted)
return;if("lowstudy"===this.context.state.sessionKind)
return;if(!["srs","conj"].includes(this.context.state.mode))
return;const t=this.actions.getItemKey(e);t&&!this.context.srs.data[t]&&(e._newCounted=!0,this.context.todayNewCount++,this.actions.saveTodayNewCount());}
_baseRecordSkill(e,t,n){
const $data=this.data;
const $platform=this.platform;
if(!e||!t)
return;const s=String(e).replace(/\s+/g,""),r=this.context.skillData[s]||{},a=r[t]||{seen:0,correct:0,wrong:0};a.seen=(a.seen||0)+1,n?a.correct=(a.correct||0)+1:a.wrong=(a.wrong||0)+1,a.last=$platform.Date.now(),r[t]=a,this.context.skillData[s]=r,(0,$data.safeStorageSet)("jp_skill_v1",JSON.stringify(this.context.skillData));}
getSkillWeaknesses(e=2){const t=[],n=new Set(["listen","meaning","recall","conj","particle","grammar"]);return Object.entries(this.context.skillData||{}).forEach(([e,s])=>{Object.entries(s||{}).forEach(([s,r])=>{if(!n.has(s))
return;if(!r||!r.seen||r.seen<2)
return;const a=(r.correct||0) / r.seen;t.push({key:e,skill:s,rate:a,wrong:r.wrong||0,seen:r.seen});});}),t.sort((e,t)=>e.rate-t.rate||t.wrong-e.wrong).slice(0,e);}
saveActiveChapters(){
const $platform=this.platform;
try{
$platform.window.IROHA_STORAGE.setItem("jp_active_ch",JSON.stringify([...this.context.activeChapters]));
}
catch{}}
_growthDateKey(e=new this.platform.Date){
const $platform=this.platform;
return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;}
recalibrateModel2Estimate(e){const t=Math.max(250,Math.min(520,Number(e)||250));return Math.max(250,Math.min(455,5*Math.round((250+0.75*(t-250)) / 5)));}
recalibrateModel3Estimate(e){const t=Math.max(250,Math.min(500,Number(e)||250));return Math.max(250,Math.min(450,5*Math.round((250+0.8*(t-250)) / 5)));}
recalibrateModel4Estimate(e){const t=Math.max(250,Math.min(460,Number(e)||250));return Math.max(250,Math.min(410,5*Math.round((250+0.74*(t-250)) / 5)));}
recalibrateLegacyEstimate(e){const t=Math.max(250,Math.min(650,Number(e)||250)),n=5*Math.round((250+0.675*(t-250)) / 5);return this.actions.recalibrateModel4Estimate(this.actions.recalibrateModel3Estimate(this.actions.recalibrateModel2Estimate(n)));}
loadGrowthHistory(){
const $data=this.data;
try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_growth_v1","[]"));
if(!Array.isArray(e))
return[];
let t=!1;
const n=e.filter(e=>e&&e.date).slice(-30).map(e=>{const n=Math.max(0,Number(e.estimate)||0);let s=0;return n>0&&(s=6===Number(e.scoreModel)?Math.max(250,Math.min(550===Number(e.targetScore)?550:450,n)):5===Number(e.scoreModel)?Math.max(250,Math.min(440,n)):4===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(n):3===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(this.actions.recalibrateModel3Estimate(n)):2===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(this.actions.recalibrateModel3Estimate(this.actions.recalibrateModel2Estimate(n))):this.actions.recalibrateLegacyEstimate(n)),6!==Number(e.scoreModel)&&n>0&&(t=!0),{date:(0,$data.cleanText)(e.date,12),targetScore:550===Number(e.targetScore)?550:450,estimate:s,scoreModel:6,mastered:Math.max(0,Number(e.mastered)||0),vocabSeen:Math.max(0,Number(e.vocabSeen)||0),vocabMastered:Math.max(0,Number(e.vocabMastered)||0),dialogueSeen:Math.max(0,Number(e.dialogueSeen)||0),dialogueMastered:Math.max(0,Number(e.dialogueMastered)||0)};});
return t&&(0,$data.safeStorageSet)("jp_growth_v1",JSON.stringify(n)),n;
}
catch(e){
return[];
}}
normalizeMockReport(e){
const $data=this.data;
const $platform=this.platform;
if(!e||"object"!=typeof e)
return null;const t={};Object.entries(e.breakdown||{}).forEach(([e,n])=>{if(!n||"object"!=typeof n)
return;const s=Math.max(0,Number(n.total)||0),r=Math.max(0,Math.min(s,Number(n.correct)||0));s>0&&(t[(0,$data.cleanText)(e,30)]={correct:r,total:s});});const n=Array.isArray(e.wrongItems)?e.wrongItems.slice(0,40).map(e=>({kind:(0,$data.cleanText)(e&&e.kind,30),ch:Math.max(0,Number(e&&e.ch)||0),q:(0,$data.cleanText)(e&&e.q,220),a:(0,$data.cleanText)(e&&e.a,160)})).filter(e=>e.q):[],s=Math.max(0,Number(e.listenTotal)||0),r=Math.max(0,Math.min(s,Number(e.listenCorrect)||0)),a=Math.max(0,Number(e.readTotal)||0),i=Math.max(0,Math.min(a,Number(e.readCorrect)||0)),o=Math.max(0,Number(e.total)||s+a),c=Math.max(0,Math.min(o,Number(e.correct)||r+i)),l=Number(e.estimate)||0;let d;return d=o>0?this.actions.estimateMockJpt(c,o,550===Number(e.targetScore)?550:450):6===Number(e.scoreModel)?Math.max(250,Math.min(550===Number(e.targetScore)?550:450,l||250)):5===Number(e.scoreModel)?Math.max(250,Math.min(440,l||250)):4===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(l):3===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(this.actions.recalibrateModel3Estimate(l)):2===Number(e.scoreModel)?this.actions.recalibrateModel4Estimate(this.actions.recalibrateModel3Estimate(this.actions.recalibrateModel2Estimate(l))):this.actions.recalibrateLegacyEstimate(l),{date:Number(e.date)||$platform.Date.now(),correct:c,total:o,listenCorrect:r,listenTotal:s,readCorrect:i,readTotal:a,estimate:d,scoreModel:6,targetScore:550===Number(e.targetScore)?550:450,breakdown:t,strong:(0,$data.cleanText)(e.strong||"-",40),weak:(0,$data.cleanText)(e.weak||"-",40),next:(0,$data.cleanText)(e.next||"다음 추천: 오늘 자동루틴",180),durationSec:Math.max(0,Number(e.durationSec)||0),wrongItems:n};}
loadMockHistory(){
const $data=this.data;
let e=[];try{
const t=JSON.parse((0,$data.safeStorageGet)("jp_mock_history_v1","[]"));
Array.isArray(t)&&(e=t.map(e=>this.actions.normalizeMockReport(e)).filter(Boolean).sort((e,t)=>e.date-t.date).slice(-20),(0,$data.safeStorageSet)("jp_mock_history_v1",JSON.stringify(e)),e.length&&(0,$data.safeStorageSet)("jp_mock_report_v1",JSON.stringify(e[e.length-1])));
}
catch(t){
e=[];
}if(!e.length)
try{
const t=JSON.parse((0,$data.safeStorageGet)("jp_mock_report_v1","null")),n=this.actions.normalizeMockReport(t);
n&&(e=[n],(0,$data.safeStorageSet)("jp_mock_history_v1",JSON.stringify(e)));
}
catch{}return e;}
saveMockReport(e){
const $data=this.data;
const t=this.actions.normalizeMockReport(e);if(!t)
return{history:this.actions.loadMockHistory(),isPB:!1,best:0};const n=this.actions.loadMockHistory(),s=n.length?Math.max(...n.map(e=>Number(e.estimate)||0)):0,r=n.findIndex(e=>e.date===t.date);r>=0?n[r]=t:n.push(t),n.sort((e,t)=>e.date-t.date);const a=n.slice(-20);(0,$data.safeStorageSet)("jp_mock_history_v1",JSON.stringify(a)),(0,$data.safeStorageSet)("jp_mock_report_v1",JSON.stringify(t));const i=Math.max(...a.map(e=>Number(e.estimate)||0));return{history:a,best:i,previousBest:s,isPB:a.length>1&&t.estimate>s};}
getLastMockReport(){const e=this.actions.loadMockHistory();return e.length?e[e.length-1]:null;}
formatMockDate(e){
const $platform=this.platform;
const t=new $platform.Date(Number(e)||$platform.Date.now());return`${String(t.getMonth()+1).padStart(2,"0")}/${String(t.getDate()).padStart(2,"0")} ${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`;}
openMockHistory(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("mock-history-modal"),t=$platform.document.getElementById("mockHistoryList");if(!e||!t)
return;const n=this.actions.loadMockHistory();if(n.length){
const e=Math.max(...n.map(e=>Number(e.estimate)||0)),s=Number(n[0].estimate)||0,r=(Number(n[n.length-1].estimate)||0)-s;
$data.IROHA_DOM.setText("mockHistoryBest",`${e}점`),$data.IROHA_DOM.setText("mockHistoryGain",`${r>=0?"+":""}${r}점`),$data.IROHA_DOM.setText("mockHistoryCount",`${n.length}회`),t.innerHTML=n.slice().reverse().map((t,s)=>{const r=n.length-1-s,a=Number(t.estimate)===e,i=Array.isArray(t.wrongItems)?t.wrongItems.length:Math.max(0,(Number(t.total)||0)-(Number(t.correct)||0));return`<button type="button" class="mock-history-item" onclick="app.showMockHistoryReport(${r})"><span class="mock-history-score">${(0,$data.escapeHTML)(t.estimate)}</span><span class="mock-history-copy"><b>${(0,$data.escapeHTML)(this.actions.formatMockDate(t.date))} · ${(0,$data.escapeHTML)(t.correct)}/${(0,$data.escapeHTML)(t.total)}</b><span>강점 ${(0,$data.escapeHTML)(t.strong||"-")} · 약점 ${(0,$data.escapeHTML)(t.weak||"-")} · 오답 ${i}</span></span><span class="mock-history-badge">${a?"PB":`#${r+1}`}</span></button>`;}).join("");
}
else
$data.IROHA_DOM.setText("mockHistoryBest","-"),$data.IROHA_DOM.setText("mockHistoryGain","-"),$data.IROHA_DOM.setText("mockHistoryCount","0회"),t.innerHTML="<div class=\"mock-history-empty\">JPT형 누적진단을 완료하면 회차별 기록이 여기에 쌓여요.<br>최대 최근 20회를 보관합니다.</div>";e.style.display="flex";}
closeMockHistory(){
const $platform=this.platform;
const e=$platform.document.getElementById("mock-history-modal");e&&(e.style.display="none");}
showMockHistoryReport(e){const t=this.actions.loadMockHistory()[Number(e)];t&&(this.actions.closeMockHistory(),this.actions.showMockReportOverlay(t,`${this.actions.formatMockDate(t.date)} JPT형 누적진단`));}
getSkillRollup(){const e={};return Object.values(this.context.skillData||{}).forEach(t=>{Object.entries(t||{}).forEach(([t,n])=>{n&&n.seen&&(e[t]||(e[t]={seen:0,correct:0,wrong:0}),e[t].seen+=Number(n.seen)||0,e[t].correct+=Number(n.correct)||0,e[t].wrong+=Number(n.wrong)||0);});}),Object.values(e).forEach(e=>e.rate=e.seen?e.correct/ e.seen:0),e;}
getGrowthMetrics(){
const $data=this.data;
const e="function"==typeof this.context._rbCombinedWords?this.actions._rbCombinedWords().concat(this.actions.getUnifiedPool($data.CoreDB.chapters).filter(e=>"word"!==e.type)):this.actions.getUnifiedPool($data.CoreDB.chapters),t=[...new Map(e.map(e=>[this.actions.getItemKey(e,"srs"),e])).values()],n={word:{total:0,seen:0,mastered:0},sentence:{total:0,seen:0,mastered:0},dialogue:{total:0,seen:0,mastered:0}};let s=0,r=0,a=0,i=0;t.forEach(e=>{const t=n[e.type]?e.type:null;t&&n[t].total++;const o=this.context.srs.data[(0,$data.getSRSKey)(e,"srs")];o&&(s++,t&&n[t].seen++,this.context.srs.isMastered(o)&&(r++,t&&n[t].mastered++),Number.isFinite(Number(o.lastQuality))&&(a+=Number(o.lastQuality)>=3?1:0,i++));});const o=this.actions.getSkillRollup();let c=0,l=0;Object.values(o).forEach(e=>{c+=e.seen,l+=e.correct;});const d=c?l/ c:i?a/ i:0.45,u=t.length?s/ t.length:0,h=t.length?r/ t.length:0,m=0.52+(d-0.52)*Math.min(1,c/ 100);let p=5*Math.round((250+70*m+35*u+20*h) / 5);p=Math.max(250,Math.min(380,p));const g=this.actions.loadMockHistory().slice(-3);let y=p;if(g.length){
let e=0,t=0;
g.forEach((n,s)=>{const r=s+1;e+=(Number(n.estimate)||250)*r,t+=r;});
const n=e/ Math.max(1,t),s=1===g.length?25:2===g.length?10:0,r=0.1*Math.max(0,340-p);
y=5*Math.round((n-s-r) / 5);
}y=Math.max(250,Math.min(550,y)),g.length&&g[g.length-1];const f={listen:"청해",meaning:"단어 뜻",recall:"문장·회화",conj:"활용",particle:"조사",grammar:"문법"},b=new Set(["listen","meaning","recall","conj","particle","grammar"]),w=Object.entries(o).filter(([e,t])=>b.has(e)&&t.seen>=3),v=w.slice().sort((e,t)=>t[1].rate-e[1].rate||t[1].seen-e[1].seen)[0],_=w.slice().sort((e,t)=>e[1].rate-t[1].rate||t[1].seen-e[1].seen)[0];return{poolTotal:t.length,seenTotal:s,mastered:r,accuracy:d,coverage:u,masteryRate:h,estimate:y,learningEstimate:p,byType:n,roll:o,strong:v?{skill:v[0],label:f[v[0]]||v[0],rate:v[1].rate,seen:v[1].seen}:null,weak:_?{skill:_[0],label:f[_[0]]||_[0],rate:_[1].rate,seen:_[1].seen}:null};}
getJptGoalMeta(){
const $data=this.data;
const $platform=this.platform;
null==(0,$data.safeStorageGet)("jp_550_milestone",null)&&null!=(0,$data.safeStorageGet)("jp_450_milestone",null)&&(0,$data.safeStorageSet)("jp_550_milestone",(0,$data.safeStorageGet)("jp_450_milestone","0"));let e=(0,$data.safeStorageGet)("jp_jpt_goal_month","");if(!/^\d{4}-\d{2}$/.test(e)){
const t=new $platform.Date;
t.setDate(1),t.setMonth(t.getMonth()+1),e=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}`,(0,$data.safeStorageSet)("jp_jpt_goal_month",e);
}const[t,n]=e.split("-").map(Number);return{ym:e,label:`${t}.${String(n).padStart(2,"0")} TARGET` };}
getJptQuestStatus(e=null,t=null){
const $platform=this.platform;
const n=e||this.actions.getGrowthMetrics(),s=Array.isArray(t)?t:this.actions.loadGrowthHistory(),r=Number(n.estimate)||250,a=Math.max(0,550-r),i=Math.max(0,Math.min(100,Math.round((r-250) / 300*100))),o=$platform.Date.now()-6048e5;let c=null;for(const e of s){
const t=$platform.Date.parse(String(e.date||"")+"T00:00:00");
Number.isFinite(t)&&t<=o&&(c=e);
}!c&&s.length&&(c=s[0]);const l=c?r-(Number(c.estimate)||r):0,d=[350,400,450,500,550].find(e=>r<e)||550;return{estimate:r,gap:a,readiness:i,weekGain:l,next:d,meta:this.actions.getJptGoalMeta()};}
estimateMockJpt(e,t,n=550){const s=Math.max(0,Number(t)||0),r=s?Math.max(0,Math.min(1,Number(e) / s)):0,a=285+(250+200*Math.pow(r,3.8)-285)*(s<=20?Math.min(1,s/ 20):s<=30?Math.min(1,s/ 30):Math.min(1,s/ 50));return Math.max(250,Math.min(450,5*Math.round(a/ 5)));}
_skillLabel(t){return growthSkillLabels[t]||t||"학습";}
recordSkill(e,t,s){ProgressService.prototype._baseRecordSkill.call(this,e,t,s);const r=String(e||"").replace(/\s+/g,"");this.actions.recordDailyAttempt(t,!!s);const a=this.context.skillData[r]&&this.context.skillData[r][t];this.actions.trackWeakEscape(r,t,!!s,a);}
getDetailedWeaknesses(e=3){const n=[];return Object.entries(this.context.skillData||{}).forEach(([e,s])=>Object.entries(s||{}).forEach(([s,r])=>{if(!trackedWeakSkills.has(s))
return;const a=Number(r&&r.seen)||0,i=Number(r&&r.wrong)||0,o=Number(r&&r.correct)||0;if(a<2||i<1)
return;const c=o/ a;if(c>=0.92&&i<3)
return;const l=100*(1-c)+3*Math.min(12,i)+0.5*Math.min(10,a);n.push({id:e,skill:s,label:this.actions._skillLabel(s),text:this.actions._prettyWeakKey(e),seen:a,wrong:i,rate:c,score:l});})),n.sort((e,t)=>t.score-e.score||t.wrong-e.wrong||e.rate-t.rate).slice(0,e);}
getChapterMemoryStrength(e){if(!e||"object"!=typeof e)
return 0;if(this.context.srs&&this.context.srs.isMastered(e))
return 100;const t=Math.max(0,Number(e.interval)||0),n=Math.max(0,Number(e.reps)||0),s=Math.max(0,Number(e.lastQuality)||0);let r=10;return(n>=1||t>=1)&&(r=20),t>=2&&(r=30),t>=5&&(r=45),t>=10&&(r=60),t>=15&&(r=70),t>=25&&(r=85),s>0&&s<3&&(r=Math.max(8,Math.round(0.65*r))),Math.max(0,Math.min(100,r));}
getChapterProgress(e){
const $platform=this.platform;
const t=Number(e),n=this.actions.getUnifiedPool([t])||[],s=$platform.Date.now(),r=e=>{const t=new Set,s=[];n.filter(t=>t&&t.type===e).forEach(e=>{const n=this.actions.getItemKey(e,"srs");n&&!t.has(n)&&(t.add(n),s.push({item:e,key:n}));});let r=0;return s.forEach(e=>{this.context.srs&&this.context.srs.data&&this.context.srs.data[e.key]&&r++;}),{total:s.length,seen:r,pct:s.length?Math.round(r/ s.length*100):0};};let a=0,i=0,o=0,c=0;const l=new Set;n.forEach(e=>{const t=this.actions.getItemKey(e,"srs");if(!t||l.has(t))
return;l.add(t);const n=this.context.srs&&this.context.srs.data?this.context.srs.data[t]:null;n&&(a++,c+=this.actions.getChapterMemoryStrength(n),this.context.srs.isMastered(n)&&i++,Number(n.nextReviewDate)<=s&&o++);});const d=r("word"),u=r("sentence"),h=r("dialogue"),m=u.seen+h.seen,p=u.total+h.total,g=p?Math.round(m/ p*100):0,y=l.size,f=y?Math.round(c/ y*10) / 10:0,b=Math.round(10*(0.35*d.pct+0.25*g+0.4*f)) / 10;return{ch:t,total:y,seen:a,mastered:i,due:o,pct:b,wordSeen:d.seen,wordTotal:d.total,wordPct:d.pct,sentenceSeen:u.seen,sentenceTotal:u.total,sentencePct:u.pct,dialogueSeen:h.seen,dialogueTotal:h.total,dialoguePct:h.pct,contextSeen:m,contextTotal:p,contextPct:g,memoryPct:f,memoryPoints:c,stabilityLabel:b>=70?"안정":b>=35?"진행":"시작"};}
getGrowthBalanceChapters(e=!1){
const $data=this.data;
const $platform=this.platform;
const t=[...this.context.activeChapters].map(Number).filter(e=>$data.CoreDB.chapters.includes(e)).map(e=>this.actions.getChapterProgress(e)).filter(e=>e&&e.total>0).map(e=>{const t=Math.max(0,(e.total-e.seen) / Math.max(1,e.total)),n=e.pct<50?"strong":e.pct<70?"light":"normal";let s=0;return"strong"===n?s=2.25+(50-e.pct) / 22:"light"===n&&(s=0.8+(70-e.pct) / 22),s>0&&(s+=0.9*t),Object.assign({},e,{tier:n,weight:s,unseenRatio:t});});let n=t.filter(e=>e.pct<70);!n.length&&e&&(n=t.filter(e=>e.pct<85).map(e=>Object.assign({},e,{tier:"near",weight:0.45+(85-e.pct) / 30})));const s=new $platform.Date,r=Math.floor($platform.Date.UTC(s.getFullYear(),s.getMonth(),s.getDate()) / 864e5);return n.sort((e,t)=>t.weight-e.weight||e.seen/ Math.max(1,e.total)-t.seen/ Math.max(1,t.total)||(t.ch+r)%7-(e.ch+r)%7),n;}
getGrowthBalanceSlotCount(e){const t=Math.max(0,Number(e)||0);return t<=0?0:t<=5?1:Math.min(10,Math.max(2,Math.ceil(0.24*t)));}
}
class RecordsService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
_todayStr(){
const $platform=this.platform;
const e=new $platform.Date;return e.getFullYear()+"-"+(e.getMonth()+1)+"-"+e.getDate();}
loadWrongNote(){
const $data=this.data;
try{
const e=this.context.backup.normalizeWrongNote(JSON.parse((0,$data.safeStorageGet)("jp_wrongnote","null")),!1);
if(e.date===this.actions._todayStr())
return e;
}
catch{}return{date:this.actions._todayStr(),items:[]};}
addWrongNote(e,t=null){
const $data=this.data;
const n=this.actions.loadWrongNote(),s=t||this.context.state.mode||"srs",r=this.context.backup.normalizeWrongNote({date:n.date,items:[{...e,_qmode:s}]},!1).items[0];if(!r)
return;const a=(0,$data.getSRSKey)(r,r._qmode);n.items.some(e=>(0,$data.getSRSKey)(e,e._qmode)===a)||(n.items.push(r),(0,$data.safeStorageSet)("jp_wrongnote",JSON.stringify(n)));}
_baseRemoveWrongNoteItem(e,t=null){
const $data=this.data;
if(!$data.IROHA_WRONG_REVIEW_POLICY.basic(this.application))
return!1;const n=this.actions.loadWrongNote(),s=(0,$data.getSRSKey)(e,t||e&&e._qmode||this.context.state.mode||"srs");if(!s)
return!1;const r=n.items.length;return n.items=n.items.filter(e=>(0,$data.getSRSKey)(e,e._qmode||"srs")!==s),n.items.length!==r&&((0,$data.safeStorageSet)("jp_wrongnote",JSON.stringify(n)),!0);}
rehydrateWrongNoteItem(e){
const $data=this.data;
if(!e||"object"!=typeof e)
return e;const t=e._qmode||"srs",n=Number(e.ch)||0,s=n?[n]:[...this.context.activeChapters];if("srs"===t&&"word"===e.type){
const n=e=>String(e||"").replace(/\s+/g,"").normalize("NFKC"),s="function"==typeof this.context._rbCombinedWords?this.actions._rbCombinedWords():$data.IROHA_IDENTITY.allCoreItems().filter(e=>"word"===e.type);
let index=this._wrongWordIndex;
if(!index||index.rows!==s){
index={rows:s,study:new Map,content:new Map,text:new Map};
for(const row of s){
if(row.studyId&&!index.study.has(row.studyId))index.study.set(row.studyId,row);
if(row.contentId&&!index.content.has(row.contentId))index.content.set(row.contentId,row);
const text=n(row.q||row.k),rows=index.text.get(text)||[];
rows.push(row),index.text.set(text,rows);
}
this._wrongWordIndex=index;
}
let i=e.studyId&&index.study.get(e.studyId)||e.contentId&&index.content.get(e.contentId);
if(!i){
const a=(index.text.get(n(e.q||e.k))||[]).filter(t=>!e.h||n(t.h)===n(e.h));
i=a.find(t=>n(t.a||t.m)===n(e.a||e.m))||(1===a.length?a[0]:null);
}
return i?Object.assign({},e,i,{_qmode:t}):Object.assign({},e);
}let r=[];try{
if("conj"===t){
const t=e.formId?[e.formId]:this.actions.getUnlockedForms();
r=e.formId&&e.formId.startsWith("a_")?(0,$data.buildAdjPool)(t):(0,$data.buildConjugationPool)(t);
}
else
"particle"===t?r=this.actions.buildParticlePool(s):"grammar"===t?r=this.actions.buildGrammarPool(s):"cloze"===t?r=this.actions.buildClozePool(s):"confuse"===t?r=this.actions.buildConfusePool(s):"advanced"===t?r=this.actions.buildAdvancedPool(s):"examvocab"===t?r=this.actions.buildExamVocabPool(s):"srs"===t&&(r=this.actions.getUnifiedPool(s));
}
catch(e){
r=[];
}const a=e=>this.actions._normStudyText(String(e||"")),i=r.find(t=>{if(n&&Number(t.ch)&&Number(t.ch)!==n)
return!1;if(e.formId&&t.formId&&e.formId!==t.formId)
return!1;if(e.a&&t.a&&a(e.a)!==a(t.a))
return!1;const s=a(e.q||e.j||e.full),r=a(t.q||t.j||t.full);return!!s&&s===r;})||r.find(t=>e.a&&t.a&&a(e.a)===a(t.a)&&(!n||Number(t.ch)===n));return i?Object.assign({},e,i,{_qmode:t}):Object.assign({},e);}
getReviewableWrongNoteItems(){
const $data=this.data;
const e=this.actions.loadWrongNote(),t=new Set;return e.items.map(e=>this.actions.rehydrateWrongNoteItem(e)).filter(e=>{if(!e)
return!1;if("word"===e.type&&!this.actions._isActiveStudyWord(e))
return!1;if("examvocab"===(e._qmode||"")){
const t=String(e.target||e.q||"").trim();
if(this.actions._containsKatakana(t))
return!1;
}const n=(0,$data.getSRSKey)(e,e._qmode||"srs");return!(!n||t.has(n)||(t.add(n),0));});}
_studyDayKey(e){
const $platform=this.platform;
if(e instanceof $platform.Date&&!Number.isNaN(e.getTime()))
return`${e.getFullYear()}-${e.getMonth()+1}-${e.getDate()}`;const t=String(null==e?"":e).trim(),n=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(n){
const e=Number(n[1]),t=Number(n[2]),s=Number(n[3]),r=new $platform.Date(e,t-1,s);
return r.getFullYear()===e&&r.getMonth()===t-1&&r.getDate()===s?`${e}-${t}-${s}` :"";
}const s=new $platform.Date(t);return Number.isNaN(s.getTime())?"":`${s.getFullYear()}-${s.getMonth()+1}-${s.getDate()}`;}
loadStudyDays(){
const $data=this.data;
const $platform=this.platform;
let e=[];try{
const t=JSON.parse((0,$data.safeStorageGet)("jp_study_days_v1","[]"));
Array.isArray(t)&&(e=t);
}
catch{}const t=new Set(e.map(e=>this.actions._studyDayKey(e)).filter(Boolean));Object.values(this.context.srs&&this.context.srs.data||{}).forEach(e=>{if(e&&e.lastStudied){
const n=this.actions._studyDayKey(e.lastStudied);
n&&t.add(n);
}});try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_daily_activity_v1","null"));
if(e&&"object"==typeof e&&(Number(e.total)>0||Number(e.sessions)>0||Number(e.recovered)>0||Number(e.lastAt)>0)){
const n=this.actions._studyDayKey(e.date);
n&&t.add(n);
}
}
catch{}try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_recent_served_v2","[]")),n=$platform.Date.now();
Array.isArray(e)&&e.forEach(e=>{const s=Number(e&&e.at);if(!Number.isFinite(s)||s<=0||s>n+432e5)
return;const r=this.actions._studyDayKey(new $platform.Date(s));r&&t.add(r);});
}
catch{}const n=e=>{const t=String(e).split("-").map(Number);return 3===t.length?new $platform.Date(t[0],t[1]-1,t[2]).getTime():0;},s=[...t].sort((e,t)=>n(e)-n(t)).slice(-1e3);return(0,$data.safeStorageSet)("jp_study_days_v1",JSON.stringify(s)),s;}
markStudyDay(e=null){
const $data=this.data;
const $platform=this.platform;
const t=this.actions._studyDayKey(e||new $platform.Date);if(!t)
return!1;const n=this.actions.loadStudyDays(),s=!n.includes(t);if(s){
n.push(t);
const e=[...new Set(n)].slice(-1e3);
(0,$data.safeStorageSet)("jp_study_days_v1",JSON.stringify(e));
}return s;}
loadDailyActivity(){
const $data=this.data;
let e=null;try{
e=JSON.parse((0,$data.safeStorageGet)("jp_daily_activity_v1","null"));
}
catch{}return e&&e.date===this.actions._todayStr()||(e={date:this.actions._todayStr(),total:0,correct:0,smartTotal:0,smartCorrect:0,recovered:0,sessions:0,bySkill:{},lastAt:0}),e.total=Math.max(0,Number(e.total)||0),e.correct=Math.max(0,Math.min(e.total,Number(e.correct)||0)),e.smartTotal=Math.max(0,Number(e.smartTotal)||0),e.smartCorrect=Math.max(0,Math.min(e.smartTotal,Number(e.smartCorrect)||0)),e.recovered=Math.max(0,Number(e.recovered)||0),e.sessions=Math.max(0,Number(e.sessions)||0),e.bySkill&&"object"==typeof e.bySkill||(e.bySkill={}),e;}
saveDailyActivity(e){
const $data=this.data;
(0,$data.safeStorageSet)("jp_daily_activity_v1",JSON.stringify(e||this.actions.loadDailyActivity()));}
recordDailyAttempt(e,t){
const $platform=this.platform;
const n=this.actions.loadDailyActivity();n.total++,t&&n.correct++;const s=this.context.state&&this.context.state.sessionKind;("today"===s||"smartcontext"===s||("lowstudy"===s||"lowcheck"===s)&&this.context._smartNewWordMode)&&(n.smartTotal++,t&&n.smartCorrect++);const r=e||"other",a=n.bySkill[r]||{total:0,correct:0,wrong:0};a.total++,t?a.correct++:a.wrong++,n.bySkill[r]=a,n.lastAt=$platform.Date.now(),this.actions.saveDailyActivity(n),this.actions.markStudyDay(n.date);}
noteDailyRecovered(){
const $platform=this.platform;
const e=this.actions.loadDailyActivity();e.recovered++,e.lastAt=$platform.Date.now(),this.actions.saveDailyActivity(e),this.actions.markStudyDay(e.date);}
loadWeakStreaks(){
const $data=this.data;
try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_weak_streak_v1","{}"));
return e&&"object"==typeof e&&!Array.isArray(e)?e:{};
}
catch(e){
return{};
}}
saveWeakStreaks(e){
const $data=this.data;
const t=Object.entries(e||{}).sort((e,t)=>(Number(t[1]&&t[1].last)||0)-(Number(e[1]&&e[1].last)||0)).slice(0,2500);(0,$data.safeStorageSet)("jp_weak_streak_v1",JSON.stringify(Object.fromEntries(t)));}
loadWeakEscapes(){
const $data=this.data;
try{
const e=JSON.parse((0,$data.safeStorageGet)("jp_weak_escape_v1","[]"));
return Array.isArray(e)?e.slice(-100):[];
}
catch(e){
return[];
}}
_prettyWeakKey(e){let t=String(e||"").replace(/^conj:/,"").replace(/:[a-zA-Z0-9_]+$/,"").replace(/〔___〕/g,"").trim();return t.length>24&&(t=t.slice(0,24)+"…"),t||"핵심 표현";}
trackWeakEscape(e,t,n,s){
const $data=this.data;
const $platform=this.platform;
const r=this.actions.loadWeakStreaks(),a=`${t}¦${e}`,i=r[a]||{streak:0,best:0,escaped:!1,last:0};n?(i.streak=(Number(i.streak)||0)+1,i.best=Math.max(Number(i.best)||0,i.streak)):(i.streak=0,i.escaped=!1),i.last=$platform.Date.now();let o=!1;if(n&&Number(s&&s.wrong)>=2&&i.streak>=4&&!i.escaped){
i.escaped=!0,o=!0;
const n=this.actions.loadWeakEscapes();
n.push({at:$platform.Date.now(),skill:t,key:e,label:this.actions._prettyWeakKey(e)});(0,$data.safeStorageSet)("jp_weak_escape_v1",JSON.stringify(n.slice(-100)));
}return r[a]=i,this.actions.saveWeakStreaks(r),o;}
getRecentEscapes(e=7){
const $platform=this.platform;
const t=$platform.Date.now()-864e5*Math.max(1,e);return this.actions.loadWeakEscapes().filter(e=>Number(e.at)>=t);}
removeWrongNoteItem(e,t=null){const n=RecordsService.prototype._baseRemoveWrongNoteItem.call(this,e,t);return n&&this.actions.noteDailyRecovered(),n;}
}
class NavigationService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
pushNav(){
const $platform=this.platform;
const e=$platform.document.querySelector(".screen.active"),t=e?e.id.replace("screen-",""):"zen",n=this.context.navDepth+1;this.context.screenStack.push({screen:t}),this.context.navDepth=n,$platform.history.pushState({app:!0,depth:n},"");}
_baseGoBack(){
const $platform=this.platform;
this.actions.stopAllAudio(),this.context.navDepth>0?$platform.history.back():this.actions.goHomeDirect();}
closeMasteredModal(){
const $platform=this.platform;
this.context.navDepth>0?$platform.history.back():$platform.document.getElementById("mastered-modal").style.display="none";}
_syncNavDrawerActive(e=""){
const $platform=this.platform;
const t=$platform.document.getElementById("irohaMenuDrawer");if(!t)
return;const n=e||(($platform.document.querySelector(".screen.active")||{}).id||"").replace("screen-","");t.querySelectorAll(".iroha-menu-item").forEach(e=>{const t=e.dataset.menuTarget;e.classList.toggle("active",t===n||"settings"===t&&"settings"===n);});}
openNavDrawer(){
const $platform=this.platform;
const e=$platform.document.getElementById("irohaMenuDrawer"),t=$platform.document.getElementById("irohaMenuBackdrop"),n=$platform.document.getElementById("navDrawerBtn");e&&t&&(this.actions._syncNavDrawerActive(),e.classList.add("open"),t.classList.add("open"),e.setAttribute("aria-hidden","false"),t.setAttribute("aria-hidden","false"),n&&(n.setAttribute("aria-expanded","true"),n.setAttribute("aria-label","메뉴 닫기")));}
closeNavDrawer(e=!1){
const $platform=this.platform;
const t=$platform.document.getElementById("irohaMenuDrawer"),n=$platform.document.getElementById("irohaMenuBackdrop"),s=$platform.document.getElementById("navDrawerBtn");if(t&&(t.classList.remove("open"),t.setAttribute("aria-hidden","true")),n&&(n.classList.remove("open"),n.setAttribute("aria-hidden","true")),s&&(s.setAttribute("aria-expanded","false"),s.setAttribute("aria-label","메뉴 열기"),e))
try{
s.focus({preventScroll:!0});
}
catch{}}
toggleNavDrawer(){
const $platform=this.platform;
const e=$platform.document.getElementById("irohaMenuDrawer");e&&(e.classList.contains("open")?this.actions.closeNavDrawer(!0):this.actions.openNavDrawer());}
switchScreen(e){
return window.IROHA_SCREEN_HOOKS.run(this.application,[e],()=>this.showScreen(e));
}
// The screen change itself. Feature work is attached through IROHA_SCREEN_HOOKS.
showScreen(e){
const $platform=this.platform;
if(!$platform.document.getElementById(`screen-${e}`)?.classList.contains("active")){
const e=$platform.document.getElementById("complete-overlay");
e&&(e.style.display="none");
}this.context._studyViewEpoch=(this.context._studyViewEpoch||0)+1,$platform.clearTimeout(this.context._gradeTimer),$platform.clearTimeout(this.context._quizAnswerTimer),$platform.clearTimeout(this.context._optHideTimer),$platform.clearTimeout(this.context._optHideTimer2),this.context.isEvaluating=!1,$platform.document.querySelector(".screen.active")?.contains($platform.document.activeElement)&&$platform.document.activeElement.blur?.(),this.actions.closeNavDrawer(!1),$platform.document.querySelectorAll(".screen").forEach(e=>{e.classList.remove("active"),e.setAttribute("aria-hidden","true");});const t=$platform.document.getElementById(`screen-${e}`);t&&t.classList.add("active"),t&&t.setAttribute("aria-hidden","false"),this.actions.stopAllAudio(),this.actions.syncFuriganaUI(),$platform.window.scrollTo(0,0);const n=["zen","practice","my"].includes(e);$platform.document.body.classList.toggle("has-tabbar",n),n&&this.actions.syncTopNav(e),this.actions._syncNavDrawerActive(e);}
switchTab(e){
const $platform=this.platform;
this.actions.closeNavDrawer(!1),this.context.mockState&&this.actions.cancelMockSession();const t=$platform.document.querySelector(".screen.active"),n=t?t.id.replace("screen-",""):"";if("zen"===e){
if(["zen","practice","my"].includes(n)&&"zen"!==n&&this.context.navDepth>0)
return void $platform.history.back();
this.actions.switchScreen("zen"),this.actions.renderZenHome();
}
else
"zen"===n&&0===this.context.navDepth&&this.actions.pushNav(),this.actions.switchScreen(e),"my"===e&&(this.actions.renderZenHome(),this.actions.renderGrowthScreen());}
goHome(){this.actions.goBack();}
goHomeDirect(){
const $platform=this.platform;
this.actions.cancelMockSession(),this.actions.hideMockReport();const e=$platform.document.getElementById("screen-study");e&&e.classList.remove("lowcheck-mode","lowcheck-revealed"),this.context.state.sessionKind="",this.context.state.baseMode=null,this.context.state.fromWrongNote=!1,this.context._startingToday=!1,this.context._startingLowStudy=!1,"function"==typeof this.context.renderDailyFinishReport&&this.actions.renderDailyFinishReport(!1),this.context.state.queue=[],this.context.state.idx=0,this.context.isEvaluating=!1,this.context.screenStack=[],$platform.document.getElementById("complete-overlay").style.display="none",this.actions.switchScreen("zen"),this.actions.updateDashboard();}
goBack(){
const $platform=this.platform;
if(this.context.stopAllAudio&&this.actions.stopAllAudio(),this.context.mockState){
this.actions.cancelMockSession(),this.context.media.stop(),this.context.state.queue=[],this.context.state.idx=0,this.context.isEvaluating=!1,this.context.screenStack=[],this.context.navDepth=0;
const e=$platform.document.getElementById("complete-overlay");
return e&&(e.style.display="none"),this.actions.switchScreen("zen"),this.actions.updateDashboard(),this.actions.syncFuriganaUI(),void this.actions.showToast("JPT형 진단을 끝냈어요 · 읽는 법 설정을 되돌렸어요",1400);
}return NavigationService.prototype._baseGoBack.call(this);}
initBackButton(){
const $platform=this.platform;
$platform.window.addEventListener("popstate",e=>{if(this.actions._handleHistoryNavigation?.(e))
return;if(this.context.stopAllAudio&&this.actions.stopAllAudio(),this.context._suppressNextPopstate)
return void(this.context._suppressNextPopstate=!1);const t=Number(e&&e.state&&e.state.depth);if(this.context.navDepth=Number.isFinite(t)?Math.max(0,t):Math.max(0,this.context.navDepth-1),this.context.mockState)
return this.actions.cancelMockSession(),this.context.media.stop(),this.context.state.queue=[],this.context.state.idx=0,this.context.isEvaluating=!1,this.context.screenStack=[],this.context.navDepth=0,this.actions.switchScreen("zen"),this.actions.updateDashboard(),void this.actions.syncFuriganaUI();for(const e of["mastered-modal","growth-report-modal","mock-history-modal"]){
const t=$platform.document.getElementById(e);
if(t&&"flex"===t.style.display)
return void(t.style.display="none");
}const n=$platform.document.getElementById("complete-overlay");if(n&&"flex"===n.style.display)
this.actions.goPreviousFromComplete(!0);
else if(this.context.screenStack.length>0){
const e=this.context.screenStack.pop();
this.actions.switchScreen(e.screen),"zen"===e.screen&&this.actions.renderZenHome(),e.callback&&e.callback();
}
else
$platform.document.getElementById("screen-zen").classList.contains("active")||this.actions.goHomeDirect();});}
}
class LibraryService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
showLibrary(e){this.actions.pushNav(),this.context.libCache=null,void 0===this.context.libChapter&&(this.context.libChapter="all"),this.actions.renderLibrary(e);}
renderPracChips(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("zhPracChips");e&&(e.innerHTML="",$data.CoreDB.chapters.slice().sort((e,t)=>e-t).forEach(t=>{const n=this.context.activeChapters.has(t),s=$platform.document.createElement("button");s.type="button",s.className="zh-ps-chip"+(n?" on":""),s.innerText=t+"장",s.setAttribute("aria-pressed",n?"true":"false"),s.setAttribute("aria-label",`${t}장 ${n?"선택됨":"선택 안 됨"}`),s.onclick=()=>this.actions.togglePracChapter(t),e.appendChild(s);}),this.actions.updatePracScopeLabel());}
togglePracChapter(e){if(this.context.activeChapters.has(e)){
if(this.context.activeChapters.size<=1)
return void this.actions.showToast("최소 한 장은 선택해야 해요");
this.context.activeChapters.delete(e);
}
else
this.context.activeChapters.add(e);this.actions.saveActiveChapters(),this.actions.renderPracChips(),this.actions.updateDashboard();}
toggleAllPracChapters(){
const $data=this.data;
const e=this.context.activeChapters.size===$data.CoreDB.chapters.length;this.context.activeChapters=e?new Set([$data.CoreDB.chapters[0]]):new Set($data.CoreDB.chapters),this.actions.saveActiveChapters(),this.actions.renderPracChips(),this.actions.updateDashboard();}
updatePracScopeLabel(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("zhScopeLabel"),t=$platform.document.getElementById("zhScopeAllBtn");if(!e)
return;const n=this.context.activeChapters.size;t&&(t.hidden=n===$data.CoreDB.chapters.length);n===$data.CoreDB.chapters.length?(e.innerText="모든 장에서 출제",t&&(t.innerText="선택 해제")):(e.innerText=n+"개 장 선택",t&&(t.innerText="전체 선택"));}
renderLibChips(){
const $data=this.data;
const $platform=this.platform;
const e=$platform.document.getElementById("libChapterDrawerGrid"),t=$platform.document.getElementById("libChapterTriggerText"),n=$platform.document.getElementById("libChapterDrawerCurrent");if(!e)
return;const s="all"===this.context.libChapter?"모든 장":`${this.context.libChapter}장`;t&&(t.innerText=s),n&&(n.innerText=s),e.innerHTML="";const r=(t,n,s="")=>{const r=$platform.document.createElement("button");r.type="button",r.className="lib-ch-drawer-option"+(s?" "+s:"")+(this.context.libChapter===n?" active":""),r.innerText=t,r.setAttribute("aria-pressed",this.context.libChapter===n?"true":"false"),r.onclick=()=>this.actions.selectLibChapter(n),e.appendChild(r);};r("모든 장","all","all"),$data.CoreDB.chapters.slice().sort((e,t)=>e-t).forEach(e=>r(e+"장",e));}
openLibChapterDrawer(){
const $platform=this.platform;
const e=$platform.document.getElementById("libChapterDrawerOverlay"),t=$platform.document.getElementById("libChapterTrigger");e&&(this.actions.renderLibChips(),e.classList.add("open"),e.setAttribute("aria-hidden","false"),t&&t.setAttribute("aria-expanded","true"),$platform.requestAnimationFrame(()=>{const t=e.querySelector(".lib-ch-drawer-option.active");t&&t.focus({preventScroll:!0});}));}
closeLibChapterDrawer(){
const $platform=this.platform;
const e=$platform.document.getElementById("libChapterDrawerOverlay"),t=$platform.document.getElementById("libChapterTrigger");e&&(e.classList.remove("open"),e.setAttribute("aria-hidden","true"),t&&(t.setAttribute("aria-expanded","false"),t.focus({preventScroll:!0})));}
selectLibChapter(e){this.context.libChapter=e,this.context.libCache=null,this.actions.closeLibChapterDrawer(),this.actions.renderLibrary(this.context.libType);}
libHasCh(e){return"all"===this.context.libChapter||this.context.libChapter===e;}
_stripGrammarEmoji(e){return(e||"").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").replace(/^\s+/,"");}
_formatGrammarContent(e){const lines=this.actions._stripGrammarEmoji(e).split(/<br\s*\/?>/i).map(x=>x.trim()).filter(Boolean),forms=[],examples=[],warnings=[];
// Grouped as form and meaning, examples to recall (Korean hidden until tapped), and cautions.
for(const x of lines){if(x.startsWith("▶"))forms.push(`<div class="gr-rule">${x.replace(/^▶\s*/,"")}</div>`);else if(x.startsWith("예:")||x.startsWith("예)")){const v=x.replace(/^예[:)]\s*/,""),m=/^(.*?)[（(]([가-힣][^()（）]*)[）)]$/u.exec(v);if(m&&!/[가-힣]/u.test(m[1])){const jp=m[1].trim(),q=jp.replace(/&/g,"&amp;").replace(/"/g,"&quot;");examples.push(`<div class="gr-ex gr-ex-recall notranslate"><button type="button" class="lib-resource-speech gr-ex-jp" lang="ja" aria-label="예문 듣기" data-speech="${q}" onclick="window.app.media.speak(this.dataset.speech)">${jp}</button><button type="button" class="lib-mask chat-meaning-mask" data-answer-kind="translation" aria-label="예문 뜻 보기" aria-expanded="false" onclick="window.app.toggleLibraryMeaning(this,'문법')"><span lang="ko">${m[2]}</span></button></div>`);}else examples.push(`<div class="gr-ex notranslate">${v}</div>`);}else if(x.startsWith("※")||x.startsWith("⚠"))warnings.push(`<div class="gr-warning">${x}</div>`);else forms.push(`<div class="gr-note">${x}</div>`);}
return(forms.length?`<h5 class="gr-sub">형태와 뜻</h5>${forms.join("")}`:"")+(examples.length?`<h5 class="gr-sub">예문 · 뜻을 떠올린 뒤 눌러 확인</h5>${examples.join("")}`:"")+(warnings.length?`<h5 class="gr-sub">주의</h5>${warnings.join("")}`:"");}
_grammarRulePreview(e){const t=this.actions._stripGrammarEmoji(e&&e.content||"").split(/<br\s*\/?>/i).map(e=>e.trim()).filter(Boolean),n=(t.find(e=>e.startsWith("▶"))||t[0]||"").replace(/^▶\s*/,"").replace(/<[^>]*>/g,"");return n.length>70?n.slice(0,68)+"…":n;}
_renderGrammarRuleCard(e,t=!1){return`<details class="gr-card gr-note-card" ${t?"open":""}>\n            <summary><div><div class="gr-title">${this.actions._stripGrammarEmoji(e.title)}</div><p>${this.actions._grammarRulePreview(e)}</p></div><span class="gr-open-label">열기</span></summary>\n            <div class="gr-note-body">\n                <section class="gr-note-section">${this.actions._formatGrammarContent(e.content)}</section>\n            </div>\n        </details>`;}
toggleLibraryMeaning(e,t=""){if(!e)
return;const n=e.classList.toggle("reveal"),s=t?`${t} ` :"";e.setAttribute("aria-expanded",n?"true":"false"),e.setAttribute("aria-label",`${s}${t?"해석":"뜻"} ${n?"가리기":"보기"}`);}
queueLibraryVocabSearch(query,event){
const $platform=this.platform;
this.context.libVocabQuery=String(query||"");$platform.cancelAnimationFrame(this.context._librarySearchFrame);this.context._librarySearchFrame=null;if(event?.isComposing)
return;this.context._librarySearchFrame=$platform.requestAnimationFrame(()=>{this.context._librarySearchFrame=null;if(this.context.libType==="vocab"&&$platform.document.getElementById("screen-library")?.classList.contains("active")){
$platform.document.getElementById("libResults").scrollTop=0;
this.actions._renderLibraryVocabRows();
}});}
searchLibraryVocab(e){
this.context.libVocabQuery=String(e||"");
if(this.context.libType!=="vocab")return;
this.platform.document.getElementById("libResults").scrollTop=0;
this.actions._renderLibraryVocabRows();}
setLibraryVocabFilter(value="all"){
const filter=this.platform.document.getElementById("libVocabMemoryFilter");
const selected=Array.from(filter.options).some(option=>option.value===value)?value:"all";
const changed=selected!==(this.context.libVocabMemoryFilter||"all");
this.context.libVocabMemoryFilter=selected;
filter.value=selected;
if(this.context.libType!=="vocab")return;
if(changed)this.platform.document.getElementById("libResults").scrollTop=0;
this.actions._renderLibraryVocabRows();}
filterLibraryVocabItems(e,t=this.context.libVocabQuery,n=this.context.libVocabMemoryFilter,memoryCache){
const $data=this.data;
const s=(0,$data._toHira)(String(t||"").toLocaleLowerCase()).replace(/\s+/g,""),r=n||"all",a={new:0,learning:1,settling:2,mastered:3};
const rows=Array.isArray(e)?e:[];
if(r==="all"&&!s)return rows.slice();
const index=this._irohaLibrarySearchIndex||(this._irohaLibrarySearchIndex=new WeakMap());
return rows.filter(row=>{
 if(r!=="all"){
  const memory=this.actions.getMemoryState(row);
  if(memoryCache)memoryCache.set(row,memory);
  if(memory.level!==a[r])return false;
 }
 if(!s)return true;
 const source=[row.k,row.h,row.m,...(row.libraryVariants||[]).flatMap(v=>[v.k,v.h,v.m])].join(" ");
 let entry=index.get(row);
 if(!entry||entry.source!==source){entry={source,normalized:(0,$data._toHira)(source.toLocaleLowerCase()).replace(/\s+/g,"")};index.set(row,entry);}
 return entry.normalized.includes(s);
});}
_renderLibraryVocabRows(){
const $data=this.data,$platform=this.platform,esc=$data.escapeHTML;
$platform.cancelAnimationFrame(this.context._librarySearchFrame);this.context._librarySearchFrame=null;
const body=$platform.document.getElementById("libBody");if(!body)return;
const raw=Array.isArray(this.context.libCache)?this.context.libCache:[],memoryCache=new Map(),matched=this.actions.filterLibraryVocabItems(raw,this.context.libVocabQuery,this.context.libVocabMemoryFilter,memoryCache),all=this.context.libChapter==="all";
const matching=new Set(matched),groups=new Map();
for(const [index,row] of raw.entries()){
 const key=this.actions.getItemKey(row,"srs"),id=all&&key?key:"row:"+index;
 if(!groups.has(id))groups.set(id,{row,key,rows:[],matched:false});
 const group=groups.get(id);group.rows.push(row);if(matching.has(row))group.matched=true;
}
const visible=[...groups.values()].filter(group=>group.matched),status=$platform.document.getElementById("libVocabResultStatus");
const statusText=visible.length+" / "+groups.size+"개 단어";
if(status&&status.textContent!==statusText)status.textContent=statusText;
const icon='<span class="lib-sound-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg></span>';
let speechCache=this._irohaLibrarySpeechCache;
if(!speechCache||speechCache.renderer!==$data.furigana){speechCache={renderer:$data.furigana,rows:new Map()};this._irohaLibrarySpeechCache=speechCache;}
const speech=row=>{
 const key=JSON.stringify([String(row.k),String(row.h||"")]);
 if(speechCache.rows.has(key))return speechCache.rows.get(key);
 const html='<button type="button" class="notranslate lib-vocab-word lib-resource-speech" aria-label="'+esc(row.k)+' 듣기" onclick="window.app.media.speak(this.dataset.speech)" data-speech="'+esc(row.h||row.k)+'"><span class="lib-japanese-text">'+$data.furigana(row.k,row.h)+'</span>'+icon+'</button>';
 if(speechCache.rows.size>=2048)speechCache.rows.delete(speechCache.rows.keys().next().value);
 speechCache.rows.set(key,html);return html;
};
const renderRow=(item,index)=>{
 const row=item.row,memory=memoryCache.get(row)||this.actions.getMemoryState(row);
 const heading=index===0||visible[index-1].row.ch!==row.ch?'<tr class="lib-section-row"><td colspan="2"><span>'+row.ch+'장</span></td></tr>':"";
 const chapters=[...new Set(item.rows.map(v=>v.ch))].sort((a,b)=>a-b);
 const appearances=all&&chapters.length>1?'<small class="lib-word-chapters">등장 · '+chapters.map(ch=>esc(String(ch)+"장")).join(", ")+'</small>':"";
 const members=all?item.rows.flatMap(v=>[v,...(v.libraryVariants||[])]):item.rows;
 const forms=new Map(),glosses=new Map();for(const v of members){
  const sig=JSON.stringify([String(v.k),String(v.h||"")]);if(!forms.has(sig))forms.set(sig,v);
  const gloss=String(v.m||"");if(gloss&&!glosses.has(gloss))glosses.set(gloss,v);
 }
 const variants=[...forms.values()].filter(v=>String(v.k)!==String(row.k)||String(v.h||"")!==String(row.h||""));
 const alternate=variants.length?'<div class="lib-word-variants"><small>다른 표기·형태</small>'+variants.map(speech).join("")+'</div>':"";
 const meanings=[...glosses].map(([meaning,v])=>'<span class="lib-word-gloss">'+(glosses.size>1&&variants.length?'<small class="lib-word-gloss-label">'+esc(v.k)+'</small>':"")+esc(meaning)+'</span>').join("");
 return heading+'<tr class="lib-vocab-row" data-srs-key="'+esc(item.key)+'"><td class="lib-vocab-ja"><div class="lib-card-meta"><span class="v4-memory-badge '+memory.cls+'">'+memory.label+'</span>'+appearances+'</div>'+speech(row)+alternate+'</td><td class="lib-vocab-meaning"><button type="button" class="lib-mask lib-vocab-mask" aria-label="뜻 보기" aria-expanded="false" onclick="window.app.toggleLibraryMeaning(this)"><span>'+meanings+'</span></button></td></tr>';
};
this._libraryBatchObserver?.disconnect();
if(!visible.length){
 body.innerHTML='<tr class="lib-vocab-empty"><td>조건에 맞는 단어가 없습니다.<small>검색어나 기억 상태를 바꿔 보세요.</small></td></tr>';
 return;
}
const pane=$platform.document.getElementById("libResults"),batchSize=40;
let end=Math.min(batchSize,visible.length);
const renderRange=(start,stop)=>visible.slice(start,stop).map((item,index)=>renderRow(item,start+index)).join("");
const decorate=(first,start,stop)=>{
 const audit=window.IROHA_VOCAB_AUDIT;
 for(let node=first,index=start;node&&index<stop;node=node.nextElementSibling){
  if(!node.classList.contains("lib-vocab-row"))continue;
  const item=visible[index++];
  if(audit){
   const word=item.rows.find(row=>audit.detailFor(row));
   if(word)audit.decorateLibraryRow(node,word);
  }
  window.IROHA_SHARED_UI?.refreshLibraryContent(node);
 }
};
body.innerHTML=renderRange(0,end)+(end<visible.length?'<tr class="lib-word-more"><td colspan="2"><button type="button">단어 더 보기</button></td></tr>':"");
decorate(body.firstElementChild,0,end);
if(end===visible.length)return;
const marker=body.lastElementChild,button=marker.querySelector("button");
const appendBatch=manual=>{
 if(marker.parentNode!==body||!pane.closest(".screen")?.classList.contains("active"))return;
 const start=end;
 end=Math.min(end+batchSize,visible.length);
 const previous=marker.previousElementSibling;
 marker.insertAdjacentHTML("beforebegin",renderRange(start,end));
 decorate(previous.nextElementSibling,start,end);
 if(manual){
  const first=previous.nextElementSibling;
  (first.classList.contains("lib-vocab-row")?first:first.nextElementSibling)?.querySelector("button")?.focus({preventScroll:true});
 }
 if(end===visible.length){this._libraryBatchObserver?.disconnect();marker.remove();}
};
button.onclick=()=>appendBatch(true);
if(typeof IntersectionObserver!=="function")return;
const observer=this._libraryBatchObserver=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.target===marker&&entry.isIntersecting))appendBatch(false);
},{root:pane,rootMargin:"260px 0px"});
observer.observe(marker);
}

renderLibrary(e){
this._libraryBatchObserver?.disconnect();
const $data=this.data;
const $platform=this.platform;
this.context.libType=e,void 0===this.context.libChapter&&(this.context.libChapter="all"),this.actions.renderLibChips();const t=$platform.document.getElementById("btnFuri");t.style.display="block",window.IROHA_READING.paint(t,this.context.furiOn,!!this.context.mockState),this.actions.switchScreen("library");const page=$platform.document.getElementById("screen-library"),status=$platform.document.getElementById("libVocabResultStatus");if(page)page.dataset.libraryCategory=e;if(status)status.textContent="";const n=$platform.document.getElementById("libBody"),s=$platform.document.getElementById("listTable"),r=$platform.document.getElementById("grammarCards");
$platform.document.getElementById("libVocabSearchControl").hidden=e!=="vocab";
$platform.document.getElementById("libVocabMemoryFilter").hidden=e!=="vocab";
n.replaceChildren();s.style.display=e==="grammar"?"none":"block";r.style.display="none";
s.classList.toggle("dialogue-table",e==="dialogue");
s.classList.toggle("vocab-table",e==="vocab");
s.classList.toggle("sentence-table",e==="sentence");
const renderId=Symbol();
this._libraryRenderId=renderId;
if(e!=="vocab"){
 const titles={grammar:"문법 정리",sentence:"예문",dialogue:"회화"};
 $platform.document.getElementById("libTitle").innerText=titles[e];
 status.textContent="자료를 불러오는 중";
 const current=()=>this._libraryRenderId===renderId&&page.classList.contains("active");
 const retryCount=this._libraryDetailsRetry||0;
 import(new URL("./study-library-details.js?v=20261213a",document.baseURI).href+(retryCount?"&retry="+retryCount:""))
  .then(module=>{if(current())module.renderLibraryDetails(e,this);})
  .catch(()=>{
   if(!current())return;
   const retry=$platform.document.createElement("button");
   retry.type="button";retry.textContent="다시 불러오기";
   retry.onclick=()=>{this._libraryDetailsRetry=retryCount+1;this.actions.renderLibrary(e);};
   status.replaceChildren("자료를 불러오지 못했어요. ",retry);
  });
 return;
}
$platform.document.getElementById("libTitle").innerText="단어장";
if(!this.context.libCache||this.context.libCacheType!==e){
 this.context.libCache=$data.CoreDB.master.filter(row=>this.actions.libHasCh(row.ch)&&this.actions._isActiveStudyWord(row)).sort((a,b)=>Number(a.ch)-Number(b.ch));
 this.context.libCacheType=e;
}
const input=$platform.document.getElementById("libVocabSearch");
const query=String(this.context.libVocabQuery||"");
if(input.value!==query)input.value=query;
this.actions.setLibraryVocabFilter(this.context.libVocabMemoryFilter||"all");
}
}
class AudioService{
constructor(context,actions,application,platform,data){
Object.defineProperties(this,{context:{value:context},actions:{value:actions},application:{value:application},platform:{value:platform},data:{value:data}});
}
stopAllAudio(){
const $platform=this.platform;
$platform.clearTimeout(this.context._autoTTSTimer),$platform.clearTimeout(this.context._quickAnswerTTSTimer),$platform.clearTimeout(this.context.exam?._autoAudioTimer),this.context.listening&&($platform.clearTimeout(this.context.listening._answerTTSTimer),$platform.clearTimeout(this.context.listening._playTimer));try{
this.context.media&&this.context.media.stop();
}
catch{}}
renderVoiceOptions(){
const $platform=this.platform;
const e=$platform.document.getElementById("jaVoiceSelect");if(!e||!this.context.media)
return;$platform.clearTimeout(this.context._voiceRetryTimer),this.context.media.loadVoices();const t=this.context.media.getJapaneseVoices(),n=this.context.media.voices||[],s=!!this.context.media.synth&&"function"==typeof $platform.window.SpeechSynthesisUtterance,r=$platform.performance.now();null==this.context._voiceLoadStartedAt&&(this.context._voiceLoadStartedAt=r);const a=s?t.length?"ready":n.length||r-this.context._voiceLoadStartedAt>=8e3?"unavailable":"loading":"unsupported";this.context._voiceAvailability=a,e.replaceChildren();const i=$platform.document.createElement("option");i.value="",i.textContent={ready:"자동 선택 (추천)",loading:"음성을 준비하고 있어요…",unavailable:"일본어 음성이 없어요",unsupported:"음성 재생을 지원하지 않아요"}[a],e.appendChild(i),t.forEach(t=>{const n=$platform.document.createElement("option");n.value=t.voiceURI||t.name,n.textContent=(t.name||"일본어 음성")+(/premium|enhanced|siri|neural|natural/i.test(t.name||"")?" · 고품질":""),e.appendChild(n);});const o=this.context.media.selectedVoiceURI||"";e.value=[...e.options].some(e=>e.value===o)?o:"",e.disabled="ready"!==a,e.setAttribute("aria-busy",String("loading"===a)),e.dataset.voiceState=a;const c=$platform.document.querySelector("#screen-settings .voice-preview");c&&(c.disabled="ready"!==a,c.classList.toggle("is-loading","loading"===a),c.textContent="ready"===a?"선택한 음성 들어보기":"loading"===a?"음성 준비 중":"unsupported"===a?"음성 재생 미지원":"일본어 음성 없음");let l=$platform.document.getElementById("jaVoiceHelp");l||(l=$platform.document.createElement("p"),l.id="jaVoiceHelp",l.className="set-sub voice-help",l.setAttribute("role","status"),e.closest(".setting-row").insertAdjacentElement("afterend",l)),l.hidden="ready"===a,l.textContent="loading"===a?"기기의 일본어 음성을 확인하고 있어요.":"unsupported"===a?"음성 재생을 지원하는 브라우저에서 이 파일을 열어 주세요.":"기기의 음성 설정에서 일본어 음성을 추가한 뒤 다시 확인해 주세요. 설치한 음성이 보이지 않으면 브라우저를 다시 열어 주세요.";let d=$platform.document.getElementById("jaVoiceRetry");d||(d=$platform.document.createElement("button"),d.id="jaVoiceRetry",d.className="text-btn voice-retry",d.type="button",d.textContent="목소리 다시 확인",d.onclick=()=>{this.context._voiceLoadStartedAt=$platform.performance.now(),this.context.media._jaVoice=void 0,this.actions.renderVoiceOptions();},l.insertAdjacentElement("afterend",d)),d.hidden=!["unavailable"].includes(a),"loading"===a&&(this.context._voiceRetryTimer=$platform.setTimeout(()=>this.actions.renderVoiceOptions(),700));}
onVoiceChange(){
const $platform=this.platform;
const e=$platform.document.getElementById("jaVoiceSelect");e&&this.context.media&&(this.context.media.setJapaneseVoice(e.value),this.actions.previewVoice());}
previewVoice(){this.context.media&&this.context.media.speak("箱の 中に おもちゃが あります。今日は 日本語の 聴解練習を 始めましょう。",0.85);}
}
const domainCatalog={
"version":2,
"methodOrder":[
"pushNav",
"stopAllAudio",
"_baseGoBack",
"closeMasteredModal",
"syncFuriganaUI",
"toggleFurigana",
"showMastered",
"setMasteredChapter",
"renderMasteredList",
"cancelMastered",
"archiveAmbiguousLegacySkillKeys",
"migrateSkillContentAliases",
"loadTodayNewCount",
"saveTodayNewCount",
"getItemKey",
"registerNewExposure",
"_baseRecordSkill",
"getSkillWeaknesses",
"saveActiveChapters",
"openSettings",
"renderVoiceOptions",
"onVoiceChange",
"previewVoice",
"isMockExamActive",
"renderExamBlank",
"submitMockChoice",
"_mockRows",
"_similarDistractors",
"buildAdvancedPool",
"buildExamVocabPool",
"renderExamVocabOptions",
"buildMiniReadingPool",
"buildWeekendExamQueue",
"renderAdvancedOptions",
"getUnlockedForms",
"renderConjOptions",
"revealConj",
"announceConjugationUnlock",
"getConjTipKey",
"makeConjDistractors",
"_particleBlankFuri",
"_particleOptions",
"buildParticlePool",
"_grammarCompactMap",
"_isValidGrammarPatternMatch",
"_findGrammarPatternMatch",
"_curatedGrammarDistractors",
"buildGrammarPool",
"_isEligibleQuizLexeme",
"_findQuizTermIndex",
"_isStrongClozeContext",
"_clozeLexClass",
"_clozeTargetScore",
"_makeClozeDistractors",
"buildClozePool",
"buildConfusePool",
"_todayStr",
"loadWrongNote",
"addWrongNote",
"_baseRemoveWrongNoteItem",
"rehydrateWrongNoteItem",
"getReviewableWrongNoteItems",
"renderGrammarOptions",
"revealGrammar",
"renderParticleOptions",
"revealParticle",
"_meaningKind",
"_meaningDomains",
"_meaningTokens",
"_choiceFeatures",
"_jaChoiceGrams",
"_meaningSimilarityScore",
"_hardKoreanVariants",
"_hardJapaneseVariants",
"pickMeaningDistractors",
"pickJapaneseDistractors",
"pickGrammarDistractors",
"_readingSimilarityScore",
"pickReadingDistractors",
"getQuizMeaningText",
"makeMeaningDistractors",
"getStage",
"getSentenceBlankTarget",
"blankSentenceHTML",
"buildHintText",
"_normStudyText",
"studyBaseKey",
"_ensureChapterIndex",
"itemChapter",
"_cleanRecentServed",
"noteServed",
"recentPenalty",
"_skillLookupKeys",
"_skillSeenCount",
"_skillWeakScore",
"_baseCandidateScore",
"pickTrainingQueue",
"_interleaveQueues",
"buildStoryQueue",
"buildMixedQueue",
"collapseOptions",
"showNextBtn",
"nextQuestion",
"showQuizAnswer",
"_containsKatakana",
"_isActiveStudyWord",
"getUnifiedPool",
"_growthDateKey",
"recalibrateModel2Estimate",
"recalibrateModel3Estimate",
"recalibrateModel4Estimate",
"recalibrateLegacyEstimate",
"loadGrowthHistory",
"normalizeMockReport",
"loadMockHistory",
"saveMockReport",
"getLastMockReport",
"formatMockDate",
"openMockHistory",
"closeMockHistory",
"showMockHistoryReport",
"getSkillRollup",
"getGrowthMetrics",
"getJptGoalMeta",
"getJptQuestStatus",
"estimateMockJpt",
"buildMockReport",
"renderMockReport",
"hideMockReport",
"showMockReportOverlay",
"_syncNavDrawerActive",
"openNavDrawer",
"closeNavDrawer",
"toggleNavDrawer",
"switchScreen",
"switchTab",
"shuffle",
"getQuickStats",
"getWeekendKey",
"markMockWeekendDone",
"cancelMockSession",
"goHome",
"goPreviousFromComplete",
"goHomeDirect",
"showToast",
"_baseShowCompleteScreen",
"start",
"resolveQuestionMode",
"normalizeStudyQuestion",
"_baseLoadQuestion",
"_presentStudyBody",
"_presentParticleQuestion",
"_presentVocabularyQuestion",
"_presentGrammarQuestion",
"_presentAdvancedQuestion",
"_presentConjugationQuestion",
"_presentRecallQuestion",
"_presentStudyTheme",
"_presentStudyFrame",
"_scheduleStudyLayout",
"_resetStudyOptions",
"tuneOptionLayout",
"fitStudyNoScroll",
"revealAnswer",
"_baseEvaluate",
"renderUnifiedOptions",
"showLibrary",
"renderPracChips",
"togglePracChapter",
"toggleAllPracChapters",
"updatePracScopeLabel",
"renderLibChips",
"openLibChapterDrawer",
"closeLibChapterDrawer",
"selectLibChapter",
"libHasCh",
"_stripGrammarEmoji",
"_formatGrammarContent",
"_grammarRulePreview",
"_renderGrammarRuleCard",
"toggleLibraryMeaning",
"queueLibraryVocabSearch",
"searchLibraryVocab",
"setLibraryVocabFilter",
"filterLibraryVocabItems",
"_renderLibraryVocabRows",
"renderLibrary",
"_skillLabel",
"_studyDayKey",
"loadStudyDays",
"markStudyDay",
"loadDailyActivity",
"saveDailyActivity",
"recordDailyAttempt",
"noteDailyRecovered",
"loadWeakStreaks",
"saveWeakStreaks",
"loadWeakEscapes",
"_prettyWeakKey",
"trackWeakEscape",
"getRecentEscapes",
"recordSkill",
"removeWrongNoteItem",
"getDetailedWeaknesses",
"getChapterMemoryStrength",
"getChapterProgress",
"renderDailyFinishReport",
"goBack",
"initBackButton",
"getGrowthBalanceChapters",
"getGrowthBalanceSlotCount",
"_buildSRSQueueCore",
"paintReadingButtonState"
],
"owners":{
"pushNav":"navigation",
"stopAllAudio":"audio",
"_baseGoBack":"navigation",
"closeMasteredModal":"navigation",
"syncFuriganaUI":"presentation",
"toggleFurigana":"presentation",
"showMastered":"presentation",
"setMasteredChapter":"presentation",
"renderMasteredList":"presentation",
"cancelMastered":"presentation",
"archiveAmbiguousLegacySkillKeys":"progress",
"migrateSkillContentAliases":"progress",
"loadTodayNewCount":"progress",
"saveTodayNewCount":"progress",
"getItemKey":"progress",
"registerNewExposure":"progress",
"_baseRecordSkill":"progress",
"getSkillWeaknesses":"progress",
"saveActiveChapters":"progress",
"openSettings":"presentation",
"renderVoiceOptions":"audio",
"onVoiceChange":"audio",
"previewVoice":"audio",
"isMockExamActive":"evaluation",
"renderExamBlank":"presentation",
"submitMockChoice":"evaluation",
"_mockRows":"questions",
"_similarDistractors":"questions",
"buildAdvancedPool":"questions",
"buildExamVocabPool":"questions",
"renderExamVocabOptions":"presentation",
"buildMiniReadingPool":"questions",
"buildWeekendExamQueue":"questions",
"renderAdvancedOptions":"presentation",
"getUnlockedForms":"questions",
"renderConjOptions":"presentation",
"revealConj":"presentation",
"announceConjugationUnlock":"presentation",
"getConjTipKey":"questions",
"makeConjDistractors":"questions",
"_particleBlankFuri":"questions",
"_particleOptions":"questions",
"buildParticlePool":"questions",
"_grammarCompactMap":"questions",
"_isValidGrammarPatternMatch":"questions",
"_findGrammarPatternMatch":"questions",
"_curatedGrammarDistractors":"questions",
"buildGrammarPool":"questions",
"_isEligibleQuizLexeme":"questions",
"_findQuizTermIndex":"questions",
"_isStrongClozeContext":"questions",
"_clozeLexClass":"questions",
"_clozeTargetScore":"questions",
"_makeClozeDistractors":"questions",
"buildClozePool":"questions",
"buildConfusePool":"questions",
"_todayStr":"records",
"loadWrongNote":"records",
"addWrongNote":"records",
"_baseRemoveWrongNoteItem":"records",
"rehydrateWrongNoteItem":"records",
"getReviewableWrongNoteItems":"records",
"renderGrammarOptions":"presentation",
"revealGrammar":"presentation",
"renderParticleOptions":"presentation",
"revealParticle":"presentation",
"_meaningKind":"choices",
"_meaningDomains":"choices",
"_meaningTokens":"choices",
"_choiceFeatures":"choices",
"_jaChoiceGrams":"choices",
"_meaningSimilarityScore":"choices",
"_hardKoreanVariants":"choices",
"_hardJapaneseVariants":"choices",
"pickMeaningDistractors":"choices",
"pickJapaneseDistractors":"choices",
"pickGrammarDistractors":"choices",
"_readingSimilarityScore":"choices",
"pickReadingDistractors":"choices",
"getQuizMeaningText":"choices",
"makeMeaningDistractors":"choices",
"getStage":"session",
"getSentenceBlankTarget":"presentation",
"blankSentenceHTML":"presentation",
"buildHintText":"presentation",
"_normStudyText":"questions",
"studyBaseKey":"questions",
"_ensureChapterIndex":"questions",
"itemChapter":"questions",
"_cleanRecentServed":"questions",
"noteServed":"questions",
"recentPenalty":"questions",
"_skillLookupKeys":"questions",
"_skillSeenCount":"questions",
"_skillWeakScore":"questions",
"_baseCandidateScore":"questions",
"pickTrainingQueue":"questions",
"_interleaveQueues":"questions",
"buildStoryQueue":"questions",
"buildMixedQueue":"questions",
"collapseOptions":"presentation",
"showNextBtn":"presentation",
"nextQuestion":"session",
"showQuizAnswer":"presentation",
"_containsKatakana":"questions",
"_isActiveStudyWord":"questions",
"getUnifiedPool":"questions",
"_growthDateKey":"progress",
"recalibrateModel2Estimate":"progress",
"recalibrateModel3Estimate":"progress",
"recalibrateModel4Estimate":"progress",
"recalibrateLegacyEstimate":"progress",
"loadGrowthHistory":"progress",
"normalizeMockReport":"progress",
"loadMockHistory":"progress",
"saveMockReport":"progress",
"getLastMockReport":"progress",
"formatMockDate":"progress",
"openMockHistory":"progress",
"closeMockHistory":"progress",
"showMockHistoryReport":"progress",
"getSkillRollup":"progress",
"getGrowthMetrics":"progress",
"getJptGoalMeta":"progress",
"getJptQuestStatus":"progress",
"estimateMockJpt":"progress",
"buildMockReport":"presentation",
"renderMockReport":"presentation",
"hideMockReport":"presentation",
"showMockReportOverlay":"presentation",
"_syncNavDrawerActive":"navigation",
"openNavDrawer":"navigation",
"closeNavDrawer":"navigation",
"toggleNavDrawer":"navigation",
"switchScreen":"navigation",
"switchTab":"navigation",
"shuffle":"presentation",
"getQuickStats":"presentation",
"getWeekendKey":"session",
"markMockWeekendDone":"session",
"cancelMockSession":"session",
"goHome":"navigation",
"goPreviousFromComplete":"session",
"goHomeDirect":"navigation",
"showToast":"presentation",
"_baseShowCompleteScreen":"presentation",
"start":"session",
"resolveQuestionMode":"session",
"normalizeStudyQuestion":"session",
"_baseLoadQuestion":"session",
"_presentStudyBody":"presentation",
"_presentParticleQuestion":"presentation",
"_presentVocabularyQuestion":"presentation",
"_presentGrammarQuestion":"presentation",
"_presentAdvancedQuestion":"presentation",
"_presentConjugationQuestion":"presentation",
"_presentRecallQuestion":"presentation",
"_presentStudyTheme":"presentation",
"_presentStudyFrame":"presentation",
"_scheduleStudyLayout":"presentation",
"_resetStudyOptions":"presentation",
"tuneOptionLayout":"presentation",
"fitStudyNoScroll":"presentation",
"revealAnswer":"presentation",
"_baseEvaluate":"evaluation",
"renderUnifiedOptions":"presentation",
"showLibrary":"library",
"renderPracChips":"library",
"togglePracChapter":"library",
"toggleAllPracChapters":"library",
"updatePracScopeLabel":"library",
"renderLibChips":"library",
"openLibChapterDrawer":"library",
"closeLibChapterDrawer":"library",
"selectLibChapter":"library",
"libHasCh":"library",
"_stripGrammarEmoji":"library",
"_formatGrammarContent":"library",
"_grammarRulePreview":"library",
"_renderGrammarRuleCard":"library",
"toggleLibraryMeaning":"library",
"queueLibraryVocabSearch":"library",
"searchLibraryVocab":"library",
"setLibraryVocabFilter":"library",
"filterLibraryVocabItems":"library",
"_renderLibraryVocabRows":"library",
"renderLibrary":"library",
"_skillLabel":"progress",
"_studyDayKey":"records",
"loadStudyDays":"records",
"markStudyDay":"records",
"loadDailyActivity":"records",
"saveDailyActivity":"records",
"recordDailyAttempt":"records",
"noteDailyRecovered":"records",
"loadWeakStreaks":"records",
"saveWeakStreaks":"records",
"loadWeakEscapes":"records",
"_prettyWeakKey":"records",
"trackWeakEscape":"records",
"getRecentEscapes":"records",
"recordSkill":"progress",
"removeWrongNoteItem":"records",
"getDetailedWeaknesses":"progress",
"getChapterMemoryStrength":"progress",
"getChapterProgress":"progress",
"renderDailyFinishReport":"presentation",
"goBack":"navigation",
"initBackButton":"navigation",
"getGrowthBalanceChapters":"progress",
"getGrowthBalanceSlotCount":"progress",
"_buildSRSQueueCore":"session",
"paintReadingButtonState":"presentation"
},
"fieldOwners":{
"state":"session",
"isEvaluating":"session",
"todayNewCount":"session",
"dailyMinutes":"session",
"sessionNewCap":"session",
"_startingToday":"session",
"_startingLowStudy":"session",
"_studyViewEpoch":"session",
"_gradeTimer":"session",
"_quizAnswerTimer":"session",
"_recallShownAt":"session",
"_recallResponseMs":"session",
"_progressTimer":"session",
"pendingQuality":"session",
"mockState":"session",
"_chapterIndex":"questions",
"recentServed":"questions",
"activeChapters":"questions",
"_commercialQuestionMeaningIndexes":"questions",
"_choiceFeatureCache":"choices",
"_jaChoiceGramCache":"choices",
"srs":"progress",
"skillData":"progress",
"_lastGraduatedAt":"progress",
"navDepth":"navigation",
"screenStack":"navigation",
"_suppressNextPopstate":"navigation",
"libCache":"library",
"libChapter":"library",
"libType":"library",
"libVocabQuery":"library",
"_librarySearchFrame":"library",
"libVocabMemoryFilter":"library",
"libCacheType":"library",
"masteredChapterFilter":"library",
"furiOn":"presentation",
"_optHideTimer":"presentation",
"_optHideTimer2":"presentation",
"media":"audio",
"listening":"audio",
"_autoTTSTimer":"audio",
"_quickAnswerTTSTimer":"audio",
"_voiceRetryTimer":"audio",
"_voiceLoadStartedAt":"audio",
"_voiceAvailability":"audio",
"_feedbackAudioContext":"audio",
"backup":"records"
},
"compatibilityDescriptors":{
"_skillLabel":{
"enumerable":true,
"name":""
},
"_studyDayKey":{
"enumerable":true,
"name":""
},
"loadStudyDays":{
"enumerable":true,
"name":""
},
"markStudyDay":{
"enumerable":true,
"name":""
},
"loadDailyActivity":{
"enumerable":true,
"name":""
},
"saveDailyActivity":{
"enumerable":true,
"name":""
},
"recordDailyAttempt":{
"enumerable":true,
"name":""
},
"noteDailyRecovered":{
"enumerable":true,
"name":""
},
"loadWeakStreaks":{
"enumerable":true,
"name":""
},
"saveWeakStreaks":{
"enumerable":true,
"name":""
},
"loadWeakEscapes":{
"enumerable":true,
"name":""
},
"_prettyWeakKey":{
"enumerable":true,
"name":""
},
"trackWeakEscape":{
"enumerable":true,
"name":""
},
"getRecentEscapes":{
"enumerable":true,
"name":""
},
"recordSkill":{
"enumerable":true,
"name":""
},
"removeWrongNoteItem":{
"enumerable":true,
"name":""
},
"getDetailedWeaknesses":{
"enumerable":true,
"name":""
},
"getChapterMemoryStrength":{
"enumerable":true,
"name":""
},
"getChapterProgress":{
"enumerable":true,
"name":""
},
"renderDailyFinishReport":{
"enumerable":true,
"name":""
},
"goBack":{
"enumerable":true,
"name":""
},
"initBackButton":{
"enumerable":true,
"name":""
},
"getGrowthBalanceChapters":{
"enumerable":true,
"name":""
},
"getGrowthBalanceSlotCount":{
"enumerable":true,
"name":""
},
"_buildSRSQueueCore":{
"enumerable":true,
"name":""
}
},
"domains":{
"navigation":{
"dependencies":[
"navDepth",
"screenStack",
"goHomeDirect",
"stopAllAudio",
"_syncNavDrawerActive",
"closeNavDrawer",
"openNavDrawer",
"_gradeTimer",
"_optHideTimer",
"_optHideTimer2",
"_quizAnswerTimer",
"_studyViewEpoch",
"isEvaluating",
"syncFuriganaUI",
"syncTopNav",
"cancelMockSession",
"mockState",
"pushNav",
"renderGrowthScreen",
"renderZenHome",
"switchScreen",
"goBack",
"_startingLowStudy",
"_startingToday",
"hideMockReport",
"renderDailyFinishReport",
"state",
"updateDashboard",
"media",
"showToast",
"_handleHistoryNavigation",
"_suppressNextPopstate",
"goPreviousFromComplete"
],
"actionDependencies":[
"goHomeDirect",
"stopAllAudio",
"_syncNavDrawerActive",
"closeNavDrawer",
"openNavDrawer",
"syncFuriganaUI",
"syncTopNav",
"cancelMockSession",
"pushNav",
"renderGrowthScreen",
"renderZenHome",
"switchScreen",
"goBack",
"hideMockReport",
"renderDailyFinishReport",
"updateDashboard",
"showToast",
"_handleHistoryNavigation",
"goPreviousFromComplete"
],
"sourceDependencies":[]
},
"audio":{
"dependencies":[
"_autoTTSTimer",
"_quickAnswerTTSTimer",
"exam",
"listening",
"media",
"_voiceAvailability",
"_voiceLoadStartedAt",
"_voiceRetryTimer",
"renderVoiceOptions",
"previewVoice"
],
"actionDependencies":[
"renderVoiceOptions",
"previewVoice"
],
"sourceDependencies":[]
},
"presentation":{
"dependencies":[
"furiOn",
"mockState",
"libType",
"renderLibrary",
"showToast",
"syncFuriganaUI",
"masteredChapterFilter",
"pushNav",
"renderMasteredList",
"_rbCombinedWords",
"cancelMastered",
"getItemKey",
"getUnifiedPool",
"srs",
"updateDashboard",
"navDepth",
"renderPracChips",
"renderVoiceOptions",
"screenStack",
"switchScreen",
"isMockExamActive",
"showMeaningfulFeedback",
"showNextBtn",
"shuffle",
"state",
"submitMockChoice",
"collapseOptions",
"getUnlockedForms",
"makeConjDistractors",
"rehydrateWrongNoteItem",
"revealConj",
"getConjTipKey",
"pickGrammarDistractors",
"revealGrammar",
"autoTTS",
"_particleOptions",
"revealParticle",
"_findQuizTermIndex",
"_isActiveStudyWord",
"itemChapter",
"getSentenceBlankTarget",
"_optHideTimer",
"_optHideTimer2",
"_recallResponseMs",
"_recallShownAt",
"pendingQuality",
"applyAdaptiveStudyTypography",
"estimateMockJpt",
"renderMockReport",
"_todayStr",
"activeChapters",
"buildMockReport",
"getSkillWeaknesses",
"goPreviousFromComplete",
"hideMockReport",
"markMockWeekendDone",
"saveMockReport",
"sessionNewCap",
"_presentAdvancedQuestion",
"_presentConjugationQuestion",
"_presentGrammarQuestion",
"_presentParticleQuestion",
"_presentRecallQuestion",
"_presentVocabularyQuestion",
"renderExamBlank",
"renderParticleOptions",
"renderExamVocabOptions",
"renderGrammarOptions",
"renderAdvancedOptions",
"renderConjOptions",
"blankSentenceHTML",
"buildHintText",
"getStage",
"renderUnifiedOptions",
"_autoTTSTimer",
"_progressTimer",
"media",
"fitStudyNoScroll",
"tuneOptionLayout",
"_quizAnswerTimer",
"getQuizMeaningText",
"makeMeaningDistractors",
"showQuizAnswer",
"getDetailedWeaknesses",
"getGrowthMetrics",
"getJptQuestStatus",
"getRecentEscapes",
"loadDailyActivity"
],
"actionDependencies":[
"renderLibrary",
"showToast",
"syncFuriganaUI",
"pushNav",
"renderMasteredList",
"_rbCombinedWords",
"cancelMastered",
"getItemKey",
"getUnifiedPool",
"updateDashboard",
"renderPracChips",
"renderVoiceOptions",
"switchScreen",
"isMockExamActive",
"showMeaningfulFeedback",
"showNextBtn",
"shuffle",
"submitMockChoice",
"collapseOptions",
"getUnlockedForms",
"makeConjDistractors",
"rehydrateWrongNoteItem",
"revealConj",
"getConjTipKey",
"pickGrammarDistractors",
"revealGrammar",
"autoTTS",
"_particleOptions",
"revealParticle",
"_findQuizTermIndex",
"_isActiveStudyWord",
"itemChapter",
"getSentenceBlankTarget",
"applyAdaptiveStudyTypography",
"estimateMockJpt",
"renderMockReport",
"_todayStr",
"buildMockReport",
"getSkillWeaknesses",
"goPreviousFromComplete",
"hideMockReport",
"markMockWeekendDone",
"saveMockReport",
"_presentAdvancedQuestion",
"_presentConjugationQuestion",
"_presentGrammarQuestion",
"_presentParticleQuestion",
"_presentRecallQuestion",
"_presentVocabularyQuestion",
"renderExamBlank",
"renderParticleOptions",
"renderExamVocabOptions",
"renderGrammarOptions",
"renderAdvancedOptions",
"renderConjOptions",
"blankSentenceHTML",
"buildHintText",
"getStage",
"renderUnifiedOptions",
"fitStudyNoScroll",
"tuneOptionLayout",
"getQuizMeaningText",
"makeMeaningDistractors",
"showQuizAnswer",
"getDetailedWeaknesses",
"getGrowthMetrics",
"getJptQuestStatus",
"getRecentEscapes",
"loadDailyActivity"
],
"sourceDependencies":[
"safeStorageSet",
"CoreDB",
"escapeHTML",
"furigana",
"getSRSKey",
"buildAdjPool",
"buildConjugationPool",
"ConjugationDB",
"ParticleDB",
"blankFurigana",
"safeStorageGet",
"sanitizeQuestionHTML",
"IROHA_STUDY_LIFECYCLE",
"IROHA_DOM"
]
},
"progress":{
"dependencies":[
"skillData",
"todayNewCount",
"state",
"getItemKey",
"saveTodayNewCount",
"srs",
"activeChapters",
"recalibrateModel2Estimate",
"recalibrateModel3Estimate",
"recalibrateModel4Estimate",
"recalibrateLegacyEstimate",
"estimateMockJpt",
"normalizeMockReport",
"loadMockHistory",
"formatMockDate",
"closeMockHistory",
"showMockReportOverlay",
"_rbCombinedWords",
"getSkillRollup",
"getUnifiedPool",
"getGrowthMetrics",
"getJptGoalMeta",
"loadGrowthHistory",
"recordDailyAttempt",
"trackWeakEscape",
"_prettyWeakKey",
"_skillLabel",
"getChapterMemoryStrength",
"getChapterProgress"
],
"actionDependencies":[
"getItemKey",
"saveTodayNewCount",
"recalibrateModel2Estimate",
"recalibrateModel3Estimate",
"recalibrateModel4Estimate",
"recalibrateLegacyEstimate",
"estimateMockJpt",
"normalizeMockReport",
"loadMockHistory",
"formatMockDate",
"closeMockHistory",
"showMockReportOverlay",
"_rbCombinedWords",
"getSkillRollup",
"getUnifiedPool",
"getGrowthMetrics",
"getJptGoalMeta",
"loadGrowthHistory",
"recordDailyAttempt",
"trackWeakEscape",
"_prettyWeakKey",
"_skillLabel",
"getChapterMemoryStrength",
"getChapterProgress"
],
"sourceDependencies":[
"safeStorageGet",
"safeStorageSet",
"CONTENT_KEY_ALIASES",
"getSRSKey",
"cleanText",
"IROHA_DOM",
"escapeHTML",
"CoreDB"
]
},
"evaluation":{
"dependencies":[
"mockState",
"state",
"evaluate",
"pendingQuality",
"_gradeTimer",
"_lastGraduatedAt",
"_studyViewEpoch",
"addWrongNote",
"announceConjugationUnlock",
"getItemKey",
"isEvaluating",
"itemChapter",
"loadQuestion",
"recordSkill",
"removeWrongNoteItem",
"showToast",
"srs"
],
"actionDependencies":[
"evaluate",
"addWrongNote",
"announceConjugationUnlock",
"getItemKey",
"itemChapter",
"loadQuestion",
"recordSkill",
"removeWrongNoteItem",
"showToast"
],
"sourceDependencies":[]
},
"questions":{
"dependencies":[
"_normStudyText",
"pickMeaningDistractors",
"_mockRows",
"_similarDistractors",
"pickJapaneseDistractors",
"_clozeLexClass",
"_findQuizTermIndex",
"_isEligibleQuizLexeme",
"_isStrongClozeContext",
"activeChapters",
"getQuizMeaningText",
"pickReadingDistractors",
"buildGrammarPool",
"buildExamVocabPool",
"buildClozePool",
"buildParticlePool",
"buildMiniReadingPool",
"studyBaseKey",
"pickTrainingQueue",
"shuffle",
"_particleBlankFuri",
"_particleOptions",
"_grammarCompactMap",
"_isValidGrammarPatternMatch",
"_curatedGrammarDistractors",
"_findGrammarPatternMatch",
"pickGrammarDistractors",
"_meaningSimilarityScore",
"_clozeTargetScore",
"_makeClozeDistractors",
"itemChapter",
"_chapterIndex",
"_ensureChapterIndex",
"recentServed",
"_cleanRecentServed",
"markStudyDay",
"_skillLookupKeys",
"skillData",
"_skillSeenCount",
"_skillWeakScore",
"recentPenalty",
"srs",
"candidateScore",
"buildConfusePool",
"buildAdvancedPool",
"getUnlockedForms",
"_isActiveStudyWord",
"_v17CanonicalKey"
],
"actionDependencies":[
"_normStudyText",
"pickMeaningDistractors",
"_mockRows",
"_similarDistractors",
"pickJapaneseDistractors",
"_clozeLexClass",
"_findQuizTermIndex",
"_isEligibleQuizLexeme",
"_isStrongClozeContext",
"getQuizMeaningText",
"pickReadingDistractors",
"buildGrammarPool",
"buildExamVocabPool",
"buildClozePool",
"buildParticlePool",
"buildMiniReadingPool",
"studyBaseKey",
"pickTrainingQueue",
"shuffle",
"_particleBlankFuri",
"_particleOptions",
"_grammarCompactMap",
"_isValidGrammarPatternMatch",
"_curatedGrammarDistractors",
"_findGrammarPatternMatch",
"pickGrammarDistractors",
"_meaningSimilarityScore",
"_clozeTargetScore",
"_makeClozeDistractors",
"itemChapter",
"_ensureChapterIndex",
"_cleanRecentServed",
"markStudyDay",
"_skillLookupKeys",
"_skillSeenCount",
"_skillWeakScore",
"recentPenalty",
"candidateScore",
"buildConfusePool",
"buildAdvancedPool",
"getUnlockedForms",
"_isActiveStudyWord",
"_v17CanonicalKey"
],
"sourceDependencies":[
"CoreDB",
"getExerciseSentenceRows",
"IROHA_LEARNING_SCOPE",
"ConjugationDB",
"buildAdjPool",
"buildConjugationPool",
"conjugate",
"conjugateAdj",
"questionBlankFurigana",
"ParticleDB",
"Chapter28GrammarQuestions",
"GrammarPatternDB",
"blankFurigana",
"getWordSenseStorageKey",
"ConfuseDB",
"IROHA_IDENTITY",
"cleanText",
"safeStorageSet",
"getSRSKey"
]
},
"records":{
"dependencies":[
"_todayStr",
"backup",
"loadWrongNote",
"state",
"_normStudyText",
"_rbCombinedWords",
"activeChapters",
"buildAdvancedPool",
"buildClozePool",
"buildConfusePool",
"buildExamVocabPool",
"buildGrammarPool",
"buildParticlePool",
"getUnifiedPool",
"getUnlockedForms",
"_containsKatakana",
"_isActiveStudyWord",
"rehydrateWrongNoteItem",
"_studyDayKey",
"srs",
"loadStudyDays",
"loadDailyActivity",
"_smartNewWordMode",
"markStudyDay",
"saveDailyActivity",
"_prettyWeakKey",
"_skillLabel",
"loadWeakEscapes",
"loadWeakStreaks",
"mockState",
"saveWeakStreaks",
"showToast",
"noteDailyRecovered"
],
"actionDependencies":[
"_todayStr",
"loadWrongNote",
"_normStudyText",
"_rbCombinedWords",
"buildAdvancedPool",
"buildClozePool",
"buildConfusePool",
"buildExamVocabPool",
"buildGrammarPool",
"buildParticlePool",
"getUnifiedPool",
"getUnlockedForms",
"_containsKatakana",
"_isActiveStudyWord",
"rehydrateWrongNoteItem",
"_studyDayKey",
"loadStudyDays",
"loadDailyActivity",
"markStudyDay",
"saveDailyActivity",
"_prettyWeakKey",
"_skillLabel",
"loadWeakEscapes",
"loadWeakStreaks",
"saveWeakStreaks",
"showToast",
"noteDailyRecovered"
],
"sourceDependencies":[
"safeStorageGet",
"getSRSKey",
"safeStorageSet",
"IROHA_WRONG_REVIEW_POLICY",
"IROHA_IDENTITY",
"buildAdjPool",
"buildConjugationPool"
]
},
"choices":{
"dependencies":[
"_choiceFeatureCache",
"_meaningDomains",
"_meaningKind",
"_meaningTokens",
"_jaChoiceGramCache",
"_choiceFeatures",
"_jaChoiceGrams",
"_hardKoreanVariants",
"_meaningSimilarityScore",
"shuffle",
"_hardJapaneseVariants",
"_readingSimilarityScore",
"getQuizMeaningText",
"getUnifiedPool",
"pickMeaningDistractors"
],
"actionDependencies":[
"_meaningDomains",
"_meaningKind",
"_meaningTokens",
"_choiceFeatures",
"_jaChoiceGrams",
"_hardKoreanVariants",
"_meaningSimilarityScore",
"shuffle",
"_hardJapaneseVariants",
"_readingSimilarityScore",
"getQuizMeaningText",
"getUnifiedPool",
"pickMeaningDistractors"
],
"sourceDependencies":[
"GrammarPatternDB"
]
},
"session":{
"dependencies":[
"getItemKey",
"srs",
"evaluate",
"pendingQuality",
"state",
"getWeekendKey",
"activeChapters",
"listening",
"mockState",
"syncFuriganaUI",
"_suppressNextPopstate",
"hideMockReport",
"isEvaluating",
"media",
"navDepth",
"renderDailyFinishReport",
"renderZenHome",
"screenStack",
"switchScreen",
"updateDashboard",
"_startingLowStudy",
"_startingToday",
"buildClozePool",
"buildConfusePool",
"buildGrammarPool",
"buildLowStudyQueue",
"buildMixedQueue",
"buildParticlePool",
"buildSRSQueue",
"buildStoryQueue",
"buildWeekendExamQueue",
"cancelMockSession",
"getUnifiedPool",
"getUnlockedForms",
"itemChapter",
"loadQuestion",
"pickTrainingQueue",
"pushNav",
"sessionNewCap",
"showToast",
"shuffle",
"rehydrateWrongNoteItem",
"resolveQuestionMode",
"_optHideTimer",
"_optHideTimer2",
"_presentStudyBody",
"_presentStudyFrame",
"_presentStudyTheme",
"_recallResponseMs",
"_recallShownAt",
"_resetStudyOptions",
"_scheduleStudyLayout",
"isMockExamActive",
"normalizeStudyQuestion",
"noteServed",
"registerNewExposure",
"showCompleteScreen",
"_interleaveQueues",
"getGrowthBalanceChapters",
"getGrowthBalanceSlotCount",
"getNewCap",
"pickGrowthBalancedItems",
"studyBaseKey",
"todayNewCount"
],
"actionDependencies":[
"getItemKey",
"evaluate",
"getWeekendKey",
"syncFuriganaUI",
"hideMockReport",
"renderDailyFinishReport",
"renderZenHome",
"switchScreen",
"updateDashboard",
"buildClozePool",
"buildConfusePool",
"buildGrammarPool",
"buildLowStudyQueue",
"buildMixedQueue",
"buildParticlePool",
"buildSRSQueue",
"buildStoryQueue",
"buildWeekendExamQueue",
"cancelMockSession",
"getUnifiedPool",
"getUnlockedForms",
"itemChapter",
"loadQuestion",
"pickTrainingQueue",
"pushNav",
"showToast",
"shuffle",
"rehydrateWrongNoteItem",
"resolveQuestionMode",
"_presentStudyBody",
"_presentStudyFrame",
"_presentStudyTheme",
"_resetStudyOptions",
"_scheduleStudyLayout",
"isMockExamActive",
"normalizeStudyQuestion",
"noteServed",
"registerNewExposure",
"showCompleteScreen",
"_interleaveQueues",
"getGrowthBalanceChapters",
"getGrowthBalanceSlotCount",
"getNewCap",
"pickGrowthBalancedItems",
"studyBaseKey"
],
"sourceDependencies":[
"safeStorageSet",
"CoreDB",
"buildAdjPool",
"buildConjugationPool",
"getSRSKey",
"IROHA_IDENTITY"
]
},
"library":{
"dependencies":[
"libCache",
"libChapter",
"pushNav",
"renderLibrary",
"activeChapters",
"togglePracChapter",
"updatePracScopeLabel",
"renderPracChips",
"saveActiveChapters",
"showToast",
"updateDashboard",
"selectLibChapter",
"renderLibChips",
"closeLibChapterDrawer",
"libType",
"_stripGrammarEmoji",
"_formatGrammarContent",
"_grammarRulePreview",
"_librarySearchFrame",
"_renderLibraryVocabRows",
"libVocabQuery",
"libVocabMemoryFilter",
"getMemoryState",
"filterLibraryVocabItems",
"getItemKey",
"_isActiveStudyWord",
"_renderGrammarRuleCard",
"furiOn",
"libCacheType",
"libHasCh",
"queueLibraryVocabSearch",
"setLibraryVocabFilter",
"shuffle",
"switchScreen"
],
"actionDependencies":[
"pushNav",
"renderLibrary",
"togglePracChapter",
"updatePracScopeLabel",
"renderPracChips",
"saveActiveChapters",
"showToast",
"updateDashboard",
"selectLibChapter",
"renderLibChips",
"closeLibChapterDrawer",
"_stripGrammarEmoji",
"_formatGrammarContent",
"_grammarRulePreview",
"_renderLibraryVocabRows",
"getMemoryState",
"filterLibraryVocabItems",
"getItemKey",
"_isActiveStudyWord",
"_renderGrammarRuleCard",
"libHasCh",
"queueLibraryVocabSearch",
"setLibraryVocabFilter",
"shuffle",
"switchScreen"
],
"sourceDependencies":[
"CoreDB",
"_toHira",
"escapeHTML",
"furigana",
"getExerciseSentenceRows"
]
}
}
};
const domainClasses={session:SessionService,questions:QuestionsService,choices:ChoicesService,evaluation:EvaluationService,presentation:PresentationService,progress:ProgressService,records:RecordsService,navigation:NavigationService,library:LibraryService,audio:AudioService};
const domainSources={
CONTENT_KEY_ALIASES:{read:()=>CONTENT_KEY_ALIASES,type:()=>typeof CONTENT_KEY_ALIASES},
Chapter28GrammarQuestions:{read:()=>Chapter28GrammarQuestions,type:()=>typeof Chapter28GrammarQuestions},
ConfuseDB:{read:()=>ConfuseDB,type:()=>typeof ConfuseDB},
ConjugationDB:{read:()=>ConjugationDB,type:()=>typeof ConjugationDB},
CoreDB:{read:()=>CoreDB,type:()=>typeof CoreDB},
GrammarPatternDB:{read:()=>GrammarPatternDB,type:()=>typeof GrammarPatternDB},
IROHA_DOM:{read:()=>IROHA_DOM,type:()=>typeof IROHA_DOM},
IROHA_IDENTITY:{read:()=>IROHA_IDENTITY,type:()=>typeof IROHA_IDENTITY},
IROHA_LEARNING_SCOPE:{read:()=>IROHA_LEARNING_SCOPE,type:()=>typeof IROHA_LEARNING_SCOPE},
IROHA_STUDY_LIFECYCLE:{read:()=>IROHA_STUDY_LIFECYCLE,type:()=>typeof IROHA_STUDY_LIFECYCLE},
IROHA_WRONG_REVIEW_POLICY:{read:()=>IROHA_WRONG_REVIEW_POLICY,type:()=>typeof IROHA_WRONG_REVIEW_POLICY},
ParticleDB:{read:()=>ParticleDB,type:()=>typeof ParticleDB},
_toHira:{read:()=>_toHira,type:()=>typeof _toHira},
blankFurigana:{read:()=>blankFurigana,type:()=>typeof blankFurigana},
buildAdjPool:{read:()=>buildAdjPool,type:()=>typeof buildAdjPool},
buildConjugationPool:{read:()=>buildConjugationPool,type:()=>typeof buildConjugationPool},
cleanText:{read:()=>cleanText,type:()=>typeof cleanText},
conjugate:{read:()=>conjugate,type:()=>typeof conjugate},
conjugateAdj:{read:()=>conjugateAdj,type:()=>typeof conjugateAdj},
escapeHTML:{read:()=>escapeHTML,type:()=>typeof escapeHTML},
furigana:{read:()=>furigana,type:()=>typeof furigana},
getExerciseSentenceRows:{read:()=>getExerciseSentenceRows,type:()=>typeof getExerciseSentenceRows},
getSRSKey:{read:()=>getSRSKey,type:()=>typeof getSRSKey},
getWordSenseStorageKey:{read:()=>getWordSenseStorageKey,type:()=>typeof getWordSenseStorageKey},
questionBlankFurigana:{read:()=>questionBlankFurigana,type:()=>typeof questionBlankFurigana},
safeStorageGet:{read:()=>safeStorageGet,type:()=>typeof safeStorageGet},
safeStorageSet:{read:()=>safeStorageSet,type:()=>typeof safeStorageSet},
sanitizeQuestionHTML:{read:()=>sanitizeQuestionHTML,type:()=>typeof sanitizeQuestionHTML}
};
function createSourcePorts(owner,override){
const names=domainCatalog.domains[owner].sourceDependencies;
const data=Object.create(null),types=Object.create(null);
for(const name of names){
Object.defineProperty(data,name,{enumerable:true,get:()=>override?override[name]:domainSources[name].read()});
Object.defineProperty(types,name,{enumerable:true,get:()=>override?typeof override[name]:domainSources[name].type()});
}
Object.defineProperty(data,'types',{value:Object.freeze(types)});
return Object.freeze(data);
}
const platform={};
for(const[name,read]of Object.entries({
document:()=>document,window:()=>window,Date:()=>Date,history:()=>history,
performance:()=>typeof performance==='undefined'?undefined:performance,
getComputedStyle:()=>getComputedStyle,
setTimeout:()=>setTimeout,clearTimeout:()=>clearTimeout,
setInterval:()=>setInterval,clearInterval:()=>clearInterval,
requestAnimationFrame:()=>requestAnimationFrame,cancelAnimationFrame:()=>cancelAnimationFrame
}))Object.defineProperty(platform,name,{enumerable:true,get:()=>{
const value=read();
return['setTimeout','clearTimeout','setInterval','clearInterval','requestAnimationFrame','cancelAnimationFrame','getComputedStyle'].includes(name)&&typeof value==='function'?value.bind(window):value;
}});
Object.freeze(platform);
function freezeCatalog(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freezeCatalog(child);Object.freeze(value);}return value;}
freezeCatalog(domainCatalog);
const ownsField=key=>typeof key==='string'&&Object.hasOwn(domainCatalog.fieldOwners,key);
const ownerFor=key=>ownsField(key)?domainCatalog.fieldOwners[key]:undefined;
const applications=new WeakMap();
const publicAliases={
session:{load:'loadQuestion',begin:'start',next:'nextQuestion',cancel:'cancelMockSession'},
evaluation:{grade:'evaluate'},presentation:{reveal:'revealAnswer'}
};
function create(target,initialize=()=>{},dependencies={}){
const applicationPlatform=dependencies.platform||platform;
if(applications.has(target))throw new Error('Application already composed');
let application;
const slots=new Map();
for(const name of Object.keys(domainClasses))slots.set(name,new Map());
function synchronize(key){
const owner=ownerFor(key);if(!owner)return;
const descriptor=Reflect.getOwnPropertyDescriptor(target,key);
if(descriptor)slots.get(owner).set(key,descriptor);else slots.get(owner).delete(key);
}
function readState(key){
const descriptor=slots.get(domainCatalog.fieldOwners[key]).get(key);
if(!descriptor)return Reflect.get(target,key,application);
return Object.hasOwn(descriptor,'value')?descriptor.value:descriptor.get?.call(application);
}
application=new Proxy(target,{
get(object,key,receiver){return ownsField(key)?readState(key):Reflect.get(object,key,receiver);},
set(object,key,value,receiver){const accepted=Reflect.set(object,key,value,receiver);if(accepted)synchronize(key);return accepted;},
defineProperty(object,key,descriptor){const accepted=Reflect.defineProperty(object,key,descriptor);if(accepted)synchronize(key);return accepted;},
deleteProperty(object,key){const accepted=Reflect.deleteProperty(object,key);if(accepted)synchronize(key);return accepted;}
});
const bindingCache=new WeakMap();
const bind=value=>{
if(typeof value!=='function')return value;
if(!bindingCache.has(value))bindingCache.set(value,value.bind(application));
return bindingCache.get(value);
};
const instances={},publicServices={};
for(const[owner,Service]of Object.entries(domainClasses)){
const methods=domainCatalog.methodOrder.filter(name=>domainCatalog.owners[name]===owner);
const fields=domainCatalog.domains[owner].dependencies;
const actionNames=domainCatalog.domains[owner].actionDependencies;
const context=Object.create(null),actions=Object.create(null);
for(const key of fields)Object.defineProperty(context,key,{
enumerable:true,get:()=>Reflect.get(application,key,application),
set:value=>{if(!Reflect.set(application,key,value,application))throw new TypeError('Cannot write application state: '+key);}
});
for(const key of actionNames)Object.defineProperty(actions,key,{enumerable:true,get:()=>bind(Reflect.get(application,key,application))});
instances[owner]=new Service(Object.freeze(context),Object.freeze(actions),application,applicationPlatform,createSourcePorts(owner,dependencies.data));
const model=Object.freeze({
keys:()=>Object.keys(domainCatalog.fieldOwners).filter(key=>domainCatalog.fieldOwners[key]===owner),
has:key=>ownerFor(key)===owner&&slots.get(owner).has(key),
get(key){if(ownerFor(key)!==owner)throw new Error('State belongs to another service: '+key);return readState(key);},
set(key,value){if(ownerFor(key)!==owner)throw new Error('State belongs to another service: '+key);if(!Reflect.set(application,key,value,application))throw new TypeError('Cannot write '+key);return value;},
snapshot:()=>Object.fromEntries([...slots.get(owner).keys()].map(key=>[key,readState(key)]))
});
const api={model};
for(const name of methods)Object.defineProperty(api,name,{enumerable:true,value:{[name](...args){return Reflect.apply(application[name],application,args);}}[name]});
for(const[alias,name]of Object.entries(publicAliases[owner]||{}))if(!Object.hasOwn(api,alias))Object.defineProperty(api,alias,{enumerable:true,value:(...args)=>Reflect.apply(application[name],application,args)});
publicServices[owner]=Object.freeze(api);
}
const record={instances,services:Object.freeze(publicServices)};
applications.set(target,record);applications.set(application,record);
Object.defineProperty(target,'services',{value:record.services,enumerable:false,writable:false,configurable:false});
initialize.call(application);
return application;
}
function install(Controller){
for(const name of domainCatalog.methodOrder){
const owner=domainCatalog.owners[name],canonical=domainClasses[owner].prototype[name];
const entry={[name](...args){
const record=applications.get(this);
if(!record)throw new TypeError('Controller is not composed');
return Reflect.apply(record.instances[owner][name],record.instances[owner],args);
}}[name];
const compatibility=domainCatalog.compatibilityDescriptors?.[name];
Object.defineProperty(entry,'length',{value:canonical.length,configurable:true});
if(compatibility)Object.defineProperty(entry,'name',{value:compatibility.name,configurable:true});
Object.defineProperty(Controller.prototype,name,{value:entry,enumerable:compatibility?.enumerable??false,writable:true,configurable:true});
}
}
function createService(owner,ports){
const Service=Object.hasOwn(domainClasses,owner)?domainClasses[owner]:null;if(!Service)throw new TypeError('Unknown domain: '+owner);
return new Service(ports.context,ports.actions,ports.application,ports.platform||platform,createSourcePorts(owner,ports.data));
}
return Object.freeze({create,install,createService,catalog:domainCatalog,version:2,
completeSession:(app,base,args)=>applications.get(app).instances.presentation.completeSession(base,args)
});
})();
class AppController{
constructor(){
return IROHA_APPLICATION.create(this,function initializeApplication(){this.srs=new SRSEngine,this.media=new MediaEngine,this.backup=new BackupManager(this),this.listening=new ListeningManager(this);try{
this.skillData=JSON.parse(safeStorageGet("jp_skill_v1","{}"))||{};
}
catch(e){
this.skillData={};
}this.archiveAmbiguousLegacySkillKeys(),this.migrateSkillContentAliases();try{
const e=JSON.parse(safeStorageGet("jp_recent_served_v2","[]"));
this.recentServed=Array.isArray(e)?e:[];
}
catch(e){
this.recentServed=[];
}this._chapterIndex=null,this.furiOn="off"!==safeStorageGet("jp_furi"),this.todayNewCount=0,this.loadTodayNewCount(),this.dailyMinutes=parseInt(safeStorageGet("jp_daily_minutes","10"),10)||10,this.sessionNewCap=null,this.activeChapters=new Set(CoreDB.chapters);try{
const e=JSON.parse(window.IROHA_STORAGE.getItem("jp_active_ch")||"null");
if(Array.isArray(e)){
const t=e.filter(e=>CoreDB.chapters.includes(e)),n=24===t.length&&Array.from({length:24},(e,t)=>t+1).every(e=>t.includes(e));
n&&CoreDB.chapters.includes(25)&&t.push(25),t.length>0&&(this.activeChapters=new Set(t),n&&safeStorageSet("jp_active_ch",JSON.stringify([...this.activeChapters])));
}
}
catch{}document.body.classList.add("theme-zen"),this.state={mode:"",queue:[],idx:0,puzzleAns:[],progressPct:0},this.isEvaluating=!1,this.navDepth=0,this.screenStack=[],this.initBackButton(),this.updateDashboard(),this.switchScreen("zen"),this.syncFuriganaUI(),this.renderZenHome();
});
}
applyDbSnapshot(snapshot){
 const parse=(key,fallback)=>snapshot[key]===undefined?fallback:JSON.parse(snapshot[key]);
 const active=parse("jp_active_ch",null);
 const chapters=Array.isArray(active)?active.filter(ch=>CoreDB.chapters.includes(ch)):[];
 const next={
  srs:parse(this.srs.storageKey,{}),
  skillData:parse("jp_skill_v1",{}),
  recentServed:parse("jp_recent_served_v2",[]),
  furiOn:snapshot.jp_furi!=="off",
  dailyMinutes:Number.parseInt(snapshot.jp_daily_minutes,10)||10,
  activeChapters:new Set(chapters.length?chapters:CoreDB.chapters),
 };
 const currentUnit=safeStorageGet("jp_exam_active_unit_v1","people");
 const unit=snapshot.jp_exam_active_unit_v1||"people";
 try{
  window.IROHA_SESSION_STORAGE.applyRemoteSnapshot(snapshot,()=>{
   if(!this.exam.restoreReviewUnitFromStorage(unit))this.exam.restoreReviewUnitFromStorage("people");
   this.srs.data=next.srs;
   this.skillData=next.skillData;
   this.recentServed=next.recentServed;
   this.furiOn=next.furiOn;
   this.dailyMinutes=next.dailyMinutes;
   this.activeChapters=next.activeChapters;
  });
 }catch(error){
  this.exam.restoreReviewUnitFromStorage(currentUnit);
  throw error;
 }
}
refreshDbLearningView(screen){
 window.IROHA_DETAILS?.clear();
 this.loadTodayNewCount();
 this.syncFuriganaUI();
 this.renderZenHome();
 if(screen==="screen-exam"&&this.exam.view==="hub")this.exam.renderHub();
 if(screen==="screen-settings")this.renderPracChips();
}

}
IROHA_APPLICATION.install(AppController);
document.addEventListener("keydown",e=>{if("Escape"!==e.key)
return;const t=document.getElementById("irohaMenuDrawer");if(t&&t.classList.contains("open"))
return e.preventDefault(),void window.app.closeNavDrawer(!0);const n=document.getElementById("libChapterDrawerOverlay");n&&n.classList.contains("open")&&(e.preventDefault(),window.app.closeLibChapterDrawer());}),window.IROHA_BUILD_INFO=Object.freeze({product:"일본어 학습",architecture:"modular-source-ordered-runtime",dataSchema:8,backupFormat:11,scoreModel:8,retryPolicy:"wrong-note-only",...IROHA_RELEASE}),(()=>{const e=AppController.prototype,t=e=>String(e||"").replace(/\s+/g,""),n=(e,t,n)=>{t=String(t||""),n=String(n||""),t&&n&&(e.has(t)||e.set(t,new Set),e.get(t).add(n));},s=(e,t,n="")=>{if(t=String(t||""),n&&t.startsWith(n))
return[t];const s=e.get(t);return s&&s.size?[...s]:[t];},r=(e,t)=>{const n=e.get(String(t||""));return n&&1===n.size?[...n][0]:"";},a=(e,t)=>{try{
const n=JSON.parse(safeStorageGet(e,"")||"");
return null==n?t:n;
}
catch{
return t;
}},i=(e,t)=>safeStorageSet(e,JSON.stringify(t));(e["_buildStableIdentityMigrationMaps"]=function(){if(this._stableIdentityMigrationMaps)
return this._stableIdentityMigrationMaps;const e={srs:new Map,base:new Map,skill:new Map,items:0},s=e=>{const t=getWordSenseStorageKey(e);if(t)
return t;const n=e&&(e.full||e.q||e.j||e.k)||"";return this._normStudyText(n)+(e&&e.formId?":"+e.formId:"");},r=(r,a,i)=>{if(!r)
return;const o=Object.assign({},r,{_qmode:a||r._qmode||r.type||"srs"}),c=getLegacySRSKey(o,a),l=getSRSKey(o,a);n(e.srs,c,l);const d=s(o),u=this.studyBaseKey(o);n(e.base,d,u);const h=new Set([c,l,o.full,o.q,o.j,o.k].map(t).filter(Boolean));(i||[]).forEach(t=>{const s=IROHA_IDENTITY.skillId(o,t);h.forEach(r=>n(e.skill,`${t}¦${r}`,s));}),e.items++;};IROHA_IDENTITY.allCoreItems().forEach(e=>{"word"===e.type?r(e,"srs",["meaning","quick","listen"]):r(e,"srs",["recall","listen"]);});try{
const e=(ConjugationDB.forms||[]).map(e=>e.id),t=(ConjugationDB.adjForms||[]).map(e=>e.id);
[...buildConjugationPool(e),...buildAdjPool(t)].forEach(e=>r(e,"conj",["conj"]));
}
catch(e){}return[["buildGrammarPool","grammar",["grammar"]],["buildParticlePool","particle",["particle"]],["buildClozePool","cloze",["grammar"]],["buildConfusePool","confuse",["grammar"]],["buildAdvancedPool","advanced",["reading"]],["buildMiniReadingPool","advanced",["reading"]],["buildExamVocabPool","examvocab",["meaning"]]].forEach(([e,t,n])=>{try{
"function"==typeof this[e]&&(this[e](CoreDB.chapters)||[]).forEach(e=>r(e,t,n));
}
catch(e){}}),this._stableIdentityMigrationMaps=e,e;}),(e["migrateStableIdentityData"]=function(){const e=a("jp_identity_migration_v1",{});if(e&&Number(e.version)===Number(1)&&e.migratedAt)
return e;const n=Object.keys(this.skillData||{}).some(e=>!String(e).startsWith("sk:")),o=Object.keys(a("jp_weak_streak_v1",{})||{}).some(e=>{const t=String(e).indexOf("¦");return t>=0&&!String(e).slice(t+1).startsWith("sk:");}),c=(a("jp_recent_served_v2",[])||[]).some(e=>e&&e.key&&!String(e.key).startsWith("bid:")),l=((a("jp_daily40_known_today_v1",null)||{}).keys||[]).some(e=>!String(e).startsWith("bid:")),d=[...((a("jp_vocab_round_state_v3",null)||{}).allKeys||[]),...((a("jp_vocab_round_state_v3",null)||{}).newKeys||[])].some(e=>!String(e).startsWith("sid:"));if(!(n||o||c||l||d)){
const t=new Date().toISOString(),n=Object.assign({},e,{version:1,migratedAt:e.migratedAt||t,updatedAt:t,fastPath:!0});
return i("jp_identity_migration_v1",n),n;
}const u=this._buildStableIdentityMigrationMaps();let h=0,m=0;const p={};if(this.skillData&&"object"==typeof this.skillData&&!Array.isArray(this.skillData)||(this.skillData={}),Object.entries(Object.assign({},this.skillData)).forEach(([e,n])=>{if(e.startsWith("sk:")||!n||"object"!=typeof n)
return;const s={};Object.entries(n).forEach(([n,r])=>{const a=`${n}¦${t(e)}`,i=u.skill.has(a)?[...u.skill.get(a)]:[];i.length?(i.forEach(e=>{const t=this.skillData[e]||{};var s,a;t[n]=(s=t[n],a=r,{seen:Math.max(Number(s&&s.seen)||0,Number(a&&a.seen)||0),correct:Math.max(Number(s&&s.correct)||0,Number(a&&a.correct)||0),wrong:Math.max(Number(s&&s.wrong)||0,Number(a&&a.wrong)||0),last:Math.max(Number(s&&s.last)||0,Number(a&&a.last)||0)}),this.skillData[e]=t;}),h++,i.length>1&&m++):s[n]=r;}),Object.keys(s).length?(this.skillData[e]=s,p[e]=s):delete this.skillData[e];}),safeStorageSet("jp_skill_v1",JSON.stringify(this.skillData)),Object.keys(p).length){
const e=a("jp_skill_legacy_unresolved_v2",{}),t=Object.assign({},e&&e.rows||{},p);
i("jp_skill_legacy_unresolved_v2",{version:2,archivedAt:new Date().toISOString(),rows:t});
}let g=0,y=0,f=0,b=0,w=0;const v=a("jp_weak_streak_v1",{}),_={};Object.entries(v&&"object"==typeof v&&!Array.isArray(v)?v:{}).forEach(([e,n])=>{const s=e.indexOf("¦"),a=s>=0?e.slice(0,s):"",i=s>=0?e.slice(s+1):"",o=i.startsWith("sk:")?i:r(u.skill,`${a}¦${t(i)}`),c=o?`${a}¦${o}` :e;c!==e&&g++;const l=_[c];if(l){
const e=(Number(n&&n.last)||0)>=(Number(l&&l.last)||0)?n:l;
_[c]=Object.assign({},l,n,e,{best:Math.max(Number(l.best)||0,Number(n&&n.best)||0),escaped:!!(l.escaped||n&&n.escaped)});
}
else
_[c]=n;}),i("jp_weak_streak_v1",_);const S=a("jp_weak_escape_v1",[]);if(Array.isArray(S)){
const e=S.map(e=>{if(!e||!e.skill||!e.key||String(e.key).startsWith("sk:"))
return e;const n=r(u.skill,`${e.skill}¦${t(e.key)}`);return n?(y++,Object.assign({},e,{key:n,label:IROHA_IDENTITY.labelFor(n)||e.label})):e;});
i("jp_weak_escape_v1",e.slice(-100));
}const x=a("jp_recent_served_v2",[]);if(Array.isArray(x)){
const e=[];
x.forEach(t=>{if(!t||!t.key)
return void e.push(t);const n=s(u.base,t.key,"bid:");n.some(e=>e!==t.key)&&f++,n.forEach(n=>e.push(Object.assign({},t,{key:n})));}),this.recentServed=e.slice(-420),i("jp_recent_served_v2",this.recentServed);
}const k=a("jp_daily40_known_today_v1",null);if(k&&Array.isArray(k.keys)){
const e=[];
k.keys.forEach(t=>{const n=s(u.base,t,"bid:");n.some(e=>e!==t)&&b++,e.push(...n);}),k.keys=[...new Set(e)].slice(-400),i("jp_daily40_known_today_v1",k);
}const A=a("jp_vocab_round_state_v3",null);A&&"object"==typeof A&&(["allKeys","newKeys"].forEach(e=>{if(!Array.isArray(A[e]))
return;const t=[];A[e].forEach(e=>{const n=s(u.srs,e,"sid:");n.some(t=>t!==e)&&w++,t.push(...n);}),A[e]=[...new Set(t)].slice(0,"allKeys"===e?60:30);}),i("jp_vocab_round_state_v3",A));const I=a("jp_identity_migration_v1",{}),E=new Date().toISOString(),C=Object.assign({},I,{version:1,migratedAt:I&&I.migratedAt||E,updatedAt:E,skillMigrated:(Number(I&&I.skillMigrated)||0)+h,skillAmbiguous:m,skillUnresolved:Object.keys(p).length,weakMigrated:(Number(I&&I.weakMigrated)||0)+g,escapeMigrated:(Number(I&&I.escapeMigrated)||0)+y,recentMigrated:(Number(I&&I.recentMigrated)||0)+f,dailyMigrated:(Number(I&&I.dailyMigrated)||0)+b,vocabMigrated:(Number(I&&I.vocabMigrated)||0)+w});return i("jp_identity_migration_v1",C),C;});IROHA_COMMANDS.extend(e,"recordSkill","module-05:recordSkill:1",previous=>function(e,n,s){
let a=String(e||"").startsWith("sk:")?String(e):"",i=null,c="";if(!a&&"quick"===n&&this.quickState&&this.quickState.queue&&(i=this.quickState.queue[this.quickState.idx]),!a&&"listen"===n&&this.listening&&this.listening.state&&(i=this.listening.state.queue&&this.listening.state.queue[this.listening.state.idx],c="listen"),!a&&!i&&this.state&&Array.isArray(this.state.queue)&&(i=this.state.queue[this.state.idx],c=this.state.mode||i&&i._qmode||""),!a&&i&&(a=IROHA_IDENTITY.skillId(Object.assign({},i,{_qmode:c||i._qmode||i.type}),n)),!a){
const s=this._buildStableIdentityMigrationMaps();
a=r(s.skill,`${n}¦${t(e)}`);
}return(Reflect.apply(previous,this,[a||e,n,s]));},{name:"",length:3});const c=e._prettyWeakKey;(IROHA_COMMANDS.register(e,"_prettyWeakKey","feature:073-iroha_identity.js:3",function(e){
return IROHA_IDENTITY.labelFor(e)||(c?(c.call(this,e)):String(e||""));},undefined,{name:"",length:1})),window.app&&"function"==typeof window.app.migrateStableIdentityData&&window.app.migrateStableIdentityData();})(),(()=>{if(window.__irohaCommercialQuestionEngineV1Installed)
return;window.__irohaCommercialQuestionEngineV1Installed=!0,window.IROHA_QUESTION_ENGINE_VERSION="2.7.7";const e=AppController.prototype,t=36e5,n=24*t,s=e=>String(null==e?"":e).normalize("NFKC").replace(/<[^>]*>/g,"").trim(),r=e=>s(e).replace(/[\s。、！？!?「」『』（）()［］\[\]【】…：:・･，,]/g,""),a=e=>r(e).replace(/(?:よね|ねよ|よ|ね)$/,""),i=e=>s(e).replace(/[\s.,!?！？。~〜～「」『』（）()]/g,"").replace(/^(?:네|예)(?=그렇|맞)/,"네"),o=e=>/[ぁ-んァ-ヶ一-龯々]/.test(String(e||"")),c=(e,t)=>{for(const n of e||[])
if((t||new Set).has(n))
return!0;return!1;};(e["_questionMeaningIndexes"]=function(){if(this._commercialQuestionMeaningIndexes)
return this._commercialQuestionMeaningIndexes;const e=new Map,t=new Map,n=(e,t,n)=>{t=r(t),n=i(n),t&&n&&(e.has(t)||e.set(t,new Set),e.get(t).add(n));};return getExerciseSentenceRows(CoreDB.chapters).forEach(t=>n(e,t.ex_j,t.ex_m)),(CoreDB.dialogue||[]).forEach(t=>(t.lines||[]).forEach(t=>n(e,t.j,t.m))),(CoreDB.master||[]).filter(e=>e&&"word"===e.type).forEach(e=>n(t,e.k,e.m)),this._commercialQuestionMeaningIndexes={japanese:e,lexeme:t},this._commercialQuestionMeaningIndexes;}),(e["_questionChoicesEquivalent"]=function(e,t,n=null){const s=r(e),l=r(t);if(!s||!l)
return!1;if(s===l)
return!0;const d=String(n&&n._qmode||n&&n.type||"");if((["grammar","advanced"].includes(d)||!n&&/(?:です|ます|ません|ました|でしょう|だ|たい|ない|いい)(?:よね|ねよ|よ|ね)$/.test(s+l))&&a(e)===a(t))
return!0;const u=e=>/^(?:はい|ええ|うん)?そうです$/.test(a(e))||/^(?:はい|ええ|うん)$/.test(a(e));if(o(e)&&o(t)){
if(u(e)&&u(t))
return!0;
const r=this._questionMeaningIndexes(),a=r.japanese.get(s),i=r.japanese.get(l);
if(a&&i&&c(a,i))
return!0;
if(n&&"cloze"===n.type){
const e=r.lexeme.get(s),t=r.lexeme.get(l);
if(e&&t&&c(e,t))
return!0;
}
}
else{
const n=i(e),s=i(t);
if(n&&n===s)
return!0;
const r=e=>/^(?:네|예)?(?:그렇습니다|맞습니다|그래요|맞아요)$/.test(i(e));
if(r(e)&&r(t))
return!0;
}return!1;});IROHA_COMMANDS.extend(e,"pickMeaningDistractors","module-05:pickMeaningDistractors:2",previous=>function(e,t,n=3,s={}){
const r=Math.max(0,Number(n)||0),a=Math.max(5*r,r+8),i=(t||[]).filter(t=>{const n=t&&"object"==typeof t?t.m??t.a??t.value:t;return n&&!this._questionChoicesEquivalent(e,n,null);}),o=(previous.call(this,e,i,a,s))||[],c=[];for(const t of o)
if(!this._questionChoicesEquivalent(e,t,null)&&!c.some(e=>this._questionChoicesEquivalent(e,t,null))&&(c.push(t),c.length>=r))
break;return c;},{name:"",length:2});IROHA_COMMANDS.extend(e,"pickJapaneseDistractors","module-05:pickJapaneseDistractors:3",previous=>function(e,t,n=3,s={}){
const a=Math.max(0,Number(n)||0),o=s&&s.source||null,l=i(o&&o.m),u=this._questionMeaningIndexes(),h=(t||[]).filter(t=>{const n=t&&"object"==typeof t?t:{j:t},s=n.j??n.q??n.value;if(!s||this._questionChoicesEquivalent(e,s,{type:"advanced",advType:"reverse"}))
return!1;const a=i(n.m);if(l&&a&&l===a)
return!1;const o=u.japanese.get(r(e)),d=u.japanese.get(r(s));return!(o&&d&&c(o,d));}),m=(Reflect.apply(previous,this,[e,h,Math.max(5*a,a+8),s]))||[],p=[];for(const t of m){
if(this._questionChoicesEquivalent(e,t,{type:"advanced",advType:"reverse"})||p.some(e=>this._questionChoicesEquivalent(e,t,{type:"advanced",advType:"reverse"})))
continue;
const n=u.japanese.get(r(t)),s=u.japanese.get(r(e));
if(!(n&&s&&c(n,s))&&(p.push(t),p.length>=a))
break;
}return p;},{name:"",length:2});const u=e._makeClozeDistractors;(IROHA_COMMANDS.register(e,"_makeClozeDistractors","feature:074-iroha_question_engine_version.js:7",function(e,t,n,s=3){
const a=this._questionMeaningIndexes(),i=a.lexeme.get(r(t&&t.k)),o=(e||[]).filter(e=>{if(!e||e===t)
return!0;const n=a.lexeme.get(r(e.k));return!(i&&n&&c(i,n));});return(u.call(this,o,t,n,s));},undefined,{name:"",length:3}));(e["_commercialSafeQuestion"]=function(e){if(!e||"object"!=typeof e)
return null;if("string"!=typeof e.a||!e.a.trim()||/undefined|\[object Object\]|\bNaN\b/.test(e.a))
return null;const t=Object.assign({},e),n=String(t._qmode||t.type||""),s="confuse"===n||"confuse"===t.type?2:4,r=(Array.isArray(t.opts)?t.opts:Array.isArray(t.options)?t.options:[]).slice();if("grammar"===n||"grammar"===t.type){
const n=Math.max(0,Number(t.targetIndex)||0),s=n+String(t.targetText||t.a||"").length;
try{
const e=this._curatedGrammarDistractors(t.a,t.full,n,s);
Array.isArray(e)&&r.push(...e);
}
catch(e){}
try{
r.push(...(this.pickGrammarDistractors(t.a,16)||[]));
}
catch(e){}
}
else if("particle"===n||"particle"===t.type)
try{
r.push(...(this._particleOptions(t.a,t.q,t.full)||[]));
}
catch(e){}const a=[t.a];for(const e of r)
if(e&&!this._questionChoicesEquivalent(t.a,e,t)&&!a.some(n=>this._questionChoicesEquivalent(n,e,t))&&(a.push(e),a.length>=s))
break;return a.length!==s?null:(t.opts=a,delete t.options,t.questionId=IROHA_IDENTITY.questionId(t,n),t.choicePolicyVersion=1,t);}),["buildGrammarPool","buildParticlePool","buildClozePool","buildConfusePool","buildAdvancedPool","buildExamVocabPool","buildMiniReadingPool"].forEach(t=>{const n=e[t];"function"==typeof n&&(IROHA_COMMANDS.extend(e,t,"module-05:dynamic:4",previous=>function(){
const e=(previous.apply(this,arguments))||[],t=[],s=new Set;for(const n of e){
const e=this._commercialSafeQuestion(n);
if(!e)
continue;
const r=String(e.questionId||"");
r&&!s.has(r)&&(s.add(r),t.push(e));
}return t;},{name:"",length:0}));});const m=e.pickTrainingQueue;(IROHA_COMMANDS.register(e,"pickTrainingQueue","feature:074-iroha_question_engine_version.js:12",function(e,s,r="practice",a={}){
const i=Math.max(0,Number(s)||0),o=String(a&&a.purpose||"practice");if(!i||!Array.isArray(e)||!e.length)
return[];const c=String(r||"");if(!(/grammar|cloze|particle|confuse|conj|story|mixed|listen|examvocab|advanced|context/.test(c)||e.filter(e=>e&&["grammar","cloze","particle","confuse","conj","advanced","examvocab"].includes(String(e._qmode||e.type))).length>=Math.ceil(0.6*e.length))||/srs|today|quick|lowstudy|lowcheck/.test(c)||!["practice","listen","exam"].includes(o))
return(m.call(this,e,i,r,a));const l=new Map;for(const t of e){
if(!t)
continue;
const e=String(t._qmode||t.type||c),n=this.studyBaseKey(t)||IROHA_IDENTITY.questionId(t,e);
n&&!l.has(n)&&l.set(n,t);
}const d="exam"===o?7*n:"listen"===o?36*t:48*t,u=[],h=[];for(const t of l.values()){
let n=0;
try{
n=this._reviewLastServedAt?this._reviewLastServedAt(t):0;
}
catch(e){}
(n&&Date.now()-n<d?h:u).push(t);
}h.sort((e,t)=>{let n=0,s=0;try{
n=this._reviewLastServedAt(e)||0,s=this._reviewLastServedAt(t)||0;
}
catch(e){}return n-s;});const p=new Map,g=Date.now()-7*n;(Array.isArray(this.recentServed)?this.recentServed:[]).forEach(e=>{e&&Number(e.at)>=g&&Number(e.ch)&&p.set(Number(e.ch),(p.get(Number(e.ch))||0)+1);});const y=new Set([...u,...h].map(e=>Number(this.itemChapter(e))||0).filter(Boolean)).size,f=y>1?Math.max(2,Math.ceil(i/ Math.min(y,Math.max(4,Math.min(10,i))))+1):i,b=[],w=new Set,v=new Map;let _=0;const S=e=>{if(!e.length||b.length>=i)
return;const t=i-b.length,n=Math.min(e.length,Math.max(60,7*t)),s=m.call(this,e,n,r,a)||[];if(s.length<Math.min(t,e.length)){
const t=new Set(s.map(e=>this.studyBaseKey(e)||IROHA_IDENTITY.questionId(e,String(e._qmode||e.type||c))));
for(const r of e){
const e=this.studyBaseKey(r)||IROHA_IDENTITY.questionId(r,String(r._qmode||r.type||c));
if(e&&!t.has(e)&&(t.add(e),s.push(r),s.length>=n))
break;
}
}const o=s.map((e,t)=>({item:e,index:t}));for(;o.length&&b.length<i;){
let e=-1,t=-1/ 0;
if(o.forEach((n,s)=>{const r=n.item,a=String(r._qmode||r.type||c),i=this.studyBaseKey(r)||IROHA_IDENTITY.questionId(r,a);if(!i||w.has(i))
return;const l=Number(this.itemChapter(r))||0,d=v.get(l)||0;if(l&&d>=f&&o.some(e=>(Number(this.itemChapter(e.item))||0)!==l))
return;const u=0.18*-n.index-22*d-0.55*(p.get(l)||0)-(l&&l===_?16:0);u>t&&(t=u,e=s);}),e<0&&(e=o.findIndex(e=>{const t=e.item,n=String(t._qmode||t.type||c),s=this.studyBaseKey(t)||IROHA_IDENTITY.questionId(t,n);return!!s&&!w.has(s);})),e<0)
break;
const n=o.splice(e,1)[0].item,s=String(n._qmode||n.type||c),r=this.studyBaseKey(n)||IROHA_IDENTITY.questionId(n,s),a=Number(this.itemChapter(n))||0;
r&&!w.has(r)&&(w.add(r),b.push(n),a&&v.set(a,(v.get(a)||0)+1),_=a||_);
}};S(u),S(h);const x=new Set(h.map(e=>this.studyBaseKey(e)||IROHA_IDENTITY.questionId(e,String(e._qmode||e.type||c))));return this._lastQuestionSelectionAudit={mode:c,purpose:o,requested:i,freshCandidates:u.length,recentCandidates:h.length,selected:b.length,selectedRecent:b.filter(e=>x.has(this.studyBaseKey(e)||IROHA_IDENTITY.questionId(e,String(e._qmode||e.type||c)))).length},b.slice(0,i);},undefined,{name:"",length:2}));const p=e.buildSmartContextQueue;(IROHA_COMMANDS.register(e,"buildSmartContextQueue","feature:074-iroha_question_engine_version.js:14",function(e){
const n=Math.max(1,Number(e)||30),s=(p.apply(this,arguments))||[],r=[],a=new Set,i=e=>{try{
return this.studyBaseKey(e)||IROHA_IDENTITY.questionId(e,e&&e._qmode||e&&e.type||"srs");
}
catch{
return"";
}},o=e=>{const t=e&&i(e);return!(!t||a.has(t)||(a.add(t),r.push(e),0));};if(s.filter(e=>{try{
return!(this._reviewServedWithin&&this._reviewServedWithin(e,48*t));
}
catch{
return!0;
}}).forEach(o),r.length<n){
const e=this.activeChapters&&this.activeChapters.size?[...this.activeChapters].map(Number):[...CoreDB.chapters],s=this.getUnifiedPool(e)||[],c=this.getUnlockedForms?this.getUnlockedForms():[],l=c.filter(e=>!String(e).startsWith("a_")),d=c.filter(e=>String(e).startsWith("a_")),u=[[s.filter(e=>e&&"sentence"===e.type).map(e=>Object.assign({},e,{_qmode:"srs",_contextGroup:"sentence"})),"context-sentence"],[s.filter(e=>e&&"dialogue"===e.type).map(e=>Object.assign({},e,{_qmode:"srs",_contextGroup:"dialogue"})),"context-dialogue"],[(this.buildGrammarPool(e)||[]).map(e=>Object.assign({},e,{_qmode:"grammar",_contextGroup:"grammar"})),"context-grammar"],[(this.buildParticlePool(e)||[]).map(e=>Object.assign({},e,{_qmode:"particle",_contextGroup:"particle"})),"context-particle"],[[...(buildConjugationPool(l)||[]),...(buildAdjPool(d)||[])].filter(t=>e.includes(Number(this.itemChapter(t)))).map(e=>Object.assign({},e,{_qmode:"conj",_contextGroup:"conj"})),"context-conj"]].map(([e,s])=>this.pickTrainingQueue(e.filter(e=>{if(a.has(i(e)))
return!1;try{
return!(this._reviewServedWithin&&this._reviewServedWithin(e,48*t));
}
catch{
return!0;
}}),Math.min(e.length,3*n),s,{purpose:"practice"}));
let h=!0;
for(;r.length<n&&h;){
h=!1;
for(const e of u){
for(;e.length;)
if(o(e.shift())){
h=!0;
break;
}
if(r.length>=n)
break;
}
}
}return r.length<n&&s.filter(e=>!a.has(i(e))).sort((e,t)=>{let n=0,s=0;try{
n=this._reviewLastServedAt(e)||0,s=this._reviewLastServedAt(t)||0;
}
catch(e){}return n-s;}).forEach(e=>{r.length<n&&o(e);}),r.slice(0,n);},undefined,{name:"",length:1}));const g=e.buildWeekendExamQueue;(IROHA_COMMANDS.register(e,"buildWeekendExamQueue","feature:074-iroha_question_engine_version.js:16",function(e,t=30){
const s=Math.max(1,Number(t)||30),r=30===s?6:1,a=[];for(let t=0;t<r;t++)
a.push(...((g.call(this,e,s))||[]));if(30===s){
const t=(e,t)=>(e||[]).map(e=>Object.assign({},e,{_qmode:t}));
a.push(...t(this.buildExamVocabPool(e),"examvocab"),...t(this.buildGrammarPool(e),"grammar"),...t(this.buildClozePool(e),"cloze"),...t(this.buildParticlePool(e),"particle"),...t(this.buildMiniReadingPool(e).concat(this.buildAdvancedPool(e).filter(e=>e&&"passage"===e.advType)),"advanced"));
}const i=Date.now()-7*n,o=new Map;(Array.isArray(this.recentServed)?this.recentServed:[]).forEach(e=>{const t=String(e&&e.key||""),n=Number(e&&e.at)||0;t&&n>=i&&o.set(t,Math.max(n,o.get(t)||0));});const c=e=>this.studyBaseKey(e)||IROHA_IDENTITY.questionId(e,String(e&&e._qmode||e&&e.type||"exam")),l=e=>{const t=String(e&&e._qmode||e&&e.type||"exam");return"examvocab"===t?`examvocab:${String(e.vocabType||"unknown")}` :t;},d=new Set,u=new Set,h=new Map;for(const e of a){
const t=c(e),n=l(e),s=n+"|"+t;
t&&!d.has(s)&&(d.add(s),u.add(t),h.has(n)||h.set(n,[]),h.get(n).push(e));
}const m=30===s?new Map([["advanced",8],["particle",4],["examvocab:reading",3],["examvocab:meaning",3],["cloze",6],["grammar",6]]):null,p=[],y=new Set,f=new Map,b=m?[...m.keys()]:[...h.keys()];for(const e of b){
const t=(h.get(e)||[]).slice().sort((e,t)=>{const n=c(e),s=c(t),r=o.has(n);return r!==o.has(s)?r?1:-1:(o.get(n)||0)-(o.get(s)||0);}),n=m?m.get(e):s;
for(const s of t){
const t=c(s);
if(t&&!y.has(t)&&(y.add(t),p.push(s),f.has(e)||f.set(e,[]),f.get(e).push(s),f.get(e).length>=n))
break;
}
}if(p.length<s&&!m)
for(const e of a){
const t=c(e);
if(!t||y.has(t))
continue;
y.add(t),p.push(e);
const n=l(e);
if(f.has(n)||f.set(n,[]),f.get(n).push(e),p.length>=s)
break;
}const w=[];let v="";for(;w.length<p.length;){
const e=[...f.entries()].filter(([,e])=>e.length).sort((e,t)=>t[1].length-e[1].length);
if(!e.length)
break;
const t=e.find(([e])=>e!==v)||e[0];
w.push(t[1].shift()),v=t[0];
}return this.mockState&&(this.mockState.reviewKeys=w.map(e=>this.studyBaseKey(e)).filter(Boolean)),this._lastWeekendQuestionAudit={requested:s,raw:a.length,uniqueRaw:u.size,freshUnique:[...u].filter(e=>!o.has(e)).length,recentUnique:[...u].filter(e=>o.has(e)).length,selected:w.length,composition:p.reduce((e,t)=>{const n=l(t);return e[n]=(e[n]||0)+1,e;},{})},w.slice(0,s);},undefined,{name:"",length:1}));})(),(()=>{if(window.__irohaCommercialAudioV1Installed)
return;window.__irohaCommercialAudioV1Installed=!0,window.IROHA_AUDIO_POLICY_VERSION="2.9.1";const e=AppController.prototype,t=ListeningManager.prototype,n=e=>{const t=document.getElementById("ttsStatus");t&&(t.textContent=["음성 재생 중","음성 재생 완료","음성 재생 중지"].includes(e)?"":e,t.hidden=!t.textContent);},s=e=>String(e||"").replace(/\s+/g,"");let r=null;const a=(e,t)=>{if(!/\s/.test(t))
return e;const n=e=>s(e).replace(/[ァ-ヶ]/g,e=>String.fromCharCode(e.charCodeAt(0)-96)),r=n(t),a=s(e).match(/[\u3400-\u9fff々]+|[^\u3400-\u9fff々]/gu)||[],i=new Map,o=(e,t)=>{if(e===a.length)
return t===r.length?[]:null;const s=e+":"+t;if(i.has(s))
return i.get(s);const c=a[e];let l=null;if(/^[\u3400-\u9fff々]+$/.test(c))
for(let n=1;n<=Math.min(30,r.length-t);n++){
const s=o(e+1,t+n);
if(null!==s){
l=[t+n,...s];
break;
}
}
else{
const s=n(c);
if(r.startsWith(s,t)){
const n=o(e+1,t+s.length);
null!==n&&(l=[t+s.length,...n]);
}
}return i.set(s,l),l;},c=o(0,0);if(!c)
return e;const l=new Set;let d=0;for(const e of t.match(/\s+|\S+/g)||[])
/^\s+$/.test(e)?l.add(d):d+=n(e).length;return a.map((e,t)=>e+(l.has(c[t])?" ":"")).join("").trim();};(MediaEngine.prototype["prepareSpeech"]=function(e){return(e=>{const n=(e=>String(e||"").replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi,"").replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi,"").replace(/<[^>]*>/g," ").replace(/[（(][^）)]*[）)]/g,"").replace(/\[[^\]]*\]/g,"").replace(/[\[\]]/g,"").replace(/[\u2190-\u21FF\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g,"").replace(/[・･]/g,"、").replace(/[ \t\u3000]+/g," ").trim())(e),i=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(n);if(!n)
return{lang:"ja-JP",text:"",parts:[]};if(i)
return{lang:"ko-KR",text:n,parts:[{text:n,pauseAfter:0}]};const o=(()=>{if(r)
return r;const e=new Map,t=new Set,n=(t,n)=>{if(!t||!/[ぁ-ゖァ-ヺ一-龯]/.test(t))
return;const r={text:String(t),reading:String(n||"")};for(const a of[s(t),s(n)])
a&&!e.has(a)&&e.set(a,r);};for(const e of CoreDB.master||[])
"word"===e.type?(t.add(s(e.k)),t.add(s(e.h))):n(e.k,e.h),n(e.ex_j,e.ex_h);for(const e of CoreDB.dialogue||[])
for(const t of e.lines||[])
n(t.j,t.h);for(const e of window.app?.exam?.speechRows?.()||[])
n(e.full,e.reading);for(const e of window.app?.exam?.allWordItems?.()||[])
t.add(s(e.q)),t.add(s(e.h));return r={sentences:e,words:t};})(),c=o.sentences.get(s(n)),l=(e=>e.replace(/浮き輪/g,"うきわ").replace(/胡椒/g,"こしょう").replace(/白菜/g,"はくさい").replace(/何人か/g,"なんにんか").replace(/横一列/g,"よこいちれつ").replace(/鉄板/g,"てっぱん").replace(/調理台/g,"ちょうりだい"))(c?a(c.text,c.reading):n.replace(/[^。！？!?\n]+[。！？!?]?/g,e=>{const t=o.sentences.get(s(e));return t?a(t.text,t.reading):e;}));return{lang:"ja-JP",text:s(l),parts:[{text:s(l),pauseAfter:0}]};})(e);}),(MediaEngine.prototype["_speakDevice"]=function(e,t=0.85){const s=this.synth,r=window.SpeechSynthesisUtterance;"function"==typeof this._speechFinish&&this._speechFinish({ok:!1,reason:"superseded"});for(const e of["_speechWatchdog","_speechGapTimer","_speechResumeTimer"])
clearTimeout(this[e]);try{
s?.cancel();
}
catch{}const a=this._speechToken=(Number(this._speechToken)||0)+1;if(document.hidden)
return Promise.resolve({ok:!1,reason:"hidden",token:a});if(!s||"function"!=typeof r)
return n("이 기기에서는 음성 재생을 지원하지 않습니다"),Promise.resolve({ok:!1,reason:"unsupported",token:a});const i=this.prepareSpeech(e);if(!i.parts.length)
return n("재생할 일본어가 없습니다"),Promise.resolve({ok:!1,reason:"empty",token:a});const o=Math.max(0.5,Math.min(1.5,Number(t)||0.85));let c=null;if("ja-JP"===i.lang)
try{
this.loadVoices(),c=this.pickJaVoice();
}
catch{}return"ja-JP"!==i.lang||c||!this.voices?.length||this.voices.some(e=>/^ja(?:[-_]|$)/i.test(e.lang||""))?new Promise(e=>{let t=!1,l=0;const d=s=>{if(!t){
if(t=!0,this._speechToken===a){
for(const e of["_speechWatchdog","_speechGapTimer","_speechResumeTimer"])
clearTimeout(this[e]);
this._speechFinish=null,n(s.ok?"음성 재생 완료":["superseded","stopped"].includes(s.reason)?"음성 재생 중지":"음성 재생에 실패했습니다");
}
document.dispatchEvent(new CustomEvent("iroha-speech-part",{detail:{phase:"finish",token:a}}));
e({token:a,...s});
}};(this["_speechFinish"]=d);const u=()=>{if(t||this._speechToken!==a)
return;const e=i.parts[l],h=l,m=new r(e.text);Object.assign(m,{text:e.text,lang:i.lang,rate:o,pitch:1}),c&&(m.voice=c),m.onstart=()=>{if(!t&&this._speechToken===a){
n("음성 재생 중");
document.dispatchEvent(new CustomEvent("iroha-speech-part",{detail:{phase:"start",token:a,index:h,part:e,planText:i.text}}));
}},m.onend=()=>{t||this._speechToken!==a||h!==l||(document.dispatchEvent(new CustomEvent("iroha-speech-part",{detail:{phase:"end",token:a,index:h,part:e,planText:i.text}})),clearTimeout(this._speechWatchdog),clearTimeout(this._speechResumeTimer),l++,l>=i.parts.length?d({ok:!0,reason:"ended"}):this._speechGapTimer=setTimeout(u,e.pauseAfter));},m.onerror=e=>{t||this._speechToken!==a||h!==l||d({ok:!1,reason:String(e?.error||"error")});},this._speechWatchdog=setTimeout(()=>{if(!t&&this._speechToken===a){
d({ok:!1,reason:"timeout"});
try{
s.cancel();
}
catch{}
}},Math.min(6e4,Math.max(5e3,300*e.text.length/ o))),n("음성 재생 중");try{
s.paused&&"function"==typeof s.resume&&s.resume(),s.speak(m),this.unlocked=!0,this.isIOS&&!t&&(this._speechResumeTimer=setTimeout(()=>{try{
this._speechToken===a&&h===l&&s.paused&&s.resume();
}
catch{}},100));
}
catch{
d({ok:!1,reason:"exception"});
}};u();}):(n("일본어 음성이 없습니다. 음성 설정에서 일본어 음성을 추가해 주세요"),Promise.resolve({ok:!1,reason:"voice-unavailable",token:a}));}),(MediaEngine.prototype["speak"]=function(input,rate=0.85){const fallback=()=>this._speakDevice(input,rate);return window.IROHA_VOICE_AUDIO?.play(this,input,rate,fallback,{useRequestedRate:window.IROHA_LISTEN_SPEED?.isListening()})??window.IROHA_NEURAL_VOICE?.play(this,input,rate,fallback)??fallback();}),(MediaEngine.prototype["stop"]=function(){clearTimeout(window.app?.exam?._autoAudioTimer),window.app?.exam&&(window.app.exam._examAudioToken=(Number(window.app.exam._examAudioToken)||0)+1),"function"==typeof this._speechFinish&&this._speechFinish({ok:!1,reason:"stopped"}),this._speechToken=(Number(this._speechToken)||0)+1,this._speechFinish=null;for(const e of["_speechWatchdog","_speechGapTimer","_speechResumeTimer"])
clearTimeout(this[e]);try{
this.synth?.cancel();
}
catch{}n("음성 재생 중지");}),(MediaEngine.prototype["unlockForGesture"]=function(){try{
this.loadVoices(),this.synth&&this.synth.paused&&"function"==typeof this.synth.resume&&this.synth.resume(),this.unlocked=!0;
}
catch{}}),(e["getAudioPreferences"]=function(){return{autoTTS:"off"!==safeStorageGet("jp_auto_tts","on"),feedbackSound:"off"!==safeStorageGet("jp_feedback_sound","on"),phrasePause:false};}),(e["syncAudioPreferenceUI"]=function(){const e=this.getAudioPreferences();[["autoTTSSetting",e.autoTTS],["feedbackSoundSetting",e.feedbackSound]].forEach(([e,t])=>{const n=document.getElementById(e);n&&(n.classList.toggle("on",t),n.textContent=t?"켜짐":"꺼짐",n.setAttribute("aria-checked",t?"true":"false"));});}),(e["toggleAudioPreference"]=function(e){const t={autoTTS:"jp_auto_tts",feedbackSound:"jp_feedback_sound"};if(!t[e])
return;const n=!this.getAudioPreferences()[e];safeStorageSet(t[e],n?"on":"off"),"autoTTS"!==e||n||(clearTimeout(this._autoTTSTimer),clearTimeout(this._quickAnswerTTSTimer),clearTimeout(this.listening?._answerTTSTimer)),this.syncAudioPreferenceUI(),this.showToast({autoTTS:"정답 후 자동 발음",feedbackSound:"판정 효과음"}[e]+" "+(n?"켜짐":"꺼짐"),1200);});const i=e.renderVoiceOptions;(IROHA_COMMANDS.register(e,"renderVoiceOptions","feature:075-iroha_audio_policy_version.js:18",function(){
const e=(i.apply(this,arguments));return this.syncAudioPreferenceUI(),e;},undefined,{name:"",length:0})),(e["_ensureFeedbackAudio"]=function(){if(this._feedbackAudioContext)
return this._feedbackAudioContext;const e=window.AudioContext||window.webkitAudioContext;if("function"!=typeof e)
return null;try{
return this._feedbackAudioContext=new e,this._feedbackAudioContext;
}
catch{
return null;
}}),(e["playFeedbackTone"]=function(e){if(!this.getAudioPreferences().feedbackSound||this.isMockExamActive&&this.isMockExamActive())
return!1;const t=this._ensureFeedbackAudio();if(!t)
return!1;try{
"suspended"===t.state&&"function"==typeof t.resume&&t.resume();
const n=t.currentTime+0.005;
return(e?[[660,0,0.075],[880,0.085,0.09]]:[[245,0,0.09],[190,0.075,0.12]]).forEach(([s,r,a],i)=>{const o=t.createOscillator(),c=t.createGain(),l=n+r,d=l+a;o.type=e?"sine":"triangle",o.frequency.setValueAtTime(s,l),c.gain.setValueAtTime(1e-4,l),c.gain.exponentialRampToValueAtTime(e?0.045:0.035,l+0.012),c.gain.exponentialRampToValueAtTime(1e-4,d),o.connect(c),c.connect(t.destination),o.start(l),o.stop(d+0.015);}),!0;
}
catch{
return!1;
}}),(e["_audioJapaneseText"]=function(e){if(!e)
return"";const t=String(e.reading||e.h||"").trim();if(t&&/^[ぁ-んァ-ヶー\s、。，．！？「」『』・…]+$/.test(t))
return t;const n=String(e._qmode||this.state&&this.state.mode||e.type||"srs");let s=[];return s="conj"===n||"conj"===e.type?[e.a,e.q,e.h]:["particle","grammar","cloze","confuse"].includes(n)?[e.full,e.q,e.h,e.a]:"examvocab"===n?[e.full,e.q,e.h,e.target,e.a]:"advanced"===n&&"reverse"===e.advType?[e.a,e.full,e.q]:"advanced"===n?[e.q,e.full,e.h,e.a]:[e.q,e.j,e.full,e.h,e.target,e.a],s.find(e=>/[ぁ-んァ-ヶ一-龯々〆ヵヶ]/.test(String(e||"")))||"";}),(e["_shouldAutoPronounce"]=function(e){return!(!this.getAudioPreferences().autoTTS||!e||this.isMockExamActive&&this.isMockExamActive()||"advanced"===String(e._qmode||this.state&&this.state.mode||"")&&"passage"===e.advType||!this._audioJapaneseText(e));}),(e["autoTTS"]=function(e=260){clearTimeout(this._autoTTSTimer);const t=this.state&&this.state.queue&&this.state.queue[this.state.idx];if(!this._shouldAutoPronounce(t))
return!1;
if(t.type==="word"){
 // Start from the reveal gesture when available, using the same route as manual replay.
 if(document.hidden||!document.getElementById("screen-study")?.classList.contains("active"))return!1;
 this.media.speak(this._audioJapaneseText(t));
 return!0;
}
const n=this.state.idx,s=`${n}|${this.studyBaseKey?this.studyBaseKey(t):String(t.q||t.j||"")}|${String(t._qmode||this.state.mode||"")}`;return this._autoTTSTimer=setTimeout(()=>{if(!this.state||this.state.idx!==n||this.state.queue[n]!==t)
return;const e=document.getElementById("screen-study");e&&!e.classList.contains("active")||this._lastAutoTTSKey===s&&Date.now()-(this._lastAutoTTSAt||0)<1400||(this._lastAutoTTSKey=s,this._lastAutoTTSAt=Date.now(),this.media.speak(this._audioJapaneseText(t)));},Math.max(0,Number(e)||0)),!0;}),(e["playCurrentTTS"]=function(){const e=this.state&&this.state.queue&&this.state.queue[this.state.idx];if(!e)
return Promise.resolve({ok:!1,reason:"empty"});const t=document.getElementById("answerArea"),n=!(!t||"flex"!==t.style.display);if(this.state.ttsLocked&&!n)
return Promise.resolve({ok:!1,reason:"locked"});clearTimeout(this._autoTTSTimer);const s=this._audioJapaneseText(e);return s?Promise.resolve(this.media.speak(s)).then(e=>(!e||e.ok||["superseded","stopped","hidden","inactive"].includes(e.reason)||document.getElementById("btnSpeaker")?.dataset.speechRetry||this.showToast("음성을 재생하지 못했어요. 듣기 버튼을 다시 눌러 주세요.",1700),e)):Promise.resolve({ok:!1,reason:"empty"});});const o=e.revealConj;(IROHA_COMMANDS.register(e,"revealConj","feature:075-iroha_audio_policy_version.js:20",function(){
const e=(o.apply(this,arguments));return this.autoTTS(260),e;},undefined,{name:"",length:0})),["renderAdvancedOptions","renderExamVocabOptions"].forEach(t=>{const n=e[t];"function"==typeof n&&(IROHA_COMMANDS.extend(e,t,"module-05:dynamic:5",previous=>function(e){
const t=(previous.apply(this,arguments)),s=document.getElementById("optContainer");return s&&s.querySelectorAll(".btn-opt").forEach(e=>e.addEventListener("click",()=>setTimeout(()=>{if(this.isMockExamActive&&this.isMockExamActive())
return;if(!e.classList.contains("correct")&&!e.classList.contains("wrong"))
return;this.state.ttsLocked=!1;const t=document.getElementById("btnSpeaker");t&&(t.style.display="flex"),this.autoTTS(260);},0),{once:!0})),t;},{name:"",length:1}));});const c=t.answerListening;(IROHA_COMMANDS.register(t,"answerListening","feature:075-iroha_audio_policy_version.js:23",function(e,t){
const n=this.state;if(!n||n.mock)
return(c.apply(this,arguments));const s=n.queue[n.idx];if(!s||n.answered)
return;clearTimeout(this._playTimer),n.answered=!0,document.getElementById("screen-listening").classList.add("answered");const r=t===s.m;r&&n.correct++,this.app.recordSkill(s.j,"listen",r),document.querySelectorAll("#listenOptions .listen-opt").forEach(e=>{e.disabled=!0;}),e.classList.add(r?"correct":"wrong"),document.querySelectorAll("#listenOptions .listen-opt").forEach(e=>{e._listenValue===s.m&&e.classList.add("correct");}),document.getElementById("listenScore").textContent=`정답 ${n.correct}`;const a={type:"dialogue",ch:s.ch,q:s.j,h:s.h,a:s.m,m:s.m};if(r?this.app.removeWrongNoteItem(a,"srs"):this.app.addWrongNote(a,"srs"),document.getElementById("listenScriptJa").innerHTML=furigana(s.j,s.h),document.getElementById("listenScriptH").textContent=s.h,document.getElementById("listenScriptKo").textContent=s.m,document.getElementById("listenScript").style.display="block",document.getElementById("listenNext").style.display="flex",this.app.media.stop(),this.app.playFeedbackTone(r),clearTimeout(this._answerTTSTimer),this.app.getAudioPreferences().autoTTS){
const e=n.idx;
this._answerTTSTimer=setTimeout(()=>{this.state===n&&n.idx===e&&!document.hidden&&document.getElementById("screen-listening")?.classList.contains("active")&&this.app.media.speak(s.j,n.rate);},3000);
}},undefined,{name:"",length:2}));const l=document.getElementById("screen-study");l&&!l.dataset.audioPolicyBound&&(l.dataset.audioPolicyBound="1",l.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest(".btn-opt");t&&setTimeout(()=>{"1"===t.dataset.audioJudged||window.app.isMockExamActive&&window.app.isMockExamActive()||(t.classList.contains("correct")||t.classList.contains("wrong"))&&(t.dataset.audioJudged="1",window.app.playFeedbackTone(!t.classList.contains("wrong")));},0);const n=e.target&&e.target.closest&&e.target.closest(".btn-eval");n&&window.app.playFeedbackTone(n.classList.contains("bg-good"));}));const d=()=>{if(window.app)
try{
window.app.media&&window.app.media.unlockForGesture();
const e=window.app._ensureFeedbackAudio&&window.app._ensureFeedbackAudio();
e&&"suspended"===e.state&&e.resume&&e.resume();
}
catch{}};["pointerdown","touchstart","click"].forEach(e=>document.addEventListener(e,d,{capture:!0,passive:!0})),document.addEventListener("visibilitychange",()=>{document.hidden&&window.app?.stopAllAudio();}),window.addEventListener("pagehide",()=>window.app?.stopAllAudio()),window.app&&window.app.syncAudioPreferenceUI();})(),(()=>{if(window.__irohaRebuildBootstrap)
return;window.__irohaRebuildBootstrap=!0;const e=AppController.prototype;(e["renderZenHome"]=function(){}),(e["updateDashboard"]=function(){}),(e["syncTopNav"]=function(){}),(e["loadQuestion"]=function loadQuestion(...args){
// 문제 불러오기. 기능별 앞뒤 작업은 IROHA_QUESTION_HOOKS에 등록돼요.
return IROHA_QUESTION_HOOKS.run(this,args,()=>this._baseLoadQuestion(...args));
}),(e["evaluate"]=function evaluate(...args){
// 답 채점. 기능별 앞뒤 작업은 IROHA_GRADE_HOOKS에 등록돼요.
return IROHA_GRADE_HOOKS.run(this,args,args=>this._baseEvaluate(...args));
}),(e["showCompleteScreen"]=e._baseShowCompleteScreen),e.goBack||((e["goBack"]=e._baseGoBack)),window.app=new AppController;try{
let e=!1;
for(let t=1;t<=47;t++){
const n=String(t).padStart(3,"0"),s=`sid:st-exam-v4-vocab-${n}:meaning`,r=`sid:st-exam-people-vocab-${n}:meaning`;
window.app.srs.data[s]&&!window.app.srs.data[r]&&(window.app.srs.data[r]=Object.assign({},window.app.srs.data[s]),e=!0);
}
e&&window.IROHA_STORAGE.setItem(window.app.srs.storageKey,JSON.stringify(window.app.srs.data||{}));
}
catch(e){}if("function"==typeof window.app.migrateStableIdentityData)
try{
window.app.migrateStableIdentityData();
}
catch(e){}})(),(()=>{if(window.__irohaExamV4Installed)
return;window.__irohaExamV4Installed=!0,window.IROHA_FEEDBACK_CONTENT=IROHA_DATA.decode("d042");const e=IROHA_DATA.decode("d018"),t=IROHA_DATA.decode("d019"),n=IROHA_DATA.decode("d020"),s=IROHA_DATA.decode("d021"),r=IROHA_DATA.decode("d022"),a=IROHA_DATA.decode("d023"),i=IROHA_DATA.decode("d024"),o=IROHA_DATA.decode("d025"),c={people:{part:"PART 1 사진묘사",topic:"1 사람",questions:e,vocab:t,dataKey:"jp_exam_book_v4"},animals:{part:"PART 1 사진묘사",topic:"2 동물",questions:n,vocab:s,dataKey:"jp_exam_book_animals_v1"},house:{part:"PART 1 사진묘사",topic:"1 집안",questions:IROHA_DATA.decode("d026"),vocab:IROHA_DATA.decode("d027"),dataKey:"jp_exam_book_house_v1"},office:{part:"PART 1 사진묘사",topic:"2 사무실",questions:IROHA_DATA.decode("d036"),vocab:IROHA_DATA.decode("d037"),dataKey:"jp_exam_book_office_v1"},shop:{part:"PART 1 사진묘사",topic:"3 가게",questions:IROHA_DATA.decode("d038"),vocab:IROHA_DATA.decode("d039"),dataKey:"jp_exam_book_shop_v1"},ads:{part:"PART 1 사진묘사",topic:"4 광고, 안내, 표지 등",questions:IROHA_DATA.decode("d043"),vocab:IROHA_DATA.decode("d044"),dataKey:"jp_exam_book_ads_v1"},station:{part:"PART 1 사진묘사",topic:"5 역내",questions:IROHA_DATA.decode("d045"),vocab:IROHA_DATA.decode("d046"),dataKey:"jp_exam_book_station_v1"},traffic:{part:"PART 1 사진묘사",topic:"1 버스, 전철 등 탈것",questions:IROHA_DATA.decode("d047"),vocab:IROHA_DATA.decode("d048"),dataKey:"jp_exam_book_traffic_v1"},road:{part:"PART 1 사진묘사",topic:"2 횡단보도, 버스 정류장, 도로",questions:IROHA_DATA.decode("d051"),vocab:IROHA_DATA.decode("d052"),dataKey:"jp_exam_book_road_v1"},street:{part:"PART 1 사진묘사",topic:"3 상점, 길거리, 주차장 등",questions:IROHA_DATA.decode("d053"),vocab:IROHA_DATA.decode("d054"),dataKey:"jp_exam_book_street_v1"},"outdoor":{part:"PART 1 사진묘사",topic:"4 날씨, 공원, 캠핑장 등 야외",dataKey:"jp_exam_book_outdoor_v1",questions:IROHA_DATA.decode("d055"),vocab:IROHA_DATA.decode("d056")},"landscape":{part:"PART 1 사진묘사",topic:"5 자연, 풍경 등",dataKey:"jp_exam_book_landscape_v1",questions:IROHA_DATA.decode("d057"),vocab:IROHA_DATA.decode("d058")},"photo-practice023":{sectionKey:"listening",sectionTitle:"청해",partKey:"PART 1 사진묘사",part:"PART 1 사진묘사",topic:"실전 감각 익히기 · 023",dataKey:"jp_exam_book_photo_practice023_v1",questions:IROHA_DATA.decode("d061"),vocab:IROHA_DATA.decode("d062")},"photo-practice024":{sectionKey:"listening",sectionTitle:"청해",partKey:"PART 1 사진묘사",part:"PART 1 사진묘사",topic:"실전 문제 풀이 · 024",dataKey:"jp_exam_book_photo_practice024_v1",questions:IROHA_DATA.decode("d063"),vocab:IROHA_DATA.decode("d064")},"photo-practice025":{sectionKey:"listening",sectionTitle:"청해",partKey:"PART 1 사진묘사",part:"PART 1 사진묘사",topic:"실전모의테스트 · 025",dataKey:"jp_exam_book_photo_practice025_v1",questions:IROHA_DATA.decode("d065"),vocab:IROHA_DATA.decode("d066")},"listening-question028":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"의문문(何) · 028 · 84~85쪽","dataKey":"jp_exam_book_listening_question028_v1","questions":IROHA_DATA.decode("exam-listening-question028-questions"),"vocab":IROHA_DATA.decode("exam-listening-question028-vocab")},"listening-question029":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"의문문(ど) · 029 · 86~87쪽 (1~20)","dataKey":"jp_exam_book_listening_question029_v1","questions":IROHA_DATA.decode("exam-listening-question029-questions"),"vocab":IROHA_DATA.decode("exam-listening-question029-vocab")},"listening-question030":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"의문문(だれ) · 030 · 88~89쪽 (1~20)","dataKey":"jp_exam_book_listening_question030_v1","questions":IROHA_DATA.decode("exam-listening-question030-questions"),"vocab":IROHA_DATA.decode("exam-listening-question030-vocab")},"listening-question031":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"의문문(いつ・いくら・いくつ) · 031 · 90~91쪽 (1~20)","dataKey":"jp_exam_book_listening_question031_v1","questions":IROHA_DATA.decode("exam-listening-question031-questions"),"vocab":IROHA_DATA.decode("exam-listening-question031-vocab")},"listening-question032":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"실전 감각 익히기 · 032 · 92~96쪽 (1~15)","dataKey":"jp_exam_book_listening_question032_v1","questions":IROHA_DATA.decode("exam-listening-question032-questions"),"vocab":IROHA_DATA.decode("exam-listening-question032-vocab")},"reading-na-adj":{sectionKey:"reading",sectionTitle:"독해",partKey:"reading5-7",part:"PART 5~7",topic:"な형용사 · 기본 활용과 부정형",dataKey:"jp_exam_book_reading_na_adj_v1",questions:IROHA_DATA.decode("d067"),vocab:IROHA_DATA.decode("d068")},"reading-na-past229":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"な형용사 · 과거형 · 229쪽","dataKey":"jp_exam_book_reading_na_past229_v1","questions":IROHA_DATA.decode("exam-reading-na-past229-questions"),"vocab":IROHA_DATA.decode("exam-reading-na-past229-vocab")},"reading-na-connect230":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"な형용사 · 부사형/중지형 · 230쪽","dataKey":"jp_exam_book_reading_na_connect230_v1","questions":IROHA_DATA.decode("exam-reading-na-connect230-questions"),"vocab":IROHA_DATA.decode("exam-reading-na-connect230-vocab")},"reading-na-condition231":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"な형용사 · 가정형과 변화형 · 231쪽","dataKey":"jp_exam_book_reading_na_condition231_v1","questions":IROHA_DATA.decode("exam-reading-na-condition231-questions"),"vocab":IROHA_DATA.decode("exam-reading-na-condition231-vocab")},"reading-na-practice":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"な형용사 · 실전 문제 풀이","dataKey":"jp_exam_book_reading_na_practice_v1","questions":IROHA_DATA.decode("exam-reading-na-practice-questions"),"vocab":IROHA_DATA.decode("exam-reading-na-practice-vocab")},"reading-na-practice7":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"な형용사 · PART 7 빈칸 (21~30)","dataKey":"jp_exam_book_reading_na_practice7_v1","questions":IROHA_DATA.decode("exam-reading-na-practice7-questions"),"vocab":IROHA_DATA.decode("exam-reading-na-practice7-vocab")},"reading-grammar-20261116":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"문법 · 정답 찾기 · 1~3번","dataKey":"jp_exam_book_reading_grammar_20261116_v1","questions":IROHA_DATA.decode("exam-reading-grammar-20261116-questions"),"vocab":IROHA_DATA.decode("exam-reading-grammar-20261116-vocab")},"reading-verb-reading238":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 · 한자 읽기 · 1~10번","dataKey":"jp_exam_book_reading_verb_reading238_v1","questions":IROHA_DATA.decode("exam-reading-verb-reading238-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-reading238-vocab")},"reading-verb-kanji238":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 · 한자 표기 · 11~20번","dataKey":"jp_exam_book_reading_verb_kanji238_v1","questions":IROHA_DATA.decode("exam-reading-verb-kanji238-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-kanji238-vocab")},"listening-question033":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"실전 감각 익히기 · 033 · 질문·응답 (1~15)","dataKey":"jp_exam_book_listening_question033_v1","questions":IROHA_DATA.decode("exam-listening-question033-questions"),"vocab":IROHA_DATA.decode("exam-listening-question033-vocab")},"reading-practice2":{sectionKey:"reading",sectionTitle:"독해",partKey:"reading5-7",part:"PART 5~7",topic:"い형용사 · 실전 문제 풀이 2회",dataKey:"jp_exam_book_reading_practice2_v1",questions:IROHA_DATA.decode("d059"),vocab:IROHA_DATA.decode("d060")},"reading-practice1":{sectionKey:"reading",sectionTitle:"독해",partKey:"reading5-7",part:"PART 5~7",topic:"い형용사 · 실전 문제 풀이 1회",questions:IROHA_DATA.decode("d049"),vocab:IROHA_DATA.decode("d050"),dataKey:"jp_exam_book_reading_practice1_v1"},"reading-i-adj":{sectionKey:"reading",sectionTitle:"독해",partKey:"reading5-7",part:"PART 5~7",topic:"い형용사 · 가정형과 변화형",questions:IROHA_DATA.decode("d040"),vocab:IROHA_DATA.decode("d041"),dataKey:"jp_exam_book_reading_i_adj_v1"},photo2:{part:"PART 1 사진묘사",topic:"사진묘사",questions:r,vocab:a,dataKey:"jp_exam_book_photo2_v1"},photo3:{part:"PART 1 사진묘사",topic:"실전문제",questions:i,vocab:o,dataKey:"jp_exam_book_photo3_v1"},"reading-20261118":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 6~7","topic":"오문정정·공란 메우기 · 242~243쪽","dataKey":"jp_exam_book_reading_20261118_v1","questions":IROHA_DATA.decode("exam-reading-20261118-questions"),"vocab":IROHA_DATA.decode("exam-reading-20261118-vocab")},"listening-expression036":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"기본 인사 · 102쪽","dataKey":"jp_exam_book_listening_expression036_v1","questions":IROHA_DATA.decode("exam-listening-expression036-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression036-vocab")},"listening-expression037":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"허가·금지 · 103쪽","dataKey":"jp_exam_book_listening_expression037_v1","questions":IROHA_DATA.decode("exam-listening-expression037-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression037-vocab")},"listening-expression038":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"물건·상품 · 038 · 104쪽","dataKey":"jp_exam_book_listening_expression038_v1","questions":IROHA_DATA.decode("exam-listening-expression038-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression038-vocab")},"listening-expression039":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"교통·부상·몸 상태 · 039 · 105쪽","dataKey":"jp_exam_book_listening_expression039_v1","questions":IROHA_DATA.decode("exam-listening-expression039-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression039-vocab")},"listening-expression040":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"시간·예약·여행 · 040 · 106쪽","dataKey":"jp_exam_book_listening_expression040_v1","questions":IROHA_DATA.decode("exam-listening-expression040-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression040-vocab")},"listening-expression041":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"제3의 인물·전문·추량 · 041 · 107쪽","dataKey":"jp_exam_book_listening_expression041_v1","questions":IROHA_DATA.decode("exam-listening-expression041-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression041-vocab")},"reading-verb245-part5":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 활용 · 정답 찾기 · 245쪽","dataKey":"jp_exam_book_reading_verb245_part5_v1","questions":IROHA_DATA.decode("exam-reading-verb245-part5-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb245-part5-vocab")},"reading-verb245-part6":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 활용 · 오문정정 · 245~246쪽","dataKey":"jp_exam_book_reading_verb245_part6_v1","questions":IROHA_DATA.decode("exam-reading-verb245-part6-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb245-part6-vocab")},"reading-verb246-part7":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 활용 · PART 7 공란 (16~20) · 246쪽","dataKey":"jp_exam_book_reading_verb246_part7_v1","questions":IROHA_DATA.decode("exam-reading-verb246-part7-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb246-part7-vocab")},"reading-verb-forms244":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 활용표 · 244쪽","dataKey":"jp_exam_book_reading_verb_forms244_v1","questions":IROHA_DATA.decode("exam-reading-verb-forms244-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-forms244-vocab")},"listening-expression042":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"권유·조언 · 042 · 108쪽","dataKey":"jp_exam_book_listening_expression042_v1","questions":IROHA_DATA.decode("exam-listening-expression042-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression042-vocab")},"reading-verb-reading249":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 2 · 한자 읽기 · 249쪽 1~10번","dataKey":"jp_exam_book_reading_verb_reading249_v1","questions":IROHA_DATA.decode("exam-reading-verb-reading249-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-reading249-vocab")},"reading-verb-kanji249":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 2 · 한자 표기 · 249쪽 11~20번","dataKey":"jp_exam_book_reading_verb_kanji249_v1","questions":IROHA_DATA.decode("exam-reading-verb-kanji249-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-kanji249-vocab")},"reading-verb-practice250":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 2 · 실전 감각 · 250쪽","dataKey":"jp_exam_book_reading_verb_practice250_v1","questions":IROHA_DATA.decode("exam-reading-verb-practice250-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb-practice250-vocab")},"reading-verb253-part5":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 2 · 정답 찾기 · 253쪽 1~5번","dataKey":"jp_exam_book_reading_verb253_part5_v1","questions":IROHA_DATA.decode("exam-reading-verb253-part5-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb253-part5-vocab")},"reading-verb253-part6":{"sectionKey":"reading","sectionTitle":"독해","partKey":"reading5-7","part":"PART 5~7","topic":"동사 2 · 오문정정 · 253~254쪽 6~15번","dataKey":"jp_exam_book_reading_verb253_part6_v1","questions":IROHA_DATA.decode("exam-reading-verb253-part6-questions"),"vocab":IROHA_DATA.decode("exam-reading-verb253-part6-vocab")},"listening-expression043":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"기념일·날씨 · 043 · 109쪽","dataKey":"jp_exam_book_listening_expression043_v1","questions":IROHA_DATA.decode("exam-listening-expression043-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression043-vocab")},"listening-question044":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"실전 감각 익히기 · 044 · 1~10번","dataKey":"jp_exam_book_listening_question044_v1","questions":IROHA_DATA.decode("exam-listening-question044-questions"),"vocab":IROHA_DATA.decode("exam-listening-question044-vocab")},"listening-question045":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"실전 문제 풀이 · 045 · 1~10번","dataKey":"jp_exam_book_listening_question045_v1","questions":IROHA_DATA.decode("exam-listening-question045-questions"),"vocab":IROHA_DATA.decode("exam-listening-question045-vocab")},"listening-expression048":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"일의 진행·경기 현황 · 048 · 121쪽","dataKey":"jp_exam_book_listening_expression048_v1","questions":IROHA_DATA.decode("exam-listening-expression048-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression048-vocab")},"listening-expression049":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"의뢰·부탁·계약 · 049 · 122쪽","dataKey":"jp_exam_book_listening_expression049_v1","questions":IROHA_DATA.decode("exam-listening-expression049-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression049-vocab")},"listening-expression050":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"기타 질문 · 050 · 123쪽","dataKey":"jp_exam_book_listening_expression050_v1","questions":IROHA_DATA.decode("exam-listening-expression050-questions"),"vocab":IROHA_DATA.decode("exam-listening-expression050-vocab")},"listening-question051":{"sectionKey":"listening","sectionTitle":"청해","partKey":"PART 2 질의 응답","part":"PART 2 질의 응답","topic":"실전 감각 익히기 · 051 · 1~6번","dataKey":"jp_exam_book_listening_question051_v1","questions":IROHA_DATA.decode("exam-listening-question051-questions"),"vocab":IROHA_DATA.decode("exam-listening-question051-vocab")}},l="jp_exam_active_unit_v1";for(const unit of Object.values(c))for(const row of unit.vocab){const meanings={"泊まる":"숙박하다 · 배가 정박하다","聞く":"듣다 · 묻다","教える":"가르치다 · 알려주다","飲む":"마시다 · 약을 먹다"};if(Object.hasOwn(meanings,row.jp))row.meaning=meanings[row.jp];}
let d=safeStorageGet(l,"people");c[d]||(d="people");let u=c[d],h=u.questions,m=u.vocab,p=u.dataKey;
function examBookReading(headword,headReading,bookForm,bookReading){
const word=String(headword??'').trim(),sound=String(headReading??'').trim(),book=String(bookForm??'').trim();
if(!/[\u3400-\u9fff々]/u.test(book))return'';
if(bookReading&&/[ぁ-ゖァ-ヺー]/u.test(bookReading)&&!/[\u3400-\u9fff々가-힣]/u.test(bookReading))return String(bookReading).trim();
const exact={
'文字|字':'じ',
'本棚|本だな':'ほんだな',
'にぎやかだ|賑やかな':'にぎやかな',
'~やすい|書きやすい':'かきやすい',
'まくら|枕':'まくら',
'まじめだ|真面目':'まじめ'
};
if(Object.hasOwn(exact,word+'|'+book))return exact[word+'|'+book];
let prefix=0;
while(prefix<word.length&&prefix<book.length&&word[prefix]===book[prefix])prefix++;
if(!prefix||!/[\u3400-\u9fff々]/u.test(word.slice(0,prefix)))return'';
const originalEnding=word.slice(prefix),bookEnding=book.slice(prefix);
if(!/^[ぁ-ゖァ-ヺー]*$/u.test(originalEnding)||
!/^[ぁ-ゖァ-ヺー]*$/u.test(bookEnding)||
!sound||/[\u3400-\u9fff々가-힣]/u.test(sound)||
(originalEnding&&!sound.endsWith(originalEnding)))return'';
const stem=originalEnding?sound.slice(0,-originalEnding.length):sound;
return stem?stem+bookEnding:'';
}
const g=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;},y=e=>escapeHTML(String(null==e?"":e)),f=e=>{const t=e.slice();for(let e=t.length-1;e>0;e--){
const n=Math.floor(Math.random()*(e+1));
[t[e],t[n]]=[t[n],t[e]];
}return t;},b=e=>(e.answers||[]).map(e=>e[0]).join(" / "),w=(e,t,n)=>true&&n?furigana(t,n):y(t),v=(e,t)=>(t.answers||[]).map(t=>true&&t[1]?furigana(t[0],t[1]):y(t[0])).join(" / "),_=(e,t)=>{if("full"===t&&e.blankFull)
return e.blankFull;if("reading"===t&&e.blankReading)
return e.blankReading;let n=String(e[t]||"");return(e.answers||[]).forEach(e=>{const s="reading"===t?e[1]:e[0];s&&(n=n.replace(s,"______"));}),n;},S=e=>({version:4,progress:{order:Array.isArray(e?.progress?.order)?e.progress.order.map(Number):null,index:Math.max(0,Math.min(h.length,Number(e?.progress?.index)||0)),attempted:Array.isArray(e?.progress?.attempted)?e.progress.attempted.filter(e=>Number.isFinite(Number(e))).map(Number).slice(0,h.length):[]},qSrs:e&&e.qSrs&&"object"==typeof e.qSrs&&!Array.isArray(e.qSrs)?e.qSrs:{},wrong:e&&e.wrong&&"object"==typeof e.wrong&&!Array.isArray(e.wrong)?e.wrong:{},dailyLearning:e?.dailyLearning||null,dailyReview:e&&e.dailyReview&&"object"==typeof e.dailyReview?{date:String(e.dailyReview.date||""),done:Math.max(0,Number(e.dailyReview.done)||0)}:{date:"",done:0}}),x=AppController.prototype;(x["openExamHub"]=function(){this.exam.open();}),(x["openExamLesson"]=function(){this.exam.startLesson(!1);}),(x["openExamVocab"]=function(){this.exam.go("vocab");}),(x["openExamWrong"]=function(){this.exam.go("wrong");}),(x["startExamReview"]=function(){this.exam.startReview();}),(x["startExamNewWords"]=function(){const e=this.exam.newWordItems();if(!e.length)
return this.showToast("이 단원의 신규 단어 학습을 모두 마쳤어요",1400);const t=e.slice(0,30).map(e=>Object.assign({},e,{_qmode:"srs"}));this.sessionNewCap=null,this._roundCounted=!1,this.state.sessionKind="examnew",this.state.mode="srs",this.state.baseMode=null,this.state.fromWrongNote=!1,this.state.queue=t,this.state.idx=0,this.state.progressPct=0,this.isEvaluating=!1,this.pushNav(),this.switchScreen("study"),this.loadQuestion();}),(()=>{
x.studyFlow=Object.create(null);
IROHA_QUESTION_HOOKS.add("exam-new-question",{
after:function({frame,result,args}){
const t=result;
if("examnew"===this.state?.sessionKind&&this.state.idx<this.state.queue.length){
const e=document.getElementById("qTypeLabel"),t=document.getElementById("studyProgress");
e&&(e.textContent="실전 교재 · 신규 단어"),t&&(t.textContent=`신규 단어 · ${this.state.idx+1} / ${this.state.queue.length}`);
}
return t;
}
});
})(),(()=>{
const previous=x["showCompleteScreen"];
x.studyFlow.examNewCompletion={
before:function(){
const t=this.state?.sessionKind;
return{t};
},
after:function(frame,result,args){
const{t}=frame;const n=result;
if("examnew"===t){
const e=document.getElementById("completeTitle"),t=document.getElementById("completeSub");
e&&(e.textContent="실전 신규 단어 학습 완료"),t&&(t.textContent="단어 SRS는 기존 교재와 함께 관리됩니다.");
}
return n;
}
};
(IROHA_COMMANDS.register(x,"showCompleteScreen","feature:078-iroha_feedback_content.js:27",function(){
return IROHA_APPLICATION.completeSession(this,previous,arguments);},undefined,{name:"",length:0}));
})();const k=x.buildDaily40Queue;(IROHA_COMMANDS.register(x,"buildDaily40Queue","feature:078-iroha_feedback_content.js:29",function(e){
const t=(k.apply(this,arguments))||[];if(!this.exam)
return t;const n=this.exam.dueLearnedWordItems();if(!n.length)
return t;const s=new Set,r=[],a=n.concat(t);a.sort((e,t)=>{try{
return this.candidateScore(t,"today","srs")-this.candidateScore(e,"today","srs");
}
catch{
return 0;
}});const i=Math.max(1,t.length||30);for(const e of a){
const t=this.getItemKey(e,"srs");
if(t&&!s.has(t)&&(s.add(t),r.push(e)),r.length>=i)
break;
}return r;},undefined,{name:"",length:1})),void 0!==IROHA_BACKUP_JSON_KEYS&&Object.values(c).forEach(e=>IROHA_BACKUP_JSON_KEYS.add(e.dataKey));
function nextExamSchedule(previous,quality,now){
 const record={...(previous||{lapses:0})};
 if(quality<3){
  record.reps=0;
  record.interval=0;
  record.lapses=(record.lapses||0)+1;
  record.next=now+216e5;
 }else{
  record.reps=(record.reps||0)+1;
  record.interval=record.reps===1?1:record.reps===2?3:Math.min(30,Math.max(4,Math.round(1.8*(record.interval||2))));
  record.next=now+864e5*record.interval;
 }
 return {...record,last:now,lastQuality:quality};
}
window.app&&(window.app.exam=new class{
constructor(e){this.app=e,this.view="hub",this.stack=[],this.lessonOptions=null,this.review=null,this.vocabQuery="",this.vocabFilter="all";try{
this.data=S(JSON.parse(safeStorageGet(p,"{}")));
}
catch{
this.data=S({});
}this.save();}
save(){safeStorageSet(p,JSON.stringify(this.data));}
wordItems(){return m.map(e=>{const base=IROHA_LEXEMES.resolve(e.jp,e.reading),chapter=Number(e.studyId?.match(/^st-c(\d+)-/)?.[1])||0,t=IROHA_IDENTITY.findWord(base.base,chapter),n=t&&IROHA_LEXEMES.sameReading(t.k,t.h,e.jp,e.reading)?t:e.studyId?e:null;return n?{type:"word",ch:Number(n.ch)||0,q:e.jp,h:e.reading,a:e.meaning,m:e.meaning,raw:n,contentId:n.contentId,studyId:n.studyId,_examVocab:e,_examUnit:d}:{type:"word",ch:0,q:e.jp,h:e.reading,a:e.meaning,m:e.meaning,_examVocab:e,_examUnit:d};});}
allWordItems(){return Object.entries(c).flatMap(([e,t])=>t.vocab.map((t,n)=>{const base=IROHA_LEXEMES.resolve(t.jp,t.reading),chapter=Number(t.studyId?.match(/^st-c(\d+)-/)?.[1])||0,s=IROHA_IDENTITY.findWord(base.base,chapter),r=s&&IROHA_LEXEMES.sameReading(s.k,s.h,t.jp,t.reading)?s:t.studyId?t:null;return r?{type:"word",ch:Number(r.ch)||0,q:t.jp,h:t.reading,a:t.meaning,m:t.meaning,raw:r,contentId:r.contentId,studyId:r.studyId,_examVocab:t,_examUnit:e,_examIndex:n}:{type:"word",ch:0,q:t.jp,h:t.reading,a:t.meaning,m:t.meaning,_examVocab:t,_examUnit:e,_examIndex:n};}));}
reviewInventory(){return Object.entries(c).map(([e,t])=>{const n=e===d?this.data:JSON.parse(IROHA_STORAGE.getItem(t.dataKey)||"{}");return{key:e,dataKey:t.dataKey,section:t.sectionKey||"listening",title:t.topic,questions:t.questions,data:n};});}
textbookCatalog(){const e=new Map;for(const[t,n]of Object.entries(c)){
const s=n.sectionKey||"listening";
e.has(s)||e.set(s,{key:s,title:n.sectionTitle||"청해",parts:[]});
const r=e.get(s),a=n.partKey||n.part;
let i=r.parts.find(e=>e.key===a);
i||(i={key:a,title:n.part,units:[]},r.parts.push(i));
let o={};
try{
o=t===d?this.data:JSON.parse(safeStorageGet(n.dataKey,"{}"))||{};
}
catch{}
const c=o.progress||{},attempted=new Set((Array.isArray(c.attempted)?c.attempted:[]).map(Number)),reading="reading"===n.sectionKey,practical=reading?n.questions.filter(e=>"drill"!==e.kind):[],drills=reading?n.questions.filter(e=>"drill"===e.kind):[],l=reading?practical.filter(e=>attempted.has(Number(e.id))).length:Math.min(n.questions.length,Math.max(Number(c.index)||0,attempted.size));
i.units.push({key:t,title:n.topic,total:reading?practical.length:n.questions.length,studied:l,selected:t===d,practicalTotal:reading?practical.length:void 0,practicalStudied:reading?practical.filter(e=>attempted.has(Number(e.id))).length:void 0,drillTotal:reading?drills.length:void 0,drillStudied:reading?drills.filter(e=>attempted.has(Number(e.id))).length:void 0});
}return[...e.values()];}
part1Summary(){let e=0,t=0,n=0,s=0;for(const[r,a]of Object.entries(c)){
if("reading"===a.sectionKey)
continue;
e+=a.questions.length,t+=a.questions.reduce((e,t)=>e+(Array.isArray(t.choices)?t.choices.length:1),0),n+=a.vocab.length;
let i={};
try{
i=r===d?this.data:JSON.parse(safeStorageGet(a.dataKey,"{}"))||{};
}
catch{}
const o=i.progress||{},c=Array.isArray(o.attempted)?new Set(o.attempted.map(Number)).size:0;
s+=Math.min(a.questions.length,Math.max(c,Number(o.index)||0));
}return{questions:e,examples:t,words:n,studied:s};}
wordKey(e){try{
return this.app.getItemKey(e,"srs");
}
catch{
return getSRSKey(e,"srs");
}}
newWordItems(){return this.wordItems().filter(e=>!/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e.q||""))&&!this.app.srs.data[this.wordKey(e)]);}
learnedWordItems(){return this.wordItems().filter(e=>!/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e.q||""))&&!!this.app.srs.data[this.wordKey(e)]);}
dueLearnedWordItems(){const e=Date.now();return this.learnedWordItems().filter(t=>{const n=this.app.srs.data[this.wordKey(t)];return n&&Number(n.nextReviewDate||0)<=e;});}
question(e){return h.find(t=>Number(t.id)===Number(e));}
reviewBudget(){const current=IROHA_DAILY_20.unit(this);return current?IROHA_DAILY_20.examProgress(this,current.section,'review').remaining:0;}
dueQuestions(){const current=IROHA_DAILY_20.unit(this);return current?this.allDueQuestions().filter(row=>row.unit===current.key).slice(0,this.reviewBudget()).map(row=>[String(row.id),row.r]):[];}
questionStats(){const e=Object.values(this.data.qSrs||{});return{due:this.dueQuestions().length,active:e.length,budget:this.reviewBudget()};}
setHead(e,t){const n=document.getElementById("examHeadKicker"),s=document.getElementById("examHeadTitle");n&&(n.textContent=e),s&&(s.textContent=t);}
open(){const e=document.querySelector(".screen.active");this.stack=[],this.view="hub",e&&"screen-exam"===e.id||(this.app.pushNav(),this.app.switchScreen("exam")),this.render();}
go(e){"hub"===e?(this.stack=[],this.review=null,this.lessonOptions=null,this._rbHomeReview=!1):this.view!==e&&this.stack.push(this.view),this.view=e,this.render();}
back(){return this.review?.allUnits?(this.activateReviewUnit(this.review.originUnit),this.review=null,this.stack=[],this._rbHomeReview=!1,this.view="hub",void this.app.goBack()):this.stack.length?(this.view=this.stack.pop(),this.lessonOptions=null,this.review=null,void this.render()):void this.app.goBack();}
render(){return this.app.stopAllAudio(),"hub"===this.view?this.renderHub():"lesson"===this.view?this.renderLesson():"vocab"===this.view?this.renderVocab():"review"===this.view?this.renderReview():"wrong"===this.view?this.renderWrong():this.renderHub();}
renderHome(){const e=document.getElementById("rbExamTitle");e&&(e.textContent=`${u.part} · ${u.topic}`);}
renderHub(){this.setHead("실전 교재","실전 교재");const e=document.getElementById("examView"),t=this.data.progress,n=this.questionStats(),s=this.newWordItems().length,r=Math.min(Number(t.index)||0,h.length),a=Math.round(100*r/ h.length);e.innerHTML=`<section class="exam-card"><div class="exam-section-title"><div><small>PART 1 사진묘사</small><h2>학습 단원 선택</h2></div><span>${Object.keys(c).length}개 단원</span></div><div class="exam-row-actions">${Object.entries(c).map(([e,t])=>`<button class="exam-btn ${e===d?"primary":""}" onclick="app.exam.selectUnit('${e}')">${y(t.topic)} · ${t.questions.length}문항</button>`).join("")}</div></section><section class="exam-card exam-hero"><h2>${y(u.part)} · ${y(u.topic)}</h2><div class="exam-progress"><i style="width:${a}%"></i></div></section><section class="exam-metrics"><div class="exam-metric"><small>진도</small><b>${r}/${h.length}</b></div><div class="exam-metric"><small>신규 단어</small><b>${s}</b></div><div class="exam-metric"><small>현재 단원 복습</small><b>${n.due}</b></div></section><section class="exam-hub-actions"><button class="exam-action newwords ${s?"primary":""}" ${s?"":"disabled"} onclick="app.startExamNewWords()"><i>＋</i><b>신규 단어 학습${s?` · ${s}개` :""}</b><span>${s?"단어 뜻과 읽는 법 익히기":"현재 학습 설정에서 남은 신규 단어가 없어요"}</span></button><button class="exam-action primary" onclick="app.openExamLesson()"><i>→</i><b>이어하기</b><span>음성 → 빈칸 → 보기 선택</span></button><button class="exam-action" onclick="app.startExamReview()"><i>↻</i><b>오늘 복습</b><span>복습 문제</span></button><button class="exam-action" onclick="app.openExamVocab()"><i>□</i><b>단어장</b><span>${y(u.part)} · ${y(u.topic)}</span></button><button class="exam-action" onclick="app.openExamWrong()"><i>!</i><b>오답</b><span>실전 문제에서 놓친 항목</span></button></section>`,this.renderHome();}
selectUnit(e){if(c[e]&&e!==d){
this.save(),d=e,safeStorageSet(l,e),u=c[e],h=u.questions,m=u.vocab,p=u.dataKey;
try{
this.data=S(JSON.parse(safeStorageGet(p,"{}")));
}
catch{
this.data=S({});
}
this.lessonOptions=null,this.review=null,this.vocabQuery="",this.vocabFilter="all",this.save(),this.view="hub",this.render();
}}
randomQuestionOrder(e,t=[]){const n=e.slice();if(n.length<2)
return n;const s=new Map(h.map((e,t)=>[Number(e.id),t])),r=(t||[]).filter(e=>n.includes(e));let a=n.slice(),i=1/ 0;for(let e=0;e<24;e++){
const e=f(n),t=10*e.slice(1).reduce((t,n,r)=>t+(1===Math.abs(s.get(n)-s.get(e[r]))?1:0),0)+e.reduce((e,t,n)=>e+(r[n]===t?1:0),0);
if(t<i&&(a=e,i=t,0===t))
break;
}return a;}
startLesson(e=!1){e&&(this.data.progress={index:0,attempted:[]},this.save());const t=this.data.progress,n=Array.isArray(t.order)?t.order.slice():[],s=new Set((t.attempted||[]).map(Number));n.length||s.size||h.slice(0,t.index).forEach(e=>s.add(e.id));const r=h.filter(e=>s.has(e.id)).map(e=>e.id),a=h.filter(e=>!s.has(e.id)).map(e=>e.id);t.order=r.concat(this.randomQuestionOrder(a,n)),t.index=r.length,this.save(),this.lessonOptions=null,this.go("lesson");}
makeQOptions(e){const t=h.filter(t=>t.id!==e.id&&t.group===e.group&&t.answers.length===e.answers.length),n=h.filter(t=>t.id!==e.id&&t.answers.length===e.answers.length),s=[e];for(const e of f(t))
s.length<4&&!s.some(t=>b(t)===b(e))&&s.push(e);for(const[t,n]of(e.distractors||[]).entries())
s.length<4&&!s.some(e=>b(e)===b({answers:n}))&&s.push({id:`distractor-${e.id}-${t}`,answers:n});for(const e of f(n))
s.length<4&&!s.some(t=>b(t)===b(e))&&s.push(e);return{qid:e.id,options:f(s.slice(0,4)),answered:!1,selected:-1};}
speechRows(){return Object.values(c).flatMap(e=>e.questions.flatMap(e=>[{full:e.full,reading:e.reading},...(e.choices||[]).map(e=>({full:e.full,reading:e.reading}))]));}
_scheduleQuestionAudio(e){clearTimeout(this._autoAudioTimer);if(this.question(e)?.audioRef)return;const t=this.view,n=d,s=this._examAudioToken;this._autoAudioTimer=setTimeout(()=>{if(this._autoAudioTimer=null,document.hidden||!document.getElementById("screen-exam")?.classList.contains("active")||this.view!==t||d!==n||this._examAudioToken!==s)
return;const r="lesson"===t?this.question(this.data.progress.order?.[this.data.progress.index]||this.data.progress.index+1):"review"===t?this.question(this.review?.rows?.[this.review.idx]?.id):null,a="lesson"===t?this.lessonOptions?.answered:this.review?.current?.answered;r?.id!==e||a||this.speakQuestion(e);},3000);}
speakQuestion(e){if(clearTimeout(this._autoAudioTimer),document.hidden||!document.getElementById("screen-exam")?.classList.contains("active"))
return Promise.resolve({ok:!1,reason:"inactive"});const t=this.question(e);if(t?.audioRef)return IROHA_RECORDED_AUDIO.playStudy(t.audioRef,this.view);return t&&this.app.media.speak(t.tts||t.full||t.reading,0.72);}
renderLesson(){this.setHead(u.part,`${u.topic} · 문제`);const e=document.getElementById("examView"),t=this.data.progress;if(t.index>=h.length)
return void(e.innerHTML=`<section class="exam-card exam-complete"><div class="mark">✓</div><h2>완료</h2><p>${y(u.part)} · ${y(u.topic)}<br>복습일에 실전 복습으로 다시 나와요.</p><div class="exam-row-actions" style="margin-top:18px"><button class="exam-btn" onclick="app.exam.startLesson(true)">처음부터 다시</button><button class="exam-btn primary" onclick="app.exam.go('hub')">실전 교재로</button></div></section>`);const n=this.question(t.order?.[t.index])||h[t.index];this.lessonOptions&&this.lessonOptions.qid===n.id||(this.lessonOptions=this.makeQOptions(n));const s=this.lessonOptions,r=_(n,"full"),a=_(n,"reading");e.innerHTML=`<div class="exam-section-title"><div><h2>${y(u.topic)}</h2></div><span>${t.index+1} / ${h.length}</span></div><section class="exam-question-card"><div class="exam-q-meta"><span>${n.kind==='response'?y(n.prompt):'듣고 빈칸에 들어갈 표현을 고르세요'}</span><span>${s.options.length}지선다</span></div><button class="exam-audio" onclick="app.exam.speakQuestion(${n.id})" aria-label="문장 듣기">듣기</button><div class="exam-jp">${examMaskedFurigana(n,examListeningBlank(n))}</div><div class="exam-options">${s.options.map((e,t)=>`<button class="exam-choice" onclick="app.exam.chooseLesson(${t})"><span class="exam-choice-ja">${v(this.app,e)}</span></button>`).join("")}</div><div id="examLessonFeedback"></div></section>`,this._scheduleQuestionAudio(n.id);}
scheduleQuestion(id,quality){
 const key=String(id);
 this.data.qSrs[key]=nextExamSchedule(this.data.qSrs[key],quality,Date.now());
 this.save();
}
markReadingPracticeUnsure(unit,id,attemptAt){
 const book=c[unit],key=String(id);
 if(book?.sectionKey!=='reading'||!book.questions.some(q=>String(q.id)===key&&q.kind!=='drill')||
    !Number.isFinite(attemptAt)||attemptAt<=0||IROHA_STORAGE.status().unsaved)return false;
 const data=unit===d?this.data:JSON.parse(IROHA_STORAGE.getItem(book.dataKey)||'{}');
 const previous=data.qSrs?.[key];
 if(Number(previous?.practiceUnsureAt)>=attemptAt)return true;
 const record=nextExamSchedule(previous,2,Date.now());
 if(Number(previous?.next)>0)record.next=Math.min(previous.next,record.next);
 record.practiceUnsureAt=attemptAt;
 const qSrs={...data.qSrs,[key]:record};
 IROHA_STORAGE.setItem(book.dataKey,JSON.stringify({...data,qSrs}));
 if(IROHA_STORAGE.status().unsaved)return false;
 if(unit===d)this.data.qSrs=qSrs;
 return true;
}
chooseLesson(e){const t=this.data.progress,n=this.question(t.order?.[t.index])||h[t.index],s=this.lessonOptions;if(!n||!s||s.answered||!Number.isInteger(e)||!s.options[e])
return;this.app.stopAllAudio(),s.answered=!0,s.selected=e;const r=s.options[e],a=r&&r.id===n.id;if(document.querySelectorAll("#screen-exam .exam-choice").forEach((t,r)=>{t.disabled=!0,r===e&&t.classList.add(a?"correct":"wrong"),s.options[r].id===n.id&&t.classList.add("correct");}),this.scheduleQuestion(n.id,a?4:1),!a){
const e=this.data.wrong[String(n.id)]||{count:0};
e.count++,e.last=Date.now(),e.picked=b(r||{answers:[]}),this.data.wrong[String(n.id)]=e,this.save();
}t.attempted=Array.isArray(t.attempted)?t.attempted:[],t.attempted.includes(n.id)||t.attempted.push(n.id),this.save(),document.getElementById("examLessonFeedback").innerHTML=`<div class="exam-feedback ${a?"good":"bad"}"><div class="jp">${w(this.app,n.full,n.reading)}</div><div class="ko">${y(n.ko)}</div><div class="exam-row-actions">${a?`<button class="exam-btn warn" onclick="app.exam.markUnsure(${n.id},this)">헷갈렸음</button>` :""}${window.IROHA_REPLAY_POLICY?.canReplay(n)?`<button class="exam-btn exam-replay" data-listening-label="다시 듣기" onclick="app.exam.speakQuestion(${n.id})">다시 듣기</button>`:""}<button class="exam-btn primary" onclick="app.exam.nextLesson()">다음 문제</button></div></div>`;}
markUnsure(e,t){this.scheduleQuestion(e,2),t.disabled=!0,t.textContent="헷갈림 기록됨";}
nextLesson(){this.lessonOptions?.answered&&(this.data.progress.index=Math.min(h.length,(Number(this.data.progress.index)||0)+1),this.save(),this.lessonOptions=null,this.renderLesson());}
setVocabFilter(e){this.vocabFilter=e,this.renderVocab();}
toggleMeaning(e){e.classList.toggle("reveal"),e.setAttribute("aria-expanded",e.classList.contains("reveal")?"true":"false");}
renderVocab(){this.setHead("단어장","단어장");const e=document.getElementById("examView"),t=this.wordItems(),n=String(this.vocabQuery||"").normalize("NFKC").toLowerCase().replace(/\s+/g,""),s=this.vocabFilter||"all",r={ new:0,learning:1,settling:2,mastered:3},a=t.filter(e=>{const t=this.app.getMemoryState(e),a=!["house","office","shop","ads","station","reading-i-adj","traffic","road","street","reading-practice1","photo-practice024","photo-practice025","listening-question028","listening-question029","reading-na-past229","reading-na-connect230"].includes(d)&&/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e.q||"")),i=String([e.q,e.h,e.a,e._examVocab?.book].join(" ")).normalize("NFKC").toLowerCase().replace(/\s+/g,"");return("all"===s||!a&&t.level===r[s])&&(!n||i.includes(n));});e.innerHTML=`<div class="exam-section-title"><div><small>${y(u.part)}</small><h2>${y(u.topic)}</h2></div><span>${a.length} / ${t.length}개</span></div><section class="exam-vocab-tools"><input class="exam-vocab-search" value="${y(this.vocabQuery)}" placeholder="단어 · 읽기 · 뜻 검색" oninput="app.exam.vocabQuery=this.value;app.exam.renderVocabRowsOnly()"><div class="exam-vocab-filters">${[["all","전체"],["new","신규"],["learning","학습중"],["settling","정착"],["mastered","완료"]].map(([e,t])=>`<button class="${s===e?"active":""}" onclick="app.exam.setVocabFilter('${e}')">${t}</button>`).join("")}</div></section><section id="examVocabList" class="exam-vocab-list"></section>`,this.renderVocabRowsOnly();}
renderVocabRowsOnly(){const e=document.getElementById("examVocabList");if(!e)
return;const t=this.wordItems(),n=String(this.vocabQuery||"").normalize("NFKC").toLowerCase().replace(/\s+/g,""),s=this.vocabFilter||"all",r={ new:0,learning:1,settling:2,mastered:3},a=t.filter(e=>{const t=this.app.getMemoryState(e),a=!["house","office","shop","ads","station","reading-i-adj","traffic","road","street","reading-practice1","photo-practice024","photo-practice025","listening-question028","listening-question029","reading-na-past229","reading-na-connect230"].includes(d)&&/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e.q||"")),i=String([e.q,e.h,e.a,e._examVocab?.book].join(" ")).normalize("NFKC").toLowerCase().replace(/\s+/g,"");return("all"===s||!a&&t.level===r[s])&&(!n||i.includes(n));});e.innerHTML=a.length?a.map(e=>{const t=this.app.getMemoryState(e),n=e._examVocab||{},s=!["house","office","shop","ads","station","reading-i-adj","traffic","road","street","reading-practice1","photo-practice024","photo-practice025","listening-question028","listening-question029","reading-na-past229","reading-na-connect230"].includes(d)&&/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(String(e.q||"")),r=n.book&&n.book!==e.q?`<div class="exam-vocab-book">교재 표기 · <span class="exam-vocab-book-ja notranslate" lang="ja">${w(this.app,n.book,examBookReading(e.q,e.h,n.book,n.bookReading))}</span></div>` :"";return`<article class="exam-vocab-row"><div class="exam-vocab-top"><div><button type="button" class="exam-vocab-word lib-resource-speech" aria-label="일본어 듣기" onclick="app.media.speak(this.dataset.speech)" data-speech="${y(e.h||e.q)}"><span class="lib-japanese-text">${w(this.app,e.q,e.h)}</span><span class="lib-sound-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg></span></button><div class="exam-vocab-meaning"><button class="exam-vocab-mask" aria-expanded="false" onclick="app.exam.toggleMeaning(this)">${y(e.a)}</button></div>${r}</div><span class="exam-vocab-state ${s?"excluded":t.cls}">${s?"학습 제외":y(t.label)}</span></div></article>`;}).join(""):"<div class=\"exam-empty\">조건에 맞는 단어가 없습니다.</div>";}
activateReviewUnit(e){if(e!==d){
this.save(),d=e,safeStorageSet(l,e),u=c[e],h=u.questions,m=u.vocab,p=u.dataKey;
try{
this.data=S(JSON.parse(safeStorageGet(p,"{}")));
}
catch{
this.data=S({});
}
}}
restoreReviewUnitFromStorage(e){if(!c[e])
return false;d=e,u=c[e],h=u.questions,m=u.vocab,p=u.dataKey,this.data=S(JSON.parse(safeStorageGet(p,"{}")));return true;}
allDueQuestions(){const e=[],t=Date.now();g();for(const[n,s]of Object.entries(c)){
let r;
if(n===d)
r=this.data;
else
try{
r=JSON.parse(safeStorageGet(s.dataKey,"{}"))||{};
}
catch{
r={};
}
const a=1/ 0,i=Object.entries(r.qSrs||{}).filter(([e,n])=>n&&Number(n.next||0)<=t&&s.questions.some(t=>Number(t.id)===Number(e))).sort((e,t)=>Number(e[1].next)-Number(t[1].next)).slice(0,a);
e.push(...i.map(([e,t])=>({unit:n,id:Number(e),r:t})));
}return IROHA_DAILY_20.filterExamDue(this,e);}
startAllReview(){const e=IROHA_DAILY_20.filterExamDue(this,this.allDueQuestions(),true);if(!e.length)
return this.app.showToast("오늘 복습할 실전 문제가 없어요",1400);const t=f(e).sort((e,t)=>Number(e.r.next)-Number(t.r.next));this.review={rows:t.slice(0,IROHA_DAILY_20.allReviewLimit),idx:0,current:null,correct:0,wrong:0,wrongOnly:!1,allUnits:!0,originUnit:d},this.stack=[],this._rbHomeReview=!0,this.app.pushNav(),this.app.switchScreen("exam"),this.view="review",this.renderReview();}
startReview(){const e=this.reviewBudget(),t=this.dueQuestions(e);return e?t.length?(this.review={rows:f(t).slice(0,e).map(([e,t])=>({id:e,r:t})),idx:0,current:null,correct:0,wrong:0,wrongOnly:!1},void this.go("review")):this.app.showToast("오늘 복습할 실전 문제가 없어요",1400):this.app.showToast("오늘 실전 복습을 모두 마쳤어요",1500);}
renderReview(){const e=this.review;this.setHead(e&&e.wrongOnly?"오답 복습":"실전 복습",e&&e.wrongOnly?"오답 다시 풀기":"실전 문제 복습");const t=document.getElementById("examView");if(!e)
return this.startReview();if(e.idx>=e.rows.length)
return void(t.innerHTML=`<section class="exam-card exam-complete"><div class="mark">✓</div><h2>실전 복습 완료</h2><p>맞음 ${e.correct} · 놓침 ${e.wrong}</p><button class="exam-btn primary" style="margin-top:18px" onclick="app.exam.go('hub')">실전 교재로</button></section>`);const n=e.rows[e.idx];e.allUnits&&this.activateReviewUnit(n.unit);const s=this.question(n.id);if(!s)
return e.idx++,this.renderReview();e.current||(e.current={options:this.makeQOptions(s).options,answered:!1,selected:-1});const r=e.current,a=_(s,"full"),i=_(s,"reading");t.innerHTML=`<div class="exam-section-title"><div><small>실전 복습</small><h2>빈칸 청해</h2></div><span>${e.idx+1} / ${e.rows.length}</span></div><section class="exam-question-card"><button class="exam-audio" onclick="app.exam.speakQuestion(${s.id})" aria-label="문장 듣기">듣기</button><div class="exam-jp">${examMaskedFurigana(s,examListeningBlank(s))}</div><div class="exam-options">${r.options.map((e,t)=>`<button class="exam-choice" onclick="app.exam.chooseReview(${t})"><span class="exam-choice-ja">${v(this.app,e)}</span></button>`).join("")}</div><div id="examReviewFeedback"></div></section>`,r.answered?this.paintReview(s):this._scheduleQuestionAudio(s.id);}
chooseReview(e){if(!(this.review?.current&&this.review.rows?.[this.review.idx]&&Number.isInteger(e)&&this.review.current.options?.[e]))
return;const t=this.review,n=t.rows[t.idx],s=this.question(n.id),r=t.current;if(r.answered)
return;this.app.stopAllAudio();const a=r.options[e],i=a&&a.id===s.id;r.answered=!0,r.selected=e,i?t.correct++:t.wrong++,this.scheduleQuestion(s.id,i?4:1);if(!i){
if(u.sectionKey==="listening"){t.listeningMisses??=[];t.listeningMisses.push({unit:n.unit||d,id:s.id});}
const e=this.data.wrong[String(s.id)]||{count:0};
e.count++,e.last=Date.now(),this.data.wrong[String(s.id)]=e;
}this.save(),this.renderReview();}
paintReview(e){const t=this.review.current,n=t.options[t.selected],s=n&&n.id===e.id;document.querySelectorAll("#screen-exam .exam-choice").forEach((n,r)=>{n.disabled=!0,r===t.selected&&n.classList.add(s?"correct":"wrong"),t.options[r].id===e.id&&n.classList.add("correct");});const r=document.getElementById("examReviewFeedback");r&&(r.innerHTML=`<div class="exam-feedback ${s?"good":"bad"}"><div class="jp">${w(this.app,e.full,e.reading)}</div><div class="ko">${y(e.ko)}</div><div class="exam-row-actions"><button class="exam-btn primary" onclick="app.exam.nextReview()">다음 →</button></div></div>`);}
nextReview(){this.review?.current?.answered&&(this.review.idx++,this.review.current=null,this.renderReview());}
startWrongReview(){const e=Object.entries(this.data.wrong||{}).filter(([id,e])=>Number(e.count)>0&&!(u.sectionKey==="reading"&&this.question(id)?.kind==="drill")).sort((e,t)=>Number(t[1].last)-Number(e[1].last)).map(([e,t])=>({id:Number(e),r:t}));if(!e.length)
return this.app.showToast("풀지 않은 실전 오답이 없어요",1400);this.review={rows:f(e),idx:0,current:null,correct:0,wrong:0,wrongOnly:!0},this.go("review");}
renderWrong(){this.setHead("ERROR LOG","실전 오답");const e=document.getElementById("examView"),t=Object.entries(this.data.wrong||{}).filter(([id,e])=>Number(e.count)>0&&!(u.sectionKey==="reading"&&this.question(id)?.kind==="drill")).sort((e,t)=>Number(t[1].last)-Number(e[1].last));e.innerHTML=`<div class="exam-section-title"><div><small>RECOVERY</small><h2>오답</h2></div><span>${t.length}개</span></div>${t.length?`<button type="button" class="exam-btn primary" style="width:100%;margin:0 0 12px" onclick="app.exam.startWrongReview()">오답 다시 풀기 · ${t.length}개</button>` :""}<section class="exam-wrong-list">${t.length?t.map(([e,t])=>{const n=this.question(e);return n?`<article class="exam-wrong-row"><small>${e}번 · ${t.count}회</small><b>${w(this.app,n.full,n.reading)}</b><span>${y(n.ko)}</span></article>` :"";}).join(""):"<div class=\"exam-empty\">현재 남아 있는 실전 오답이 없습니다.</div>"}</section>`;}
refresh(){document.getElementById("screen-exam")?.classList.contains("active")&&this.render(),this.renderHome();}
}(window.app),window.app.exam.renderHome());})(),(()=>{
"use strict";
const e={plan:"jp_rebuild_daily_plan_v1",catalog:"jp_exam_new_catalog_v3",pending:"jp_rebuild_pending_new_v1",inventory:"jp_rebuild_word_inventory_v1",sources:"jp_new_word_sources_v1",actual:"jp_daily_new_actual_v1",log:"jp_new_word_learning_log_v1"},t=e=>[...new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean))],n=(e=Date.now())=>{const t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;},s=(e,t)=>{try{
return JSON.parse(IROHA_STORAGE.getItem(e)||"null")??t;
}
catch{
return t;
}},r=(e,t)=>{const n=JSON.stringify(t);IROHA_STORAGE.getItem(e)!==n&&IROHA_STORAGE.setItem(e,n);},a=e=>document.getElementById(e),i=(e,t)=>{const n=a(e),s=String(t);n&&n.textContent!==s&&(n.textContent=s);},o=(e,t,n)=>{e&&e.getAttribute(t)!==String(n)&&e.setAttribute(t,String(n));},c=new Map;
let l,d=null,u=null,h="",m="";
const p=(e,t)=>"function"==typeof e.hasWordStudyRecord?e.hasWordStudyRecord(t):!!e.srs.data[t];
function g(e,t){if(d&&d.app===e)
return t();const n=d;d={app:e,values:new Map};try{
return t();
}
finally{
d=n;
}}
function y(e,t){return d?(d.values.has(e)||d.values.set(e,t()),d.values.get(e)):t();}
let wordMapCache=null;
function f(e,t){return y("map:"+t,()=>{
if("dailycontext"===t)return e._rbMap(e._rbContextItems().filter(q=>IROHA_LEARNING_SCOPE.allowed(q)));
const rows=e._rbCombinedWords(),scope=IROHA_STORAGE.getItem("jp_learning_scope_v1"),key=e.getItemKey,canonical=e._v17CanonicalKey,allowed=IROHA_LEARNING_SCOPE.allowed,map=e._rbMap;
if(!wordMapCache||wordMapCache.app!==e||wordMapCache.rows!==rows||wordMapCache.scope!==scope||wordMapCache.key!==key||wordMapCache.canonical!==canonical||wordMapCache.allowed!==allowed||wordMapCache.map!==map)
wordMapCache={app:e,rows,scope,key,canonical,allowed,map,value:e._rbMap(rows.filter(q=>allowed(q)))};
return new Map(wordMapCache.value);
});}
const b=(e,t)=>e._v17CanonicalKey?e._v17CanonicalKey(t):String(t),w=(e,n,s)=>t(n).map(t=>b(e,t)).filter(e=>s.has(e));
function v(){return y("grammar",()=>I.getGrammar?I.getGrammar():{plan:null,audit:{remaining:0,totalQuestions:0,done:!0}});}
function _(a){return y("plan",()=>{
/* Prevent startup's temporary 1,421-item map from writing into the saved
   1,353-item daily plan. Reconcile only after final curriculum initialization. */
if(window.IROHA_HOME_BOOT_PENDING){
  const stored=s(e.plan,null),known=s(e.inventory,null);
  if(stored?.date===n()&&Array.isArray(known?.keys)){
    const live=f(a,"dailyword"),expected=new Set(known.keys);
    if(live.size!==expected.size||[...live.keys()].some(key=>!expected.has(key)))return stored;
  }
}
const i=n(),o=Date.now(),c=s(e.plan,null),l=c?.date===i,d=l?{...c}:{version:1,date:i,reviewKeys:[],reviewAnswered:[],newKeys:[],newAnswered:[],contextKeys:[],contextAnswered:[],contextDone:!1,extraKeys:[],extraAnswered:[],extraSeenKeys:[],extraRuns:0},h=f(a,"dailyword"),m=f(a,"dailycontext"),g=[...h.keys()],_=e=>w(a,e,h),S=new Date(o);S.setHours(12,0,0,0),S.setDate(S.getDate()-1);const x=_(s(e.log,{})[n(S.getTime())]).filter(e=>a.srs.data[e]&&Number(a.srs.data[e].nextReviewDate||0)<=o),k=y("due",()=>a._rbDueWordRows?.(o)||[]),A=new Set(k.map(e=>e.key)),I=new Set(k.filter(e=>[1,2].includes(Number(a.srs.data[e.key]?.lastQuality))&&n(Number(a.srs.data[e.key]?.lastReviewAt)||0)===i).map(e=>e.key)),E=_(d.reviewKeys).filter(e=>IROHA_REVIEW_POLICY.checkedInMasteredToday(a.srs.data[e])),C=_([...(d.reviewAnswered||[]),..._(d.reviewKeys).filter(e=>n(Number(a.srs.data[e]?.lastReviewAt)||0)===i),...E]).filter(e=>!I.has(e)),N=new Set(C),T=new Set(x),j=_(d.reviewSessionKeys?.length?d.reviewSessionKeys:d.reviewKeys).filter(e=>A.has(e)||N.has(e)||T.has(e)),M=k.slice().sort((e,t)=>Number(t.missed)-Number(e.missed)||t.score-e.score||e.next-t.next||e.key.localeCompare(t.key,"ja"));(()=>{
const policy=window.IROHA_DAILY_PLAN_V2;
const completed=t([...(d.reviewAnswered||[]),...C,..._(d.reviewKeys).filter(key=>Number(a.srs.data[key]?.lastReviewAt)>0&&n(Number(a.srs.data[key].lastReviewAt))===i)]);
const candidates=t([...x,...j,...M.map(row=>row.key)]).filter(key=>A.has(key)||completed.includes(key)).map(key=>({key,group:String(h.get(key)?.ch||h.get(key)?._examUnit||"other")}));
const previous=d.dailyReviewCapVersion==="fixed40-v1"?{day:i,keys:_(d.reviewKeys)}:null;
const fixed=policy.fixed({previous,day:i,cap:policy.LIMITS.word,candidates,completed});
d.reviewKeys=fixed.keys.filter(key=>h.has(key));d.reviewAnswered=fixed.completed.filter(key=>d.reviewKeys.includes(key));d.reviewDone=d.reviewKeys.every(key=>d.reviewAnswered.includes(key));
d.reviewSessionStarted=true;d.reviewSessionKeys=d.reviewKeys.slice();d.recallPlanVersion=10;d.dailyReviewCapVersion="fixed40-v1";
})(),d.wordPolicyVersion=16,d.wordQueueVersion=18,d.wordCombinedVersion=23;const O=function(a){const i=a.exam?.allWordItems;if(!a._v17CanonicalKey)
return{value:s(e.catalog,{cohortKeys:[],focusDate:"",units:{}})};if(u?.app===a&&u.source===i)
return u;const o=a.exam?.allWordItems?.()||[],c={},l=e=>String(e||"").replace(/\s+/g,"").normalize("NFKC"),d=e=>{const t=l(e.q),n=l(e.h),s="二人乗り"===t&&"ふたりのり"===n?"2인승":"押す"===t&&"おす"===n?"누르다":l(e.a||e.m);return`${e._examUnit||""}${e.q||""}${e.h||""}${s}`;};for(const e of o)
e._examUnit&&e.q&&(c[e._examUnit]||=[]).push(d(e));const h=s(e.catalog,null),m=s("jp_exam_new_catalog_v2",null),g=s("jp_exam_new_catalog_v1",null),y=h||m,f=y?.units||g?.units,w=n();let v=t(y?.cohortKeys).map(e=>b(a,e)),_=String(y?.focusDate||"");!h&&m&&_&&(v=v.filter(e=>{const t=Date.parse(a.srs.data[e]?.lastStudied||"");return!t||n(t)>=_;}));const S=[];if(f)
for(const e of o){
const t=new Set(f[e._examUnit]||[]),n=`${e._examUnit||""}${e.q||""}${e.h||""}`;
t.has(d(e))||t.has(n)||[...t].some(x=>x.startsWith(n+"\x01"))||S.push(e);
}if(!h&&!m){
f&&!Object.hasOwn(f,"house")||S.push(...o.filter(e=>["house","office","shop","ads","station","reading-i-adj","traffic","road","street","reading-practice1","photo-practice024","photo-practice025"].includes(e._examUnit)));
for(const e of t(g?.active)){
const t=o.find(t=>d(t)===e||`${t._examUnit||""}${t.q||""}${t.h||""}` ===e);
t&&S.push(t);
}
}const x=t(S.filter(e=>!e._examVocab?.reuse).map(e=>b(a,a.getItemKey(e,"srs"))).filter(e=>!p(a,e)));x.length&&(v=_===w?t([...v,...x]):x,_=w);const k=new Set(o.map(e=>a.getItemKey(e,"srs")));v=v.filter(e=>k.has(e));const A={version:3,units:c,cohortKeys:v,focusDate:_};return r(e.catalog,A),u={app:a,source:i,value:A};}(a).value,R=s(e.sources,null),q=s(e.inventory,null)||s("jp_content_inventory_v1",null),D=new Set(t(R?.keys||q?.keys||g).map(e=>b(a,e))),$=new Set(_([...s(e.pending,[]),...(R?.pendingKeys||[]),...(d.newKeys||[])]).filter(e=>!p(a,e)));for(const key of g)
if((!D.has(key)||h.get(key)?.studyId?.startsWith("st-grammar-prerequisite-"))&&!p(a,key))
$.add(key);for(const e of s("jp_fresh_content_batches_v1",{}).batches||[])
for(const t of e.items||[])
"word"!==t?.type||t.done?.d0||!h.has(b(a,t.key))||p(a,b(a,t.key))||$.add(b(a,t.key));const L=O.focusDate===i?_(O.cohortKeys):[],B=s(e.actual,null),H=s(e.log,{}),K=_([...(B?.date===i?B.keys:[]),...(H[i]||[])]).filter(e=>p(a,e)),P=new Set(K);for(const e of _(d.newKeys)){
const t=Number(a.srs.data[e]?.firstLearnedAt);
p(a,e)&&t&&n(t)===i&&P.add(e);
}const F=t([...L,...(l?_(d.newKeys):[]),...$]);d.newKeys=t([...F.filter(e=>!p(a,e)),...P]),d.newAnswered=d.newKeys.filter(e=>P.has(e)),d.newDone=d.newKeys.length===d.newAnswered.length,d.newPlanUnifiedVersion=2;const W=d.newKeys.filter(e=>!P.has(e));if(r(e.pending,W),r(e.sources,{version:1,keys:g,pendingKeys:W}),q&&JSON.stringify(q.keys)===JSON.stringify(g)||r(e.inventory,{version:1,updatedAt:o,keys:g}),window.IROHA_SRS_V44)
window.IROHA_SRS_V44.contextPlan(a,d,m);
else{
if(d.contextKeys=w(a,d.contextKeys,m).slice(0,20),35!==d.contextPolicyVersion&&window.IROHA_CONTEXT_TASK){
const e=new Set(d.contextAnswered||[]);
d.contextKeys=d.contextKeys.filter(t=>e.has(t)||IROHA_CONTEXT_LEVEL(m.get(t))>0),d.contextPolicyVersion=35;
}
if(d.contextAnswered=w(a,d.contextAnswered,m).filter(e=>d.contextKeys.includes(e)),l&&(550===d.contextCurriculumVersion||d.contextDone||d.contextAnswered.length)||(d.contextKeys=a._rbSelectContextKeys(20),d.contextAnswered=[]),!d.contextDone&&d.contextKeys.length<20)
for(const e of a._rbSelectContextKeys(20))
!d.contextKeys.includes(e)&&d.contextKeys.length<20&&d.contextKeys.push(e);
d.contextDone=d.contextKeys.length===d.contextAnswered.length,d.contextCurriculumVersion=550;
}d.extraKeys=_(d.extraKeys).filter(e=>a.srs.data[e]),d.extraAnswered=_(d.extraAnswered).filter(e=>d.extraKeys.includes(e)),d.extraSeenKeys=_(d.extraSeenKeys),d.extraRuns=Math.max(0,Number(d.extraRuns)||0),d.extraDone=false,d.freeReviewVersion=30;const V=v().plan;return V&&(d.conjKeys=V.items.map(e=>e.key),d.conjAnswered=V.items.filter(e=>V.progress[e.key].done>=V.progress[e.key].total).map(e=>e.key),d.conjDone=V.done),a._rbSavePlan(d),d;});}
function S(e){return g(e,()=>y("summary",()=>{const n=_(e),s=(s,r,a)=>{const i=f(e,s),o=t(n[r]).filter(e=>i.has(e)),c=new Set(t(n[a])),l=o.filter(e=>!c.has(e));return{assigned:o.length,answered:o.length-l.length,remaining:l,done:!l.length};},r=s("dailyword","reviewKeys","reviewAnswered"),a=s("dailynew","newKeys","newAnswered"),i=s("dailycontext","contextKeys","contextAnswered"),o=v().audit,c=e.exam?.allDueQuestions?.()||[],l=((e,n,s)=>IROHA_DAILY_20.examSummary(e.exam,s))(e,n,c),d=y("wrong",()=>e.getReviewableWrongNoteItems?.()||[]),u={runs:n.extraRuns,remainingRuns:1,activeQuestions:n.extraKeys.filter(e=>!n.extraAnswered.includes(e)).length},h=e._masteredCheckProgress?.()||{assigned:0,answered:0,remaining:[],failed:0,done:!0};return(window.IROHA_SRS_V44?.homeSummary||(e=>e))({date:n.date,word:r,newlyAdded:a,context:i,grammar:o,exam:l,wrong:e.unifiedWrongSummary?e.unifiedWrongSummary(d).ready:d.length,free:u,mastered:h,...window.IROHA_REQUIRED_DAY.compute({word:r,newlyAdded:a,exam:l})});}));}
function x(e,t){let n=a("irohaMainWrongCard");if(!n){
const e=document.querySelector("#screen-zen .rb-daily-panel:not(.rb-exam-panel) .rb-task-list");
if(!e)
return t||[];
n=document.createElement("section"),n.id="irohaMainWrongCard",n.className="rb-panel",e.appendChild(n);
}t=t||e.getReviewableWrongNoteItems?.()||[];const s=e.unifiedWrongSummary?.(t)||{ready:t.length,total:t.length,reserved:0},r=s.ready,i=r+":"+s.total;return n.hidden=!s.total,n.classList.toggle("iroha-wrong-empty",!r),n.dataset.count===i&&n.querySelector(".rb-task-copy")||(n.dataset.count=i,n.innerHTML=`<button class="rb-task iroha-wrong-btn" type="button" onclick="app.startWrongNote()" ${r?"":"disabled"} aria-label="오답 복습 ${r}문제"><span class="rb-task-state" aria-hidden="true">!</span><span class="rb-task-copy"><b>오답 복습</b><small>${r?"지금 복습할 오답 "+r+"개":"지금 복습할 오답이 없어요."}</small></span><strong>${r||"완료"}</strong><i aria-hidden="true">›</i></button>`),t;}
function k(e,t,n,s,r,c,l){const d=a(e);d&&(d.classList.toggle("done",c),d.disabled!==c&&(d.disabled=c),d.dataset.remaining!==String(r)&&(d.dataset.remaining=String(r)),o(d,"aria-disabled",c),i(t,c?"완료":r),i(n,l),i(s,c?"✓":"○"));}
function A(e){return g(e,()=>{const t=S(e);_(e);k("rbWordReviewBtn","rbWordReviewCount","rbWordReviewSub","rbWordReviewState",t.word.remaining.length,t.word.done,t.word.assigned?`오늘 ${t.word.answered} / ${t.word.assigned}개 완료 · ${t.word.remaining.length}개 남음` :"오늘 복습할 단어가 없어요"),k("rbMasteredCheckBtn","rbMasteredCheckCount","rbMasteredCheckSub","rbMasteredCheckState",t.mastered.remaining.length,t.mastered.done,t.mastered.assigned?`${t.mastered.answered} / ${t.mastered.assigned}개 점검 · 하루 최대 30개` :"점검할 장기 단어가 없어요"),t.mastered.assigned||(i("rbMasteredCheckCount","없음"),i("rbMasteredCheckState","—"),a("rbMasteredCheckBtn")?.classList.remove("done")),o(a("rbMasteredCheckBtn"),"aria-label",`장기 단어 점검 ${t.mastered.remaining.length}개 남음 · 하루 최대 30개`);const d=`오늘 단어 복습 ${t.word.remaining.length}개 남음 · ${t.word.assigned}개 중 ${t.word.answered}개 완료`;o(a("rbWordReviewBtn"),"aria-label",d),o(a("rbWordReviewCount"),"aria-label",d),k("rbNewWordsBtn","rbNewWordsCount","rbNewWordsSub","rbNewWordsState",t.newlyAdded.remaining.length,t.newlyAdded.done,t.newlyAdded.assigned?`오늘 ${t.newlyAdded.answered} / ${t.newlyAdded.assigned}개 완료 · ${t.newlyAdded.remaining.length}개 남음` :"추가된 신규 단어 없음"),t.newlyAdded.assigned||(a("rbNewWordsBtn").classList.remove("done"),i("rbNewWordsCount","없음"),i("rbNewWordsState","—")),o(a("rbNewWordsBtn"),"aria-label",`추가된 신규 단어 ${t.newlyAdded.remaining.length}개 남음`);e.renderExamHome?.(t.exam);const u={people:"PART 1 · 사람",animals:"PART 1 · 동물",house:"PART 1 · 집안",office:"PART 1 · 사무실",station:"PART 1 · 역내",photo2:"사진묘사",photo3:"실전문제"},p=IROHA_STORAGE.getItem("jp_exam_active_unit_v1")||"people";i("rbExamTitle",u[p]||u.people),o(a("rbExamHubHomeBtn"),"aria-label",`실전 교재 ${u[p]||u.people} 단원 선택`);const g=a("rbExtraBtn");g&&(g.classList.toggle("done",!t.free.remainingRuns),g.classList.toggle("limit-reached",!t.free.remainingRuns),g.disabled=!t.free.remainingRuns,g.dataset.remaining=String(t.free.remainingRuns),o(g,"aria-disabled",g.disabled),i("rbExtraCount",t.free.remainingRuns?`회당 최대 30개` :"완료"),i("rbExtraSub",t.free.remainingRuns?`오늘 ${t.free.remainingRuns}회 남음` :"추가 복습 완료")),x(e,y("wrong",()=>e.getReviewableWrongNoteItems?.()||[]));const b=t.requiredDone?100:Math.min(99,t.requiredTotal?Math.floor(t.requiredAnswered/ t.requiredTotal*100):0);i("rbDailyPercent",t.requiredDone?"완료":b+"%");const w=a("rbDailyBar");w&&(w.style.width=b+"%");const v=a("rbDailyComplete");v&&(v.hidden=!t.requiredDone);const A=[n(),IROHA_GRAMMAR_VOCAB_V16.signature(),IROHA_STORAGE.getItem("jp_weekly_recall_stats_v1")].join("|");if(h!==A){
h=A;
for(const e of c.values())
e();
}const homeNavScreen=document.querySelector(".screen.active")?.id;if(homeNavScreen==="screen-zen"||homeNavScreen==="screen-practice")
e.syncTopNav(homeNavScreen==="screen-practice"?"practice":"zen");window.IROHA_PRODUCT_V35?.render(t);const I=[t.word.remaining.length,t.newlyAdded.remaining.length,t.exam.all,t.exam.listening?.all,t.exam.reading?.all,t.wrong,t.free.remainingRuns,IROHA_STORAGE.status().unsaved].join("|");return I!==m&&(m=I,window.IROHA_PRODUCT_V35?.syncNextTask(t)),function(e,t){clearTimeout(l);const s=Date.now(),r=new Date(s);r.setHours(24,0,0,0);let i=r.getTime();for(const a of t.keys()){
const t=e.srs.data[a],o=Number(t?.nextReviewDate),c=Number(t?.lastReviewAt);
1===Number(t?.lastQuality)&&c&&n(c)===n()&&o>s&&o<r.getTime()&&(i=Math.min(i,o));
}l=setTimeout(()=>{l=null,a("screen-zen")?.classList.contains("active")&&e.renderZenHome();},Math.max(1e3,i-s+1e3));}(e,f(e,"dailyword")),t;});}
const homeAfterRender=new Map;
let homeRendering=false;
function renderHome(){if(window.IROHA_HOME_BOOT_PENDING||window.IROHA_STARTUP_RECORDS?.pending()||homeRendering)
return;homeRendering=true;try{
const summary=A(this);
for(const afterRender of homeAfterRender.values())
afterRender.call(this,summary);
return summary;
}
finally{
homeRendering=false;
}}
const I=window.IROHA_HOME_V17={ensure:e=>g(e,()=>_(e)),summary:S,render:A,syncWrong:x,activate:function(i){I.ready=!0;for(const t of Object.values(e))
IROHA_BACKUP_JSON_KEYS.add(t);const l=Object.getPrototypeOf(i);(l["_rbEnsurePlan"]=function(){return g(this,()=>_(this));}),(l["_rbItemMapForKind"]=function(e){return f(this,e);}),(l["getStudySummary"]=function(){return S(this);}),(l["_rbStudyCounts"]=function(){const e=S(this);return{word:e.word,exam:e.exam};});IROHA_GRADE_HOOKS.add("daily-new-progress",{around(next,a){
const i=this.state?.sessionKind,o=Number(this.state?.idx)||0,c=this.state?.queue?.[o],l=c&&this.getItemKey(c,"srs"),u=(next(a));if("dailynew"===i&&l&&this.state.idx>o&&!IROHA_STORAGE.status().unsaved){
const a=s(e.actual,null),i=n(),o=a?.date===i?t(a.keys):[];
r(e.actual,{version:1,date:i,keys:t([...o,l]),updatedAt:Date.now()}),this._rbEnsurePlan();
}return u;}}),(i["renderZenHome"]=l["renderZenHome"]=renderHome);const u=a("screen-zen"),h=a("irohaMainWrongCard"),m=u.querySelector(".rb-daily-panel:not(.rb-exam-panel) .rb-task-list");h&&m&&h.parentElement!==m&&m.appendChild(h);const p=u.querySelector(".rb-exam-panel");!p||p.contains(a("rbExamReviewHomeBtn"))||p.contains(a("rbExamHubHomeBtn"))||p.remove();const b=window.IROHA_GRAMMAR_VOCAB_V16,w=i.getReviewableWrongNoteItems;(IROHA_COMMANDS.register(i,"getReviewableWrongNoteItems","feature:079-iroha_home_v17.js:32",function(){
return b.refresh(),(w.apply(this,arguments)).filter(e=>!e._gmKey||b.eligible(e));},undefined,{name:"",length:0}));for(const e of c.values())
e();},map:f,addView:(e,t)=>c.set(e,t),addAfterRender(name,callback){if(homeAfterRender.has(name)||typeof callback!=="function")
throw new Error("홈 갱신 단계 등록을 확인해 주세요.");homeAfterRender.set(name,callback);}};
})(),(()=>{if(window.__irohaRebuildV2Installed)
return;window.__irohaRebuildV2Installed=!0;const e=AppController.prototype,t={inventory:"jp_rebuild_word_inventory_v1",pending:"jp_rebuild_pending_new_v1",plan:"jp_rebuild_daily_plan_v1",sessions:"jp_rebuild_sessions_v1"},n=new Set(["dailyword","dailynew","dailycontext","extra50"]),s=(e,t)=>{try{
const n=JSON.parse(safeStorageGet(e,"")||"");
return null==n?t:n;
}
catch{
return t;
}},r=(e,t)=>safeStorageSet(e,JSON.stringify(t)),a=e=>[...new Set((e||[]).map(String).filter(Boolean))],i=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;},o=(e,t)=>{const n=document.getElementById(e);n&&(n.textContent=String(t));};void 0!==IROHA_BACKUP_JSON_KEYS&&Object.values(t).forEach(e=>IROHA_BACKUP_JSON_KEYS.add(e)),(e["syncTopNav"]=function(e){const t={zen:["학습","오늘"],practice:["학습","교재·자료"]}[e];t&&(o("topNavKicker",t[0]),o("topNavTitle",t[1]));}),(e["updateDashboard"]=function(){const e=document.getElementById("screen-zen");e&&e.classList.contains("active")&&this.renderZenHome();}),(e["_rbCoreWordItems"]=function(){const e=[],t=new Set,n=(void 0!==IROHA_IDENTITY&&IROHA_IDENTITY.allCoreItems?IROHA_IDENTITY.allCoreItems():[])||[];for(const s of n){
if(!s||"word"!==s.type)
continue;
const n=String(s.k||s.q||"").trim(),r=String(s.m||s.a||"").trim();
if(!n||!r)
continue;
const a={type:"word",ch:Number(s.ch)||0,q:n,h:s.h||"",a:r,m:r,raw:s,contentId:s.contentId||"",studyId:s.studyId||"",_qmode:"srs"};
let i="";
try{
i=this.getItemKey(a,"srs");
}
catch{}
i&&!t.has(i)&&(t.add(i),e.push(a));
}return e;}),(e["_rbContextItems"]=function(){const e=this.activeChapters&&this.activeChapters.size?[...this.activeChapters]:CoreDB.chapters;return(this.getUnifiedPool(e)||[]).filter(e=>e&&["sentence","dialogue"].includes(e.type)).map(e=>Object.assign({},e,{_qmode:"srs"}));}),(e["_rbMap"]=function(e){const t=new Map;for(const n of e||[]){
let e="";
try{
e=this.getItemKey(n,"srs");
}
catch{}
e&&!t.has(e)&&t.set(e,n);
}return t;}),(e["_rbCombinedWords"]=function(){const e=this.exam,t=e&&(e.allWordItems||e.wordItems),n=this._rbWordCache;if(n&&n.exam===e&&n.source===t)
return n.rows;const s=[],r=new Map,a=e=>{let t="";try{
t=this.getItemKey(e,"srs");
}
catch{}if(!t)
return;const i=r.get(t);if(i===undefined){
r.set(t,s.length),s.push(Object.assign({},e,{_qmode:"srs"}));
}
else if(!/[一-龯]/.test(s[i].q||"")&&/[一-龯]/.test(e.q||""))
s[i]=Object.assign({},e,{_qmode:"srs"});};this._rbCoreWordItems().forEach(a),this.exam&&"function"==typeof this.exam.allWordItems?this.exam.allWordItems().forEach(a):this.exam&&"function"==typeof this.exam.wordItems&&this.exam.wordItems().forEach(a);const i={exam:e,source:t,rows:s};return this._rbWordCache=i,s;}),(e["_rbRefreshInventory"]=function(){const e=[...this._rbMap(this._rbCombinedWords().filter(e=>this._rbIsReviewWord(e))).keys()],n=new Set(e),i=s(t.inventory,null),o=s("jp_content_inventory_v1",null),c=i&&Array.isArray(i.keys)?i.keys:o&&Array.isArray(o.keys)?o.keys:e,l=new Set(a(s(t.pending,[]))),d=s("jp_new_word_sources_v1",null)?.keys||[],u=new Set([...c,...d].map(String));for(const t of e)
u.has(t)||this.srs.data[t]||l.add(t);const h=s("jp_fresh_content_batches_v1",{});for(const e of h&&Array.isArray(h.batches)?h.batches:[])
for(const t of e&&Array.isArray(e.items)?e.items:[])
!(t&&"word"===t.type&&t.key&&n.has(String(t.key)))||t.done&&t.done.d0||this.srs.data[String(t.key)]||l.add(String(t.key));const m=[...l].filter(e=>n.has(e)&&!this.srs.data[e]);return r(t.pending,m),r(t.inventory,{version:1,updatedAt:Date.now(),keys:e}),m;}),(e["_rbWordScore"]=function(e){let t="";try{
t=this.getItemKey(e,"srs");
}
catch{}const n=t&&this.srs.data[t];if(!n)
return-1/ 0;const s=Date.now(),r=Number(n.nextReviewDate)||0,a=Date.parse(n.lastStudied||n.lastReviewAt||0)||Number(n.lastReviewAt)||0,i=Number(n.lastQuality)||0,o=Number(n.lapses)||0,c=Number(n.interval)||0,l=Number(n.reps)||0;let d=0;return r&&r<=s?d+=12e4+Math.min(3e4,40*Math.max(0,(s-r) / 36e5)):r&&(d+=Math.max(0,12e3-(r-s) / 36e5*160)),i>0&&i<3&&(d+=38e3),o&&(d+=Math.min(18e3,1800*o)),d+=Math.max(0,7e3-180*c)+Math.max(0,3e3-500*l),a&&(d+=Math.min(5e3,(s-a) / 864e5*90)),d;}),(e["_rbIsReviewWord"]=function(e){const t=String(e&&(e.q||e.k)||"").trim();return!!t&&!("function"==typeof this._containsKatakana?this._containsKatakana(t):/[\u30A1-\u30FA\u30FD-\u30FF\uFF66-\uFF9D]/.test(t));}),(e["_rbSelectWordKeys"]=function(e=50,t=[]){const n=new Set(t||[]),s=[];for(const e of this._rbCombinedWords()){
if(!this._rbIsReviewWord(e))
continue;
const t=this.getItemKey(e,"srs");
t&&this.srs.data[t]&&!n.has(t)&&s.push({key:t,item:e,score:this._rbWordScore(e)});
}return s.sort((e,t)=>t.score-e.score||String(e.item.q).localeCompare(String(t.item.q),"ja")),s.slice(0,e).map(e=>e.key);}),(e["_rbSelectContextKeys"]=function(e=30){const t=Date.now(),n=[];for(const e of this._rbContextItems()){
const s=this.getItemKey(e,"srs"),r=this.srs.data[s];
let a=0;
if(r){
const e=Number(r.nextReviewDate)||0,n=Number(r.lastQuality)||0;
e&&e<=t&&(a+=5e4+Math.min(12e3,(t-e) / 36e5*20)),n>0&&n<3&&(a+=18e3),a+=Math.max(0,4e3-100*(Number(r.interval)||0));
}
else
a-=12e3;
n.push({key:s,score:a,item:e});
}return n.sort((e,t)=>t.score-e.score||Number(e.item.ch||0)-Number(t.item.ch||0)),n.slice(0,Math.min(e,n.length)).map(e=>e.key);}),(e["_rbEnsurePlan"]=function(){return IROHA_HOME_V17.ensure(this);}),(e["_rbSavePlan"]=function(e){const n=JSON.stringify(e);return safeStorageGet(t.plan,null)!==n&&safeStorageSet(t.plan,n),e;}),(e["_rbSessions"]=function(){const e=s(t.sessions,{});return e&&"object"==typeof e&&!Array.isArray(e)?e:{};}),(e["_rbClearSession"]=function(e){const n=this._rbSessions();delete n[e],r(t.sessions,n);}),(e["_rbSaveActiveSession"]=function(){/* Evaluated keys already persist in the DB daily plan. */}),(e["_rbItemMapForKind"]=function(e){if("dailycontext"===e)
return this._rbMap(this._rbContextItems());const t=this._rbCombinedWords();return"dailyword"===e||"extra50"===e?this._rbMap(t.filter(e=>this._rbIsReviewWord(e))):this._rbMap(t);}),(e["_rbStartRoutine"]=function(e,t,n){const s=new Set((n||[]).map(String)),r=this._rbItemMapForKind(e),i=a(t).map(String).filter(e=>!s.has(e)).map(e=>r.get(e)).filter(Boolean).map(e=>Object.assign({},e,{_qmode:"srs"}));if(!i.length||0>=i.length){
const t=this._rbEnsurePlan();
return"dailyword"===e&&(t.reviewDone=!0),"dailynew"===e&&(t.newDone=!0),"dailycontext"===e&&(t.contextDone=!0),"extra50"===e&&(t.extraDone=!0),this._rbSavePlan(t),this._rbClearSession(e),this.renderZenHome(),this.showToast("이 학습은 오늘 완료했어요",1300),!1;
}return this.state.sessionKind=e,this.state.mode="srs",this.state.baseMode=null,this.state.fromWrongNote=!1,this.state.queue=i,this.state.idx=0,this.state.progressPct=0/ Math.max(1,i.length)*100,this.isEvaluating=!1,this.pushNav(),this.switchScreen("study"),this._rbSaveActiveSession(),this.loadQuestion(),!0;}),(e["startDailyNewWords"]=function(){const e=this._rbEnsurePlan();return e.newDone?this.showToast("오늘 신규 단어는 모두 확인했어요",1200):this._rbStartRoutine("dailynew",e.newKeys.filter(e=>!this.hasWordStudyRecord(e)),e.newAnswered);}),(e["_rbGrammarSatisfied"]=function(e){return!0===e.conjDone||Array.isArray(e.conjKeys)&&0===e.conjKeys.length;}),(e["_rbProgress"]=function(e,t,n){return n?1:t?((e,t,n)=>Math.max(t,Math.min(n,e)))((e||0) / t,0,0.98):1;}),(IROHA_QUESTION_HOOKS.add("daily-session-question",{
before:function(){
const t=this.state&&this.state.sessionKind;
return{t};
},
after:function({frame,result,args}){
const{t}=frame;const s=result;
if(n.has(t)&&this.state&&this.state.idx<this.state.queue.length){
const e={dailyword:"단어 복습",dailynew:"추가 단어 첫 학습",dailycontext:"문맥 복습",extra50:"추가 단어 복습"};
o("qTypeLabel",e[t]||"학습"),o("studyProgress",`${e[t]} · ${this.state.idx+1} / ${this.state.queue.length}`),this._rbSaveActiveSession();
}
return s;
}
}));if(IROHA_GRADE_HOOKS.add("daily-plan-progress",{around(next,args){
let e=args[0];const i=this.state&&this.state.sessionKind,o=Number(this.state&&this.state.idx)||0,l=this.state&&this.state.queue&&this.state.queue[o];let d=Number(e),u=Math.max(0,Number(this._recallResponseMs)||0);const h=l&&n.has(i)?this.getItemKey(l,"srs"):"",m=(next([d]));if(Number(this.state&&this.state.idx)>o&&n.has(i)&&h){
if(u>0&&this.srs&&typeof this.srs.recordResponseTime==="function"&&this.srs.recordResponseTime(h,u)===false)this.showToast("회상 시간 기록을 저장하지 못했어요. 저장 상태를 확인해 주세요.",2500);
const e=this._rbEnsurePlan(),n="dailyword"===i?"reviewAnswered":"dailynew"===i?"newAnswered":"dailycontext"===i?"contextAnswered":"extraAnswered";
if(e[n]="dailynew"===i?e.newKeys.filter(e=>!!this.srs.data[e]):a([...(e[n]||[]),h]),"dailynew"===i&&this.srs.data[h]){
const e=a(s(t.pending,[])).filter(e=>e!==h);
r(t.pending,e);
}
this._rbSavePlan(e),this._rbSaveActiveSession();
}return m;}}),(e.studyFlow.dailySessionCompletion={
before:function(){
const t=this.state&&this.state.sessionKind;
return{t};
},
after:function(frame,result,args){
const{t}=frame;const s=result;
if(!n.has(t))
return s;
const r=this._rbEnsurePlan(),a={dailyword:["reviewDone","단어 복습 완료","오늘 단어 복습을 끝냈어요."],dailynew:["newDone","신규 단어 학습 완료","오늘 들어온 신규 단어를 모두 확인했어요."],dailycontext:["contextDone","문맥 복습 완료","오늘의 문맥 학습을 끝냈어요."],extra50:["extraDone","추가 단어 복습 완료","추가 단어 복습을 끝냈어요."]}[t];
"dailynew"!==t&&(r[a[0]]=!0),this._rbSavePlan(r),this._rbClearSession(t),o("completeTitle",a[1]),o("completeSub",a[2]),o("completeEmoji","✓");
const i=document.getElementById("completeBackBtn");
return i&&(i.textContent="홈으로",i.onclick=()=>this.goPreviousFromComplete()),s;
}
}),(e["startExamNewWords"]=function(){const e=this.exam?this.exam.newWordItems():[];if(!e.length)
return this.showToast("이 단원의 신규 단어 학습을 모두 마쳤어요",1400);const t=e.map(e=>Object.assign({},e,{_qmode:"srs"}));this.sessionNewCap=null,this.state.sessionKind="examnew",this.state.mode="srs",this.state.baseMode=null,this.state.fromWrongNote=!1,this.state.queue=t,this.state.idx=0,this.state.progressPct=0,this.isEvaluating=!1,this.pushNav(),this.switchScreen("study"),this.loadQuestion();}),window.app&&window.app.exam){
const e=window.app.exam;
(($workflowBase35)=>{const irohaNext9=$workflowBase35;
const irohaBoundNext9=IROHA_COMMANDS.bind(irohaNext9,e);
return IROHA_COMMANDS.register(e,"renderReview","module-05:renderReview:9",function(){
const e=(irohaBoundNext9());if(this._rbHomeReview&&this.review&&this.review.idx>=this.review.rows.length){
const e=document.querySelector("#examView .exam-complete .exam-btn");
e&&(e.textContent="홈으로",e.onclick=()=>{this._rbHomeReview=!1,this.back();});
}return e;},$workflowBase35,{name:"",length:0});})(e["renderReview"]);
const n=e.back.bind(e);
(IROHA_COMMANDS.register(e,"back","feature:080-iroha_backup_json_keys.js:36",function(){
const e=!!this._rbHomeReview,t=!this.stack.length;return e&&t&&(this._rbHomeReview=!1),(n());},undefined,{name:"",length:0}));
}IROHA_RESUME.add("home",()=>window.app.renderZenHome()),window.app.syncFuriganaUI();})(),function(){const e=()=>{try{
return void 0!==AppController?AppController:null;
}
catch(e){
return null;
}},t=e=>{const t=document.getElementById(e);if(!t)
return;const n=t.querySelector(".modal-content");n&&(n.scrollTop=0,n.scrollLeft=0);},n=()=>{if(!window.app||!e())
return!1;const n=e();if(!n)
return!1;const s=n.prototype;if(s.__realDeviceV4Installed)
return!0;s.__realDeviceV4Installed=!0;const r=s.showMastered;"function"==typeof r&&((IROHA_COMMANDS.register(s,"showMastered","feature:081-callexpression.js:38",function(){
const e=(r.apply(this,arguments));return requestAnimationFrame(()=>t("mastered-modal")),e;},undefined,{name:"",length:0})));const a=s.openMasteredModal;return"function"==typeof a&&((IROHA_COMMANDS.register(s,"openMasteredModal","feature:081-callexpression.js:40",function(){
const e=(a.apply(this,arguments));return requestAnimationFrame(()=>t("mastered-modal")),e;},undefined,{name:"",length:0}))),!0;};n()||window.addEventListener("load",()=>{n();});}(),function(){function e(){const e=window.app&&window.app.exam;if(!e||e.__v5FitPatched)
return!!e;e.__v5FitPatched=!0;const t=document.getElementById("screen-exam"),n=e=>{t&&t.classList.toggle("exam-learning-fit",!!e);};["renderLesson","renderReview"].forEach(s=>{const r=e[s]&&e[s].bind(e);r&&((e[s]=function(){n(!0);const e=r(...arguments);return requestAnimationFrame(()=>{t&&(t.scrollTop=0);}),e;}));}),["renderHub","renderVocab","renderWrong"].forEach(t=>{const s=e[t]&&e[t].bind(e);s&&((e[t]=function(){return n(!1),s(...arguments);}));});const s=e.back&&e.back.bind(e);return s&&((e["back"]=function(){return n(!1),s(...arguments);})),!0;}const t=()=>{(function(){if(!window.app||void 0===AppController)
return!1;const e=AppController.prototype;if("function"!=typeof e.candidateScore&&"function"==typeof e._baseCandidateScore&&((e["candidateScore"]=function(e,t,n){return this._baseCandidateScore(e,t,n);})),e.__v5LearningFixInstalled)
return!0;e.__v5LearningFixInstalled=!0,(e["fitStudyNoScroll"]=function(){const e=document.getElementById("screen-study"),t=e&&e.querySelector(".rb-study-shell"),n=e&&e.querySelector(".study-box");if(!e||!t||!n)
return;e.classList.remove("study-fit-1","study-fit-2");const s=()=>t.scrollHeight>t.clientHeight+1||n.scrollHeight>n.clientHeight+1;s()&&e.classList.add("study-fit-1"),s()&&e.classList.add("study-fit-2");});const s=e.openLibChapterDrawer;return"function"==typeof s&&((IROHA_COMMANDS.register(e,"openLibChapterDrawer","feature:082-iroha_runtime.js:43",function(){
const e=(s.apply(this,arguments));return requestAnimationFrame(()=>{const e=document.querySelector("#libChapterDrawerOverlay .lib-ch-drawer");e&&(e.scrollTop=0);}),e;},undefined,{name:"",length:0}))),!0;})()&&(e(),window.app.syncFuriganaUI());};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",t):t(),window.addEventListener("load",()=>{t(),e();});}(),function(){const e=document.documentElement;let cachedViewport=0;function t(){const height=cachedViewport||(cachedViewport=Math.max(320,Math.round(window.visualViewport&&visualViewport.height||window.innerHeight||700)));e.style.getPropertyValue("--iroha-vvh")!==height+"px"&&e.style.setProperty("--iroha-vvh",height+"px");}function n(){cachedViewport=0;t();}t(),window.addEventListener("resize",n,{passive:!0}),window.addEventListener("orientationchange",()=>setTimeout(n,60),{passive:!0}),window.visualViewport&&(visualViewport.addEventListener("resize",n,{passive:!0}),visualViewport.addEventListener("scroll",n,{passive:!0}));const s=()=>{(function(){if(!window.app||void 0===AppController)
return!1;if(window.app.exam&&!window.app.exam.__v6LockPatched){
const e=window.app.exam;
e.__v6LockPatched=!0,["renderLesson","renderReview"].forEach(t=>{const s="function"==typeof e[t]&&e[t].bind(e);s&&((e[t]=function(){const e=s(...arguments);return requestAnimationFrame(n),e;}));}),["renderHub","renderVocab","renderWrong"].forEach(t=>{const s="function"==typeof e[t]&&e[t].bind(e);s&&((e[t]=function(){const e=s(...arguments);return requestAnimationFrame(n),e;}));});
}try{
window.app.syncFuriganaUI&&window.app.syncFuriganaUI();
}
catch(e){}return n(),!0;})()||setTimeout(s,60);};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",s,{once:!0}):s(),window.addEventListener("load",s,{once:!0});const r=document.getElementById("screen-exam");r&&new MutationObserver(n).observe(r,{attributes:!0,attributeFilter:["class"]});}(),function(){function t(e){const t=document.querySelector(e);if(!t||"1"===t.dataset.v7)
return;t.dataset.v7="1";const n=t.querySelector(".v5-back-control,.mock-history-close"),s=[...t.children].find(e=>e!==n);n&&(n.innerHTML='<svg class="design-back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>',n.setAttribute("aria-label","뒤로"),t.insertBefore(n,t.firstChild)),s&&(s.style.gridColumn="2"),t.querySelector(".v7-modal-furi")||t.appendChild(function(){const e=document.createElement("button");return e.type="button",e.className="furi-toggle compact v7-modal-furi",e.setAttribute("aria-label","읽는 법 표시 또는 숨김"),e.onclick=()=>window.app&&window.app.toggleFurigana&&window.app.toggleFurigana(),window.IROHA_READING.paint(e,window.app&&window.app.furiOn),e;}());}function n(){t("#mastered-modal .mastered-head"),t("#mock-history-modal .mock-history-head"),window.app?.syncFuriganaUI();const n=document.querySelector("#screen-library .lib-ch-trigger-label small");n&&(n.textContent="학습 범위");}function s(){const e=Math.max(320,Math.round(window.visualViewport&&window.visualViewport.height||window.innerHeight||700));document.documentElement.style.setProperty("--iroha-vvh",e+"px");}function a(){s();}s(),window.addEventListener("resize",s,{passive:!0}),window.visualViewport&&window.visualViewport.addEventListener("resize",()=>{s(),a();},{passive:!0});const i=()=>{(function(){if(!window.app||void 0===AppController)
return!1;n(),function(){if(!window.app||window.app.__v7ToastGuard)
return;const e=window.app.showToast&&window.app.showToast.bind(window.app);e&&(window.app.__v7ToastGuard=!0,(window.app["showToast"]=function(t){if(!/후리가나|ふりがな|^읽는 법 (표시|숨김)$/i.test(String(t||"")))
return e.apply(this,arguments);}));}();const t=AppController.prototype;if(!t.__v7Unified){
t.__v7Unified=!0;
["showMastered","openMockHistory","showLibrary","openExamHub","openSettings"].forEach(e=>{const s=t[e];"function"==typeof s&&(IROHA_COMMANDS.extend(t,e,"module-05:dynamic:16",previous=>function(){
const e=(previous.apply(this,arguments));return requestAnimationFrame(()=>{n(),a();}),e;},{name:"",length:0}));});
}return n(),a(),!0;})()||setTimeout(i,50);};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",i,{once:!0}):i(),window.addEventListener("load",i,{once:!0});}(),function(){function e(){const e=Math.max(320,Math.round(window.visualViewport&&window.visualViewport.height||window.innerHeight||700));document.documentElement.style.setProperty("--iroha-vvh",e+"px");}function t(){e();}e(),window.addEventListener("resize",()=>{e(),t();},{passive:!0}),window.visualViewport&&window.visualViewport.addEventListener("resize",()=>{e(),t();},{passive:!0});const n=()=>{(function(){if(!window.app||void 0===AppController)
return!1;const e=AppController.prototype;if(!e.__v8ScrollRecovery){
e.__v8ScrollRecovery=!0;
[["showMastered","mastered-modal"]].forEach(([n,s])=>{const r=e[n];"function"==typeof r&&(IROHA_COMMANDS.extend(e,n,"module-05:dynamic:18",previous=>function(){
t();const e=(previous.apply(this,arguments));return requestAnimationFrame(()=>{t(),function(e){const t=document.getElementById(e);if(!t)
return;const n=t.querySelector(".modal-content");n&&(n.scrollTop=0);}(s);}),e;},{name:"",length:0}));}),["closeMasteredModal","closeMockHistory"].forEach(n=>{const s=e[n];"function"==typeof s&&(IROHA_COMMANDS.extend(e,n,"module-05:dynamic:19",previous=>function(){
const e=(previous.apply(this,arguments));return requestAnimationFrame(t),e;},{name:"",length:0}));});
}return t(),!0;})()||setTimeout(n,50);};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",n,{once:!0}):n(),window.addEventListener("load",n,{once:!0});}(),(()=>{const e=()=>{const e=window.app,t=void 0!==AppController&&AppController.prototype||null;if(!e||!t)
return!1;if(t.__v9UiUnified)
return!0;t.__v9UiUnified=!0;const n=t.showLibrary;"function"==typeof n&&((IROHA_COMMANDS.register(t,"showLibrary","feature:086-callexpression.js:51",function(e){
const t=document.querySelector(".screen.active"),s=t?t.id.replace("screen-",""):"practice";return"library"!==s&&(this.__v9LibraryOrigin=s),(n.apply(this,arguments));},undefined,{name:"",length:1}))),(t["backFromLibrary"]=function(){try{
this.closeLibChapterDrawer&&this.closeLibChapterDrawer();
}
catch(e){}const e=this.__v9LibraryOrigin||"practice";if(Array.isArray(this.screenStack)&&this.screenStack.length){
const t=this.screenStack[this.screenStack.length-1];
t&&t.screen===e&&(this.screenStack.pop(),this.navDepth=Math.max(0,(Number(this.navDepth)||0)-1));
}this.switchScreen(e),"zen"===e&&"function"==typeof this.renderZenHome&&this.renderZenHome(),"function"==typeof this.updateDashboard&&this.updateDashboard(),"function"==typeof this.syncFuriganaUI&&this.syncFuriganaUI(),window.scrollTo(0,0);});const s=document.getElementById("libChapterTrigger");s&&(s.onclick=t=>{t.preventDefault(),t.stopPropagation(),e.openLibChapterDrawer();});const r=t.openLibChapterDrawer;return"function"==typeof r&&((IROHA_COMMANDS.register(t,"openLibChapterDrawer","feature:086-callexpression.js:53",function(){
const e=(r.apply(this,arguments));return requestAnimationFrame(()=>{const e=document.querySelector("#libChapterDrawerOverlay .lib-ch-drawer");e&&(e.scrollTop=0);}),e;},undefined,{name:"",length:0}))),!0;};e()||window.addEventListener("load",e,{once:!0});})(),(()=>{const e=()=>{const t=window.app,n=void 0!==AppController&&AppController.prototype||null;if(!t||!n)
return void setTimeout(e,50);if(n.__v10DetailFix)
return;n.__v10DetailFix=!0;const s=()=>{const e=document.querySelector("#mastered-modal .mastered-filter-row");if(!e||document.getElementById("masteredChapterTrigger"))
return;const n=document.createElement("button");n.type="button",n.id="masteredChapterTrigger",n.className="v10-mastered-range",n.setAttribute("aria-haspopup","dialog"),n.setAttribute("aria-controls","libChapterDrawerOverlay"),n.innerHTML="<span class=\"lib-ch-trigger-label\"><small>학습 범위</small><b id=\"masteredChapterTriggerText\">모든 장</b></span><span class=\"lib-ch-trigger-arrow\" aria-hidden=\"true\">⌄</span>",n.onclick=e=>{e.preventDefault(),e.stopPropagation(),t.__v10RangeMode="mastered",t.openLibChapterDrawer();};const s=e.querySelector("#masteredFilterCount");e.insertBefore(n,s||e.firstChild);},r=()=>{const e=document.getElementById("masteredChapterTriggerText"),n=document.getElementById("masteredChapterSelect"),s=null==t.masteredChapterFilter?"all":String(t.masteredChapterFilter),r="all"===s?"모든 장":`${s}장`;e&&(e.textContent=r),n&&(n.value=s);};s(),r();const a=n.renderLibChips;"function"==typeof a&&((IROHA_COMMANDS.register(n,"renderLibChips","feature:087-callexpression.js:55",function(){
if("mastered"!==this.__v10RangeMode)
return(a.apply(this,arguments));const e=document.getElementById("libChapterDrawerGrid"),t=document.getElementById("libChapterDrawerCurrent");if(!e)
return;const n=null==this.masteredChapterFilter?"all":String(this.masteredChapterFilter),s="all"===n?"모든 장":`${n}장`;t&&(t.textContent=s),e.innerHTML="";const i=(t,s,a="")=>{const i=document.createElement("button");i.type="button",i.className="lib-ch-drawer-option"+(a?" "+a:"")+(String(n)===String(s)?" active":""),i.textContent=t,i.setAttribute("aria-pressed",String(n)===String(s)?"true":"false"),i.onclick=()=>{this.setMasteredChapter(s),r(),this.closeLibChapterDrawer();},e.appendChild(i);};i("모든 장","all","all"),CoreDB.chapters.slice().sort((e,t)=>e-t).forEach(e=>i(`${e}장`,String(e)));},undefined,{name:"",length:0})));const i=n.openLibChapterDrawer;"function"==typeof i&&((IROHA_COMMANDS.register(n,"openLibChapterDrawer","feature:087-callexpression.js:57",function(){
this.__v10RangeMode||(this.__v10RangeMode="library");const e=(i.apply(this,arguments)),t=document.getElementById("libChapterDrawerTitle");return t&&(t.textContent="학습 범위 선택"),e;},undefined,{name:"",length:0})));const o=document.getElementById("libChapterTrigger");o&&(o.onclick=e=>{e.preventDefault(),e.stopPropagation(),t.__v10RangeMode="library",t.openLibChapterDrawer();});const c=n.selectLibChapter;"function"==typeof c&&((IROHA_COMMANDS.register(n,"selectLibChapter","feature:087-callexpression.js:59",function(e){
return this.__v10RangeMode="library",(c.apply(this,arguments));},undefined,{name:"",length:1})));const l=n.setMasteredChapter;"function"==typeof l&&((IROHA_COMMANDS.register(n,"setMasteredChapter","feature:087-callexpression.js:61",function(e){
const t=(l.apply(this,arguments));return r(),t;},undefined,{name:"",length:1})));const d=n.showMastered;"function"==typeof d&&((IROHA_COMMANDS.register(n,"showMastered","feature:087-callexpression.js:63",function(){
s();const e=(d.apply(this,arguments));return r(),e;},undefined,{name:"",length:0})));};e();})(),(()=>{const e=()=>{if(!window.app||void 0===AppController)
return!1;const e=AppController.prototype;if(e.__irohaFinalSafeFuriFix)
return!0;e.__irohaFinalSafeFuriFix=!0;
window.app.services.presentation.paintReadingButtonState();
return!0;};if(!e()){
let t=0;
const n=setInterval(()=>{(e()||++t>80)&&clearInterval(n);},50);
}})(),(()=>{
"use strict";
const e="2026-09-19-premium-refactor-v8",t="iroha_examnew_resume_v3",n=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;},s=e=>Array.from(new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean))),r=(e,t=null)=>{try{
const n=window.IROHA_STORAGE.getItem(e);
return n?JSON.parse(n):t;
}
catch{
return t;
}},a=(e,t)=>{try{
return window.IROHA_STORAGE.setItem(e,JSON.stringify(t)),!0;
}
catch{
return!1;
}};
function i(){const i=window.app,o=void 0!==AppController&&AppController.prototype||null;if(!i||!o||!i.exam)
return!1;if(o.__irohaRefactoredFinal)
return!0;o.__irohaRefactoredFinal=!0,document.documentElement.dataset.irohaQaBuild=e;try{
window.IROHA_BUILD_INFO=Object.assign({},window.IROHA_BUILD_INFO||{},{adaptiveWordPolicy:"srs-personalized-v1"});
}
catch{}if("function"!=typeof o.pickGrowthBalancedItems&&((o["pickGrowthBalancedItems"]=function(){return[];})),(o["buildSRSQueue"]=function(e,t=20,n=null){const s=Math.max(0,Number(t)||0);if(!s)
return[];const r=!(!this.state||"today"!==this.state.sessionKind),a="function"==typeof this.loadDailyActivity?this.loadDailyActivity():{total:0},i=r&&"function"==typeof this.getDailyPace?this.getDailyPace():{total:s},o=r?Math.max(0,Math.max(0,Number(i&&i.total)||s)-(Number(a.total)||0)):s,c=r?Math.min(s,o):s;if(!c)
return[];const l=null===n?"function"==typeof this.getNewCap?Math.max(0,Number(this.getNewCap())||0):s:Math.max(0,Number(n)||0),d=this._buildSRSQueueCore(e,c,l)||[];let u=Math.max(0,l-(Number(this.todayNewCount)||0));const h=[];for(const e of d){
const t=this.getItemKey(e,"srs");
if(!(t&&this.srs&&this.srs.data&&this.srs.data[t])){
if(u<=0)
continue;
u--;
}
if(h.push(e),h.length>=c)
break;
}return h;}),"function"==typeof o.updatePracScopeLabel){
const e=o.updatePracScopeLabel;
(IROHA_COMMANDS.register(o,"updatePracScopeLabel","feature:089-iroha_build_info.js:65",function(){
const t=(e.apply(this,arguments)),n=document.getElementById("zhScopeAllBtn");return n&&this.activeChapters&&void 0!==CoreDB&&this.activeChapters.size===CoreDB.chapters.length&&(n.hidden=!0),t;},undefined,{name:"",length:0}));
}if("function"==typeof o.revealAnswer){
IROHA_COMMANDS.extend(o,"revealAnswer","module-05:revealAnswer:21",previous=>function(){
const t=this.state;return t&&Array.isArray(t.queue)&&t.queue[t.idx]?(previous.apply(this,arguments)):("function"==typeof this.showToast&&this.showToast("학습 문항을 불러오지 못했어요.",1400),!1);},{name:"",length:0});
}if((o["getAdaptiveWordState"]=function(e,t=Date.now()){if(!e||"word"!==e.type)
return{eligible:!1,suppress:!1,reason:"not-word"};let n="";try{
n=String(this.getItemKey(e,"srs")||"");
}
catch{}const s=n&&this.srs&&this.srs.data&&this.srs.data[n];if(!s)
return{eligible:!0,suppress:!1,reason:"new",key:n};const r=Math.max(0,Number(s.reps)||0),a=Math.max(0,Number(s.successStreak)||0),i=Math.max(0,Number(s.interval)||0),o=Math.max(0,Number(s.lastQuality)||0),c=Math.max(0,Number(s.nextReviewDate)||0),l=Math.max(0,Number(s.lapses)||0),d=Math.max(0,Number(s.responseSamples)||0),u=Math.max(0,Number(s.avgResponseMs)||0);let h=0;try{
"function"==typeof this._skillWeakScore&&(h=Math.max(0,Number(this._skillWeakScore(e,""))||0));
}
catch{}return o<4?{eligible:!0,suppress:!1,reason:"recent-miss",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h}:h>0?{eligible:!0,suppress:!1,reason:"skill-weak",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h}:c&&c<=Number(t)?{eligible:!0,suppress:!1,reason:"due",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h}:r<3||a<3||i<10?{eligible:!0,suppress:!1,reason:"not-settled",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h}:d>=2&&u>12e3?{eligible:!0,suppress:!1,reason:"slow-recall",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h,avgMs:u}:{eligible:!0,suppress:!0,reason:"stable",key:n,reps:r,streak:a,interval:i,quality:o,lapses:l,weak:h,avgMs:u,next:c};}),(o["shouldSuppressAdaptiveWord"]=function(e,t=Date.now()){return!!this.getAdaptiveWordState(e,t).suppress;}),(o["_rbIsReviewWord"]=function(e){return!(!e||!String(e.q||e.k||"").trim());}),(o["_rbSelectWordKeys"]=function(e=100,t=[]){const n=Math.max(0,Number(e)||0),r=new Set(s(t)),a=[],i=new Set,o="function"==typeof this._rbCombinedWords?this._rbCombinedWords():[];for(const e of o){
let t="";
try{
t=String(this.getItemKey(e,"srs")||"");
}
catch{}
if(!t||r.has(t)||i.has(t)||this.shouldSuppressAdaptiveWord(e))
continue;
i.add(t);
const n=this.srs&&this.srs.data&&this.srs.data[t];
let s=-1e9;
if(n)
try{
s=Number(this._rbWordScore(e))||0;
}
catch{
s=0;
}
a.push({key:t,item:e,learned:!!n,score:s});
}return a.sort((e,t)=>Number(t.learned)-Number(e.learned)||t.score-e.score||Number(e.item.ch||0)-Number(t.item.ch||0)||String(e.item.q||"").localeCompare(String(t.item.q||""),"ja")),a.slice(0,n).map(e=>e.key);}),"function"==typeof o._rbStartRoutine){
IROHA_COMMANDS.extend(o,"_rbStartRoutine","module-05:_rbStartRoutine:22",previous=>function(t,n,r){
if("dailyword"!==t)
return(previous.apply(this,arguments));const a=this._rbEnsurePlan(),i=this._rbItemMapForKind("dailyword"),o=new Set(s(a.reviewAnswered)),c=a.reviewKeys.filter(e=>!o.has(String(e))&&i.has(String(e)));try{
this._rbClearSession&&this._rbClearSession("dailyword");
}
catch{}const cards=window.IROHA_DAILY_SENTENCE_REVIEW?.cards(this,a,i);
const l=c.map(key=>({...i.get(key),_qmode:"srs",_dailySentence:cards?.get(key)}));if(!l.length){
a.reviewDone=!0;
try{
this._rbSavePlan&&this._rbSavePlan(a);
}
catch{}
try{
this.renderZenHome&&this.renderZenHome();
}
catch{}
return this.showToast("오늘 단어 복습은 완료했어요",1200),!1;
}Object.assign(this.state,{sessionKind:"dailyword",mode:"srs",baseMode:null,fromWrongNote:!1,queue:l,idx:0,progressPct:0}),this.isEvaluating=!1,this.pushNav(),this.switchScreen("study");try{
this._rbSaveActiveSession&&this._rbSaveActiveSession();
}
catch{}return this.loadQuestion(),!0;},{name:"",length:3});
}const c=[];(o["_addZenHomeHook"]=e=>c.push(e)),(IROHA_QUESTION_HOOKS.add("daily-word-question",{
after:function({frame,result,args}){
const t=result;
if(this.state&&"dailyword"===this.state.sessionKind&&this.state.idx<this.state.queue.length)
try{
const e=this._rbEnsurePlan(),t=new Set(s(e.reviewAnswered)).size,n=(this.state.queue[this.state.idx],Math.min(e.reviewKeys.length,t+1)),r=document.getElementById("studyProgress");
r&&(r.textContent=`단어 복습 · ${Math.max(1,n)} / ${e.reviewKeys.length}`);
}
catch{}
return t;
}
}));const l=i.exam,d=l.wordItems.bind(l),u="function"==typeof l.allWordItems?l.allWordItems.bind(l):null,h=e=>{try{
return String(i.getItemKey(e,"srs")||"");
}
catch{
return"";
}};let m=!1;for(let e=1;e<=47;e++){
const t=String(e).padStart(3,"0"),n=`sid:st-exam-v4-vocab-${t}:meaning`,s=`sid:st-exam-people-vocab-${t}:meaning`;
i.srs.data[n]&&!i.srs.data[s]&&(i.srs.data[s]=Object.assign({},i.srs.data[n]),m=!0);
}if(m)
try{
window.IROHA_STORAGE.setItem(i.srs.storageKey,JSON.stringify(i.srs.data||{}));
}
catch{}const p=(e,t)=>{const n=Object.assign({},e,{_qmode:"srs"});if(!n.studyId){
const e=String(t+1).padStart(3,"0"),s=String(n._examUnit||"people").replace(/[^a-z0-9_-]/gi,"")||"people";
n.contentId=`exam-${s}-vocab-${e}`,n.studyId=`st-exam-${s}-vocab-${e}`;
}return n;},g=d()||[],y=new Map;g.forEach((e,t)=>{const n=String(t+1).padStart(3,"0"),s=h(Object.assign({},e,{_qmode:"srs"})),r=h(e),a="people"!==e._examUnit||e.studyId?"":h(Object.assign({},e,{studyId:`st-exam-v4-vocab-${n}`,contentId:`exam-v4-vocab-${n}` })),o=p(e,t),c=h(o);if(s&&c&&y.set(s,c),r&&c&&y.set(r,c),a&&c&&y.set(a,c),c&&!i.srs.data[c]){
const e=a&&i.srs.data[a]||!/^sid:st-c\d+-w\d+:meaning$/.test(s)&&(s&&i.srs.data[s]||r&&i.srs.data[r]);
e&&(i.srs.data[c]=Object.assign({},e));
}});try{
window.IROHA_STORAGE.setItem(i.srs.storageKey,JSON.stringify(i.srs.data||{}));
}
catch{}(IROHA_COMMANDS.register(l,"wordItems","feature:089-iroha_build_info.js:69",function(){
let e=!1;const t=((d())||[]).map((t,n)=>{const s=p(t,n);if("people"===s._examUnit&&!t.studyId){
const r=String(n+1).padStart(3,"0"),a=Object.assign({},t,{studyId:`st-exam-v4-vocab-${r}`,contentId:`exam-v4-vocab-${r}` }),o=h(a),c=h(s);
o&&c&&!i.srs.data[c]&&i.srs.data[o]&&(i.srs.data[c]=Object.assign({},i.srs.data[o]),e=!0);
}return s;});if(e)
try{
window.IROHA_STORAGE.setItem(i.srs.storageKey,JSON.stringify(i.srs.data||{}));
}
catch{}return t;},undefined,{name:"",length:0})),u&&((l["allWordItems"]=function(){return(u()||[]).map(e=>p(e,Math.max(0,Number(e._examIndex)||0)));}));const f=r(t,null);f&&Array.isArray(f.keys)&&(f.keys=f.keys.map(e=>y.get(String(e))||String(e)),f.currentKey&&(f.currentKey=y.get(String(f.currentKey))||String(f.currentKey)),f.total=f.keys.length,a(t,f));const b=()=>(e=>{try{
window.IROHA_STORAGE.removeItem(e);
}
catch{}})(t),w=()=>{if(!(i.state&&"examnew"===i.state.sessionKind&&Array.isArray(i.state.queue)&&i.state.queue.length))
return;const e=i.state.queue.map(h).filter(Boolean);if(!e.length)
return;const s=Math.max(0,Math.min(Number(i.state.idx)||0,e.length-1));a(t,{date:n(),idx:s,currentKey:e[s]||"",total:e.length,keys:e,savedAt:Date.now()});},v=()=>{const e=(()=>{try{
return l.newWordItems().length;
}
catch{
return 0;
}})();e<=0&&b();const t=document.querySelector("#screen-zen .rb-row[onclick*=\"startExamNewWords\"],#screen-zen .rb-row.iroha-exam-new-hidden,#screen-zen .rb-row.iroha-exam-new-complete"),n=document.getElementById("rbExamNew");n&&(n.textContent=e?String(e):"완료"),t&&(t.classList.toggle("iroha-exam-new-hidden",e<=0),t.classList.toggle("iroha-exam-new-complete",e<=0),t.hidden=e<=0,t.setAttribute("aria-hidden",e<=0?"true":"false"),t.tabIndex=e>0?0:-1);const s=[...document.querySelectorAll("#screen-exam .exam-action")].find(e=>/신규 단어 학습/.test(e.innerText||""));if(s&&(s.hidden=e<=0,s.style.display=e>0?"":"none",s.disabled=e<=0,e>0)){
const t=s.querySelector("b"),n=s.querySelector("span");
t&&(t.textContent=`신규 단어 학습 · ${e}개`),n&&(n.textContent="단어 뜻과 읽는 법 익히기");
}try{
l.renderHome&&l.renderHome();
}
catch{}return e;};if((o["startExamNewWords"]=function(){const e=(()=>{const e=r(t,null);if(!(e&&e.date===n()&&Array.isArray(e.keys)&&e.keys.length))
return null;const s=l.newWordItems()||[];return s.length?{queue:s.map(e=>Object.assign({},e,{_qmode:"srs"})),idx:0}:(b(),null);})();if(e)
return this.sessionNewCap=null,this._roundCounted=!1,Object.assign(this.state,{sessionKind:"examnew",mode:"srs",baseMode:null,fromWrongNote:!1,queue:e.queue,idx:e.idx,progressPct:e.idx/ Math.max(1,e.queue.length)*100}),this.isEvaluating=!1,this.pushNav(),this.switchScreen("study"),w(),this.loadQuestion(),!0;const s=l.newWordItems();if(!s.length)
return b(),v(),this.showToast("이 단원의 신규 단어 학습을 모두 마쳤어요",1400);const a=s.map(e=>Object.assign({},e,{_qmode:"srs"}));return this.sessionNewCap=null,this._roundCounted=!1,Object.assign(this.state,{sessionKind:"examnew",mode:"srs",baseMode:null,fromWrongNote:!1,queue:a,idx:0,progressPct:0}),this.isEvaluating=!1,this.pushNav(),this.switchScreen("study"),w(),this.loadQuestion(),!0;}),"function"==typeof o.evaluate&&(()=>{
IROHA_GRADE_HOOKS.add("exam-new-grade",{
before:function(){
const t=this.state&&"examnew"===this.state.sessionKind;
return{t};
},
after:function({frame,result,args}){
const{t}=frame;const n=result;
return t&&setTimeout(()=>{w(),v();},95),n;
}
});
})(),"function"==typeof o.goBack){
const e=o.goBack;
(IROHA_COMMANDS.register(o,"goBack","feature:089-iroha_build_info.js:73",function(){
this.state&&"examnew"===this.state.sessionKind&&w();const t=(e.apply(this,arguments));return setTimeout(v,0),t;},undefined,{name:"",length:0}));
}if("function"==typeof o.showCompleteScreen&&(o.studyFlow.examNewPlanCompletion={
before:function(){
const t=this.state&&this.state.sessionKind;
return{t};
},
after:function(frame,result,args){
const{t}=frame;const n=result;
return"examnew"===t&&(b(),setTimeout(v,0)),n;
}
}),"function"==typeof o.goPreviousFromComplete){
const e=o.goPreviousFromComplete;
(IROHA_COMMANDS.register(o,"goPreviousFromComplete","feature:089-iroha_build_info.js:75",function(){
const t=(e.apply(this,arguments));return setTimeout(v,0),t;},undefined,{name:"",length:0}));
}if("function"==typeof l.renderHub){
const e=l.renderHub.bind(l),t=[],n=[];
(l["_addHubRenderHook"]=(e,s)=>{e&&t.push(e),s&&n.push(s);}),(IROHA_COMMANDS.register(l,"renderHub","feature:089-iroha_build_info.js:77",function(){
for(const e of t)
e.apply(this,arguments);const s=(e(...arguments));for(const e of n)
e.apply(this,arguments);return s;},undefined,{name:"",length:0})),l._addHubRenderHook(null,v);
}const _=()=>{try{
i.state&&"examnew"===i.state.sessionKind&&w();
}
catch{}};window.addEventListener("pagehide",_,{passive:!0}),window.addEventListener("beforeunload",_,{passive:!0});const S=()=>{const e=!!i.furiOn;document.querySelectorAll(".furi-toggle,#btnFuri,.v7-modal-furi").forEach(n=>{n&&!n.classList.contains("exam-lock")&&window.IROHA_READING.paint(n,e,false);});},x=()=>{const e=document.querySelector("#screen-exam .exam-btn.primary[onclick*=\"startWrongReview\"]");e&&e.classList.add("iroha-wrong-cta");},k=e=>{const t=document.getElementById("screen-exam");t&&t.classList.toggle("exam-learning-fit",!!e);},A=()=>{if(!document.getElementById("irohaMenuDrawer")?.classList.contains("open")){
const e=document.getElementById("irohaMenuBackdrop");
e&&(e.classList.remove("open"),e.setAttribute("aria-hidden","true"));
}},I=()=>{A(),x(),IROHA_HOME_V17.syncWrong(i),S(),v();};if("function"==typeof o.syncFuriganaUI){
IROHA_COMMANDS.extend(o,"syncFuriganaUI","module-05:syncFuriganaUI:23",previous=>function(){
const result=previous.apply(this,arguments);
S();
return result;},{name:"",length:0});
}if("function"==typeof o.switchTab){
const e=o.switchTab;
(IROHA_COMMANDS.register(o,"switchTab","feature:089-iroha_build_info.js:80",function(){
const t=(e.apply(this,arguments));return setTimeout(I,0),t;},undefined,{name:"",length:0}));
}for(const e of["showMastered","openMockHistory","showLibrary","openExamHub","openSettings"]){
const t=o[e];
"function"==typeof t&&(IROHA_COMMANDS.extend(o,e,"module-05:dynamic:24",previous=>function(){
A();const e=(previous.apply(this,arguments));return requestAnimationFrame(I),e;},{name:"",length:0}));
}for(const e of["closeMasteredModal","closeMockHistory","backFromLibrary","goHome","goHomeDirect"]){
const t=o[e];
"function"==typeof t&&(IROHA_COMMANDS.extend(o,e,"module-05:dynamic:25",previous=>function(){
const e=(previous.apply(this,arguments));return setTimeout(()=>{A(),S();},0),e;},{name:"",length:0}));
}if("function"==typeof l.go){
const e=l.go.bind(l);
(IROHA_COMMANDS.register(l,"go","feature:089-iroha_build_info.js:84",function(t){
const n=(e(...arguments));return k("lesson"===t||"review"===t),setTimeout(S,0),n;},undefined,{name:"",length:1}));
}for(const e of["renderLesson","renderReview"]){
const t=l[e];
"function"==typeof t&&(IROHA_COMMANDS.extend(l,e,"module-05:dynamic:26",previous=>function(){
const e=(previous.apply(this,arguments));k(!0);const n=document.getElementById("examView");return n&&(n.scrollTop=0),S(),e;},{name:"",length:0}));
}for(const e of["renderVocab","renderWrong"]){
const t=l[e];
"function"==typeof t&&(IROHA_COMMANDS.extend(l,e,"module-05:dynamic:27",previous=>function(){
k(!1);const e=(previous.apply(this,arguments));return requestAnimationFrame(()=>{x(),S();}),e;},{name:"",length:0}));
}for(const e of["chooseLesson","paintReview"]){
const t=l[e];
"function"==typeof t&&(IROHA_COMMANDS.extend(l,e,"module-05:dynamic:28",previous=>function(){
const e=(previous.apply(this,arguments));return k(!0),e;},{name:"",length:0}));
}return window.addEventListener("pageshow",I,{passive:!0}),window.addEventListener("focus",I,{passive:!0}),document.addEventListener("visibilitychange",()=>{document.hidden?_():I();}),I(),i.closeNavDrawer(!1),!0;}
if(!i()){
let e=0;
const t=setInterval(()=>{(i()||++e>220)&&clearInterval(t);},30);
}
})(),(()=>{if(window.__irohaCurrentSrsScopeV1Installed)
return;window.__irohaCurrentSrsScopeV1Installed=!0;const e=AppController.prototype;(e["getCurrentSRSKeySet"]=function(){const e=new Set,t=(t,n="srs")=>{if(!t)
return;let s="";try{
s=String(this.getItemKey(t,n)||"");
}
catch(e){
try{
s=String(getSRSKey(t,n)||"");
}
catch(e){}
}s&&e.add(s);};try{
const e=void 0!==IROHA_IDENTITY&&IROHA_IDENTITY.allCoreItems?IROHA_IDENTITY.allCoreItems():[];
for(const n of e||[])
t(n,"srs");
}
catch(e){}try{
const e=(ConjugationDB.forms||[]).map(e=>e.id),n=(ConjugationDB.adjForms||[]).map(e=>e.id);
for(const s of[...buildConjugationPool(e),...buildAdjPool(n)])
t(s,"conj");
}
catch(e){}try{
if(this.exam&&"function"==typeof this.exam.allWordItems)
for(const e of this.exam.allWordItems()||[])
t(e,"srs");
else if(this.exam&&"function"==typeof this.exam.wordItems)
for(const e of this.exam.wordItems()||[])
t(e,"srs");
}
catch(e){}return e;}),(e["filterSRSForCurrentApp"]=function(e){const t=normalizeSRSData(e||{}),n=this.getCurrentSRSKeySet(),s={};for(const[e,r]of Object.entries(t))
(n.has(e)||/^sid:st-exam-(?:people|animals|photo2|photo3)-vocab-\d{3}:meaning$/.test(e))&&(s[e]=r);return s;}),(e["pruneSRSForCurrentApp"]=function(e={}){if(!this.srs)
return{before:0,after:0,removed:0};const t=normalizeSRSData(this.srs.data||{}),n=this.filterSRSForCurrentApp(t),s=Object.keys(t).length,r=Object.keys(n).length;if(this.srs.data=n,!1!==e.persist){
safeStorageSet(this.srs.storageKey,JSON.stringify(n));
try{
window.IROHA_STORAGE.removeItem("jp_srs_legacy_unresolved_v1");
}
catch(e){}
try{
const e=JSON.parse(safeStorageGet("jp_identity_migration_v1","{}")||"{}")||{};
Object.prototype.hasOwnProperty.call(e,"srsUnresolvedHistorical")||(e.srsUnresolvedHistorical=Math.max(0,Number(e.srsUnresolved)||0)),e.srsUnresolved=0,e.srsPrunedCount=Math.max(0,s-r),e.srsCurrentCount=r,e.srsPrunedAt=new Date().toISOString(),safeStorageSet("jp_identity_migration_v1",JSON.stringify(e));
}
catch(e){}
}return{before:s,after:r,removed:Math.max(0,s-r)};});const a=()=>{try{
return!!(window.app&&app.srs&&app.exam&&"function"==typeof app.exam.wordItems)&&(app.pruneSRSForCurrentApp({persist:!0}),!0);
}
catch(e){
return!1;
}};if(!a()){
let e=0;
const t=setInterval(()=>{(a()||++e>200)&&clearInterval(t);},25);
}})(),(()=>{if(window.__irohaSimplePolicyV12Installed)
return;window.__irohaSimplePolicyV12Installed=!0;const e=AppController.prototype,t=e=>{const t=String(e&&e.full||e&&e.j||e&&e.q||"").replace(/\s+/g,"");return t.length>=10&&(/[一-龯々]/.test(t)||t.length>=15);};(e["_rbSelectWordKeys"]=function(e=50,t=[]){const n=Math.max(0,Number(e)||0),s=new Set((t||[]).map(String)),r=[],a=new Set,i=Date.now();for(const e of this._rbCombinedWords?this._rbCombinedWords():[]){
if(!this._rbIsReviewWord(e))
continue;
let t="";
try{
t=String(this.getItemKey(e,"srs")||"");
}
catch{}
if(!t||s.has(t)||a.has(t))
continue;
a.add(t);
const n=this.srs&&this.srs.data&&this.srs.data[t];
if(!n)
continue;
const o=Math.max(0,Number(n.nextReviewDate)||0),c=Math.max(0,Number(n.lastQuality)||0),l=Math.max(0,Number(n.lapses)||0),d=Math.max(0,Number(n.responseSamples)||0),u=Math.max(0,Number(n.avgResponseMs)||0);
let h=0;
try{
"function"==typeof this._skillWeakScore&&(h=Math.max(0,Number(this._skillWeakScore(e,""))||0));
}
catch{}
if(!(o&&o<=i||c>0&&c<4||h>0||d>=2&&u>12e3))
continue;
let m=0;
try{
m=Number(this._rbWordScore(e))||0;
}
catch{}
r.push({key:t,score:m,next:o,quality:c,lapses:l,weak:h,avgMs:u});
}return r.sort((e,t)=>t.score-e.score||e.next-t.next||String(e.key).localeCompare(String(t.key))),r.slice(0,n).map(e=>e.key);});const n=e._rbContextItems;"function"==typeof n&&((IROHA_COMMANDS.register(e,"_rbContextItems","feature:091-callexpression.js:91",function(){
return((n.apply(this,arguments))||[]).filter(t);},undefined,{name:"",length:0})));const s=document.querySelector("#screen-practice .rb-tile-grid");s&&s.classList.add("iroha-simple-grid");})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=e.exam,s=()=>"function"==typeof e._todayStr?e._todayStr():new Date().toISOString().slice(0,10);(t["loadWrongNote"]=function(){try{
const e=this.backup.normalizeWrongNote(JSON.parse(safeStorageGet("jp_wrongnote","null")),!1);
if(e&&Array.isArray(e.items))
return{date:s(),items:e.items};
}
catch{}return{date:s(),items:[]};});const r=t.showLibrary;"function"==typeof r&&((IROHA_COMMANDS.register(t,"showLibrary","feature:092-iroha_home_v17.js:93",function(){
return this._irohaLearningOrigin="practice",(r.apply(this,arguments));},undefined,{name:"",length:0}))),(t["backFromLibrary"]=function(){(()=>{if("function"==typeof e.switchScreen&&e.switchScreen("practice"),"function"==typeof e.switchTab)
try{
e.switchTab("practice");
}
catch{}})();});const a=()=>IROHA_HOME_V17.syncWrong(e);(t["startWrongNote"]=function(){const e=a();e.length?(this.state.sessionKind="wrongnote",this.state.mode=e[0]._qmode||"srs",this.state.baseMode="mix",this.state.fromWrongNote=!0,this.state.idx=0,this.state.progressPct=0,this.isEvaluating=!1,this.state.queue=this.shuffle(e.slice()),this.pushNav(),this.switchScreen("study"),this.loadQuestion()):this.showToast("복습할 오답이 없어요");});for(const e of["addWrongNote","removeWrongNoteItem","_baseRemoveWrongNoteItem"]){
const n=t[e];
"function"==typeof n&&(IROHA_COMMANDS.extend(t,e,"module-05:dynamic:29",previous=>function(){
const e=(previous.apply(this,arguments));return setTimeout(a,0),e;},{name:"",length:0}));
}n&&n._addHubRenderHook(null,function(){const e=document.getElementById("examView"),t=e?.querySelector(".exam-card");if(!t)
return;const s=n.textbookCatalog().find(e=>e.parts.some(e=>e.units.some(e=>e.selected))),r=s?.parts.find(e=>e.units.some(e=>e.selected)),a=r?.units.find(e=>e.selected);if(!a)
return;t.className="exam-book-picker",t.innerHTML="<button class=\"exam-book-trigger\" type=\"button\" aria-haspopup=\"dialog\" aria-controls=\"textbookPicker\" onclick=\"app.exam.openTextbookPicker()\"><span><small>"+escapeHTML(s.title+" · "+r.title)+"</small><b>"+escapeHTML(a.title)+"</b></span><span class=\"exam-book-change\">단원 변경 <i aria-hidden=\"true\">⌄</i></span></button>";const i=[...e.querySelectorAll(".exam-action")].find(e=>/신규 단어 학습/.test(e.textContent));i?.classList.remove("primary");}),(()=>{document.querySelectorAll("button,.rb-row,.rb-tile").forEach(e=>{(e.textContent||"").trim().includes("기억 컬렉션")&&e.remove();});try{
const t="function"==typeof e._rbEnsurePlan?e._rbEnsurePlan():null;
if(t){
const n=(e,t)=>{const n=new Set((t||[]).map(String));return(e||[]).map(String).filter((e,t,s)=>s.indexOf(e)===t&&!n.has(e));},s=(t.newKeys||[]).length,r=(t.newAnswered||[]).filter((e,n,s)=>s.indexOf(e)===n&&t.newKeys.includes(e)).length,a=n(t.newKeys,t.newAnswered).length,i=document.getElementById("rbNewWordsCount"),o=document.getElementById("rbNewWordsSub");
i&&(i.textContent=t.newDone?"완료":String(a)),o&&(o.textContent=t.newDone?"오늘 완료":r?`${r} / ${s}개 완료 · 한 번에 최대 30개` :a?`한 번에 ${Math.min(30,a)}개 · 전체 ${a}개 남음` :"오늘 추가된 단어 없음");
const c=n(t.reviewKeys,t.reviewAnswered).length,l=document.getElementById("rbWordReviewCount"),d=document.getElementById("rbWordReviewSub");
l&&(l.textContent=t.reviewDone?"완료":String(c)),d&&!t.reviewDone&&(d.textContent=`${c}문제 남음`);
const u=n(t.contextKeys,t.contextAnswered).length,h=document.getElementById("rbContextCount"),m=document.getElementById("rbContextSub");
h&&(h.textContent=t.contextDone?"완료":String(u)),m&&!t.contextDone&&(m.textContent=`${u}문제 남음`);
const p=(t.extraKeys||[]).length?t.extraKeys:"function"==typeof e._rbSelectWordKeys?e._rbSelectWordKeys(30,t.reviewKeys||[]):[],g=t.extraDone?0:n(p,t.extraAnswered).length,y=document.getElementById("rbExtraCount"),f=document.getElementById("rbExtraSub");
y&&(y.textContent=t.extraDone?"완료":String(g)),f&&!t.extraDone&&(f.textContent=g?`실제 출제 ${g}문제` :"출제 가능한 단어 없음");
}
}
catch{}})(),a();})(),(()=>{const e=AppController.prototype;(e["_rbReviewCountSources"]=function(){const e=this._rbCombinedWords();return{words:e,core:this._rbCoreWordItems(),eligibleWords:this._rbMap(e.filter(e=>this._rbIsReviewWord(e))),eligibleContexts:this._rbMap(this._rbContextItems())};}),(e["_rbReviewCensus"]=function(e=null,t=Date.now(),n=this._rbReviewCountSources()){const{eligibleWords:s,eligibleContexts:r}=n,a=null==e?CoreDB.chapters:[Number(e)],i=(null==e?n.words:n.core.filter(t=>Number(t.ch)===Number(e))).concat(this.getUnifiedPool(a)||[]),o=new Set,c={words:0,context:0,excluded:0,total:0,excludedWords:0,excludedContext:0,scope:null==e?"all":"chapter"};for(const e of i){
const n=this.getItemKey(e,"srs");
if(!n||o.has(n))
continue;
o.add(n);
const a=this.srs.data[n];
!a||(Number(a.nextReviewDate)||0)>t||(c.total++,"word"===e.type&&s.has(n)?c.words++:["sentence","dialogue"].includes(e.type)&&r.has(n)?c.context++:(c.excluded++,"word"===e.type?c.excludedWords++:c.excludedContext++));
}return c;});})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=864e5,s=e=>[...new Set((e||[]).map(String).filter(Boolean))];(t["_rbDueWordRows"]=function(e=Date.now()){const t=[],s=new Set;for(const r of this._rbCombinedWords()){
if(!this._rbIsReviewWord(r))
continue;
const a=this.getItemKey(r,"srs");
if(!a||s.has(a))
continue;
s.add(a);
const i=this.srs.data[a];
if(!i)
continue;
const o=Number(i.nextReviewDate)||0;
if(o>e)
continue;
const c=Date.parse(i.lastStudied||""),l=Number(i.lastReviewAt)||(Number.isFinite(c)?c:0),d=Math.max(0,(e-o) / n),u=Number(i.reps||0)<=2&&l>0&&e-l<=7*n,h=Number(i.lastQuality)>0&&Number(i.lastQuality)<3;
t.push({key:a,next:o,last:l,recent:u,missed:h,score:4*d+(u?6:0)+(h?8:0)});
}return t;}),(t["_rbSelectDailyWordKeys"]=function(e=30,t=[]){const n=Math.min(30,Math.max(0,Number(e)||0)),r=new Set(s(t));if(!n)
return[];const a=this._rbDueWordRows().filter(e=>!r.has(e.key)),i=a.slice().sort((e,t)=>e.next-t.next||e.key.localeCompare(t.key)).slice(0,Math.ceil(n/ 3)),o=new Set(i.map(e=>e.key)),c=a.filter(e=>!o.has(e.key)).sort((e,t)=>t.score-e.score||e.next-t.next||e.key.localeCompare(t.key));return i.concat(c.slice(0,Math.max(0,n-i.length))).map(e=>e.key);}),(t["_rbSelectExtraWordKeys"]=function(e=30,t=[]){return this._rbSelectDailyWordKeys(e,t);}),(t["_rbSelectWordKeys"]=function(e=30,t=[]){return this._rbSelectDailyWordKeys(e,t);}),(t["_rbReviewWaiting"]=function(plan){
 const due=this._rbDueWordRows(),dueKeys=new Set(due.map(row=>row.key));
 const basic=new Set(plan.reviewKeys.filter(key=>!plan.reviewAnswered.includes(key)&&dueKeys.has(key)));
 // Completion, home choices and the next run use the same eligible inventory.
 // Raw due rows may include a weak word already checked today.
 const extra=this._rbExtraCandidates?this._rbExtraCandidates(plan):due.filter(row=>!basic.has(row.key));
 const eligible=new Set(extra.map(row=>row.key));
 const pending=s(plan.extraKeys).filter(key=>!plan.extraAnswered.includes(key)&&eligible.has(key));
 return{due:due.length,basicPending:basic.size,waiting:extra.length,sessionRemaining:pending.length,hasSession:pending.length>0,nextCount:pending.length||Math.min(30,extra.length)};
});t.studyFlow.waitingReviewCompletion={
after:function(frame,result,args){
const t=result;
if(["dailyword","extra50"].includes(this.state?.sessionKind)){
const e=this._rbEnsurePlan(),t=this._rbReviewWaiting(e),n=document.getElementById("completeSub");
n&&(n.textContent=t.waiting?`이번 세트 완료 · 복습 대기 ${t.waiting}개는 홈의 추가 단어 복습에서 이어갈 수 있어요.` :"이번 세트 완료 · 지금 복습할 단어를 모두 확인했어요.");
}
return t;
}
};
(()=>{const t=e._rbEnsurePlan(),n=e._rbReviewWaiting(t),s=document.getElementById("rbWordReviewSub"),r=document.getElementById("rbExtraSub"),a=document.getElementById("rbExtraCount"),i=document.getElementById("rbExtraBtn");if(s&&t.reviewDone&&(s.textContent=n.waiting?`오늘 세트 완료 · 복습 대기 ${n.waiting}개` :"오늘 세트 완료 · 지금 밀린 복습 없음"),r&&(r.textContent=`단어 전체 대기 ${n.due}개 · 기본 남음 ${n.basicPending}개 · 추가 대기 ${n.waiting}개`),a&&(a.textContent=`${n.hasSession?"이번":"다음"} ${n.nextCount}`,a.setAttribute("aria-label",`${n.hasSession?"이번 세트 남음":"다음 세트"} ${n.nextCount}개`)),i){
const e=n.nextCount>0;
i.classList.toggle("done",!e&&t.extraDone),i.setAttribute("aria-label",`추가 단어 복습 · 단어 전체 대기 ${n.due}개 · 추가 대기 ${n.waiting}개 · ${n.hasSession?"이번 세트 남음":"다음 세트"} ${n.nextCount}개`);
const s=i.querySelector(".rb-task-state");
s&&(s.textContent=!e&&t.extraDone?"✓":"○");
const r=i.querySelector("b");
r&&(r.textContent="추가 단어 복습");
}const o=document.getElementById("rbDailyComplete");if(o){
const e=o.querySelector("b");
e&&(e.textContent="오늘의 학습 세트 완료");
}})();})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n="jp_new_word_learning_log_v1",s=(e=Date.now())=>{const t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;};IROHA_GRADE_HOOKS.add("first-learned-grade",{
before:function(){
const t=this.state&&Array.isArray(this.state.queue)?this.state.queue[this.state.idx]:null;
let r="";
try{
t&&(r=String(this.getItemKey(t,"srs")||""));
}
catch{}
const a=!!r&&t&&"word"===t.type&&!(this.srs&&this.srs.data&&this.srs.data[r]);
return{t,r,a};
},
after:function({frame,result,args}){
const{t,r,a}=frame;const i=result;
if(a&&this.srs&&this.srs.data&&this.srs.data[r]){
const e=(()=>{try{
const e=JSON.parse(window.IROHA_STORAGE.getItem(n)||"{}");
return e&&"object"==typeof e&&!Array.isArray(e)?e:{};
}
catch{
return{};
}})(),t=s();
e[t]=(e=>[...new Set((e||[]).map(String).filter(Boolean))])([...(e[t]||[]),r]);
const a=new Date;
a.setDate(a.getDate()-14);
for(const t of Object.keys(e))
t<s(a.getTime())&&delete e[t];
(e=>{try{
window.IROHA_STORAGE.setItem(n,JSON.stringify(e));
}
catch{}})(e),this.srs.data[r].firstLearnedAt=this.srs.data[r].firstLearnedAt||Date.now(),this.srs.data[r]=normalizeSRSData({[r]:this.srs.data[r]})[r];
try{
window.IROHA_STORAGE.setItem(this.srs.storageKey,JSON.stringify(this.srs.data));
}
catch{}
}
return i;
}
});try{
e.exam&&e.exam.refresh();
}
catch{}})(),(()=>{const e=window.app;if(!e||!e.exam)
return;const n=e.exam,s=e=>String(null==e?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[e]),r=(t,n)=>true&&n&&"function"==typeof furigana?furigana(t,n):s(t);if("function"==typeof n.renderLesson){
(($workflowBase98)=>{const irohaNext30=$workflowBase98;
const irohaBoundNext30=IROHA_COMMANDS.bind(irohaNext30,n);
return IROHA_COMMANDS.register(n,"renderLesson","module-05:renderLesson:30",function(){
const t=(irohaBoundNext30(...arguments)),n=this.lessonOptions;if(!n||!n.answered)
return t;const a=this.data&&this.data.progress||{},i=this.question(Array.isArray(a.order)?a.order[a.index]:Number(a.index)+1);if(!i)
return t;const o=n.options&&n.options[n.selected],c=o&&Number(o.id)===Number(i.id);document.querySelectorAll("#screen-exam .exam-choice").forEach((e,t)=>{e.disabled=!0,t===n.selected&&e.classList.add(c?"correct":"wrong"),n.options[t]&&Number(n.options[t].id)===Number(i.id)&&e.classList.add("correct");});const l=document.getElementById("examLessonFeedback");return l&&(l.innerHTML=`<div class="exam-feedback ${c?"good":"bad"}"><div class="jp">${r(i.full,i.reading)}</div><div class="ko">${s(i.ko)}</div><div class="exam-row-actions">${window.IROHA_REPLAY_POLICY?.canReplay(i)?`<button class="exam-btn exam-replay" data-listening-label="다시 듣기" onclick="app.exam.speakQuestion(${Number(i.id)})">다시 듣기</button>`:""}<button class="exam-btn primary" onclick="app.exam.nextLesson()">다음 문제</button></div></div>`),t;},$workflowBase98,{name:"",length:0});})(n["renderLesson"]);
}})(),(()=>{const e=window.app;if(!e||!e.exam)
return;Object.getPrototypeOf(e);const t=e.exam,n=e=>String(null==e?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[e]),s=()=>{const e=document.getElementById("examView");if(!e)
return;const t=[...e.querySelectorAll(".exam-action")],n=t.find(e=>/이어하기|학습 시작/.test(e.textContent||""));if(n){
const e=n.querySelector("b");
e&&(e.textContent="학습 시작");
}const s=t.find(e=>/오늘 복습|전체 실전 복습/.test(e.textContent||""));s&&s.remove();const r=t.find(e=>/^오답/.test((e.querySelector("b")?.textContent||"").trim()));r&&r.remove();const a=[...e.querySelectorAll(".exam-metric")].find(e=>/실전 복습|전체 복습/.test(e.textContent||""));a&&a.remove();};"function"==typeof t.renderHub&&t._addHubRenderHook(null,s);const r=IROHA_DATA.decode("d028");Object.assign(r,{"2匹のうさぎがはねています。":"뛰어오르고","しろくまが水の中から顔を出しています。":"얼굴을 내밀고","鳥が木の枝にとまっています。":"새가 나뭇가지에 앉아"});const a=new Set,i=(e,t)=>String(e.full||"")+"|"+t,o=(t,s=e.furiOn)=>{const r=String(t.full||""),c=String(t.reading||""),l=[];if(s&&!c)
return o(t,!1);for(const[e,n]of t.answers||[]){
const t=String(e||""),s=r.indexOf(t);
t&&s>=0&&l.push({at:s,target:t,reading:String(n||"")});
}l.sort((e,t)=>e.at-t.at);let d="",u=[];if(s)
for(let e=0;e<c.length;e++){
const t=_readingComparable(c[e]);
for(const n of t)
d+=n,u.push(e);
}const h=(e,t)=>s&&t?furigana(e,t):n(e);let m=0,p=0,g=0,y="";for(const e of l){
if(e.at<m)
continue;
const l=r.slice(m,e.at);
let f=p,b=p;
if(s){
const n=_readingComparable(e.reading);
if(!n)
return o(t,!1);
let s=-1,r=-1;
for(let e=d.indexOf(n,g);e>=0;e=d.indexOf(n,e+1)){
const t=(furigana(l,c.slice(p,u[e])).match(/<ruby>/g)||[]).length;
t>r&&(s=e,r=t);
}
if(s<0)
return o(t,!1);
f=u[s],b=u[s+n.length-1]+1,g=s+n.length;
}
y+=h(l,c.slice(p,f));
const w=i(t,e.at),v=a.has(w);
y+=`<button type="button" class="exam-inline-mask${v?" revealed":""}" aria-label="${v?"정답 숨기기":"빈칸 정답 보기"}" aria-expanded="${v}" data-mask-key="${n(w)}" data-answer="${n(e.target)}" data-reading="${n(e.reading)}" onclick="app.exam.toggleInlineExample(this)">${v?h(e.target,e.reading):"＿＿＿"}</button>`,m=e.at+e.target.length,p=b;
}return y+h(r.slice(m),c.slice(p));};(t["toggleInlineExample"]=function(t){const s=!t.classList.contains("revealed");t.classList.toggle("revealed",s),t.setAttribute("aria-expanded",String(s)),t.setAttribute("aria-label",s?"정답 숨기기":"빈칸 정답 보기"),s?a.add(t.dataset.maskKey):a.delete(t.dataset.maskKey),t.innerHTML=s?true&&t.dataset.reading?furigana(t.dataset.answer,t.dataset.reading):n(t.dataset.answer):"＿＿＿";const r=t.closest(".exam-example-row"),i=r&&r.querySelector("div>span");if(!r||!i||!r._irohaFullKo)
return;const o=[...r.querySelectorAll(".exam-inline-mask")],c=o.length>0&&o.every(e=>e.classList.contains("revealed"));i.textContent=c?r._irohaFullKo:r._irohaMaskedKo;});if("function"==typeof e.showToast){
const t=e.showToast.bind(e);
(IROHA_COMMANDS.register(e,"showToast","feature:097-iroha_data.js:99",function(e){
if(!/후리가나|ふりがな|^읽는 법 (표시|숨김)$/i.test(String(e||"")))
return(t.apply(this,arguments));},undefined,{name:"",length:1}));
}s();})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=e=>[...new Set((e||[]).map(String).filter(Boolean))],s=e=>{const t=new Map;for(const n of e._rbCombinedWords()){
if(!e._rbIsReviewWord(n))
continue;
let s="";
try{
s=String(e.getItemKey(n,"srs")||"");
}
catch{}
s&&e.srs.data[s]&&!t.has(s)&&t.set(s,n);
}return t;};(t["_rbSelectFreeReviewKeys"]=function(e=30,t=[]){const r=Date.now(),a=new Set(n(t)),i=[];for(const[e]of s(this)){
if(a.has(e))
continue;
const t=this.srs.data[e]||{},n=Number(t.nextReviewDate)||0;
if(n&&n<=r)
continue;
const s=Number(t.lastReviewAt)||Date.parse(t.lastStudied||"")||0,o=Number(t.lastQuality)||0,c=Number(t.lapses)||0,l=Number(t.reps)||0,d=Number(t.interval)||0;
let u=0;
o>0&&o<4&&(u+=5e4),c&&(u+=Math.min(18e3,2200*c)),u+=Math.max(0,9e3-900*l)+Math.max(0,6e3-180*d),s&&(u+=Math.min(8e3,(r-s) / 864e5*140)),i.push({key:e,score:u});
}i.sort((e,t)=>t.score-e.score||e.key.localeCompare(t.key));const o=i.slice(0,Math.min(i.length,Math.max(2*e,e))),c=[];for(;o.length&&c.length<e;){
const e=Math.min(8,o.length),t=Math.floor(Math.random()*e);
c.push(o.splice(t,1)[0].key);
}return c;}),(t["_rbExtraCandidates"]=function(plan=this._rbEnsurePlan()){return window.IROHA_DAILY_PLAN_V2.extraWordRows(this._rbDueWordRows(),plan,window.IROHA_MASTERED_CHECK?.plan()?.keys||[],at=>IROHA_REVIEW_POLICY.day(at),this.srs.data);}), (t["startExtra30"]=function(){const e=this._rbEnsurePlan();const rows=this._rbExtraCandidates(e),eligible=new Set(rows.map(row=>row.key)),pending=n(e.extraKeys).filter(key=>eligible.has(key));if(!pending.length){
e.extraKeys=window.IROHA_DAILY_PLAN_V2.mix(rows.sort((a,b)=>a.next-b.next||b.score-a.score),{group:row=>String(row.item?.ch||row.item?._examUnit||"other"),limit:30}).map(row=>row.key),e.extraAnswered=[],e.extraDone=!1,e.freeReviewVersion=30,this._rbSavePlan(e);
}else{e.extraKeys=n([...e.extraAnswered,...pending]);this._rbSavePlan(e);}return e.extraKeys.length?this._rbStartRoutine("extra50",e.extraKeys,e.extraAnswered):this.showToast("자유 복습할 학습 단어가 아직 없어요",1400);}),t.startExtra50=t.startExtra30,"function"==typeof t.showCompleteScreen&&(t.studyFlow.extraReviewCompletion={
before:function(){
const t=this.state&&this.state.sessionKind,s="extra50"===t?n(this._rbEnsurePlan().extraKeys):[];
return{t,s};
},
after:function(frame,result,args){
const{t,s}=frame;const r=result;
if("extra50"===t&&s.length){
const e=this._rbEnsurePlan();
e.extraRuns=(Number(e.extraRuns)||0)+1,e.extraSeenKeys=n([...(e.extraSeenKeys||[]),...s]),e.extraKeys=[],e.extraAnswered=[],e.extraDone=false,e.freeReviewVersion=30,this._rbSavePlan(e);
try{
this._rbClearSession("extra50");
}
catch{}
setTimeout(()=>this.renderZenHome(),0);
}
return r;
}
});(()=>{const t=document.getElementById("rbContextBtn"),n=document.querySelector("#screen-zen .rb-section[aria-label=\"선택 복습\"] .rb-list");t&&n&&t.parentElement!==n&&(t.classList.remove("rb-task"),t.classList.add("rb-row","rb-context-extra"),n.appendChild(t));const s=e._rbEnsurePlan(),r=Math.max(0,Number(s.extraRuns)||0),a=1,i=document.getElementById("rbExtraBtn"),o=i&&i.querySelector("b"),c=document.getElementById("rbExtraSub"),l=document.getElementById("rbExtraCount");o&&(o.textContent="자유 단어 복습 30"),c&&(c.textContent=a?`회당 최대 30개` :"추가 복습 완료"),l&&(l.textContent=a?`회당 최대 30개` :"완료"),i&&(i.classList.toggle("limit-reached",0===a),i.disabled=0===a,i.setAttribute("aria-disabled",String(0===a)));})();})(),(()=>{const e=[{id:"ba",label:"가정형 ～ば",desc:"~하면"},{id:"tara",label:"가정형 ～たら",desc:"~하면/~했을 때"},{id:"nakereba",label:"부정 가정 ～なければ",desc:"~하지 않으면"},{id:"must",label:"의무 ～なければなりません",desc:"~해야 합니다"},{id:"temoii",label:"허가 ～てもいい",desc:"~해도 됩니다"},{id:"tewaikenai",label:"금지 ～てはいけない",desc:"~하면 안 됩니다"},{id:"nakutemoii",label:"불필요 ～なくてもいい",desc:"~하지 않아도 됩니다"}];for(const t of e)
ConjugationDB.forms.some(e=>e.id===t.id)||ConjugationDB.forms.push(Object.assign({defaultOn:!0},t));const t=conjugate;IROHA_COMMANDS.register(window,"conjugate","conjugation:additional-forms",function(e,n,s){const r=String(e||"").trim().split(" ")[0];if("ba"===s){
if(3===n)
return/する$/.test(r)?r.slice(0,-2)+"すれば":"くれば";
if(2===n)
return r.slice(0,-1)+"れば";
const e={う:"え",く:"け",ぐ:"げ",す:"せ",つ:"て",ぬ:"ね",ぶ:"べ",む:"め",る:"れ"}[r.slice(-1)];
return e?r.slice(0,-1)+e+"ば":null;
}if(["tara","nakereba","must","temoii","tewaikenai","nakutemoii"].includes(s)){
const e=(t(r,n,"ta")),a=(t(r,n,"te")),i=(t(r,n,"nai"));
if("tara"===s)
return e?e+"ら":null;
const o=i?i.replace(/ない$/,"なければ"):null;
if("nakereba"===s)
return o;
if("must"===s)
return o?o+" なりません":null;
if("temoii"===s)
return a?a+"も いいです":null;
if("tewaikenai"===s)
return a?a+"は いけません":null;
if("nakutemoii"===s)
return i?i.replace(/ない$/,"なくても いいです"):null;
}return(t(e,n,s));},undefined,{name:"conjugate",length:3});})(),(()=>{if(window.__irohaGrammarConceptSplitV5)
return;window.__irohaGrammarConceptSplitV5=!0;const e=void 0!==GrammarPatternDB&&GrammarPatternDB&&GrammarPatternDB.patterns;if(!Array.isArray(e))
return;const t=e=>{const t=(r=e.p,String(r||"").replace(/\s+/g,"")),n=String(e.desc||""),s=String(e.group||"grammar");var r;return"exp"===s?"ことがありますか"===t?"exp-question":"ことがありません"===t?"exp-negative":"exp-positive":"time"===s?"前に"===t?"time-before":"time-after":"diff"===s?"にくい"===t?"diff-hard":"diff-easy":"te"===s?"ています"===t?"te-progress":"てあります"===t?"te-result":"てください"===t?"te-request":"te-permission":"uncertain"===s?"かどうか"===t?"uncertain-whether":"uncertain-maybe":"habit"===s?"ようにしています"===t?"habit-effort":"habit-rule":"condition"===s?"たら"===t?"condition-tara":"condition-ba":"concession"===s?"なくても"===t?"concession-nakutemo":"ても"===t?"concession-temo":"concession-demo":"giving"===s?{あげる:"giving-ageru",もらう:"giving-morau",くれる:"giving-kureru",てあげる:"giving-teageru",てもらう:"giving-temorau",てくれる:"giving-tekureru"}[t]||s:"request"===s?"てもらえますか"===t?"request-polite":"request-want":"contrast"===s?"ではなくて"===t?"contrast-not":"なのに"===t?"contrast-noun-noni":"contrast-verb-noni":"inference"===s?/^よう/.test(t)?"inference-you":/^らしい/.test(t)?"inference-rashii":"そうです"===t&&/전해|전언/.test(n)?"inference-sou-hearsay":"inference-sou-appearance":s;},n=new Map;for(const s of e){
const e=String(s.group||""),r=t(s);
s._irohaLegacyGroup=e,s.group=r,e&&r&&e!==r&&(n.has(e)||n.set(e,new Set),n.get(e).add(r));
}["jp_grammar_mastery_srs_v4","jp_grammar_mastery_srs_v3","jp_conjugation_concept_srs_v2"].forEach(e=>{let t;try{
t=JSON.parse(window.IROHA_STORAGE.getItem(e)||"{}");
}
catch{
return;
}if(!t||"object"!=typeof t||Array.isArray(t))
return;const s=Date.now();let r=!1;for(const[e,a]of n){
const n=t["gm:connector:"+e]||t["concept:connector:"+e];
if(n)
for(const e of a){
const a="gm:connector:"+e;
t[a]||(t[a]={...n,reps:Math.min(1,Math.max(0,Number(n.reps)||0)),interval:1,next:Math.min(Number(n.next)||s,s+864e5),lastQuality:Math.min(2,Math.max(1,Number(n.lastQuality)||1)),migratedFromGrouped:!0},r=!0);
}
}if(r)
try{
window.IROHA_STORAGE.setItem(e,JSON.stringify(t));
}
catch{}});try{
"1"!==window.IROHA_STORAGE.getItem("jp_grammar_concept_split_v5")&&(window.IROHA_STORAGE.removeItem("jp_grammar_mastery_daily_v3"),window.IROHA_STORAGE.setItem("jp_grammar_concept_split_v5","1"));
}
catch{}})(),window.IROHA_550_CONTENT=IROHA_DATA.decode("d029"),(()=>{
"use strict";
const e=window.app;
if(!e)
return;
const t={"富士山に 登った ことが あります。":["富士山","登る"],"京都に 行った ことが あります。":["京都","行く"],"日本で 寿司を 食べた ことが あります。":["日本","寿司","食べる"],"この 本を 読んだ ことが あります。":["この","本","読む"],"富士山に 登った ことが ありますか。":["富士山","登る"],"京都に 行った ことが ありますか。":["京都","行く"],"日本で 寿司を 食べた ことが ありますか。":["日本","寿司","食べる"],"この 本を 読んだ ことが ありますか。":["この","本","読む"],"富士山に 登った ことが ありません。":["富士山","登る"],"京都に 行った ことが ありません。":["京都","行く"],"日本で 寿司を 食べた ことが ありません。":["日本","寿司","食べる"],"この 本を 読んだ ことが ありません。":["この","本","読む"],"早く 寝た ほうが いいです。":["早く","寝る"],"薬を 飲んだ ほうが いいです。":["薬","飲む"],"説明を 読んだ ほうが いいです。":["説明","読む"],"朝ご飯を 食べた ほうが いいです。":["朝ご飯","食べる"],"早く 寝た ほうが いいですよ。":["早く","寝る"],"本を 読んだり、音楽を 聞いたり します。":["本","読む","音楽","聞く","する"],"申し込む 前に、料金を 確認して ください。":["申し込む","前","料金","確認する"],"寝る 前に 歯を 磨きます。":["寝る","前","歯","磨く"],"学校に 行く 前に 朝ご飯を 食べます。":["学校","行く","前","朝ご飯","食べる"],"友達が 来る 前に 部屋を 掃除します。":["友達","来る","前","部屋","掃除","する"],"公園を 歩く 前に 水を 飲みます。":["公園","歩く","前","水","飲む"],"会議が 終わった 後で、担当者に 電話します。":["会議","終わる","後で","担当者","電話","する"],"ご飯を 食べた 後で 歯を 磨きます。":["ご飯","食べる","後で","歯","磨く"],"本を 読んだ 後で 寝ます。":["本","読む","後で","寝る"],"銀行に 行った 後で 買い物を します。":["銀行","行く","後で","買い物","する"],"少し 寝た 後で 勉強します。":["少し","寝る","後で","勉強","する"],"予約が あれば、窓口に 並ばなくても いいです。":["予約する","窓口","並ぶ"],"心配しなくても いいです。":["心配する"],"明日は 来なくても いいです。":["明日","来る"],"この 靴は 歩きにくいです。":["この","靴","歩く"],"この 本は 読みやすいです。":["この","本","読む"],"今、本を 読んで います。":["今","本","読む"],"会議の 資料は、机の 上に 置いて あります。":["会議","資料","机","上","置く"],"予約した 人の 名前が 書いて あります。":["予約する","人","名前","書く"],"窓が 開けて あります。":["窓","開ける"],"ここに 名前を 書いて ください。":["ここ","名前","書く"],"ここで 写真を 撮っても いいです。":["ここ","写真","撮る"],"写真を 撮らないで ください。":["写真","撮る"],"締め切りまでに 申し込まなければ なりません。":["締め切り","申し込む"],"明日は 学校に 行かなければ なりません。":["明日","学校","行く"],"音楽を 聞きながら 勉強します。":["音楽","聞く","勉強","する"],"明日は 雨が 降ると 思います。":["明日","雨","降る","思う"],"彼が 来るか どうか 分かりません。":["彼","来る","分かる"],"さくらという 店に 行きました。":["さくら","店","行く"],"健康の ために、毎日 歩く ように しています。":["健康","毎日","歩く"],"毎日 歩く ように しています。":["毎日","歩く"],"夜は コーヒーを 飲まない ことに しています。":["夜","コーヒー","飲む"],"夜は お菓子を 食べない ことに しています。":["夜","お菓子","食べる"],"今日は 早く 寝る ことに します。":["今日","早く","寝る"],"駅に 着いたら、私に 連絡して ください。":["駅","着く","私","連絡する"],"駅に 着いたら 電話して ください。":["駅","着く","電話","する"],"勉強すれば 勉強するほど 面白く なります。":["勉強する","面白い","なる"],"時間が あれば、手伝います。":["時間","ある","手伝う"],"走れば 間に 合います。":["走る","間に合う"],"私が 行かなくても 大丈夫です。":["私","行く","大丈夫"],"長く 待つのが いやに なります。":["長い","待つ","いやだ","なる"],"明日は 雨が 降っても、出かけます。":["明日","雨","降る","出かける"],"雨が 降っても 行きます。":["雨","降る","行く"],"日曜日でも 働きます。":["日曜日","働く"],"今、家に 帰った ところです。":["今","家","帰る"],"明日は 雨が 降るかもしれません。":["明日","雨","降る"],"日本へ 行った ことが あります。":["日本","行く"],"約束を 忘れない ように、手帳に 書きました。":["約束","忘れる","手帳","書く"],"忘れない ように 手帳に メモします。":["忘れる","手帳","メモ","する"],"「ありがとう」という 意味で 頭を 下げました。":["ありがとう","意味","頭","下げる"],"私は 友達に 本を あげました。":["私","友達","本","あげる#give"],"私は 友達に 本を もらいました。":["私","友達","本","もらう"],"友達が 私に 本を くれました。":["友達","私","本","くれる"],"私は 弟に 日本語を 教えて あげました。":["私","弟","日本語","教える","あげる#give"],"私は 同僚に 資料を 調べて もらいました。":["私","同僚","資料","調べる","もらう"],"私は 先生に 日本語を 教えて もらいました。":["私","先生","日本語","教える","もらう"],"同僚が 私の 仕事を 手伝って くれました。":["同僚","私","仕事","手伝う","くれる"],"友達が 宿題を 手伝って くれました。":["友達","宿題","手伝う","くれる"],"窓を 開けて もらえますか。":["窓","開ける","もらう"],"友達に 手伝って もらいたいです。":["友達","手伝う","もらう"],"昨日は 食べすぎました。":["昨日","食べる"],"内容を 確認してから、メールを 送ります。":["内容","確認する","メール","送る"],"ご飯を 食べてから 出かけます。":["ご飯","食べる","出かける"],"交換では なくて 返品したいです。":["交換する","返品する"],"道が 濡れて います。雨が 降った ようです。":["道","濡れる","雨","降る"],"地面が 濡れて います。雨が 降った ようですね。":["地面","濡れる","雨","降る"],"地面が 濡れて います。雨が 降った ようです。":["地面","濡れる","雨","降る"],"明日は 雨が 降るらしいんです。":["明日","雨","降る"],"明日は 雨が 降るらしいです。":["明日","雨","降る"],"空が 暗く なりました。もうすぐ 雨が 降りそうです。":["空","暗い","なる","もうすぐ","雨","降る"],"空が 暗いです。雨が 降りそうです。":["空","暗い","雨","降る"],"空が 暗く、雨が 降りそうで、傘を 持って 行きます。":["空","暗い","雨","降る","傘","持つ","行く"],"天気予報では、明日は 雨が 降るそうです。":["天気予報","明日","雨","降る"],"何度も 説明したのに、まだ 分かって もらえません。":["何度も","説明する","まだ","分かる","もらう"],"勉強したのに、忘れました。":["勉強する","忘れる"],"今日は 日曜日なのに、仕事が あります。":["今日","日曜日","仕事"],"日曜日なのに、仕事が あります。":["日曜日","仕事"],"明日は 行くって 言って いました。":["明日","行く","言う"],"私は 先生に 呼ばれました。":["私","先生","呼ぶ"],"子どもは 父に ほめられました。":["子ども","父","ほめる"],"先生は 学生に 作文を 書かせました。":["先生","学生","作文","書く"],"母は 子どもに 野菜を 食べさせました。":["母","子ども","野菜","食べる"],"大切な 書類を 忘れて しまいました。":["大切","書類","忘れる"],"電車の 中に 傘を 置いて しまいました。":["電車","中","傘","置く"],"会議の 前に、資料を 読んで おきます。":["会議","前","資料","読む"],"旅行の 前に、ホテルを 予約して おきます。":["旅行","前","ホテル","予約する"],"日本に 来た ばかりなので、まだ 道が 分かりません。":["日本","来る","まだ","道","分かる"],"昼ご飯を 食べた ばかりなので、おなかが すいて いません。":["昼ご飯","食べる","おなかがすく"],"この 店では、すべての 商品が 安い わけでは ありません。":["この","店","すべて","商品","安い"],"嫌いな わけでは ありませんが、今日は 食べたく ありません。":["嫌い","今日","食べる"],"先生は 今、研究室に いらっしゃいます。":["先生","今","研究室","いらっしゃる"],"先生は この 本を お読みになります。":["先生","この","本","読む"],"私は 明日、先生の 研究室に うかがいます。":["私","明日","先生","研究室","伺う"],"私は 田中と 申します。":["私","田中","申す"],"明日は 本を 読まなければ なりません。":["明日","本","読む"],"授業の 前に、本を 読んで おきます。":["授業","前","本","読む"],"夜は お酒を 飲まない ことに しています。":["夜","お酒","飲む"],"友達が 来るか どうか 分かりません。":["友達","来る","分かる"]},n={登る:["登る"],登った:["登る"],登って:["登る"],登ります:["登る"],登らない:["登る"],行く:["行く"],行った:["行く"],行って:["行く"],行き:["行く"],行きます:["行く"],行かない:["行く"],行かなくても:["行く"],行かなければ:["行く"],食べる:["食べる"],食べた:["食べる"],食べて:["食べる"],食べます:["食べる"],食べない:["食べる"],食べ:["食べる"],食べられました:["食べる"],食べました:["食べる"],食べさせました:["食べる"],食べていました:["食べる"],読む:["読む"],読んだ:["読む"],読んで:["読む"],読み:["読む"],読みます:["読む"],読まない:["読む"],読まなければ:["読む"],読まなくても:["読む"],お読みになります:["読む"],お読みします:["読む"],読ませます:["読む"],読まれません:["読む"],寝る:["寝る"],寝た:["寝る"],寝て:["寝る"],寝ます:["寝る"],寝ない:["寝る"],飲む:["飲む"],飲んだ:["飲む"],飲んで:["飲む"],飲み:["飲む"],飲みます:["飲む"],飲まない:["飲む"],飲みません:["飲む"],歩く:["歩く"],歩いた:["歩く"],歩いて:["歩く"],歩き:["歩く"],歩きます:["歩く"],歩かない:["歩く"],申し込む:["申し込む"],申し込んだ:["申し込む"],申し込んで:["申し込む"],申し込み:["申し込む"],申し込まなければ:["申し込む"],申し込まなくても:["申し込む"],来る:["来る"],来た:["来る"],来て:["来る"],来ます:["来る"],来ない:["来る"],来れば:["来る"],来なくても:["来る"],終わる:["終わる"],終わった:["終わる"],終わって:["終わる"],終わり:["終わる"],心配しない:["心配する"],心配して:["心配する"],心配します:["心配する"],心配しなければ:["心配する"],心配しなくても:["心配する"],置く:["置く"],置いて:["置く"],置いた:["置く"],置き:["置く"],書く:["書く"],書いて:["書く"],書かない:["書く"],書いた:["書く"],書き:["書く"],書かせました:["書く"],書きました:["書く"],書かれました:["書く"],書けました:["書く"],開ける:["開ける"],開けて:["開ける"],開けた:["開ける"],開けます:["開ける"],開けない:["開ける"],撮る:["撮る"],撮った:["撮る"],撮って:["撮る"],撮ります:["撮る"],撮らない:["撮る"],聞く:["聞く"],聞いた:["聞く"],聞いて:["聞く"],聞き:["聞く"],聞きます:["聞く"],降る:["降る"],降った:["降る"],降って:["降る"],降り:["降る"],降ります:["降る"],降らない:["降る"],降っても:["降る"],降ったら:["降る"],降る前に:["降る"],降ったので:["降る"],着く:["着く"],着いた:["着く"],着き:["着く"],着いて:["着く"],着きます:["着く"],着かない:["着く"],着いたら:["着く"],着いたのに:["着く"],着いても:["着く"],着く前に:["着く"],勉強すれば:["勉強する"],勉強する:["勉強する"],勉強して:["勉強する"],勉強した:["勉強する"],勉強しない:["勉強する"],走る:["走る"],走った:["走る"],走って:["走る"],走ります:["走る"],走らない:["走る"],走れば:["走る"],待つ:["待つ"],待った:["待つ"],待って:["待つ"],待ちます:["待つ"],待たない:["待つ"],帰る:["帰る"],帰った:["帰る"],帰って:["帰る"],帰り:["帰る"],帰ります:["帰る"],帰らない:["帰る"],忘れる:["忘れる"],忘れた:["忘れる"],忘れて:["忘れる"],忘れます:["忘れる"],忘れない:["忘れる"],あげました:["あげる#give"],あげます:["あげる#give"],あげて:["あげる#give"],あげる:["あげる#give"],もらいました:["もらう"],もらいます:["もらう"],もらって:["もらう"],もらう:["もらう"],くれました:["くれる"],くれます:["くれる"],くれて:["くれる"],くれる:["くれる"],教える:["教える"],教えた:["教える"],教えて:["教える"],教えます:["教える"],教えない:["教える"],手伝う:["手伝う"],手伝った:["手伝う"],手伝って:["手伝う"],手伝い:["手伝う"],手伝います:["手伝う"],手伝わない:["手伝う"],確認して:["確認する"],確認した:["確認する"],確認する:["確認する"],確認し:["確認する"],並ばなくても:["並ぶ"],並んでも:["並ぶ"],並ばないで:["並ぶ"],並んだら:["並ぶ"],説明した:["説明する"],説明して:["説明する"],説明し:["説明する"],説明します:["説明する"],呼ばれました:["呼ぶ"],呼びました:["呼ぶ"],呼ばせました:["呼ぶ"],呼べました:["呼ぶ"],ほめられました:["ほめる"],ほめました:["ほめる"],ほめさせました:["ほめる"],ほめていました:["ほめる"],予約して:["予約する"],予約した:["予約する"],予約する:["予約する"],予約し:["予約する"],あれば:["ある"],あっても:["ある"],あったのに:["ある"],あるまで:["ある"],安い:["安い"],安く:["安い"],安かった:["安い"],安かったら:["安い"],安くて:["安い"],嫌いな:["嫌い"],嫌い:["嫌い"],嫌いに:["嫌い"],嫌いだ:["嫌い"],嫌いで:["嫌い"],いらっしゃいます:["いらっしゃる"],おります:["おる"],まいります:["まいる"],うかがいます:["伺う"],おいでになります:["おいでになる"],お帰りになります:["お帰りになる"],申します:["申す"],おっしゃいます:["おっしゃる"],なさいます:["なさる"],という:[],と:[],でも:[],ではなくて:[],をなくて:[],のに:[],なのに:[],まで:[],から:[],に:[],を:[],사전형:[],た형:[],て형:[],ない형:[],ます형어간:[],동사보통형:[],"사전형·ない형":[],"사전형·가능형·ない형":[],ば형과사전형:[],て형과ます형어간:[],た형과ない형:[],동사て형:[],동사た형:[],い형용사보통형:[],"な형용사어간+な":[],"명사·な형용사어간":[],"명사+なのに":[],"た형+ら":[],"て형+も":[],"ない형의ない→なければ":[],"ない형의ない→なくても":[]},s=e=>String(e??"").replace(/\s+/g,""),r={すべて:["全て"],今:["いま"],磨く:["みがく"],面白い:["おもしろい"],子ども:["子供"],傘:["かさ"],昼ご飯:["昼ごはん"],降る:["雨が降る"],心配だ:["心配"]};
let a=new Map,i="",o="";
const c=e=>!!e&&(Number(e.reps)>0||Number(e.lapses)>0||Number(e.lastQuality)>0||!!e.lastStudied||Number(e.lastReviewAt)>0||Number(e.lastPracticeAt)>0);
let cachedWords=null,cachedSrs=null;
function l(){const t=e._rbCombinedWords(),raw=IROHA_STORAGE.getItem(e.srs.storageKey);if(t===cachedWords&&raw===cachedSrs)
return;cachedWords=t,cachedSrs=raw;const n=[...new Set(t.map(t=>e.getItemKey(t,"srs")).filter(t=>c(e.srs.data[t])))].sort().join("|")+"::"+t.map(t=>e.getItemKey(t,"srs")).join("|");if(n===o)
return;o=n,a=new Map;const r=(e,t)=>{if(!(e=s(e)))
return;const n=a.get(e)||[];n.includes(t)||n.push(t),a.set(e,n);};for(const n of t){
const t=e.getItemKey(n,"srs");
if(!c(e.srs.data[t]))
continue;
const s=String(n.q||n.k||"");
if(r(s,t),s.includes("・"))
for(const e of s.split("・"))
r(e,t);
if("月曜日～日曜日"===s)
for(const e of["月","火","水","木","金","土","日"])
r(e+"曜日",t);
"あげる"===s&&/주다/.test(n.a||n.m||"")&&r("あげる#give",t);
}i="learned-v16:"+IROHA_IDENTITY.hash(n);}
function d(e){const t=[e,...(r[e]||[])];return[...new Set(t.flatMap(e=>a.get(s(e))||[]))];}
const u=e=>["さくら","ありがとう"].includes(e)||d(e).length>0;
function h(e){const t=s(e);if(!/[ぁ-ゖァ-ヺ一-龯]/.test(t)||/[가-힣]/.test(t))
return!0;const r=n[t];return Array.isArray(r)&&r.every(u);}
function m(e){const n=e._gmWordKey?[e._gmBaseWord]:t[e.full];if(!Array.isArray(n))
return null;const s=[...n];return String(e.q||"").includes("「寝る 前に」")&&s.push("寝る","前","後で"),{...e,_gmRequiredWords:[...new Set(s)],_gmVocabularyPolicy:16};}
window.IROHA_GRAMMAR_VOCAB_V16={refresh:l,known:u,keysFor:d,optionKnown:h,annotate:m,eligible:function(t){const n=m(t);return!!(n&&Array.isArray(n.opts)&&4===n.opts.length&&4===new Set(n.opts.map(s)).size&&n.opts.includes(n.a))&&(n._gmWordKey?!!c(e.srs.data[n._gmWordKey])&&n._gmRequiredWords.every(u):n._gmRequiredWords.every(u)&&n.opts.every(h)&&(!n._gmWrong||h(n._gmWrong)));},hasRecord:c,signature:()=>(l(),i),currentSignature:()=>i};
})(),(()=>{const e=window.app;if(!e)
return;const eligibleExamples=new WeakMap;
const t=window.IROHA_GRAMMAR_VOCAB_V16,n=Object.getPrototypeOf(e),s=20,r=864e5,a="jp_grammar_mastery_srs_v4",i="jp_grammar_mastery_daily_v3",o=["jp_grammar_mastery_srs_v3","jp_conjugation_concept_srs_v2"],c=(e,t)=>{try{
const n=JSON.parse(window.IROHA_STORAGE.getItem(e)||"null");
return null==n?t:n;
}
catch{
return t;
}},l=(e,t)=>{try{
return window.IROHA_STORAGE.setItem(e,JSON.stringify(t)),!0;
}
catch{
return!1;
}},d=e=>[...new Set((e||[]).map(String).filter(Boolean))],u=()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;},h=t=>e.shuffle(t.slice()),m=new Set(["teiru","tara","nakereba","must","temoii","tewaikenai","nakutemoii"]),p=e=>{if(e.isAdj)
return e.adjType;if(3===e.group)
return/する$/.test(e.baseH)?"suru":"kuru";if(2===e.group)
return"g2";const t=String(e.baseH||"");return["te","ta"].includes(e.formId)&&"いく"===t?"g1-iku-irregular":`g1-${t.slice(-1)}`;},g=(e,t,n)=>{if("ある"===e){
const e={nai:"ない",nakereba:"なければ",must:"なければ なりません",nakutemoii:"なくても いいです"};
if(e[n])
return e[n];
}return conjugate(e,t,n);},y=e=>e.isAdj?`gm:adj:${e.adjType}:${e.formId}` :m.has(e.formId)?`gm:pattern:${e.formId}` :`gm:verb:${e.formId}:${p(e)}`,f=e=>e.isAdj?`${"i"===e.adjType?"い":"な"}형용사 · ${e.formLabel}` :m.has(e.formId)?e.formLabel:`${p(e).replace("g1-","1그룹 ").replace("g2","2그룹").replace("suru","する").replace("kuru","来る")} · ${e.formLabel}`,b=new Set(["においがする","見える","晴れる","死ぬ","できる","決まる","消える","閉まる","変わる","なる","助かる"]),w=e=>{const t=String(e?.q||"").trim(),n=String(e?.baseH||"").trim(),s=String(e?.formId||"");return!(!t||!n||/[~～]/.test(t)||/[~～]/.test(n)||["tai","must","temoii","tewaikenai","nakutemoii"].includes(s)&&b.has(t));},v=window.IROHA_550_CONTENT.grammar,_=new Set(Object.keys(v).map(e=>"gm:connector:"+e));let S=null,x="";const k=new WeakMap,A=()=>{const n=e.getUnlockedForms(),s=n.join("|")+"|"+[...e.activeChapters].join(",")+"|"+t.signature();if(S&&s===x)
return S;const r=[...buildConjugationPool(n.filter(e=>!e.startsWith("a_"))),...buildAdjPool(n.filter(e=>e.startsWith("a_")))],a=new Map,seenQuestionIds=new Set;for(const t of r){
if(!/^[ぁ-ゖー]+$/.test(t.baseH||"")||!t.isAdj&&!/^[123]$/.test(String(t.group)))
continue;
const n={...t,_gmWordKey:e.getItemKey({type:"word",ch:t.ch,q:t.q,h:t.h,a:t.m},"srs"),_gmBaseWord:t.q,_gmWordMeaning:t.m};
if(n.isAdj)
"しんぱい"===n.baseH&&(n.adjType="na",n.baseH="しんぱいだ",n.q="心配だ"),n.a=conjugateAdj(n.baseH,n.adjType,n.formId);
else{
if("複雑"===n.q)
continue;
"寒くなる"===n.q&&(n.baseH="さむくなる"),"おちる"===n.baseH&&(n.group=2),"きにいる"===n.baseH&&(n.group=1),n.a=g(n.baseH,n.group,n.formId);
}
if(!w(n)||!n.a||/undefined|NaN/.test(n.a))
continue;
const questionId=e.getItemKey(n,"conj");
if(questionId&&seenQuestionIds.has(questionId))
continue;
questionId&&seenQuestionIds.add(questionId);
const s=y(n);
a.has(s)||a.set(s,{key:s,kind:"conj",label:f(n),items:[]}),a.get(s).items.push(n);
}for(const[e,t]of I()){
const n=`gm:connector:${e}`,s=d(t.map(e=>String(e.desc||"").trim()).filter(Boolean));
a.set(n,{key:n,kind:"connector",label:`문법 접속 · ${s.join(" / ")||e}`,patterns:t});
}for(const[e,t]of Object.entries(v)){
const n="gm:connector:"+e;
a.has(n)?a.get(n)._550Rows=t:a.set(n,{key:n,kind:"connector",label:"550 문장 적용 · "+t[0].rule,patterns:[],_550Rows:t});
}return S=a,x=s,a;},I=()=>{const e=new Map;for(const t of GrammarPatternDB.patterns||[]){
const n=String(t.group||"").trim();
n&&(e.has(n)||e.set(n,[]),e.get(n).push(t));
}return e;},E=()=>(()=>{const e=c(a,null);if(e&&"object"==typeof e&&!Array.isArray(e))
return e;const t=o.map(e=>({key:e,data:c(e,{})})).filter(e=>e.data&&"object"==typeof e.data&&!Array.isArray(e.data)),n=Date.now(),s=new Set(I().keys()),i={},d=new Set(["gm:verb:te:g1-u-tsu-ru","gm:verb:ta:g1-u-tsu-ru","gm:verb:te:g1-mu-bu-nu","gm:verb:ta:g1-mu-bu-nu","gm:verb:te:g1-く","gm:verb:ta:g1-く"]),u=e=>{const[t,n]=e.split(":").slice(-2),s=`gm:verb:${t}:`;return("g1-u-tsu-ru"===n?["g1-う","g1-つ","g1-る"]:"g1-mu-bu-nu"===n?["g1-む","g1-ぶ","g1-ぬ"]:["g1-く","g1-iku-irregular"]).map(e=>`${s}${e}`);},h=(e,t)=>{const s=i[e];i[e]=s?{...s,reps:Math.min(Number(s.reps)||0,Number(t.reps)||0),lapses:Math.max(Number(s.lapses)||0,Number(t.lapses)||0),interval:Math.min(Number(s.interval)||1,Number(t.interval)||1),next:Math.min(Number(s.next)||n,Number(t.next)||n),last:Math.max(Number(s.last)||0,Number(t.last)||0),lastQuality:Math.min(Number(s.lastQuality)||1,Number(t.lastQuality)||1)}:{...t};};for(const e of t)
for(const[t,a]of Object.entries(e.data)){
const e=a&&"object"==typeof a?a:{};
let i=t.replace(/^concept:(adj|pattern|verb):/,"gm:$1:");
if(i.startsWith("gm:connector:")){
const e=i.slice(13).split(":")[0].replace(/-(appearance|hearsay)$/,"");
if(!s.has(e))
continue;
i=`gm:connector:${e}`;
}
if(d.has(i))
for(const t of u(i))
h(t,{...e,reps:0,interval:1,next:Math.min(Number(e.next)||n,n+r),lastQuality:1,migratedFromGrouped:!0});
else
h(i,e);
}return l(a,i),i;})(),C=n=>!!n._gmWordKey&&t.hasRecord(e.srs.data[n._gmWordKey]),N=e=>T(e).length>0,T=e=>{
const signature=t.currentSignature()+"|"+("conj"===e.kind?e.items.map(row=>Number(t.hasRecord(window.app.srs.data[row._gmWordKey]))).join(""):"");
let cached=eligibleExamples.get(e);
if(!cached||cached.signature!==signature){
cached={signature,rows:Y(e).map(t.annotate).filter(e=>e&&t.eligible(e))};
eligibleExamples.set(e,cached);
}
return cached.rows.map(row=>({...row,_gmRequiredWords:row._gmRequiredWords.slice()}));
},j=e=>{const n=new Set;for(const t of e.values())
if("conj"===t.kind)
for(const e of t.items)
C(e)&&n.add(e._gmWordKey);return t.signature()+":"+n.size+":"+IROHA_IDENTITY.hash([...n].sort().join("|"));},M=()=>{const e=A(),t=E(),n=Date.now(),r={conj:[],connector:[]},a={conj:[],connector:[]};for(const[s,i]of e){
if(!N(i))
continue;
const e=t[s],o={key:s,c:i,score:e?1e8*(Number(e.lapses)||0)+Math.max(0,n-Number(e.next||0)):0};
e?(Number(e.next)||0)<=n&&r[i.kind].push(o):a[i.kind].push(o);
}for(const e of["conj","connector"])
r[e].sort((e,t)=>t.score-e.score||e.key.localeCompare(t.key));const i=[],o=new Set,c=new Set,l=e=>e.key.startsWith("gm:connector:exp-")?"experience":e.key.startsWith("gm:connector:inference-")?"inference":e.key,d=(t,n,r)=>{let a=0;for(const d of[0,1])
for(const u of t){
if(a>=n||i.length>=s)
break;
o.has(u.key)||r&&i.filter(e=>e.isNew).length>=5||"conj"===u.c.kind&&i.filter(t=>"conj"===e.get(t.key)?.kind).length>=2||0===d&&"connector"===u.c.kind&&c.has(l(u))||(i.push({key:u.key,isNew:r,mode:""}),o.add(u.key),c.add(l(u)),a++);
}return a;},m=["gm:connector:time-before","gm:connector:time-after","gm:connector:exp-positive","gm:connector:exp-negative","gm:connector:suggest"];d(m.map(e=>r.connector.find(t=>t.key===e)).filter(Boolean),1,!1),new Set(i.map(e=>e.key)),d(r.connector.filter(e=>_.has(e.key)),12-i.length,!1),d(r.connector,12-i.length,!1),d(r.conj,2,!1),d([...h(a.connector.filter(e=>_.has(e.key))),...m.map(e=>a.connector.find(t=>t.key===e)).filter(Boolean),...h(a.connector)],4,!0),d(h(a.conj).sort((e,t)=>Number(!["te","nai","ta"].includes(e.c.items[0]?.formId))-Number(!["te","nai","ta"].includes(t.c.items[0]?.formId))),1,!0),i.length<s&&d([...r.connector,...r.conj],s-i.length,!1),i.length<s&&i.filter(e=>e.isNew).length<5&&d([...h(a.connector),...h(a.conj)],Math.min(s-i.length,5-i.filter(e=>e.isNew).length),!0);let p=0,g=0;for(const t of i)
"conj"===e.get(t.key)?.kind?t.mode="형태 만들기":t.isNew&&g<3?(t.mode="결합 규칙",g++):t.mode=["문장 적용","활용 오류 고치기"][p++%2];const y=Object.fromEntries(i.map(e=>[e.key,{done:0,correct:0,total:1}]));let f=i.length,b=!0;for(;f<s&&b;){
b=!1;
for(const t of i){
if(f>=s)
break;
const n=T(e.get(t.key)).length;
y[t.key].total<n&&("conj"!==e.get(t.key)?.kind||i.filter(t=>"conj"===e.get(t.key)?.kind).reduce((e,t)=>e+y[t.key].total,0)<2)&&(y[t.key].total++,f++,b=!0);
}
}return{schema:47,vocabularySignature:j(e),date:u(),items:i,progress:y,done:0===i.length,createdAt:Date.now()};},O=()=>{if(window.IROHA_SRS_V44)
return window.IROHA_SRS_V44.grammarPlan(A(),E(),T,j(A()),u());let e=c(i,null);const t=j(A());if(e?.date===u()&&!0===e.done&&e.items?.length)
e.schema=47,e.vocabularySignature=t;
else if(e?.date!==u()||47===Number(e.schema)&&e.vocabularySignature===t)
e&&e.date===u()&&47===Number(e.schema)||(e=M());
else{
const t=e.progress&&"object"==typeof e.progress?e.progress:{},n=Array.isArray(e.items)?e.items:[],r=[],a=A();
let i=0;
for(const e of n){
const n=t[e.key],o=a.get(e.key),c=Math.max(Number(n?.done)||0,Math.min(Math.max(1,Number(n?.total)||1),o?T(o).length:0));
n&&Number(n.done)&&a.has(e.key)&&!(i+c>s)&&0!==c&&(r.push({key:e.key,isNew:!!e.isNew,mode:e.mode||("conj"===a.get(e.key).kind?"형태 만들기":"문장 적용")}),i+=c);
}
const o=new Set(r.map(e=>e.key)),c=M(),l=r.slice(),d=Object.fromEntries(r.map(e=>{const n=t[e.key],s=a.get(e.key);return[e.key,{...n,total:Math.max(Number(n.done)||0,Math.min(Number(n.total)||1,T(s).length))}];}));
for(const e of[...c.items].sort((e,t)=>Number("conj"===a.get(t.key)?.kind)-Number("conj"===a.get(e.key)?.kind))){
if(o.has(e.key)||i>=s)
continue;
if(e.isNew&&l.filter(e=>e.isNew).length>=5)
continue;
const t=l.filter(e=>"conj"===a.get(e.key)?.kind).reduce((e,t)=>e+d[t.key].total,0),n=Math.min(c.progress[e.key].total,s-i,"conj"===a.get(e.key)?.kind?Math.max(0,2-t):s);
n&&(l.push(e),o.add(e.key),d[e.key]={done:0,correct:0,total:n},i+=n);
}
let u=!0;
for(;i<s&&u;){
u=!1;
for(const e of l){
if(i>=s)
break;
const t=d[e.key],n=T(a.get(e.key)).length;
t.done>=t.total||t.total>=n||"conj"===a.get(e.key)?.kind&&l.filter(e=>"conj"===a.get(e.key)?.kind).reduce((e,t)=>e+d[t.key].total,0)>=2||(t.total++,i++,u=!0);
}
}
e={...c,items:l,progress:d};
}e.items=Array.isArray(e.items)?e.items:[],e.progress=e.progress&&"object"==typeof e.progress?e.progress:{};for(const t of e.items){
const n=e.progress[t.key]||{done:0,correct:0,total:1};
n.total=Math.max(1,Number(n.total)||1),n.done=Math.max(0,Math.min(n.total,Number(n.done)||0)),n.correct=Math.max(0,Number(n.correct)||0),e.progress[t.key]=n;
}return e.done=e.items.every(t=>(e.progress[t.key]?.done||0)>=e.progress[t.key]?.total),l(i,e),e;},R=(e,t,n)=>{const s=E(),i=s[e]||{},o=Number(t)>=3,c=o?(Number(i.reps)||0)+1:0,d=(Number(i.lapses)||0)+(o?0:1),u=[1,3,7,14,30,60],h=o?u[Math.min(c-1,u.length-1)]:1,m=Date.now(),p=[...(i.recentLexemes||[])];if(n?._gmItemToken)
for(p.push(n._gmItemToken);p.length>2;)
p.shift();const g=o&&Number(i.reps)>0&&Number(i.next)>m;s[e]={...i,reps:g?i.reps:c,lapses:d,interval:g?i.interval:h,next:g?i.next:m+h*r,last:g?i.last:m,lastPracticeAt:m,lastQuality:g?i.lastQuality:Number(t)||1,lastVariant:n?._gmStage||i.lastVariant||"",patternCursor:(Number(i.patternCursor)||0)+(n?._gmPatternId?1:0),exampleCursor:(Number(i.exampleCursor)||0)+1,recentLexemes:p},l(a,s);},q=IROHA_DATA.decode("d030"),D=[["た형","登る"],["た형","寝て"],["た형","読む"],["사전형","寝た"],["た형","食べる"],["ない형","来ない"],["ます형 어간","歩く"],["ます형 어간","読む"],["て형","読む"],["て형","開ける"],["て형","書く"],["て형","撮る"],["ない형","撮って"],["ない형","行かない"],["ます형 어간","聞く"],["동사 보통형","降って"],["동사 보통형","来て"],["인용할 말·이름",""],["사전형·ない형","歩いて"],["사전형·ない형","食べて"],["사전형·ない형","寝て"],["た형","着く"],["ば형과 사전형","勉強して"],["동사의 가정 활용","走る"],["ない형","行かない"],["동사 보통형","待って"],["て형","降る"],["명사",""],["た형","帰って"],["동사 보통형","降って"],["사전형·가능형·ない형","忘れて"],["인용할 말·이름",""],["받는 사람に · 물건を","もらいました"],["주는 사람に/から · 물건を","あげました"],["받는 사람은 화자 쪽","あげました"],["て형","教える"],["て형","教える"],["て형","手伝う"],["て형","開ける"],["て형","手伝う"],["ます형 어간","食べる"],["て형","食べる"],["명사",""],["동사 보통형","降る"],["동사 보통형","降って"],["ます형 어간","降る"],["동사 보통형","降り"],["동사 보통형","勉強して"],["명사·な형용사 어간",""],["인용할 말·이름","行ったら"]];if(D.length!==q.length)
throw Error("Grammar practice rows do not match connector rows");const $={た형:["사전형","て형","ます형 어간"],사전형:["た형","て형","ない형"],ない형:["た형","て형","ます형 어간"],"ます형 어간":["た형","て형","ない형"],て형:["た형","ない형","ます형 어간"],"동사 보통형":["て형","ます형 어간","명사"],"사전형·ない형":["た형","て형","ます형 어간"],"사전형·가능형·ない형":["た형","て형","ます형 어간"],"ば형과 사전형":["て형과 ます형 어간","た형과 ない형","명사와 て형"],"동사의 가정 활용":["동사의 과거 활용","동사의 부정 활용","동사의 ます형 어간"],"인용할 말·이름":["동사 て형","수량 표현","장소 조사"],명사:["동사 て형","동사 た형","ます형 어간"],"명사·な형용사 어간":["동사 て형","동사 た형","ます형 어간"]},L={32:{q:"「あげる」で 받는 사람과 물건에 각각 어떤 조사를 붙이나요?",opts:["받는 사람に · 물건を","받는 사람を · 물건に","받는 사람で · 물건が","받는 사람が · 물건へ"]},33:{q:"「もらう」で 주는 사람과 물건에 각각 어떤 조사를 붙이나요?",opts:["주는 사람に/から · 물건を","주는 사람を · 물건に","주는 사람で · 물건が","주는 사람が · 물건へ"]},34:{q:"「くれる」에서 물건을 받는 사람은 누구 쪽인가요?",opts:["받는 사람은 화자 쪽","항상 주는 사람 본인","항상 관계없는 제삼자","받는 사람이 누구든 상관없음"]}},B={17:["という","と"],27:["でも","に"],31:["という","と"],42:["では なくて","を なくて"],48:["なのに","のに"]},H={masu:"ます형 (정중형)",tai:"たい형 (희망)",te:"て형 (연결)",teiru:"ている형 (진행·상태)",ta:"た형 (과거)",nai:"ない형 (부정)",ba:"ば형 (가정)",tara:"たら형 (조건)",nakereba:"なければ형 (부정 조건)",must:"의무 (~해야 한다)",temoii:"허가 (~해도 된다)",tewaikenai:"금지 (~하면 안 된다)",nakutemoii:"불필요 (~하지 않아도 된다)",a_nai:"형용사 부정형",a_ta:"형용사 과거형",a_te:"형용사 연결형"},K=IROHA_DATA.decode("d031"),P={a_nai:["静かじゃない","この 部屋は 静かじゃないです。","この へやは しずかじゃないです。","이 방은 조용하지 않습니다."],a_ta:["静かだった","昨日は 静かだった。","きのうは しずかだった。","어제는 조용했다."],a_te:["静かで","この 部屋は 静かで、快適です。","この へやは しずかで、かいてきです。","이 방은 조용하고 쾌적합니다."]},F=(e,n,s=null)=>{const r=new Set([String(e).replace(/\s+/g,"")]);return[e,...h(d(n)).filter(e=>{const n=String(e).replace(/\s+/g,"");return!(!n||r.has(n)||(s?!t.known(s):!t.optionKnown(e))||(r.add(n),0));}).slice(0,3)];},W=IROHA_DATA.decode("d032"),V={心配:"しんぱい",勉強:"べんきょう",手伝:"てつだ",登:"のぼ",寝:"ね",読:"よ",食:"た",歩:"ある",開:"あ",書:"か",撮:"と",行:"い",聞:"き",降:"ふ",着:"つ",走:"はし",待:"ま",帰:"かえ",忘:"わす",教:"おし",見:"み",分:"わ",起:"お",急:"いそ",練習:"れんしゅう",出発:"しゅっぱつ",料理:"りょうり",遊:"あそ",弟:"おとうと",公園:"こうえん",飲:"の",高:"たか",寒:"さむ",安:"やす",静:"しず"},z=e=>{let t=String(e);t.startsWith("来")&&(t=(t.startsWith("来る")?"く":/^来(?:て|た|ま)/.test(t)?"き":"こ")+t.slice(1));for(const[e,n]of Object.entries(V))
t=t.replaceAll(e,n);return t;},G=(e,t,n)=>{const s=n||e.items[Math.floor(Math.random()*e.items.length)],r=H[s.formId]||s.formLabel,a=[s.a,(s.q||s.baseH)+" → "+s.a,s.baseH+" → "+s.a,(s._gmWordMeaning||s.m)+" · "+r];if(!a)
throw Error("Missing example: "+s.formId);const i={type:"grammar",_qmode:"grammar",ch:s.ch,desc:r,_gmFeedbackVersion:1,formId:s.formId,formLabel:r,baseH:s.baseH,group:s.group,isAdj:!!s.isAdj,adjType:s.adjType,_gmWordKey:s._gmWordKey,_gmBaseWord:s._gmBaseWord,_gmBaseReading:s.baseH,_gmWordMeaning:s._gmWordMeaning,...(o=a,{exampleJ:o[1],exampleH:o[2],exampleK:o[3]}),explanation:`${r} 형태를 확인해요.`,exampleLabel:"단어 활용 확인"};var o;const c=[...(s.isAdj?ConjugationDB.adjForms:ConjugationDB.forms).map(e=>s.isAdj?conjugateAdj(s.baseH,s.adjType,e.id):g(s.baseH,s.group,e.id)),...(s.isAdj?[s.baseH]:[])].filter(Boolean);return{...i,q:`「${s.q||s.baseH}」를 ${r}으로 바꾸세요.`,promptWordReading:s.baseH,qReading:s.baseH,a:s.a,opts:F(s.a,c,s._gmBaseWord),full:`${s.baseH} → ${s.a}`,h:`${s.baseH} → ${s.a}`,m:`${r}의 형태를 확인했어요.`,explanation:`${s.baseH}의 ${r}은 ${s.a}입니다.`,_gmStage:"형태 만들기"};},J=IROHA_DATA.decode("d033"),Q=(e,t,n,s=0)=>{const r=n||e.patterns[Math.floor(Math.random()*e.patterns.length)];let a=(e=>{let t=String(e.p||"").replace(/\s+/g,"");"そうです"===t&&(t+=/전해|전언/.test(e.desc)?":hearsay":":appearance");const n=q.findIndex(e=>e[0].split("|").some(e=>e.replace(/\s+/g,"")===t)),s=q[n];if(!s)
throw Error("Unmapped grammar: "+e.p);const r={index:n,rule:s[1],target:s[2],targetH:s[6],j:s[3],h:s[4],k:s[5]};return"ことがありますか"===t?{...r,rule:"た형 + ことが ありますか",j:"富士山に 登った ことが ありますか。",h:"ふじさんに のぼった ことが ありますか。",k:"후지산에 올라가 본 적이 있습니까?"}:"ことがありません"===t?{...r,rule:"た형 + ことが ありません",j:"富士山に 登った ことが ありません。",h:"ふじさんに のぼった ことが ありません。",k:"후지산에 올라가 본 적이 없습니다."}:"ほうがいいですよ"===t?{...r,j:"早く 寝た ほうが いいですよ。",h:"はやく ねた ほうが いいですよ。",k:"일찍 자는 편이 좋아요."}:"なくてもいい"===t?{...r,target:"心配しなくても",targetH:"しんぱいしなくても",j:"心配しなくても いいです。",h:"しんぱいしなくても いいです。",k:"걱정하지 않아도 됩니다."}:"ようです"===t?{...r,j:"地面が 濡れて います。雨が 降った ようです。",h:"じめんが ぬれて います。あめが ふった ようです。",k:"땅이 젖어 있습니다. 비가 내린 것 같습니다."}:"らしいです"===t?{...r,j:"明日は 雨が 降るらしいです。",h:"あしたは あめが ふるらしいです。",k:"내일은 비가 온다고 합니다."}:"そうで"===t?{...r,j:"空が 暗く、雨が 降りそうで、傘を 持って 行きます。",h:"そらが くらく、あめが ふりそうで、かさを もって いきます。",k:"하늘이 어둡고 비가 올 것 같아서 우산을 가져갑니다."}:"たことがあります"===t?{...r,target:"行った",targetH:"いった",j:"日本へ 行った ことが あります。",h:"にほんへ いった ことが あります。",k:"일본에 가 본 적이 있습니다.",wrong:"行って"}:"たほうがいい"===t?{...r,target:"飲んだ",targetH:"のんだ",j:"薬を 飲んだ ほうが いいです。",h:"くすりを のんだ ほうが いいです。",k:"약을 먹는 편이 좋습니다.",wrong:"飲んで"}:r;})(r);const i={ことがありますか:{target:"行った",targetH:"いった",j:"京都に 行った ことが ありますか。",h:"きょうとに いった ことが ありますか。",k:"교토에 가 본 적이 있습니까?"},ことがありません:{target:"行った",targetH:"いった",j:"京都に 行った ことが ありません。",h:"きょうとに いった ことが ありません。",k:"교토에 가 본 적이 없습니다."},ほうがいいですよ:{target:"飲んだ",targetH:"のんだ",j:"薬を 飲んだ ほうが いいですよ。",h:"くすりを のんだ ほうが いいですよ。",k:"약을 먹는 편이 좋아요."},なくてもいい:{target:"来なくても",targetH:"こなくても",j:"明日は 来なくても いいです。",h:"あしたは こなくても いいです。",k:"내일은 오지 않아도 됩니다."},たことがあります:{target:"登った",targetH:"のぼった",j:"富士山に 登った ことが あります。",h:"ふじさんに のぼった ことが あります。",k:"후지산에 올라가 본 적이 있습니다."},たほうがいい:{target:"寝た",targetH:"ねた",j:"早く 寝た ほうが いいです。",h:"はやく ねた ほうが いいです。",k:"일찍 자는 편이 좋습니다."}}[String(r.p||"").replace(/\s+/g,"")];s%2==1&&i&&(a={...a,...i}),a=((e,t)=>{const n=J[e.index]?.[t-1];if(!n)
return e;if(0!==e.index)
return{...e,...n};const s=/ありません/.test(e.j),r=/か[。？?]?$/.test(e.j),a=s?"ありません":r?"ありますか":"あります",i=n.k.replace(/있습니다\.$/,"");return{...e,...n,j:n.prefix+n.target+" ことが "+a+"。",h:n.prefixH+n.targetH+" ことが "+a+"。",k:s?i+"없습니다.":r?i+"있습니까?":n.k};})(a,s);const o=D[a.index],c=B[a.index],l=L[a.index],d=new Set([0,1,5,15,16,18,19,20,23,24,25,28,29,30,32,33,34,43,44,45,46,47,49]).has(a.index),u={type:"grammar",_qmode:"grammar",_gmMeaningRequired:d,_gmFeedbackVersion:1,_gmConnectorIndex:a.index,_gmTarget:a.target,_gmTargetReading:a.targetH,full:a.j,h:a.h,m:a.k,desc:a.rule,explanation:`결합 규칙: ${a.rule}. 문장 속 형태: ${a.target} (${a.targetH}).`,exampleJ:a.j,exampleH:a.h,exampleK:a.k},h=String(r.p).replace(/:(appearance|hearsay)/g,"").replace(/^た\s+(?=ことが|ほうが)/,""),m=45===a.index?"눈앞의 징후를 보고 추측할 때":46===a.index?"들은 내용을 전할 때":a.k;if(0===t){
const e=o[0],t=3===a.index?"「寝る 前に」와 「寝た 後で」를 비교하세요.\n「前に」 앞의 동사는 어떤 형태인가요?":4===a.index?"「寝る 前に」와 「寝た 後で」를 비교하세요.\n「後で」 앞의 동사는 어떤 형태인가요?":"",n=l?.q||t||`「${h}」 앞말의 형태를 고르세요.${[45,46].includes(a.index)?"\n"+m:d?"\n의미: "+a.k:""}`,s=(l?.opts.slice(1)||$[e])?.map(e=>1===a.index&&"사전형"===e?"ば형":e);
if(!s||s.length<3)
throw Error("Missing grammar formation choices: "+a.index);
return{...u,q:n,qReading:"",a:e,opts:F(e,s),promptPhraseReadings:t?{"寝る 前に":"ねる まえに","寝た 後で":"ねた あとで"}:void 0,_gmStage:"결합 규칙",explanation:`${h} 앞의 형태는 ${e}입니다. ${a.j} (${a.k})` };
}const p=c?.[0]||a.target,g=c?.[1]||a.wrong||o[1],y=c?27===a.index?["という","のに","では なくて","まで","から","と"]:48===a.index?["のに","という","では なくて","から","に","と"]:["という","でも","では なくて","なのに","に","から","のに","と"]:16===a.index?["来て","来ます","来れば"]:((e,t)=>W[e]||t)(p,q.map(e=>e[2]));if(1===t){
const e=String(a.j).replace(p,"＿＿＿");
if(e===a.j)
throw Error("Missing grammar blank: "+a.index);
return{...u,q:`${34===a.index?"받는 사람이 나인 문장에 맞는 수수 표현을 고르세요.":"문장의 뜻에 맞는 활용형이나 표현을 고르세요."}\n${a.k}\n${e}`,qReading:"",_gmStemReading:a.h.replace(c?p:a.targetH,"＿＿＿"),a:p,opts:F(p,49===a.index?y.filter(e=>"行きます"!==e):y),_gmStage:"문장 적용",explanation:`${a.k} 빈칸에는 「${p}」를 넣습니다. ${a.rule}.` };
}if(!g||g===p)
throw Error("Missing grammar correction: "+a.index);const f=String(a.j).replace(p,`「${g}」`);if(f===a.j)
throw Error("Missing grammar error target: "+a.index);return{...u,q:`표시된 부분을 문장의 뜻에 맞게 바꾸세요.\n${a.k}\n${f}`,qReading:"",_gmStemReading:a.h.replace(c?p:a.targetH,"＿＿＿"),a:p,opts:F(p,49===a.index?y.filter(e=>"行きます"!==e):y),_gmWrong:g,_gmStage:"활용 오류 고치기"};},U=e=>{const t={来る:"くる",来た:"きた",来て:"きて",来ます:"きます",あれば:"あれば",嫌いな:"きらいな",いらっしゃいます:"いらっしゃいます",おります:"おります",まいります:"まいります",うかがいます:"うかがいます",おいでになります:"おいでになります",お帰りになります:"おかえりになります",申します:"もうします",おっしゃいます:"おっしゃいます",なさいます:"なさいます"};return t[e]?t[e]:String(e).replace(/申し込|確認|説明|手伝|予約|嫌|前|調|置|書|終|忘|歩|飲|降|着|並|呼|食|読|安/g,e=>({申し込:"もうしこ",確認:"かくにん",説明:"せつめい",手伝:"てつだ",予約:"よやく",前:"まえ",嫌:"きら",調:"しら",置:"お",書:"か",終:"お",忘:"わす",歩:"ある",飲:"の",降:"ふ",着:"つ",並:"なら",呼:"よ",食:"た",読:"よ",安:"やす"})[e]);},Y=e=>{if(k.has(e))
return k.get(e);const t=e._550Rows?(e=>(e._550Rows||[]).flatMap(e=>{const t={歩く:"사전형",飲まない:"ない형",降る:"사전형",降った:"た형",説明した:"た형",なのに:"명사 + なのに",着いたら:"た형 + ら",降っても:"て형 + も",申し込まなければ:"ない형의 ない → なければ",並ばなくても:"ない형의 ない → なくても"}[e.target]||("嫌いな"===e.target?"な형용사 어간 + な":"安い"===e.target?"い형용사 보통형":e.formation),n="嫌いな"===e.target?"な형용사 어간 + な + わけではない":"安い"===e.target?"い형용사 보통형 + わけではない":e.rule,s={type:"grammar",_qmode:"grammar",full:e.j,h:e.h,m:e.k,desc:n,exampleJ:e.j,exampleH:e.h,exampleK:e.k,_gmLevel:2,_gmFeedbackVersion:1,_gmRequiredForm:t,_gmTarget:e.target,explanation:e.why,optionReadings:Object.fromEntries(e.opts.map(e=>[e,U(e)]))},r=e.cue||e.k,a=U(e.target),i=e.h.replace(new RegExp([...a.replace(/\s/g,"")].join("\\s*")),"＿＿＿"),o={...s,q:"문맥과 뜻에 맞는 표현을 고르세요.\n"+r+"\n"+e.j.replace(e.target,"＿＿＿"),_gmStemReading:i,qReading:"",a:e.target,opts:e.opts,_gmMeaningRequired:!0,_gmStage:"문장 적용"},c=e.opts[1],l={...o,q:"표시된 부분을 뜻에 맞게 바꾸세요.\n"+r+"\n"+e.j.replace(e.target,"「"+c+"」"),_gmWrong:c,_gmStage:"활용 오류 고치기"},u=d([t,"사전형","た형","て형","ない형","ます형 어간","수동형","사역형","존경 표현","겸양 표현","い형용사 보통형","な형용사 어간 + な"]).slice(0,4);return[{...s,q:"빈칸에 쓸 표현의 형태·접속 방식을 고르세요.\n"+r+"\n"+e.j.replace(e.target,"＿＿＿"),_gmStemReading:i,qReading:"",a:t,opts:u,optionReadings:{},_gmMeaningRequired:!0,_gmStage:"결합 규칙",explanation:n+" · "+e.why},o,l];}))(e):[];if("conj"===e.kind)
for(const n of e.items)
try{
t.push(G(e,0,n));
}
catch{}
else
for(const n of e.patterns)
for(const s of[0,1,2,3])
for(const r of[0,1,2])
try{
t.push(Q(e,r,n,s));
}
catch{}const n=new Set,s=t.filter(e=>{const t=String(e.q)+"|"+String(e.a),s=e.opts||[];return!(4!==s.length||4!==new Set(s.map(e=>String(e||"").replace(/\s+/g,""))).size||!s.includes(e.a)||/undefined|NaN/.test(e.q+e.a+e.full))&&!!("문장 적용"!==e._gmStage||e.q.includes("＿＿＿")&&e._gmStemReading?.includes("＿＿＿"))&&!n.has(t)&&(n.add(t),!0);});return k.set(e,s),s;},Z=e=>!(!e||!e._gmKey&&!String(e.questionId||"").startsWith("gm38:")),X=n.rehydrateWrongNoteItem;(IROHA_COMMANDS.register(n,"rehydrateWrongNoteItem","feature:103-iroha_grammar_feedback.js:101",function(e){
if(!Z(e))
return(X.apply(this,arguments));t.refresh();const n=String(e.questionId||"").match(/^gm38:(.*):stage-(\d)(?::|$)/),s=e._gmKey||n&&n[1];if(t.eligible(e)&&552===e._gmContentVersion&&1===e._gmFeedbackVersion)
return t.annotate(e);const r=A().get(s),a=r?T(r):[],i=a.find(t=>t._gmStage===e._gmStage&&t.full===e.full&&t.a===e.a)||a.find(t=>t._gmStage===e._gmStage&&t._gmBaseWord===e._gmBaseWord)||a.find(t=>t._gmStage===e._gmStage)||a[0];return i?{...i,_gmKey:s,_gmContentVersion:552,questionId:e.questionId,studyId:e.studyId}:{...e,_gmUnavailable:!0};},undefined,{name:"",length:1}));const ee=n.autoTTS;(IROHA_COMMANDS.register(n,"autoTTS","feature:103-iroha_grammar_feedback.js:103",function(){
return Z(this.state?.queue?.[this.state.idx])?(clearTimeout(this._autoTTSTimer),!1):(ee.apply(this,arguments));},undefined,{name:"",length:0}));const te=n.playFeedbackTone;(IROHA_COMMANDS.register(n,"playFeedbackTone","feature:103-iroha_grammar_feedback.js:105",function(){
return!Z(this.state?.queue?.[this.state.idx])&&(te.apply(this,arguments));},undefined,{name:"",length:0}));const ne=e=>String(e||"").replace(/\s+/g,""),se=e=>{const t=String(e[0]),n=String(e[1]).split(/\s+/),s=String(e[2]).split(/\s+/),r=t.split(/\s+/),a=n.findIndex(e=>e.includes(r[0])),i=a+r.length-1;if(a<0||i>=s.length)
return"";const o=n[a].indexOf(r[0]),c=n[i].indexOf(r[r.length-1])+r[r.length-1].length;if(c<r[r.length-1].length)
return"";const l=n[i].slice(c).replace(/[。、！？!?]/g,""),d=s.slice(a,i+1).map(e=>e.replace(/[。、！？!?]/g,""));return d[0]=d[0].slice(o),l&&(d[d.length-1]=d[d.length-1].slice(0,-l.length)),d.join(" ");},re=new Map([...Object.values(K).map(e=>[e[1],e[2]]),...Object.values(P).map(e=>[e[1],e[2]]),...q.map(e=>[e[3],e[4]]),...Object.values(K).map(e=>[e[0],se(e)]),...Object.values(P).map(e=>[e[0],se(e)]),...q.map(e=>[e[2],e[6]])].filter(([,e])=>e).map(([e,t])=>[ne(e),t]));for(const[e,t]of Object.entries(W))
for(const n of[e,...t]){
const e=ne(n);
re.has(e)||re.set(e,z(n));
}if((n["_paintGrammarOptions"]=function(e){const t=new Map(re);for(const[n,s]of Object.entries(e.optionReadings||{}))
s&&t.set(ne(n),s);document.querySelectorAll("#optContainer .btn-opt").forEach(n=>{const s=n.dataset.optionText||n.dataset.gmText||n.textContent;n.dataset.optionText=s;const r=t.get(ne(s));n.innerHTML=true&&r?furigana(s,r):escapeHTML(s),"flex"===document.getElementById("answerArea")?.style.display&&s===e.a&&n.classList.add("correct");});}),"function"==typeof n.renderGrammarOptions){
const e=n.renderGrammarOptions;
(IROHA_COMMANDS.register(n,"renderGrammarOptions","feature:103-iroha_grammar_feedback.js:107",function(t){
const n=(e.apply(this,arguments));return this._paintGrammarOptions(t),n;},undefined,{name:"",length:1}));
}const ae=(()=>{const e={masu:"정중한 비과거형입니다.",tai:"‘하고 싶다’는 희망입니다.",te:"뒤 표현과 연결하는 형태이며 과거를 뜻하지는 않습니다.",teiru:"진행 또는 이어지는 상태입니다.",ta:"과거·완료를 나타냅니다.",nai:"‘하지 않는다’는 부정입니다.",ba:"‘하면’이라는 조건입니다.",tara:"‘하면/한 뒤에’라는 조건·시간 관계입니다.",nakereba:"‘하지 않으면’이라는 부정 조건입니다.",must:"‘해야 한다’는 의무입니다.",temoii:"‘해도 된다’는 허용입니다.",tewaikenai:"‘하면 안 된다’는 금지입니다.",nakutemoii:"‘하지 않아도 된다’는 의무의 면제입니다.",a_nai:"형용사의 부정형입니다.",a_ta:"형용사의 과거형입니다.",a_te:"형용사의 연결형입니다."},t=["해 본 경험은 이미 성립한 일을 다루므로 た형 뒤에 ことがある를 붙입니다. 단순한 과거 보고에 ‘경험이 있다’는 뜻을 더합니다.","긍정적인 조언은 た형 + ほうがいい로 말합니다. 이때 た형은 과거 보고가 아니라 ‘하는 편이 좋다’는 조언을 만듭니다.","여러 행동을 예로 나열할 때 각각 た형 뒤에 り를 붙입니다. て형으로 순서만 연결하는 표현과 구별하세요.","前に 앞의 행동은 아직 하기 전이므로 사전형으로 연결합니다. 마친 후라면 た형 + 後で를 쓰며 행동 순서가 반대입니다.","後で 앞의 행동이 먼저 끝나므로 た형을 씁니다. 사전형 + 前に와 행동 순서가 반대입니다.","なくてもいい는 하지 않을 선택을 허용합니다. ない형의 ない를 なくても로 바꿉니다. ‘하면 안 된다’는 금지와 다릅니다.","행동하기 어렵다는 にくい는 ます를 뺀 어간에 붙습니다. 정중하게 끝내는 ます 전체를 붙이지 않습니다.","행동하기 쉽다는 やすい는 ます를 뺀 어간에 붙습니다. ない형이나 た형에 붙이는 문형이 아닙니다.","진행이나 결과로 이어지는 상태는 て형 + いる로 말합니다. た형은 과거·완료를 말하고 이 연결을 만들지 않습니다.","의도적으로 해 둔 결과가 남아 있음을 타동사 て형 + ある로 말합니다. 진행·상태의 ている와 구별하세요.","행동을 부탁하는 ください는 て형에 붙습니다. 부정 부탁은 ない형 + でください입니다.","해도 괜찮다는 허용은 て형 + もいい입니다. 하지 않아도 된다는 なくてもいい와 허용하는 내용이 다릅니다.","하지 말아 달라는 부탁은 ない형 + でください입니다. てください는 오히려 해 달라는 부탁입니다.","의무는 ない형의 ない를 なければ로 바꾸고 ならない/なりません을 붙입니다. 부정 조건과 부정 판단이 합쳐져 ‘해야 한다’가 됩니다.","같은 사람이 두 행동을 동시에 할 때 첫 행동의 ます형 어간 + ながら를 씁니다. てから처럼 순서대로 하는 것이 아닙니다.","と思う 앞에는 생각의 내용을 보통형으로 넣습니다. 긍정·부정·과거에 따라 行く／行かない／行った처럼 달라집니다.","かどうか는 ‘그런지 아닌지’라는 여부입니다. 그 내용을 보통형으로 연결하며 て형으로 행동을 잇는 자리가 아닙니다.","이름·명칭 뒤의 という는 ‘~라고 하는’이라는 인용으로 뒤의 명사를 설명합니다.","평소 그렇게 하려고 노력하는 ようにしている는 사전형 또는 ない형에 붙습니다. 긍정·부정은 노력하는 행동의 내용에 맞춥니다.","ことにしている는 정해 두고 지키는 습관입니다. 하기로 한 행동은 사전형, 하지 않기로 한 행동은 ない형입니다.","ことにする는 자신이 결정한다는 뜻입니다. 하기로 결정하면 사전형, 하지 않기로 결정하면 ない형입니다.","たら는 た형에 ら를 붙여 ‘하면/한 뒤에’라는 조건을 만듭니다. 조건문이므로 미래의 일에도 씁니다.","‘하면 할수록’은 ば형 + 같은 동사의 사전형 + ほど입니다. 두 형태가 같은 행동의 정도 변화를 나타냅니다.","ば형 자체에 조건의 ば가 포함됩니다. 조건이 성립하면 결과가 생긴다는 뜻이며 ば를 다시 붙이지 않습니다.","なくても는 ‘하지 않아도’라는 양보입니다. ない형의 ない를 なくても로 바꾸며 부정 조건에도 뒤 결과가 성립합니다.","보통형 뒤의 の는 행동·사실을 명사처럼 만듭니다. のが 뒤에서는 그 행동 자체에 대한 평가를 말합니다.","て형 + も는 ‘해도’라는 양보입니다. 앞의 일이 있어도 뒤의 결과가 성립하며, ‘하면’의 조건과 다릅니다.","명사 + でも는 그 명사에 해당하는 경우에도 결과가 같다는 뜻입니다. 동사 て형 + も와 연결 방식이 다릅니다.","た형 + ところ는 지금 막 마친 시점입니다. 사전형 + ところ는 하려는 참, ている + ところ는 하는 중입니다.","かもしれない는 가능성을 말하며 사실을 확정하지 않습니다. 앞의 보통형의 시제·부정을 내용에 맞춥니다.","ように는 원하는 상태가 이루어지도록 하는 목적입니다. 가능형·사전형 또는 ない형으로 그 목표를 표현합니다.","인용한 말 뒤에 という意味를 붙이면 ‘~라는 뜻’입니다. 설명할 내용은 인용 부분에 들어갑니다.","あげる는 주는 사람이 주어입니다. 받는 사람은 に, 물건은 を로 표시합니다.","もらう는 받는 사람이 주어입니다. 주는 사람은 に/から, 물건은 を로 표시합니다.","くれる는 다른 사람이 화자 쪽에 주는 일입니다. 주는 사람이 주어이고 화자 쪽이 받습니다.","てあげる는 주어가 다른 사람을 위해 행동해 주는 표현입니다. 그 행동을 て형으로 연결합니다.","てもらう는 도움받는 사람이 주어입니다. に로 표시한 다른 사람이 실제 행동을 하고 그 행동을 て형으로 연결합니다.","てくれる는 다른 사람이 화자 쪽을 위해 행동해 주는 표현입니다. 행동하는 사람이 주어이고 동사는 て형입니다.","てもらえますか는 상대의 도움을 받을 수 있는지 정중하게 부탁합니다. 부탁할 행동을 て형으로 연결합니다.","てもらいたい는 다른 사람이 해 주었으면 하는 바람입니다. 자신이 하고 싶다는 たい와 행동 주체가 다릅니다.","행동이 지나침을 말하는 すぎる는 동사의 ます형 어간에 붙습니다. 과거·완료의 た형과 다릅니다.","てから는 앞의 행동을 마친 뒤 다음 행동을 하는 순서입니다. 앞 동사는 て형이며 ながら의 동시 진행과 다릅니다.","명사를 부정하여 다른 것으로 정정할 때 ではなくて로 ‘~가 아니라’를 말합니다.","ようだ는 관찰한 근거로 추론합니다. 동사 보통형을 쓰고 이미 일어난 일을 추론하면 た형입니다.","らしい는 들은 정보 등에 근거한 판단입니다. 보통형의 시제·부정을 정보 내용에 맞춥니다.","눈앞의 징후로 ‘곧 ~할 것 같다’고 판단하는 そう는 동사 ます형 어간에 붙습니다. 보통형 + そう의 전언과 다릅니다.","들은 정보를 전하는 そう는 동사 보통형에 붙습니다. ます형 어간 + そう는 눈앞의 징후에 따른 예상입니다.","のに는 사실과 기대에 어긋나는 결과를 연결합니다. 보통형의 시제·부정은 앞의 사실에 맞춥니다.","명사·な형용사 뒤의 ‘인데도’는 なのに입니다. 동사·い형용사 뒤의 のに와 달리 な가 필요합니다.","って는 인용을 나타내는 말하기체 표현입니다. 인용할 이름·말 뒤에 붙입니다."];const n={なのに:{のに:"日曜日는 명사이므로 のに 앞에 な가 필요합니다.",でも:"‘일요일이라도’의 양보로 바뀝니다. 여기서는 일요일인데도 일이 있다는 의외의 사실을 연결합니다.",に:"시점 등을 나타내는 조사이며 ‘인데도’의 관계를 만들지 못합니다."},着いたら:{着いたのに:"‘도착했는데도’라는 역접입니다. 도착을 연락의 조건으로 제시한 문장과 다릅니다.",着いても:"‘도착해도’라는 양보입니다. 여기서는 도착한 뒤 연락하라는 시간 조건입니다.",着く前に:"‘도착하기 전에’가 되어 연락 시점이 반대입니다."},あれば:{あっても:"‘있어도’라는 양보입니다. 여기서는 시간이 있다는 사실이 도움의 조건입니다.",あったのに:"‘있었는데도’라는 과거의 역접입니다. 앞으로 도울 조건과 다릅니다.",あるまで:"‘있을 때까지’의 기한이며 ‘있으면’의 조건이 아닙니다."},降っても:{降ったら:"‘비가 오면’이라는 조건입니다. 이 문장은 비가 와도 외출한다는 계획의 지속입니다.",降る前に:"‘비가 오기 전에’가 되어 외출 시점이 바뀝니다.",降ったので:"‘비가 왔기 때문에’라는 이유입니다. 비에도 불구하고 외출한다는 뜻과 다릅니다."},並ばなくても:{並んでも:"‘줄을 서도’가 되어 부정이 사라집니다. 예약으로 줄 서기가 면제된 상황입니다.",並ばないで:"‘줄을 서지 않은 채’라는 연결입니다. 의무의 면제는 なくてもいい입니다.",並んだら:"‘줄을 서면’이라는 조건입니다. 줄 서지 않아도 된다는 허용과 다릅니다."},呼ばれました:{呼びました:"능동형이므로 내가 부른 사람이 됩니다. 문제에서는 선생님이 나를 불렀습니다.",呼ばせました:"사역형으로, 내가 누군가에게 부르게 했다는 뜻입니다.",呼べました:"가능형으로, 내가 부를 수 있었다는 뜻입니다. 불리는 수동과 다릅니다."},ほめられました:{ほめました:"아이가 칭찬한 사람이 됩니다. 문제에서는 아버지가 아이를 칭찬했습니다.",ほめさせました:"누군가에게 칭찬하게 하는 사역입니다. 칭찬받는 수동과 다릅니다.","ほめて いました":"아이가 칭찬하고 있었다는 진행입니다. 행동을 받는 수동이 아닙니다."},書かせました:{書きました:"선생님이 직접 썼다는 뜻입니다. 글을 실제로 쓰는 사람은 학생입니다.",書かれました:"선생님이 행동을 받는 수동입니다. 학생에게 쓰게 하는 사역과 다릅니다.",書けました:"선생님이 쓸 수 있었다는 가능형입니다. 학생에게 시켰다는 뜻이 사라집니다."},食べさせました:{食べました:"어머니가 직접 먹었다는 뜻입니다. 먹는 사람은 아이입니다.",食べられました:"가능·수동으로 읽힐 수 있습니다. 아이에게 먹게 하는 사역은 させる입니다.","食べて いました":"어머니가 먹고 있었다는 진행입니다. 아이에게 먹게 했다는 뜻이 아닙니다."},嫌いな:{嫌い:"な형용사가 명사 わけ를 꾸밀 때 な가 필요합니다.",嫌いに:"に는 부사적 연결 등에 쓰이며 わけ를 꾸미는 な를 대신하지 못합니다.",嫌いで:"내용을 이어 주는 연결형이며 わけ를 꾸미는 な와 다릅니다."},安い:{安く:"부사적 연결 등에 쓰입니다. 명사 わけ 앞에서는 보통형 安い가 필요합니다.",安かったら:"‘쌌다면/싸면’이라는 조건이 되어 부분 부정의 구조와 다릅니다.",安くて:"내용을 이어 주는 て형이며 わけ를 꾸미는 형태가 아닙니다."},いらっしゃいます:{おります:"자기 쪽의 존재를 정중하게 낮추는 표현입니다. 선생님의 존재를 높이는 방향과 다릅니다.",まいります:"자기 쪽의 이동을 낮추는 표현입니다. 선생님이 계신다는 뜻과 높임 방향 모두 다릅니다.",うかがいます:"자신의 방문·질문 등을 낮추는 표현입니다. 선생님의 존재를 높이는 자리가 아닙니다."},お読みになります:{お読みします:"자신의 읽는 행동을 낮추는 겸양형입니다. 선생님을 높이는 존경형과 방향이 반대입니다.",読ませます:"읽게 한다는 사역으로 뜻이 바뀝니다.",読まれません:"존경 또는 수동으로 읽힐 수 있지만 부정이므로 ‘읽으십니다’와 뜻이 반대입니다."},うかがいます:{いらっしゃいます:"상대의 이동을 높이는 존경 표현입니다. 자신의 방문을 낮추는 이 문장과 다릅니다.",おいでになります:"상대의 이동·존재를 높이는 존경 표현입니다. 자신의 방문을 낮추는 표현이 필요합니다.",お帰りになります:"상대의 귀가를 높입니다. 내가 찾아뵙는다는 의미와 높임 방향이 다릅니다."},申します:{おっしゃいます:"상대의 말하는 행동을 높입니다. 자기 이름을 소개하는 화자는 申す를 씁니다.",いらっしゃいます:"상대의 존재·이동을 높이며 이름을 소개하는 ‘말하다’가 아닙니다.",なさいます:"상대의 ‘하다’를 높이며 자기 이름을 소개하는 표현이 아닙니다."}};return{model:function(s,r,a){const i=String(a||s.a),o=function(e){const t=e.baseH||e._gmBaseReading,n=e.formId;if(!t||!n)
return null;const s=t.slice(0,-1);let r,a;if(e.isAdj){
const r="いい"===t||"よい"===t,a=r?"よ":s,i=("na"===e.adjType?{a_nai:"じゃない",a_ta:"だった",a_te:"で"}:{a_nai:"くない",a_ta:"かった",a_te:"くて"})[n];
return{rule:r?"「いい」는 활용할 때 「よい」의 어간 「よ」를 씁니다.":"na"===e.adjType?"な형용사는 기본형의 だ를 빼고 어미를 붙입니다.":"い형용사는 끝의 い를 빼고 어미를 붙입니다.",steps:t+" → "+a+" + "+i+" → "+e.a};
}let i=n;if(["teiru","temoii","tewaikenai"].includes(n))
i="te",a=t+" → "+g(t,e.group,"te")+" + "+{teiru:"いる",temoii:"もいい",tewaikenai:"はいけない"}[n]+" → "+e.a;
else if("tara"===n)
i="ta",a=t+" → "+g(t,e.group,"ta")+" + ら → "+e.a;
else if(["nakereba","must","nakutemoii"].includes(n))
i="nai",a=t+" → "+g(t,e.group,"nai")+" → ない를 "+{nakereba:"なければ",must:"なければなりません",nakutemoii:"なくてもいい"}[n]+"로 → "+e.a;
else if("tai"===n)
i="masu",a=t+" → "+g(t,e.group,"masu")+" → ます를 たい로 → "+e.a;
else if(2===e.group)
a=t+" → "+s+" + "+{masu:"ます",te:"て",ta:"た",nai:"ない",ba:"れば"}[n]+" → "+e.a;
else{
const r=g(t,e.group,n);
a=t+" → "+(1===e.group&&r?.startsWith(s)?s+" + "+r.slice(s.length):e.a);
}if("ある"===t&&"nai"===i)
r="「ある」의 부정은 예외적으로 「ない」입니다.";
else if("いく"===t&&["te","ta"].includes(i))
r="「行く（いく）」는 예외적으로 いって／いった가 됩니다.";
else if(3===e.group)
r=t.endsWith("する")?"불규칙 동사 する는 します／して／した／しない로 활용합니다. 앞의 명사 부분은 유지합니다.":"불규칙 동사 来る는 きます／きて／きた／こない처럼 읽는 부분도 바뀝니다.";
else if(2===e.group)
r="2그룹 동사는 마지막 る를 빼고 어미를 붙입니다.";
else if(["te","ta"].includes(i)){
const e=t.slice(-1),n={う:["って","った"],つ:["って","った"],る:["って","った"],む:["んで","んだ"],ぶ:["んで","んだ"],ぬ:["んで","んだ"],く:["いて","いた"],ぐ:["いで","いだ"],す:["して","した"]};
r="1그룹에서 끝의 "+e+"를 "+n[e]?.["te"===i?0:1]+"로 바꿉니다.";
}
else
r="nai"===i?"1그룹은 끝 음을 あ단으로 바꾸고 ない를 붙입니다. 끝이 う이면 あ가 아니라 わ로 바뀝니다.":"ba"===i?"1그룹은 끝 음을 え단으로 바꾸고 ば를 붙입니다.":"1그룹은 끝 음을 い단으로 바꾸어 ます형 어간을 만든 뒤 어미를 붙입니다.";return{rule:r,steps:a};}(s),c=function(t,n){const s=e=>String(e||"").replace(/\s/g,""),r=s(n);if(t.formId&&t.baseH){
for(const n of Object.keys(e)){
const a=t.isAdj?conjugateAdj(t.baseH,t.adjType,n):g(t.baseH,t.group,n);
if(a&&s(a)===r)
return{label:H[n]||n,meaning:e[n],verified:!0,formId:n};
}
if(s(t.baseH)===r)
return{label:"사전형",meaning:"활용하기 전의 기본형입니다."};
}const a={という:["인용 표현","‘~라고 하는’이라는 인용입니다."],のに:["역접 표현","‘~인데도’의 기대와 다른 결과입니다."],なのに:["명사·な형용사 역접","명사·な형용사 뒤의 ‘인데도’입니다."],に:["조사 に","대상·장소·시점 등을 표시하며 문맥에 맞게 사용합니다."],から:["から","출발점·이유 등을 나타내며 문맥에 따라 뜻이 달라집니다."],と:["인용·연결의 と","인용 또는 명사의 나열 등에 사용합니다."]};if(a[r])
return{label:a[r][0],meaning:a[r][1]};if(["置き","書き","確認し","終わり","申し込み","歩き","飲み","降り","説明し","調べ","手伝い","読み","予約し","食べ","忘れ","聞き","着き","勉強し","行き","帰り"].includes(r))
return{label:"ます형 어간",meaning:"ます를 뺀 어간이며 ます・たい・ながら 등에 연결합니다."};const i=[[/なければ$/,"부정 조건형","‘하지 않으면’이라는 조건입니다."],[/なくても$/,"부정 양보형","‘하지 않아도’라는 뜻입니다."],[/ないで$/,"ない형 + で","‘하지 않은 채’로 연결하거나 부정 부탁에 씁니다."],[/たら$|だら$/,"たら 조건형","‘하면/한 뒤에’라는 조건입니다."],[/ても$|でも$/,"양보 표현","‘해도/이어도’라는 뜻입니다."],[/のに$/,"역접 표현","기대와 다른 결과를 연결합니다."],[/前に$/,"前に 표현","뒤 행동보다 앞선 시점입니다."],[/ので$/,"이유 표현","뒤 결과의 이유입니다."],[/ません$/,"정중한 부정형","‘하지 않는다’를 정중하게 말합니다."],[/ました$/,"정중한 과거형","과거·완료를 정중하게 말합니다."],[/ます$/,"ます형","정중하게 말하는 형태입니다."],[/ない$/,"ない형","하지 않는다는 부정입니다."],[/ている$/,"ている형","진행 또는 이어지는 상태입니다."],[/て$|で$/,"て형","뒤 표현에 연결하는 형태입니다."],[/た$|だ$/,"た형","과거·완료의 형태입니다."],[/ば$/,"ば형","조건을 나타냅니다."],[/う$|く$|ぐ$|す$|つ$|む$|ぶ$|ぬ$|る$/,"사전형","비과거의 행동을 말하거나 문형에 연결하는 기본형입니다."]];for(const[e,t,n]of i)
if(e.test(r))
return{label:t,meaning:n};return null;}(s,i),l=s._gmTarget||s.a,d=String(s.exampleJ||s.full||""),u=d.indexOf(l),h=u<0?"":d.slice(u+l.length).trim().split(/[、。]/)[0],m=e=>String(e||"").split(/(?<=[.!?。])\s+/)[0],p=()=>{const e=s._gmConnectorIndex,t=i.replace(/\s/g,""),n=/ない|ません/.test(t),r=/[ただ]$|ました$/.test(t),a=/[うくぐすつぬぶむる]$/.test(t),o=c?.label||"선택한 형태";if(1===e&&n)
return"「"+i+" ほうがいい」는 하지 않는 편이 좋다는 조언입니다. 이 문장은 하라는 긍정적인 조언이므로 뜻이 반대입니다.";if(19===e&&a)
return"「"+i+" ことにしています」는 하기로 정한 습관입니다. 원문은 하지 않기로 정한 습관이므로 부정이 빠졌습니다.";if([15,29,44,46,49].includes(e)&&n)
return"선택한 「"+i+"」에는 부정이 들어 있습니다. 제시된 뜻은 긍정적인 행동·사건을 말하므로 방향이 반대입니다.";if([15,29,44,46,49].includes(e)&&r&&/明日/.test(d))
return"선택한 「"+i+"」는 과거의 일을 말합니다. 明日는 내일의 일이므로 제시된 뜻과 시점이 다릅니다.";if(28===e)
return"선택한 "+o+"은 "+(a?"하려는 참":/て|で/.test(t)?"하는 중":"막 끝난 행동과 다른 형태")+"을 나타냅니다. 今…たところ는 지금 막 끝났다는 뜻입니다.";if(43===e&&a)
return"선택한 「"+i+"」는 앞으로 내릴 비를 추측합니다. 땅이 이미 젖었다는 濡れています는 비가 앞서 내렸다는 근거이므로 "+s.a+"가 맞습니다.";if(43===e&&n)
return"선택한 「"+i+"」는 비가 내리지 않는다는 뜻입니다. 젖은 땅을 보고 비가 내렸다고 추측하는 문맥과 다릅니다.";if(45===e&&a)
return"「"+i+"そうです」는 들은 정보를 전하는 말입니다. 여기서는 空が暗い라는 눈앞의 징후로 곧 비가 올 듯하다고 판단합니다.";if(46===e&&/り$/.test(t))
return"「"+i+"そうです」는 눈앞의 징후에 따른 예상입니다. 天気予報では는 일기예보에서 들은 정보를 전한다는 단서입니다.";const l={0:"해 본 경험을 말하는 ことがある에는 끝난 행동의 た형이 필요합니다.",1:"하라는 조언의 ほうがいい에는 이 문항의 た형을 연결합니다.",2:"이 문항은 행동을 예로 나열하므로 た형 뒤에 り를 연결합니다.",3:"前に의 앞 행동은 아직 하기 전입니다. 끝난 행동이나 연결형이 아니라 사전형이 필요합니다.",4:"後で는 앞 행동을 마친 다음이라는 단서입니다. 완료한 행동의 た형이 필요합니다.",5:"선택한 형태에는 하지 않아도 괜찮다는 생략 허용이 담기지 않습니다. 이 자리에는 なくても가 필요합니다.",6:"にくい 앞에는 ます형 어간이 필요합니다. 선택한 형태의 어미가 이 연결과 맞지 않습니다.",7:"やすい 앞에는 ます형 어간이 필요합니다. 선택한 형태의 어미가 이 연결과 맞지 않습니다.",8:"지금 하고 있다는 뜻의 いる 앞에는 て형이 필요합니다. 선택한 형태로는 이 진행 표현을 연결하지 못합니다.",9:"열어 둔 결과가 남았다는 てある입니다. 단순히 열다·열었다가 아니라 て형으로 ある에 연결해야 합니다.",10:"해 달라는 부탁입니다. ください에는 て형으로 연결합니다.",11:"행동을 해도 된다는 허용입니다. もいい 앞에는 て형이 필요합니다.",12:"하지 말라는 부탁이므로 ない형 + でください가 필요합니다.",13:"해야 한다는 의무입니다. なりません과 함께 なければ를 써야 그 뜻이 됩니다.",14:"듣는 것과 공부하는 것이 동시에 일어납니다. ながら 앞에는 た형·て형이 아니라 ます형 어간이 필요합니다.",15:"생각하는 내용은 と 앞에서 보통형으로 연결합니다. 선택한 연결형으로는 그 내용을 완성하지 못합니다.",16:"올지 안 올지의 여부를 묻습니다. かどうか 앞에는 내용을 나타내는 보통형이 필요합니다.",17:"이름으로 뒤 명사를 꾸미는 자리입니다. 단순한 조사 대신 이름을 소개하는 という가 필요합니다.",18:"계속 하려고 노력하는 습관입니다. ようにしている 앞에는 그 행동의 사전형이 필요합니다.",19:"하지 않기로 정한 습관입니다. 연결형·과거형 대신 ない형으로 그 결정을 나타냅니다.",20:"앞으로 하기로 한 결정입니다. ことにする 앞에는 과거형·연결형 대신 사전형이 필요합니다.",21:"도착한 다음 연락하라는 조건입니다. ら와 연결해 着いたら를 만들어야 합니다.",22:"하면 할수록이라는 비례 관계에는 같은 동사의 ば형과 사전형이 짝으로 필요합니다.",23:"달리면 시간에 맞는다는 조건입니다. 선택한 형태에는 필요한 조건의 ば가 없습니다.",24:"가지 않아도 괜찮다는 양보입니다. 단순히 안 간다·안 가면이 아니라 行かなくても가 필요합니다.",25:"싫어지는 대상은 기다리는 행동 자체입니다. の 앞에는 그 행동을 나타내는 보통형이 필요합니다.",26:"비가 와도 간다는 양보입니다. 오는 조건·오기 전이 아니라 降っても가 필요합니다.",27:"일요일인 경우에도 일한다는 양보입니다. 명사 뒤의 でも가 그 관계를 나타냅니다.",29:"비가 올지도 모른다는 내용을 보통형으로 かもしれません에 연결합니다.",30:"메모하는 목적은 잊지 않기 위해서입니다. 목적 내용의 부정형 忘れない가 필요합니다.",31:"인용한 말의 의미를 설명합니다. 그 말과 意味를 연결하는 という가 필요합니다.",35:"주어가 남에게 해 주는 행동을 あげる에 연결해야 하므로 て형이 필요합니다.",36:"실제 행동은 도움을 주는 사람이 합니다. 그 행동을 もらう에 연결하는 て형이 필요합니다.",37:"다른 사람이 화자를 위해 해 주는 행동을 くれる에 연결하는 て형이 필요합니다.",38:"상대가 해 줄 수 있는지 부탁하므로 그 행동을 てもらえますか로 연결해야 합니다.",39:"친구가 해 주길 바라는 내용입니다. 내 희망 행동이 아니라 친구의 행동을 てもらいたい에 연결합니다.",40:"너무 많이 했다는 정도 표현입니다. すぎる 앞에는 た형·て형 대신 ます형 어간이 필요합니다.",41:"먹고 나서 외출한다는 순서입니다. から 앞에는 앞 행동의 て형이 필요합니다.",42:"교환을 부정하고 반품으로 정정합니다. 단순한 조사가 아니라 ではなくて가 필요합니다.",43:"이미 젖은 땅을 근거로 앞서 비가 내렸다고 추측합니다. 과거 사건인 降った가 필요합니다.",44:"들은 정보의 내용은 보통형으로 らしい에 연결합니다. 선택한 연결형은 그 내용을 완성하지 못합니다.",45:"곧 비가 올 듯하다는 징후 판단입니다. そう 앞에 ます형 어간 降り가 필요합니다.",46:"일기예보에서 들은 내용은 보통형으로 そう에 연결합니다. 진행 연결형이 아니라 降る가 필요합니다.",47:"공부했는데도 잊었다는 뜻입니다. 이미 공부한 사실은 勉強した로 のに에 연결합니다.",48:"일요일인데도라는 기대와 다른 결과입니다. 명사 뒤에서 なのに로 연결해야 합니다.",49:"간다고 말한 내용을 인용합니다. 행동의 연결형이 아니라 行く를 って 앞에 놓습니다."};return l[e]?"선택한 「"+i+"」: "+l[e]:null;};let y=o?e[s.formId]||s.desc:m(t[s._gmConnectorIndex]||s.explanation||s.desc);"형태 만들기"!==s._gmStage&&h&&(y="「"+l+" "+h+"」: "+y);let f="";if(!r)
if("결합 규칙"===s._gmStage){
const e={사전형:"행동의 기본형",た형:"끝난 행동·경험을 나타내는 형태",て형:"행동을 이어 주는 형태",ない형:"행동을 부정하는 형태","ます형 어간":"ます를 뺀 연결 어간"};
f=(e[i]?"선택한 "+i+"은 "+e[i]+"입니다. ":"선택한 「"+i+"」의 연결 방식이 다릅니다. ")+m(t[s._gmConnectorIndex]||s.explanation||s.desc),1===s._gmConnectorIndex&&"사전형"===i&&(f="사전형 + ほうがいい도 다른 용법으로 쓸 수 있습니다. 이 문항은 교재의 조언 문형인 た형 + ほうがいい를 묻습니다.");
}
else if("형태 만들기"===s._gmStage){
if(c?.verified&&c.formId!==s.formId)
f="선택한 「"+i+"」는 "+c.label+"입니다. 요구한 "+s.desc+"과 다릅니다.";
else{
const e=window.IROHA_STUDY_FEEDBACK?.difference(s.a,i);
f=(e?"선택한 「"+e.chosen+"」 부분이 정답의 「"+e.answer+"」와 다릅니다. ":"")+(o?.rule||"이 단어의 "+s.desc+"은 「"+s.a+"」입니다.");
}
}
else if(n[s.a]?.[i])
f=n[s.a][i];
else if([32,33,34].includes(s._gmConnectorIndex)){
f="「"+i+"」는 "+({あげました:"주는 사람이 주어입니다.",もらいました:"받는 사람이 주어입니다.",くれました:"다른 사람이 화자 쪽에 줍니다."}[i]||"주고받는 방향이 다릅니다.")+" "+y;
}
else
f=void 0!==s._gmConnectorIndex&&p()?p():c&&o?"선택한 「"+i+"」: "+c.meaning+" 이 자리의 「"+s.a+"」: "+(e[s.formId]||s.desc):"선택한 「"+i+"」"+(c?"는 "+c.meaning:"의 연결이 이 자리와 다릅니다.")+" "+m(s.explanation||s.desc);return{correct:r,selected:i,answer:s.a,rule:y,wrong:f};}};})();window.IROHA_GRAMMAR_FEEDBACK=ae;const ie=e=>{const t=e.state?.queue?.[e.state.idx],n=document.getElementById("screen-study");if(n&&n.classList.toggle("iroha-grammar-review",Z(t)),!Z(t))
return;const s=document.getElementById("qMainText");s&&(s.classList.add("gm-prompt"),s.innerHTML=((e,t)=>{const n=String(t.q||"").split("\n"),s=escapeHTML(n.shift()||"").replace(/「([^」]+)」/g,(n,s)=>{const r=t.promptPhraseReadings?.[s]||t.promptWordReading;return`<span class="gm-prompt-ja">「${true&&r?furigana(s,r):escapeHTML(s)}」</span>`;});if(!n.length)
return`<span class="gm-prompt-ko">${s}</span>${t._gmWordMeaning?`<span class="gm-word-meaning">뜻 · ${escapeHTML(t._gmWordMeaning)}</span>` :""}`;const r=n.length>1&&/[가-힣]/.test(n[0])?n.shift():"",a=r?(t._gmFirstEncounter||t._gmMeaningRequired,`<span class="gm-prompt-ko">${escapeHTML(r)}</span><br>`):"",i=n.join("\n"),o=t._gmWrong?`「${t._gmWrong}」` :null,c=o?i.replace(o,"＿＿＿"):i;if(/[가-힣]/.test(i))
return`<span class="gm-prompt-ko">${s}</span><br><span class="gm-prompt-ko">${escapeHTML(i).replace(/「([^」]+)」/g,"<span class=\"gm-prompt-ja\">「$1」</span>")}</span>`;const l=t._gmStemReading||t.exampleH||(e=>{if(["문장 적용","다른 문형에 적용","활용 오류 고치기","활용형 구별"].includes(e?._gmStage))
return"";let t=e.qReading||e.q||"";for(const n of q)
if(String(e.q||"").includes(n[3])){
t=t.replaceAll(n[3],n[4]),n[6]&&(t=t.replaceAll(n[2],n[6]));
break;
}return t;})(t);let d=true&&l?furigana(c,l):escapeHTML(c);return o&&(d=d.replace("＿＿＿",escapeHTML(o))),`<span class="gm-prompt-ko">${s}</span><br>${a}<span class="gm-prompt-ja">${d.replace(/\n/g,"<br>")}</span>`;})(e,t));const r=document.getElementById("btnSpeaker");r&&(r.style.display="none"),e._paintGrammarOptions(t);const a=document.getElementById("qCueHint");a&&(a.textContent="",a.style.display="none");},oe=(e,t,n,s)=>{const r=document.getElementById("answerArea");if(!r)
return;const a=ae.model(t,n,s);e._gmFeedbackSelection={question:t,correct:n,selected:s};let i=r.querySelector(".gm-wrong-example");i||(i=document.createElement("div"),i.className="gm-wrong-example gm-feedback",r.appendChild(i));const o=escapeHTML;
 const meaning=String(t.exampleK||t.m||a.exampleK||'');
 i.innerHTML=meaning?'<p class="gm-feedback-translation">'+o(meaning)+'</p>':'';
 document.getElementById("qSubMean").style.display="none";
 document.getElementById("qCueHint").style.display="none";
 document.getElementById("screen-study")?.classList.add("gm-feedback-revealed");
};if("function"==typeof n.revealGrammar){
const e=n.revealGrammar;
(IROHA_COMMANDS.register(n,"revealGrammar","feature:103-iroha_grammar_feedback.js:109",function(t,n,s){
const r=(e.apply(this,arguments)),a=document.querySelector("#answerArea .gm-wrong-example");return a&&a.remove(),(["grammarMastery38","grammarpractice"].includes(this.state?.sessionKind)||"wrongnote"===this.state?.sessionKind&&t?._gmKey)&&oe(this,t,n,s),ie(this),r;},undefined,{name:"",length:3}));
}(IROHA_QUESTION_HOOKS.add("grammar-question",{
before:function(){
document.querySelector("#answerArea .gm-wrong-example")?.remove(),document.getElementById("qMainText")?.classList.remove("gm-prompt"),document.getElementById("screen-study")?.classList.remove("gm-feedback-revealed"),this._gmFeedbackSelection=null;
return{};
},
after:function({frame,result,args}){
const t=result;
if(ie(this),"grammarMastery38"===this.state?.sessionKind&&this.state.idx<this.state.queue.length){
const e=this.state.queue[this.state.idx],t=document.getElementById("qTypeLabel"),n=document.getElementById("studyProgress");
t&&(t.textContent=`활용 문법 · ${e._gmStage||"복습"}`),n&&(n.textContent=`활용 문법 복습 · ${this.state.idx+1} / ${this.state.queue.length}`);
}
return t;
}
})),IROHA_GRADE_HOOKS.add("grammar-grade",{
before:function(t){
const n="grammarMastery38"===this.state?.sessionKind,s=["wrongnote","weakfocus"].includes(this.state?.sessionKind),r=Number(this.state?.idx)||0,a=(n||s)&&this.state.queue&&this.state.queue[r];
return{n,s,r,a};
},
after:function({frame,result,args}){
const{n,s,r,a}=frame;const[t]=args;const o=result;
if(s&&a?._gmKey&&Number(this.state?.idx)>r&&R(a._gmKey,t,a),n&&a&&Number(this.state?.idx)>r){
const e=O(),n=e.progress[a._gmKey];
if(n){
if(n.done=Math.min(n.total,(Number(n.done)||0)+1),Number(t)>=3&&(n.correct=(Number(n.correct)||0)+1),n.done>=n.total){
const e=1===n.total?Number(t)>=3:n.correct>=Math.ceil(0.7*n.total);
R(a._gmKey,e?4:1,a);
}
e.done=e.items.length>0&&e.items.every(t=>e.progress[t.key].done>=e.progress[t.key].total),l(i,e);
}
}
return o;
}
}),"function"==typeof n.showCompleteScreen&&(n.studyFlow.grammarCompletion={
before:function(){
const t=this.state?.sessionKind;
return{t};
},
after:function(frame,result,args){
const{t}=frame;const n=result;
if("grammarMastery38"===t){
const e=O(),t=document.getElementById("completeTitle"),n=document.getElementById("completeSub");
e.done=e.items.length>0&&e.items.every(t=>e.progress[t.key].done>=e.progress[t.key].total),l(i,e);
const s=this._rbEnsurePlan();
s&&(s.conjDone=e.done,s.conjKeys=e.items.map(e=>e.key),s.conjAnswered=e.items.filter(t=>e.progress[t.key].done>=e.progress[t.key].total).map(e=>e.key),this._rbSavePlan(s)),t&&(t.textContent=e.done?"활용 문법 복습 완료!":"활용 문법 복습"),n&&(n.textContent=e.done?"문장 속 활용과 문법 표현을 오늘 분량만큼 연습했어요.":"남은 문제를 이어서 풀어 주세요."),setTimeout(()=>this.renderZenHome(),0);
}
return n;
}
}),void 0!==IROHA_BACKUP_JSON_KEYS&&(IROHA_BACKUP_JSON_KEYS.add(a),IROHA_BACKUP_JSON_KEYS.add(i),o.forEach(e=>IROHA_BACKUP_JSON_KEYS.add(e)),IROHA_BACKUP_JSON_KEYS.add("jp_grammar_mastery_srs_v4_migration_archive")),window.IROHA_GRAMMAR_CORE={concepts:A,records:E,examples:T,signature:()=>j(A())},(window["IROHA_LEARNED_GRAMMAR_AUDIT"]=()=>{const e=[...A().values()].map(e=>({key:e.key,kind:e.kind,eligible:T(e).length,total:Y(e).length}));return{policy:16,signature:t.signature(),eligibleQuestions:e.reduce((e,t)=>e+t.eligible,0),rows:e};}),(window["IROHA_GRAMMAR_MASTERY_AUDIT"]=(e=O())=>{const t=A();return{version:47,concepts:t.size,conjugation:[...t.values()].filter(e=>"conj"===e.kind).length,connectors:[...t.values()].filter(e=>"connector"===e.kind).length,connectorExpressions:GrammarPatternDB.patterns.length+Object.keys(v).filter(e=>![...I()].some(([t])=>t===e)).length,targetScore:550,advancedConcepts:_.size,newConcepts:e.items.filter(e=>e.isNew).length,formQuestions:e.items.filter(e=>"conj"===t.get(e.key)?.kind).reduce((t,n)=>t+e.progress[n.key].total,0),totalQuestions:e.items.reduce((t,n)=>t+e.progress[n.key].total,0),remaining:e.items.reduce((t,n)=>t+Math.max(0,e.progress[n.key].total-e.progress[n.key].done),0),done:e.done};}),(IROHA_HOME_V17["getGrammar"]=()=>{const e=O();return{plan:e,audit:IROHA_GRAMMAR_MASTERY_AUDIT(e)};});})(),(()=>{const e=()=>document.documentElement.classList.add("iroha-ui-interacted");["pointerdown","touchstart","keydown"].forEach(t=>document.addEventListener(t,e,{capture:!0,once:!0,passive:!0}));})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=e=>[...new Set((e||[]).map(String).filter(Boolean))];(t["startDailyWordReview"]=function(){let t;try{
t=this._rbEnsurePlan();
}
catch{
return this.showToast("복습 목록을 불러오지 못했어요",1400);
}if(!t)
return this.showToast("복습 목록을 불러오지 못했어요",1400);const s=n(t.reviewAnswered),r=(t=>{const s=e._rbItemMapForKind("dailyword"),r=new Set(n(t.reviewAnswered));return n(t.reviewKeys).filter(e=>!r.has(e)&&s.has(e));})(t);return r.length?(t.reviewKeys=n([...s,...r]),t.reviewAnswered=s.filter(e=>t.reviewKeys.includes(e)),t.reviewDone=!1,this._rbSavePlan(t),this._rbStartRoutine("dailyword",t.reviewKeys,t.reviewAnswered)):(t.reviewDone=!0,this._rbSavePlan(t),this.renderZenHome(),this.showToast("오늘 단어 복습은 완료했어요",1200));}),"function"==typeof t.showCompleteScreen&&(t.studyFlow.dailyWordCompletion={
before:function(){
const s="dailyword"===this.state?.sessionKind,r=s&&Array.isArray(this.state?.queue)?this.state.queue.slice():[],a=s?n(r.map(e=>{try{
return String(this.getItemKey(e,"srs")||"");
}
catch{
return"";
}}).filter(Boolean)):[];
return{s,r,a};
},
after:function(frame,result,args){
const{s,r,a}=frame;const i=result;
if(s&&a.length){
const t=this._rbEnsurePlan();
t&&(t.reviewAnswered=n([...(t.reviewAnswered||[]),...a.filter(e=>t.reviewKeys.includes(e))]),t.reviewDone=t.reviewKeys.every(e=>t.reviewAnswered.includes(e)),this._rbSavePlan(t),e.renderZenHome());
}
return i;
}
});})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e);})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=e=>[...new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean))];IROHA_COMMANDS.extend(t,"_rbStartRoutine","src/scripts/core/107-callexpression.js:2",previous=>function(t){
if("dailyword"===t){
const e=this._rbEnsurePlan(),t=n(e.reviewKeys),s=n(e.reviewAnswered).filter(e=>t.includes(e));
t.some(e=>!s.includes(e))&&(e.reviewSessionStarted=!0,e.reviewSessionKeys=t,e.reviewDone=!1,this._rbSavePlan(e));
}return(previous.apply(this,arguments));},{name:"",length:0}),void 0,delete t._addZenHomeHook;})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=new Set(["dailyword","extra50"]),s=e=>[...new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean))],r=(e,t)=>{try{
return String(e.getItemKey(t,"srs")||"");
}
catch{
return"";
}},a=(e,t)=>e.srs?.data?.[r(e,t)],i=e=>!!e&&Number(e.reps)>=1&&Number(e.lastQuality)>=3,o=[["借りる","本","책을 빌리다","本を借りる"],["読む","本","책을 읽다","本を読む"],["読む","新聞","신문을 읽다","新聞を読む"],["買う","本","책을 사다","本を買う"],["買う","切符","표를 사다","切符を買う"],["飲む","水","물을 마시다","水を飲む"],["飲む","薬","약을 먹다","薬を飲む"],["食べる","ご飯","밥을 먹다","ご飯を食べる"],["食べる","朝ご飯","아침밥을 먹다","朝ご飯を食べる"],["行く","学校","학교에 가다","学校に行く"],["行く","駅","역에 가다","駅に行く"],["帰る","家","집에 돌아가다","家に帰る"],["乗る","電車","전철을 타다","電車に乗る"],["乗る","バス","버스를 타다","バスに乗る"],["降りる","電車","전철에서 내리다","電車を降りる"],["会う","友達","친구를 만나다","友達に会う"],["聞く","音楽","음악을 듣다","音楽を聞く"],["撮る","写真","사진을 찍다","写真を撮る"],["書く","手紙","편지를 쓰다","手紙を書く"],["送る","手紙","편지를 보내다","手紙を送る"],["送る","荷物","짐을 보내다","荷物を送る"],["作る","料理","요리를 만들다","料理を作る"],["開ける","窓","창문을 열다","窓を開ける"],["開ける","ドア","문을 열다","ドアを開ける"],["閉める","窓","창문을 닫다","窓を閉める"],["閉める","ドア","문을 닫다","ドアを閉める"],["洗う","手","손을 씻다","手を洗う"],["洗う","顔","얼굴을 씻다","顔を洗う"],["使う","電話","전화를 사용하다","電話を使う"],["待つ","バス","버스를 기다리다","バスを待つ"],["持つ","荷物","짐을 들다","荷物を持つ"],["置く","本","책을 놓다","本を置く"],["消す","電気","불을 끄다","電気を消す"],["つける","電気","불을 켜다","電気をつける"],["休む","会社","회사에 출근하지 않고 쉬다","会社を休む"],["習う","日本語","일본어를 배우다","日本語を習う"],["教える","日本語","일본어를 가르치다","日本語を教える"],["泳ぐ","海","바다에서 수영하다","海で泳ぐ"],["歩く","公園","공원을 걷다","公園を歩く"],["渡る","橋","다리를 건너다","橋を渡る"]];(t["_rbSelectDailyWordKeys"]=function(e=1/ 0,t=[]){const n=Number.isFinite(Number(e))?Math.max(0,Number(e)):1/ 0,r=new Set(s(t));return this._rbDueWordRows().filter(e=>!r.has(e.key)).sort((e,t)=>t.score-e.score||e.next-t.next||e.key.localeCompare(t.key)).slice(0,n).map(e=>e.key);});const c=t._rbSelectFreeReviewKeys;"function"==typeof c&&((IROHA_COMMANDS.register(t,"_rbSelectFreeReviewKeys","feature:108-iroha_recall_policy.js:114",function(e=30,t=[]){
const n=this._rbEnsurePlan(),r=new Set([...s(t),...s(n.reviewKeys),...s(n.extraSeenKeys)]);return(Reflect.apply(c,this,[Math.max(30,Number(e)||0),[...r]])).filter(e=>!r.has(e)).slice(0,Math.max(0,Number(e)||0));},undefined,{name:"",length:0})));const l=new WeakMap,d=e=>{let t=2166136261;for(const n of e)
t=Math.imul(t^n.charCodeAt(0),16777619);return t>>>0;},u=e=>{const t=e.state.queue;let n=l.get(t);if(!n||n.length!==t.length){
const s=(()=>{const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;})(),i=t.filter(t=>"word"===t.type&&Number(a(e,t)?.reps)>=1),o=[...new Set(i.map(t=>r(e,t)))].sort((e,t)=>d(s+"|"+e)-d(s+"|"+t)||e.localeCompare(t));
n={length:t.length,day:s,recognize:new Set(o.slice(0,o.length>1?Math.max(1,Math.round(0.2*o.length)):0))},l.set(t,n);
}return n;},h=e=>n.has(e.state?.sessionKind)&&"word"===e.state?.queue?.[e.state.idx]?.type,m=(e,t)=>{if(t._dailySentence)return"recognize";const n=a(e,t);if(!n||Number(n.reps)<1)
return"recognize";const s=u(e),c=d(s.day+"|"+r(e,t))%5;if(s.recognize.has(r(e,t)))
return"recognize";if(i(n)&&Number(n.reps)>=3&&0===c){
const n=o.filter(n=>n[0]===t.q&&e._rbCombinedWords().some(t=>t.q===n[1]&&i(a(e,t))));
if(n.length)
return n[d(s.day+"|scene|"+r(e,t))%n.length];
}return"produce";},p=[{quality:1,label:"모름",className:"bg-again"},{quality:2,label:"보고 나니 알겠음",className:"bg-hard"},{quality:4,label:"바로 떠올림",className:"bg-good"}];IROHA_COMMANDS.extend(t,"getStage","module-05:getStage:31",previous=>function(e){
return h(this)&&e===this.state.queue[this.state.idx]?"recognize"===m(this,e)?0:2:(previous.apply(this,arguments));},{name:"",length:1});IROHA_QUESTION_HOOKS.add("word-recall",{before(){
this.state.recallDirection=null;this.state.recallScene=false;const e=document.getElementById("screen-study");e?.classList.remove("iroha-reverse","iroha-revealed","iroha-word-recall");return e;
},after({frame:e,result:t}){if(document.getElementById("iroha-recall-grade-guide")?.remove(),document.getElementById("evalContainer")?.classList.toggle("iroha-recall-three",h(this)),!h(this)||!e?.classList.contains("active"))
return t;e.classList.add("iroha-word-recall");const n=this.state.queue[this.state.idx],s=m(this,n),r=document.getElementById("qTypeLabel");if(this.state.recallDirection="recognize"===s?"recognize":"produce",this.state.recallScene=Array.isArray(s),"recognize"===s)
return r.textContent="일본어 → 뜻 · 속으로 답하기",t;e.classList.add("iroha-reverse");const a=Array.isArray(s),i=document.getElementById("qMainText"),o=document.getElementById("qCueHint");return r.textContent=a?"익힌 단어 · 상황 회상":"뜻 → 일본어 · 속으로 답하기",i.textContent=a?s[2]:String(n.a||n.m||""),o.style.display="none",o.onclick=null,this.state.ttsLocked=!0,document.getElementById("btnSpeaker").style.display="none",document.getElementById("qSubHira").style.display="none",document.getElementById("qSubMean").textContent=a?s[3]:String(n.q||""),document.getElementById("flashcardCover").style.display="flex",t;}});IROHA_COMMANDS.extend(t,"_audioJapaneseText","module-05:_audioJapaneseText:33",previous=>function(e){
if(h(this)&&e===this.state.queue[this.state.idx]){
if(e._dailySentence)return e._dailySentence.reading;
const t=m(this,e);
if(Array.isArray(t))
return t[3];
}return(previous.apply(this,arguments));},{name:"",length:1});IROHA_COMMANDS.extend(t,"revealAnswer","module-05:revealAnswer:34",previous=>function(){
const e=h(this),t=e&&this.state.queue[this.state.idx],n=t&&m(this,t);e&&document.getElementById("screen-study")?.classList.add("iroha-revealed");const s=(previous.apply(this,arguments));if(!e)
return s;"recognize"!==n&&(document.getElementById("qMainText").textContent=Array.isArray(n)?n[2]:String(t.a||t.m||""),document.getElementById("qSubMean").innerHTML=Array.isArray(n)?n[3]:true?furigana(t.q,t.h):escapeHTML(t.q),document.getElementById("qSubHira").style.display="none");const a=document.getElementById("evalContainer"),i=r(this,t);let o=document.getElementById("iroha-recall-grade-guide");return o||(o=document.createElement("p"),o.id="iroha-recall-grade-guide",a.before(o)),o.textContent="정답을 보기 전에 실제로 떠올린 정도를 선택하세요. 버튼 아래에 다음 복습 시점이 표시됩니다.",a.innerHTML=p.map(({quality:e,label:t,className:n})=>`<button type="button" class="btn-eval ${n}" onclick="window.app.evaluate(${e})"><b>${t}</b></button>`).join(""),a.classList.add("iroha-recall-three"),s;},{name:"",length:0}),window.IROHA_RECALL_POLICY=Object.freeze({direction:e=>m(window.app,e),scenes:o,version:35});})(),(()=>{const e=window.app,t=e&&e.exam;if(!t||window.__irohaPhoto3Installed)
return;window.__irohaPhoto3Installed=!0;const n="ABCD",s=e=>String(null==e?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[e]),r=()=>{try{
return window.IROHA_STORAGE.getItem("jp_exam_active_unit_v1")||"";
}
catch{
return"";
}},a=()=>["photo3","photo-practice023","photo-practice024","photo-practice025"].includes(r()),i=(e,t)=>String(t||e||"").replace(/\s+/g," ").trim().replace(/浮き輪/g,"うきわ").replace(/胡椒/g,"こしょう").replace(/白菜/g,"はくさい").replace(/何人か/g,"なんにんか").replace(/横一列/g,"よこいちれつ").replace(/鉄板/g,"てっぱん").replace(/調理台/g,"ちょうりだい"),o=["いちばん","にばん","さんばん","よんばん"],c=(e,t)=>(["photo-practice023","photo-practice024","photo-practice025"].includes(r())?t.reading:"")||y[t.full]||(t.full===e.full?e.reading:""),l=(t,n)=>true&&n?furigana(t,n):s(t),d=(e,t)=>e.choices.map((s,r)=>`<div class="iroha-photo3-option"><button type="button" class="exam-choice" onclick="app.exam.${t}(${r})"><b class="iroha-photo3-letter">${n[r]}</b><span class="exam-choice-ja">${l(s.full,c(e,s))}</span></button></div>`).join(""),u=(e,t,r)=>{if(!t||!t.answered)
return;const a=t.options[t.selected],i=!!a&&a.id===e.id;document.querySelectorAll("#screen-exam .exam-choice").forEach((n,s)=>{n.disabled=!0,s===t.selected&&n.classList.add(i?"correct":"wrong"),t.options[s].id===e.id&&n.classList.add("correct");});const o=document.getElementById(r?"examReviewFeedback":"examLessonFeedback");o&&(o.innerHTML=((e,t,r)=>`<div class="exam-feedback ${t?"good":"bad"}"><div class="jp">${n[e.correct]}. ${l(e.full,e.reading)}</div><div class="ko">${s(e.ko)}</div><div class="exam-row-actions"><button class="exam-btn exam-replay" data-listening-label="정답 듣기" onclick="app.exam.speakChoice(${e.id},${e.correct})">정답 듣기</button><button class="exam-btn primary" onclick="app.exam.${r?"nextReview":"nextLesson"}()">다음 문제</button></div></div>`)(e,i,r));},h=t.makeQOptions.bind(t);(IROHA_COMMANDS.register(t,"makeQOptions","feature:109-iroha_storage.js:120",function(e){
return e&&Array.isArray(e.choices)?{qid:e.id,options:e.choices.map((t,n)=>({id:n===e.correct?e.id:-(10*e.id+n+1),answers:[[t.full,t.reading||""]],full:t.full,reading:t.reading||"",ko:t.ko})),answered:!1,selected:-1}:(h(e));},undefined,{name:"",length:1})),(t["speakChoice"]=function(e,t){if(clearTimeout(this._autoAudioTimer),document.hidden||!document.getElementById("screen-exam")?.classList.contains("active"))
return Promise.resolve({ok:!1,reason:"inactive"});const n=this.question(e),s=n&&n.choices&&n.choices[t];return s?(this._examAudioToken=(this._examAudioToken||0)+1,this.app.media.speak(s.reading||i(s.full),0.72)):Promise.resolve();});const m=t.speakQuestion.bind(t);(IROHA_COMMANDS.register(t,"speakQuestion","feature:109-iroha_storage.js:122",function(e){
if(clearTimeout(this._autoAudioTimer),document.hidden||!document.getElementById("screen-exam")?.classList.contains("active"))
return Promise.resolve({ok:!1,reason:"inactive"});if("photo2"===r()){
const t=this.question(e);
return t?(this._examAudioToken=(this._examAudioToken||0)+1,this.app.media.speak(i(t.full,t.reading),0.72)):Promise.resolve();
}if(!a())
return(m(e));const t=this.question(e);return t&&t.choices?(async(e,t)=>{const n=e._examAudioToken=(e._examAudioToken||0)+1,s=e.view;for(let a=0;a<t.length&&n===e._examAudioToken&&["photo3","photo-practice023","photo-practice024","photo-practice025"].includes(r())&&e.view===s;a++){
const s=await e.app.media.speak(o[a]+"。"+t[a],0.72);
if(s&&!1===s.ok)
break;
if(a<t.length-1&&(await new Promise(e=>setTimeout(e,3000)),n!==e._examAudioToken))
break;
}})(this,t.choices.map(e=>e.reading||i(e.full))):Promise.resolve();},undefined,{name:"",length:1})),t._addHubRenderHook(null,function(){if(a()){
if(r()==="photo-practice023"){
const action=[...document.querySelectorAll("#screen-exam .exam-action")].find(button=>button.getAttribute("onclick")==="app.openExamLesson()");
const detail=action?.querySelector("span");
if(detail)
detail.textContent="사진 → A~D 듣기 → 정답 선택";
}
}}),delete t._addHubRenderHook;(($workflowBase124)=>{const irohaNext35=$workflowBase124;
const irohaBoundNext35=IROHA_COMMANDS.bind(irohaNext35,t);
return IROHA_COMMANDS.register(t,"renderLesson","module-05:renderLesson:35",function(){
if(!a())
return(irohaBoundNext35());const e=this.data.progress;const total=IROHA_STORAGE.getItem("jp_exam_active_unit_v1")==="photo-practice025"?9:10;if(e.index>=total)
return(irohaBoundNext35());const t=this.question(e.order?.[e.index])||this.question(e.index+1),n=document.getElementById("examView");if(!t||!n)
return(irohaBoundNext35());this.lessonOptions&&this.lessonOptions.qid===t.id||(this.lessonOptions=this.makeQOptions(t));const r=this.lessonOptions;this.setHead("청해 · PART 1",t.group==="photo-practice023"?"실전 감각 익히기 · 023":t.group==="photo-practice025"?"실전모의테스트 · 025":"실전문제"),n.innerHTML=`<div class="exam-section-title"><div><h2>${t.id}번 사진묘사</h2></div><span>${e.index+1} / ${t.group==="photo-practice025"?20:total}</span></div><section class="exam-question-card iroha-photo3-question-card"><div class="exam-q-meta"><span>사진 장면에 맞는 문장을 고르세요</span><span>A~D</span></div>${t.photoSrc?'<figure class="iroha-source-photo"><img src="'+s(t.photoSrc)+'" alt="'+t.id+'번 문제 사진" decoding="async"></figure>':`<div class="iroha-photo3-scene"><small>장면 설명</small><b>${s(t.scene)}</b></div>`}<button type="button" class="iroha-photo3-all-audio" onclick="app.exam.speakQuestion(${t.id})" aria-label="A부터 D까지 연속 듣기">▶ A~D 듣기</button><div class="exam-options">${d(t,"chooseLesson")}</div><div id="examLessonFeedback"></div></section>`,u(t,r,!1),r.answered||this._scheduleQuestionAudio(t.id);},$workflowBase124,{name:"",length:0});})(t["renderLesson"]);(($workflowBase125)=>{const irohaNext36=$workflowBase125;
const irohaBoundNext36=IROHA_COMMANDS.bind(irohaNext36,t);
return IROHA_COMMANDS.register(t,"renderReview","module-05:renderReview:36",function(){
const e=this.review,t=e&&e.rows&&e.rows[e.idx];if(e&&e.allUnits&&t&&this.activateReviewUnit(t.unit),!a()||!e||!t)
return(irohaBoundNext36());const n=this.question(t.id),r=document.getElementById("examView");if(!n||!r)
return(irohaBoundNext36());e.current||(e.current=this.makeQOptions(n)),this.setHead("청해 · PART 1","실전 복습"),r.innerHTML=`<div class="exam-section-title"><div><small>실전 복습</small><h2>${n.id}번 사진묘사</h2></div><span>${e.idx+1} / ${e.rows.length}</span></div><section class="exam-question-card iroha-photo3-question-card">${n.photoSrc?'<figure class="iroha-source-photo"><img src="'+s(n.photoSrc)+'" alt="'+n.id+'번 문제 사진" decoding="async"></figure>':`<div class="iroha-photo3-scene"><small>장면 설명</small><b>${s(n.scene)}</b></div>`}<button type="button" class="iroha-photo3-all-audio" onclick="app.exam.speakQuestion(${n.id})" aria-label="A부터 D까지 연속 듣기">▶ A~D 듣기</button><div class="exam-options">${d(n,"chooseReview")}</div><div id="examReviewFeedback"></div></section>`,u(n,e.current,!0),e.current.answered||this._scheduleQuestionAudio(n.id);},$workflowBase125,{name:"",length:0});})(t["renderReview"]);const y=IROHA_DATA.decode("d034");/* 새 단어·외운 단어 목록(newWordItems·learnedWordItems)은 iroha-20261104-all-unit-consistency 파일 한 곳에서 계산해요. */const v=t.renderVocabRowsOnly.bind(t);(IROHA_COMMANDS.register(t,"renderVocabRowsOnly","feature:109-iroha_storage.js:130",function(){
if(!a())
return(v());const e=document.getElementById("examVocabList");if(!e)
return;const t=String(this.vocabQuery||"").normalize("NFKC").toLowerCase().replace(/\s+/g,""),n=this.vocabFilter||"all",r={ new:0,learning:1,settling:2,mastered:3},i=this.wordItems().filter(e=>{const s=this.app.getMemoryState(e),a=[e.q,e.h,e.a].join(" ").normalize("NFKC").toLowerCase().replace(/\s+/g,"");return("all"===n||s.level===r[n])&&(!t||a.includes(t));});e.innerHTML=i.length?i.map(e=>{const t=this.app.getMemoryState(e);return`<article class="exam-vocab-row"><div class="exam-vocab-top"><div><button type="button" class="iroha-photo3-vocab-word lib-resource-speech" aria-label="일본어 듣기" onclick="app.media.speak(this.dataset.speech)" data-speech="${s(e.h||e.q)}"><span class="lib-japanese-text">${l(e.q,e.h)}</span><span class="lib-sound-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg></span></button><div class="exam-vocab-meaning"><button class="exam-vocab-mask" aria-expanded="false" onclick="app.exam.toggleMeaning(this)">${s(e.a)}</button></div></div><span class="exam-vocab-state ${s(t.cls)}">${s(t.label)}</span></div></article>`;}).join(""):"<div class=\"exam-empty\">조건에 맞는 단어가 없습니다.</div>";const o=document.querySelector("#examView .exam-section-title>span");o&&(o.textContent=`${i.length} / ${this.wordItems().length}개`);},undefined,{name:"",length:0}));})(),(() => {
'use strict';
const app = window.app, exam = app.exam, store = window.IROHA_STORAGE;
const key = 'jp_exam_listen_first_v1';
const activeUnit = () => exam.reviewInventory().find(unit => unit.key === (store.getItem('jp_exam_active_unit_v1') || 'people'));
const enabled = () => store.getItem(key) !== 'off';

function labelPlayback(button, answered) {
  if (!button) return;
  const label = answered ? '문제 다시 듣기' : '문제 듣기';
  button.dataset.listeningLabel = label;
  button.classList.add('iroha-listening-play');
  if (button.dataset.audioAction !== 'stop') button.setAttribute('aria-label', label);
  window.IROHA_SHARED_UI?.syncAudio(button);
}

function mountSettings(panel) {
  let row = panel.querySelector('#iroha-listening-learning');
  if (!row) {
    row = document.createElement('div');
    row.id = 'iroha-listening-learning';
    row.className = 'audio-policy-row';
    row.innerHTML = '<span><b>듣기 우선</b><small>교재 청해에서 보기를 직접 열 때까지 숨깁니다.</small></span><button class="audio-switch" type="button" role="switch" aria-label="듣기 우선"></button>';
    row.querySelector('button').addEventListener('click', () => {
      try {
        if (store.status().unsaved) return app.showToast('미저장 기록을 먼저 확인해 주세요.');
        store.setItem(key, enabled() ? 'off' : 'on');
        mountSettings(panel);
      } catch {
        app.showToast('듣기 우선 설정을 저장하지 못했어요.');
      }
    });
    panel.prepend(row);
  }
  const on = enabled(), button = row.querySelector('button');
  button.setAttribute('aria-checked', String(on));
  button.textContent = on ? '켜짐' : '꺼짐';
}

function legacyView() {
  if (!['lesson','review'].includes(exam.view)) return;
  const unit = activeUnit();
  const view = document.getElementById('examView');
  const complete = view.querySelector('.exam-complete');
  if (complete) {
    const player = window.IROHA_CAR_LISTENING;
    if (exam.view === 'review') player?.mountWrongButton(complete, exam.review?.listeningMisses || []);
    else if (unit?.section === 'listening') player?.mountWrongButton(complete, player.unitMisses(unit));
    return;
  }
  if (unit?.section !== 'listening') return;
  const card = view.querySelector('.exam-question-card'), options = card?.querySelector('.exam-options');
  if (!options) return;
  card.classList.add('iroha-listening-question');
  const reviewing = exam.view === 'review';
  const state = reviewing ? exam.review?.current : exam.lessonOptions;
  const position = reviewing ? exam.review?.idx : exam.data.progress.index;
  const questionId = reviewing ? exam.review?.rows?.[position]?.id : state?.qid;
  const gate = [unit.key, exam.view, position, questionId].join(':');
  if (exam._listenGateKey !== gate) {
    exam._listenGateKey = gate;
    exam._listenGateRevealed = false;
  }
  const player = card.querySelector('.iroha-listening-play,.exam-audio,.iroha-photo3-all-audio');
  if (player) {
    labelPlayback(player, !!state?.answered);
    if (!player.parentElement.classList.contains('iroha-unified-audio')) {
      const row = document.createElement('div');
      row.className = 'iroha-unified-audio';
      options.before(row);
      row.append(player);
    }
  }
  let reveal = card.querySelector('.iroha-show-listen-options');
  if (!reveal) {
    reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'iroha-show-listen-options';
    reveal.textContent = '보기 열기';
    options.before(reveal);
    reveal.addEventListener('click', () => {
      exam._listenGateRevealed = true;
      legacyView();
      options.querySelector('button')?.focus({preventScroll:true});
    });
  }
  const hidden = enabled() && !state?.answered && !exam._listenGateRevealed;
  options.hidden = hidden;
  options.inert = hidden;
  options.setAttribute('aria-hidden', String(hidden));
  const stem = card.querySelector('.exam-jp');
  if (stem) {
    // Once graded the full transcript lives with the feedback.
    const source = exam.question(questionId);
    const hideStem = hidden || !!state?.answered && (!source?.choices || source.kind==='response');
    stem.hidden = hideStem;
    stem.setAttribute('aria-hidden', String(hideStem));
  }
  card.classList.toggle('iroha-listen-gated', hidden);
  reveal.hidden = !hidden;
}

for (const method of ['renderLesson','renderReview','chooseLesson']) {
  IROHA_COMMANDS.extend(exam, method, 'listening-controls:'+method, previous=>function () {
    const result = previous.apply(this,arguments);
    legacyView();
    return result;
  });
}
for (const method of ['startLesson','startReview','startAllReview']) {
  IROHA_COMMANDS.extend(exam, method, 'listening-controls:reset:'+method, previous=>function () {
    exam._listenGateKey = null;
    return previous.apply(this,arguments);
  });
}
for (const method of ['loadListening','answerListening']) {
  IROHA_COMMANDS.extend(app.listening, method, 'listening-controls:'+method, previous=>function () {
    const result = previous.apply(this,arguments);
    labelPlayback(document.querySelector('#screen-listening .listen-play'), !!this.state?.answered&&!this.state.mock);
    return result;
  });
}
window.IROHA_LISTEN_FIRST = Object.freeze({enabled, mountSettings, labelPlayback});
})(),
(()=>{const e=window.app,t=Object.getPrototypeOf(e),n="jp_weekly_recall_stats_v1",s=(e=new Date)=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,r=e=>{const t=new Date;return t.setHours(12,0,0,0),t.setDate(t.getDate()-e),s(t);},a=()=>{try{
return JSON.parse(IROHA_STORAGE.getItem(n)||"{}");
}
catch{
return{};
}};IROHA_GRADE_HOOKS.add("same-session-recall-stats",{around(next,args){
let e=args[0];const t=this.state,c=Number(t?.idx)||0,l=t?.queue?.[c],d=t?.sessionKind,u=["dailyword","extra50"].includes(d)&&"word"===l?.type,h=!!l?._sameSessionPractice,m=t.recallDirection||"recognize",p=this.srs,g=Object.hasOwn(p,"updateItem"),y=p.updateItem,f=Object.hasOwn(this,"removeWrongNoteItem"),b=this.removeWrongNoteItem;let w;u&&h&&((p["updateItem"]=()=>!1),(this["removeWrongNoteItem"]=()=>!1));try{
w=(next(args));
}
finally{
u&&h&&(g?p.updateItem=y:delete p.updateItem,f?(this["removeWrongNoteItem"]=b):delete this.removeWrongNoteItem);
}if(!u||h||t!==this.state||t.idx!==c+1||![1,2,4].includes(Number(e))||IROHA_STORAGE.status().unsaved)
return w;const v=a(),_=s(),S=v[_]||{total:0,immediate:0,partial:0,miss:0};S.directions=S.directions||{},S.directions[m]=S.directions[m]||{total:0,immediate:0,partial:0,miss:0};const x=4===Number(e)?"immediate":2===Number(e)?"partial":"miss";for(const e of[S,S.directions[m]])
e.total=(Number(e.total)||0)+1,e[x]=(Number(e[x])||0)+1;v[_]=S;for(const e of Object.keys(v))
e<r(34)&&delete v[e];try{
IROHA_STORAGE.setItem(n,JSON.stringify(v));
}
catch{
this.showToast("방향별 회상 기록을 다시 저장해 주세요.",2500);
}return w;}}),window.IROHA_RECALL_STATS={render(){}};})(),(()=>{if(window.__irohaExamSpeedControlV1Installed)
return;window.__irohaExamSpeedControlV1Installed=!0;const rates=Object.freeze([.8,1,1.1,1.2,1.3]);
const key='jp_exam_tts_rate_v1';
const legacyRates=new Map([[.6,.8],[.7,.8],[.75,.8],[.9,1],[1.05,1.1],[1.5,1.3]]);
function validRate(value){
 const rate=Number(value);
 return rates.includes(rate)?rate:legacyRates.get(rate);
}
function read(){
 try{
  const storage=window.IROHA_STORAGE;
  return validRate(storage.getItem(key))??validRate(storage.getItem('jp_listen_rate'))??rates[0];
 }catch{return rates[0];}
}
function isListening(){
 return !!document.querySelector('#screen-listening.active, #screen-exam.active .iroha-listening-question, #screen-evening.active :is(.iroha-shared-native-listening,.iroha-listening-question), #screen-exam.active .iroha-car-player');
}
window.IROHA_LISTEN_SPEED=Object.freeze({rates,key,read,isListening});
try{
if(void 0!==MediaEngine&&!MediaEngine.prototype.__irohaExamRateWrapped){
const e=MediaEngine.prototype.speak;
(IROHA_COMMANDS.register(MediaEngine.prototype,"speak","feature:112-iroha_storage.js:136",function(t,n){
const r=document.getElementById("screen-exam");if(r&&r.classList.contains("active")&&isListening()){
const e=String(t||"");
/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(e)||(n=read());
}return(e.call(this,t,n));},undefined,{name:"",length:2})),MediaEngine.prototype.__irohaExamRateWrapped=!0;
}
}
catch(e){}})(),
(()=>{const e=void 0!==AppController?AppController.prototype:null;if(!e||e.__irohaTodayDirectNavV3)
return;e.__irohaTodayDirectNavV3=!0;const t=e.switchTab;(IROHA_COMMANDS.register(e,"switchTab","feature:113-callexpression.js:138",function(e){
if("zen"!==e)
return(t.apply(this,arguments));try{
this.closeNavDrawer&&this.closeNavDrawer(!1);
}
catch(e){}try{
this.stopAllAudio&&this.stopAllAudio();
}
catch(e){}this.screenStack=[],this.navDepth=0;try{
history.replaceState({app:!0,depth:0},"");
}
catch(e){}try{
this.goHomeDirect();
}
catch(e){
this.switchScreen&&this.switchScreen("zen"),this.renderZenHome&&this.renderZenHome(),this.updateDashboard&&this.updateDashboard();
}try{
this._syncNavDrawerActive&&this._syncNavDrawerActive("zen");
}
catch(e){}},undefined,{name:"",length:1}));})(),(()=>{const e=window.app;if(!e||window.__irohaQaFixV4Installed)
return;window.__irohaQaFixV4Installed=!0;const t=Object.getPrototypeOf(e);if("function"==typeof t.evaluate){
IROHA_GRADE_HOOKS.add("same-session-recall-timing",{around(next,args){
let t=args[0];const n=this.state?.queue?.[this.state?.idx];if(!n?._sameSessionPractice)
return(next(args));const s=this._recallResponseMs;this._recallResponseMs=0;try{
return(next(args));
}
finally{
this._recallResponseMs=s;
}}});
}if(e.exam&&((e.exam["dueLearnedWordItems"]=function(){const e=Date.now();return this.learnedWordItems().filter(t=>{const n=this.app.srs.data[this.wordKey(t)];return n&&Number(n.nextReviewDate||0)<=e;});})),(t["_rbIsReviewWord"]=function(e){return!!String(e&&(e.q||e.k)||"").trim();}),"function"==typeof t.showCompleteScreen){
IROHA_COMMANDS.extend(t,"showCompleteScreen","module-05:showCompleteScreen:40",previous=>function(){
const t=this.state?.sessionKind,n=(previous.apply(this,arguments));if("dailynew"===t){
const e=document.getElementById("completeTitle"),t=document.getElementById("completeSub");
e&&(e.textContent="새로 추가된 단어 첫 학습 완료"),t&&(t.textContent="오늘 들어온 신규 단어를 모두 한 번 확인했어요. 기억 상태는 복습에서 계속 갱신됩니다.");
}
else if("examnew"===t){
const e=document.getElementById("completeTitle"),t=document.getElementById("completeSub");
e&&(e.textContent="실전교재 신규 단어 첫 학습 완료"),t&&(t.textContent="이 단원의 신규 단어를 모두 한 번 확인했어요. 틀린 단어는 SRS와 오답 복습에서 다시 나옵니다.");
}return this._syncProductCompletion?.(t),n;},{name:"",length:0});
}if("function"==typeof t.startExamNewWords){
const e=t.startExamNewWords;
(IROHA_COMMANDS.register(t,"startExamNewWords","feature:114-iroha_evaluation.js:142",function(){
try{
if(this.exam&&0===this.exam.newWordItems().length)
return this.showToast("이 단원의 신규 단어 첫 학습을 모두 마쳤어요",1400),!1;
}
catch(e){}return(e.apply(this,arguments));},undefined,{name:"",length:0}));
}})(),(()=>{const e=window.app;e&&!window.__irohaCommercialV5&&(window.__irohaCommercialV5=!0,(Object.getPrototypeOf(e)["makeConjDistractors"]=function(e){if(!e)
return[];const t=String(e.a||"").replace(/\s+/g,""),n=[],s=new Set([t]),r=e=>{const t=String(e||"").trim(),r=t.replace(/\s+/g,"");t&&r&&!s.has(r)&&!/undefined|NaN/.test(t)&&(s.add(r),n.push(t));};try{
if(e.isAdj)
for(const t of ConjugationDB.adjForms||[])
r(conjugateAdj(e.baseH,e.adjType,t.id));
else
for(const t of ConjugationDB.forms||[])
r(conjugate(e.baseH,e.group,t.id));
}
catch(e){}return this.shuffle?this.shuffle(n).slice(0,3):n.slice(0,3);}));})(),(()=>{const e=window.app;if(!e||window.__irohaCommercialSettingsV6)
return;window.__irohaCommercialSettingsV6=!0;const t="jp_settings_panel_v1",n=["scope","audio","data"],s=["학습 범위","일본어 음성","데이터"],r=()=>{const e=document.getElementById("settingsArea");if(!e)
return;const r=[...e.children].filter(e=>e.classList&&e.classList.contains("set-group"));if(r.length<3)
return;let i=e.querySelector(".iroha-settings-tabs");i||(i=document.createElement("div"),i.className="iroha-settings-tabs",i.setAttribute("role","tablist"),i.setAttribute("aria-label","설정 항목"),n.forEach((e,t)=>{const n=document.createElement("button");n.type="button",n.className="iroha-settings-tab",n.dataset.settingsPanel=e,n.setAttribute("role","tab"),n.textContent=s[t],n.onclick=()=>a(e),i.appendChild(n);}),e.insertBefore(i,r[0])),r.filter(e=>!e.dataset.settingsPanel).slice(0,3).forEach((e,t)=>{if(!e.id){e.dataset.settingsPanel=n[t];e.setAttribute("role","tabpanel");}});let o="scope";try{
const e=window.IROHA_STORAGE.getItem(t);
(n.includes(e)||e==="reading")&&(o=e);
}
catch(e){}window.app.selectSettingsPanel(o,!1);},a=(s,r=!0)=>{n.includes(s)||(s="scope");const a=document.getElementById("settingsArea");if(a){
if(a.querySelectorAll(":scope > .set-group[data-settings-panel]").forEach(e=>{e.hidden=e.dataset.settingsPanel!==s;}),a.querySelectorAll(".iroha-settings-tab").forEach(e=>{const t=e.dataset.settingsPanel===s;e.setAttribute("aria-selected",t?"true":"false"),e.tabIndex=t?0:-1;}),r)
try{
window.IROHA_STORAGE.setItem(t,s);
}
catch(e){}
}};(e["selectSettingsPanel"]=a);const i=Object.getPrototypeOf(e);if("function"==typeof i.openSettings){
const e=i.openSettings;
(IROHA_COMMANDS.register(i,"openSettings","feature:116-iroha_storage.js:144",function(){
const t=(e.apply(this,arguments));return requestAnimationFrame(r),t;},undefined,{name:"",length:0}));
}if("function"==typeof i.switchTab){
const e=i.switchTab;
(IROHA_COMMANDS.register(i,"switchTab","feature:116-iroha_storage.js:146",function(t){
const n=(e.apply(this,arguments));return"settings"===t&&requestAnimationFrame(r),n;},undefined,{name:"",length:1}));
}r();})(),(()=>{const e=window.app;if(!e||window.__irohaFinalDailyReviewFixV10)
return;window.__irohaFinalDailyReviewFixV10=!0;const t=Object.getPrototypeOf(e),n=e=>[...new Set((Array.isArray(e)?e:[]).map(String).filter(Boolean))],s=e=>{try{
return e._rbItemMapForKind("dailyword");
}
catch(e){
return new Map;
}};if(t._rbEnsurePlan,"function"==typeof t._rbStartRoutine){
IROHA_COMMANDS.extend(t,"_rbStartRoutine","module-05:_rbStartRoutine:41",previous=>function(t,s,r){
if("dailyword"!==t)
return(previous.apply(this,arguments));const a=this._rbEnsurePlan();return(Reflect.apply(previous,this,[t,n(a.reviewKeys),n(a.reviewAnswered)]));},{name:"",length:3});
}const r=()=>{try{
const t=document.getElementById("screen-study");
if("dailyword"!==e.state?.sessionKind||!t?.classList.contains("active")||!Array.isArray(e.state.queue))
return;
const r=e._rbEnsurePlan(),a=s(e),i=new Set(n(r.reviewAnswered)),o=e.state.queue,c=new Set(o.map(t=>((e,t)=>{try{
return String(e.getItemKey(t,"srs")||"");
}
catch(e){
return"";
}})(e,t)).filter(Boolean));
/* Fixed day/session: never append newly due items to a running queue. */
e.state.progressPct=Math.max(0,Number(e.state.idx)||0) / Math.max(1,o.length)*100;
const l=document.getElementById("studyProgress");
l&&(l.textContent=`단어 복습 · ${Math.min(o.length,Math.max(0,Number(e.state.idx)||0)+1)} / ${o.length}`);
try{
e._rbSaveActiveSession?.();
}
catch(e){}
}
catch(e){}},a=()=>{try{
document.getElementById("iroha-recall-grade-guide")?.remove();
}
catch(e){}};IROHA_QUESTION_HOOKS.add("recall-grade-guide",{after(){a(),r();}});const o=t.revealAnswer;"function"==typeof o&&(IROHA_COMMANDS.extend(t,"revealAnswer","module-05:revealAnswer:43",previous=>function(){
const result=previous.apply(this,arguments);
a();
return result;},{name:"",length:0})),requestAnimationFrame(()=>{a(),r();}),window.addEventListener("focus",()=>{a(),r(),(()=>{try{
const t=e._rbEnsurePlan(),r=s(e),a=n(t.reviewKeys).filter(e=>r.has(e)),i=new Set(n(t.reviewAnswered)),o=a.filter(e=>!i.has(e)),c=document.getElementById("rbWordReviewCount"),l=document.getElementById("rbWordReviewSub"),d=document.getElementById("rbWordReviewState"),u=document.getElementById("rbWordReviewBtn");
c&&(c.textContent=o.length?String(o.length):"완료",c.setAttribute("aria-label",o.length?`오늘 단어 복습 남음 ${o.length}개` :"오늘 단어 복습 완료")),l&&(l.textContent=o.length?`오늘 세트 ${a.length-o.length} / ${a.length} · ${o.length}개 남음` :"오늘 세트 완료"),d&&(d.textContent=o.length?"○":"✓"),u&&u.classList.toggle("done",!o.length);
}
catch(e){}})();},{passive:!0});})(),(()=>{const e=window.app,t=window.IROHA_STORAGE;if(!e||!t)
return;Object.getPrototypeOf(e);const n=e=>document.getElementById(e),s=(e,t)=>{e&&e.textContent!==t&&(e.textContent=t);},a=document.querySelector("#settingsArea .set-group:last-child .set-sub");s(a,"");const i=document.createElement("aside");i.id="iroha-storage-alert",i.hidden=!0,i.setAttribute("role","alert"),i.innerHTML="<p id=\"iroha-storage-message\"></p><button type=\"button\">다시 저장</button>",document.body.appendChild(i);const o=()=>{const e=t.status();i.hidden=!e.unsaved,s(n("iroha-storage-message"),e.pending?`아직 저장되지 않은 기록이 있어요. 이 탭에 임시 보관 중이니 화면을 닫거나 새로고침하지 말고 다시 저장해 주세요. (${e.pending}개 항목)` :"학습 저장소를 읽지 못했어요. 저장 상태를 확인할 때까지 화면을 닫거나 새로고침하지 마세요.");};i.querySelector("button").onclick=()=>{const n=t.retry();o(),n?e.showToast?.("학습 기록 저장을 확인했어요"):e.showToast?.("아직 저장하지 못했어요. 이 탭을 유지해 주세요.");},window.addEventListener("iroha-storage-status",o),o();const c=n("settingsArea");c?.addEventListener("keydown",t=>{const n=t.target.closest(".iroha-settings-tab");if(!n||!["ArrowLeft","ArrowRight","Home","End"].includes(t.key))
return;const s=[...c.querySelectorAll(".iroha-settings-tab")],r=s.indexOf(n),a="Home"===t.key?0:"End"===t.key?s.length-1:(r+("ArrowRight"===t.key?1:-1)+s.length)%s.length;t.preventDefault(),e.selectSettingsPanel(s[a].dataset.settingsPanel),s[a].focus();}),c&&(c.querySelectorAll(".iroha-settings-tab").forEach(e=>{const t=e.dataset.settingsPanel;e.id=`iroha-settings-tab-${t}`,e.setAttribute("aria-controls",`iroha-settings-panel-${t}`);}),c.querySelectorAll(":scope > .set-group[data-settings-panel]").forEach(e=>{const t=e.dataset.settingsPanel;e.id=`iroha-settings-panel-${t}`,e.setAttribute("aria-labelledby",`iroha-settings-tab-${t}`);}));})(),
(()=>{const e=window.app;if(!e)
return;const n=()=>{const e=document.getElementById("screen-zen"),t=e?.querySelector(".rb-home");if(!e||!t||!e.classList.contains("active"))
return;e.classList.remove("iroha-home-fits");const n=window.visualViewport,s=n?n.offsetTop+n.height:window.innerHeight,r=e.getBoundingClientRect(),a=Math.min(r.bottom,s),i=[...t.children].filter(e=>!e.hidden&&"none"!==getComputedStyle(e).display),o=i.length?Math.max(...i.map(e=>e.getBoundingClientRect().bottom)):r.top;e.classList.toggle("iroha-home-fits",o<=a-4&&e.scrollHeight<=e.clientHeight+2);},s=()=>requestAnimationFrame(n);window.addEventListener("resize",s,{passive:!0}),window.visualViewport?.addEventListener("resize",s,{passive:!0}),window.ResizeObserver&&new ResizeObserver(s).observe(document.querySelector("#screen-zen .rb-home")),s();})(),(()=>{
'use strict';
const app=window.app,exam=app.exam,store=IROHA_STORAGE,archiveKey='jp_word_alias_archive_v1';
const pairs=[["st-exam-office-vocab-025","st-c07-w019"],["st-exam-office-vocab-012","st-c08-w025"],["st-exam-office-vocab-022","st-c11-w019"],["st-exam-office-vocab-010","st-c14-w031"],["st-exam-station-vocab-030","st-c14-w033"],["st-exam-station-vocab-029","st-c14-w040"],["st-c14-w010","st-c02-w015"],["st-exam-reading-practice1-vocab-014","st-c03-w016"],["st-exam-photo-practice025-vocab-061","st-c14-w019"],["st-exam-photo-practice023-vocab-029","st-exam-landscape-vocab-009"],["st-exam-listening-question029-vocab-012","st-c03-w020"],["st-exam-station-vocab-025","st-c09-w007"],["st-exam-traffic-vocab-007","st-c09-w007"],["st-exam-listening-question030-vocab-032","st-c09-w019"],["st-exam-reading-practice2-vocab-035","st-c15-w003"],["st-exam-listening-question029-vocab-010","st-c24-w027"],["st-exam-photo-practice025-vocab-087","st-c25-w023"],["st-exam-listening-question031-vocab-017","st-c26-w015"],["st-exam-outdoor-vocab-014","st-grammar-prerequisite-wet"],["st-exam-listening-question028-vocab-010","st-exam-animals-vocab-006"],["st-exam-photo-practice025-vocab-145","st-exam-house-vocab-031"],["st-exam-station-vocab-004","st-exam-office-vocab-027"],["st-exam-station-vocab-013","st-exam-ads-vocab-001"],["st-exam-traffic-vocab-001","st-exam-station-vocab-011"],["st-exam-photo-practice025-vocab-007","st-exam-listening-question028-vocab-009"],["st-exam-photo-practice023-vocab-023","st-c07-w006"],["st-exam-photo-practice025-vocab-055","st-c24-w003"],["st-exam-house-vocab-006","st-c12-w001"],["st-exam-photo-practice025-vocab-027","st-c04-w011"],["st-exam-listening-question030-vocab-031","st-c05-w013"],["st-c27-w004","st-c08-w027"],["st-exam-people-vocab-017","st-c11-w012"],["st-c25-w010","st-c14-w001"],["st-exam-20261106-soon","st-c14-w041"],["st-c27-w028","st-c16-w018"],["st-exam-listening-question030-vocab-045","st-c16-w020"],["st-exam-photo3-vocab-009","st-exam-animals-vocab-020"],["st-exam-photo-practice023-vocab-040","st-exam-shop-vocab-005"],["st-exam-photo2-vocab-044","st-exam-photo-practice023-vocab-006"],["st-exam-photo-practice025-vocab-066","st-exam-photo-practice023-vocab-039"],["st-exam-office-vocab-033","st-c24-w005"],["st-exam-20261116-verb-vocab-009","st-c11-w006"],["st-exam-photo-practice025-vocab-085","st-exam-20261123-vocab-007"],["st-exam-20261116-verb-vocab-004","st-exam-landscape-vocab-012"],["st-exam-20261116-verb-vocab-020","st-c13-w021"],["st-exam-20261123-vocab-017","st-exam-reading-na-adj-vocab-020"],["st-exam-listening-question028-vocab-002","st-c11-w005"],["st-exam-listening-question028-vocab-004","st-exam-shop-vocab-004"],["st-exam-listening-question028-vocab-006","st-exam-ads-vocab-011"],["st-exam-listening-question028-vocab-013","st-c01-w001"],["st-exam-listening-question028-vocab-021","st-c08-w031"],["st-exam-listening-question028-vocab-031","st-c02-w007"],["st-exam-listening-question028-vocab-035","st-exam-shop-vocab-006"],["st-exam-listening-question029-vocab-011","st-c04-w024"],["st-exam-reading-na-connect230-vocab-001","st-c04-w001"],["st-exam-reading-na-past229-vocab-002","st-c04-w008"],["st-exam-reading-na-past229-vocab-003","st-c04-w003"],["st-exam-reading-na-past229-vocab-014","st-c04-w014"],["st-exam-reading-na-past229-vocab-015","st-c04-w025"],["st-exam-reading-na-past229-vocab-016","st-c03-w027"],["st-exam-20261123-vocab-001","st-exam-20261118-vocab-010"],["st-exam-20261120-vocab-014","st-c05-w001"],["st-exam-20261123-vocab-009","st-exam-ads-vocab-017"]],aliases=new Map(pairs.map(([from,to])=>['sid:'+from+':meaning','sid:'+to+':meaning']));
const progressTargets=new Set(["sid:st-c03-w020:meaning","sid:st-c09-w007:meaning","sid:st-c09-w019:meaning","sid:st-c15-w003:meaning","sid:st-c24-w027:meaning","sid:st-c25-w023:meaning","sid:st-c26-w015:meaning","sid:st-grammar-prerequisite-wet:meaning","sid:st-exam-animals-vocab-006:meaning","sid:st-exam-house-vocab-031:meaning","sid:st-exam-office-vocab-027:meaning","sid:st-exam-ads-vocab-001:meaning","sid:st-exam-station-vocab-011:meaning","sid:st-exam-listening-question028-vocab-009:meaning","sid:st-c07-w006:meaning","sid:st-c24-w003:meaning","sid:st-c12-w001:meaning","sid:st-c04-w011:meaning","sid:st-c05-w013:meaning","sid:st-c08-w027:meaning","sid:st-c11-w012:meaning","sid:st-c14-w001:meaning","sid:st-c14-w041:meaning","sid:st-c16-w018:meaning","sid:st-c16-w020:meaning","sid:st-exam-animals-vocab-020:meaning","sid:st-exam-shop-vocab-005:meaning","sid:st-exam-photo-practice023-vocab-006:meaning","sid:st-exam-photo-practice023-vocab-039:meaning","sid:st-c24-w005:meaning","sid:st-c05-w001:meaning","sid:st-exam-ads-vocab-017:meaning"]);
const originalKey=app.getItemKey,wordItems=exam.wordItems.bind(exam),allWords=exam.allWordItems.bind(exam);
const canonicalCache=new Map,key=q=>originalKey.call(app,q,'srs');
function canonical(value){
const raw=String(value);
if(canonicalCache.has(raw))return canonicalCache.get(raw);
function follow(k){const visited=new Set;while(aliases.has(k)&&!visited.has(k)){visited.add(k);k=aliases.get(k);}return k;}
const result=follow(raw).replace(/(^|:)(st-[^:]+)(?=:|$)/g,(match,prefix,id)=>{
const target=follow('sid:'+id+':meaning');
return target==='sid:'+id+':meaning'?match:prefix+target.slice(4,-8);
});
canonicalCache.set(raw,result);
return result;
}
function mergeSRS(records,target){return IROHA_LEXEMES.merge(records,progressTargets.has(canonical(target))?'srs-progress':'srs');}
const referenceNames=["jp_rebuild_daily_plan_v1","jp_rebuild_word_inventory_v1","jp_new_word_sources_v1","jp_daily_new_actual_v1","jp_rebuild_pending_new_v1","jp_new_word_learning_log_v1","jp_rebuild_sessions_v1","jp_recent_served_v2","jp_wrongnote","jp_evening_errors_v1","jp_exam_new_catalog_v3","jp_weak_focus_v1","jp_weak_escape_v1","jp_kanji_bridge_v1","jp_kanji_vocab_relearn_v1"];
function remapReferences(value,field=''){
if(typeof value==='string'){
if(field==='contentId'){
const target=canonical('sid:st-'+value+':meaning');
return target==='sid:st-'+value+':meaning'?value:target.slice(7,-8);
}
return canonical(value);
}
if(Array.isArray(value)){
const next=value.map(row=>remapReferences(row));
return value.every(row=>typeof row==='string')&&next.some((row,index)=>row!==value[index])?[...new Set(next)]:next;
}
if(!value||typeof value!=='object')return value;
const result={};
for(const[name,row]of Object.entries(value)){
const target=canonical(name),next=remapReferences(row,name);
result[target]=Object.hasOwn(result,target)?IROHA_LEXEMES.merge([result[target],next]):next;
}
return result;
}
function normalizeReferences(name,value,data=app.srs.data,original=value){
const next=remapReferences(value);
const studied=key=>{const row=data[canonical(key)];return!!row&&(Number(row.reps)>0||Number(row.lapses)>0||Number(row.lastQuality)>0||Number(row.lastReviewAt)>0||Number(row.lastPracticeAt)>0||Number(row.firstLearnedAt)>0||!!row.lastStudied);};
if(name==='jp_rebuild_pending_new_v1')return[...new Set(next)].filter(key=>!studied(key));
if(name==='jp_rebuild_word_inventory_v1'&&Array.isArray(next.pendingKeys))next.pendingKeys=next.pendingKeys.filter(key=>!studied(key));
if(name==='jp_rebuild_daily_plan_v1'&&Array.isArray(next.newKeys)){
const converted=new Set((original.newKeys||[]).filter(key=>canonical(key)!==key&&studied(key)).map(canonical));
next.newKeys=next.newKeys.filter(key=>!converted.has(key));
next.newAnswered=(next.newAnswered||[]).filter(key=>next.newKeys.includes(key));
next.newDone=next.newKeys.every(key=>next.newAnswered.includes(key));
}
if(name==='jp_rebuild_sessions_v1')for(const session of Object.values(next)){
if(!Array.isArray(session?.queue))continue;
const seen=new Set,queue=[];let index=0;
for(let i=0;i<session.queue.length;i++){
const row=session.queue[i],key=row?.key;
if(key&&seen.has(key))continue;
if(key)seen.add(key);
if(i<Number(session.idx||0))index++;
queue.push(row);
}
session.queue=queue;session.idx=index;
}
return next;
}
const rows=[...IROHA_IDENTITY.allCoreItems().filter(q=>q.type==='word'),...allWords()],byKey=new Map(rows.map(q=>[key(q),q]));
const norm=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const groups=new Map;
for(const row of rows){
const meaning=norm(row.q)==='二人乗り'&&norm(row.h)==='ふたりのり'?'2인승':norm(row.q)==='押す'&&norm(row.h)==='おす'?'누르다':norm(row.a||row.m),signature=IROHA_LEXEMES.signature(row)||norm(row.q)+'|'+norm(row.h)+'|'+meaning;
if(!groups.has(signature))
groups.set(signature,[]);
groups.get(signature).push(row);
}
for(const group of groups.values()){
const first=group.find(q=>/^c\d/.test(q.contentId||''))||group[0],target=canonical(key(first));
for(const row of group)
if(key(row)!==target)
aliases.set(key(row),target);
}
for(const row of rows){
const vocab=row._examVocab;
if(vocab){
const oldId=vocab.studyId||(row._examUnit&&Number.isInteger(row._examIndex)?'st-exam-'+row._examUnit+'-vocab-'+String(row._examIndex+1).padStart(3,'0'):'');
if(oldId&&'sid:'+oldId+':meaning'!==canonical(key(row)))aliases.set('sid:'+oldId+':meaning',canonical(key(row)));
}
if(!row.contentId)continue;
const old='sid:st-'+row.contentId+':meaning',target=canonical(key(row));
if(old!==target&&!aliases.has(old))aliases.set(old,target);
}
// 2026-11-25: enforce vetted exact word+reading alias mapping; never merge homonyms.
aliases.set('sid:st-exam-20261116-verb-vocab-009:meaning','sid:st-c11-w006:meaning');
aliases.set('sid:st-exam-photo-practice025-vocab-085:meaning','sid:st-exam-20261123-vocab-007:meaning');
aliases.set('sid:st-exam-20261116-verb-vocab-004:meaning','sid:st-exam-landscape-vocab-012:meaning');
aliases.set('sid:st-exam-20261116-verb-vocab-020:meaning','sid:st-c13-w021:meaning');
aliases.set('sid:st-exam-20261123-vocab-017:meaning','sid:st-exam-reading-na-adj-vocab-020:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-002:meaning','sid:st-c11-w005:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-004:meaning','sid:st-exam-shop-vocab-004:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-006:meaning','sid:st-exam-ads-vocab-011:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-013:meaning','sid:st-c01-w001:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-021:meaning','sid:st-c08-w031:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-031:meaning','sid:st-c02-w007:meaning');
aliases.set('sid:st-exam-listening-question028-vocab-035:meaning','sid:st-exam-shop-vocab-006:meaning');
aliases.set('sid:st-exam-listening-question029-vocab-011:meaning','sid:st-c04-w024:meaning');
aliases.set('sid:st-exam-reading-na-connect230-vocab-001:meaning','sid:st-c04-w001:meaning');
aliases.set('sid:st-exam-reading-na-past229-vocab-002:meaning','sid:st-c04-w008:meaning');
aliases.set('sid:st-exam-reading-na-past229-vocab-003:meaning','sid:st-c04-w003:meaning');
aliases.set('sid:st-exam-reading-na-past229-vocab-014:meaning','sid:st-c04-w014:meaning');
aliases.set('sid:st-exam-reading-na-past229-vocab-015:meaning','sid:st-c04-w025:meaning');
aliases.set('sid:st-exam-reading-na-past229-vocab-016:meaning','sid:st-c03-w027:meaning');
aliases.set('sid:st-exam-20261123-vocab-001:meaning','sid:st-exam-20261118-vocab-010:meaning');
// v1.0.2: vetted lexical aliases; do not merge same-sounding distinct verbs.
aliases.set('sid:st-exam-20261120-vocab-014:meaning','sid:st-c05-w001:meaning');
aliases.set('sid:st-exam-20261123-vocab-009:meaning','sid:st-exam-ads-vocab-017:meaning');
canonicalCache.clear();
let archive=JSON.parse(store.getItem(archiveKey)||'{"version":1,"records":{}}'),changed=false;
const referenceBefore=new Map(referenceNames.map(name=>[name,store.getItem(name)]));
for(const[from,target]of aliases){
const to=canonical(target),source=app.srs.data[from];
if(!source||from===to)continue;
if(!Object.hasOwn(archive.records,from))archive.records[from]=structuredClone(source);
if(!Object.hasOwn(archive.records,to)&&app.srs.data[to])archive.records[to]=structuredClone(app.srs.data[to]);
app.srs.data[to]=mergeSRS([app.srs.data[to],source],to);
delete app.srs.data[from];
changed=true;
}
if(changed){
store.setItem(app.srs.storageKey,JSON.stringify(app.srs.data));
store.setItem(archiveKey,JSON.stringify(archive));
}
const mapKeys=values=>[...new Set((values||[]).map(canonical))];
function update(name,transform){const raw=store.getItem(name);if(!raw)
return;const value=transform(JSON.parse(raw)),next=JSON.stringify(value);if(next!==raw)
store.setItem(name,next);}
(app["_v17CanonicalKey"]=canonical);
(IROHA_COMMANDS.register(app,"getItemKey","feature:120-iroha_word_aliases.js:153",function(){
return canonical((originalKey.apply(this,arguments)));},undefined,{name:"",length:0}));
const item=row=>{const target=byKey.get(canonical(key(row)));return target&&target.studyId!==row.studyId?{...row,studyId:target.studyId,contentId:target.contentId}:row;};
const core=app._rbCoreWordItems;
(IROHA_COMMANDS.register(app,"_rbCoreWordItems","feature:120-iroha_word_aliases.js:155",function(){
return(core.apply(this,arguments)).map(item);},undefined,{name:"",length:0}));
(IROHA_COMMANDS.implement(exam,"wordItems","feature:120-iroha_word_aliases.js:157",()=>wordItems().map(item),undefined,{name:"",length:0}));
let canonicalWords;
(IROHA_COMMANDS.implement(exam,"allWordItems","feature:120-iroha_word_aliases.js:159",()=>{if(!canonicalWords)canonicalWords=allWords().map(item);return canonicalWords.map(row=>({...row}));},undefined,{name:"",length:0}));
(app["hasWordStudyRecord"]=function(value){const target=canonical(typeof value==='string'?value:this.getItemKey(value,'srs')),r=this.srs.data[target];return!!r&&(Number(r.reps)>0||Number(r.lapses)>0||Number(r.lastQuality)>0||Number(r.lastReviewAt)>0||Number(r.lastPracticeAt)>0||Number(r.firstLearnedAt)>0||!!r.lastStudied);});
/* 새 단어·외운 단어 목록(newWordItems·learnedWordItems)은 iroha-20261104-all-unit-consistency 파일 한 곳에서 계산해요. */
for(const name of['jp_rebuild_daily_plan_v1','jp_rebuild_word_inventory_v1','jp_new_word_sources_v1','jp_daily_new_actual_v1'])
update(name,value=>{for(const field of['keys','pendingKeys','reviewKeys','reviewAnswered','reviewSessionKeys','newKeys','newAnswered','extraKeys','extraAnswered','extraSeenKeys'])
if(Array.isArray(value[field]))
value[field]=mapKeys(value[field]);return value;});
update('jp_rebuild_pending_new_v1',mapKeys);
update('jp_new_word_learning_log_v1',value=>{for(const day of Object.keys(value))
value[day]=mapKeys(value[day]);return value;});
update('jp_rebuild_sessions_v1',value=>{for(const session of Object.values(value))
if(session?.queue)
session.queue=session.queue.map(q=>({...q,key:canonical(q.key)}));return value;});
archive.related=archive.related||{};
function copyRelated(name,field){update(name,value=>{const records=field?value[field]:value;if(!records||typeof records!=='object'||Array.isArray(records))
return value;let changed=false;for(const[from,row]of Object.entries(records)){
const to=canonical(from);
if(to===from)
continue;
archive.related[name]=archive.related[name]||{};
if(!archive.related[name][from])
archive.related[name][from]=structuredClone(row);
if(Object.hasOwn(records,to)&&!Object.hasOwn(archive.related[name],to))archive.related[name][to]=structuredClone(records[to]);
records[to]=IROHA_LEXEMES.merge([records[to],row],name==='jp_skill_v1'?'skills':'related');
delete records[from];
changed=true;
}if(name==='jp_skill_v1')
app.skillData=value;return value;});}
copyRelated('jp_skill_v1');
copyRelated('jp_kanji_reading_v1','records');
copyRelated('jp_kanji_wrong_reasons_v1','records');
copyRelated('jp_mastered_word_check_v1','history');
copyRelated('jp_weak_streak_v1');
for(const name of referenceNames){
const before=referenceBefore.get(name);if(!before)continue;
const raw=store.getItem(name),value=normalizeReferences(name,JSON.parse(raw),app.srs.data,JSON.parse(before)),next=JSON.stringify(value);
if(next!==before){
archive.references=archive.references||{};
if(!Object.hasOwn(archive.references,name))archive.references[name]=JSON.parse(before);
}
if(next!==raw)store.setItem(name,next);
}
if(Object.keys(archive.records).length||archive.references){
const raw=JSON.stringify(archive);
if(store.getItem(archiveKey)!==raw)
store.setItem(archiveKey,raw);
}
app._rbWordCache=null;
IROHA_BACKUP_JSON_KEYS.add('jp_exam_new_catalog_v3');
IROHA_BACKUP_JSON_KEYS.add(archiveKey);
window.IROHA_WORD_ALIASES=Object.freeze({pairs,canonical,mergeSRS,normalizeReferences,referenceNames,describe:row=>IROHA_LEXEMES.resolve(row.q||row.k||row.jp,row.h||row.reading),aliases:()=>[...aliases]});
})(),(()=>{const e=window.app;if(!e)
return;const t=Object.getPrototypeOf(e),n=t.removeWrongNoteItem;if("function"!=typeof n)
return;const s=e=>String(e||"").replace(/\s+/g,"").normalize("NFKC"),r=(e,t,n)=>{try{
return String(e.getItemKey(t,n)||"");
}
catch{
return"";
}},a=e=>"word"===e?.type?[s(e.q||e.k),s(e.h),s(e.a||e.m)].join(""):"";(IROHA_COMMANDS.register(t,"removeWrongNoteItem","feature:121-callexpression.js:161",function(e,t=null){
const s=t||e?._qmode||this.state?.mode||"srs",i=r(this,e,s),o="srs"===s?a(e):"",c=this.loadWrongNote(),l=e=>{if(!e||(e._qmode||"srs")!==s)
return!1;if(i&&r(this,e,s)===i)
return!0;let t;try{
t=this.rehydrateWrongNoteItem(e);
}
catch{}return!(!i||!t||r(this,t,s)!==i)||!!o&&o===a(e);},d=c.items.filter(l),u=(n.apply(this,arguments));if(!d.length)
return u;const h=this.loadWrongNote(),m=h.items.filter(e=>!l(e));return m.length!==h.items.length?(h.items=m,safeStorageSet("jp_wrongnote",JSON.stringify(h)),u||"function"!=typeof this.noteDailyRecovered||this.noteDailyRecovered(),!0):u;},undefined,{name:"",length:1}));})(),(()=>{const e=window.app,t=window.IROHA_STORAGE;if(!e||!t)
return;const n=Object.getPrototypeOf(e);if(void 0!==IROHA_BACKUP_JSON_KEYS&&IROHA_BACKUP_JSON_KEYS.add("jp_new_word_sources_v1"),(n["getMemoryState"]=function(e){let t="";if(e&&"object"==typeof e)
t=this.getItemKey(e,"srs");
else{
const n=String(e||"");
if(/^(sid:|qid:)/.test(n))
t=n;
else{
const e=this._rbCombinedWords().find(e=>e.q===n);
e&&(t=this.getItemKey(e,"srs"));
}
}const n=this.srs.data[t];return n?this.srs.isMastered(n)?{level:3,label:"장기 기억",cls:"mem-mastered"}:(Number(n.interval)||0)>=5||(Number(n.reps)||0)>=3?{level:2,label:"정착",cls:"mem-settling"}:{level:1,label:"학습 중",cls:"mem-learning"}:{level:0,label:"처음",cls:"mem-new"};}),(n["getStudySummary"]=function(){return IROHA_HOME_V17.summary(this);}),e.exam){
const t=e.exam;
}window.IROHA_BUILD_INFO=Object.freeze({...window.IROHA_BUILD_INFO,targetScore:550}),document.title="일본어 학습";})(),(()=>{
"use strict";
const e=window.app;
if(!e)
return;
function t(e){const t=String(e.a||e.m||""),n=String(e.q||"").replace(/\s/g,"");const d=[[/ありがとう/,"감사를 전한다.",["사과를 한다.","부탁을 거절한다.","처음 만난 사람에게 인사한다."]],[/すみません|ごめん|申し訳/,"사과하거나 양해를 구한다.",["감사를 전한다.","상대방을 축하한다.","약속을 확정한다."]],[/お願い|ください/,"상대방에게 부탁한다.",["상대방의 부탁을 거절한다.","이미 끝낸 일을 보고한다.","상대방에게 감사한다."]],[/おめでとう/,"상대방을 축하한다.",["사과를 한다.","도움을 요청한다.","작별 인사를 한다."]],[/わかりました|承知/,"내용을 이해하거나 요청을 받아들인다.",["내용을 이해하지 못했다고 말한다.","요청을 거절한다.","상대방에게 다시 질문한다."]],[/どうぞ/,"상대방에게 행동을 권하거나 허락한다.",["그 행동을 금지한다.","이미 한 행동을 후회한다.","행동한 사람을 묻는다."]]];for(const[e,s,r]of d)
if(e.test(n))
return{version:3,kind:"같은 상황 · 의도 구별",prompt:"이 표현의 의도는?",answer:s,options:[s,...r],explanation:"표현의 뜻: "+t+" 같은 상황에서 감사·사과·부탁 등의 의도를 구별해요.",level:1,relatedOptions:!0};return null;}
const n=Object.getPrototypeOf(e),s=e=>{let t=2166136261;for(const n of e)
t=Math.imul(t^n.charCodeAt(0),16777619);return t>>>0;},r=(e,t,n,s,r)=>({version:2,kind:e,prompt:t,answer:n,options:[n,...s],explanation:r}),a=[[new RegExp("なく[てで]も(?:いいですか|かまいませんか)"),"허락 요청","상대방에게 무엇을 확인하나요?","그 행동을 하지 않아도 괜찮은지 묻는다.",["그 행동을 반드시 해야 한다고 말한다.","그 행동을 하지 말라고 금지한다.","이미 그 행동을 끝냈다고 말한다."],"「なくてもいいですか／なくてもかまいませんか」는 생략해도 되는지 확인하는 질문입니다. 허락이 이미 났다는 뜻은 아닙니다."],[new RegExp("[てで]も(?:いいですか|かまいませんか)"),"허락 요청","상대방에게 무엇을 확인하나요?","그 행동을 해도 되는지 허락을 구한다.",["그 행동을 금지하겠다고 통보한다.","그 행동을 이미 끝냈다고 말한다.","그 행동을 반드시 해야 한다고 명령한다."],"「てもいいですか／てもかまいませんか」는 허락을 구하는 질문입니다. 상대방이 허락했다는 뜻은 아닙니다."],[new RegExp("[ただ]ことが(?:ありません|ない)"),"경험·부정","해 본 경험이 있다고 말하나요?","그 행동을 해 본 경험이 없다고 말한다.",["그 행동을 해 본 경험이 있다고 말한다.","지금 그 행동을 하고 있다고 말한다.","앞으로 반드시 하겠다고 말한다."],"「たことがない／ありません」는 해 본 경험이 없다는 뜻입니다. 행동 자체를 금지하는 표현은 아닙니다."],[new RegExp("[ただ]ことが(?:ありますか|ある[？?])"),"경험·질문","상대방에게 무엇을 묻나요?","그 행동을 해 본 경험이 있는지 묻는다.",["그 행동을 지금 하라고 명령한다.","그 행동을 반드시 했다고 확정한다.","앞으로 할 계획이 있는지만 묻는다."],"「たことがありますか」는 경험 유무를 묻는 질문입니다. 경험이 있다고 확정하지 않습니다."],[new RegExp("ことが(?:できません|できない)"),"가능·부정","해당 행동에 대해 무엇을 말하나요?","그 행동을 할 수 없다고 말한다.",["그 행동을 할 수 있다고 말한다.","그 행동을 반드시 해야 한다고 말한다.","이미 그 행동을 끝냈다고 말한다."],"「ことができない／できません」는 능력이나 상황상 불가능을 나타냅니다. 금지와 구별하세요."],[new RegExp("ことができますか"),"가능·질문","상대방에게 무엇을 확인하나요?","그 행동을 할 수 있는지 묻는다.",["그 행동을 이미 했다고 확정한다.","그 행동을 반드시 하라고 명령한다.","그 행동을 하지 말라고 금지한다."],"「ことができますか」는 가능 여부를 묻습니다. 가능하다는 답이 나온 것은 아닙니다."],[new RegExp("はず(?:が)?(?:ありません|ない)"),"예상·부정","화자는 그 일이 일어날 것으로 예상하나요?","그 일이 일어날 리 없다고 판단한다.",["그 일이 반드시 일어난다고 판단한다.","이미 직접 확인한 사실만 말한다.","상대방에게 행동을 부탁한다."],"「はずがない」는 근거를 바탕으로 그럴 리 없다고 판단하는 표현입니다."],[/[てで]も(?:いいですか|かまいませんか)/,"허락 요청","상대방에게 무엇을 확인하나요?","그 행동을 해도 되는지 허락을 구한다.",["그 행동을 금지하겠다고 통보한다.","그 행동을 이미 끝냈다고 말한다.","그 행동을 반드시 해야 한다고 명령한다."],"「てもいいですか」는 허락을 구하는 질문입니다. 상대방이 허락했다는 뜻은 아닙니다."],[/なく[てで]も(?:いい|かまいません)/,"허용·의무","해당 행동을 꼭 해야 하나요?","하지 않아도 된다.",["반드시 해야 한다.","하면 안 된다.","할 수 없는 행동이다."],"「なくてもいい」는 하지 않아도 괜찮다는 뜻입니다. 금지를 뜻하지 않습니다."],[/(?:なければ|なくては)(?:なりません|いけません)/,"의무","이 표현이 나타내는 핵심 의미는?","해야 한다는 의무이다.",["하지 않아도 된다.","하면 안 된다.","이미 끝낸 일이다."],"「なければならない／なくてはいけない」는 해야 한다는 의무를 나타냅니다."],[/ないでください/,"요청","상대방에게 무엇을 부탁하나요?","그 행동을 하지 말아 달라고 부탁한다.",["그 행동을 해 달라고 부탁한다.","그 행동을 이미 했는지 묻는다.","그 행동을 할 수 있다고 말한다."],"「ないでください」는 하지 말아 달라는 요청입니다."],[/[てで]はいけません/,"금지","해당 행동을 해도 되나요?","하면 안 된다.",["반드시 해야 한다.","해도 된다.","이미 끝낸 행동이다."],"「てはいけません」는 금지를 나타냅니다."],[/[てで]も(?:いい|かまいません)/,"허용","해당 행동을 해도 되나요?","해도 된다.",["하면 안 된다.","반드시 해야 한다.","이미 한 일을 후회한다."],"「てもいい」는 해도 괜찮다는 허용입니다. 의무를 뜻하지 않습니다."],[/[ただ]ことが(?:あります|ある|ありません)/,"경험","이 문장에서 확인하거나 말하는 것은?","과거에 그 행동을 해 본 경험이다.",["지금 그 행동을 하는 중인지이다.","앞으로 그 행동을 할 계획이다.","그 행동을 해야 할 의무이다."],"「たことがある」는 해 본 경험을 뜻합니다. 질문·부정 여부는 문장 끝을 함께 확인하세요."],[/かどうか/,"확인","문장에서 확인하려는 핵심은?","어떤 일이 맞는지 아닌지, 사실 여부이다.",["그 일을 반드시 해야 하는 이유이다.","그 일을 하지 말라는 금지이다.","그 일을 함께 하자는 권유이다."],"「かどうか」는 ~인지 아닌지라는 사실 여부를 나타냅니다."],[/ながら/,"동시 행동","두 행동은 어떤 관계인가요?","한 행동을 하면서 다른 행동도 한다.",["앞 행동을 끝낸 후에 뒤 행동을 한다.","뒤 행동을 끝낸 후에 앞 행동을 한다.","두 행동을 모두 하지 않는다."],"「ながら」는 두 행동이 동시에 이루어짐을 나타냅니다."],[/[ただ]後で/,"행동 순서","「後で」 앞뒤의 행동 순서는?","앞에 나온 행동을 한 후에 뒤의 행동을 한다.",["뒤에 나온 행동을 먼저 한 후에 앞의 행동을 한다.","두 행동을 반드시 동시에 한다.","앞의 행동을 하지 않고 뒤의 행동만 한다."],"「Aた後でB」는 A를 한 후에 B를 한다는 순서입니다."],[/(?<!の)前に/,"행동 순서","「前に」 앞뒤의 행동 순서는?","뒤에 나온 행동을 먼저 하고 앞의 행동을 한다.",["앞에 나온 행동을 먼저 하고 뒤의 행동을 한다.","두 행동을 반드시 동시에 한다.","두 행동을 이미 모두 마쳤다."],"「A前にB」는 A에 앞서 B를 한다는 뜻입니다. 장소를 뜻하는 「前」와 구별하세요."],[/[てで]から/,"행동 순서","「てから」로 연결된 행동 순서는?","앞의 행동이 이루어진 후에 뒤의 일이 이어진다.",["뒤의 일이 먼저 이루어진다.","두 행동은 반드시 동시에 일어난다.","앞의 행동을 해서는 안 된다."],"「AてからB」는 A 후에 B라는 순서를 나타냅니다."],[/[ただ]ところです/,"시점","해당 행동은 어느 시점인가요?","방금 그 행동을 한 참이다.",["아직 시작 전이다.","지금 그 행동을 하는 중이다.","오래전에 한 경험만 이야기한다."],"「たところ」는 방금 끝난 행동을 나타냅니다."],[/[ただ]ばかり/,"시점","해당 행동은 어느 시점인가요?","그 행동을 한 지 얼마 되지 않았다.",["아직 그 행동을 시작하지 않았다.","그 행동을 하면 안 된다.","그 행동을 할 능력이 없다."],"「たばかり」는 그 일을 한 지 얼마 되지 않았다는 뜻입니다."],[/かもしれません/,"확실성","화자는 그 일을 얼마나 확신하나요?","그럴 가능성은 있지만 확정하지 않는다.",["반드시 그렇다고 확정한다.","이미 사실로 확인했다.","절대 일어나지 않는다고 단정한다."],"「かもしれない」는 ~일지도 모른다는 가능성입니다."],[/はず/,"예상","화자가 말하는 것은 어떤 판단인가요?","근거를 바탕으로 그럴 것이라고 예상한다.",["상대방에게 행동을 금지한다.","지금 직접 보고 있는 사실만 말한다.","함께 행동하자고 권유한다."],"「はず」는 근거에 따른 예상입니다. 「ないはず」처럼 부정된 내용도 함께 확인하세요."],[/しか.*(?:ない|ません)/,"수량 제한","「しか～ない」로 수량을 어떻게 말하나요?","말한 수량밖에 없다고 제한한다.",["말한 수량 이상으로 많이 있다고 말한다.","수량을 전혀 알 수 없다고 말한다.","말한 수량이 두 배가 된다고 말한다."],"「しか～ない」는 ~밖에 없다는 한정을 나타냅니다."],[/たら(?!しい)/,"조건","앞뒤 내용은 어떤 관계인가요?","앞의 조건이 성립하면 뒤의 일이 이어진다.",["뒤의 일이 이미 일어났다는 사실만 말한다.","앞의 조건과 상관없이 항상 뒤의 일이 일어난다.","두 행동을 반드시 동시에 한다."],"「たら」는 ~하면／~했을 때라는 조건을 나타냅니다. 조건절과 뒤 내용을 함께 읽으세요."],[/(?:ても|(?<=[^。?!！？])でも)、/,"양보","앞뒤 내용은 어떤 관계인가요?","앞의 상황이어도 뒤의 내용은 성립한다.",["앞의 상황이면 뒤의 내용은 반드시 반대가 된다.","앞 행동 후에 뒤 행동을 하라는 순서이다.","앞의 상황 때문에 뒤의 행동이 의무가 된다."],"「ても／でも」는 ~해도라는 뜻으로, 앞의 상황에도 뒤의 내용이 성립함을 나타냅니다."],[/(?:つもり|予定)/,"계획","이 문장에서 다루는 것은?","앞으로 할 일에 대한 생각이나 계획이다.",["과거에 해 본 경험만 이야기한다.","이미 끝낸 일을 후회한다.","행동을 하지 말라는 금지이다."],"「つもり／予定」는 앞으로 할 생각이나 계획을 나타냅니다. 질문·부정 여부는 문장 전체에서 확인하세요."],[/始めました/,"변화","해당 행동이나 현상은 어떻게 되었나요?","시작되었다.",["완전히 끝났다.","계속되지 못하고 중단되었다.","시작할 수 없었다."],"「始める」는 행동이나 현상이 시작됨을 나타냅니다."],[/ことができます/,"가능","해당 행동에 대해 무엇을 말하나요?","그 행동을 할 수 있다.",["반드시 그 행동을 해야 한다.","그 행동을 하면 안 된다.","이미 그 행동을 끝냈다."],"「ことができる」는 능력이나 가능을 나타냅니다."],[/[ただ]ほうがいい/,"조언","화자는 상대방에게 무엇을 전하나요?","그 행동을 하는 편이 좋다고 권한다.",["그 행동을 이미 했다고 보고한다.","그 행동을 절대 하면 안 된다고 말한다.","그 행동을 할 수 없다고 말한다."],"「たほうがいい」는 과거 사실이 아니라 조언을 나타냅니다."],[/ないほうがいい/,"조언","화자는 상대방에게 무엇을 전하나요?","그 행동을 하지 않는 편이 좋다고 권한다.",["그 행동을 하는 편이 좋다고 권한다.","그 행동을 이미 끝냈다고 말한다.","그 행동을 할 능력이 있다고 말한다."],"「ないほうがいい」는 하지 않는 편이 좋다는 조언입니다."],[/(?<!お帰りに)(?<!ヶ月に)なります/,"변화","상태에 관해 묻거나 말하는 핵심은?","상태가 달라진다.",["상태가 항상 그대로 유지된다.","그 행동을 금지한다.","그 행동을 해 본 경험만 말한다."],"「なる」는 상태의 변화를 나타냅니다. 변화의 방향은 앞의 표현에서 확인하세요."],[/(?:食べ|飲み|行き|帰り|来|見|し|話し|遊び|歩き)ませんか[。？?]/,"권유","상대방에게 말하는 의도는?","함께 행동하자고 권하거나 제안한다.",["행동을 하지 말라고 금지한다.","행동을 이미 마쳤다고 보고한다.","그 행동을 할 수 없다고 단정한다."],"이 문장의 「ませんか」는 함께 행동하자는 권유입니다."],[/[てで]ください/,"요청","상대방에게 무엇을 바라나요?","그 행동을 해 달라고 부탁한다.",["그 행동을 하지 말라고 부탁한다.","그 행동을 이미 했다고 말한다.","그 행동을 할 수 없다고 말한다."],"「てください」는 해 달라는 요청입니다."]],i=window.IROHA_550_CONTENT.context,o=e=>String(e||"").replace(/\s/g,"").replace(/[。！？!?]/g,""),c=new Map(i.map(e=>[o(e.source),e])),l=e=>{const t=o(e.q);return c.get(t)||i.find(e=>o(e.source).length>=16&&t.includes(o(e.source)));},d=new Map,u=(e,t,n,s,a,i)=>d.set(e.replace(/\s/g,""),r(t,n,s,a,i));
u("私は 妹に 帽子を あげました。","주고받기","모자를 받은 사람은?","여동생",["나","아버지","형/오빠"],"나는 여동생에게 모자를 주었습니다. 「妹に」는 받는 사람입니다."),u("私は キムさんに プレゼントを もらいました。","주고받기","선물을 받은 사람은?","나",["김 씨","아버지","여동생"],"「私は～もらいました」이므로 선물을 받은 사람은 나입니다."),u("私は 父に ネクタイを あげました。","주고받기","넥타이를 받은 사람은?","아버지",["나","친구","여동생"],"나는 아버지에게 넥타이를 주었습니다."),u("兄は 私に セーターを くれました。","주고받기","스웨터를 준 사람은?","형/오빠",["나","여동생","친구"],"「兄は～くれました」에서 준 사람은 형/오빠, 받은 사람은 나입니다."),u("私は 友だちに 荷物を 持って もらいました。","행동 주체","실제로 짐을 들어 준 사람은?","친구",["나","어머니","선생님"],"「友だちに～てもらう」는 친구가 행동하고 내가 도움을 받는 관계입니다."),u("姉は 私に ピアノを 教えて くれました。","행동 주체","피아노를 가르쳐 준 사람은?","언니/누나",["나","친구","아버지"],"언니/누나가 가르쳐 주고 내가 도움을 받았습니다."),u("私は 母に 宿題を 手伝って もらいました。","행동 주체","숙제를 도와준 사람은?","어머니",["나","친구","아버지"],"어머니가 숙제를 도와주고 내가 도움을 받았습니다."),u("田中さんは 妹に ケーキを 買って くれました。","행동 주체","케이크를 산 사람은?","다나카 씨",["여동생","나","어머니"],"주어인 다나카 씨가 케이크를 사 주었습니다."),u("窓が 開いて います。","상태","창문은 어떤 상태인가요?","열려 있다.",["닫혀 있다.","누군가 지금 닫는 중이다.","누군가 지금 여는 중이라고 확정할 수 있다."],"「開いている」는 열린 상태입니다. 여는 동작을 하는 주체는 나오지 않습니다."),u("ここに 座って います。","상태","현재 어떤 상태인가요?","여기에 앉아 있다.",["여기에서 일어서고 있다.","여기에 아직 도착하지 않았다.","여기에서 걸어가고 있다."],"「座っている」는 앉아 있는 상태를 나타냅니다."),u("あの人は 結婚して います。","상태","그 사람에 대해 무엇을 알 수 있나요?","결혼한 상태이다.",["지금 결혼식을 올리는 중이라고 확정할 수 있다.","앞으로 결혼할 생각만 있다.","결혼하지 않았다."],"이 문장의 「結婚している」는 기혼 상태를 뜻합니다."),u("お母さんに 似て います。","상태","어떤 관계를 말하나요?","어머니를 닮았다.",["어머니와 함께 살고 있다.","어머니에게 편지를 보냈다.","어머니를 기다리고 있다."],"「似ている」는 닮아 있는 상태를 뜻합니다."),u("まだ 食べて いません。","미완료","식사는 끝났나요?","아직 먹지 않았다.",["이미 다 먹었다.","매일 먹지 않는 습관이다.","먹으면 안 된다는 뜻이다."],"「まだ～ていない」는 아직 행동이 이루어지지 않은 상태입니다."),u("はい、分かりました。","응답 의도","화자는 어떻게 반응하나요?","상대방의 말을 이해했다고 답한다.",["상대방의 말을 거절한다.","처음 듣는 장소를 묻는다.","상대방에게 사과한다."],"「分かりました」는 알겠다는 응답입니다. 같은 의미의 다른 한국어 표현도 가능합니다."),u("はい、お願いします。","응답 의도","화자는 어떻게 반응하나요?","상대방에게 그 일을 부탁한다.",["상대방의 제안을 거절한다.","자신이 이미 끝냈다고 말한다.","상대방의 이름을 묻는다."],"「お願いします」는 부탁하는 표현입니다."),u("私が 開けましょうか。","행동 주체","누가 열겠다고 제안하나요?","말하는 사람 자신",["듣는 사람","제삼자","누구인지 정할 수 없다."],"「私が～ましょうか」는 내가 할까요라는 제안입니다."),u("かぎは かかって いないんですが。","상태·부정","잠금 상태는 어떤가요?","잠겨 있지 않다.",["잠겨 있다.","열쇠가 없다고 확정했다.","잠금을 풀어 달라는 명령이다."],"「かぎがかかっていない」는 잠금이 걸려 있지 않다는 상태입니다."),u("うーん、開きませんね。","상태·부정","어떤 상황인가요?","열리지 않는다.",["이미 열려 있다.","닫으려고 하고 있다.","열면 안 된다고 금지한다."],"「開きません」는 열리지 않는다는 뜻입니다."),u("ご飯を 食べた 後で、歯を みがきます。","행동 순서","먼저 하는 일은?","밥을 먹는다.",["이를 닦는다.","두 일을 반드시 동시에 한다.","밥을 먹지 않는다."],"밥을 먹은 후에 이를 닦으므로 식사가 먼저입니다."),u("授業を 受ける 前に、予習します。","행동 순서","먼저 하는 일은?","예습한다.",["수업을 듣는다.","수업 후에만 공부한다.","공부하지 않는다."],"수업을 듣기 전에 예습하므로 예습이 먼저입니다."),u("明日 雨だったら、中止です。","조건","중지되는 조건은?","내일 비가 온다.",["오늘 날씨가 맑다.","내일 바람이 없다.","날씨와 관계없이 항상 중지한다."],"내일 비가 오면 중지한다는 조건입니다."),u("薬を 飲めば、熱が 下がります。","조건","열이 내려가는 조건으로 말한 것은?","약을 먹는다.",["약을 먹지 않는다.","운동한다.","밥을 먹는다."],"약을 먹으면 열이 내린다는 조건 관계입니다."),u("机の 上に 電話が あります。","위치","전화가 있는 곳은?","책상 위",["책상 아래","책장 안","교실 밖"],"「机の上に」는 책상 위에라는 위치입니다."),u("昨日は 休みではありませんでした。","과거·부정","어제는 휴일이었나요?","휴일이 아니었다.",["휴일이었다.","내일이 휴일이라는 뜻이다.","휴일인지 모른다고 말한다."],"「ではありませんでした」는 과거 부정입니다."),u("（ガタガタ）うーん。（ガラッ!!）","장면 이해","표현된 소리와 가장 가까운 것은?","덜컹덜컹, 드르륵 하는 소리",["전화벨이 울리는 소리","웃고 있는 목소리","물을 마시는 소리"],"「ガタガタ」와 「ガラッ」는 덜컹거리거나 드르륵 움직이는 소리를 표현합니다.");
const h=e=>(e=String(e).replace(/[\s.,?!。]/g,""),new Set(Array.from({length:Math.max(0,e.length-1)},(t,n)=>e.slice(n,n+2)))),m=(e,t)=>{const n=h(e),s=h(t);let r=0;for(const e of n)
s.has(e)&&r++;return r/ Math.max(1,Math.min(n.size,s.size));};
let y=null;
const f=new Map,b=new Map,w=e=>{const n=JSON.stringify([e.q,e.a,e.m]);if(b.has(n))
return b.get(n);const s=v(e),r=s&&s.level>=2?s:t(e)||s;return b.set(n,r),r;},v=e=>{const t=String(e.q||"").replace(/\s/g,""),n=l(e);if(n)
return{...structuredClone(n),version:2};const s=d.get(t);if(s)
return{...structuredClone(s),level:1};const i=t.replace(/（[^）]*）|\([^)]*\)/g,"");for(const[e,t,n,s,o,c]of a)
if(("조건"!==t||!/どうしたら/.test(i))&&e.test(i))
return{...r(t,n,s,o,c),level:1};return null;},_=e=>w(e)?.level||0,S=t=>{const n=JSON.stringify([t.q,t.a,t.m]);return f.has(n)||f.set(n,(t=>{const n=w(t);if(n)
return n;const a=String(t.q||"").replace(/\s/g,""),i=String(t.a||t.m||"");y||(y=e.getUnifiedPool(CoreDB.chapters).filter(e=>["sentence","dialogue"].includes(e.type)).map(e=>({q:e.q,a:String(e.a||e.m||"")})));const o=y.filter(e=>e.q!==t.q&&e.a!==i&&m(e.a,i)<0.42).sort((e,t)=>Math.abs(e.a.length-i.length)-Math.abs(t.a.length-i.length)||s(a+e.q)-s(a+t.q)),c=[];for(const e of o)
if(c.every(t=>m(t,e.a)<0.42)&&c.push(e.a),3===c.length)
break;if(c.length<3)
throw new Error("문맥 선택지 부족");return{...r("기초 뜻 확인","이 문장의 뜻은?",i,c,"다른 자연스러운 번역도 가능합니다. 여기서는 표현이 아니라 문장이 전하는 사실과 상황을 구별합니다."),level:0};})(t)),structuredClone(f.get(n));},x=e=>{const t=e.state?.queue?.[e.state.idx];return"srs"===e.state?.mode&&["sentence","dialogue"].includes(t?.type)&&!t?._gmKey&&t?._weakKind!=="listen"&&!e.mockState;},k=e=>e.state.queue[e.state.idx],A=e=>{if(!x(e))
return;const t=k(e),n=t._contextTask;var s;document.getElementById("screen-study").classList.toggle("context-long",String(t.q).replace(/\s/g,"").length>40||n.options.some(e=>e.length>65)),document.getElementById("qMainText").innerHTML=true?furigana(t.q,t.h):(s=t.q,String(s??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[e])).replace(/\n/g,"<br>"),document.getElementById("qMainText").style.fontSize="23px",document.getElementById("qTypeLabel").textContent="문맥 이해";const r=document.getElementById("qCueHint");r.textContent=n.prompt,r.style.display="flex",r.className="hint-panel passive",r.onclick=null,document.getElementById("qSubHira").style.display="none";};
IROHA_QUESTION_HOOKS.add("context-understand",{before(){
document.getElementById("screen-study")?.classList.remove("iroha-context-understand");
},after({result:e}){if(!x(this)||this.state.idx>=this.state.queue.length)
return e;const t=k(this);t._contextTask=S(t),this._contextSelection=null,clearTimeout(this._autoTTSTimer),document.getElementById("screen-study").classList.add("iroha-context-understand"),this.state.ttsLocked=!1,this.state._answerReady=!1,this.pendingQuality=null,document.getElementById("flashcardCover").style.display="none",document.getElementById("answerArea").style.display="none",document.getElementById("btnNext").style.display="none",document.getElementById("btnSpeaker").style.display="flex";const n=document.getElementById("evalContainer");n.innerHTML="",n.style.visibility="hidden",n.style.pointerEvents="none",n.setAttribute("aria-hidden","true"),document.getElementById("iroha-recall-grade-guide")?.remove();const r=t._contextTask,a=s(this.getItemKey(t,"srs")+"|"+new Date().toDateString()+"|"+(this.srs.data[this.getItemKey(t,"srs")]?.reps||0))%4,i=r.options.slice(a).concat(r.options.slice(0,a)),o=document.getElementById("optContainer");return o.replaceChildren(),o.style.display="grid",o.classList.remove("single-options","fading"),i.forEach((e,t)=>{const n=document.createElement("button");n.type="button",n.className="btn-opt",n.dataset.optionText=e,n.dataset.index=String(t),n.textContent=e,n.onclick=()=>this.selectContextMeaning(e,n),o.appendChild(n);}),A(this),this.fitStudyNoScroll?.(),e;}}),(n["selectContextMeaning"]=function(e,t){if(!x(this)||this.state._answerReady)
return;const n=k(this),s=n._contextTask;if(!s.options.includes(e))
return;const r=e===s.answer;this._contextSelection={key:this.getItemKey(n,"srs"),answer:e,correct:r},this.pendingQuality=r?4:1,this.state._answerReady=!0,this._recallResponseMs=Math.max(0,performance.now()-(this._recallShownAt??performance.now()));for(const e of document.querySelectorAll("#optContainer .btn-opt"))
e.disabled=!0,e.dataset.optionText===s.answer?e.classList.add("correct"):e===t&&e.classList.add("wrong");document.getElementById("answerArea").style.display="flex",document.getElementById("qSubHira").style.display="none";const a=document.getElementById("qSubMean");a.textContent=(r?"정답입니다.":"정답: "+s.answer)+"\n"+s.explanation+(s.answer===String(n.a||n.m||"")?"":"\n뜻의 예: "+String(n.a||n.m||"")),a.style.whiteSpace="pre-line",a.setAttribute("role","status"),document.getElementById("btnNext").style.display="block",document.getElementById("btnNext").textContent="다음",this.fitStudyNoScroll?.();});
IROHA_COMMANDS.extend(n,"revealAnswer","module-05:revealAnswer:46",previous=>function(){
if(!x(this))
return(previous.apply(this,arguments));},{name:"",length:0});
IROHA_GRADE_HOOKS.add("context-meaning-grade",{around(next,args){
let e=args[0];if(x(this)){
if(!this._contextSelection||this._contextSelection.key!==this.getItemKey(k(this),"srs"))
return;
e=this._contextSelection.correct?4:1;
}return(next([e]));}});
const T=n._rbSelectContextKeys;
(IROHA_COMMANDS.register(n,"_rbSelectContextKeys","feature:123-iroha_context_task.js:167",function(e=30){
const t=this._rbMap(this._rbContextItems()),n=(T.call(this,1e4)).filter(e=>t.has(e)&&_(t.get(e))>0),s=n.filter(e=>t.has(e)&&l(t.get(e))),r=new Set(s),a=n.filter(e=>!r.has(e)).sort((e,n)=>(w(t.get(n))?.level||0)-(w(t.get(e))?.level||0)),i=Math.max(0,Number(e)||0),o=s.slice(0,Math.min(21,i)),c=a.slice(0,Math.min(9,i-o.length)),d=[...o,...c];for(const e of n)
d.length<i&&!d.includes(e)&&d.push(e);return d.slice(0,i);},undefined,{name:"",length:0})),(window["IROHA_CONTEXT_TASK"]=S),(window["IROHA_CONTEXT_LEVEL"]=_),(window["IROHA_CONTEXT_NEAR_TASK"]=t);
})(),(()=>{
"use strict";
window.IROHA_BACKUP_VALIDATION=(()=>{const stages=new Map;const validateSnapshot=BackupManager.prototype.validateStorageSnapshot;(IROHA_COMMANDS.register(BackupManager.prototype,"validateStorageSnapshot","backup-validation-stages",function(snapshot,options){
const checked=(validateSnapshot.call(this,snapshot,options));for(const validate of stages.values())
validate.call(this,checked,options);return checked;},undefined,{name:"",length:2}));return Object.freeze({add(name,validate){if(stages.has(name)||typeof validate!=="function")
throw new Error("백업 검증 단계 등록을 확인해 주세요.");stages.set(name,validate);},names:()=>[...stages.keys()]});})();
})(),(()=>{const e=window.app;if(!e)
return;
const t=document.querySelector("#screen-zen .rb-home"),n=t?.querySelector(".rb-section[aria-label=\"선택 복습\"]"),s=n?.querySelector(".rb-list");if(!s)
return;n.querySelector(".rb-section-title").querySelector("h2").textContent="선택 학습";const r=Object.getPrototypeOf(e),a=r.switchTab;(IROHA_COMMANDS.register(r,"switchTab","feature:126-callexpression.js:173",function(e){
const t=(a.apply(this,arguments));if("practice"===e){
const e=document.getElementById("topNavTitle");
e&&(e.textContent="교재·자료");
}return t;},undefined,{name:"",length:1}));void function(){const e=t.querySelector(".rb-daily-panel:not(.rb-exam-panel) .rb-task-list"),n=document.getElementById("irohaMainWrongCard");n&&n.parentElement!==e&&e.appendChild(n);const s=t.querySelector(".rb-exam-panel");s&&(s.hidden=!0);}();})(),(()=>{const e=document.createElement("div");e.className="iroha-menu-note",e.innerHTML="<b lang=\"ja\">毎日、少しずつ。</b><small>하루 한 걸음, 일본어.</small>",document.getElementById("irohaMenuDrawer")?.appendChild(e);})(),(()=>{
"use strict";
const e=window.app;
if(!e)
return;
Object.getPrototypeOf(e);
const t=e=>document.getElementById(e),n=t("screen-zen").querySelector(".rb-home"),s=n.querySelector(".rb-daily-panel:not(.rb-exam-panel)"),r=s.querySelector(".rb-task-list"),a=n.querySelector(".rb-section"),i={rbWordReviewBtn:"단어 복습",rbNewWordsBtn:"신규 단어",rbExamReviewHomeBtn:"실전 복습"};
const o=document.querySelector("#screen-practice .rb-page-head p");
o&&(o.textContent="단어, 문장, 문법. 필요한 내용을 골라 공부해요."),function(){const n=t("irohaMainWrongCard");if(n){
n.parentElement!==r&&r.appendChild(n);
const t=(e.getReviewableWrongNoteItems?.()||[]).length;
n.hidden=!t,n.classList.toggle("iroha-wrong-empty",0===t),n.innerHTML=`<button class="rb-task iroha-wrong-btn" type="button" onclick="app.startWrongNote()" ${t?"":"disabled"} aria-label="오답 복습 ${t}문제"><span class="rb-task-state" aria-hidden="true">!</span><span class="rb-task-copy"><b>오답 복습</b><small>${t?"틀린 문제를 한 번 더 확인해요":"지금은 복습할 오답이 없어요"}</small></span><strong>${t||"없음"}</strong><i aria-hidden="true">›</i></button>`;
}for(const[e,n]of Object.entries(i)){
const s=t(e)?.querySelector("b");
s&&(s.textContent=n);
}const o=s.querySelector(".rb-panel-head");let c=o.querySelector(".iroha-today-date");c||(c=document.createElement("span"),c.className="iroha-today-date",o.appendChild(c));const updateTodayDate=()=>{const value=new Intl.DateTimeFormat("ko-KR",{month:"numeric",day:"numeric",weekday:"short"}).format(new Date);if(c.textContent!==value)c.textContent=value;};updateTodayDate(),IROHA_HOME_V17.addAfterRender("today-date",updateTodayDate),a.querySelector("h2").textContent="선택 복습",e._syncProductHome?.();}();
})(),(window.IROHA_DAILY_SENTENCE_REVIEW = (() => {
 'use strict';
 const LIMIT = 10;
 const identity = (word,reading) => JSON.stringify([word,reading]);
 const catalog = new Map(IROHA_DATA.decode('daily-sentence-review').map(row=>[identity(row.word,row.reading),row.examples]));
 function examples(word) {
  return word?.type==='word' ? catalog.get(identity(word.q,word.h)) : undefined;
 }
 function cards(app,plan,words) {
  if (!IROHA_STORAGE.status().unsaved && !Array.isArray(plan.sentenceReviewCards)) {
   const answered = new Set(plan.reviewAnswered);
   const candidates = [...new Set(plan.reviewKeys)].flatMap(key=>{
    const record = app.srs.data[key], variants = examples(words.get(key));
    const quality = Number(record?.lastQuality);
    if (answered.has(key)||!variants?.length||!record||!(quality===1||quality===2||record.sentenceReviewFollowup)) return [];
    const index = record.sentenceReviewIndex===0 ? 1 : 0;
    return [{key,index,quality:quality<3?quality:3,at:Number(record.lastReviewAt)||0}];
   });
   candidates.sort((a,b)=>a.quality-b.quality||a.at-b.at);
   const assignments = candidates.slice(0,LIMIT).map(({key,index})=>({key,index}));
   const updated = {...plan,sentenceReviewCards:assignments};
   app._rbSavePlan(updated);
   if (!IROHA_STORAGE.status().unsaved) plan = updated;
  }
  if (!Array.isArray(plan.sentenceReviewCards)) return new Map();
  const allowed = new Set(plan.reviewKeys);
  return new Map(plan.sentenceReviewCards.slice(0,LIMIT).flatMap(row=>{
   if (!row||!allowed.has(row.key)||![0,1].includes(row.index)) return [];
   const example = examples(words.get(row.key))?.[row.index];
   return example ? [[row.key,{...example,index:row.index}]] : [];
  }));
 }
 function paint(app,prompt,guide,example,revealed,wordMeaning) {
  const speaker = document.getElementById('btnSpeaker');
  if (!prompt||!speaker) return;
  const clearConcealment = () => {
   if (prompt.dataset.sentenceReviewConcealed) {
    delete prompt.dataset.sentenceReviewConcealed;
    prompt.removeAttribute('data-answer-concealed');
   }
  };
  if (!example) {
   clearConcealment();
   if (speaker.dataset.listeningLabel==='문장 듣기') {
    speaker.setAttribute('aria-label','듣기');
    delete speaker.dataset.listeningLabel;
    window.IROHA_SHARED_UI?.syncAudio(speaker);
   }
   return;
  }

  const html = escapeHTML(example.before)+'<b class="daily-sentence-target">'+escapeHTML(example.target)+'</b>'+escapeHTML(example.after);
  if (prompt.innerHTML!==html) prompt.innerHTML=html;
  if (revealed) clearConcealment();
  else {
   prompt.dataset.sentenceReviewConcealed='true';
   prompt.setAttribute('data-answer-concealed','reading');
  }
  document.getElementById('qTypeLabel').textContent='문장 복습';
  if (guide) guide.textContent=revealed?'읽는 법과 문장 뜻을 얼마나 떠올렸나요?':'굵은 부분의 읽는 법과 문장 뜻을 떠올려 보세요.';
  document.getElementById('qCueHint').style.display='none';
  app.state.ttsLocked=!revealed;
  speaker.style.display=revealed?'flex':'none';
  if (revealed) {
   const meaning = document.getElementById('qSubMean');
   const answer = '<span class="daily-sentence-reading" lang="ja">'+escapeHTML(example.targetReading)+'</span><span class="daily-sentence-word-meaning">'+escapeHTML(wordMeaning)+'</span><span class="daily-sentence-translation">'+escapeHTML(example.translation)+'</span>';
   if (meaning.innerHTML!==answer) meaning.innerHTML=answer;
   speaker.dataset.listeningLabel='문장 듣기';
   if (speaker.dataset.audioAction!=='stop') speaker.setAttribute('aria-label','문장 듣기');
   window.IROHA_SHARED_UI?.syncAudio(speaker);
  }
 }
 return Object.freeze({cards,paint});
})()),
delete window.IROHA_DATA,(()=>{const e=window.app,t=window.IROHA_STORAGE;if(!e||!t)
return;const n=e.exam,s=n.save;let r=0;(IROHA_COMMANDS.register(n,"save","feature:130-iroha_build_info.js:175",function(){
if(!r&&((s.call(this)),t.status().unsaved))
throw Object.assign(new Error("학습 기록을 저장하지 못했어요. 다시 저장한 뒤 계속해 주세요."),{name:"IROHAStorageError"});},undefined,{name:"",length:0}));const a=n.scheduleQuestion;(IROHA_COMMANDS.register(n,"scheduleQuestion","feature:130-iroha_build_info.js:177",function(e,t){
IROHA_DAILY_20.recordExam(this,e,t);const key=String(e),record=this.data.qSrs[key],practiced=t>=3&&record&&Number(record.reps)>0&&Number(record.next)>Date.now();let result;if(practiced)
this.data.qSrs[key]={...record,lastPracticeAt:Date.now()};
else
result=(a.apply(this,arguments));if(t>=3&&IROHA_WRONG_REVIEW_POLICY.exam(this)&&this.data.wrong?.[key]){
delete this.data.wrong[key];
this.save();
}
else if(practiced)
this.save();return result;},undefined,{name:"",length:2}));for(const s of["chooseLesson","chooseReview","markUnsure","nextLesson","nextReview"]){
IROHA_COMMANDS.extend(n,s,"module-05:dynamic:48",previous=>function(){
if(t.status().unsaved)
return e.showToast("미저장 기록을 먼저 다시 저장해 주세요.");r++;try{
const e=(previous.apply(this,arguments));
return r--,this.save(),e;
}
catch(t){
if(r&&r--,"IROHAStorageError"!==t.name)
throw t;
e.showToast(t.message,4e3);
}},{name:"",length:0});
}const i=e.srs.updateItem;let o=null;(IROHA_COMMANDS.register(e.srs,"updateItem","feature:130-iroha_build_info.js:180",function(e,n){
if(o&&o.key===e&&o.quality===n&&!t.status().unsaved){
const n=JSON.parse(t.getItem(this.storageKey)||"{}");
if(JSON.stringify(n[e])===o.row)
return this.data=n,o=null,!1;
}try{
return(i.apply(this,arguments));
}
catch(s){
if("IROHAStorageError"===s.name)
try{
o={key:e,quality:n,row:JSON.stringify(JSON.parse(t.getItem(this.storageKey)||"{}")[e])};
}
catch(e){}
throw s;
}},undefined,{name:"",length:2})),window.addEventListener("iroha-storage-status",()=>{if(!t.status().unsaved)
try{
e.srs.data=JSON.parse(t.getItem(e.srs.storageKey)||"{}");
}
catch(e){}});IROHA_GRADE_HOOKS.add("unsaved-records-guard",{around(next,args){
return t.status().unsaved?e.showToast("미저장 기록을 먼저 다시 저장해 주세요."):(next(args));}}),IROHA_BACKUP_JSON_KEYS.add("jp_mock_history_v1"),IROHA_BACKUP_JSON_KEYS.add("jp_mock_report_v1"),window.IROHA_BUILD_INFO=Object.freeze({...window.IROHA_BUILD_INFO});})(),(()=>{const e=window.app,t=window.IROHA_STORAGE;if(!e||!t)
return;const n=e=>document.getElementById(e);(e["_syncProductHome"]=function(){window.IROHA_HOME_ACTIONS?.refresh();}),(e["_syncProductCompletion"]=function(s){const r=n("complete-overlay");if("none"===getComputedStyle(r).display)
return;let a=n("irohaCompleteSave");a||(a=document.createElement("p"),a.id="irohaCompleteSave",a.className="iroha-complete-save",a.setAttribute("role","status"),n("completeBackBtn").before(a)),a.hidden=!1;const i=t.status().unsaved;if(a.textContent=i?"기록 저장이 필요해요. 다시 저장한 뒤 확인해 주세요.":"",["dailyword","dailynew","dailycontext","grammarMastery38"].includes(s)){
const t=n("completeBackBtn");
t.textContent="홈으로",t.onclick=()=>e.goHome();
}n("completeBackBtn").focus({preventScroll:!0});}),window.addEventListener("iroha-storage-status",()=>{e._syncProductHome();const s=n("irohaCompleteSave");s&&"none"!==getComputedStyle(n("complete-overlay")).display&&(s.textContent=t.status().unsaved?"기록 저장이 필요해요. 다시 저장한 뒤 확인해 주세요.":"");}),e._syncProductHome();})(),(()=>{const e=window.app,t=window.IROHA_STORAGE;if(!e||!t)
return;document.documentElement.classList.remove("iroha-large-text"),IROHA_BACKUP_JSON_KEYS.add("jp_readability_v1");const n=document.getElementById("iroha-storage-alert"),s=n?.querySelector("button"),r=s?.onclick,a=document.createElement("button");a.type="button",a.id="irohaRecoveryExport",a.textContent="임시 기록 파일 보관",a.hidden=!0,n?.appendChild(a),a.onclick=()=>{const n={format:"iroha-pending-recovery",version:1,exportedAt:new Date().toISOString(),pending:t.recoveryEntries()},s=new Blob([JSON.stringify(n,null,2)],{type:"application/json"}),r=URL.createObjectURL(s),a=document.createElement("a");a.href=r,a.download="학습기록_임시복구.json",document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(r),3e4),e.showToast("임시 기록 파일을 보관해 주세요. 일반 백업과는 다른 복구용 파일이에요.",4e3);};const i=()=>{const e=t.status();if(a.hidden=!e.conflict||!e.pending,!e.conflict||!n)
return;n.hidden=!1,document.getElementById("iroha-storage-message").textContent=e.pending?"다른 탭에서 기록이 바뀌었어요. 이 탭의 미저장 기록은 덮어쓰지 않고 유지해요. 임시 기록 파일을 보관한 뒤 최신 기록을 불러와 주세요.":"다른 탭에서 기록이 바뀌었어요. 최신 기록을 불러온 뒤 이 탭에서 학습을 이어가 주세요.",s.textContent="최신 기록 불러오기";document.getElementById("irohaGoalLabel").textContent="최신 기록을 먼저 불러와 주세요";};s&&(IROHA_COMMANDS.implement(s,"onclick","feature:132-iroha_storage.js:183",()=>{const e=t.status();if(!e.conflict)
return r?.();e.pending&&!confirm("미저장 기록이 이 탭에 있어요. 임시 기록 파일을 보관했나요? 최신 기록을 불러오면 이 탭의 임시 기록은 사라져요.")||location.reload();},undefined,{name:"",length:0}));const o=e=>{t.status().conflict&&!e.target.closest("#iroha-storage-alert")&&e.target.closest("button,input,select,[role=\"button\"]")&&(e.preventDefault(),e.stopImmediatePropagation(),i());};document.addEventListener("click",o,!0),document.addEventListener("change",o,!0),document.addEventListener("keydown",e=>{["Enter"," "].includes(e.key)&&o(e);},!0),window.addEventListener("iroha-storage-status",()=>{t.status().conflict&&(e.stopAllAudio(),document.querySelectorAll("dialog[open]").forEach(e=>e.close()),s?.focus({preventScroll:!0})),i();}),i();})(),IROHA_HOME_V17.activate(window.app),(()=>{const e=window.app?.exam;if(!e)
return;const t=e=>escapeHTML(String(e||"")),n=document.createElement("div");let s,r;
function textbookUnitStatus(unit){
const reading=unit.practicalTotal!==undefined;
const practicalDone=reading&&unit.practicalTotal>0&&unit.practicalStudied===unit.practicalTotal;
const drillDone=reading&&unit.drillTotal>0&&unit.drillStudied===unit.drillTotal;
const complete=reading?practicalDone&&(!unit.drillTotal||drillDone):unit.total>0&&unit.studied===unit.total;
if(complete)return{key:'complete',label:'완료',mark:'✓'};
if(unit.selected)return{key:'current',label:'현재',mark:'▶'};
const studied=reading?(Number(unit.practicalStudied)||0)+(Number(unit.drillStudied)||0):Number(unit.studied)||0;
if(studied>0)return{key:'progress',label:practicalDone?'실전 완료':drillDone?'활용 완료':'진행 중',mark:'◐'};
return{key:'new',label:'미시작',mark:'○'};
}
function i(){const r=e.textbookCatalog(),a=r.find(e=>e.key===s)||r[0];if(!a)
return;s=a.key,n.querySelector(".textbook-sections").innerHTML=r.map(e=>"<button role=\"tab\" id=\"textbook-tab-"+t(e.key)+"\" type=\"button\" data-section=\""+t(e.key)+"\" aria-controls=\"textbookParts\" aria-selected=\""+(e.key===s)+"\" tabindex=\""+(e.key===s?"0":"-1")+"\">"+t(e.title)+"</button>").join("");const i=n.querySelector(".textbook-parts");i.setAttribute("aria-labelledby","textbook-tab-"+a.key),i.innerHTML=a.parts.map((e,n)=>"<details class=\"textbook-part\" "+(e.units.some(e=>e.selected)||1===a.parts.length||0===n?"open":"")+"><summary><span>"+t(e.title)+"</span><small>"+e.units.length+"개 단원</small><i aria-hidden=\"true\">⌄</i></summary><div class=\"textbook-unit-list\">"+e.units.map(e=>{const state=textbookUnitStatus(e);return"<button type=\"button\" class=\"textbook-unit\" data-study-status=\""+state.key+"\" data-unit=\""+t(e.key)+"\" "+(e.selected?"aria-current=\"true\"":"")+"><span class=\"textbook-unit-mark\" aria-hidden=\"true\">"+state.mark+"</span><span><b>"+t(e.title)+"</b><small>"+(e.practicalTotal!==void 0?"실전 "+e.practicalStudied+"/"+e.practicalTotal+"문항"+(e.drillTotal?" · 활용 "+e.drillStudied+"/"+e.drillTotal+"문항"+(e.drillStudied===e.drillTotal?" ✓":""):""):e.total+"문항 · "+e.studied+"문항 학습")+"</small></span><span class=\"textbook-unit-progress\">"+state.label+"</span></button>";}).join("")+"</div></details>").join("");}n.id="textbookPicker",n.className="textbook-picker-overlay",n.hidden=!0,n.innerHTML="<section class=\"textbook-picker\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"textbookPickerTitle\" tabindex=\"-1\"><header class=\"textbook-picker-head\"><div><small>실전 교재</small><h2 id=\"textbookPickerTitle\">교재 선택</h2></div><button type=\"button\" class=\"btn-back\" data-picker-close>닫기</button></header><div class=\"textbook-sections\" role=\"tablist\" aria-label=\"학습 영역\"></div><div class=\"textbook-parts\" role=\"tabpanel\" id=\"textbookParts\"></div></section>",document.body.appendChild(n),(e["openTextbookPicker"]=function(){const e=this.textbookCatalog().find(e=>e.parts.some(e=>e.units.some(e=>e.selected)));s=e?.key,r=document.activeElement,i(),n.hidden=!1,n.querySelector("[data-picker-close]").focus();}),(e["closeTextbookPicker"]=function(){n.hidden||(n.hidden=!0,r?.isConnected&&r.focus());}),n.addEventListener("click",t=>{if(t.target===n||t.target.closest("[data-picker-close]"))
return e.closeTextbookPicker();const r=t.target.closest("[data-section]");if(r)
return s=r.dataset.section,i(),void n.querySelector("[aria-selected=\"true\"]").focus();const a=t.target.closest("[data-unit]");if(a){
const t=a.dataset.unit;
e.closeTextbookPicker(),e.selectUnit(t),document.querySelector(".exam-book-trigger")?.focus();
}}),n.addEventListener("keydown",t=>{if("Escape"===t.key)
return t.preventDefault(),void e.closeTextbookPicker();if(t.target.matches("[role=\"tab\"]")&&["ArrowLeft","ArrowRight","Home","End"].includes(t.key)){
t.preventDefault();
const e=[...n.querySelectorAll("[role=\"tab\"]")],r=e.indexOf(t.target),a="Home"===t.key?0:"End"===t.key?e.length-1:(r+("ArrowRight"===t.key?1:-1)+e.length)%e.length;
return s=e[a].dataset.section,i(),void n.querySelector("[aria-selected=\"true\"]").focus();
}if("Tab"===t.key){
const e=[...n.querySelectorAll("button:not([tabindex=\"-1\"]),summary")].filter(e=>e.getClientRects().length),s=e[0],r=e.at(-1);
t.shiftKey&&document.activeElement===s?(t.preventDefault(),r.focus()):t.shiftKey||document.activeElement!==r||(t.preventDefault(),s.focus());
}});})(),(()=>{const e=document.documentElement,t=document.body;function sync(){const h=Math.round(window.visualViewport?.height||window.innerHeight);e.style.setProperty("--app-view-height",Math.max(1,h)+"px");e.classList.remove("app-page-fit");t.classList.remove("app-page-fit");}sync();window.addEventListener("resize",sync,{passive:true});window.visualViewport?.addEventListener("resize",sync,{passive:true});})(),(()=>{const e=document.getElementById("optContainer");function t(){for(const t of e.querySelectorAll(".btn-opt")){
if(1===t.childNodes.length&&t.firstElementChild?.classList.contains("opt-text"))
continue;
const e=document.createElement("span");
e.className="opt-text",e.append(...t.childNodes),t.append(e);
}}e&&(new MutationObserver(t).observe(e,{subtree:!0,childList:!0}),t());})(),(()=>{
"use strict";
const e=window.app,t=window.IROHA_STORAGE;
if(!e||!t)
return;
const n="jp_mastered_word_check_v1",s="masteredcheck",r=()=>e._todayStr(),a=e=>document.getElementById(e),i=()=>{try{
return JSON.parse(t.getItem(n)||"null")||{version:1,history:{}};
}
catch{
return{version:1,history:{}};
}};
let masteredWordCache=null,masteredPlanCache=null;
function o(){
 const rows=e._rbCombinedWords(),scope=t.getItem(IROHA_LEARNING_SCOPE.key),key=e.getItemKey,canonical=e._v17CanonicalKey,map=e._rbMap,allowed=IROHA_LEARNING_SCOPE.allowed;
 const inputs=[rows,scope,key,canonical,map,allowed];
 if(!masteredWordCache||inputs.some((v,j)=>v!==masteredWordCache.inputs[j]))masteredWordCache={inputs,words:map.call(e,rows.filter(q=>allowed(q)))};
 return masteredWordCache.words;
}
function c(){if(window.IROHA_SRS_V44){
 const words=o(),now=Date.now(),raw=t.getItem(n),srsRaw=t.getItem(e.srs.storageKey),scope=t.getItem(IROHA_LEARNING_SCOPE.key),wrongRaw=t.getItem('jp_evening_errors_v1'),data=e.srs.data,fn=window.IROHA_SRS_V44.masteredPlan;
 const cached=masteredPlanCache;
 if(cached&&cached.raw===raw&&cached.srsRaw===srsRaw&&cached.data===data&&cached.words===words&&cached.scope===scope&&cached.wrongRaw===wrongRaw&&cached.fn===fn&&cached.date===r()&&now>=cached.at&&now<cached.until&&!t.status().unsaved)return JSON.parse(raw);
 const state=fn(i(),words);masteredPlanCache=null;
 // Only complete, fixed-size assignments are cached. Incomplete plans can gain candidates as cooldowns expire.
 if(state.keys.length===30&&!t.status().unsaved){
  const answered=new Set(state.answered),midnight=new Date(now);midnight.setHours(24,0,0,0);
  const until=Math.min(midnight.getTime(),...state.keys.filter(k=>!answered.has(k)).map(k=>Number(data[k]?.nextReviewDate)||0));
  const saved=t.getItem(n);if(saved===JSON.stringify(state)&&until>now)masteredPlanCache={raw:saved,srsRaw:t.getItem(e.srs.storageKey),data,words,scope,wrongRaw,fn,date:r(),at:now,until};
 }
 return state;
}const s=i(),a=o(),c=new Date;c.setHours(0,0,0,0);const l=t=>Number(e.srs.data[t]?.lastReviewAt)>=c.getTime();if(s.history=s.history||{},s.date!==r()){
const t=[...a.keys()].filter(t=>e.srs.isMastered(e.srs.data[t]));
t.sort((t,n)=>(Number(s.history[t]?.at)||0)-(Number(s.history[n]?.at)||0)||(Number(e.srs.data[t]?.lastReviewAt)||0)-(Number(e.srs.data[n]?.lastReviewAt)||0)||t.localeCompare(n,"ja")),Object.assign(s,{date:r(),keys:t.filter(e=>!l(e)).slice(0,20),answered:[],failed:[],shared:[]});
}s.keys=[...new Set(s.keys||[])].filter(t=>a.has(t)&&e.srs.data[t]).slice(0,20),s.answered=[...new Set(s.answered||[])].filter(e=>s.keys.includes(e)),s.failed=[...new Set(s.failed||[])].filter(e=>s.answered.includes(e)),s.shared=[...new Set(s.shared||[])].filter(e=>s.keys.includes(e));for(const t of s.keys)
!s.answered.includes(t)&&l(t)&&(s.answered.push(t),s.shared.push(t),Number(e.srs.data[t]?.lastQuality)<3&&s.failed.push(t),s.history[t]={at:Number(e.srs.data[t].lastReviewAt),correct:Number(e.srs.data[t].lastQuality)>=3,source:"dailyword"});return t.getItem(n)!==JSON.stringify(s)&&(e=>{t.setItem(n,JSON.stringify(e));})(s),s;}
function l(extra=false){const plan=c(),keys=extra?(plan.extraKeys||[]):(plan.baseKeys||plan.keys),keySet=new Set(keys),done=new Set(plan.answered),remaining=keys.filter(k=>!done.has(k));return{assigned:keys.length,answered:keys.length-remaining.length,remaining,failed:plan.failed.filter(k=>keySet.has(k)).length,shared:plan.shared.filter(k=>keySet.has(k)).length,done:!remaining.length};}
(e["_masteredCheckProgress"]=l),(e["startMasteredCheck"]=function(extra=false){if(t.status().unsaved)
return this.showToast("미저장 기록을 먼저 다시 저장해 주세요.");try{
const e=c();
if(extra&&!l().done)return this.showToast("기본 장기 점검을 먼저 완료해 주세요.",2000);
const keys=extra?(e.extraKeys||[]):(e.baseKeys||e.keys);this._masteredExtra=!!extra;
return l(extra).done?this.showToast(keys.length?"오늘 장기 단어 점검은 완료했어요":"아직 점검할 장기 단어가 없어요",1600):(this.stopAllAudio?.(),this.cancelMockSession?.(),this._masteredCheckDay=e.date,this._rbStartRoutine(s,keys,e.answered));
}
catch(e){
return this.showToast("점검 목록을 저장하지 못했어요. 다시 저장한 뒤 시작해 주세요.",4e3),!1;
}});
IROHA_COMMANDS.extend(e,"getStage","module-05:getStage:49",previous=>function(e){
return this.state?.sessionKind===s?0:(previous.apply(this,arguments));},{name:"",length:1});
IROHA_QUESTION_HOOKS.add("mastered-check",{after(){
if(this.state?.sessionKind===s&&this.state.idx<this.state.queue.length){
const e=l(!!this._masteredExtra);
a("qTypeLabel").textContent="장기 단어 점검 · 일본어 → 뜻",a("studyProgress").textContent=`장기 점검 · ${e.answered+1} / ${e.assigned}`,a("screen-study").classList.add("iroha-mastered-check");
}
else
a("screen-study")?.classList.remove("iroha-mastered-check");
}});
IROHA_COMMANDS.extend(e,"revealAnswer","module-05:revealAnswer:51",previous=>function(){
const result=previous.apply(this,arguments);
if(this.state?.sessionKind===s){
const e=a("evalContainer");
e.classList.remove("iroha-recall-three","anki-eval"),e.innerHTML=window.IROHA_WORD_ENGINE?.grades?.("study")||"<button type=\"button\" class=\"btn-eval bg-again\" onclick=\"app.evaluate(1)\"><b>모름</b></button><button type=\"button\" class=\"btn-eval bg-hard\" onclick=\"app.evaluate(2)\"><b>보고 알겠음</b></button><button type=\"button\" class=\"btn-eval bg-good\" onclick=\"app.evaluate(4)\"><b>혼자 떠올림</b></button>";
}
return result;},{name:"",length:0});
IROHA_GRADE_HOOKS.add("mastered-check",{around(next,args){
let i=args[0];if(this.state?.sessionKind!==s)
return(next(args));if(this.isEvaluating||!this.state._answerReady||!a("screen-study")?.classList.contains("active"))
return!1;if(![1,2,4].includes(Number(i)))
return!1;if(this._masteredCheckDay!==r()){
this.goHome();this.showToast("날짜가 바뀌었어요. 오늘 점검을 다시 시작해 주세요.",3e3);return!1;
}const o=this.state.queue?.[this.state.idx],l=o&&this.getItemKey(o,"srs");if(!l)
return!1;const currentPlan=c();if(!currentPlan.keys.includes(l)||currentPlan.answered.includes(l)||currentPlan.directions?.[l]!==o._masteredDirection){this.goHome();return this.showToast("점검 목록이 바뀌었어요. 오늘 화면에서 남은 점검을 다시 시작해 주세요.",3000);}const d=this.srs,u=Object.hasOwn(d,"updateItem"),h=d.updateItem;(IROHA_COMMANDS.implement(d,"updateItem","feature:137-iroha_mastered_check.js:188",(s,r)=>s===l?function(s,r){const a=c();if(a.answered.includes(s))
return!1;if(a.date!==e._masteredCheckDay||!a.keys.includes(s)||a.directions?.[s]!==e.state.queue?.[e.state.idx]?._masteredDirection)throw Object.assign(new Error("점검 목록이 바뀌었어요. 홈에서 다시 시작해 주세요."),{name:"IROHAStorageError"});const i=Date.now(),o=r<3;a.answered.push(s),o&&a.failed.push(s);const previous=a.history[s]||{},direction=a.directions?.[s]==='recognize'?'recognize':'produce',prior=previous.directions?.[direction]||{},elapsed=e._recallResponseMs,timing=Number.isFinite(elapsed)&&elapsed>=0&&elapsed<=120000?{lastResponseMs:Math.round(elapsed),avgResponseMs:Math.round((Number(prior.responseSamples)>0?Number(prior.avgResponseMs)||0:elapsed)*0.75+elapsed*0.25),responseSamples:(Number(prior.responseSamples)||0)+1}:{};a.history[s]={...previous,at:i,correct:!o,quality:Number(r),direction,directions:{...previous.directions,[direction]:{...prior,...timing,at:i,correct:!o,quality:Number(r),streak:o?0:(Number(prior.streak)||0)+1,checks:(Number(prior.checks)||0)+1,failures:(Number(prior.failures)||0)+(o?1:0)}}};const l={...e.srs.data,[s]:IROHA_REVIEW_POLICY.masteredResult(e.srs.data[s],r,i)};try{
IROHA_REVIEW_POLICY.commit(t,[[e.srs.storageKey,l],[n,a]]);
}
catch(e){
throw Object.assign(new Error("장기 점검 기록을 저장하지 못했어요. "+e.message),{name:"IROHAStorageError"});
}return e.srs.data=l,!1;}(l,r):h.call(d,s,r),undefined,{name:"",length:2}));try{
return(next(args));
}
finally{
u?d.updateItem=h:delete d.updateItem;
}}});
IROHA_COMMANDS.extend(e,"showCompleteScreen","module-05:showCompleteScreen:52",previous=>function(){
const e=(previous.apply(this,arguments));if(this.state?.sessionKind===s){
const e=l(!!this._masteredExtra);
a("completeTitle").textContent=this._masteredExtra?"추가 장기 점검 완료":"장기 단어 점검 완료",a("completeTotal").textContent=e.answered,a("completeSub").textContent=`${e.answered-e.failed}개 확인 · ${e.failed}개 재학습${e.shared?" · 일반 복습에서 "+e.shared+"개 확인":""}`,a("completeBackBtn").textContent="홈으로";
}return e;},{name:"",length:0}),IROHA_BACKUP_JSON_KEYS.add(n),window.IROHA_MASTERED_CHECK={progress:()=>l(false),extraProgress:()=>l(true),plan:c,limit:20},window.IROHA_BUILD_INFO=Object.freeze({...window.IROHA_BUILD_INFO});
})(),(()=>{
"use strict";
const e=864e5;
window.IROHA_SRS_POLICY=Object.freeze({version:40,maxDays:45,goodDays:Object.freeze([1,2,4,7,14,21,30,45]),preview:function(t){const n={...t};let s=!1;for(const[t,r]of Object.entries(n)){
const a=Number(r?.interval)||0;
if(a<=45)
continue;
const i=Number(r.nextReviewDate)||0,o=Number(r.lastReviewAt)||Date.parse(r.lastStudied||"")||(i?i-a*e:Date.now());
n[t]={...r,interval:45,nextReviewDate:i?Math.min(i,o+45*e):o+45*e},s=!0;
}return{data:n,changed:s};}});
})(),(()=>{
"use strict";
const e=window.app,t=window.IROHA_STORAGE,n=(Object.getPrototypeOf(e),{size:"jp_readability_v1",backup:"jp_last_backup_v1",causes:"jp_kanji_wrong_reasons_v1"}),s=e=>document.getElementById(e),r=e=>escapeHTML(String(e??"")),a=(e=Date.now())=>{const t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;},i=t=>e._v17CanonicalKey?.(t)||String(t),o=t=>i(e.getItemKey(t,"srs")),c=(e,n)=>{const s=t.getItem(e);return null===s?n:JSON.parse(s);},l=(e,n)=>{const s=JSON.stringify(n);t.getItem(e)!==s&&t.setItem(e,s);},d=e=>IROHA_REVIEW_POLICY.commit(t,e);
for(const e of Object.values(n))
IROHA_BACKUP_JSON_KEYS.add(e);
const u=document.querySelector("#screen-zen .rb-home"),h=u.querySelector(".rb-section[aria-label=\"선택 복습\"]");
h.setAttribute("aria-label","선택 학습"),h.querySelector(".rb-section-title").textContent="선택 학습";
const p=u.querySelector(".rb-daily-panel h1");
p&&(p.textContent="오늘 학습");
const y=document.createElement("div");
function f(summary){window.IROHA_HOME_ACTIONS?.refresh(summary);}
y.className="required-progress";
y.innerHTML=`
  <h2 id="requiredProgressCount" class="iroha-all-task-header" hidden>오늘 기본 학습 완료</h2>
  <div id="irohaRemainingTitle" class="iroha-remaining-title" hidden></div>
  <div id="irohaBasicProgress" hidden>
    <div class="iroha-mandatory-progress">
      <span id="irohaMandatoryCount"></span><b id="v35DailyPercent" aria-hidden="true"></b>
    </div>
    <div class="required-progress-track" role="progressbar" aria-label="오늘 기본 학습 진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="v35DailyBar"></i></div>
  </div>
  <div id="irohaTodayActivity" class="iroha-today-activity" hidden aria-live="polite"></div>
  <button type="button" id="irohaNextStudyAction" class="iroha-next-study-action" hidden></button>
`;
const panelHead=u.querySelector(".rb-daily-panel .rb-panel-head");
panelHead.after(y);
y.prepend(panelHead);
function _(){document.documentElement.dataset.textSize="normal";}
_();
function I(e){if(!e||1!==e.version||!e.records||Array.isArray(e.records)||"object"!=typeof e.records||Object.keys(e.records).length>1e4)
throw new Error("한자 오답 원인 기록이 올바르지 않습니다.");for(const[t,n]of Object.entries(e.records))
if(!t||t.length>500||!n||"boolean"!=typeof n.reading||"boolean"!=typeof n.meaning||!Number.isFinite(n.at)||n.at<0)
throw new Error("한자 오답 원인 항목이 올바르지 않습니다.");return e;}
const E=()=>I(c(n.causes,{version:1,records:{}}));
function C(){if(t.status().unsaved)
return;const s=IROHA_REVIEW_POLICY.readLegacyReading(),r=E();let changed=!1;for(const[key,row]of Object.entries(s.records)){
const canonical=i(key),old=r.records[canonical];
if(old&&old.at>=row.lastAt)
continue;
const reading=!!old?.reading||row.quality===2||row.quality===1&&!!(s.daily?.answers[key]?.reading||s.daily?.answers[key]?.audio),meaning=!!old?.meaning||row.needsVocab===!0;
if(old||reading||meaning){
r.records[canonical]={reading,meaning,at:row.lastAt};
changed=!0;
}
}if(changed)
l(n.causes,r);}
IROHA_COMMANDS.extend(e,"_rbStartRoutine","module-05:_rbStartRoutine:53",previous=>function(){
return this.state._srsSessionDay=a(),(previous.apply(this,arguments));},{name:"",length:0});
const T=e.getReviewableWrongNoteItems;
(IROHA_COMMANDS.register(e,"getReviewableWrongNoteItems","feature:139-iroha_backup_delivery.js:193",function(){
return IROHA_REVIEW_POLICY.wrongRows(this,(T.apply(this,arguments)),E(),!0);},undefined,{name:"",length:0}));
const j=e.removeWrongNoteItem;
function M(){const t=e.state?.queue?.[e.state.idx];return["wrongnote","weakfocus"].includes(e.state?.sessionKind)&&"reading"===t?._kanjiCauseFocus;}
function O(t=!1){const n=e.state.queue[e.state.idx],a=s("qCueHint"),i=String(n.h||""),o=!!e.state._readingReviewHintUsed;if(s("screen-study").classList.add("iroha-reading-review"),s("qTypeLabel").textContent="읽기 오답 · 읽는 법 없이 읽기",s("qMainText").innerHTML=r(n.q),a.classList.add("hint-panel"),a.style.display="block",t)
a.textContent=o?"힌트를 사용했어요. 아래에서 다시 복습을 선택해 주세요.":"정답을 보기 전에 혼자 떠올렸는지 평가해 주세요.",a.onclick=null,a.onkeydown=null,a.removeAttribute("role"),a.removeAttribute("tabindex"),a.removeAttribute("aria-label"),a.classList.remove("hint-tap","progressive");
else if(i){
const t=e.state._readingReviewHintLevel||0,n=Array.from(i),s=1===t?1:2===t?Math.ceil(n.length/ 2):n.length;
a.innerHTML=t?"<span class=\"hint-kicker\">읽기 힌트 "+t+" / 3</span><strong class=\"hint-mask\" lang=\"ja\">"+r(n.map((e,t)=>t<s||/\s/.test(e)?e:"○").join(""))+"</strong><span class=\"hint-action\">"+(t<3?"한 번 더 누르면 조금 더 보여요":"읽는 법 확인 후 평가해 주세요")+"</span>":"뜻을 아는 단어예요. 읽는 법을 먼저 떠올려 보세요.<span class=\"hint-action\">눌러서 읽기 힌트 보기</span>",a.classList.add("hint-tap","progressive"),a.setAttribute("role","button"),a.setAttribute("tabindex","0"),a.setAttribute("aria-label",t?"읽기 힌트 "+t+"단계, 눌러서 다음 힌트 보기":"읽기 힌트 보기"),a.onclick=()=>{M()&&!e.state._answerReady&&(e.state._readingReviewHintUsed=!0,e.state._readingReviewHintLevel=Math.min(3,(e.state._readingReviewHintLevel||0)+1),O());},a.onkeydown=e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),a.click());};
}
else
a.textContent="읽는 법 확인 버튼으로 정답을 확인해 주세요.",a.onclick=null,a.onkeydown=null,a.removeAttribute("role"),a.removeAttribute("tabindex"),a.removeAttribute("aria-label");if(s("btnSpeaker").style.display=t?"inline-flex":"none",e.state.ttsLocked=!t,s("answerArea").style.display=t?"flex":"none",s("qSubHira").style.display="none",s("qSubMean").textContent=i,s("qSubMean").setAttribute("lang","ja"),s("flashcardCover").textContent="읽는 법 확인",s("flashcardCover").style.display=t?"none":"flex",s("optContainer").style.display="none",s("btnNext").style.display="none",t){
e.state._answerReady=!0;
const t=s("evalContainer");
t.classList.remove("iroha-recall-three"),t.classList.add("anki-eval"),t.setAttribute("aria-hidden","false"),t.style.opacity="1",t.style.visibility="visible",t.style.pointerEvents="auto",t.innerHTML="<button type=\"button\" class=\"btn-eval bg-good\" onclick=\"app.evaluate(4)\" "+(o?"disabled aria-disabled=\"true\"":"")+"><b>혼자 읽었음</b><span>"+(o?"힌트 사용 · 선택 불가":"읽기 오답 해결")+"</span></button><button type=\"button\" class=\"btn-eval bg-hard\" onclick=\"app.evaluate(2)\"><b>힌트가 필요했음</b><span>읽기만 다시 복습</span></button>";
}}
(IROHA_COMMANDS.register(e,"removeWrongNoteItem","feature:139-iroha_backup_delivery.js:195",function(t,s){
if(!IROHA_WRONG_REVIEW_POLICY.basic(this))
return!1;if("word"===t?.type){
const s=E(),r=o(t),a=s.records[r];
if(a){
if("reading"!==t._kanjiCauseFocus){
a.meaning=!1,a.at=Date.now();
const t=IROHA_REVIEW_POLICY.readLegacyReading(),i=IROHA_REVIEW_POLICY.readingRecord(e,r,t);
i&&(i.needsVocab=!1,i.vocabLastAt=a.at,i.vocabLastQuality=4),d([[n.causes,s],...(i?[["jp_kanji_reading_v1",t]]:[])]);
}
if(a.reading||a.meaning)
return!1;
}
}return(j.apply(this,arguments));},undefined,{name:"",length:2}));
IROHA_QUESTION_HOOKS.add("reading-review",{before(){
this.state._readingReviewHintUsed=!1,this.state._readingReviewHintLevel=0;const e=s("qCueHint");e.onkeydown=null,e.removeAttribute("role"),e.removeAttribute("tabindex"),e.removeAttribute("aria-label"),s("screen-study").classList.remove("iroha-reading-review"),s("flashcardCover").textContent="정답 확인",s("qSubMean").removeAttribute("lang");
},after(){
M()?(clearTimeout(this._autoTTSTimer),O()):"meaning"===this.state?.queue?.[this.state.idx]?._kanjiCauseFocus&&(s("qTypeLabel").textContent="뜻 오답 · 단어 뜻 재확인");
}});
IROHA_COMMANDS.extend(e,"revealAnswer","module-05:revealAnswer:55",previous=>function(){
if(!M())
return(previous.apply(this,arguments));O(!0),this.autoTTS?.(260);},{name:"",length:0});
IROHA_GRADE_HOOKS.add("reading-wrong-note",{around(next,args){
let e=args[0];if(!M())
return(next(args));if(4===Number(e)&&this.state._readingReviewHintUsed)
return!1;if(this.isEvaluating||!this.state._answerReady||![2,4].includes(Number(e))||t.status().unsaved||!s("screen-study").classList.contains("active"))
return!1;const r=this.state.queue[this.state.idx],i=o(r),c=E(),l=c.records[i];if(!l)
return!1;try{
const t=IROHA_REVIEW_POLICY.readLegacyReading(),o=IROHA_REVIEW_POLICY.readingRecord(this,i,t),u=Date.now();
if(l.reading=IROHA_WRONG_REVIEW_POLICY.basic(this)?4!==Number(e):!!l.reading||4!==Number(e),l.at=u,o){
const t=4===Number(e),n=t?o.streak+1:0,s=t?[1,3,7,14,30][Math.min(n-1,4)]:1,r=new Date(u);
r.setDate(r.getDate()+s),Object.assign(o,{quality:Number(e),lastAt:u,streak:n,interval:s,nextDate:a(r.getTime()),attempts:o.attempts+1,independent:o.independent+(t?1:0),hinted:o.hinted+(t?0:1),needsVocab:l.meaning,bridgeConfirmedCount:(o.bridgeConfirmedCount||0)+(t?1:0),bridgeCheckAfter:t?null:a(r.getTime()),bridgeHintDate:t?null:a(u)});
}
d([[n.causes,c],["jp_kanji_reading_v1",t]]),4===Number(e)&&this.removeWrongNoteItem(r,"srs"),this.stopAllAudio(),this.state.idx++,this.isEvaluating=!0;
const h=this.state.queue,m=this.state.idx,p=this._studyViewEpoch;
return this._gradeTimer=setTimeout(()=>{this.state.queue===h&&this.state.idx===m&&this._studyViewEpoch===p&&s("screen-study")?.classList.contains("active")&&(this.isEvaluating=!1,this.loadQuestion());},80),!0;
}
catch(e){
return this.isEvaluating=!1,this.showToast("읽기 오답을 저장하지 못했어요. "+e.message,3500),!1;
}}});
C();
let B=!1;
IROHA_BACKUP_VALIDATION.add("causes-and-preferences",function(e,t){const s=e;if(s[n.causes]&&I(JSON.parse(s[n.causes])),s[n.size]){
const e=JSON.parse(s[n.size]);
if(!e||"object"!=typeof e||Array.isArray(e)||e.size&&!["normal","large","xlarge"].includes(e.size))
throw new Error("글자 크기 설정이 올바르지 않습니다.");
}if(s[n.backup]){
const e=JSON.parse(s[n.backup]);
if(!e||![1,2].includes(e.version)||"string"!=typeof e.at||!Number.isFinite(Date.parse(e.at))||2===e.version&&(!["shared","download-requested"].includes(e.status)||"string"!=typeof e.fileName||e.fileName.length>250))
throw new Error("백업 날짜 기록이 올바르지 않습니다.");
}return s;}),window.IROHA_PRODUCT_V35=Object.freeze({render:function(t){if(!B){
B=!0;
try{
f(t);
window.IROHA_HOME_TOTAL?.refresh();
const todayLabel=s("irohaTodayActivity");
if(todayLabel&&!todayLabel.hidden)todayLabel.hidden=true;
}
catch(t){
e.showToast("학습 진행률을 확인해 주세요. "+t.message,3500);
}
finally{
B=!1;
}
}},syncNextTask:f,causes:E}),window.IROHA_BUILD_INFO=Object.freeze({...window.IROHA_BUILD_INFO}),window.addEventListener("iroha-storage-status",()=>{t.status().unsaved||(_(),f(e.getStudySummary()));});
})(),(()=>{
"use strict";
const e=window.app,t=e.exam,n=window.IROHA_FEEDBACK_CONTENT,s=escapeHTML,r=e=>document.getElementById(e),a=()=>t.reviewInventory().some(e=>e.section==="reading"&&e.key===IROHA_STORAGE.getItem("jp_exam_active_unit_v1")),i=(t,n)=>true&&n?furigana(t,n):s(t),o=()=>t.reviewInventory().find(e=>e.key===IROHA_STORAGE.getItem("jp_exam_active_unit_v1"))?.questions||[],c=()=>{const e=new Set(o().map(e=>Number(e.id)));return new Set((t.data.progress.attempted||[]).map(Number).filter(t=>e.has(t)));};
function l(){const e=c(),t=o(),n=t=>({total:t.length,done:t.filter(t=>e.has(Number(t.id))).length});return{practical:n(t.filter(e=>"drill"!==e.kind)),drills:n(t.filter(e=>"drill"===e.kind)),total:t.length,done:e.size};}
(t["readingProgress"]=l);
const d=()=>{const e=l();return`실전 ${e.practical.done}/${e.practical.total}${e.practical.done===e.practical.total?" · 완료":""}${e.drills.total?` · 활용 연습 ${e.drills.done}/${e.drills.total}${e.drills.done===e.drills.total?" · 완료":""}` :""}`;},u=()=>!IROHA_STORAGE.status().unsaved||(e.showToast("저장 상태를 먼저 확인해 주세요.",2500),!1),h=t.makeQOptions;
function m(e){
 const answer=e.kind?(e.kind==='error'?'ABCD'[e.correct]+' · '+e.correction:e.choices?.[e.correct]?.full||e.full):
 e.choices?'ABCD'[e.correct]+'. '+e.full:
 (e.answers||[]).map(value=>value[0]).join(' / ');
 return {answer,translation:String(e.ko||'')};
}
function p(e,n,r,hasReadingSummary=false){
 const selected=n.options[n.selected],correct=selected?.id===e.id;
 const detail=m(e),unsure=!!t.data.wrong?.[String(e.id)]?.unsure;
 const answerKo=window.IROHA_READING_ANSWER_KO?.get(e)||'';
 const reading=a();
 const readingChoices=reading?(window.IROHA_READING_CHOICE_KO?.render(e,undefined,n.options,e.id,selected?.id,hasReadingSummary)||''):'';
 const listening=window.IROHA_LISTENING_CHOICE_KO;
 const answer=reading
   ? (!readingChoices&&!hasReadingSummary?'<div class="reading-answer" lang="ja">'+s(detail.answer)+'</div>':'')
     +(!readingChoices&&detail.translation?'<p class="ko">'+s(detail.translation)+'</p>':'')
     +(!readingChoices&&answerKo&&!hasReadingSummary?'<p class="ko reading-answer-translation">정답 해석 · '+s(answerKo)+'</p>':'')+readingChoices
   : (listening?.transcript(e)||'')+(listening?.render(e,n.options,e.id,selected?.id)||'')+(e.explanationKo?'<p class="ko">'+s(e.explanationKo)+'</p>':'');
 return `<div class="exam-feedback ${correct?'good':'bad'}" role="status">${reading&&answer?'<div class="iroha-reading-detail">'+answer+'</div>':answer}<div class="exam-row-actions">${correct?`<button type="button" class="exam-btn warn" onclick="app.exam.markUnsure(${e.id},this)" ${unsure?'disabled':''}>${unsure?'헷갈림 기록됨':'헷갈렸음'}</button>`:''}<button type="button" class="exam-btn primary reading-next" onclick="app.exam.${r?'nextReview':'nextLesson'}()">${!r&&t._readingRun&&t._readingRun.index+1>=t._readingRun.ids.length?'완료 확인 ✓':'다음 문제'}</button></div></div>`;
}
function g(e){if(a())
return;const n=e?t.review?.current:t.lessonOptions;if(!n?.answered)
return;const s=t.question(e?t.review.rows[t.review.idx]?.id:n.qid),i=r(e?"examReviewFeedback":"examLessonFeedback");s&&i&&(i.innerHTML=p(s,n,e));}
(IROHA_COMMANDS.register(t,"makeQOptions","feature:140-iroha_meaningful_feedback.js:200",function(t){
if(!t?.kind)
return(h.apply(this,arguments));const n=t.choices.map((e,n)=>({id:n===t.correct?t.id:-(10*t.id+n+1),answers:[[e.full,e.reading||""]],choiceIndex:n,full:e.full,reading:e.reading||"",why:e.why}));return{qid:t.id,options:"drill"===t.kind?e.shuffle(n):n,answered:!1,selected:-1};},undefined,{name:"",length:1}));
const f=t.paintReview;
IROHA_COMMANDS.extend(t,"chooseLesson","module-05:chooseLesson:56",previous=>function(t){
if(!a()){
const e=(previous.apply(this,arguments));
return g(!1),e;
}const n=this._readingRun,s=n&&this.question(n.ids[n.index]),r=this.lessonOptions;if(!u()||!s||!r||r.answered||!Number.isInteger(t)||!r.options[t])
return;e.stopAllAudio();const i=r.options[t].id===s.id,l=c();if(l.add(s.id),this.data.progress.attempted=[...l],this.data.progress.index=l.size,this.data.progress.order=[...l,...o().filter(e=>!l.has(e.id)).map(e=>e.id)],!i){
const e=this.data.wrong[String(s.id)]||{count:0};
e.count++,e.last=Date.now(),e.picked=r.options[t].full,this.data.wrong[String(s.id)]=e;
}r.answered=!0,r.selected=t;try{
this.scheduleQuestion(s.id,i?4:1),this.save();
}
catch(t){
e.showToast("독해 기록을 저장하지 못했어요. "+t.message,3e3);
}_(s,r,!1);},{name:"",length:1}),(IROHA_COMMANDS.register(t,"paintReview","feature:140-iroha_meaningful_feedback.js:203",function(e){
if(e?.kind)
return _(e,this.review.current,!0);const t=(f.apply(this,arguments));return g(!0),t;},undefined,{name:"",length:1}));
IROHA_COMMANDS.extend(t,"chooseReview","module-05:chooseReview:57",previous=>function(e){
const t=this.review?.current,n=this.question(this.review?.rows?.[this.review.idx]?.id),s=t?.options?.[e],r=(previous.apply(this,arguments));return t&&!t.answered||n&&s&&s.id!==n.id&&this.data.wrong[String(n.id)]&&(this.data.wrong[String(n.id)].picked=s.full||(s.answers||[]).map(e=>e[0]).join(" / "),this.save()),r;},{name:"",length:1});
const w=t.markUnsure;
function v(e,n,a,o,c){const guard=examAnswerConceal(e),concealStem=!n.answered&&guard.stem,concealChoices=!n.answered&&guard.choices;r("screen-exam").classList.add("exam-reading"),clearTimeout(t._autoAudioTimer),t.setHead("독해 · PART 5~7",e.part),r("examView").innerHTML=`<div class="exam-section-title"><div><small>${s(t.reviewInventory().find(e=>e.key===IROHA_STORAGE.getItem("jp_exam_active_unit_v1"))?.title||"독해")}</small><h2>${s(e.part)}</h2></div><span>${o+1} / ${c}</span></div><section class="exam-question-card reading-question"><div class="exam-q-meta"><span>${s("drill"===e.kind?"지정한 뜻의 활용형을 고르세요.":e.prompt)}</span></div><div class="exam-jp reading-stem" lang="ja">${readingLayoutMarkup(function(e){return e.kind==="blank"?examMaskedFurigana(e,e.full):e.segments?window.IROHA_COMPLETE_SENTENCE_RUBY.render(e,true,concealStem):"drill"===e.kind?s(examDrillPrompt(e)):(concealStem?'<span data-answer-concealed="reading">'+s(e.full)+'</span>':questionFurigana(e.full,e.reading,e.answers?.[0]?.[0]));}(e))}</div>${"error"===e.kind?"<p class=\"reading-label-guide\"></p>":""}<div class="exam-options">${n.options.map((choice,t)=>`<button type="button" class="exam-choice" onclick="app.exam.${a?"chooseReview":"chooseLesson"}(${t})"><b class="reading-letter">${"ABCD"[t]}</b><span class="exam-choice-ja" lang="ja">${examChoiceMarkup(e,choice,()=>readingLayoutMarkup(i(choice.full,choice.reading)),concealChoices)}</span></button>`).join("")}</div><div id="${a?"examReviewFeedback":"examLessonFeedback"}"></div></section>`,n.answered&&_(e,n,a);}
function _(e,t,n){
const correct=t.options[t.selected]?.id===e.id;
const stem=document.querySelector('#screen-exam .reading-stem');
const summary=a()&&stem&&window.IROHA_READING_CHOICE_KO?.resultSummary(e,undefined,correct,m(e).answer,window.IROHA_READING_ANSWER_KO?.get(e),t.options,e.id,t.options[t.selected]?.id);
if(summary){
 stem.closest('.exam-question-card').querySelector('.iroha-reading-result')?.remove();
 r(n?"examReviewFeedback":"examLessonFeedback")?.insertAdjacentHTML('beforebegin',summary);
}
if(isReadingQuestion(e)){
if(stem?.querySelector('[data-answer-concealed]'))stem.innerHTML=readingLayoutMarkup(e.segments?window.IROHA_COMPLETE_SENTENCE_RUBY.render(e,true):i(e.full,e.reading));
document.querySelectorAll('#screen-exam .exam-choice-ja').forEach((node,index)=>{if(node.querySelector('[data-answer-concealed]')){const choice=t.options[index];node.innerHTML=examChoiceMarkup(e,choice,()=>readingLayoutMarkup(i(choice.full,choice.reading)));}});
}const s=t.options[t.selected]?.id===e.id;document.querySelectorAll("#screen-exam .exam-choice").forEach((n,r)=>{n.disabled=!0,t.options[r].id===e.id?n.classList.add("correct"):r!==t.selected||s||n.classList.add("wrong");});const feedback=r(n?"examReviewFeedback":"examLessonFeedback");if(feedback)feedback.innerHTML=p(e,t,n,!!summary);}
function S(e=!1){const n=t._readingRun?.kind||"practical",s=e?"독해 복습 완료":"drills"===n?"활용 연습 완료":"완료",a=e||"drills"===n?d():`독해 · ${escapeHTML(t.reviewInventory().find(e=>e.key===IROHA_STORAGE.getItem("jp_exam_active_unit_v1"))?.title||"독해")}<br>실전 ${l().practical.done}/${l().practical.total}문제를 모두 풀었어요.<br>복습일에 실전 복습으로 다시 나와요.`;r("examView").innerHTML=`<section class="exam-card exam-complete"><div class="mark">✓</div><h2>${s}</h2><p>${a}</p><div class="exam-row-actions" style="margin-top:18px"><button type="button" class="exam-btn" onclick="app.exam.startReading('${n}',true)">처음부터 다시</button><button type="button" class="exam-btn primary" onclick="app.exam.go('hub')">실전 교재로</button></div></section>`;}
(IROHA_COMMANDS.register(t,"markUnsure","feature:140-iroha_meaningful_feedback.js:206",function(t,n){
if(!a())
return(w.apply(this,arguments));if(!u()||!n||n.disabled||!this.question(t))
return;n.disabled=!0,n.textContent="헷갈림 기록됨";const s=this.data.wrong[String(t)]||{count:0};s.count=Math.max(1,s.count),s.last=Date.now(),s.unsure=!0,this.data.wrong[String(t)]=s;try{
this.scheduleQuestion(t,2),this.save(),n.disabled=!0,n.textContent="헷갈림 기록됨";
}
catch(t){
e.showToast(t.message,3e3);
}},undefined,{name:"",length:2})),(t["startReading"]=function(e="practical",t=!1){if(a()||this.selectUnit("reading-i-adj"),!u())
return;const n=o().filter(t=>"all"===e||("drills"===e?"drill"===t.kind:"drill"!==t.kind)),s=c();let r=n.filter(e=>t||!s.has(e.id)).map(e=>e.id);if(!r.length)
return this._readingRun={kind:e,ids:[],index:0},this.lessonOptions=null,void this.go("lesson");this._readingRun={kind:e,ids:r,index:0},this.lessonOptions=null,this.go("lesson");});
IROHA_COMMANDS.extend(t,"renderLesson","module-05:renderLesson:58",previous=>function(){
if(!a()){
r("screen-exam").classList.remove("exam-reading");
const e=(previous.apply(this,arguments));
return g(!1),e;
}if(!this._readingRun){
const e=c();
this._readingRun={kind:"practical",ids:o().filter(t=>"drill"!==t.kind&&!e.has(t.id)).map(e=>e.id),index:0};
}const e=this._readingRun;if(e.index>=e.ids.length)
return S();const t=this.question(e.ids[e.index]);return this.lessonOptions&&this.lessonOptions.qid===t.id||(this.lessonOptions=this.makeQOptions(t)),v(t,this.lessonOptions,!1,e.index,e.ids.length);},{name:"",length:0}),IROHA_COMMANDS.extend(t,"renderReview","module-05:renderReview:59",previous=>function(){
const e=this.review,t=e?.rows?.[e.idx];if(t?.unit)this.activateReviewUnit(t.unit);
if(!a()){
 r("screen-exam").classList.remove("exam-reading");
 const result=previous.apply(this,arguments);
 g(true);
 return result;
}if(!e)
return this.startReview();if(e.idx>=e.rows.length)
return S(!0);const n=this.question(t.id);return n?(e.current||(e.current={...this.makeQOptions(n)}),v(n,e.current,!0,e.idx,e.rows.length)):(e.idx++,this.renderReview());},{name:"",length:0});
const A=t.nextLesson;
(IROHA_COMMANDS.register(t,"nextLesson","feature:140-iroha_meaningful_feedback.js:210",function(){
if(!a())
return(A.apply(this,arguments));this.lessonOptions?.answered&&u()&&this._readingRun&&(this._readingRun.index++,this.lessonOptions=null,this.renderLesson());},undefined,{name:"",length:0}));
const I=t.startLesson;
(IROHA_COMMANDS.register(t,"startLesson","feature:140-iroha_meaningful_feedback.js:212",function(e=!1){
return a()?this.startReading("practical",e):(I.apply(this,arguments));},undefined,{name:"",length:0})),(t["openReadingRules"]=function(){this.go("reading-rules");});
const E=t.render;
(IROHA_COMMANDS.register(t,"render","feature:140-iroha_meaningful_feedback.js:214",function(){
return"reading-rules"===this.view?this.renderReadingRules():(E.apply(this,arguments));},undefined,{name:"",length:0}));
const C=t.renderHub;
(IROHA_COMMANDS.register(t,"renderHub","feature:140-iroha_meaningful_feedback.js:216",function(){
this._readingRun=null;
r("screen-exam").classList.toggle("exam-reading",a());
const result=(C.apply(this,arguments));
if(!a())
return result;
const actions=document.querySelector("#examView .exam-hub-actions"),progress=l(),fresh=this.newWordItems().length;
const metrics=document.querySelectorAll("#examView .exam-metric");
if(metrics[0]){
metrics[0].querySelector("small").textContent="실전 진도";
metrics[0].querySelector("b").textContent=`${progress.practical.done}/${progress.practical.total}`;
}
if(metrics[1])
metrics[1].querySelector("small").textContent="미학습 단어";
if(actions)
actions.innerHTML=`<p class="reading-progress-summary" role="status">${d()}</p>
 <button type="button" class="exam-action ${progress.practical.done===progress.practical.total?"done":"primary"}" onclick="app.exam.startReading('practical')"><i>${progress.practical.done===progress.practical.total?"✓":"→"}</i><b>${progress.practical.done===progress.practical.total?"완료":`실전 ${progress.practical.total}문제`}</b><span>${progress.practical.done}/${progress.practical.total}문제 학습 · ${progress.practical.done===progress.practical.total?"완료 화면 보기":progress.practical.done?"남은 문제 풀기":"실전 시작"}</span></button>
 ${progress.drills.total?`<button type="button" class="exam-action ${progress.drills.done===progress.drills.total?"done":""}" onclick="app.exam.startReading('drills',${progress.drills.done===progress.drills.total})"><i>${progress.drills.done===progress.drills.total?"✓":progress.drills.total}</i><b>활용 연습${progress.drills.done===progress.drills.total?" · 완료":""}</b><span>선택 학습 · ${progress.drills.done}/${progress.drills.total}문항 · ${progress.drills.done===progress.drills.total?"다시 풀기":progress.drills.done?"남은 문제 풀기":"연습 시작"}</span></button>` :""}
 
 <button type="button" class="exam-action" onclick="app.openExamVocab()"><i>□</i><b>단어장</b><span>현재 단원의 단어와 기억 상태</span></button>
 ${fresh?`<button type="button" class="exam-action" onclick="app.startExamNewWords()"><i>＋</i><b>단어 학습 · ${fresh}개</b><span>이 단원의 미학습 단어</span></button>` :""}`;
return result;
},undefined,{name:"",length:0}));
t.speakReadingQuestion=function(id){
 const question=this.question(id);
 if(!question?.kind||!r("screen-exam")?.classList.contains("active"))return;
 return e.media.speak(window.IROHA_READING_CHOICE_KO.readingSentence(question),0.72);
};
const N=t._scheduleQuestionAudio;
(IROHA_COMMANDS.register(t,"_scheduleQuestionAudio","feature:140-iroha_meaningful_feedback.js:218",function(){
if(!a())
return(N.apply(this,arguments));clearTimeout(this._autoAudioTimer);},undefined,{name:"",length:0})),window.IROHA_MEANINGFUL_FEEDBACK={exam:m,version:42};
})(),(()=>{
"use strict";
const e=window.app,t=escapeHTML,n=e=>document.getElementById(e),s=[[/なく[てで]も(?:いい|かまいません)/,"하지 않아도 된다","생략을 허용합니다. 금지나 의무가 아닙니다."],[/(?:なければ|なくては)(?:なら|なり|いけ)/,"해야 한다","생략할 수 없는 의무입니다."],[/[てで]は(?:いけ|だめ)/,"하면 안 된다","행동을 금지합니다."],[/ないで\s*ください/,"하지 말아 달라","행동을 하지 말라는 부탁입니다."],[/[てで]\s*ください/,"해 달라","상대에게 행동을 부탁합니다."],[/[てで]も\s*(?:いい|かまいません)/,"해도 된다","행동을 허용합니다. 해야 한다는 의무가 아닙니다."],[/[ただ]\s*ことが\s*(?:ない|ありません)/,"해 본 적이 없다","지금의 행동이 아니라 경험 유무를 부정합니다."],[/[ただ]\s*ことが\s*(?:ある|あります)/,"해 본 적이 있다","과거 한 번의 사건이 아니라 경험 유무입니다."],[/ことが\s*でき(?:ない|ません)/,"할 수 없다","불가능을 말합니다. 금지와 다릅니다."],[/ことが\s*でき/,"할 수 있다","능력·가능 여부를 말합니다."],[/まだ[\s\S]*[てで]\s*(?:いない|いません)/,"아직 하지 않았다","まだ는 미완료의 단서입니다."],[/前に/,"하기 전에","앞의 행동보다 뒤의 행동이 먼저입니다."],[/後で/,"한 후에","앞의 행동을 끝낸 뒤 뒤의 행동을 합니다."],[/[てで]\s*から/,"하고 나서","행동의 순서입니다. 동시 진행이 아닙니다."],[/ながら/,"하면서","같은 사람이 두 행동을 동시에 합니다."],[/ませんか/,"함께 하자는 권유","부정문 모양이지만 여기서는 권유입니다."],[/かもしれ/,"일지도 모른다","확정이 아니라 가능성을 말합니다."],[/はずが\s*(?:ない|ありません)/,"그럴 리 없다","예상을 부정합니다."],[/そうです|らしい|ようです/,"추측·전언","확인한 사실이라고 단정한 보기와 다릅니다."],[/て\s*もら/,"도움받다","주어가 도움받고 に로 표시한 사람이 행동합니다."],[/て\s*くれ/,"나에게 해 주다","다른 사람이 화자 쪽을 위해 행동합니다."],[/て\s*あげ/,"남에게 해 주다","주어가 다른 사람을 위해 행동합니다."],[/もら/,"받다","주어가 받는 사람입니다."],[/くれ/,"화자 쪽에 주다","다른 사람이 주어이고 화자 쪽이 받습니다."],[/あげ/,"주다","주어가 주는 사람이고 に로 표시한 사람이 받습니다."],[/では\s*ありませんでした/,"아니었다","과거의 사실을 부정합니다."],[/では\s*ありません|じゃない/,"아니다","긍정이 아니라 부정입니다."]];
function r(e,t){const n=String(e||""),s=String(t||"");if(/[가-힣]/.test(n+s))
return{answer:n,chosen:s};let r=0;for(;r<Math.min(n.length,s.length)&&n[r]===s[r];)
r++;let a=0;for(;a<Math.min(n.length-r,s.length-r)&&n[n.length-a-1]===s[s.length-a-1];)
a++;return{answer:n.slice(r,a?n.length-a:void 0)||n,chosen:s.slice(r,a?s.length-a:void 0)||s};}
function a(e){const t=String(e.full||e.q||"");for(const[e,n,r]of s){
const s=e.exec(t);
if(s)
return{clue:s[0],meaning:n,why:r};
}return null;}
function i(e,t,n,s=e.a||e.m||"",i=null){const o=a(e),c=(d=i?.explanation,String(d||"").replace(/다른 자연스러운 번역도 가능합니다\.[\s\S]*/,"").replace(/같은 의미의 다른 한국어 표현도 가능합니다\./,"").trim().split(/(?<=[.!?。])\s+/).slice(0,2).join(" ")),l=r(s,t);var d;if(i){
if(!n&&String(s).includes("→")&&String(t).includes("→")){
const[e,n]=String(s).split("→").map(e=>e.trim()),[r,a]=String(t).split("→").map(e=>e.trim());
return(r===n&&a===e?"주는 사람과 받는 사람을 반대로 잡았습니다. ":r!==e?"선택한 보기의 주는 사람 ‘"+r+"’가 틀립니다. ":"선택한 보기의 받는 사람 ‘"+a+"’가 틀립니다. ")+(c||"문장에서는 "+e+"가 "+n+"에게 줍니다.");
}
return c?n?c:"‘"+t+"’로 판단했지만, "+c:n?"핵심 내용은 ‘"+s+"’입니다.":"선택한 보기의 ‘"+l.chosen+"’가 문장의 ‘"+l.answer+"’.";
}return"reading"===e.vocabType?n?"「"+e.target+"」의 읽기는 "+s+"입니다.":"선택한 읽기 「"+t+"」는 「"+e.target+"」의 읽기 "+s+"와 다릅니다.":o?n?"「"+o.clue+"」는 ‘"+o.meaning+"’입니다.":"선택한 뜻은 ‘"+t+"’입니다. 문장의 「"+o.clue+"」는 ‘"+o.meaning+"’이므로 "+o.why:n?"「"+String(e.target||e.q||"")+"」의 뜻은 ‘"+s+"’입니다.":"「"+String(e.target||e.q||"")+"」는 ‘"+s+"’라는 뜻입니다. 선택한 ‘"+t+"’와는 뜻이 다릅니다.";}
function o(question,selected,correct,answer,context){
 const area=n('answerArea');if(!area)return;
 area.querySelector('.meaningful-feedback')?.remove();
 const ko=String(question?.exampleK||question?.m||question?.a||'');
 const meaning=n('qSubMean');
 if(meaning&&ko&&/[가-힣]/.test(ko)){meaning.textContent=ko;meaning.style.display='';}
 area.style.display='flex';
 n('qCueHint').style.display='none';
 e.fitStudyNoScroll?.();
}
function c(question,correct,selected){
 o(question,selected,correct,question?.a);
}
(e["showMeaningfulFeedback"]=function(e,t,n,s){this.isMockExamActive?.()||o(e,t,n,s);});
const l=e.revealConj;
(IROHA_COMMANDS.register(e,"revealConj","feature:141-iroha_study_feedback.js:220",function(e,t,n){
const s=(l.apply(this,arguments));return c({...e,desc:e.desc||e.formLabel,_gmStage:"형태 만들기"},n,t),s;},undefined,{name:"",length:3}));
const d=e.revealParticle;
(IROHA_COMMANDS.register(e,"revealParticle","feature:141-iroha_study_feedback.js:222",function(question,correct,selected){
 const result=(d.apply(this,arguments));
 const area=n('answerArea');
 area?.querySelector('.meaningful-feedback')?.remove();
 const meaning=n('qSubMean');
 const ko=String(question?.exampleK||question?.m||'');
 if(meaning&&ko&&/[가-힣]/.test(ko)){meaning.textContent=ko;meaning.style.display='';}
 n('qCueHint').style.display='none';
 return result;
},undefined,{name:"",length:3}));
const u=e.revealGrammar;
(IROHA_COMMANDS.register(e,"revealGrammar","feature:141-iroha_study_feedback.js:224",function(e,t,s){
const r=(u.apply(this,arguments));return n("answerArea").querySelector(".gm-feedback")||c(e,s,t),r;},undefined,{name:"",length:3}));
const h=e.selectContextMeaning;
(IROHA_COMMANDS.register(e,"selectContextMeaning","feature:141-iroha_study_feedback.js:226",function(e,t){
const s=this.state?.queue?.[this.state.idx],r=this.state?._answerReady,a=(h.apply(this,arguments));if(!r&&this.state._answerReady&&s?._contextTask){
const t=s._contextTask;
n("qSubMean").textContent=String(s.exampleK||s.m||t.answer||""),n("qSubMean").style.whiteSpace="normal";
}return a;},undefined,{name:"",length:2}));
IROHA_COMMANDS.extend(e,"showQuizAnswer","module-05:showQuizAnswer:60",previous=>function(e,t,n,s){
const r=(previous.apply(this,arguments));return void 0!==t&&o(e,t,n,s||e.a||e.m||""),r;},{name:"",length:4});
IROHA_QUESTION_HOOKS.add("meaningful-feedback",{before(){
n("answerArea")?.querySelector(".meaningful-feedback")?.remove(),n("qSubMean").style.display="";
}});
IROHA_COMMANDS.extend(e,"revealAnswer","module-05:revealAnswer:62",previous=>function(){
const result=previous.apply(this,arguments);
const t=n("iroha-recall-grade-guide");
t&&"정답을 보기 전에 떠올린 정도로 평가하세요."!==t.textContent&&(t.textContent="정답을 보기 전에 떠올린 정도로 평가하세요.");
return result;},{name:"",length:0}),window.IROHA_STUDY_FEEDBACK={model:i,difference:r,expression:a};
})(),(()=>{
"use strict";
const e=window.app,t=e.exam,n=IROHA_STORAGE,s=e=>document.getElementById(e),r=escapeHTML,a={listening:"청해",reading:"독해",basic:"기본 학습",all:"전체"},i=(e,t)=>{const n=String(t);e&&e.textContent!==n&&(e.textContent=n);},o=e=>e.unit+":"+e.id,c=e=>getSRSKey(e,e._qmode||"srs")+("word"===e.type?"|"+(e._kanjiCauseFocus||"meaning"):""),l=()=>!n.status().unsaved||(e.showToast("미저장 기록을 먼저 다시 저장해 주세요.",2500),!1);
let d=null,u=null,h=0;
function m(e,t){return[...new Map(e.map(e=>[t(e),e])).values()];}
function p(e=!1){const n=Date.now(),s=[];for(const r of t.reviewInventory())
for(const[t,a]of Object.entries(r.data.wrong||{})){
const i=r.questions.find(e=>Number(e.id)===Number(t));
if(!(i&&Number(a?.count)>0)||r.section==="reading"&&i.kind==="drill")
continue;
const o=r.data.qSrs?.[t],c=!o||Number(o.next||0)<=n;
e&&!c||s.push({unit:r.key,id:Number(t),section:r.section,title:r.title,q:i,r:o||a,record:a,due:c});
}return m(s,o).sort((e,t)=>Number(e.r.next||0)-Number(t.r.next||0)||o(e).localeCompare(o(t)));}
function g(e){const t="reading"===e,n=t?"rbExamReadingHomeBtn":"rbExamReviewHomeBtn",r=t?"rbExamReadingHome":"rbExamReviewHome";let i=s(n);return i||(i=document.createElement("button"),i.id=n,i.type="button",i.className="rb-task",s("rbExamReviewHomeBtn").after(i)),i.querySelector("#"+r+"Count")||(i.innerHTML="<span class=\"rb-task-state\" id=\""+r+"State\" aria-hidden=\"true\">○</span><span class=\"rb-task-copy\"><b>실전교재("+a[e]+")</b><small id=\""+r+"Sub\"></small></span><strong id=\""+r+"Count\"></strong><i aria-hidden=\"true\">›</i>"),i.setAttribute("onclick","app.openExamReviewHome('"+e+"')"),{button:i,suffix:r};}
function y(r,{section:a=null,wrong:i=!1,push:c=!0}={}){return!!l()&&((r=m(r,o)).length?(e.stopAllAudio(),s("complete-overlay").style.display="none",t.review={rows:r,idx:0,current:null,correct:0,wrong:0,wrongOnly:i,allUnits:!0,originUnit:d?.originUnit||n.getItem("jp_exam_active_unit_v1"),_homeSection:a,_unifiedWrong:i},t.stack=[],t._rbHomeReview=!0,c&&e.pushNav(),e.switchScreen("exam"),t.view="review",t.renderReview(),!0):(e.showToast("지금 복습할 문제가 없어요.",1800),!1));}
(t["homeReviewSections"]=function(e,n){const s={},r=t.reviewInventory(),a=new Map(r.map(e=>[e.key,e.section]));for(const t of["listening","reading"]){
const r=m(e.filter(e=>a.get(e.unit)===t),o),i=(new Set(r.map(o)),n.filter(e=>a.get(e.slice(0,e.lastIndexOf(":")))===t)),c=new Set(p(!0).filter(e=>e.section===t).map(o));
s[t]={all:r.length,assigned:i.length,answered:i.length-r.length,batch:r.length,wrong:r.filter(e=>c.has(o(e))).length};
}return s;}),(e["unifiedWrongSummary"]=function(t=e.getReviewableWrongNoteItems()){const n=m(t,c),s=p(),writing=[],total=Math.max(n.length+s.length+writing.length,S().length);return{ready:n.length+s.length+writing.length,total,normal:n,exam:s,writing,reserved:total-n.length-s.length-writing.length};}),(e["renderExamHome"]=function(n){for(const e of["listening","reading"]){
const t=n[e]||{all:0,wrong:0},r=g(e),o=r.button,c="실전교재("+a[e]+")",l=o.querySelector("b");
l.firstChild?.nodeType===Node.TEXT_NODE?l.firstChild.textContent!==c&&(l.firstChild.textContent=c):i(l,c);
const d=t.all?"오늘 "+t.all+"문제"+(t.wrong?" · 오답 "+t.wrong+"문제 포함":"")+(t.all>t.batch?" · 이번 세트 "+t.batch+"문제":""):"오늘 복습할 "+a[e]+" 문제가 없어요";
i(s(r.suffix+"Sub"),d),i(s(r.suffix+"Count"),t.all||"완료"),i(s(r.suffix+"State"),t.all?"○":"✓"),o.disabled=!t.all,o.classList.toggle("done",!t.all),o.dataset.remaining=String(t.all),o.setAttribute("aria-disabled",String(!t.all)),o.setAttribute("aria-label",c+" · "+d);
}!function(){const n=Date.now(),r=t.reviewInventory().flatMap(e=>Object.values(e.data.qSrs||{})).map(e=>Number(e?.next)).filter(e=>Number.isFinite(e)&&e>n),a=r.length?Math.min(...r):0;a!==h&&(clearTimeout(u),h=a,a&&(u=setTimeout(()=>{h=0,s("screen-zen").classList.contains("active")&&e.renderZenHome();},Math.min(2147483647,Math.max(50,a-n+30)))));}();});
const f=e.startWrongNote;
function w(){const n=d;if(!n)
return;const r=n.basicDone+(t.review?._unifiedWrong?t.review.idx:0);t._unifiedResult={completed:r,scope:n.scope,originUnit:n.originUnit},d=null,t.review=null,t._rbHomeReview=!1,t.stack=[],e.stopAllAudio(),s("complete-overlay").style.display="none",e.switchScreen("exam"),t.view="unified-wrong-complete",t.render();}
(e["_captureWrongSession"]=()=>d===null?null:structuredClone(d)),(e["_restoreWrongSession"]=value=>{d=value===null||value===undefined?null:structuredClone(value);}),(IROHA_COMMANDS.register(e,"startWrongNote","feature:142-iroha_home_review.js:231",function(scope="all"){
if(!l())
return;
const selected=["all","basic","listening","reading"].includes(scope)?scope:"all",summary=this.unifiedWrongSummary(),normal=selected==="all"||selected==="basic"?summary.normal:[],exam=summary.exam.filter(row=>selected==="all"||row.section===selected),writing=[];
if(!normal.length&&!exam.length&&!writing.length)
return this.showToast("남아 있는 오답이 없어요.",2500);
d={scope:selected,phase:normal.length?"basic":"exam",basicDone:0,total:normal.length+exam.length+writing.length,examRows:exam,writingRows:writing,originUnit:n.getItem("jp_exam_active_unit_v1")};
t.review=null;
t._rbHomeReview=false;
if(normal.length){
const result=(f.call(this));
d.total=this.state.queue.length+exam.length+writing.length;
return result;
}
if(exam.length)
return y(exam,{wrong:true});
return this.showToast("남아 있는 오답이 없어요.",1800);
},undefined,{name:"",length:0})),IROHA_COMMANDS.extend(e,"showCompleteScreen","module-05:showCompleteScreen:63",previous=>function(){
if("basic"===d?.phase&&"wrongnote"===this.state.sessionKind&&this.state.idx>=this.state.queue.length&&s("screen-study").classList.contains("active")){
d.basicDone=this.state.idx,d.phase="exam",this.isEvaluating=!1;
const e=new Set(p(!1).map(o)),t=d.examRows.filter(t=>e.has(o(t)));
return t.length?y(t,{wrong:!0,push:!1}):w();
}return(previous.apply(this,arguments));},{name:"",length:0});
IROHA_QUESTION_HOOKS.add("wrong-note-progress",{after(){
"basic"===d?.phase&&"wrongnote"===this.state.sessionKind&&this.state.idx<this.state.queue.length&&i(s("studyProgress"),"통합 오답 · "+(this.state.idx+1)+" / "+d.total);
}});
function S(){const ready=e.getReviewableWrongNoteItems(),readyKeys=new Set(ready.map(c));const raw=n.getItem("jp_kanji_wrong_reasons_v1"),causes=raw?JSON.parse(raw).records||{}:{};const words=e._rbMap(e._rbCombinedWords());const all=e.loadWrongNote().items.filter(row=>IROHA_LEARNING_SCOPE.allowed(row)).map(row=>{const recordKey=e._v17CanonicalKey?.(getSRSKey(row,row._qmode||"srs"))||getSRSKey(row,row._qmode||"srs"),cause=causes[recordKey];return row.type==="word"&&cause?.reading&&!cause.meaning?{...row,_kanjiCauseFocus:"reading"}:row;});for(let index=all.length-1;index>=0;index--)
if(!IROHA_LEARNING_SCOPE.allowed(all[index]))
all.splice(index,1);all.push(...ready);for(const[recordKey,cause]of Object.entries(causes)){
const word=words.get(recordKey);
if(!word)
continue;
for(const focus of["reading","meaning"])
if(cause[focus])
all.push({...word,type:"word",_qmode:"srs",_kanjiCauseFocus:focus});
}return m(all,c).map(row=>({section:"basic",title:row._gmKey?"문법":row._kanjiCauseFocus==="reading"?"읽기 오답":row._kanjiCauseFocus==="meaning"?"뜻 재학습":row.type==="word"?"단어":"기본 학습",text:row.exampleJ||row.full||row.q||"",due:readyKeys.has(c(row))})).concat(p().map(row=>({...row,due:true,text:row.q.full,title:a[row.section]+" · "+row.title,next:row.r.next}))).concat([].map(row=>({...row,due:true})));}
IROHA_COMMANDS.extend(t,"renderReview","module-05:renderReview:65",previous=>function(){
const e=this.review;if(e&&e.idx>=e.rows.length&&(e._unifiedWrong||e._homeSection)){
if(e._unifiedWrong)
return w();
const t=new Map(this.reviewInventory().map(e=>[e.key,e.section])),n=this.allDueQuestions().filter(n=>t.get(n.unit)===e._homeSection).length,r=n?"이번 "+a[e._homeSection]+" 복습 세트 완료":"실전교재("+a[e._homeSection]+") 복습 완료";
return s("screen-exam").classList.remove("exam-reading"),this.setHead("오늘 실전교재 복습",r),void(s("examView").innerHTML="<section class=\"exam-card exam-complete\"><h2>"+r+"</h2><p>맞음 "+e.correct+" · 놓침 "+e.wrong+"</p>"+(n?"<p>오늘 남은 "+a[e._homeSection]+" 복습 "+n+"문제</p>":"")+"<button class=\"exam-btn primary\" onclick=\"app.goHomeDirect()\">홈으로</button></section>");
}const t=(previous.apply(this,arguments));return e?._unifiedWrong&&(this.setHead("통합 오답 복습",a[e.rows[e.idx]?.section||"basic"]+" · 오답 복습"),i(s("examView").querySelector(".exam-section-title > span"),(d?.basicDone||0)+e.idx+1+" / "+(d?.total||e.rows.length))),t;},{name:"",length:0} );
const k=t.render;
(IROHA_COMMANDS.register(t,"render","feature:142-iroha_home_review.js:236",function(){
if("unified-wrong-complete"===this.view){
s("screen-exam").classList.remove("exam-reading"),this.setHead("홈 · 오답 복습","오답 복습");
const t=e.unifiedWrongSummary();
return void(s("examView").innerHTML=`<section class="exam-card exam-complete"><h2>이번 오답 복습 완료</h2><p>이번 세트 ${this._unifiedResult.completed}문제를 확인했어요.</p><p>${t.ready?"지금 복습할 오답 "+t.ready+"개":"지금 복습할 오답을 모두 마쳤어요."}</p><div class="exam-row-actions"><button class="exam-btn primary" onclick="app.goHomeDirect()">홈으로</button></div></section>`);
}return(k.apply(this,arguments));},undefined,{name:"",length:0}));
const I=t.markUnsure;
function E(){if("hub"!==t.view||!t.reviewInventory().some(e=>e.section==="reading"&&e.key===n.getItem("jp_exam_active_unit_v1")))
return;const e=s("examView");e.querySelector(".exam-hero")?.remove();for(const t of["button[onclick=\"app.openExamWrong()\"]","button[onclick=\"app.startExamReview()\"]"])
e.querySelector(t)?.remove();const r=e.querySelector(".exam-book-trigger small");r&&(r.textContent="독해 · PART 5~7");}
(IROHA_COMMANDS.register(t,"markUnsure","feature:142-iroha_home_review.js:238",function(e,t){
if(!l())
return;const n=(I.apply(this,arguments));if(!t?.disabled)
return n;const s=this.data.wrong[String(e)]||{count:0};return s.count=Math.max(1,Number(s.count)||0),s.last=Date.now(),s.unsure=!0,this.data.wrong[String(e)]=s,this.save(),n;},undefined,{name:"",length:2}));
const C=t.renderHub;
(IROHA_COMMANDS.register(t,"renderHub","feature:142-iroha_home_review.js:240",function(){
const e=(C.apply(this,arguments));return E(),requestAnimationFrame(E),e;},undefined,{name:"",length:0}));
for(const s of["goHome","goHomeDirect","goBack"]){
IROHA_COMMANDS.extend(e,s,"module-05:dynamic:67",previous=>function(){
const e=t.review?._homeSection||t.review?._unifiedWrong,s=d?.originUnit||(e?t.review.originUnit:"unified-wrong-complete"===t.view?t._unifiedResult?.originUnit:null);return s&&!n.status().unsaved&&n.getItem("jp_exam_active_unit_v1")!==s&&t.activateReviewUnit(s),d=null,e&&(t.review=null,t._rbHomeReview=!1),(previous.apply(this,arguments));},{name:"",length:0});
}
const N=t.back;
(IROHA_COMMANDS.register(t,"back","feature:142-iroha_home_review.js:243",function(){
return d=null,(N.apply(this,arguments));},undefined,{name:"",length:0})),(e["unifiedWrongState"]=()=>d?{phase:d.phase,total:d.total,scope:d.scope}:null),window.IROHA_HOME_REVIEW={examWrongs:p,recordRows:S,version:43};
})();
const IROHA_INITIAL_HOME=(()=>{
"use strict";
const e=window.app,t=IROHA_STORAGE,n=e.exam,s=window.IROHA_GRAMMAR_CORE,a="jp_practice_question_history_v1",i=864e5,o=20,c=e=>document.getElementById(e),l=e=>[...new Set(e||[])],d=e=>IROHA_IDENTITY.hash(String(e)),u=escapeHTML,h=(e=Date.now())=>{const t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;},m=(e,n)=>{const s=t.getItem(e);return null===s?structuredClone(n):JSON.parse(s);},p=(e,n)=>{const s=JSON.stringify(n);return t.getItem(e)!==s&&t.setItem(e,s),n;},g=()=>!t.status().unsaved||(e.showToast("미저장 기록을 먼저 다시 저장해 주세요.",2500),!1),y=(e,t)=>{const n=new Set(t),s=e.filter(e=>!n.has(e));return{assigned:e.length,answered:e.length-s.length,remaining:s,done:!s.length};},f=e=>"q:"+d(String(e.q||e.full||"").replace(/\s+/g," ").trim()+"|"+String(e.a||e.m||"")+"|"+String(e._gmStage||e.type||""));
let b,w,v,_=null,S=null;
function I(){const e=t.getItem(a);return e===_&&b||(_=e,b=e?JSON.parse(e):{version:1,rows:{}}),b;}
function E(e){return Math.max(Number(I().rows[f(e)]?.at)||0,function(){const e=t.getItem("jp_recent_served_v2");if(e!==S||!w){
S=e,w=new Map;
for(const t of e?JSON.parse(e):[])
w.set(t.key,Math.max(w.get(t.key)||0,Number(t.at)||0));
}return w;}().get(IROHA_IDENTITY.baseKey(e))||0);}
function C(t,n){const s=structuredClone(I());s.rows[f(t)]={at:Date.now(),quality:Number(n)||1},s.rows=Object.fromEntries(Object.entries(s.rows).filter(([,e])=>e.at>=Date.now()-30*i).sort((e,t)=>t[1].at-e[1].at).slice(0,2e3));try{
p(a,s);
}
catch(t){
e.showToast("답변은 반영됐지만 문제 이력을 저장하지 못했어요. 다시 저장을 완료해 주세요.",3e3);
}}
let grammarPlanCache=null;
function N(e,t,n,s,r){
const raw=window.IROHA_STORAGE.getItem("jp_grammar_mastery_daily_v3"),records=JSON.stringify(t),now=Date.now();
if(grammarPlanCache&&grammarPlanCache.concepts===e&&grammarPlanCache.examples===n&&grammarPlanCache.signature===s&&grammarPlanCache.date===r&&grammarPlanCache.records===records&&grammarPlanCache.raw===raw&&now>=grammarPlanCache.at&&now<grammarPlanCache.expires)
return JSON.parse(raw);
const a=raw===null?null:JSON.parse(raw),i=a?.date===r,c=[],u={},h=new Set,g=Date.now(),y=[...e.values()].filter(e=>n(e).length),f=i&&44===a.srsPolicy?l(a.newKeys||[]):[],b=(s,r,o=null)=>{if(h.has(s)||!e.has(s)||!n(e.get(s)).length)
return;const l=e.get(s),d=(t[s]||{}).lastVariant;let m="conj"===l.kind?"형태 만들기":"문장 적용"===d?"활용 오류 고치기":"문장 적용";"new"===r&&"connector"===l.kind&&(m="결합 규칙");const p=i?a.items?.find(e=>e.key===s):null;c.push({key:s,isNew:"new"===r,kind:r,mode:o?.done&&p?.mode||m}),u[s]=o?{...o,total:Math.max(Number(o.done)||0,Number(o.total)||1)}:{done:0,correct:0,total:1},h.add(s);};if(i)
for(const e of a.items||[]){
const t=a.progress?.[e.key];
t?.done&&b(e.key,44===a.srsPolicy?e.kind:e.isNew?"new":"review",t);
}const w=y.filter(e=>t[e.key]&&Number(t[e.key].next||0)<=g).sort((e,n)=>Number(t[n.key].lastQuality<3)-Number(t[e.key].lastQuality<3)||Number(t[e.key].next||0)-Number(t[n.key].next||0)||e.key.localeCompare(n.key));for(const e of w){
if(h.has(e.key))
continue;
const t=i?a.progress?.[e.key]:null;
b(e.key,"review",t?.done&&t.done<t.total?t:null);
}if(i)
for(const e of a.items||[])
!e.isNew||t[e.key]||h.has(e.key)||f.length<o&&!f.includes(e.key)&&f.push(e.key);const v=y.filter(e=>!t[e.key]&&!h.has(e.key)&&!f.includes(e.key)).sort((e,t)=>d(r+"|"+e.key).localeCompare(d(r+"|"+t.key)));for(;f.length<o&&v.length;)
f.push(v.shift().key);for(const e of f)
t[e]&&!h.has(e)||b(e,"new");const _={...(i?a:{}),schema:47,srsPolicy:44,date:r,vocabularySignature:s,items:c,progress:u,newKeys:f,done:c.every(e=>u[e.key].done>=u[e.key].total),createdAt:i&&a.createdAt||g};const result=p("jp_grammar_mastery_daily_v3",IROHA_DAILY_20.grammar(_));
let expires=Infinity;
for(const row of Object.values(t)){const next=Number(row?.next||0);if(next>now)expires=Math.min(expires,next);}
grammarPlanCache={concepts:e,examples:n,signature:s,date:r,records,raw:window.IROHA_STORAGE.getItem("jp_grammar_mastery_daily_v3"),at:now,expires};
return result;}
function T(){return N(s.concepts(),s.records(),s.examples,s.signature(),h());}
function j(e,t=T()){return IROHA_DAILY_20.grammarView(t,e);}
function M(t,n,s,r){const a=e.loadWrongNote().items.filter(e=>e._gmKey===r.key).map(t=>{try{
return e.rehydrateWrongNoteItem(t);
}
catch{
return null;
}}).filter(Boolean),o=new Set(a.map(f));return t.filter(e=>!n.has(f(e))).sort((e,t)=>Number(o.has(f(t)))-Number(o.has(f(e)))||Number(E(e)>Date.now()-7*i)-Number(E(t)>Date.now()-7*i)||E(e)-E(t)||Number(t._gmLevel||0)-Number(e._gmLevel||0)||d(h()+"|"+f(e)).localeCompare(d(h()+"|"+f(t))))[0];}
function L(e,t,n,s){const r="string"==typeof e?c(e):e;if(!r)
return;const a=Array.isArray(n.remaining)?n.remaining.length:n.remaining,i=r.querySelector("b");i?.firstChild?.nodeType===Node.TEXT_NODE?i.firstChild.textContent=t:i&&(i.textContent=t);const o=r.querySelector("small");o&&(o.textContent=s);const l=r.querySelector("strong");l&&(l.textContent=a||(n?.assigned>0&&n?.done?"완료":"없음")),r.dataset.remaining=String(a),r.disabled=!a,r.setAttribute("aria-disabled",String(!a)),r.classList.toggle("done",!a),r.setAttribute("aria-label",t+" · "+s);}
function K(t){const s=document.querySelector("#screen-zen .rb-section[aria-label=\"선택 학습\"] .rb-list");const r=c("rbMasteredCheckBtn");r.classList.remove("rb-task"),r.classList.add("rb-row","srs-optional-row"),r.parentElement!==s&&s.prepend(r),c("rbExtraBtn")?.remove(),L(r,"장기 단어 점검",t.mastered,"기본 20개 · 추가 10개");const a=document.querySelector("#screen-zen .rb-daily-panel h1");a&&(a.textContent="오늘 학습"),function(){let t=document.querySelector("#screen-zen .rb-section[aria-label=\"선택 학습\"]");if("DETAILS"!==t.tagName){
const n=document.createElement("details");
n.className=t.className+" srs-optional-panel",n.setAttribute("aria-label","선택 학습");
const s=document.createElement("summary");
s.className="rb-section-title",s.textContent="선택 학습",n.append(s,t.querySelector(".rb-list")),n.open=!0===m(Y,!1),t.replaceWith(n),t=n,n.addEventListener("toggle",()=>{try{
m(Y,!1)!==n.open&&p(Y,n.open);
}
catch(t){
e.showToast("선택 학습 표시 설정을 저장하지 못했어요. 다시 저장해 주세요.",3e3);
}});
}for(const e of t.querySelectorAll(".rb-list>button")){
e.classList.remove("rb-row"),e.classList.add("rb-task","srs-optional-task");
let t=e.querySelector(".rb-task-state");
t||(t=document.createElement("span"),t.className="rb-task-state",t.setAttribute("aria-hidden","true"),e.prepend(t)),t.textContent=e.disabled?"✓":"○";
}}(),void 0;}
const P=[{key:"review",title:"오늘 복습",actions:[["rbWordReviewBtn","단어 복습","복습일이 된 단어"],["rbExamReviewHomeBtn","청해 복습","복습일이 된 문제"],["rbExamReadingHomeBtn","독해 복습","복습일이 된 문제"],["wrong-review","오답 다시 풀기","어제까지 틀린 문제"],["rbMasteredCheckBtn","졸업 단어 점검","오래 기억하는지 확인"]]},{key:"new",title:"새로 배우기",actions:[["rbNewWordsBtn","신규 단어","신규","first"],["rbExamListeningNewHomeBtn","신규 청해","신규"],["rbExamReadingNewHomeBtn","신규 독해","신규"]]},{key:"extra",title:"추가 학습 (선택)",actions:[["extraWordReview","추가 단어 30개","선택","optional"],["extraMasteredCheck","졸업 단어 추가 점검","선택","optional"],["extraListeningReview","청해 미리 복습","선택","optional"],["extraReadingReview","독해 미리 복습","선택","optional"],["rbExamDrillReviewBtn","활용 연습","선택","optional"]]}];
let homeSummary=null,z,renderCache=null,wrongRefreshAt=null,wrongRefreshTimer;
function basePlan(summary=homeSummary||e.getStudySummary()){if(renderCache?.has("basePlan"))return renderCache.get("basePlan");const result=IROHA_DAILY_PLAN_V2.homePlan(summary,window.IROHA_EVENING_ERRORS?.summary?.());renderCache?.set("basePlan",result);return result;}
function nextHomeAction(){if(window.IROHA_HOME_BOOT_PENDING)
return null;return basePlan().rows.find(row=>row.remaining>0&&!homeActionState(row.id).disabled)?.id||null;}
const homeRunners=Object.freeze({extraMasteredCheck:()=>e.startMasteredCheck(true),extraWordReview:()=>e.startExtra30(),extraListeningReview:()=>e.startExtraExamReview("listening"),extraReadingReview:()=>e.startExtraExamReview("reading"),rbWordReviewBtn:()=>e.startDailyWordReview(),rbNewWordsBtn:()=>e.startDailyNewWords(),rbMasteredCheckBtn:()=>e.startMasteredCheck(),rbExamListeningNewHomeBtn:()=>e.openExamNewHome("listening"),rbExamReviewHomeBtn:()=>e.openExamReviewHome("listening"),rbExamReadingNewHomeBtn:()=>e.openExamNewHome("reading"),rbExamReadingHomeBtn:()=>e.openExamReviewHome("reading"),rbExamDrillReviewBtn:()=>IROHA_DRILL_REVIEW.start(),"wrong-review":()=>e.startWrongNote()});
function remainingCount(status){return Array.isArray(status?.remaining)?status.remaining.length:Number(status?.remaining)||0;}
function homeActionState(id){if(renderCache?.has(id))
return renderCache.get(id);const state=describeHomeAction(id);if(renderCache)
renderCache.set(id,state);return state;}
function scheduleWrongRefresh(at){
 if(wrongRefreshAt===at)return;
 clearTimeout(wrongRefreshTimer);
 wrongRefreshAt=at;
 if(at===null)return;
 wrongRefreshTimer=setTimeout(()=>{
  wrongRefreshAt=null;
  if(c("screen-zen").classList.contains("active"))U();
 },Math.max(0,at-Date.now()+30));
}
function describeHomeAction(id){
const summary=homeSummary||e.getStudySummary();
let status,count=0;
switch(id){
case"extraMasteredCheck":{
 const p=window.IROHA_MASTERED_CHECK?.extraProgress(),base=window.IROHA_MASTERED_CHECK?.progress();count=base?.done?p?.remaining.length||0:0;
 return{id,count,detail:base?.done?"기본 점검 외 선택 학습 · 최대 10개":"기본 점검 완료 후 가능",badge:String(count),disabled:!count};
}
case"extraWordReview":{
 const plan=e._rbEnsurePlan(),rows=e._rbExtraCandidates(plan),remaining=rows.length,eligible=new Set(rows.map(row=>row.key)),pending=(plan.extraKeys||[]).filter(key=>eligible.has(key)).length,count=pending||Math.min(30,remaining);
 return{id,count,remaining,detail:count?remaining>count?"전체 "+remaining+"개 중 이번 분량":"추가로 풀 수 있는 복습":"추가 복습 대상 없음",badge:String(count),disabled:!count};
}
case"extraListeningReview":case"extraReadingReview":{
 const section=id==="extraReadingReview"?"reading":"listening";
 const units=new Map(n.reviewInventory().map(u=>[u.key,u.section]));
 count=IROHA_DAILY_20.filterExamDue(n,n.allDueQuestions(),"extra").filter(row=>units.get(row.unit)===section).length;
 return{id,count,detail:"기본 복습 외 선택 학습",badge:String(count),disabled:!count};
}
case"rbWordReviewBtn":
status=summary.word;
break;
case"rbNewWordsBtn":
status=summary.newlyAdded;
break;
case"rbMasteredCheckBtn":
status=summary.mastered;
break;

case"rbExamListeningNewHomeBtn":
case"rbExamReadingNewHomeBtn":{
const section=id==="rbExamReadingNewHomeBtn"?"reading":"listening";
const fresh=n.reviewInventory().filter(unit=>unit.section===section).reduce((total,unit)=>total+unit.questions.filter(question=>!(section==="reading"&&question.kind==="drill")&&!unit.data.qSrs?.[String(question.id)]).length,0);
const progress=IROHA_DAILY_20.examProgress(n,section,"new");
count=IROHA_DAILY_20.newCount(n,section,fresh);
return{id,count,detail:progress.answered?"오늘 "+progress.answered+"문제 완료":"",badge:String(count),disabled:!count,newCount:count};
}
case"rbExamReviewHomeBtn":
case"rbExamReadingHomeBtn":{
const section=id==="rbExamReadingHomeBtn"?"reading":"listening",due=Number(summary.exam[section]?.all)||0;
const progress=IROHA_DAILY_20.examProgress(n,section,"review");
count=due;
return{id,count,detail:"복습일이 된 교재 문제 · 오늘 "+(summary.exam[section]?.answered||0)+"문제 완료",badge:String(count),disabled:!count,reviewCount:due};
}
case"rbExamDrillReviewBtn":{const drill=window.IROHA_DRILL_REVIEW.status();count=drill.rows.length;return{id,count,detail:"기본 독해와 별도 · 오늘 "+drill.answered+"/15 · 대기 "+drill.waiting+"문제",badge:String(count),disabled:!count};}
case"wrong-review":{
const wrong=e.unifiedWrongSummary();count=wrong.ready;
return{id,count,remaining:count,badge:String(count),
 waiting:wrong.reserved,nextDue:Math.min(wrong.retry?.nextAt??Infinity,wrong.confirmation?.nextAt??Infinity),refreshAt:wrong.refreshAt??null,
 disabled:!count||!IROHA_REVIEW_GATE.allowed()};
}
default:return{id,count:0,detail:"",badge:"0",disabled:true};
}
count=remainingCount(status);
return{id,count,detail:"",badge:String(count),disabled:!count};
}
let homeActionBusy=false;
function runHomeAction(id){
 if(homeActionBusy)return false;
 const state=homeActionState(id);if(state.disabled)return false;
 homeActionBusy=true;
 try{return homeRunners[id]?.();}
 finally{setTimeout(()=>{homeActionBusy=false;},350);}
}
function V(group){return group.actions.filter(action=>action[3]!=="first"||homeActionState(action[0]).count>0);}
function Q(group){if(z?.open)return;U();if(group.key==="wrong")return e.startWrongNote();
if(group.key==="grammar")
return window.IROHA_STUDY_IMPROVEMENTS.openGrammar();/* Only choices that can actually launch are shown. */
if(!z){
z=document.createElement("dialog");
z.id="iroha-home-choices";
z.setAttribute("aria-labelledby","iroha-home-choices-title");
z.innerHTML="<div class=\"home-choices-head\"><h2 id=\"iroha-home-choices-title\"></h2><button type=\"button\" class=\"home-choices-close\" aria-label=\"닫기\">×</button></div><div class=\"home-choices-list\"></div>";
z.querySelector(".home-choices-close").onclick=()=>z.close();
z.addEventListener("click",event=>{if(event.target===z){
const bounds=z.getBoundingClientRect();
if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)
z.close();
}});
document.body.append(z);
}z.querySelector("h2").textContent=group.title;const list=z.querySelector(".home-choices-list");list.replaceChildren();let launching=false;for(const action of V(group).filter(action=>{const state=homeActionState(action[0]);return !state.disabled&&state.count>0})){
const state=homeActionState(action[0]),button=document.createElement("button");
button.type="button";
button.className="home-choice";
button.dataset.source=action[0];
button.disabled=state.disabled;
const copy=document.createElement("span"),title=document.createElement("b"),badge=document.createElement("strong");
title.textContent=state.kind==="vocab"?"뜻 재학습":action[1];
badge.textContent=state.blocked?"대기":state.kind==="practice"?"연습":state.count+"개";
copy.append(title);
const description=state.detail;
if(description){
const detail=document.createElement("small");
(detail.style.display='block',detail.classList.add('iroha-home-action-detail'));
detail.textContent=description;
copy.append(detail);
}
button.append(copy,badge);
button.onclick=()=>{
if(launching||homeActionState(action[0]).disabled)return;
launching=true;
for(const option of list.querySelectorAll("button"))option.disabled=true;
try{window.IROHA_NAV.closeOverlayThen(z.id,()=>runHomeAction(action[0]));}
catch(error){launching=false;for(const option of list.querySelectorAll("button"))option.disabled=homeActionState(option.dataset.source).disabled;e.showToast(String(error?.message||error));}
};
list.append(button);
}if(!list.childElementCount){const message=document.createElement("p");message.textContent="지금 시작할 수 있는 학습이 없어요.";list.append(message);}z.showModal();}
function U(summary){if(window.IROHA_HOME_BOOT_PENDING)
return;if(summary)
homeSummary=summary;const screen=c("screen-zen"),list=screen.querySelector(".rb-daily-panel .rb-task-list");if(!list)
return;renderCache=new Map;try{
screen.classList.add("iroha-grouped-home");
const nextAction=window.IROHA_STORAGE.status().unsaved?null:nextHomeAction(),nextGroup=P.find(group=>group.actions.some(action=>action[0]===nextAction)),goal=c("irohaGoalLabel");
if(goal){const value=window.IROHA_STORAGE.status().unsaved?"기록 저장을 먼저 확인해 주세요":nextGroup?"다음 학습 · "+nextGroup.title:"오늘 준비된 학습을 모두 마쳤어요";if(goal.textContent!==value)goal.textContent=value;}
for(const group of P){
let button=c("homeGroup-"+group.key);
if(!button){
button=document.createElement("button");
button.type="button";
button.id="homeGroup-"+group.key;
button.className="rb-task iroha-home-group";
button.innerHTML="<span class=\"rb-task-state\" aria-hidden=\"true\"></span><span class=\"rb-task-copy\"><b></b></span><strong></strong><i aria-hidden=\"true\">›</i>";
button.onclick=()=>Q(group);
}
const states=V(group).map(action=>({action,state:homeActionState(action[0])})),available=states.filter(row=>!row.state.disabled);
const wrongState=group.key==="wrong"?states.find(r=>r.action[0]==="wrong-review")?.state:null;
const total=group.key==="extra"?0:group.actions.filter(action=>action[3]!=="optional").reduce((n,action)=>{const st=homeActionState(action[0]);return n+(st.disabled?0:Math.max(0,Number(st.remaining??st.count)||0));},0),badge=total?String(total):available.length?"선택":"0";
const recommended=group.actions.some(action=>action[0]===nextAction);
button.classList.toggle("iroha-next-task",recommended);
const disabled=!available.length&&group.key!=="grammar"&&!wrongState?.waiting;
const hidden=disabled;
if(button.disabled!==disabled)button.disabled=disabled;
if(button.hidden!==hidden)button.hidden=hidden;
if(wrongState){
 const value=String(!IROHA_REVIEW_GATE.allowed());if(button.dataset.timeLocked!==value)button.dataset.timeLocked=value;
 scheduleWrongRefresh(wrongState.refreshAt);
}
if(button.dataset.remaining!==String(total))button.dataset.remaining=String(total);
if(button.getAttribute("aria-disabled")!==String(disabled))button.setAttribute("aria-disabled",String(disabled));
button.classList.toggle("done",disabled&&!wrongState?.waiting);
{const node=button.querySelector(".rb-task-state"),value=group.key==="wrong"?"!":disabled?"—":"○";if(node.textContent!==value)node.textContent=value;}
{const node=button.querySelector("b");if(node.textContent!==group.title)node.textContent=group.title;}
button.removeAttribute("aria-describedby");
{const node=button.querySelector("strong"),value=total?total+"개":group.key==="grammar"?"—":badge;if(node.textContent!==value)node.textContent=value;}
{
const copy=button.querySelector(".rb-task-copy");
let detail=copy.querySelector("small");
if(!detail){
detail=document.createElement("small");
copy.append(detail);
}
detail.classList.add("home-count-summary");
const nextDue=!total&&Number.isFinite(wrongState?.nextDue)?window.IROHA_EVENING_ERRORS?.dueLabel(wrongState.nextDue):"";
const text=wrongState?(wrongState.waiting?"복습 대기 "+wrongState.waiting+"문제"+(nextDue?" · "+nextDue+"부터":""):""):group.key==="grammar"&&window.IROHA_STUDY_IMPROVEMENTS?window.IROHA_STUDY_IMPROVEMENTS.grammarStatus():"";
if(detail.hidden!==!text)detail.hidden=!text;
if(detail.textContent!==text)
detail.textContent=text;
}
{const detail=button.querySelector("small")?.textContent;const value=group.title+" "+(total?total+"개":available.length?"선택 학습":"학습 없음")+(detail?" · "+detail.replace(/\n/g," · "):"");if(button.getAttribute("aria-label")!==value)button.setAttribute("aria-label",value);}
if(button.parentElement!==list)
list.append(button);
}
document.dispatchEvent(new Event("iroha-home-updated"));
}
finally{
renderCache=null;
}}
window.IROHA_HOME_ACTIONS=Object.freeze({version:1,state:homeActionState,next:nextHomeAction,run:runHomeAction,basePlan,refresh:U,groups:()=>window.IROHA_HOME_BOOT_PENDING?[]:P.map(group=>({key:group.key,title:group.title,actions:V(group).map(action=>({...homeActionState(action[0]),title:action[1]}))}))});
IROHA_HOME_V17.addView("homeActions",()=>U(e.getStudySummary()));
const Y="jp_home_optional_open_v1";
function Z(){clearTimeout(v);const t=Date.now(),r=new Date;r.setHours(24,0,0,0);const a=[r.getTime(),...Object.values(e.srs.data).map(e=>Number(e.nextReviewDate)),...Object.values(s.records()).map(e=>Number(e.next)),...n.reviewInventory().flatMap(e=>Object.values(e.data.qSrs||{}).map(e=>Number(e.next)))].filter(e=>Number.isFinite(e)&&e>t);v=setTimeout(()=>{c("screen-zen").classList.contains("active")?e.renderZenHome():Z();},Math.min(2147483647,Math.max(50,Math.min(...a)-t+30)));}
window.IROHA_SRS_V44={version:44,contextPlan:function(e,t,n){t.contextPolicyVersion=35;const s=Date.now(),r=[...n.keys()].filter(t=>!!e.srs.data[t]||window.IROHA_CONTEXT_LEVEL(n.get(t))>0),a=new Set(r),i=new Set((t.contextAnswered||[]).filter(e=>a.has(e))),c=44===t.contextSrsPolicy?t.contextReviewKeys||[]:t.contextKeys||[],u=l(t.contextNewKeys||[]).filter(e=>a.has(e)),m=r.filter(t=>!e.srs.data[t]&&!u.includes(t)).sort((e,t)=>d(h()+"|"+e).localeCompare(d(h()+"|"+t)));for(;u.length<o&&m.length;)
u.push(m.shift());const p=r.filter(t=>e.srs.data[t]&&Number(e.srs.data[t].nextReviewDate||0)<=s).sort((t,n)=>{const s=e.srs.data[t],r=e.srs.data[n];return Number(r.lastQuality<3)-Number(s.lastQuality<3)||Number(s.nextReviewDate||0)-Number(r.nextReviewDate||0)||t.localeCompare(n);});for(const t of c){
const n=e.srs.data[t];
a.has(t)&&n&&h(n.lastReviewAt)===h()&&Number(n.nextReviewDate)>s&&i.add(t);
}const g=l(c.filter(e=>i.has(e)&&a.has(e)&&!u.includes(e))),y=p.filter(e=>!u.includes(e));const doneToday=l([...c,...u].filter(e=>i.has(e))),completedReview=doneToday.filter(e=>!u.includes(e)),reviewToday=l([...completedReview,...g,...y]).slice(0,Math.max(20,completedReview.length)),newToday=l([...doneToday.filter(e=>u.includes(e)),...u]).filter(e=>!reviewToday.includes(e)).slice(0,Math.max(20,doneToday.filter(e=>u.includes(e)).length));t.contextReviewKeys=reviewToday,t.contextReviewLimit=20,t.contextReviewWaiting=y.filter(e=>!i.has(e)&&!reviewToday.includes(e)).length,t.contextNewKeys=newToday,t.contextKeys=l([...reviewToday,...newToday]),t.contextAnswered=[...i].filter(e=>t.contextKeys.includes(e));for(const n of newToday){
const r=e.srs.data[n];
r&&Number(r.nextReviewDate)>s&&!t.contextAnswered.includes(n)&&t.contextAnswered.push(n);
}return t.contextDone=t.contextKeys.every(e=>t.contextAnswered.includes(e)),t.contextSrsPolicy=44,t.contextCurriculumVersion=550,t;},grammarPlan:N,masteredPlan:function(t,n){const s=e._todayStr(),r=Date.now(),a=new Date;a.setHours(0,0,0,0),t.history=t.history||{};const c=s=>n.has(s)&&e.srs.isMastered(e.srs.data[s])&&Number(e.srs.data[s].nextReviewDate)>r&&Number(e.srs.data[s].lastReviewAt)<a.getTime()&&r-Number(t.history[s]?.at||0)>=7*i,d=t.date===s,u=d?l(t.answered||[]):[],h=d?(t.keys||[]).filter(e=>u.includes(e)):[],m=(d&&t.keys||[]).filter(e=>!u.includes(e)&&c(e)),g=[...n.keys()].filter(e=>c(e)&&!m.includes(e)&&!h.includes(e)).sort((n,s)=>Number(t.history[n]?.at||0)-Number(t.history[s]?.at||0)||Number(e.srs.data[n].lastReviewAt||0)-Number(e.srs.data[s].lastReviewAt||0)||n.localeCompare(s)),y=l([...h,...m,...g]).slice(0,Math.max(o,h.length));return Object.assign(t,{version:1,srsPolicy:44,date:s,keys:y,answered:u.filter(e=>y.includes(e)),failed:(d&&t.failed||[]).filter(e=>y.includes(e)),shared:(d&&t.shared||[]).filter(e=>y.includes(e))}),p("jp_mastered_word_check_v1",t);},homeSummary:function(t){const n=m("jp_rebuild_daily_plan_v1",{}),s=y(n.contextReviewKeys||[],n.contextAnswered||[]),r=j("review"),i={...t.grammar,totalQuestions:r.assigned,remaining:r.remaining,done:r.done},o=new Set([...t.word.remaining.map(e=>e+"|meaning"),...s.remaining.map(e=>e+"|recall"),...T().items.filter(e=>"review"===e.kind).map(e=>"gm:"+e.key)]),c=e.getReviewableWrongNoteItems().filter(t=>!o.has(t._gmKey?"gm:"+t._gmKey:e.getItemKey(t,"srs")+"|"+("word"===t.type?t._kanjiCauseFocus||"meaning":"recall"))).length;return{...t,context:s,contextNew:y(n.contextNewKeys||[],n.contextAnswered||[]),grammar:i,grammarNew:j("new"),...window.IROHA_REQUIRED_DAY.compute(t)};},fingerprint:f,lastSeen:E,grammarProgress:j};
IROHA_BACKUP_JSON_KEYS.add(a),IROHA_BACKUP_JSON_KEYS.add(Y);
IROHA_BACKUP_VALIDATION.add("practice-history",function(e,t){const n=e;if(void 0!==n[Y]&&"boolean"!=typeof JSON.parse(n[Y]))
throw Error("선택 학습 표시 설정의 형식이 올바르지 않습니다.");if(n[a]){
const e=JSON.parse(n[a]);
if(1!==e.version||!e.rows||"object"!=typeof e.rows||Array.isArray(e.rows)||Object.keys(e.rows).length>2e3||Object.values(e.rows).some(e=>!e||!Number.isFinite(e.at)||![1,2,3,4,5].includes(e.quality)))
throw Error("문제 출제 이력의 형식이 올바르지 않습니다.");
}return n;});
IROHA_GRADE_HOOKS.add("session-day-history",{around(next,args){
let e=args[0];if(["dailynew","dailyword","extra50"].includes(this.state.sessionKind)&&this.state._srsSessionDay&&this.state._srsSessionDay!==h())
return this.stopAllAudio(),this.goHomeDirect(),this.showToast("날짜가 바뀌었어요. 오늘 배정된 학습으로 다시 시작해 주세요.",3e3),!1;const n=this.state.idx,s=this.state.queue?.[n],r=(next(args));return s&&this.state.idx>n&&!t.status().unsaved&&(s._gmKey||["sentence","dialogue"].includes(s.type))&&C(s,e),r;}});
(n["startWrongReview"]=function(){if(!g())
return;const t=Object.entries(this.data.wrong||{}).filter(([e,t])=>t.count>0).map(([e,t])=>({id:Number(e),r:t}));if(!t.length)
return this.review=null,e.showToast("남아 있는 오답이 없어요.",2300);this.review={rows:t,idx:0,current:null,correct:0,wrong:0,wrongOnly:!0},this.go("review");});
IROHA_COMMANDS.extend(e,"renderExamHome","module-05:renderExamHome:70",previous=>function(e){
const t=(previous.apply(this,arguments));for(const t of["listening","reading"]){
const s=n.reviewInventory().filter(e=>e.section===t).reduce((e,n)=>e+n.questions.filter(e=>!("reading"===t&&"drill"===e.kind||(n.data.progress?.attempted||[]).map(Number).includes(Number(e.id)))).length,0),r=c("reading"===t?"rbExamReadingHomeBtn":"rbExamReviewHomeBtn");
!e[t]?.all&&s&&(r.disabled=!1,r.classList.remove("done"),r.setAttribute("aria-disabled","false"),r.querySelector("small").textContent="예정된 복습 없음 · 미학습 "+s+"문제",r.querySelector("strong").textContent="새 학습",r.querySelector(".rb-task-state").textContent="○",r.setAttribute("aria-label",r.querySelector("b").textContent+" · 미학습 "+s+"문제"));
}return t;},{name:"",length:1});


IROHA_HOME_V17.addAfterRender("tasks-and-schedule",function(summary){K(summary);Z();});
return e.renderZenHome();
})();
(window["IROHA_PREPARE_STARTUP"]=()=>{
"use strict";
const app=window.app,storage=window.IROHA_STORAGE,records=window.IROHA_STARTUP_RECORDS,preview=IROHA_SRS_POLICY.preview(app.srs.data);
if(preview.changed){storage.setItem(app.srs.storageKey,JSON.stringify(preview.data));app.srs.data=preview.data;}
if(!records.prepare())return;
// The DB sync module owns archival, apply and retry. Constructor changes stay
// staged until the original DB snapshot is acknowledged by the server.
window.addEventListener('study-startup-migration-status',event=>{
 const error=event.detail?.error;let banner=document.getElementById('iroha-migration-banner');
 if(!error){banner?.remove();return;}
 if(!banner){banner=document.createElement('div');banner.id='iroha-migration-banner';banner.setAttribute('role','alert');const text=document.createElement('span'),retry=document.createElement('button');retry.type='button';retry.textContent='다시 연결';retry.onclick=()=>location.reload();banner.append(text,retry);document.body.prepend(banner);}
 banner.querySelector('span').textContent='DB 기록 준비를 완료하지 못했어요. 기존 기록은 유지됩니다. 자동으로 다시 시도합니다.';
});
const guard=event=>{if(!records.pending()||event.target.closest('#iroha-migration-banner')||!event.target.closest('button,input,select,[role="button"]'))return;event.preventDefault();event.stopImmediatePropagation();app.showToast('DB 기록을 준비하고 있어요. 잠시 후 다시 눌러 주세요.',2000);};
document.addEventListener('click',guard,true);document.addEventListener('change',guard,true);document.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key))guard(event);},true);
});
(()=>{
"use strict";
const app=window.app;
const storage=window.IROHA_STORAGE;
const KEY="jp_study_garden_v1";
const empty=()=>({version:1,days:[],recoveryCount:0,recovered:{}});
const dateKey=(value=Date.now())=>{const date=new Date(value);return`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;};
function validDay(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))
return false;const[year,month,day]=value.split("-").map(Number);const date=new Date(year,month-1,day);return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day;}
function validate(record){if(!record||record.version!==1||!Array.isArray(record.days)||record.days.length>10000||record.days.some(day=>!validDay(day))||new Set(record.days).size!==record.days.length||!Number.isSafeInteger(record.recoveryCount)||record.recoveryCount<0||!record.recovered||typeof record.recovered!=="object"||Array.isArray(record.recovered)||Object.keys(record.recovered).length>2000){
throw new Error("학습 도장 기록 형식이 올바르지 않습니다.");
}for(const[key,value]of Object.entries(record.recovered)){
if(!key||key.length>800||!value||!Number.isFinite(value.at)||value.at<=0||typeof value.label!=="string"||value.label.length>80||typeof value.token!=="string"||value.token.length>50){
throw new Error("이전 학습 기록 형식이 올바르지 않습니다.");
}
}return record;}
const json=(key,fallback)=>{const raw=storage.getItem(key);return raw===null?fallback:JSON.parse(raw);};
let saved=empty();
let historicalDays=new Set;
let historyRevision;
let historyDay="";
let historyReady=false;
let renderedCalendar="";
let error="";
let rendering=false;
let retryQueued=false;
let nesting=0;
const pending=[];
const now=new Date;
let shownMonth=new Date(now.getFullYear(),now.getMonth(),1);
let lastDay=dateKey();
function read(){if(!storage.status().unsaved){
try{
saved=validate(json(KEY,empty()));
error="";
}
catch(cause){
error=cause.message;
}
}return structuredClone(saved);}
function days(record=read()){const list=rawDays(record);return window.IROHA_STAMP_RULE?window.IROHA_STAMP_RULE.filter(list,dateKey()):list;}
function rawDays(record=read()){if(storage.status().unsaved)
return[...new Set([...historicalDays,...record.days])].sort();const today=dateKey();const revision=storage.getItem("iroha_storage_revision_v1");if(historyReady&&historyRevision===revision&&historyDay===today&&!error){
return[...new Set([...historicalDays,...record.days])].sort();
}const found=new Set;let complete=true;const add=timestamp=>{if(Number.isFinite(Number(timestamp))&&Number(timestamp)>0){
const day=dateKey(Number(timestamp));
if(day<=today)
found.add(day);
}};try{
for(const item of Object.values(json(app.srs.storageKey,{})))
add(item.lastReviewAt);
for(const item of Object.values(json("jp_kanji_reading_v1",{records:{}}).records||{}))
add(item.lastAt);
for(const item of Object.values(json("jp_grammar_mastery_srs_v4",{})))
add(item.last);
for(const item of Object.values(json("jp_practice_question_history_v1",{rows:{}}).rows||{}))
add(item.at);
for(const unit of app.exam.reviewInventory()){
for(const item of Object.values(unit.data.qSrs||{}))
add(item.last);
}
}
catch(cause){
complete=false;
error=cause.message;
}if(complete){
historyRevision=revision;
historyDay=today;
historyReady=true;
}
else
historyReady=false;historicalDays=found;return[...new Set([...found,...record.days])].sort();}
function recordSavedDay(){if(storage.status().unsaved)
return;const record=read();if(error)
return;const today=dateKey();if(record.days.includes(today))
return;record.days=[...new Set([...days(record),today])].sort().slice(-10000);if(error)
return;try{
storage.setItem(KEY,JSON.stringify(validate(record)));
if(!storage.status().unsaved){
saved=record;
render();
}
}
catch(cause){
app.showToast("학습 도장을 저장하지 못했어요. "+cause.message,3000);
}}
function questionProof(question,key){return JSON.stringify([json(app.srs.storageKey,{})[key],IROHA_REVIEW_POLICY.readingRecord(app,key,json("jp_kanji_reading_v1",{records:{}})),question?._gmKey?json("jp_grammar_mastery_srs_v4",{})[question._gmKey]:null,json("jp_daily_activity_v1",null)]);}
function questionInfo(question){if(!question)
return null;const rawKey=app.getItemKey(question,question._qmode||"srs");const key=app._v17CanonicalKey?.(rawKey)||rawKey;const proof=()=>questionProof(question,key);return{proof,before:proof(),index:app.state.idx};}
function confirm(info,changed){if(!info||!changed)
return;const after=info.proof();if(after===info.before)
return;if(storage.status().unsaved){
pending.push({proof:info.proof,after,day:dateKey()});
if(pending.length>10)
pending.shift();
}
else
recordSavedDay();}
function track(owner,method,before,after){const original=owner?.[method];if(typeof original!=="function")
return;;if(owner===app&&method==="evaluate")
IROHA_GRADE_HOOKS.add("study-stamps",{around(next,args){
let info=null;const outer=nesting++===0;if(outer&&!storage.status().unsaved){
try{
info=before.call(this,args);
}
catch(_){}
}let result;try{
return result=(next(args));
}
finally{
nesting--;
if(outer&&info){
try{
after.call(this,info,result);
}
catch(cause){
app.showToast("학습 도장 기록을 확인해 주세요. "+cause.message,3000);
}
}
}}});
else
(($workflowBase253)=>{const next=$workflowBase253;
return IROHA_COMMANDS.register(owner,method,"feature:145-iroha_study_stamps.js:252",function(...args){
let info=null;const outer=nesting++===0;if(outer&&!storage.status().unsaved){
try{
info=before.call(this,args);
}
catch(_){}
}let result;try{
return result=(next.apply(this,args));
}
finally{
nesting--;
if(outer&&info){
try{
after.call(this,info,result);
}
catch(cause){
app.showToast("학습 도장 기록을 확인해 주세요. "+cause.message,3000);
}
}
}},$workflowBase253,{name:"",length:0});})(original);}
track(app,"evaluate",function(){return questionInfo(this.state.queue?.[this.state.idx]);},function(info){confirm(info,this.state.idx>info.index);});
for(const method of["chooseLesson","chooseReview"]){
track(app.exam,method,function(args){const state=method==="chooseReview"?this.review?.current:this.lessonOptions;const id=method==="chooseReview"?this.review?.rows?.[this.review.idx]?.id:state?.qid;if(!this.question(id)||!state||state.answered||!state.options?.[args[0]])
return null;const proof=()=>JSON.stringify(this.data.qSrs[String(id)]);return{state,proof,before:proof()};},function(info){confirm(info,info.state.answered===true);});
}
track(app.listening,"answerListening",function(){const state=this.state;const item=state?.queue?.[state.idx];if(!item||state.answered||state.mock)
return null;const info=questionInfo({type:"dialogue",ch:item.ch,q:item.j,h:item.h,a:item.m,_qmode:"srs"});return info&&{...info,state};},function(info){confirm(info,info.state.answered);});
track(app.listening,"nextListening",function(){const state=this.state;const item=state?.queue?.[state.idx];if(!item||!state.mock||!state.answered)
return null;const info=questionInfo({type:"dialogue",ch:item.ch,q:item.j,h:item.h,a:item.m,_qmode:"srs"});return info&&{...info,state,listenIndex:state.idx};},function(info){confirm(info,info.state.idx>info.listenIndex);});
function achievementMetrics(){const words=app._rbCombinedWords(),seen=new Set;let learned=0;for(const item of words){
const key=app.getItemKey(item,"srs");
if(!key||seen.has(key))
continue;
seen.add(key);
if(app.hasWordStudyRecord(key))
learned++;
}const metrics=[{key:"words",label:"학습한 단어",done:learned,total:seen.size,unit:"개"}];const inventory=app.exam.reviewInventory();for(const section of["listening","reading"]){
let total=0,done=0;
for(const unit of inventory.filter(row=>row.section===section)){
const ids=new Set(unit.questions.map(question=>String(question.id)));
total+=ids.size;
for(const id of ids)
if(unit.data.qSrs?.[id])
done++;
}
metrics.push({key:section,label:section==="listening"?"풀어본 청해":"풀어본 독해",done,total,unit:"문제"});
}return metrics;}
function render(){const home=document.querySelector("#screen-zen .rb-home");if(!home||rendering)
return;rendering=true;try{
const today=dateKey();
if(lastDay!==today){
const date=new Date;
shownMonth=new Date(date.getFullYear(),date.getMonth(),1);
lastDay=today;
}
let root=document.getElementById("study-stamps");
if(!root){
root=document.createElement("section");
root.id="study-stamps";
root.setAttribute("aria-label","학습 달력");
const todayCard=home.querySelector(".required-progress");
if(todayCard)todayCard.after(root);else home.prepend(root);
}
const focused=root.contains(document.activeElement)?document.activeElement.dataset.stampNav:null;
const recorded=days();
if(error){
renderedCalendar="";
root.innerHTML="<h2 id=\"study-stamps-title\">학습 도장</h2><p role=\"alert\">"+escapeHTML(error)+" 기록을 확인한 뒤 다시 열어 주세요.</p>";
return;
}
const metrics=achievementMetrics(),calendarOpen=!!root.querySelector("#studyCalendarDetails")?.open;
const remainingText=window.IROHA_STAMP_RULE?.remainingText?.()||"";
const calendarKey=[dateKey(shownMonth),today,JSON.stringify(metrics),remainingText,...recorded].join("|");
if(calendarKey===renderedCalendar&&root.querySelector(".stamp-calendar"))
return;
const stamps=new Set(recorded);
const year=shownMonth.getFullYear(),month=shownMonth.getMonth();
const label=`${year}년 ${month+1}월`;
const prefix=`${year}-${String(month+1).padStart(2,"0")}-`;
const count=recorded.filter(day=>day.startsWith(prefix)).length;
const end=new Date(year,month+1,0).getDate();
const first=shownMonth.getDay();
const cells=[];
for(let slot=0;slot<Math.ceil((first+end) / 7)*7;slot++){
const day=slot-first+1;
if(day<1||day>end){
cells.push("<td class=\"stamp-empty\"></td>");
continue;
}
const key=dateKey(new Date(year,month,day).getTime());
const stamped=stamps.has(key),isToday=key===today;
cells.push(`<td class="stamp-date${stamped?" stamped":""}${isToday?" today":""}"${isToday?" aria-current=\"date\"":""} aria-label="${month+1}월 ${day}일${isToday?", 오늘":""}, ${stamped?"학습 도장":"도장 없음"}"><span class="stamp-day" aria-hidden="true">${day}</span><span class="stamp-mark" aria-hidden="true">${stamped?"✓":""}</span></td>`);
}
let rows="";
for(let index=0;index<cells.length;index+=7)
rows+="<tr>"+cells.slice(index,index+7).join("")+"</tr>";
const current=new Date;
const currentMonth=new Date(current.getFullYear(),current.getMonth(),1);
root.innerHTML=`<details class="study-disclosure" id="studyCalendarDetails"${calendarOpen?" open":""}><summary>학습 달력<span class="calendar-month-count">${shownMonth.getTime()===currentMonth.getTime()?"이번 달":month+1+"월"} ${count}일 학습</span></summary><div class="study-disclosure-body"><div class="stamp-month-nav"><button type="button" data-stamp-nav="prev" aria-label="이전 달">‹</button><h3 aria-live="polite">${label}</h3><button type="button" data-stamp-nav="next" aria-label="다음 달"${shownMonth>=currentMonth?" disabled":""}>›</button></div><table class="stamp-calendar" aria-label="${label} 학습 도장 달력"><thead><tr>${["일","월","화","수","목","금","토"].map(day=>`<th scope="col">${day}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table><div class="stamp-summary">${shownMonth<currentMonth?"<button type=\"button\" data-stamp-nav=\"today\">이번 달로</button>":`<span class="stamp-today-status">${stamps.has(today)?"✓ 오늘 도장 완료":escapeHTML(remainingText||"오늘 도장 미완료")}</span>`}</div></div></details>`;
renderedCalendar=calendarKey;
root.querySelector("[data-stamp-nav=\"prev\"]").onclick=()=>{shownMonth=new Date(year,month-1,1);render();};
root.querySelector("[data-stamp-nav=\"next\"]").onclick=()=>{if(shownMonth<currentMonth){
shownMonth=new Date(year,month+1,1);
render();
}};
const reset=root.querySelector("[data-stamp-nav=\"today\"]");
if(reset)
reset.onclick=()=>{shownMonth=currentMonth;render();};
if(focused)
(root.querySelector(`[data-stamp-nav="${focused}"]:enabled`)||root.querySelector("[data-stamp-nav=\"prev\"]"))?.focus({preventScroll:true});
}
finally{
rendering=false;
}}
IROHA_HOME_V17.addAfterRender("study-stamps",render);
window.addEventListener("iroha-storage-status",()=>{if(storage.status().unsaved||retryQueued)
return;retryQueued=true;queueMicrotask(()=>{retryQueued=false;for(const item of pending.splice(0)){
try{
if(item.day===dateKey()&&item.proof()===item.after)
recordSavedDay();
}
catch(_){}
}render();});});
IROHA_BACKUP_VALIDATION.add("study-stamps",function(snapshot,options){const result=snapshot;if(Object.hasOwn(result,KEY))
validate(JSON.parse(result[KEY]));return result;});
IROHA_BACKUP_JSON_KEYS.add(KEY);
window.IROHA_STUDY_STAMPS=Object.freeze({version:1,key:KEY,read,days,render,validate,recordSavedDay});
render();
})(),(()=>{
"use strict";
const e=window.app,t=e.exam,n=e=>document.getElementById(e),s=e=>null==e?e:structuredClone(e);
let r=!1,a=null,i=!1;
const o=new Map;
e.screenStack.length||0!==e.navDepth||history.replaceState({app:!0,depth:0},"");
const c=e.goHomeDirect;
(IROHA_COMMANDS.register(e,"goHomeDirect","feature:146-iroha_nav.js:254",function(){
const e=(c.apply(this,arguments));return this.screenStack.length||(this.navDepth=0,r=!1,o.clear(),history.replaceState({app:!0,depth:0},"")),e;},undefined,{name:"",length:0}));
const l=()=>document.querySelector(".screen.active")?.id.replace("screen-","");
function d(){return{view:t.view,stack:[...t.stack],review:s(t.review),lessonOptions:s(t.lessonOptions),readingRun:s(t._readingRun),unit:IROHA_STORAGE.getItem("jp_exam_active_unit_v1")};}
function u(e){!IROHA_STORAGE.status().unsaved&&e.unit&&IROHA_STORAGE.getItem("jp_exam_active_unit_v1")!==e.unit&&t.activateReviewUnit(e.unit),t.view=e.view,t.stack=[...e.stack],t.review=s(e.review),t.lessonOptions=s(e.lessonOptions),t._readingRun=s(e.readingRun),t.render();}
function h(e,t=l()){if("exam"===t){
const t=d(),n=e.callback;
e._exam=t,(IROHA_COMMANDS.implement(e,"callback","feature:146-iroha_nav.js:256",()=>{n?.(),u(t);},undefined,{name:"",length:0}));
}return e;}
function m(){o.set(e.navDepth,{screen:l(),exam:"exam"===l()?d():null,stack:[...e.screenStack],queue:e.state.queue,listening:e.listening?.state,mock:e.mockState,modals:["mastered-modal","growth-report-modal","mock-history-modal","complete-overlay"].filter(e=>"flex"===n(e)?.style.display)});}
function p(){for(const t of o.keys())
t>e.navDepth&&o.delete(t);}
function g(t){return!(!t||t.mock&&t.mock!==e.mockState)&&("study"===t.screen?t.queue===e.state.queue&&!!t.queue?.length:"listening"!==t.screen||t.listening===e.listening?.state&&!!t.listening?.queue?.length);}
function y(t,s){e.stopAllAudio();for(const n of[...e.screenStack].reverse())
n._overlay&&!t.stack.includes(n)&&n.callback?.();e.screenStack=[...t.stack],e.navDepth=s;for(const t of e.screenStack)
delete t._closing;e.switchScreen(t.screen),t.exam&&u(t.exam),"zen"===t.screen&&e.renderZenHome();for(const e of["mastered-modal","growth-report-modal","mock-history-modal","complete-overlay"])
n(e)&&(n(e).style.display=t.modals.includes(e)?"flex":"none");e.screenStack.at(-1)?._reopen?.();}
const f=e.pushNav;
(IROHA_COMMANDS.register(e,"pushNav","feature:146-iroha_nav.js:258",function(){
m(),p();const e=l(),t=(f.apply(this,arguments));return h(this.screenStack.at(-1),e),t;},undefined,{name:"",length:0}));
const b=e.goBack;
function w(t,n,s){if(e.screenStack.at(-1)?._overlay===t)
return;e.pushNav();const r=e.screenStack.at(-1);delete r._exam,r._overlay=t,r._reopen=s,(r["callback"]=()=>{i=!0;try{
n();
}
finally{
i=!1;
}const e=r._after||[];delete r._after;for(const t of e)
queueMicrotask(t);});}
function v(t,n){const s=e.screenStack.at(-1);return s?._overlay!==t?(n?.(),Promise.resolve()):new Promise(t=>{(s._after||=[]).push(()=>{n?.(),t();}),s._closing||(s._closing=!0,e.goBack());});}
(IROHA_COMMANDS.register(e,"goBack","feature:146-iroha_nav.js:260",function(){
if(!r)
return this.navDepth>0&&(r=!0,setTimeout(()=>{r=!1;},1e3)),(b.apply(this,arguments));},undefined,{name:"",length:0})),window.IROHA_NAV=Object.freeze({version:1,closeOverlayThen:v}),(e["_handleHistoryNavigation"]=t=>{if(r=!1,e._suppressNextPopstate)
return;const n=e.navDepth,s=Math.max(0,Number(t.state?.depth)||0);if(m(),!a&&s>n){
t.stopImmediatePropagation();
const e=o.get(s);
return g(e)?y(e,s):history.replaceState({app:!0,depth:n},""),!0;
}if(!a&&s<n&&!e.mockState){
const r=o.get(s),a="exam"===l()&&"exam"===r?.screen&&!e.screenStack.at(-1)?._overlay;
if((n-s>1||a)&&g(r))
return t.stopImmediatePropagation(),y(r,s),!0;
}const i=e.screenStack.at(-1);if(a){
t.stopImmediatePropagation();
const n=a;
return a=null,e.screenStack.splice(n.index),e.navDepth=Math.max(0,Number(t.state?.depth)||0),e.stopAllAudio(),e.switchScreen(n.frame.screen),n.frame.callback?.(),!0;
}return!!i?._overlay&&(t.stopImmediatePropagation(),e.stopAllAudio(),e.screenStack.pop(),e.navDepth=Math.max(0,Number(t.state?.depth)||0),i.callback?.(),!0);});
const _=t.go;
(IROHA_COMMANDS.register(t,"go","feature:146-iroha_nav.js:262",function(t){
if("exam"===l()&&this.view!==t){
if("hub"===t&&function(){const t=e.screenStack.findLastIndex(e=>"exam"===e.screen&&"hub"===e._exam?.view);if(t<0)
return!1;const n=e.screenStack.length-t;return a={index:t,frame:e.screenStack[t]},r=!0,e.stopAllAudio(),history.go(-n),!0;}())
return;
e.pushNav();
}return(_.apply(this,arguments));},undefined,{name:"",length:1})),(t["back"]=function(){return e.goBack();}),(e["examBack"]=function(){return t.back();}),(e["backFromLibrary"]=function(){return n("libChapterDrawerOverlay")?.classList.contains("open")?this.closeLibChapterDrawer():this.goBack();});
const S=e.openSettings;
(IROHA_COMMANDS.register(e,"openSettings","feature:146-iroha_nav.js:264",function(){
m(),p();const e=l(),t=this.screenStack.length,n=(S.apply(this,arguments));return this.screenStack.length===t&&this.screenStack.push(h({screen:e},e)),n;},undefined,{name:"",length:0}));
const x=HTMLDialogElement.prototype.showModal,k=HTMLDialogElement.prototype.close;
(IROHA_COMMANDS.register(HTMLDialogElement.prototype,"showModal","feature:146-iroha_nav.js:266",function(){
const e=(x.apply(this,arguments));if(["iroha-home-choices"].includes(this.id)){
const e=this;
w(this.id,()=>{e.open&&k.call(e);},()=>{e.open||x.call(e);}),this.dataset.navReady||(this.dataset.navReady="1",this.addEventListener("cancel",e=>{e.preventDefault(),v(this.id);}));
}return e;},undefined,{name:"",length:0})),(IROHA_COMMANDS.register(HTMLDialogElement.prototype,"close","feature:146-iroha_nav.js:268",function(){
return!i&&this.open&&e.screenStack.at(-1)?._overlay===this.id?v(this.id):(k.apply(this,arguments));},undefined,{name:"",length:0}));
const A=t.openTextbookPicker,I=t.closeTextbookPicker;
(IROHA_COMMANDS.register(t,"openTextbookPicker","feature:146-iroha_nav.js:270",function(){
const e=(A.apply(this,arguments));return w("textbookPicker",()=>I.call(this),()=>A.call(this)),e;},undefined,{name:"",length:0})),(IROHA_COMMANDS.register(t,"closeTextbookPicker","feature:146-iroha_nav.js:272",function(){
return i||"textbookPicker"!==e.screenStack.at(-1)?._overlay?(I.apply(this,arguments)):v("textbookPicker");},undefined,{name:"",length:0})),n("textbookPicker").addEventListener("click",e=>{const n=e.target.closest("[data-unit]");if(!n)
return;e.preventDefault(),e.stopImmediatePropagation();const s=n.dataset.unit;v("textbookPicker",()=>{t.selectUnit(s),document.querySelector(".exam-book-trigger")?.focus();});},!0);
const E=e.openLibChapterDrawer,C=e.closeLibChapterDrawer;
(IROHA_COMMANDS.register(e,"openLibChapterDrawer","feature:146-iroha_nav.js:274",function(){
const e=(E.apply(this,arguments));return w("libChapterDrawerOverlay",()=>C.call(this),()=>E.call(this)),e;},undefined,{name:"",length:0})),(IROHA_COMMANDS.register(e,"closeLibChapterDrawer","feature:146-iroha_nav.js:276",function(){
return i||"libChapterDrawerOverlay"!==e.screenStack.at(-1)?._overlay?(C.apply(this,arguments)):v("libChapterDrawerOverlay");},undefined,{name:"",length:0}));
const N=e.openNavDrawer,T=e.closeNavDrawer;
(IROHA_COMMANDS.register(e,"openNavDrawer","feature:146-iroha_nav.js:278",function(){
const e=(N.apply(this,arguments));return w("irohaMenuDrawer",()=>T.call(this,!0),()=>N.call(this)),e;},undefined,{name:"",length:0})),(IROHA_COMMANDS.register(e,"closeNavDrawer","feature:146-iroha_nav.js:280",function(t){
return i||!1===t||"irohaMenuDrawer"!==e.screenStack.at(-1)?._overlay?(T.apply(this,arguments)):v("irohaMenuDrawer");},undefined,{name:"",length:1}));
for(const t of["switchTab","openSettings"]){
IROHA_COMMANDS.extend(e,t,"module-05:dynamic:71",previous=>function(...t){
return"irohaMenuDrawer"===e.screenStack.at(-1)?._overlay?v("irohaMenuDrawer",()=>previous.apply(this,t)):(previous.apply(this,t));},{name:"",length:0});
}
document.body.classList.add("iroha-modern");
})(),(()=>{const e=window.app,t=window.IROHA_STORAGE,s=e=>["IROHAStorageError","IROHAConflictError","QuotaExceededError","SecurityError"].includes(e.name),r=t=>(e.showToast("학습 기록을 다시 저장한 뒤 계속해 주세요. "+t.message,3500),!1);for(const n of["chooseLesson","chooseReview","markUnsure"]){
IROHA_COMMANDS.extend(e.exam,n,"module-05:dynamic:72",previous=>function(...e){
const i="chooseReview"===n?this.review?.current:this.lessonOptions,o=i?.answered,c="markUnsure"===n?e[1]:null;if("markUnsure"===n&&(c?.disabled||this.data.wrong?.[String(e[0])]?.unsure))
return c&&(c.disabled=!0,c.textContent="헷갈림 기록됨"),!1;try{
return t.grade(()=>previous.apply(this,e),()=>"markUnsure"===n?!!c?.disabled:!o&&!!i?.answered);
}
catch(e){
if(!s(e))
throw e;
return ("markUnsure"!==n&&window.__studySyncReadingSaveFailed?.())?!1:r(e);
}},{name:"",length:0});
}IROHA_GRADE_HOOKS.add("atomic-save",{around(next,e){
const a=this.state.queue,i=this.state.idx;try{
return t.grade(()=>next(e),()=>this.state.queue===a&&this.state.idx>i);
}
catch(e){
if(!s(e))
throw e;
return this.isEvaluating=!1,r(e);
}}});})(),window.IROHA_BUILD_INFO=Object.freeze({...window.IROHA_BUILD_INFO});
(()=>{
"use strict";
const e=window.app,t=e?.media;
if(!t)
return;
let n,o,i,r,a,l,s,c=0,u=null,d=null,p=0,h=null;
let retry=null;
const b=()=>document.querySelector(".screen.active"),m=e=>!!e?.isConnected&&!e.disabled&&!e.closest("[hidden],[inert]")&&e.getClientRects().length&&"hidden"!==getComputedStyle(e).visibility,y=e=>e&&!e.closest("#irohaSpeechPanel")&&(e.matches(".voice-preview,.iroha-speech-text,#krAudioHint,.exam-audio,.evening-audio,.word-review-audio,.iroha-photo3-all-audio,.iroha-photo3-play,.listen-play,#btnSpeaker,.iroha-listening-choice-audio,[data-reading-audio]")||/(?:\.speak(?:Choice|Question)?\(|\.playCurrentTTS\(|\.playListening\()/i.test(e.getAttribute("onclick")||""));
function f(){return[...(b()?.querySelectorAll("button,[role=\"button\"]")||[])].filter(e=>y(e)&&m(e));}
function g(){if(!u)
return;const{el:e,html:t,label:n,title:o,pressed:i}=u;u.button&&(e.innerHTML=t);for(const[t,r]of[["aria-label",n],["title",o],["aria-pressed",i]])
null===r?e.removeAttribute(t):e.setAttribute(t,r);e.classList.remove("iroha-audio-active"),delete e.dataset.audioAction,u=null,window.IROHA_SHARED_UI?.syncAudio?.(e);}
function A(){const e=b(),t=f();return h?.control&&m(h.control)&&e.contains(h.control)?h.control:d&&Date.now()-p<250&&m(d)&&e.contains(d)?d:u?.el&&m(u.el)&&e.contains(u.el)?u.el:t.find(e=>e.matches(".iroha-photo3-all-audio,.exam-audio,#btnSpeaker,.listen-play,.word-review-audio,.voice-preview,#krAudioHint"))||t[0];}
function contentSpeechButton(button){
return button.matches(".iroha-speech-text,.ui-speech-text,.chat-ja,.lib-sentence-ja,.lib-vocab-word,.exam-vocab-word");
}
function S(e){return e&&u?.el!==e?(g(),u={el:e,button:"BUTTON"===e.tagName&&!contentSpeechButton(e),html:e.innerHTML,label:e.getAttribute("aria-label"),title:e.getAttribute("title"),pressed:e.getAttribute("aria-pressed"),id:e.id,handler:e.getAttribute("onclick")},u.button&&(e.textContent=/^[▶►▷▸]$/.test(e.textContent.trim())?"■":"■ 음성 정지"),e.setAttribute("aria-label",contentSpeechButton(e)?(u.label||"일본어 듣기").replace(/^일본어 듣기/,"음성 정지"):"음성 정지"),e.setAttribute("title","누르면 음성 재생을 멈춰요"),e.setAttribute("aria-pressed","true"),e.classList.add("iroha-audio-active"),e.dataset.audioAction="stop",window.IROHA_SHARED_UI?.syncAudio?.(e),!0):!!e;}
function clearWordRetry(){
 if(!retry)return;
 const {button,label}=retry;
 retry=null;
 delete button.dataset.speechRetry;
 if(label===null)button.removeAttribute('aria-label');else button.setAttribute('aria-label',label);
 window.IROHA_SHARED_UI?.syncAudio(button);
}
function showWordRetry(reason){
 const button=u?.el;
 if(!button?.matches('#btnSpeaker,.word-review-audio')||['unsupported','voice-unavailable'].includes(reason))return false;
 if(button.id==='btnSpeaker'&&e.state?.queue?.[e.state.idx]?.type!=='word')return false;
 g();
 retry={button,label:button.getAttribute('aria-label')};
 button.dataset.speechRetry='true';
 button.setAttribute('aria-label','다시 듣기');
 window.IROHA_SHARED_UI?.syncAudio(button);
 if(n)n.hidden=true;
 return true;
}
function v(){c++,clearTimeout(s),n&&(n.hidden=!0),g(),clearWordRetry(),l=null;}
function k(s,c=""){if(s==='error'&&showWordRetry(c))return;"error"!==s&&S(A())?n&&(n.hidden=!0):("error"===s&&g(),function(){const s=b();if(!s)
return!1;if(n||(n=document.createElement("section"),n.id="irohaSpeechPanel",n.className="iroha-speech-panel",n.setAttribute("aria-label","음성 재생 제어"),n.innerHTML="<p id=\"irohaSpeechFeedback\" role=\"status\" aria-live=\"polite\"></p><div class=\"iroha-speech-actions\"><button type=\"button\" id=\"irohaSpeechStop\">■ 멈춤</button><button type=\"button\" id=\"irohaSpeechRetry\">▶ 다시 듣기</button><button type=\"button\" id=\"irohaSpeechSettings\">음성 설정</button></div>",o=n.querySelector("p"),i=n.querySelector("#irohaSpeechStop"),r=n.querySelector("#irohaSpeechRetry"),a=n.querySelector("#irohaSpeechSettings"),i.onclick=()=>e.stopAllAudio(),r.onclick=()=>{const e=l;e&&e.screen===b()&&t.speak(e.text,e.rate);},a.onclick=()=>{e.stopAllAudio(),"screen-settings"!==b()?.id&&e.openSettings(),e.selectSettingsPanel("audio"),document.getElementById("jaVoiceSelect")?.focus();}),!s.contains(n)){
const e=s.querySelector("main.study-box,.word-review-card");
if(e){
const t=e.querySelector(".rb-study-meta");
t?t.after(n):e.prepend(n);
}
else
"screen-exam"===s.id?s.querySelector(".exam-head").after(n):"screen-library"===s.id?s.querySelector(".lib-sticky").append(n):"screen-settings"===s.id?s.querySelector(".header").after(n):(s.querySelector("main")||s).append(n);
}return n.hidden=!1,!0;}()&&(n.dataset.state=s,i.hidden="error"===s,r.hidden="error"!==s||["unsupported","voice-unavailable"].includes(c),a.hidden="error"!==s,o.hidden="error"!==s,o.textContent="error"!==s?"":"unsupported"===c?"이 브라우저는 음성 재생을 지원하지 않아요. 음성 설정에서 안내를 확인해 주세요.":"voice-unavailable"===c?"일본어 음성을 찾지 못했어요. 음성 설정에서 추가 방법을 확인해 주세요.":"not-allowed"===c?"음성 재생이 허용되지 않았어요. ‘다시 듣기’를 직접 눌러 주세요.":"timeout"===c?"음성의 응답이 늦어 재생을 중지했어요. 다시 듣기를 눌러 주세요.":"음성을 재생하지 못했어요. 다시 듣기 또는 음성 설정을 확인해 주세요."));}
document.addEventListener("click",t=>{const n=t.target.closest?.("button,[role=\"button\"]");if(y(n)){
if("stop"===n.dataset.audioAction)
return t.preventDefault(),t.stopImmediatePropagation(),void e.stopAllAudio();
d=n,p=Date.now();
}},!0);
window.IROHA_SPEECH_CONTROLS=Object.freeze({hold(control){const token={control:control||A()};h=token;S(token.control);return()=>{if(h===token){
h=null;
v();
}};}});
const q=t.speak,x=t.stop;
(IROHA_COMMANDS.register(t,"speak","feature:149-iroha_speech_controls.js:285",function(e,t){
const n=++c,screen=b();let o;
const isListening=screen?.id==="screen-listening"||screen?.id==="screen-exam"&&!screen.classList.contains("exam-reading");
const releaseWakeLock=e&&isListening?window.IROHA_LISTENING_WAKE_LOCK?.hold():null;
clearTimeout(s),clearWordRetry(),l={text:e,rate:t,screen},!document.hidden&&e&&k("playing");try{
o=(q.apply(this,arguments));
}
catch{
o={ok:!1,reason:"exception"};
}return Promise.resolve(o).then(e=>(n!==c||(e?.ok?h?k("playing"):v():["superseded","stopped","hidden","inactive","empty","locked"].includes(e?.reason)?v():k("error",e?.reason||"error")),e)).finally(()=>releaseWakeLock?.());},undefined,{name:"",length:2})),(IROHA_COMMANDS.register(t,"stop","feature:149-iroha_speech_controls.js:287",function(){
return h=null,v(),(x.apply(this,arguments));},undefined,{name:"",length:0}));
const w=e.exam?.speakQuestion;
function E(){const e=b();if(!e)
return;const t=e.querySelector("#libVocabSearch");t&&!t.getAttribute("aria-label")&&t.setAttribute("aria-label","단어와 뜻 검색"),e.querySelectorAll(".notranslate[onclick*=\"media.speak\"]").forEach(e=>{if("BUTTON"!==e.tagName&&"1"!==e.dataset.speechKeyboard&&(e.dataset.speechKeyboard="1",e.classList.add("iroha-speech-text"),e.setAttribute("role","button"),e.tabIndex=0,!e.hasAttribute("aria-label"))){
const t=e.cloneNode(!0);
t.querySelectorAll("rt,rp").forEach(e=>e.remove()),e.setAttribute("aria-label","일본어 듣기 · "+t.textContent.trim());
}}),e.querySelectorAll(".q-main,.exam-jp,.exam-choice-ja,.lib-word-main,.lib-sentence-ja,.chat-ja").forEach(e=>{"ja"!==e.getAttribute("lang")&&e.setAttribute("lang","ja");}),e.querySelectorAll(".iroha-settings-tab").forEach(e=>{const t=e.dataset.settingsPanel;e.id="iroha-settings-tab-"+t,e.setAttribute("aria-controls","iroha-settings-panel-"+t),document.getElementById("iroha-settings-panel-"+t)?.setAttribute("aria-labelledby",e.id);});}
w&&((IROHA_COMMANDS.register(e.exam,"speakQuestion","feature:149-iroha_speech_controls.js:289",function(e){
if("photo3"!==IROHA_STORAGE.getItem("jp_exam_active_unit_v1"))
return(w.apply(this,arguments));const t={control:A()};let o;h=t;try{
o=(w.apply(this,arguments));
}
catch(e){
throw h===t&&(h=null,v()),e;
}return Promise.resolve(o).finally(()=>{h===t&&(h=null,"error"!==n?.dataset.state||n.hidden?v():g());});},undefined,{name:"",length:1}))),document.addEventListener("keydown",e=>{const t=e.target.closest?.(".iroha-speech-text");t&&["Enter"," "].includes(e.key)&&!e.repeat&&(e.preventDefault(),t.click());});
let L=!1;
const C=()=>{L||(L=!0,requestAnimationFrame(()=>{L=!1,E(),function(){if(!u||u.el.isConnected&&b()?.contains(u.el))
return;const{id:e,handler:n}=u,o=f().find(t=>e?t.id===e:n&&t.getAttribute("onclick")===n);g(),(t._speechFinish||h)&&S(o||A());}();}));};
const screenObserver=new MutationObserver(C);
screenObserver.observe(document.querySelector(".app-container")||document.body,{childList:!0,subtree:!0});
document.querySelectorAll(".screen").forEach(e=>{screenObserver.observe(e,{attributes:!0,attributeFilter:["class"]});});
E();
const T=[["irohaMenuDrawer","메뉴"],["libChapterDrawerOverlay","학습 자료의 장 선택"]].map(([e,t])=>{const n=document.getElementById(e);return n?(n.setAttribute("role","dialog"),n.setAttribute("aria-modal","true"),n.hasAttribute("aria-labelledby")||n.setAttribute("aria-label",t),{el:n,open:!1,origin:null}):null;}).filter(Boolean),O=e=>[...e.querySelectorAll("button,a[href],input,select,[tabindex=\"0\"]")].filter(e=>!e.disabled&&!e.closest("[hidden]")&&e.getClientRects().length&&"hidden"!==getComputedStyle(e).visibility);
function j(){for(const e of T){
const t=e.el.classList.contains("open");
e.el.inert=!t,t&&!e.open?(e.origin=document.activeElement,e.open=!0):!t&&e.open&&(e.open=!1,e.el.contains(document.activeElement)&&e.origin?.isConnected&&e.origin.focus({preventScroll:!0})),t&&!e.el.contains(document.activeElement)&&requestAnimationFrame(()=>{e.el.classList.contains("open")&&!e.el.contains(document.activeElement)&&O(e.el)[0]?.focus();});
}}
if(T.length){
const drawerObserver=new MutationObserver(j);
for(const e of T)
drawerObserver.observe(e.el,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class"]});
}
j(),document.addEventListener("keydown",e=>{if("Tab"!==e.key||e.ctrlKey||e.altKey||e.metaKey||document.querySelector("dialog[open]"))
return;const t=T.findLast(e=>e.el.classList.contains("open"));if(!t)
return;const n=O(t.el),o=n.indexOf(document.activeElement);n.length&&(o<0||!e.shiftKey&&o===n.length-1||e.shiftKey&&0===o)&&(e.preventDefault(),n[e.shiftKey?n.length-1:0].focus());});
})();