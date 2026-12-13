
(()=>{'use strict';
function refresh(){
for(const card of document.querySelectorAll('#screen-zen .iroha-home-group'))card.setAttribute('aria-label',(card.querySelector('b')?.textContent||'')+' '+(card.querySelector('strong')?.textContent||'0')+' '+(card.querySelector('small')?.textContent||''));
}
document.addEventListener('iroha-home-updated',refresh);refresh();
})();