(()=>{
  'use strict';
  const rootSelectors=['#screen-exam','#screen-listening','#screen-study','#screen-library','#screen-evening'];
  const candidates=[
    ['#screen-exam .exam-jp,#screen-evening .exam-jp',23],
    ['#screen-exam .exam-choice-ja,#screen-evening .exam-choice-ja',22],
    ['#screen-exam .exam-feedback .ko,#screen-evening .exam-feedback .ko',28],
    ['#screen-exam .exam-feedback .jp,#screen-evening .exam-feedback .jp',23],
    ['#screen-exam .reading-passage,#screen-evening .reading-passage',28],
    ['#screen-exam .reading-text,#screen-evening .reading-text',28],
    ['#screen-exam .exam-instruction,#screen-evening .exam-instruction',35],
    ['#screen-study #qMainText',21],
    ['#screen-study #qSubMean',33],
    ['#screen-study #qCueHint',32],
    ['#screen-study #optContainer button',24],
    ['#screen-listening #listenScriptJa',24],
    ['#screen-listening #listenScriptKo',32],
    ['#screen-listening #listenOptions .listen-opt',22],
    ['#screen-library .gr-rule',28],
    ['#screen-library .gr-ex',28],
    ['#screen-library .gr-note',34],
    ['#screen-library .dialogue-cell',28],
    ['#screen-library .chat-ja',24],
    ['#screen-library .chat-ko',32]
  ];
  const significantText=el=>{
    let t=el.textContent||'';
    const rt=el.querySelectorAll('rt');
    for(const a of rt)t=t.replace(a.textContent||'','');
    return t.replace(/\s+/g,' ').trim();
  };
  const maybeAB=el=>{
    if(el.classList.contains('iroha-ab-turns'))return;
    const source=el.innerHTML;
    // Only the exact two-speaker dialogue form; avoid all other HTML structures.
    const match=/^\s*A:\s*([\s\S]*?)\s*\n\s*B:\s*([\s\S]*?)\s*$/.exec(source);
    if(!match)return;
    el.innerHTML='<div class="iroha-ab-turn"><span class="iroha-ab-label">A</span><div class="iroha-ab-text">'+match[1]+'</div></div>'+
      '<div class="iroha-ab-turn"><span class="iroha-ab-label">B</span><div class="iroha-ab-text">'+match[2]+'</div></div>';
    el.classList.add('iroha-ab-turns');
  };
  let scheduled=false;
  const dirty=new Set();
  const roots=rootSelectors.map(sel=>document.querySelector(sel)).filter(Boolean);
  const sync=()=>{
    scheduled=false;
    const batch=dirty.size===roots.length?[document]:[...dirty];dirty.clear();
    for(const root of batch){
    if(root!==document&&(!root.isConnected||!root.classList.contains('active')))continue;
    try {
      if(root===document||root.id==='screen-exam'||root.id==='screen-evening')root.querySelectorAll('#screen-exam .exam-jp,#screen-evening .exam-jp').forEach(maybeAB);
      for(const [sel,limit] of candidates){
        if(root!==document&&!sel.includes('#'+root.id+' '))continue;
        root.querySelectorAll(sel).forEach(el=>{
          const str=significantText(el);
          const long=str.length>=limit||el.classList.contains('iroha-ab-turns');
          if(el.classList.contains('iroha-readable-long')!==long)el.classList.toggle('iroha-readable-long',long);
        });
      }
    }catch(e){console.warn('Study readability layout:',e)}
    }
  };
  const queue=root=>{
    if(root){if(root.classList.contains('active'))dirty.add(root);}
    else for(const item of roots)if(item.classList.contains('active'))dirty.add(item);
    if(dirty.size&&!scheduled){scheduled=true;requestAnimationFrame(sync)}
  };
  IROHA_APP_WATCH.add('readability-active-screen',records=>{
    if(records.some(r=>r.type==='attributes'&&r.attributeName==='class'&&r.target.classList?.contains('screen')))queue();
    const active=roots.find(root=>root.classList.contains('active'));
    if(active&&records.some(r=>(r.type==='childList'||r.type==='characterData')&&active.contains(r.target)))queue(active);
  });
  queue();
  window.IROHA_STUDY_READABILITY=Object.freeze({refresh:()=>queue()});
})();