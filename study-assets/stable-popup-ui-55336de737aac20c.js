
window.IROHA_STABLE_POPUPS=(()=>{
'use strict';
const frames=new WeakMap();
let queued=false;
function move(node,parent){if(node&&node.parentElement!==parent)parent.append(node);}
function prepare(dialog){
if(!dialog.open||!dialog.firstElementChild)return;
const active=dialog.contains(document.activeElement)?document.activeElement:null;
if(!dialog.classList.contains('stable-popup'))dialog.classList.add('stable-popup');
let frame=frames.get(dialog);
if(!frame?.body.isConnected||frame.body.parentElement!==dialog){
const header=document.createElement('header');header.className='popup-header';
const body=document.createElement('div');body.className='popup-body';
const footer=document.createElement('footer');footer.className='popup-footer';footer.hidden=true;
while(dialog.firstChild)body.append(dialog.firstChild);
dialog.append(header,body,footer);frame={header,body,footer};frames.set(dialog,frame);
}
const{header,body,footer}=frame;
for(const node of[...dialog.childNodes])if(node!==header&&node!==body&&node!==footer&&!(node.nodeType===1&&node.matches('.app-toast,[popover]')))body.append(node);
move(dialog.querySelector('.feature-dialog-head,.wf-head'),header);
const last=body.lastElementChild;
if(last?.matches('.feature-actions'))move(last,footer);
const empty=!footer.children.length;if(footer.hidden!==empty)footer.hidden=empty;
if(active?.isConnected&&document.activeElement!==active)active.focus({preventScroll:true});
}
function refresh(){
queued=false;
for(const dialog of document.querySelectorAll('dialog.feature-dialog[open],dialog#weakFocusDialog[open]'))prepare(dialog);
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
const popupSelector='dialog.feature-dialog[open],dialog#weakFocusDialog[open]';
new MutationObserver(records=>{
 if(records.some(record=>{
  const el=record.target.nodeType===1?record.target:record.target.parentElement;
  if(record.type==='attributes')return el?.matches?.('dialog.feature-dialog,dialog#weakFocusDialog');
  return !!el?.closest?.(popupSelector)||[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.(popupSelector)||node.querySelector?.(popupSelector)));
 }))schedule();
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
document.addEventListener('toggle',schedule,true);document.addEventListener('close',schedule,true);
schedule();
return Object.freeze({refresh:schedule});
})();