window.IROHA_LISTENING_WAKE_LOCK = (() => {
 const wakeLock = navigator.wakeLock;
 if (!wakeLock?.request) return;

 let users = 0, lock = null, requesting = false, pageActive = true;
 const wanted = () => users > 0 && pageActive && !document.hidden;

 function release() {
  const previous = lock;
  lock = null;
  if (previous && !previous.released) previous.release().catch(() => {});
 }

 async function refresh() {
  if (!wanted() || lock || requesting) return;
  requesting = true;
  try {
   const next = await wakeLock.request('screen');
   if (next.released) return;
   lock = next;
   if (!wanted()) { release(); return; }
   next.addEventListener('release', () => {
    if (lock === next) lock = null;
   }, {once:true});
  } catch {
   // A denied or unavailable screen lock must never block playback.
  } finally { requesting = false; }
 }

 document.addEventListener('visibilitychange', () => {
  if (document.hidden) release();
  else refresh();
 });
 window.addEventListener('pagehide', () => { pageActive = false; release(); });
 window.addEventListener('pageshow', () => { pageActive = true; refresh(); });

 return Object.freeze({
  hold() {
   users++;
   refresh();
   let held = true;
   return () => {
    if (!held) return;
    held = false;
    if (--users === 0) release();
   };
  },
 });
})();
window.IROHA_LISTENING_PACE=(()=>{
'use strict';const app=window.app,exam=app.exam;let epoch=0;const waits=new Map;
function cancel(){epoch++;for(const[t,resolve]of waits){clearTimeout(t);resolve(false)}waits.clear()}
function wait(token){return new Promise(resolve=>{const t=setTimeout(()=>{waits.delete(t);resolve(token===epoch)},3000);waits.set(t,resolve)})}
function rows(source,question){
if(source.choices&&!source.kind)return source.choices.map((o,i)=>(['いちばん','にばん','さんばん','よんばん'][i]||String.fromCharCode(65+i))+'。'+(o.reading||o.full));
const speech=[source.tts||source.reading||source.full];
if(!source.kind&&question?.options?.length>=2)for(const[o,i]of question.options.map((o,i)=>[o,i]))speech.push((['いちばん','にばん','さんばん','よんばん'][i]||String.fromCharCode(65+i))+'。'+o.parts.map(p=>p.r||p.t).join(''));
return speech.filter(Boolean);
}
async function play(speech,guard){cancel();const token=epoch,release=window.IROHA_SPEECH_CONTROLS?.hold(),releaseWakeLock=window.IROHA_LISTENING_WAKE_LOCK?.hold();try{for(let i=0;i<speech.length;i++){if(token!==epoch||document.hidden||!guard())return{ok:false,reason:'inactive'};const result=await app.media.speak(speech[i],window.IROHA_LISTEN_SPEED.read());if(result?.ok===false||token!==epoch||!guard())return result||{ok:false,reason:'stopped'};if(i<speech.length-1&&!await wait(token))return{ok:false,reason:'stopped'}}return{ok:true}}finally{release?.();releaseWakeLock?.()}}
IROHA_AUDIO_STOP.add('listening-pace',()=>{cancel();});
const speak=exam.speakQuestion;(IROHA_COMMANDS.register(exam,"speakQuestion","feature:089-listening-pace.js:407",function(id){
if(this.view==='practice')return IROHA_EXAM_PRACTICE.speak();const source=this.question(id),state=this.view==='review'?this.review?.current:this.lessonOptions;if(source?.audioRef){clearTimeout(this._autoAudioTimer);return IROHA_RECORDED_AUDIO.playStudy(source.audioRef,this.view);}
if(!source||source.kind||source.choices||!state?.options?.length)return(speak.apply(this,arguments));
clearTimeout(this._autoAudioTimer);const unit=IROHA_STORAGE.getItem('jp_exam_active_unit_v1')||'people',view=this.view,descriptor=IROHA_EVENING_ERRORS.examDescriptor(unit,id,state.options);
return play(rows(source,descriptor.question),()=>document.getElementById('screen-exam').classList.contains('active')&&this.view===view&&(IROHA_STORAGE.getItem('jp_exam_active_unit_v1')||'people')===unit&&(view==='review'?this.review?.current:this.lessonOptions)===state);
},undefined,{name:"",length:1}));
function evening(row,control){const[unit,id]=row.sourceKey.split(':'),source=exam.reviewInventory().find(u=>u.key===unit)?.questions.find(q=>String(q.id)===id);if(source?.audioRef)return IROHA_RECORDED_AUDIO.playStudy(source.audioRef,'evening',control);if(!source)return app.media.speak(row.question.audio,window.IROHA_LISTEN_SPEED.read());return play(rows(source,row.question),()=>document.getElementById('screen-evening').classList.contains('active'))}
// In-question navigation bypasses the textbook's render() audio cleanup.
for(const [method,canAdvance] of [
 ['nextLesson',function(){return this.lessonOptions?.answered;}],
 ['nextReview',function(){return this.review?.current?.answered;}]
]){
 IROHA_COMMANDS.extend(exam,method,'listening-navigation:'+method,previous=>function(){
  if(canAdvance.call(this))app.stopAllAudio();
  return previous.apply(this,arguments);
 });
}
IROHA_SCREEN_HOOKS.add('listening-navigation',{before(screen){
 const active=document.querySelector('.screen.active');
 if(['screen-listening','screen-exam','screen-evening'].includes(active?.id)&&active.id!=='screen-'+screen)app.stopAllAudio();
}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});window.addEventListener('pagehide',cancel);return Object.freeze({delay:3000,gap:3000,rows,play,evening,cancel});
})();