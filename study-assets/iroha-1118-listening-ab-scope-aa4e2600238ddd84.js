(()=>{
  'use strict';
  const screen=document.getElementById('screen-exam');
  const view=document.getElementById('examView');
  if(!screen||!view)return;
  const units=new Set(['listening-expression036','listening-expression037']);
  const sync=()=>{
    screen.classList.toggle('iroha-1118-listening-ab',
      units.has(window.IROHA_STORAGE.getItem('jp_exam_active_unit_v1')));
  };
  new MutationObserver(sync).observe(view,{childList:true,subtree:true});
  sync();
})();