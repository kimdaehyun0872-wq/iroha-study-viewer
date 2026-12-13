

/* Car listening: audio-only, with independent A-D replay and concealed translations.
   Writes only an independent audio position checkpoint; never SRS, attempts, or scores. */
window.IROHA_CAR_LISTENING = (() => {
'use strict';
const app = window.app, exam = app?.exam;
if (!app || !exam || !window.IROHA_COMMANDS) return Object.freeze({available:false});
const $ = id => document.getElementById(id);
const SCREEN = 'car-listening', QUEUE_GAP_MS = 900, MAX_RESUME_SECONDS = 3600;
// 2026-12-07: leave time to say each part aloud before moving on: about as
// long as it took to hear it, plus a second (at least 1.5 s, at most 8 s).
const followPause = spokeMs => Math.min(8000, Math.max(1500, Math.round((Number(spokeMs) || 0) * 0.9) + 1000));
const labels = ['A','B','C','D'];
let run = null, epoch = 0, stage = 'paused', releaseWakeLock;
/* 2026-12-10 반복 설정: 횟수 1~5, 방식 each(한 문제씩) / loop(전체 바퀴). 기기 설정만 저장하고 학습 기록은 건드리지 않아요. */
const REPEAT_KEY = 'jp_car_repeat_v1';
function repeatSetting() {
  try {
    const v = JSON.parse(window.IROHA_STORAGE?.getItem(REPEAT_KEY) || 'null');
    const n = Number(v?.n);
    return {n: Number.isInteger(n) && n >= 1 && n <= 5 ? n : 1, mode: v?.mode === 'loop' ? 'loop' : 'each'};
  } catch { return {n: 1, mode: 'each'}; }
}
function saveRepeat(next) {
  const v = {...repeatSetting(), ...next};
  try { window.IROHA_STORAGE.setItem(REPEAT_KEY, JSON.stringify({n: v.n, mode: v.mode})); memRepeat = null; }
  catch (error) { console.warn('차에서 듣기 반복 설정 저장', error); app.showToast?.('반복 설정을 저장하지 못했어요. 이번 듣기에만 적용돼요.'); memRepeat = v; }
  if (run && run.rep > v.n) run.rep = v.n;
}
let memRepeat = null;
const repeatNow = () => memRepeat || repeatSetting();
// 한 문제만 들을 때는 '전체 바퀴'도 그 문제를 반복해요.
const loopsList = () => repeatNow().mode === 'loop' && !!run?.queueEnabled;
const sleepers = new Map();
/* Audio-only checkpoint: question IDs and recording position. */
const checkpointKey='jp_car_listening_checkpoint_v1',checkpointStore=window.IROHA_STORAGE;
function validateCheckpoint(root){
 if(!root||root.version!==1||!root.units||typeof root.units!=='object'||Array.isArray(root.units)||Object.keys(root.units).length>100)throw Error('이어 듣기 저장 형식을 확인해 주세요.');
 for(const [unit,row] of Object.entries(root.units)){
  const idList=v=>Array.isArray(v)&&v.length<=500&&v.every(x=>typeof x==='string'&&x.length>0&&x.length<=200)&&new Set(v).size===v.length;
  if(!unit||unit.length>200||!row||typeof row.questionId!=='string'||!row.questionId||row.questionId.length>200||!idList(row.queueIds)||!idList(row.selectedIds)||typeof row.queueEnabled!=='boolean'||typeof row.complete!=='boolean'||!Number.isFinite(row.at)||row.at<0||row.resumeAt!==undefined&&(!Number.isFinite(row.resumeAt)||row.resumeAt<0||row.resumeAt>MAX_RESUME_SECONDS))throw Error('이어 듣기 문항 정보를 확인해 주세요.');
 }
 return root;
}
function readCheckpoint(){
 const raw=checkpointStore.getItem(checkpointKey);return raw===null?{version:1,units:{}}:validateCheckpoint(JSON.parse(raw));
}
let warnedCheckpoint=false;
function persistCheckpoint(){
 if(!run||run.transient||!checkpointStore||checkpointStore.status().unsaved)return false;
 try{
  const current=run.questions[run.index];if(!current)return false;
  const ids=indices=>[...new Set([...indices].map(i=>String(run.questions[i]?.id??'')).filter(Boolean))];
  const state={questionId:String(current.id),queueIds:ids(run.queueIndices),selectedIds:ids(run.queueSelected),queueEnabled:!!run.queueEnabled,complete:stage==='complete',resumeAt:run.resumeAt};
  const root=readCheckpoint(),old=Object.hasOwn(root.units,run.unit)?root.units[run.unit]:null;
  if(old&&Object.keys(state).every(k=>JSON.stringify(old[k])===JSON.stringify(state[k])))return true;
  const units=Object.fromEntries(Object.entries(root.units).filter(([k])=>k!==run.unit));
  if(Object.keys(units).length>=100){const oldest=Object.entries(units).sort((a,b)=>a[1].at-b[1].at)[0];delete units[oldest[0]]}
  Object.defineProperty(units,run.unit,{value:{...state,at:Date.now()},enumerable:true,writable:true,configurable:true});
  const next={version:1,units};validateCheckpoint(next);checkpointStore.setItem(checkpointKey,JSON.stringify(next));warnedCheckpoint=false;return true;
 }catch(error){if(!warnedCheckpoint){warnedCheckpoint=true;console.warn('이어 듣기 위치 저장',error)}return false}
}
function savedFor(unit){
 try{
  const units=readCheckpoint().units,row=Object.hasOwn(units,unit.key)?units[unit.key]:null;if(!row)return null;
  const ids=new Map(unit.questions.map((q,i)=>[String(q.id),i])),index=ids.get(row.questionId);
  if(!Number.isInteger(index))return null;
  const map=items=>items.filter(id=>ids.has(id)).map(id=>ids.get(id));
  const queueIndices=map(row.queueIds),queueSelected=map(row.selectedIds),queueEnabled=row.queueEnabled&&queueIndices.includes(index);
  return{index,queueIndices,queueSelected,queueEnabled,complete:row.complete,resumeAt:row.resumeAt??0,at:row.at};
 }catch{return null}
}
function savedSessions(){
 const list=[];
 try{for(const unit of exam.reviewInventory().filter(u=>u.section==='listening')){
  const saved=savedFor(unit);if(saved)list.push({unit:unit.key,title:unit.title,index:saved.index,total:unit.questions.length,at:saved.at});
 }}catch{}
 return list.sort((a,b)=>b.at-a.at);
}
IROHA_BACKUP_JSON_KEYS.add(checkpointKey);
IROHA_BACKUP_VALIDATION.add('car-listening-checkpoint',snapshot=>{if(Object.hasOwn(snapshot,checkpointKey))validateCheckpoint(JSON.parse(snapshot[checkpointKey]));return snapshot});

const listeningUnit = () => {
  const key = window.IROHA_STORAGE?.getItem('jp_exam_active_unit_v1') || 'people';
  return exam.reviewInventory().find(unit => unit.key === key && unit.section === 'listening');
};
const isActive = () => exam.view === SCREEN && !!run && !!$('screen-exam')?.classList.contains('active');
const validAuto = token => token === epoch && isActive() && run.playing && !document.hidden;
const validChoice = (token, index) => token === epoch && isActive() && !run.playing && run.selected === index && !document.hidden;
const currentSource = () => run?.questions[run.index] || null;
function entries(source = currentSource()) {
  if (!source || !run || !window.IROHA_REPLAY_POLICY?.canReplay(source)) return [];
  return source.choices.slice(0,4).map((row,index) => {
    const choice = typeof row === 'string' ? {full:row} : row;
    return {
      label:labels[index],
      full:String(choice.full || choice.text || choice.label || choice.reading || choice.tts || '').trim(),
      reading:String(choice.reading || choice.tts || '').trim(),
      ko:String(choice.ko || choice.translation || choice.meaning || '').trim()
    };
  });
}
function clearDelays() {
  for (const [timer, done] of sleepers) { clearTimeout(timer); done(false); }
  sleepers.clear();
}
function sleep(ms, token) {
  return new Promise(resolve => {
    const timer = setTimeout(() => { sleepers.delete(timer); resolve(validAuto(token)); }, ms);
    sleepers.set(timer, resolve);
  });
}
function stopSound() {
  try { app.stopAllAudio(); } catch (error) { console.warn('차에서 듣기 음성 중지', error); }
}
function invalidate() { epoch += 1; clearDelays(); stopSound(); }
function queueNeighbor(step) {
  if (!run.queueEnabled) return run.index + step;
  const position = run.queueIndices.indexOf(run.index);
  return run.queueIndices[position+step] ?? -1;
}
function resetQuestion(index) {
  run.index = index;
  run.resumeAt = 0;
  run.selected = null;
  run.revealed = false;
}
function rememberPosition() {
  if (stage === 'repeat-gap') return;
  if (stage === 'gap') {
    const next = queueNeighbor(1);
    if (next >= 0) resetQuestion(next);
  } else if (stage === 'speaking') {
    const seconds = window.IROHA_RECORDED_AUDIO.positionFor(currentSource()?.audioRef);
    if (seconds > 0 && seconds <= MAX_RESUME_SECONDS) run.resumeAt = Math.round(seconds*1000)/1000;
  }
}
function syncWakeLock(playing) {
  if (playing) releaseWakeLock ??= window.IROHA_LISTENING_WAKE_LOCK?.hold();
  else { releaseWakeLock?.(); releaseWakeLock = null; }
}
function exit() {
  syncWakeLock(false);
  if (run) { rememberPosition(); persistCheckpoint(); }
  invalidate();
  run = null;
  stage = 'paused';
}
function pause() {
  if (!run || !run.playing && stage!=='choice-speaking') return;
  rememberPosition();
  run.playing = false;
  invalidate();
  stage = 'paused';
  update();
}
function updateChoiceUI() {
  if (!isActive()) return;
  const source = currentSource(), options = entries(source);
  const section = $('iroha-car-choices'), grid = $('iroha-car-choice-buttons'), detail = $('iroha-car-choice-detail');
  if (!section || !grid || !detail) return;
  section.hidden = options.length === 0;
  if (!options.length) { detail.hidden = true; grid.replaceChildren(); return; }
  // The question changes without rebuilding the playback controls. Rebuild only A-D buttons.
  if (grid.dataset.questionIndex !== String(run.index) || grid.children.length !== options.length) {
    grid.replaceChildren();
    options.forEach((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'iroha-car-choice-button';
      button.dataset.carAction = 'choice';
      button.dataset.choiceIndex = String(index);
      button.setAttribute('aria-label', `${entry.label} 선택지 다시 듣기`);
      button.textContent = `${entry.label} 다시 듣기`;
      grid.appendChild(button);
    });
    grid.dataset.questionIndex = String(run.index);
  }
  for (const button of grid.children) {
    const index = Number(button.dataset.choiceIndex), active = run.selected === index;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  }
  if (run.selected === null || !options[run.selected]) { detail.hidden = true; return; }
  const chosen = options[run.selected];
  detail.hidden = false;
  $('iroha-car-choice-label').textContent = `${chosen.label} 선택지`;
  $('iroha-car-japanese').textContent = chosen.full || chosen.reading || '일본어 문장이 제공되지 않아요.';
  const reading = $('iroha-car-reading');
  reading.textContent = chosen.reading !== chosen.full ? chosen.reading : '';
  reading.hidden = !reading.textContent;
  const meaning = $('iroha-car-meaning');
  const reveal = $('iroha-car-reveal');
  meaning.textContent = !chosen.ko ? '한국어 해석 자료가 없어요.' : run.revealed ? chosen.ko : '●●● ●●● ●●● ●●●';
  meaning.classList.toggle('masked', !!chosen.ko && !run.revealed);
  reveal.disabled = !chosen.ko;
  reveal.setAttribute('aria-expanded', String(!!run.revealed));
  reveal.setAttribute('aria-label', run.revealed ? '한국어 해석 다시 가리기' : '한국어 해석 보기');
  $('iroha-car-meaning-hint').textContent = '';
}
function update() {
  if (!isActive()) return;
  syncWakeLock(run.playing || stage === 'choice-speaking');
  const total = run.questions.length, current = run.index + 1;
  const count = $('iroha-car-count'), status = $('iroha-car-status'), toggle = $('iroha-car-toggle');
  if (count) count.textContent = `${current} / ${total}` + (run.queueEnabled && !run.transient ? ` · 선택 ${run.queueIndices.indexOf(run.index)+1} / ${run.queueIndices.length}` : '');
  const item = run.transient ? `${run.origins[run.index]} · ${currentSource().sourceNo??currentSource().id}번` : `${current}번 문제`;
  const rp = repeatNow(), lap = rp.n > 1 ? (loopsList() ? ` · ${run.rep}/${rp.n}바퀴째` : ` · ${run.rep}/${rp.n}회째`) : '';
  if (status) status.textContent = stage === 'speaking' ? `${item} 재생 중${lap}` :
    stage === 'gap' ? '선택한 다음 번호 준비 중' + lap :
    stage === 'repeat-gap' ? (loopsList() ? `처음 번호부터 다시 (${run.rep}/${rp.n}바퀴째)` : `같은 문제 다시 듣기 준비 중 (${run.rep}/${rp.n}회째)`) :
    stage === 'choice-speaking' ? `${labels[run.selected] || ''} 재생 중` :
    stage === 'choice-paused' ? '일시정지' :
    stage === 'complete' ? (run.queueEnabled ? '선택 번호 연속 듣기 완료' : '현재 문제 듣기 완료') :
    stage === 'failed-choice' ? '재생 실패' :
    stage === 'failed' ? '재생 실패' :
    '일시정지';
  if (toggle) {
    toggle.textContent = run.playing ? '■ 멈춤' : stage === 'complete' ? (run.queueEnabled ? '▶ 선택 번호 다시 듣기' : '▶ 다시 듣기') : run.resumeAt > 0 ? '▶ 이어 듣기' : '▶ 듣기';
    toggle.setAttribute('aria-label', toggle.textContent);
  }
  const prev = $('iroha-car-prev'), next = $('iroha-car-next');
  if (prev) prev.disabled = queueNeighbor(-1)<0;
  if (next) { const index=queueNeighbor(1); next.disabled=index<0||index>=total; }
  updateChoiceUI();
  updateQueueUI();
  updateRepeatUI();
}
function updateRepeatUI() {
  const box = $('iroha-car-repeat'); if (!box) return;
  const rp = repeatNow();
  for (const b of box.querySelectorAll('[data-car-action="repeat-n"]')) { const on = Number(b.dataset.n) === rp.n; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); }
  for (const b of box.querySelectorAll('[data-car-action="repeat-mode"]')) { const on = b.dataset.mode === rp.mode; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); }
  const help = $('iroha-car-repeat-help');
  if (help) help.textContent = rp.n === 1 ? '한 번씩 듣고 멈춰요. 연속 듣기는 고른 번호를 한 바퀴만 돌아요.'
    : rp.mode === 'each' ? `한 문제를 ${rp.n}번 들은 뒤 다음 문제로 넘어가요. (예: 1번 ×${rp.n} → 2번 ×${rp.n})`
    : `연속 듣기에서 고른 번호를 처음부터 끝까지 ${rp.n}바퀴 돌아요. 한 문제만 들을 때는 그 문제를 ${rp.n}번 들어요.`;
}
function updateQueueUI(){
  if(!run)return;
  persistCheckpoint();
  const action=$('iroha-car-queue-run'),label=$('iroha-car-queue-selection');
  if(action)action.disabled=!run.queueSelected.size;
  if(label)label.textContent=run.queueSelected.size?`선택: ${[...run.queueSelected].sort((a,b)=>a-b).map(i=>i+1).join(', ')}번`:'번호를 선택해 주세요.';
}
function render() {
  if (!run) { exam.view = 'hub'; return exam.renderHub(); }
  $('screen-exam')?.classList.remove('exam-reading');
  exam.setHead('청해 · 차에서 듣기', run.title || '차에서 듣기');
  const view = $('examView');
  view.innerHTML = `<section class="exam-card iroha-car-player" aria-label="차에서 듣기">
    <div class="iroha-car-tag">차에서 듣기</div>
    <h2 class="iroha-car-title">${escapeHTML(run.title || '청해 단원')}</h2>
    <div id="iroha-car-count" class="iroha-car-count">1 / ${run.questions.length}</div>
    <details class="iroha-car-queue" id="iroha-car-queue"${run.transient?' hidden':''}><summary>번호 선택 · 연속 듣기</summary>
      <div class="iroha-car-queue-numbers" role="group" aria-label="연속 재생할 문제 번호 선택">${run.questions.map((q,i)=>`<label><input type="checkbox" data-car-index="${i}" ${run.queueSelected.has(i)?'checked':''}><span>${i+1}</span></label>`).join('')}</div>
      <p id="iroha-car-queue-selection" class="iroha-car-queue-help"></p>
      <button type="button" class="iroha-car-queue-run" id="iroha-car-queue-run" data-car-action="start-queue" disabled>선택 번호 연속 듣기</button>
    </details>
    <div class="iroha-car-repeat" id="iroha-car-repeat" role="group" aria-label="반복 설정">
      <div class="iroha-car-repeat-row"><span>반복</span><div class="iroha-car-seg iroha-car-seg-5">${[1,2,3,4,5].map(n=>`<button type="button" data-car-action="repeat-n" data-n="${n}" aria-label="${n}회 반복">${n}회</button>`).join('')}</div></div>
      <div class="iroha-car-repeat-row"><span>방식</span><div class="iroha-car-seg"><button type="button" data-car-action="repeat-mode" data-mode="each">한 문제씩</button><button type="button" data-car-action="repeat-mode" data-mode="loop">전체 바퀴</button></div></div>
      <p id="iroha-car-repeat-help" class="iroha-car-repeat-help"></p>
    </div>
    <p id="iroha-car-status" role="status" class="iroha-car-status"></p>
    <button type="button" class="iroha-car-main" id="iroha-car-toggle" data-car-action="toggle">일시정지</button>
    <div class="iroha-car-controls">
      <button type="button" id="iroha-car-prev" data-car-action="prev">이전 문제</button>
      <button type="button" id="iroha-car-next" data-car-action="next">다음 문제</button>
    </div>
    <section class="iroha-car-choices" id="iroha-car-choices" hidden>

      <div id="iroha-car-choice-buttons" class="iroha-car-choice-grid" role="group" aria-label="선택지 개별 다시 듣기"></div>
      <div id="iroha-car-choice-detail" class="iroha-car-choice-detail" hidden>
        <div class="iroha-car-choice-head"><strong id="iroha-car-choice-label"></strong></div>
        <p id="iroha-car-japanese" class="iroha-car-japanese" lang="ja"></p>
        <p id="iroha-car-reading" class="iroha-car-reading" lang="ja" hidden></p>
        <button type="button" id="iroha-car-reveal" data-car-action="reveal" class="iroha-car-translation" aria-expanded="false"><span id="iroha-car-meaning" class="iroha-car-meaning masked"></span><small id="iroha-car-meaning-hint">터치하면 한국어 해석 표시</small></button>
      </div>
    </section>

    <button type="button" class="iroha-car-back" data-car-action="restart">▶ 처음부터 듣기</button>
    <button type="button" class="iroha-car-back" data-car-action="exit">단원 목록으로</button>
  </section>`;
  update();
}
function speechRows(source) {
  if (source?.choices?.length && !source.kind) {
    return source.choices.map((choice, index) =>
      `${(['いちばん', 'にばん', 'さんばん', 'よんばん'][index] || String(index + 1))}。${choice.reading || choice.full || choice.tts || ''}`
    ).filter(row => row.trim().length > 3);
  }
  const full = source?.tts || source?.reading || source?.full || '';
  return full.trim() ? [full] : [];
}
async function playCurrent() {
  if (!run || !run.playing || !isActive()) return;
  const token = epoch, source = currentSource();
  stage = 'speaking'; update();
  let result = {ok:true};
  let lastSpoke = 0;
  try {
    if (source.audioRef) {
      const heardFrom = Date.now();
      if (!window.IROHA_RECORDED_AUDIO?.play) throw Error('원음 재생 기능을 찾지 못했어요.');
      result = await window.IROHA_RECORDED_AUDIO.play(source.audioRef,null,{resumeAt:run.resumeAt});
      lastSpoke = Date.now() - heardFrom;
    } else {
      const rows = speechRows(source);
      if (!rows.length) throw Error('읽을 수 있는 문제 음성이 없어요.');
      const release = window.IROHA_SPEECH_CONTROLS?.hold?.();
      try {
        for (let i = 0; i < rows.length && validAuto(token); i++) {
          const heardFrom = Date.now();
          result = await app.media.speak(rows[i], window.IROHA_LISTEN_SPEED.read());
          lastSpoke = Date.now() - heardFrom;
          if (result?.ok === false || !validAuto(token)) break;
          if (i < rows.length - 1 && !await sleep(followPause(lastSpoke), token)) break;
        }
      } finally { release?.(); }
    }
  } catch (error) {
    console.warn('차에서 듣기 전체 재생 오류', error);
    result = {ok:false};
  }
  if (!validAuto(token)) return;
  if (result?.ok === false) { run.playing = false; stage = 'failed'; update(); return; }
  run.resumeAt = 0;
  const rp = repeatNow(), pauseMs = Math.max(QUEUE_GAP_MS, followPause(lastSpoke));
  // 같은 문제 반복: '한 문제씩'이거나, 한 문제만 듣는 중일 때 (2026-12-10)
  if (!loopsList() && run.rep < rp.n) {
    run.rep += 1; stage = 'repeat-gap'; update();
    if (!await sleep(pauseMs, token) || !validAuto(token)) return;
    run.selected = null; run.revealed = false;
    playCurrent(); return;
  }
  if (!run.queueEnabled) {
    // Ordinary listening is intentionally a single-question action.
    run.playing = false; stage = 'complete'; update(); return;
  }
  const next = queueNeighbor(1);
  if (next < 0) {
    // 전체 바퀴: 마지막 번호까지 들었으면 처음 번호로 돌아가요.
    if (loopsList() && run.rep < rp.n) {
      run.rep += 1; resetQuestion(run.queueIndices[0]); stage = 'repeat-gap'; update();
      if (!await sleep(pauseMs, token) || !validAuto(token)) return;
      playCurrent(); return;
    }
    run.playing = false; stage = 'complete'; update(); return;
  }
  stage = 'gap'; update();
  if (!await sleep(pauseMs, token) || !validAuto(token)) return;
  resetQuestion(next);
  if (!loopsList()) run.rep = 1;
  playCurrent();
}
async function playChoice(index) {
  const choices = entries();
  if (!run || !isActive() || document.hidden || !choices[index]) return;
  // Never touch study progress. An individual replay always cancels the automatic timer.
  if (run.playing) { if (stage==='speaking') rememberPosition(); run.playing = false; }
  invalidate();
  if (run.selected !== index) run.revealed = false;
  run.selected = index;
  stage = 'choice-speaking'; update();
  const token = epoch, source = currentSource(), choice = choices[index];
  let result = {ok:true};
  try {
    const range = source.audioChoiceRanges?.[index];
    if (source.audioRef && range && window.IROHA_RECORDED_AUDIO?.play) {
      result = await window.IROHA_RECORDED_AUDIO.play(source.audioRef, range);
    } else {
      const text = choice.reading || choice.full;
      if (!text) throw Error('이 선택지에 읽을 일본어 문장이 없어요.');
      const release = window.IROHA_SPEECH_CONTROLS?.hold?.();
      try { result = await app.media.speak(text, window.IROHA_LISTEN_SPEED.read()); }
      finally { release?.(); }
    }
  } catch (error) {
    console.warn('차에서 듣기 선택지 재생 오류', error);
    result = {ok:false};
  }
  if (!validChoice(token, index)) return;
  stage = result?.ok === false ? 'failed-choice' : 'choice-paused';
  update();
}
function revealTranslation() {
  if (!run || run.selected === null || !entries()[run.selected]?.ko) return;
  run.revealed = !run.revealed;
  updateChoiceUI();
}
function resume() {
  if (!run || !isActive() || document.hidden) return;
  if (stage === 'complete' && run.queueEnabled) resetQuestion(run.queueIndices[0]);
  if (stage === 'complete' || !run.rep) run.rep = 1;
  invalidate();
  run.selected = null; run.revealed = false;
  run.playing = true;
  playCurrent();
}
function jump(step) {
  if (!run) return;
  const next = queueNeighbor(step);
  if (next<0 || next>=run.questions.length) return;
  const wasPlaying = run.playing;
  invalidate();
  resetQuestion(next);
  if (!loopsList()) run.rep = 1;
  stage = wasPlaying ? 'speaking' : 'paused';
  update();
  if (wasPlaying) playCurrent();
}
function startQueue() {
  if (!run || !isActive() || document.hidden) return;
  const indices=[...run.queueSelected].sort((a,b)=>a-b);
  if (!indices.length) return;
  invalidate();
  run.queueIndices=indices;
  run.queueEnabled=true;
  resetQuestion(indices[0]);
  run.rep=1;
  run.playing=true;
  playCurrent();
}
function openRun(state, complete=false) {
  exit();
  if (!$('screen-exam').classList.contains('active')) {
    app.pushNav();
    app.switchScreen('exam');
  }
  run=state;
  run.rep=1;
  stage=complete?'complete':'paused';
  exam.go(SCREEN);
  resume();
}
function start() {
  const unit=listeningUnit();
  if (!unit?.questions?.length) return app.showToast('현재 단원에 들을 청해 문제가 없어요.');
  const saved=savedFor(unit);
  openRun({
    unit:unit.key,title:unit.title,questions:unit.questions.slice(),index:saved?.index??0,
    playing:false,selected:null,revealed:false,queueEnabled:saved?.queueEnabled??false,
    queueIndices:saved?.queueIndices??[],queueSelected:new Set(saved?.queueSelected??[]),
    resumeAt:saved?.resumeAt??0
  },saved?.complete);
}
function restart() {
  if (!run||!isActive()) return;
  invalidate();
  resetQuestion(0);
  run.rep=1;
  run.playing=false;
  if (!run.transient) { run.queueEnabled=false; run.queueIndices=[]; }
  stage='paused';
  update();
}
function startUnit(key) {
  if (checkpointStore.status().unsaved) return app.showToast('미저장 기록을 먼저 확인해 주세요.');
  if (!exam.reviewInventory().some(unit=>unit.key===key&&unit.section==='listening')) return false;
  app.openExamHub();
  exam.selectUnit(key);
  return start();
}
function unitMisses(unit) {
  return unit.questions.filter(question=>{
    const wrong=unit.data.wrong?.[String(question.id)], quality=unit.data.qSrs?.[String(question.id)]?.lastQuality;
    return Number(wrong?.count)>0 && (quality===undefined?!wrong.unsure:Number(quality)===1);
  }).map(question=>({unit:unit.key,id:question.id}));
}
function wrongQueue(rows) {
  if (!rows.length) return [];
  const units=new Map(exam.reviewInventory().filter(unit=>unit.section==='listening').map(unit=>[unit.key,unit]));
  const used=new Set();
  return rows.flatMap(row=>{
    const key=row.unit+':'+row.id,unit=units.get(row.unit);
    const question=unit?.questions.find(item=>String(item.id)===String(row.id));
    if (!question||used.has(key)) return [];
    used.add(key);
    return [{question,title:unit.title}];
  });
}
function mountWrongButton(card,rows) {
  if (!card || card.querySelector('[data-car-wrong-listen]')) return;
  const queue=wrongQueue(rows);
  if (!queue.length) return;
  const button=document.createElement('button');
  button.type='button';
  button.className='exam-btn iroha-wrong-listen-button';
  button.dataset.carWrongListen='';
  button.textContent=`틀린 문제 ${queue.length}개 듣기`;
  button.addEventListener('click',()=>{
    openRun({
      transient:true,title:'틀린 문제 듣기',index:0,questions:queue.map(row=>row.question),
      origins:queue.map(row=>row.title),playing:false,selected:null,revealed:false,queueEnabled:true,
      queueIndices:queue.map((_,index)=>index),queueSelected:new Set(),resumeAt:0
    });
  });
  (card.querySelector('.exam-row-actions,.iroha-completion-actions')||card).prepend(button);
}
function addEntry() {
  if (exam.view !== 'hub') return;
  const unit = listeningUnit();
  if (!unit) return;
  const unlimited = $('examView')?.querySelector('[data-practice="start"]');
  const entry = unlimited?.closest('.ui-practice-entry');
  if (!entry) return;
  entry.classList.add('iroha-car-entry');
  if (!entry.querySelector('[data-car-action="start"]')) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'exam-action iroha-car-entry-button';
    button.dataset.carAction = 'start';
    button.innerHTML = '<b>차에서 듣기</b>';
    entry.appendChild(button);
  }
  const saved=savedFor(unit),label=entry.querySelector('[data-car-action="start"] b');
  if(label)label.textContent=saved&&saved.index>0?'차에서 듣기 · '+(saved.index+1)+'번부터':'차에서 듣기';
}
window.IROHA_COMMANDS.extend(exam, 'render', 'car-listening:render', previous=>function () {
  if (this.view === SCREEN) return render();
  // The app's history navigation can restore the hub without calling exam.back.
  // Release the car player whenever another exam view is actually rendered.
  if (run) exit();
  const answer = previous.apply(this,arguments);
  addEntry(); return answer;
});
window.IROHA_COMMANDS.extend(exam, 'renderHub', 'car-listening:renderHub', previous=>function () {
  const answer = previous.apply(this,arguments);
  addEntry(); return answer;
});
window.IROHA_COMMANDS.extend(exam, 'back', 'car-listening:back', previous=>function () {
  if (this.view === SCREEN) exit();
  return previous.apply(this,arguments);
});
IROHA_SCREEN_HOOKS.add('car-listening', { before(screen) {
  if (run && screen !== 'exam') exit();
} });
$('screen-exam')?.addEventListener('change', event=>{
  const input=event.target.closest('input[data-car-index]');
  if(!input||!run||!isActive())return;
  const index=Number(input.dataset.carIndex);
  if(!Number.isInteger(index)||index<0||index>=run.questions.length)return;
  if(input.checked)run.queueSelected.add(index);else run.queueSelected.delete(index);
  updateQueueUI();
});
$('screen-exam')?.addEventListener('click', event => {
  const button = event.target.closest('[data-car-action]');
  if (!button || button.disabled) return;
  switch (button.dataset.carAction) {
    case 'start': start(); break;
    case 'start-queue': startQueue(); break;
    case 'toggle': run?.playing ? pause() : resume(); break;
    case 'prev': jump(-1); break;
    case 'next': jump(1); break;
    case 'choice': playChoice(Number(button.dataset.choiceIndex)); break;
    case 'reveal': revealTranslation(); break;
    case 'restart': restart(); break;
    case 'repeat-n': saveRepeat({n: Number(button.dataset.n)}); if (run && !run.playing && stage === 'complete') run.rep = 1; update(); break;
    case 'repeat-mode': saveRepeat({mode: button.dataset.mode === 'loop' ? 'loop' : 'each'}); if (run) run.rep = Math.min(run.rep || 1, repeatNow().n); update(); break;
    case 'exit': exit(); exam.go('hub'); break;
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && isActive()) pause(); }, true);
window.addEventListener('pagehide', () => { if (run) exit(); }, true);
(() => {
  if (document.getElementById('iroha-car-repeat-style')) return;
  const css = document.createElement('style'); css.id = 'iroha-car-repeat-style';
  css.textContent = `html body #screen-exam .iroha-car-repeat{margin:16px 0 4px;padding:12px;border:1px solid var(--app-line,#e7e3f5);border-radius:14px;background:var(--app-bg,#f6f7f9);text-align:left;}
html body #screen-exam .iroha-car-repeat-row{display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;gap:8px;margin-bottom:8px;}
html body #screen-exam .iroha-car-repeat-row>span{font-size:var(--fs-caption);font-weight:800;color:var(--app-muted,#6b6585);}
html body #screen-exam .iroha-car-seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;}
html body #screen-exam .iroha-car-seg button{min-width:0;min-height:44px;padding:6px 2px;border:1px solid var(--app-line,#e7e3f5);border-radius:10px;background:var(--app-surface,#fff);color:var(--app-ink,#2a2540);font-size:var(--fs-note);font-weight:750;word-break:keep-all;}
html body #screen-exam .iroha-car-seg button.selected{border-color:var(--app-accent,#6c5ce7);background:var(--app-accent-soft,#edf0ff);color:var(--app-accent,#6c5ce7);box-shadow:inset 0 0 0 1px var(--app-accent,#6c5ce7);}
html body #screen-exam .iroha-car-repeat-help{margin:4px 2px 0;font-size:var(--fs-caption);line-height:1.6;color:var(--app-muted,#6b6585);word-break:keep-all;}`;
  document.head.appendChild(css);
})();
addEntry();
return Object.freeze({start, startUnit, savedSessions, validateCheckpoint, unitMisses, mountWrongButton, pause, resume, exit, getState:() => run ? {unit:run.unit,index:run.index,total:run.questions.length,playing:run.playing,stage,selected:run.selected,revealed:run.revealed,queueEnabled:run.queueEnabled,queueIndices:run.queueIndices.slice(),queueSelected:[...run.queueSelected]} : null});
})();

