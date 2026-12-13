
window.IROHA_COMMANDS=(()=>{
'use strict';
// Features change an app method by wrapping the method that was there before.
// - register(owner,key,label,method,previous,signature) puts method in place.
//   The feature keeps its own reference to the earlier method and calls it.
// - extend(owner,key,label,previous=>method,signature) reads the current
//   method, hands it to the factory, and puts the returned method in place.
// - implement(...) is register for a method that should stay the function
//   itself (for example an async function), not a wrapper around it.
// - describe(method) lists the labels from the outermost wrapper inwards.
// A method set on the prototype and later wrapped on an instance stays on the
// right object: install keeps instance and prototype values apart.
const nodes=new WeakMap(),owners=new WeakMap();
function callable(node,signature=node.stage){
const stage=node.stage;
const method=node.normal?new Proxy(stage,{apply(_target,receiver,args){return Reflect.apply(stage,receiver,args);}}):function(...args){return Reflect.apply(stage,this,args);};
Object.defineProperties(method,{name:{value:signature.name??'',configurable:true},length:{value:signature.length??0,configurable:true}});
nodes.set(method,node);return method;
}
function bind(fn,receiver,...leading){
const bound=Function.prototype.bind.call(fn,receiver,...leading);
if(nodes.has(fn))nodes.set(bound,{previous:fn,label:'bound-command'});
return bound;
}
function managed(owner,key){
const entry=owners.get(owner)?.get(key),descriptor=entry&&Object.getOwnPropertyDescriptor(owner,key);
return entry&&descriptor?.get===entry.get?entry:null;
}
function install(owner,key,initial){
const old=managed(owner,key);if(old)return old;
const descriptor=Object.getOwnPropertyDescriptor(owner,key);
if(descriptor&&(descriptor.get||descriptor.set||!descriptor.configurable||!descriptor.writable))return null;
if(!descriptor)for(let p=Object.getPrototypeOf(owner);p;p=Object.getPrototypeOf(p)){
const inherited=Object.getOwnPropertyDescriptor(p,key);if(!inherited)continue;
if(!managed(p,key)&&(inherited.get||inherited.set||!inherited.writable))return null;break;
}
const entry={value:initial,get:null};entry.get=()=>entry.value;
Object.defineProperty(owner,key,{enumerable:descriptor?.enumerable??true,configurable:true,get:entry.get,set(value){
if(this===owner)entry.value=value;
else{const own=install(this,key,value);if(own)own.value=value;else Object.defineProperty(this,key,{value,writable:true,configurable:true,enumerable:true});}
}});
let table=owners.get(owner);if(!table)owners.set(owner,table=new Map());table.set(key,entry);return entry;
}
function register(owner,key,label,stage,previous,signature,normal=false){
if(!owner||typeof stage!=='function')throw new TypeError('학습 실행 기능이 없습니다: '+label);
const node={stage,previous,label,normal},method=callable(node,signature||stage),entry=install(owner,key,method);
if(entry)entry.value=method;else owner[key]=method;
return method;
}
function extend(owner,key,label,factory,signature){
if(typeof owner?.[key]!=='function')throw new TypeError('학습 실행 대상을 확인해 주세요: '+label);
const previous=owner[key];
if(managed(owner,key)&&describe(previous).includes(label))throw new Error('학습 실행 단계 중복: '+label);
return register(owner,key,label,factory(previous),previous,signature);
}
function implement(owner,key,label,stage,previous,signature){return register(owner,key,label,stage,previous,signature,true);}
const describe=method=>{const result=[],seen=new Set();while(nodes.has(method)&&!seen.has(method)){seen.add(method);const n=nodes.get(method);result.push(n.label);method=n.previous;}return result;};
return Object.freeze({register,extend,implement,bind,describe,managed:(o,k)=>!!managed(o,k)});
})();
window.IROHA_APP_WATCH=(()=>{
'use strict';
const subscribers=new Map();
let observer;
let held=[],heldBatches=0,deliveries=0,ignoredAttributes=0,deliveredRecords=0;
// Observers render the final DOM state. Ignore attribute writes that leave
// the same value, and multiple writes to one attribute in the same batch.
function compactRecords(records){
 const first=new Map(),unique=[];
 for(const record of records){
  if(record.type!=='attributes'||record.oldValue===undefined){unique.push(record);continue;}
  let attrs=first.get(record.target);
  if(!attrs){attrs=new Set();first.set(record.target,attrs);}
  if(attrs.has(record.attributeName)){ignoredAttributes++;continue;}
  attrs.add(record.attributeName);unique.push(record);
 }
 return unique.filter(record=>{
  if(record.type!=='attributes'||record.oldValue===undefined)return true;
  const same=record.target.getAttribute(record.attributeName)===record.oldValue;
  if(same)ignoredAttributes++;
  return !same;
 });
}
function affectsActive(records,extra=''){
 const active=document.querySelector('.screen.active');
 return records.some(record=>{
  const el=record.target.nodeType===1?record.target:record.target.parentElement;
  if(!el)return false;
  if(el.matches?.('.app-container')||el.matches?.('.screen')&&record.type==='attributes'&&record.attributeName==='class')return true;
  return !!(active?.contains(el)||extra&&el.closest?.(extra));
 });
}
const deliver=records=>{
records=compactRecords(records);
if(!records.length)return;
deliveries++;deliveredRecords+=records.length;
for(const[name,callback]of subscribers){
try{callback(records);}catch(error){console.error('화면 감시 실패:',name,error);}
}
};
const onMutation=records=>{
if(window.IROHA_HOME_BOOT_PENDING){held=held.concat(records).slice(-500);heldBatches++;return;}
if(held.length){records=held.concat(records);held=[];}
deliver(records);
};
return Object.freeze({
add(name,callback){
if(subscribers.has(name)||typeof callback!=='function')
throw new Error('화면 감시 중복 등록: '+name);
if(!observer){
const root=document.querySelector('.app-container');
if(!root)throw new Error('학습 화면 감시 대상을 찾지 못했어요.');
observer=new MutationObserver(onMutation);
observer.observe(root,{
childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true,
attributeFilter:['class','style','hidden','aria-hidden','disabled']
});
}
subscribers.set(name,callback);
},
count:()=>subscribers.size,
flush(){const records=held.concat(observer?.takeRecords()||[]);held=[];if(records.length)deliver(records);},
affectsActive,stats:()=>({heldBatches,deliveries,ignoredAttributes,deliveredRecords})
});
})();
window.IROHA_COMPLETE_HOOKS=(()=>{
'use strict';
const handlers=new Map();
let installed=false;
return Object.freeze({
add(label,callback){
if(!label||typeof callback!=='function'||handlers.has(label))throw new Error('완료 처리 중복 등록: '+label);
if(installed)throw new Error('완료 처리 설치 후 등록: '+label);
handlers.set(label,callback);
},
install(owner){
if(installed)throw new Error('완료 처리 중복 설치');
if(!owner||typeof owner.showCompleteScreen!=='function')throw new Error('완료 화면 연결 실패');
IROHA_COMMANDS.extend(owner,'showCompleteScreen','shared:complete-dispatch',previous=>function(...args){
const result=(previous.apply(this,args));
for(const callback of handlers.values())callback.apply(this,args);
return result;
},{name:"",length:0});
installed=true;
},
count:()=>handlers.size
});
})();
window.IROHA_HOOKS=(()=>{
'use strict';
// A named list of work that features attach to one app action.
// Each feature adds one of these under a label:
//   { before, after, always }, { when, instead } or { around }.
// - A feature added later wraps the earlier ones: its before runs first and its
//   after runs last.
// - before(...args) runs with this = app. What it returns comes back to after
//   as frame.
// - after({args,frame,result}) runs when the inner work finished normally.
// - always({args,frame}) runs after the inner work even if that work failed.
// - when(...args) returning true makes instead(...args) run in place of
//   everything inside this feature, and its result is returned.
// - around(next,args) decides itself whether and how the inner work runs:
//   next(args) runs everything inside this feature with those arguments and
//   returns its result. Use it only when the other forms can't express the step
//   (changing the arguments, stopping early, catching an error, or running the
//   inner work inside a save).
function create(title){
const hooks=[];
function add(label,{before,after,always,when,instead,around}={}){
if(!label||hooks.some(hook=>hook.label===label))throw new Error(title+' 작업 중복 등록: '+label);
for(const fn of[before,after,always,when,instead,around])if(fn!==undefined&&typeof fn!=='function')throw new TypeError(title+' 작업 형식 오류: '+label);
if(!when!==!instead)throw new TypeError(title+' 작업은 when과 instead를 함께 적어야 해요: '+label);
if(around&&(before||after||always||when))throw new TypeError(title+' 작업의 around는 혼자 적어야 해요: '+label);
if(!before&&!after&&!always&&!when&&!around)throw new TypeError(title+' 작업이 비어 있어요: '+label);
hooks.push(Object.freeze({label,before,after,always,when,instead,around}));
}
function run(receiver,args,base){
const list=hooks.slice();
const step=(index,args)=>{
if(index<0)return base(args);
const hook=list[index];
if(hook.around)return hook.around.call(receiver,nextArgs=>step(index-1,nextArgs),args);
if(hook.when?.apply(receiver,args))return hook.instead.apply(receiver,args);
const frame=hook.before?.apply(receiver,args);
const inner=()=>{const result=step(index-1,args);hook.after?.call(receiver,{args,frame,result});return result;};
if(!hook.always)return inner();
try{return inner();}finally{hook.always.call(receiver,{args,frame});}
};
return step(list.length-1,args);
}
return Object.freeze({add,run,labels:()=>hooks.map(hook=>hook.label)});
}
return Object.freeze({create});
})();
// Screen changes: AppController.switchScreen runs these around showScreen.
window.IROHA_SCREEN_HOOKS=IROHA_HOOKS.create('화면 전환');
// Question loading: AppController.loadQuestion runs these around _baseLoadQuestion.
window.IROHA_QUESTION_HOOKS=IROHA_HOOKS.create('문제 불러오기');
// Grading an answer: AppController.evaluate runs these around _baseEvaluate.
window.IROHA_GRADE_HOOKS=IROHA_HOOKS.create('채점');
window.IROHA_HOME_BOOT_PENDING=true;window.IROHA_RELEASE=Object.freeze({"version":"1.0.7","qaBuild":"1.0.7","releaseDate":"2026-11-30"});window.IROHA_RESUME=(()=>{const callbacks=new Map;let frame=null;function cancel(){if(frame!==null)cancelAnimationFrame(frame);frame=null}function run(){frame=null;if(document.hidden)return;for(const callback of callbacks.values()){try{callback()}catch(error){console.error("화면 복귀 갱신 실패",error)}}}function request(){if(!document.hidden&&frame===null)frame=requestAnimationFrame(run)}document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel();else request()});window.addEventListener("focus",request);window.addEventListener("pageshow",event=>{if(event.persisted)request()});window.addEventListener("pagehide",cancel);return Object.freeze({add(name,callback){if(callbacks.has(name)||typeof callback!=="function")throw new Error("화면 복귀 처리 등록을 확인해 주세요.");callbacks.set(name,callback)},request})})();
window.IROHA_REVIEW_GATE=Object.freeze({allowed:()=>new Date(Date.now()+9*3600000).getUTCHours()>=19});
window.IROHA_WRONG_REVIEW_POLICY=Object.freeze({basic:app=>IROHA_REVIEW_GATE.allowed()&&app?.state?.sessionKind==='wrongnote'&&!!app.state.fromWrongNote&&!!document.querySelector('#screen-study.active'),exam:exam=>IROHA_REVIEW_GATE.allowed()&&exam?.view==='review'&&!!(exam?.review?.wrongOnly||exam?.review?._unifiedWrong)});
// 읽는 법 버튼 하나의 기준 (2026-12-09). 모든 화면의 읽는 법 버튼은 이 함수로만 글자와 상태를 칠한다.
// 켜짐: 읽는 법이 보임 · 꺼짐: 숨김 · 가림: 읽는 법을 맞히는 문제나 진단이라 정답 전까지 잠시 가림(누를 수 없음)
window.IROHA_READING=(()=>{
'use strict';
const ON='읽는 법 켜짐',OFF='읽는 법 꺼짐',LOCK='읽는 법 가림';
const label=(on,locked)=>locked?LOCK:on?ON:OFF;
function paint(button,on,locked=false){
if(!button)return;
on=!!on;locked=!!locked;
const text=label(on,locked);
if(button.textContent!==text)button.textContent=text;
button.classList.add('furi-toggle');
button.classList.toggle('is-on',on&&!locked);
button.classList.toggle('off',!on&&!locked);
button.classList.toggle('exam-lock',locked);
button.classList.remove('iroha-furi-on','iroha-furi-off');
if(button.style.opacity)button.style.opacity='';
const attrs={'aria-pressed':String(on&&!locked),'aria-disabled':String(locked),'aria-label':locked?'정답 확인 전까지 읽는 법을 가려요':on?'읽는 법 켜짐, 누르면 꺼짐':'읽는 법 꺼짐, 누르면 켜짐'};
for(const[k,v]of Object.entries(attrs))if(button.getAttribute(k)!==v)button.setAttribute(k,v);
}
function button(on,locked=false,extra=''){
const b=document.createElement('button');b.type='button';b.className='furi-toggle compact'+(extra?' '+extra:'');paint(b,on,locked);return b;
}
function html(on,locked=false,attrs='',extra=''){
const t=label(!!on,!!locked),cls='furi-toggle compact'+(on&&!locked?' is-on':'')+(!on&&!locked?' off':'')+(locked?' exam-lock':'')+(extra?' '+extra:'');
return '<button type="button" class="'+cls+'" aria-pressed="'+String(!!on&&!locked)+'" aria-disabled="'+String(!!locked)+'"'+(attrs?' '+attrs:'')+'>'+t+'</button>';
}
return Object.freeze({ON,OFF,LOCK,label,paint,button,html});
})();
window.IROHA_STUDY_MARKUP=(()=>{
'use strict';
const backIcon='<svg class="design-back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>';
function header({eventName,back,backLabel,title,count,phase,pressed,escape}){
const on=pressed===undefined?!!window.app?.furiOn:!!pressed;
return'<header class="transfer-header rb-study-head"><button type="button" class="transfer-back btn-back" data-'+eventName+'="'+back+'" aria-label="'+backLabel+'">'+backIcon+'</button><div class="design-header-progress"><h1 class="design-header-title">'+title+'</h1><span class="design-header-count"'+(count?'':' hidden')+'>'+escape(count)+'</span><small class="design-header-phase">'+escape(phase)+'</small></div>'+window.IROHA_READING.html(on,false,'data-'+eventName+'="furigana"','transfer-furi')+'</header>';
}
return Object.freeze({backIcon,header});
})();
window.IROHA_STUDY_LIFECYCLE=(()=>{
'use strict';
function resetOptions(){
const options=document.getElementById('optContainer');
if(!options)return;
options.classList.remove('fading');
options.style.height='';options.style.opacity='';
options.style.transition='';options.style.overflow='';
}
function resetQuestion(app){
document.getElementById('flashcardCover').style.display='none';
document.getElementById('answerArea').style.display='none';
document.getElementById('qSubHira').style.display='block';
const options=document.getElementById('optContainer');
options.style.display='none';options.replaceChildren();options.classList.remove('fading','single-options');
const grades=document.getElementById('evalContainer');
grades.style.opacity='0';grades.style.visibility='hidden';grades.style.pointerEvents='none';
grades.setAttribute('aria-hidden','true');grades.innerHTML='';
const hint=document.getElementById('qCueHint');
hint.style.display='none';hint.onclick=null;
hint.classList.remove('hint-tap','hint-panel','passive','progressive');
document.getElementById('qTypeLabel').className='q-type';
app.state.ttsLocked=false;app.state.gaveUp=false;
document.getElementById('btnNext').style.display='none';
}
function revealAnswerArea(){
document.getElementById('flashcardCover').style.display='none';
document.getElementById('answerArea').style.display='flex';
}
return Object.freeze({resetOptions,resetQuestion,revealAnswerArea});
})();