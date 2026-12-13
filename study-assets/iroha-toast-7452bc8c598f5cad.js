
/* Shared notification presentation only. Legacy two-argument calls remain supported. */
window.IROHA_TOAST=(()=>{
'use strict';
const app=window.app;
const TYPES=Object.freeze({
 success:{glyph:'✓',duration:2000},
 info:{glyph:'i',duration:2500},
 warning:{glyph:'!',duration:3500},
 error:{glyph:'×',duration:5000}
});
const CANONICAL=Object.freeze({
 '복습할 오답이 없어요':'복습할 오답이 없어요.',
 '남아 있는 오답이 없어요.':'복습할 오답이 없어요.',
 '오늘 단어 복습은 완료했어요':'오늘 단어 복습을 완료했어요.',
 '읽는 법 켜짐':'읽는 법을 켰어요.',
 '읽는 법 꺼짐':'읽는 법을 껐어요.'
});
function normalizeMessage(value){const message=String(value??'').trim();return CANONICAL[message]||message;}
// Quiet routine actions already represented by the screen itself. Critical errors,
// blocked actions, backup confirmations and audio failures still use notifications.
function isRedundantNotice(message){
 const text=normalizeMessage(message);
 return /^(?:읽는 법(?:을 켰어요\.|을 껐어요\.| ON| OFF)|정답 1회(?: \u00b7|$)|다시 틀림 \u00b7|복습 중 오답(?: \d+회)?|정답입니다\.?$|오답입니다\.?$|확인할 항목으로 표시했어요\.$)/u.test(text)
  || /^(?:정답 후 자동 발음|판정 효과음|끊어 읽기) (?:ON|OFF|켜짐|꺼짐)$/u.test(text);
}

function classify(message){
 const text=normalizeMessage(message);
 // Error takes precedence over success words such as '복원' and '저장'.
 if(/(?:못했|못했습니다|실패|오류|손상|충돌|유효하지 않|지원하지 않는|사용할 수 없|불러오지 못|복원하지 못|복구하지 못)/.test(text))return 'error';
 if(/(?:미저장|먼저|다시 저장|확인해 주세요|필요|제한|진단 중|잠시|날짜가 바뀌|최소 한|시작해 주세요|정답 공개 후|19시부터|진행 중|꺼져 있어요)/.test(text))return 'warning';
 if(/(?:완료(?:했|!|해)|마쳤어요|정상 복원|복원했습니다|복원했어요|끝냈어요|저장했어요|되돌렸어요|표시했어요|해금|종료했어요)/.test(text))return 'success';
 return 'info';
}
function isImportantError(type,message){return type==='error'&&/(?:저장|백업|복원|복구|기록|데이터)/.test(message);}
function options(value,explicitType){
 const obj=value&&typeof value==='object'?value:{};
 const type=explicitType||obj.type||obj.kind;
 const duration=typeof value==='number'?value:obj.duration;
 return {type:TYPES[type]?type:null,duration:Number.isFinite(Number(duration))&&Number(duration)>0?Number(duration):null,persistent:obj.persistent};
}
function create(){
 const node=document.createElement('div');
 node.id='irohaToast';node.className='app-toast';node.hidden=true;
 node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.setAttribute('aria-atomic','true');node.setAttribute('popover','manual');
 return node;
}
let toast=create(),timer=null,expires=0,current=null,lastDisplayedAt=0;
document.body.append(toast);
function position(){
 if(toast.hidden||!toast.isConnected)return;
 const viewport=window.visualViewport,left=viewport?viewport.offsetLeft+viewport.width/2:innerWidth/2,bottom=viewport?viewport.offsetTop+viewport.height:innerHeight;
 const control=window.IROHA_HAND_DOCK?.current(),rect=control?.isConnected?control.getBoundingClientRect():null;
 const modal=toast.closest('dialog[open]'),actions=modal?[...modal.querySelectorAll('.feature-actions,.wf-start')].at(-1):null,actionRect=actions?.getBoundingClientRect();
 let top=rect&&rect.top<bottom&&rect.bottom>0?Math.min(bottom,rect.top):bottom;
 if(actionRect?.height&&actionRect.top<bottom&&actionRect.bottom>0)top=Math.min(top,actionRect.top);
 toast.style.left=left+'px';toast.style.bottom=Math.max(18,innerHeight-top+12)+'px';toast.style.maxWidth=Math.max(160,Math.min(520,(viewport?.width||innerWidth)-32))+'px';
}
function hide(){
 clearTimeout(timer);timer=null;
 if(typeof toast.hidePopover==='function')try{toast.hidePopover()}catch{}
 toast.hidden=true;toast.replaceChildren();current=null;expires=0;
}
function show(message,durationOrOptions,explicitType){
 const text=normalizeMessage(message);if(!text){hide();return;}
 if(isRedundantNotice(text))return;
 const opts=options(durationOrOptions,explicitType);
 const type=opts.type||classify(text);
 const sticky=opts.persistent===undefined?isImportantError(type,text):Boolean(opts.persistent);
 const now=Date.now();
 // Important storage failures must not be replaced by a lower-priority status notification.
 if(current?.sticky&&!toast.hidden&&TYPES[type]&&type!=='error')return;
 // A burst of identical notices is only rendered once. Never collapse different messages.
 if(current&&!toast.hidden&&current.message===text&&current.type===type&&now-lastDisplayedAt<1500)return;
 clearTimeout(timer);timer=null;
 if(typeof toast.hidePopover==='function')try{toast.hidePopover()}catch{}
 toast.remove();toast=create();
 toast.dataset.kind=type;toast.dataset.sticky=String(sticky);
 toast.setAttribute('role',type==='error'?'alert':'status');toast.setAttribute('aria-live',type==='error'?'assertive':'polite');
 const glyph=document.createElement('span');glyph.className='app-toast__glyph';glyph.setAttribute('aria-hidden','true');glyph.textContent=TYPES[type].glyph;
 const content=document.createElement('span');content.className='app-toast__message';content.textContent=text;
 toast.append(glyph,content);
 if(sticky){
  const close=document.createElement('button');close.type='button';close.className='app-toast__close';close.setAttribute('aria-label','알림 닫기');close.textContent='×';close.addEventListener('click',hide);toast.append(close);
 }
 const modal=[...document.querySelectorAll('dialog[open]')].at(-1);
 (modal||document.body).append(toast);toast.hidden=false;
 current={message:text,type,sticky};lastDisplayedAt=now;
 position();
 if(typeof toast.showPopover==='function')try{toast.showPopover()}catch{}
 if(sticky){expires=Infinity;return;}
 const delay=Math.min(7000,Math.max(TYPES[type].duration,opts.duration||0));
 expires=now+delay;timer=setTimeout(hide,delay);
}
(app['showToast']=Object.getPrototypeOf(app)['showToast']=show);
document.addEventListener('close',event=>{
 if(!toast.hidden&&toast.parentElement===event.target&&current){
  const item={...current},remaining=item.sticky?undefined:Math.max(1200,expires-Date.now());
  hide();show(item.message,{type:item.type,duration:remaining,persistent:item.sticky});
 }
},true);
document.addEventListener('iroha-hand-dock-position',position);
window.addEventListener('resize',position,{passive:true});
window.visualViewport?.addEventListener('resize',position,{passive:true});
window.visualViewport?.addEventListener('scroll',position,{passive:true});
window.addEventListener('pagehide',hide);
return Object.freeze({show,hide,element:()=>toast,classify,normalizeMessage,isRedundantNotice});
})();