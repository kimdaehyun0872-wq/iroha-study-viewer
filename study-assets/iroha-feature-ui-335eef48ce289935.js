
window.IROHA_FEATURE_UI=(()=>{
'use strict';
const matching=(root,selector)=>[...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)];
function button(element,primary=false){element.classList.add('ui-action',primary?'ui-action-primary':'ui-action-secondary');return element;}
function enhance(root){
for(const select of matching(root,'.feature-mode-options select,.feature-dialog select'))select.classList.add('setting-select');
for(const action of matching(root,'.feature-actions button'))button(action,action.matches('#listeningResumeContinue'));
for(const action of matching(root,'.exam-feedback .exam-row-actions>button'))button(action,action.matches('.primary'));
for(const dialog of matching(root,'dialog.feature-dialog')){
const title=dialog.querySelector('h2');if(title&&!title.closest('.feature-dialog-head')){const head=document.createElement('div');head.className='feature-dialog-head';const close=document.createElement('button');close.type='button';close.className='ui-close';close.setAttribute('aria-label','닫기');close.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.onclick=()=>dialog.close();title.before(head);head.append(title,close);}
if(!dialog.dataset.featureDialog){dialog.dataset.featureDialog='1';dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()});}
}
}
const pending=new Set;let queued=false;
function schedule(records){
for(const record of records)for(const node of record.addedNodes)if(node.nodeType===Node.ELEMENT_NODE)pending.add(node.closest('dialog.feature-dialog')||node);
if(!pending.size||queued)return;queued=true;
queueMicrotask(()=>{queued=false;const roots=[...pending].filter(node=>node.isConnected);pending.clear();for(const root of roots)if(!roots.some(other=>other!==root&&other.contains(root)))enhance(root)});
}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});enhance(document);
return Object.freeze({button,enhance});
})();