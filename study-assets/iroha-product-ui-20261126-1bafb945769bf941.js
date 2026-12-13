/* One direct action, based on the same DB-derived home plan. */
window.IROHA_PRODUCT_UI=(()=>{'use strict';
 const $=id=>document.getElementById(id);
 function refreshHome() {
   const action = $('irohaNextStudyAction');
   if (!action) return;
   const actions = window.IROHA_HOME_ACTIONS;
   const id = actions?.next();
   const row = id && actions.basePlan().rows.find(item => item.id === id);
   action.hidden = !row || window.IROHA_HOME_BOOT_PENDING || !!window.IROHA_STORAGE?.status().unsaved;
   action.dataset.direct = id || '';
   const text = row ? `${row.label} 시작` : '';
   if (action.textContent !== text) action.textContent = text;
 }
 function activate(){const action=$('irohaNextStudyAction'),id=action?.dataset.direct;if(!action?.hidden&&id&&$('screen-zen')?.classList.contains('active')){if(id==='wrong-review')window.app.startWrongNote('all');else window.IROHA_HOME_ACTIONS?.run(id);}}
 function attach(){const action=$('irohaNextStudyAction');if(action&&!action.dataset.productBound){action.dataset.productBound='1';action.addEventListener('click',activate);}refreshHome();}
 document.addEventListener('iroha-home-updated',attach);window.addEventListener('iroha-storage-status',refreshHome);attach();return Object.freeze({refreshHome});
})();
