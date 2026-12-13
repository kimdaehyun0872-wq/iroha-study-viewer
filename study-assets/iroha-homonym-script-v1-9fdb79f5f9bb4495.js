/* 2026-11-25: shared word-sense display. Never rewrite question IDs/SRS keys. */
(() => {
  'use strict';
  if (!window.app || window.app.__homonymSenseDisplayV1) return;
  const STORAGE_KEY = 'jp_homonym_context_on_v1';
  const normalized = s => String(s || '').normalize('NFKC').replace(/\s+/g,'').trim();
  const safe = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const examples = [
    ['st-c19-w016','あげる','手を上げました。','てをあげました。','上げる'],
    ['st-c23-w002','あげる','友達に本をあげました。','ともだちにほんをあげました。',null],
    ['st-c23-w026','かかる','駅まで十分かかります。','えきまでじゅっぷんかかります。',null],
    ['st-c24-w005','かかる','ドアに鍵がかかっています。','どあにかぎがかかっています。',null],
    ['st-c15-w006','あめ','雨が降っています。','あめがふっています。',null],
    ['st-c23-w003','あめ','飴を一つください。','あめをひとつください。',null],
    ['st-c17-w038','かぜ','今日は風が強いです。','きょうはかぜがつよいです。',null],
    ['st-c18-w012','かぜ','風邪をひきました。','かぜをひきました。',null],
    ['st-c14-w012','きる','コートを着ます。','こーとをきます。',null],
    ['st-c17-w028','きる','紙を切ります。','かみをきります。',null],
    ['st-c18-w001','じしん','昨日、地震がありました。','きのう、じしんがありました。',null],
    ['st-c19-w015','じしん','自信があります。','じしんがあります。',null],
    ['st-c16-w010','はし','橋を渡ります。','はしをわたります。',null],
    ['st-c24-w014','はし','箸でご飯を食べます。','はしでごはんをたべます。',null],
    ['st-c11-w025','ひく','辞書を引きます。','じしょをひきます。',null],
    ['st-c18-w013','ひく','風邪をひきました。','かぜをひきました。','引く'],
    ['st-c14-w032','ふく','新しい服を買いました。','あたらしいふくをかいました。',null],
    ['st-c17-w033','ふく','風が吹いています。','かぜがふいています。',null],
    ['st-c06-w015','ほん','ペンを三本買いました。','ぺんをさんぼんかいました。',null],
    ['st-c24-w010','ほん','この本を読みました。','このほんをよみました。',null],
    ['st-c03-w015','やさしい','この問題は易しいです。','このもんだいはやさしいです。',null],
    ['st-c03-w020','やさしい','彼女は優しいです。','かのじょはやさしいです。','優しい'],
    ['st-c02-w015','かさ','傘を持っていきます。','かさをもっていきます。','傘'],
    ['st-c14-w010','かさ','傘を持っていきます。','かさをもっていきます。',null]
  ];
  const translations = ["손을 들었습니다.", "친구에게 책을 주었습니다.", "역까지 10분 걸립니다.", "문이 잠겨 있습니다.", "비가 내리고 있습니다.", "사탕 하나 주세요.", "오늘은 바람이 강합니다.", "감기에 걸렸습니다.", "코트를 입습니다.", "종이를 자릅니다.", "어제 지진이 있었습니다.", "자신이 있습니다.", "다리를 건넙니다.", "젓가락으로 밥을 먹습니다.", "사전을 찾아봅니다.", "감기에 걸렸습니다.", "새 옷을 샀습니다.", "바람이 불고 있습니다.", "펜을 세 자루 샀습니다.", "이 책을 읽었습니다.", "이 문제는 쉽습니다.", "그녀는 상냥합니다.", "우산을 가지고 갑니다.", "우산을 가지고 갑니다."];
  const contextById = new Map(examples.map(([id,reading,j,h,display],i) => [id,{reading,j,h,display,ko:translations[i]}]));
  const rowByChAndWord = new Map();
  try {
    const master = typeof CoreDB !== 'undefined' ? CoreDB.master : [];
    for (const row of master) {
      if (row && row.type === 'word' && row.studyId && contextById.has(row.studyId)) {
        rowByChAndWord.set([row.ch, normalized(row.k), normalized(row.h)].join('|'),contextById.get(row.studyId));
      }
    }
  } catch(_) { /* No mutation of learning data. */ }
  let on = true;
  try { on = window.IROHA_STORAGE.getItem(STORAGE_KEY) !== 'off'; } catch(_) {}
  const old = app._presentRecallQuestion;
  if (typeof old !== 'function') return;

  function getEntry(item) {
    if (!item || item.type !== 'word') return null;
    const raw=item.raw||{};
    const id = String(item.studyId || raw.studyId || '');
    return contextById.get(id) || rowByChAndWord.get([item.ch || raw.ch, normalized(item.q || item.k || raw.k), normalized(item.h || raw.h)].join('|')) || null;
  }
  function getItem() { const state=app.state; return state && Array.isArray(state.queue) ? state.queue[state.idx] : null; }
  function resetContext() {
    const panel=document.getElementById('irohaHomonymContext');
    if (panel) panel.remove();
    const main=document.getElementById('qMainText');
    if(main && Object.prototype.hasOwnProperty.call(main.dataset,'irohaHomonymOriginalHtml')) {
      main.innerHTML=main.dataset.irohaHomonymOriginalHtml;
      delete main.dataset.irohaHomonymOriginalHtml;
    }
  }
  function refresh(item=getItem()) {
    resetContext();
    const entry=getEntry(item);
    if (!entry || !on) return;
    const state=app.state;
    if (!state || state.mode!=='srs') return;
    const reverse=state.stage===2 || state.recallDirection==='produce' || document.getElementById('screen-study')?.classList.contains('iroha-reverse') || item._masteredDirection==='produce';
    if ((reverse || state.sessionKind==='masteredcheck') && !state._answerReady) return; // No context clues before long-term recall.
    const main=document.getElementById('qMainText');
    if (!main || !document.getElementById('screen-study')?.classList.contains('active')) return;
    // A few kana-only dictionary entries have a standard kanji spelling. Display it without changing underlying identity.
    if (entry.display && !reverse && normalized(item.q) === entry.reading) {
      main.dataset.irohaHomonymOriginalHtml=main.innerHTML;
      main.innerHTML=furigana(entry.display,entry.reading);
    }
    const panel=document.createElement('div');
    panel.id='irohaHomonymContext';
    panel.className='jp-homonym-context notranslate';
    panel.setAttribute('role','note');
    const title=document.createElement('small');
    title.textContent='같은 발음 · 일본어 문맥';
    const example=document.createElement('div');
    example.className='jp-homonym-example';
    example.lang='ja';
    example.innerHTML=furigana(entry.j,entry.h);
    panel.append(title,example);
    if(state._answerReady){const translation=document.createElement('div');translation.className='phase3-context-translation';translation.lang='ko';translation.textContent=entry.ko;panel.append(translation);}
    main.insertAdjacentElement('afterend',panel);
  }
  const originalFrame=app._presentStudyFrame;
  if(typeof originalFrame==='function') {
    app._presentStudyFrame=function(...args){resetContext();return originalFrame.apply(this,args);};
  }
  app._presentRecallQuestion=function(...args){resetContext();const result=old.apply(this,args);refresh(args[0]);return result;};
  IROHA_QUESTION_HOOKS.add('homonym-context',{before(){resetContext();},after(){refresh();}});
  const originalReveal=app.revealAnswer;
  if (typeof originalReveal==='function') {
    app.revealAnswer=function(...args){resetContext();const value=originalReveal.apply(this,args);refresh();return value;};
  }
  function mountSwitch(){
    const target=document.getElementById('iroha-settings-panel-reading') || document.getElementById('iroha-settings-panel-audio') || document.getElementById('settingsArea');
    if(!target) return;
    if (!document.getElementById('irohaHomonymSettingGroup')) {
      const group=document.createElement('div');
      group.className='set-group';
      group.id='irohaHomonymSettingGroup';
      group.innerHTML='<div class="set-group-title">동음이의어</div><div class="audio-policy-row"><span><b>동음이의어 문맥 표시</b></span><button id="irohaHomonymToggle" class="audio-switch" role="switch" type="button" aria-checked="true">켜짐</button></div>';
      target.appendChild(group);
      group.querySelector('button').addEventListener('click',()=>app.toggleHomonymContext());
    }
  }
  function syncSwitch(){
    mountSwitch();
    const button=document.getElementById('irohaHomonymToggle');
    if (!button) return;
    button.textContent=on?'켜짐':'꺼짐';
    button.setAttribute('aria-checked',on?'true':'false');
  }
  IROHA_SCREEN_HOOKS.add('homonym-settings',{after({args:[screen]}){if(screen==='settings')syncSwitch();}});
  app.toggleHomonymContext=function(){
    const next=!on;
    try{if(window.IROHA_STORAGE.status().unsaved)throw Error('미저장 기록을 먼저 확인해 주세요.');window.IROHA_STORAGE.setItem(STORAGE_KEY,next?'on':'off');on=next;}catch(error){app.showToast(String(error?.message||'설정을 저장하지 못했어요.'));return;}
    syncSwitch();
    // Current card is rendered only once; update context without changing answers or SRS.
    refresh();
  };
  function reviewContext(sourceKey,reverse,revealed){
    if(!on||(reverse&&!revealed))return null;
    const id=/^sid:(st-[a-z0-9-]+):meaning$/u.exec(String(sourceKey||''))?.[1];
    return id?contextById.get(id)||null:null;
  }
  function contextHTML(entry,revealed){
    return '<div class="jp-homonym-context phase3-review-context notranslate" role="note"><small>같은 발음 · 일본어 문맥</small><div class="jp-homonym-example" lang="ja">'+furigana(entry.j,entry.h)+'</div>'+(revealed?'<div class="phase3-context-translation" lang="ko">'+safe(entry.ko)+'</div>':'')+'</div>';
  }
  app.__homonymSenseDisplayV1={get enabled(){return on;},getEntry,refresh,reviewContext,contextHTML,exampleCount:examples.length};
  syncSwitch();
})();
