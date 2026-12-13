window.IROHA_HAND_DOCK=(()=>{
'use strict';
const app=window.app,media=matchMedia('(max-width:900px), (pointer:coarse)');
const selectors={'screen-study':'.study-box','screen-exam':'#examView','screen-listening':'.study-box','screen-evening':'.transfer-body,.iroha-shared-native-listening .study-box'};
let source=null,screen=null,placeholder=null,footer=null,queued=false;
let replay=null,replayHome=null;
const frames=new WeakMap();
function visible(element){
if(!element?.isConnected||element.hidden)return false;
for(let node=element;node&&node!==document.body;node=node.parentElement){
const style=getComputedStyle(node);
if(node.hidden||style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0)return false;
}
return true;
}
function existing(page,selector){
return page.querySelector(selector)||(screen===page&&placeholder?.isConnected&&source?.matches(selector.split(' ').at(-1))?source:null);
}
function choose(page){
if(page.id==='screen-evening'){const grade=existing(page,'.word-review-grades')||existing(page,'.evening-self');if(visible(grade))return{element:grade,kind:'grade'};}
if(page.id==='screen-evening'){const next=existing(page,'.transfer-primary')||existing(page,'.iroha-shared-native-listening [data-evening="next"]');if(visible(next))return{element:next,kind:'next'};}
if(page.id==='screen-study'){
const grade=existing(page,'#evalContainer');
if(app.state?._answerReady&&visible(grade)&&grade.getAttribute('aria-hidden')!=='true'&&grade.querySelector('.btn-eval'))return{element:grade,kind:'grade'};
for(const selector of['#btnNext','#flashcardCover']){const next=existing(page,selector);if(visible(next))return{element:next,kind:'next'};}
}
if(page.id==='screen-listening'){const next=existing(page,'#listenNext');if(visible(next))return{element:next,kind:'next'};}
if(page.id==='screen-exam'){
const next=[...page.querySelectorAll('.exam-feedback button[onclick*="nextLesson"],.exam-feedback button[onclick*="nextReview"],.exam-feedback .reading-next')].find(visible);
if(next){const actions=page.classList.contains('exam-reading')&&next.closest('.exam-row-actions');return actions&&actions.querySelectorAll('button').length>1?{element:actions,kind:'actions'}:{element:next,kind:'next'};}
if(screen===page&&placeholder?.isConnected&&visible(source))return{element:source,kind:source.dataset.handDockKind};
}
return null;
}
function releaseReplay(){
 if(!replay)return;
 replay.classList.remove('iroha-docked-replay');
 if(replayHome.isConnected)replayHome.replaceWith(replay);else replay.remove();
 replay=null;replayHome=null;
}
function syncReplay(page){
 const isDaily=page.id==='screen-listening'&&!app.listening.state?.mock||
  page.id==='screen-evening'&&page.classList.contains('iroha-daily-listening-review');
 const isTextbook=page.id==='screen-exam'&&!page.classList.contains('exam-reading');
 const next=isDaily?page.querySelector('.listen-play'):
  isTextbook?page.querySelector('.exam-question-card :is(.iroha-listening-play,.exam-audio,.iroha-photo3-all-audio)')||replay:null;
 if(replay===next)return;
 releaseReplay();
 if(!visible(next))return;
 replay=next;
 replayHome=document.createComment('청해 재생 버튼 자리');
 replay.before(replayHome);
 footer.prepend(replay);
 replay.classList.add('iroha-docked-replay');
}
function release(){
releaseReplay();
if(source){
source.classList.remove('hand-docked');delete source.dataset.handDockKind;delete source.dataset.handColumns;
if(placeholder?.isConnected)placeholder.replaceWith(source);else source.remove();
}
if(footer&&!footer.hidden)footer.hidden=true;
lastMeasuredSource=null;lastMeasuredTop=null;
source=null;placeholder=null;footer=null;screen=null;
}
function frame(page){
const root=page.querySelector(selectors[page.id]);
if(!root)return null;
page.classList.add('iroha-docked-frame');
page.classList.toggle('phone-learning-frame',media.matches);
if(!root.classList.contains('phone-scroll-root'))root.classList.add('phone-scroll-root');
let state=frames.get(root);
if(!state?.body.isConnected||state.body.parentElement!==root){
const body=document.createElement('div');body.className='phone-scroll-body';
while(root.firstChild)body.append(root.firstChild);
const actions=document.createElement('footer');actions.className='phone-action-footer';actions.setAttribute('aria-label','학습 버튼');actions.hidden=true;
root.append(body,actions);state={body,actions,token:null};frames.set(root,state);
}
for(const node of[...root.childNodes])if(node!==state.body&&node!==state.actions)state.body.append(node);
const token=page.id==='screen-study'?app.state.sessionKind+':'+app.state.idx:page.id==='screen-listening'?page.querySelector('#listenProgress')?.textContent:null;
if(token!==state.token){state.body.scrollTop=0;state.token=token;}
return state;
}
let lastMeasuredSource=null,lastMeasuredTop=null;
function measure(){
 if(!source?.isConnected){lastMeasuredSource=null;lastMeasuredTop=null;return;}
 const top=source.getBoundingClientRect().top;
 if(source===lastMeasuredSource&&top===lastMeasuredTop)return;
 lastMeasuredSource=source;lastMeasuredTop=top;
 document.dispatchEvent(new CustomEvent('iroha-hand-dock-position',{detail:{top}}));
}
function refresh(){
queued=false;
try{
const page=document.querySelector('.screen.active'),supported=!!(page&&selectors[page.id]&&page.querySelector(selectors[page.id]));
document.documentElement.classList.toggle('phone-learning-active',supported&&media.matches);
if(!supported){
release();
for(const page of document.querySelectorAll('.iroha-docked-frame')){
const root=page.querySelector('.phone-scroll-root'),state=root&&frames.get(root);
if(state?.body.isConnected){while(state.body.firstChild)root.insertBefore(state.body.firstChild,state.body);state.body.remove();state.actions.remove();}
root?.classList.remove('phone-scroll-root');page.classList.remove('phone-learning-frame','iroha-docked-frame');
}
return;
}
if(source&&(screen!==page||!source.isConnected||!placeholder?.isConnected))release();
const state=frame(page);
if(!state){release();return;}
const candidate=choose(page);
if((candidate?.element||null)!==source){
release();
if(candidate){
source=candidate.element;screen=page;footer=state.actions;
placeholder=document.createComment('학습 버튼 자리');source.before(placeholder);footer.append(source);
source.classList.add('hand-docked');source.dataset.handDockKind=candidate.kind;
}
}
if(source){
const columns=String(candidate.kind==='grade'?source.querySelectorAll('button').length===3?3:2:1);
if(source.dataset.handColumns!==columns)source.dataset.handColumns=columns;
if(footer.hidden)footer.hidden=false;
syncReplay(page);
measure();
}
}finally{window.IROHA_APP_LAYOUT?.schedule();}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
IROHA_APP_WATCH.add('phone-learning-frame',records=>{if(IROHA_APP_WATCH.affectsActive(records.filter(r=>r.type!=='characterData'),'#complete-overlay'))schedule();});
document.addEventListener('close',schedule,true);document.addEventListener('toggle',schedule,true);
media.addEventListener('change',schedule);window.addEventListener('resize',schedule,{passive:true});
IROHA_SCREEN_HOOKS.add('phone-frame',{always:()=>schedule()});
for(const[owner,name]of[[app,'revealAnswer'],[app,'revealGrammar'],[app,'revealConj'],[app,'showQuizAnswer'],[app,'showCompleteScreen']])if(typeof owner?.[name]==='function')IROHA_COMMANDS.extend(owner,name,'phone-frame:'+name,previous=>function(){
try{return(previous.apply(this,arguments));}finally{schedule();}},{name:"",length:0});
IROHA_RESUME.add('phone-learning-frame',schedule);schedule();
return Object.freeze({refresh:schedule,current:()=>source,release});
})();