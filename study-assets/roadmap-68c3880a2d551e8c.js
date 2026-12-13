/* 오늘의 로드맵 (2026-12-09, 1~4단계)
   1단계: 6칸 로드맵, 도장, 하루 한 번 더 하기, 신규 분리, 단어 이어 풀기와 섞기
   2단계: 난이도 (내 기록으로 자동, 직접 바꾸기), 단어는 어려움 먼저
   3단계: ⑥ 오늘의 약점 자동 고르기, 약한 한자 문장, 계속 틀리는 단어(집중 카드) 화면
   4단계: 이번 주 칸, 일요일 복습
   수정(12-09): 학습 달력 맨 위·여백, 로드맵 생기기 전에 푼 오늘 학습도 칸에 반영
   기존 학습 화면과 복습 일정은 그대로 쓰고, 이 파일은 세기, 고르기, 화면을 맡는다. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const KEY = 'jp_roadmap_v1', WEEK = 'jp_roadmap_week_v1', FOCUS = 'jp_roadmap_focus_v1', DIFF = 'jp_roadmap_diff_v1', EVE = 'jp_evening_errors_v1';
const STAMP_KEY = 'jp_stamp_quota_v1', FROM = '2026-12-09', OLD_FROM = '2026-12-06';
const HIDE = ['rbExamDrillReviewBtn', 'irohaTodayPracticeBtn', 'studyKanjiCardsLink', 'irohaNextStudyAction', 'rbDailyComplete', 'rbConnBtn', 'tidyNext', 'tidyMore'];
const store = () => window.IROHA_STORAGE;
const parse = (s, f) => { try { return s == null ? f : JSON.parse(s); } catch { return f; } };
const fmt = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'});
const dayOf = t => fmt.format(new Date(t));
const day = () => { try { return window.IROHA_REVIEW_POLICY.day(); } catch { return dayOf(Date.now()); } };
const addDays = (d, n) => dayOf(Date.parse(d + 'T12:00:00+09:00') + n * 864e5);
const isSunday = d => new Date(Date.parse(d + 'T12:00:00+09:00')).getUTCDay() === 0;
const getJSON = (k, f) => parse(store()?.getItem(k), f);
const setJSON = (k, v) => { try { store()?.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const toast = t => { try { window.app?.showToast?.(t); } catch {} };

// ---------- 칸 ----------
const SLOTS = [
 {id: 'wrong', no: '①', title: '오답 다시 풀기', min: 8},
 {id: 'listening', no: '②', title: '청해 문제', base: 10, more: 10, min: 15, ids: ['rbExamReviewHomeBtn', 'extraListeningReview']},
 {id: 'reading', no: '③', title: '독해 문제', base: 10, more: 10, min: 10, ids: ['rbExamReadingHomeBtn', 'extraReadingReview']},
 {id: 'word', no: '④', title: '단어 카드', base: 100, more: 50, min: 12, ids: ['rbWordReviewBtn', 'rbMasteredCheckBtn', 'extraWordReview']},
 {id: 'kanji', no: '⑤', title: '한자 읽기', base: 20, min: 5},
 {id: 'weak', no: '⑥', title: '오늘의 약점', base: 20, min: 10},
];
const BY = Object.fromEntries(SLOTS.map(s => [s.id, s]));
// 하루 한도 (2026-12-10): 끝이 있어야 강박이 안 생긴다.
const WEAK_DAY = 20;        // ⑥ 약한 한자 문장 + 계속 틀리는 단어, 어느 경로든 합쳐서
const NEW_WORD_DAY = 30;    // 신규 단어 (신규 청해·독해 10개씩은 daily-20-policy에서)
const NEW_EXAM = {rbExamListeningNewHomeBtn: 'listening', rbExamReadingNewHomeBtn: 'reading'};
const newExamToday = id => { try { const P = window.IROHA_DAILY_20, ex = window.app?.exam; return P && ex ? P.examProgress(ex, NEW_EXAM[id], 'new').answered : 0; } catch { return 0; } };
const newExamFull = id => newExamToday(id) >= (window.IROHA_DAILY_20?.newExamLimit || 10);
const t2 = id => NEW_EXAM[id] === 'reading' ? '독해' : '청해';
const newWordsToday = () => { try { const v = getJSON('jp_daily_new_actual_v1', null), d = new Date(), t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return v?.date === t && Array.isArray(v.keys) ? new Set(v.keys).size : 0; } catch { return 0; } };

// ---------- 오늘 기록 ----------
let mem = null;
function read() {
 const d = day();
 if (mem?.day === d) return mem;
 const v = getJSON(KEY, null);
 if (v && v.v === 1 && v.day === d && v.n) { v.v = 2; v.n.weak = 0; v.weak = null; }   // 1단계 기록 이어받기
 mem = v && v.v === 2 && v.day === d && v.n ? v : {v: 2, day: d, n: {wrong: 0, listening: 0, reading: 0, word: 0, weak: 0}, more: {}, seen: [], fast: v?.fast || {}, weak: null};
 return mem;
}
const save = () => setJSON(KEY, mem);

// 이번 주 기록: 날짜별 칸별 [푼 수, 맞힌 수]
function weekRead() { const v = getJSON(WEEK, null); return v && v.v === 1 && v.days ? v : {v: 1, days: {}}; }
function weekAdd(slot, ok) {
 const w = weekRead(), d = day(), row = w.days[d] || (w.days[d] = {});
 const c = row[slot] || (row[slot] = [0, 0]);
 c[0]++; if (ok) c[1]++;
 const keep = Object.keys(w.days).sort().slice(-21);
 w.days = Object.fromEntries(keep.map(k => [k, w.days[k]]));
 setJSON(WEEK, w);
}
function weekMark(field, value) { const w = weekRead(), d = day(); (w.days[d] || (w.days[d] = {}))[field] = value; setJSON(WEEK, w); }

// ---------- 지금 할 수 있는 양 ----------
function st(id) { try { const s = window.IROHA_HOME_ACTIONS?.state?.(id); return s && !s.disabled ? Math.max(0, Number(s.count) || 0) : 0; } catch { return 0; } }
function kanjiProgress() {
 const p = parse(window.__studyCloud?.kanji?.progress, null), kday = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
 if (!p) return null;
 return {done: p.day === kday ? (p.completed || []).length : 0, exhausted: p.day === kday && !!p.exhausted};
}
const connDone = () => { try { return Number(window.IROHA_CONN?._state?.().day?.done) || 0; } catch { return 0; } };
const cap = (slot, r = read()) => (slot.base || 0) + (r.more[slot.id] ? slot.more || 0 : 0);

// ---------- 난이도 (2단계) ----------
const LV = {hard: '어려움', mid: '보통', easy: '쉬움'};
function diffRead() { const v = getJSON(DIFF, null); return v && v.v === 1 && v.items ? v : {v: 1, items: {}}; }
function wordLevel(key) {
 const r = window.app?.srs?.data?.[key];
 const ov = diffRead().items[key];
 if (ov && r) {
  // 직접 바꾼 난이도는 다음에 틀리거나 연속으로 3번 더 맞힐 때까지 유지
  if (Number(r.lapses) > ov.lapses || Number(r.successStreak) >= ov.streak + 3) { const d = diffRead(); delete d.items[key]; setJSON(DIFF, d); }
  else return {lv: ov.lv, why: '직접 바꾼 난이도'};
 }
 if (!r || !(Number(r.lastReviewAt) > 0)) return {lv: 'mid', why: '처음 보는 단어'};
 const lapses = Number(r.lapses) || 0, q = Number(r.lastQuality) || 0, ms = Number(r.avgResponseMs) || 0, streak = Number(r.successStreak) || 0;
 const why = [];
 if (lapses >= 2) why.push(lapses + '번 틀림');
 if (q === 2) why.push('지난번 헷갈림');
 if (ms > 8000) why.push('답이 오래 걸림');
 if (why.length) return {lv: 'hard', why: why.join(', ')};
 if (streak >= 3 && (!ms || ms <= 2500)) return {lv: 'easy', why: `연속 ${streak}번 빠르게 맞힘`};
 return {lv: 'mid', why: lapses === 1 ? '1번 틀림' : streak ? `맞힌 횟수 ${streak}번, 아직 3번 미만` : '보통'};
}
function setWordLevel(key, lv) {
 const r = window.app?.srs?.data?.[key] || {}, d = diffRead();
 d.items[key] = {lv, lapses: Number(r.lapses) || 0, streak: Number(r.successStreak) || 0, at: Date.now()};
 const keys = Object.keys(d.items); if (keys.length > 3000) for (const k of keys.slice(0, keys.length - 3000)) delete d.items[k];
 setJSON(DIFF, d);
}
const wordKey = row => { try { const k = window.app.getItemKey(row, 'srs'); return window.app._v17CanonicalKey?.(k) || k; } catch { return ''; } };

// ---------- ⑥ 오늘의 약점 고르기 (3단계) ----------
const eveRecords = () => Object.values(getJSON(EVE, {})?.records || {});
function focusRead() { const v = getJSON(FOCUS, null); return v && v.v === 1 ? v : {v: 1, kanji: {}, word: {}}; }
function wordsMap() { try { return window.app._rbMap(window.app._rbCombinedWords()); } catch { return new Map(); } }
function weakKanji() {
 const f = focusRead().kanji, since = Date.now() - 7 * 864e5;
 return eveRecords().filter(r => r.family === 'kanji-reading' && Number(r.count) >= 2 && Number(r.lastAt) >= since && r.question?.lines?.length && !(f[r.id]?.s >= 3))
  .sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
}
function weakWords() {
 const data = window.app?.srs?.data || {}, f = focusRead().word, map = wordsMap(), since = Date.now() - 7 * 864e5, out = [];
 for (const [key, r] of Object.entries(data)) {
  const lap = Number(r?.lapses) || 0;
  if (lap < 3 || !(Number(r.lastReviewAt) >= since)) continue;
  const g = f[key];
  if (g && g.s >= 3 && lap <= g.lap) continue;   // 집중 카드를 졸업한 뒤 다시 틀리지 않았으면 제외
  const raw = map.get(key);
  if (raw && raw.h && raw.a) out.push({key, raw, lap});
 }
 return out.sort((a, b) => b.lap - a.lap);
}
function connRate() {
 try {
  const s = window.IROHA_CONN?._state?.(); if (!s?.q) return null;
  let seen = 0, wrong = 0;
  for (const v of Object.values(s.q)) { seen += Number(v[0]) || 0; wrong += Number(v[2]) || 0; }
  return seen >= 10 ? 1 - wrong / seen : null;
 } catch { return null; }
}
function weakListening() { return eveRecords().filter(r => r.status === 'pending' && /listening/.test(r.family)).length; }
const WEAK = {
 kanji: {title: '약한 한자 문장', goal: 20},
 word: {title: '계속 틀리는 단어', goal: 20},
 conn: {title: '품사접속', goal: 20},
 listening: {title: '틀린 청해 다시 듣기', goal: 10},
};
function pickWeak() {
 const r = read();
 if (r.weak?.type) return r.weak;
 if (!window.app?.srs?.data) return null;
 const w = weekRead(), d = day(), prev = [w.days[addDays(d, -1)]?.weakType, w.days[addDays(d, -2)]?.weakType];
 const tired = t => prev[0] === t && prev[1] === t;   // 같은 약점 3일 연속 금지
 const k = weakKanji().length, wd = weakWords().length, rate = connRate(), li = weakListening();
 const cands = [
  k ? {type: 'kanji', score: Math.min(3, k / 6), why: `2번 이상 틀린 한자 문장 ${k}개`} : null,
  wd ? {type: 'word', score: Math.min(3, wd / 8), why: `3번 이상 틀린 단어 ${wd}개`} : null,
  rate !== null && rate < 0.7 ? {type: 'conn', score: (0.7 - rate) * 10, why: `품사접속 정답률 ${Math.round(rate * 100)}%`} : null,
  li >= 5 ? {type: 'listening', score: Math.min(3, li / 10), why: `다시 들을 청해 오답 ${li}개`} : null,
 ].filter(Boolean).filter(c => !tired(c.type)).sort((a, b) => b.score - a.score);
 const pick = cands[0] || {type: 'conn', why: '눈에 띄는 약점이 없는 날'};
 // 한자, 단어는 20개보다 적으면 다른 쪽으로 채움
 let goal = WEAK[pick.type].goal;
 if (pick.type === 'kanji' || pick.type === 'word') goal = Math.min(20, k + wd) || 20;
 r.weak = {type: pick.type, why: pick.why, goal};
 save(); weekMark('weakType', pick.type);
 return r.weak;
}

// ---------- 칸 상태 ----------
function status(slot) {
 const r = read(), sunday = isSunday(r.day);
 if (slot.id === 'wrong') {
  const ready = st('wrong-review'), n = r.n.wrong;
  let waiting = 0; try { waiting = Number(window.IROHA_HOME_ACTIONS?.state?.('wrong-review')?.waiting) || 0; } catch {}
  return {done: !ready, count: n, left: ready, badge: ready ? ready + '개' : n ? n + '개 완료' : '없음',
   detail: ready ? (n ? `오늘 ${n}개 풀었어요, ${ready}개 남음` : sunday ? `이번 주 틀린 청해, 독해까지 ${ready}개` : `전날까지 틀린 문제 ${ready}개`)
    : n ? `오늘 ${n}개 다시 풀었어요` : '오늘 다시 풀 오답이 없어요' + (waiting ? `, 오늘 틀린 ${waiting}개는 내일 나와요` : '')};
 }
 if (sunday && (slot.id === 'listening' || slot.id === 'reading')) return {done: true, rest: true, count: 0, badge: '쉬는 날', detail: '일요일은 ①에서 이번 주 틀린 문제를 다시 풀어요'};
 if (slot.id === 'kanji') {
  const p = kanjiProgress(), n = Math.min(slot.base, p?.done || 0), done = n >= slot.base || !!p?.exhausted;
  return {done, count: n, goal: slot.base, left: done ? 0 : slot.base - n, badge: `${n}/${slot.base}`, detail: done && n < slot.base ? '오늘 볼 카드를 모두 봤어요' : `약 ${slot.min}분`};
 }
 if (slot.id === 'weak') {
  const pick = pickWeak();
  if (!pick) return {done: false, count: 0, goal: 20, left: 20, badge: '0/20', detail: '준비 중'};
  const n = pick.type === 'conn' ? Math.min(pick.goal, connDone()) : Math.min(pick.goal, r.n.weak || 0);
  return {done: n >= pick.goal, count: n, goal: pick.goal, left: pick.goal - n, badge: `${n}/${pick.goal}`, detail: `오늘: ${WEAK[pick.type].title}, ${pick.why.replace(/^2번 이상 틀린 한자 문장|^3번 이상 틀린 단어/, '대상')}`};
 }
 const goal = cap(slot, r), n = r.n[slot.id] || 0, avail = slot.ids.reduce((a, id) => a + st(id), 0);
 // 청해·독해: '남은 문제'는 실제로 풀 수 있는 목록 개수와 오늘 분량 중 작은 쪽. 들어가면 정확히 이 개수만 나와요.
 const exam = slot.id === 'listening' || slot.id === 'reading', ready = exam ? Math.min(Math.max(0, goal - n), avail) : Math.max(0, goal - n);
 return {done: n >= slot.base || !avail, count: n, goal, left: ready, avail, full: n >= goal, badge: `${Math.min(n, goal)}/${goal}`,
  detail: !avail && n < slot.base ? (n ? '오늘 풀 문제를 모두 풀었어요' : '오늘 풀 문제가 없어요')
   : exam && ready && n < goal ? `남은 ${ready}문제` + (r.more[slot.id] ? ` (더 풀기 포함 ${goal}개)` : '')
   : r.more[slot.id] ? `더 풀기 포함 ${goal}개` : `약 ${slot.min}분`};
}
const allDone = () => SLOTS.every(s => status(s).done);

// ---------- 실행 ----------
let active = null;
function launch(slotId) {
 const slot = BY[slotId]; if (!slot) return;
 const s = status(slot);
 if (s.rest) return toast('일요일은 ① 오답 다시 풀기에서 이번 주 틀린 문제를 풀어요.');
 if (slotId === 'wrong') { active = 'wrong'; return window.app?.startWrongNote?.(); }
 if (slotId === 'kanji') { active = 'kanji'; return $('studyKanjiCardsLink')?.click(); }
 if (slotId === 'weak') {
  const pick = pickWeak(); active = 'weak';
  if (!pick || pick.type === 'conn') return window.IROHA_CONN?.open?.();
  if (pick.type === 'listening') return window.IROHA_EVENING_ERRORS?.start?.('listening');
  return Focus.open(pick);
 }
 if (s.full) return toast(`${slot.no} ${slot.title}는 오늘 분량을 다 했어요.`);
 const id = slot.ids.find(x => st(x) > 0);
 if (!id) return toast('지금 풀 수 있는 문제가 없어요.');
 active = slotId;
 if (slotId === 'listening' || slotId === 'reading') window.__irohaSessionCap = {section: slotId, n: s.left};
 window.IROHA_HOME_ACTIONS?.run?.(id);
 window.__irohaSessionCap = null;
}

// ---------- 푼 문제 세기 ----------
function prevRecord(detail, entry) {
 const v = parse(detail.previous, {});
 if (detail.key === 'jp_srs_v6') return v?.[entry];
 if (detail.key.startsWith('jp_exam_book_')) return v?.qSrs?.[entry];
 return null;
}
function classify(ev, detail, page) {
 if (ev.kind === 'wrong') return active === 'weak' ? 'weak' : page === 'screen-evening' || active === 'wrong' ? 'wrong' : null;
 if (ev.kind === 'exam') {
  if (page !== 'screen-exam' || active === 'new') return null;
  const exam = window.app?.exam;
  if (exam?.view === 'lesson' || !prevRecord(detail, ev.entry)) return null;
  const unit = exam?.reviewInventory?.().find(u => u.dataKey === detail.key);
  return unit?.section === 'reading' ? 'reading' : unit?.section === 'listening' ? 'listening' : null;
 }
 if (ev.kind === 'word' || ev.kind === 'mastered') {
  if (page !== 'screen-study' || active === 'new') return null;
  if (ev.kind === 'word' && !(Number(prevRecord(detail, ev.entry)?.lastReviewAt) > 0)) return null;
  return 'word';
 }
 return null;
}
function onWrite(e) {
 const detail = e.detail;
 if (!detail || !detail.key || window.__studyApplyingRemote || window.IROHA_HOME_BOOT_PENDING) return;
 if (!/^jp_(srs_v6|exam_book_|evening_errors_v1|mastered_word_check_v1)/.test(detail.key)) return;
 let events = [];
 try { events = window.IROHA_STUDY_EVENTS?.extract?.(detail, Date.now(), {}) || []; } catch { return; }
 if (!events.length) return;
 const page = document.querySelector('.screen.active')?.id, r = read();
 let changed = false;
 for (const ev of events) {
  const slot = classify(ev, detail, page); if (!slot) continue;
  const id = slot + '|' + ev.entry + '|' + ev.at;
  if (r.seen.includes(id)) continue;
  r.seen.push(id); if (r.seen.length > 400) r.seen = r.seen.slice(-400);
  r.n[slot] = (r.n[slot] || 0) + 1; changed = true;
  weekAdd(slot, ev.quality >= 3);
  if (BY[slot].more) afterCount(BY[slot]);
 }
 if (changed) { save(); schedule(); }
}

// ---------- 분량 끝 안내 ----------
let sheet;
function afterCount(slot) {
 const r = read(), n = r.n[slot.id], c = cap(slot, r);
 if (n >= c) { try { const cur = currentGuarded(); if (cur?.slot === slot.id) fullAt[slot.id] = cur.key; } catch {} }
 if (n === slot.base && !r.more[slot.id]) return showSheet(slot, false);
 if (n === c && r.more[slot.id]) return showSheet(slot, false);
 if (n > c) return showSheet(slot, true);
}
function showSheet(slot, over) {
 const r = read(), canMore = slot.more && !r.more[slot.id], n = r.n[slot.id];
 if (!sheet) {
  sheet = document.createElement('div'); sheet.id = 'rmSheet'; document.body.append(sheet);
  sheet.addEventListener('click', ev => {
   const b = ev.target.closest('button[data-rm]'); if (!b) return;
   const act = b.dataset.rm, sid = b.dataset.slot;
   if (act === 'more') { read().more[sid] = true; save(); hideSheet(); toast(`${BY[sid].title} ${BY[sid].more}개를 더 풀 수 있어요. (오늘 한 번)`); schedule(); }
   else if (act === 'home') { hideSheet(); try { window.app?.goHomeDirect?.(); } catch {} }
   else hideSheet();
  });
 }
 sheet.className = over ? 'rm-over' : '';
 sheet.innerHTML = `<div class="rm-sheet-box" role="dialog" aria-live="polite">
  <div class="rm-sheet-ico">${over ? '!' : '✓'}</div>
  <b>${esc(slot.no + ' ' + slot.title)}, ${over ? '오늘 분량을 넘었어요' : '오늘 분량 끝!'}</b>
  <p>${over ? (canMore ? `기본 ${slot.base}개를 다 풀었어요. 더 풀려면 "${slot.more}개 더"를 눌러 주세요.` : '오늘은 여기까지예요. 내일 이어서 해요.')
   : canMore ? `${n}개를 풀었어요. 여유가 있으면 ${slot.more}개를 더 풀 수 있어요. (하루 한 번)` : `${n}개를 풀었어요. 해설을 보고 홈으로 돌아가요.`}</p>
  <div class="rm-sheet-actions">
   ${over ? '' : '<button type="button" data-rm="close">해설 보기</button>'}
   ${canMore ? `<button type="button" data-rm="more" data-slot="${slot.id}">${slot.more}개 더</button>` : ''}
   <button type="button" data-rm="home" class="rm-primary">홈으로</button>
  </div></div>`;
 sheet.hidden = false;
}
const hideSheet = () => { if (sheet) { sheet.hidden = true; sheet.dataset.lock = ''; } };

// ---------- 한도 지키기 (2026-12-10) ----------
// 로드맵 칸이 아닌 다른 화면(메뉴의 실전교재 복습, 단어 복습 등)으로 들어와도
// 오늘 분량이 찼으면 다음 문제 대신 안내를 띄워 막아요. 분량이 찬 그 문제의 해설은 볼 수 있어요.
// 신규(처음 푸는 문제), 오답 다시 풀기, 오늘의 약점은 분량과 따로라서 막지 않아요.
const fullAt = {};
function unitSection(key) { try { return window.app?.exam?.reviewInventory?.().find(u => u.key === key)?.section || null; } catch { return null; } }
function currentGuarded() {
 if (active === 'new' || active === 'wrong' || active === 'weak') return null;
 const html = document.documentElement;
 if (html.classList.contains('rm-focus-open') || html.classList.contains('ct-open')) return null;
 const page = document.querySelector('.screen.active')?.id;
 if (page === 'screen-exam') {
  const exam = window.app?.exam, rv = exam?.review;
  if (!exam || exam.view !== 'review' || !rv || rv.wrongOnly || !Array.isArray(rv.rows) || !(rv.idx < rv.rows.length)) return null;
  const row = rv.rows[rv.idx]; if (!row) return null;
  let sec = row.unit ? unitSection(row.unit) : null;
  if (!sec) sec = rv._homeSection || null;
  if (!sec) { try { sec = window.IROHA_DAILY_20?.unit?.(exam)?.section || null; } catch {} }
  if (sec !== 'listening' && sec !== 'reading') return null;
  return {slot: sec, key: (row.unit || '') + '|' + row.id};
 }
 if (page === 'screen-study') {
  const s = window.app?.state;
  if (!s || s.mode !== 'srs' || ['examnew', 'wrongnote', 'dailynew'].includes(s.sessionKind)) return null;
  const row = s.queue?.[s.idx];
  if (!row || row.type !== 'word') return null;
  return {slot: 'word', key: wordKey(row)};
 }
 return null;
}
function showLimit(title, text) {
 hideSheet();
 if (!sheet) { showSheet(BY.word, true); }
 sheet.className = 'rm-over';
 sheet.innerHTML = `<div class="rm-sheet-box" role="dialog" aria-live="polite"><div class="rm-sheet-ico">!</div><b>${esc(title)}</b><p>${esc(text)}</p>
  <div class="rm-sheet-actions"><button type="button" data-rm="home" class="rm-primary">홈으로</button></div></div>`;
 sheet.hidden = false;
}
let newFullAt = null;
function guardNew() {
 const page = document.querySelector('.screen.active')?.id, s = window.app?.state;
 if (page !== 'screen-study' || s?.sessionKind !== 'dailynew') { if (sheet?.dataset.lock === 'new') hideSheet(); return false; }
 const row = s.queue?.[s.idx]; if (!row) return false;
 const key = wordKey(row), n = newWordsToday();
 if (n < NEW_WORD_DAY) { newFullAt = key; if (sheet?.dataset.lock === 'new') hideSheet(); return false; }
 if (newFullAt === key) return true;   // 30번째 카드는 마저 보게 둔다
 if (sheet && !sheet.hidden && sheet.dataset.lock === 'new') return true;
 try { window.app?.stopAllAudio?.(); } catch {}
 showLimit(`신규 단어, 오늘 ${NEW_WORD_DAY}개 끝!`, `신규 단어는 하루 ${NEW_WORD_DAY}개까지예요. 남은 단어는 내일 이어서 나와요.`);
 sheet.dataset.lock = 'new';
 return true;
}
function guard() {
 if (guardNew()) return;
 const cur = currentGuarded();
 const lockOff = () => { if (sheet?.dataset.lock) hideSheet(); };
 if (!cur) return lockOff();
 const slot = BY[cur.slot], r = read();
 if ((r.n[slot.id] || 0) < cap(slot, r)) return lockOff();
 if (fullAt[slot.id] === cur.key) return;
 if (sheet && !sheet.hidden && sheet.dataset.lock === slot.id) return;
 try { window.app?.stopAllAudio?.(); } catch {}
 showSheet(slot, true);
 sheet.dataset.lock = slot.id;
}

// ---------- 단어: 간격 2배, 두 번 눌림 막기 ----------
function patchSrs() {
 const srs = window.app?.srs;
 if (!srs || srs.__roadmap) return;
 srs.__roadmap = true;
 const plan = srs._planItem?.bind(srs);
 let grading = false;
 if (plan) srs._planItem = function (key, quality, now = Date.now()) {
  const out = plan(key, quality, now);
  if (!grading) return out;
  try {
   const r = read();
   if (out && !out.earlyReview && out.item && Number(quality) >= 4) {
    const ms = Number(window.app?._recallResponseMs) || 0, fast = ms > 0 && ms <= 2000;
    const streak = fast ? (Number(r.fast[key]) || 0) + 1 : 0;
    if (streak >= 3 && out.delayMs > 0) {
     const delay = Math.min(90 * 864e5, out.delayMs * 2);
     out.delayMs = delay; out.item.nextReviewDate = now + delay; out.item.interval = Math.max(1, Math.min(90, Math.round(delay / 864e5)));
    }
    r.fast[key] = streak;
   } else if (out && !out.earlyReview) delete r.fast[key];
   const keys = Object.keys(r.fast); if (keys.length > 3000) for (const k of keys.slice(0, keys.length - 3000)) delete r.fast[k];
  } catch {}
  return out;
 };
 const update = srs.updateItem?.bind(srs);
 let last = null;
 if (update) srs.updateItem = function (key, quality, ...rest) {
  const now = Date.now();
  if (last && last.key === key && now - last.at < 700) return last.out;
  grading = true;
  let out; try { out = update(key, quality, ...rest); } finally { grading = false; }
  last = {key, at: now, out};
  return out;
 };
}
// ---------- 단어 순서: 어려움 먼저, 같은 출처 3개 연속 금지 ----------
const source = k => {
 const m = String(k).match(/st-(c\d+)-|st-exam-(.+?)-(?:vocab-|w)\d/i);
 return m ? (m[1] || m[2]) : String(k);
};
function spreadQueue() {
 const s = window.app?.state;
 if (!s || !Array.isArray(s.queue) || s.queue.length < 4 || s.__rmMixed === s.queue) return;
 const at = (s.idx || 0) + 1, head = s.queue.slice(0, at), rest = s.queue.slice(at);
 const src = row => source(row?.studyId || row?.raw?.studyId || (row?.ch != null ? 'ch' + row.ch : '') || row?.q || '');
 const rank = {hard: 0, mid: 1, easy: 2};
 const lv = new Map(rest.map(row => [row, row?.type === 'word' ? rank[wordLevel(wordKey(row)).lv] : 1]));
 for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
 rest.sort((a, b) => lv.get(a) - lv.get(b));
 const out = [...head];
 while (rest.length) {
  const tail = out.slice(-2).map(src);
  let i = rest.findIndex(r => !(tail.length === 2 && tail[0] === tail[1] && src(r) === tail[0]));
  if (i < 0) i = 0;
  out.push(rest.splice(i, 1)[0]);
 }
 s.queue.splice(0, s.queue.length, ...out);
 s.__rmMixed = s.queue;
}

// ---------- 난이도 표시 (단어 카드 위) ----------
let chip, pop, chipKey = '';
function paintChip() {
 const page = document.querySelector('.screen.active')?.id, s = window.app?.state, row = s?.queue?.[s?.idx];
 const show = page === 'screen-study' && s?.mode === 'srs' && row?.type === 'word';
 if (!chip) {
  chip = document.createElement('button'); chip.type = 'button'; chip.id = 'rmLvl'; document.body.append(chip);
  chip.addEventListener('click', () => openPop());
 }
 if (!show) { chip.hidden = true; if (pop) pop.hidden = true; return; }
 // 단어 카드 위 줄(듣기 버튼 옆)에 넣어 카드 테두리와 겹치지 않게
 const meta = document.querySelector('#screen-study .word-card-tools') || document.querySelector('#screen-study .rb-study-meta');
 if (meta && meta.firstElementChild !== chip) meta.prepend(chip);
 const key = wordKey(row), l = wordLevel(key);
 chipKey = key;
 const text = '난이도 ' + LV[l.lv];
 if (chip.textContent !== text) chip.textContent = text;
 chip.dataset.lv = l.lv; chip.hidden = false;
}
function openPop() {
 if (!pop) {
  pop = document.createElement('div'); pop.id = 'rmLvlPop'; document.body.append(pop);
  pop.addEventListener('click', e => {
   const b = e.target.closest('button[data-lv]');
   if (b) { setWordLevel(chipKey, b.dataset.lv); toast(`난이도를 "${LV[b.dataset.lv]}"으로 바꿨어요.`); }
   if (b || e.target.closest('[data-close]')) { pop.hidden = true; paintChip(); }
  });
 }
 const l = wordLevel(chipKey);
 pop.innerHTML = `<div class="rm-pop-box"><b>지금 난이도: ${LV[l.lv]}</b><p>이유: ${esc(l.why)}</p>
  <div class="rm-seg">${['hard', 'mid', 'easy'].map(k => `<button type="button" data-lv="${k}" class="${k === l.lv ? 'on' : ''}">${LV[k]}</button>`).join('')}</div>
  <button type="button" class="rm-pop-close" data-close>닫기</button></div>`;
 pop.hidden = false;
}

// ---------- 약한 한자 문장, 집중 카드 화면 ----------
const kana = s => String(s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s・。、.,!?！？ー〜~]/g, '');
const Focus = (() => {
 let root, items = [], i = 0, phase = 'ask', typed = '', result = null, title = '';
 function build(pick) {
  const k = weakKanji().map(r => ({kind: 'kanji', id: r.id, r})), w = weakWords().map(x => ({kind: 'word', id: x.key, raw: x.raw, lap: x.lap}));
  const first = pick.type === 'word' ? w : k, second = pick.type === 'word' ? k : w;
  const done = new Set(read().weakDone || []);
  return [...first, ...second].filter(x => !done.has(x.id)).slice(0, Math.max(0, Math.min(pick.goal, WEAK_DAY) - (read().n.weak || 0)));
 }
 function open(pick) {
  items = build(pick); i = 0; phase = 'ask'; typed = ''; result = null; title = WEAK[pick.type].title;
  if (!root) {
   root = document.createElement('section'); root.id = 'rmFocus'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); document.body.append(root);
   root.addEventListener('click', onClick);
  }
  root.hidden = false; document.documentElement.classList.add('rm-focus-open');
  paint();
 }
 function close() { if (root) root.hidden = true; document.documentElement.classList.remove('rm-focus-open'); active = null; schedule(); }
 function similar(raw) {
  const map = wordsMap(), out = [], chars = [...String(raw.q || '')].filter(c => /[一-鿿]/.test(c));
  for (const w of map.values()) {
   if (out.length >= 2) break;
   if (!w?.q || !w.a || w.q === raw.q || w.h === raw.h && w.q === raw.q) continue;
   if (chars.some(c => w.q.includes(c)) || (raw.h && w.h && w.h.slice(0, 2) === raw.h.slice(0, 2) && w.h.length === raw.h.length)) out.push(w);
  }
  return out;
 }
 // 보기 4개 (입력 없이 고르기, 2026-12-09): 정답 1 + 헷갈리기 쉬운 단어 우선 + 나머지는 다른 단어에서.
 // 가타카나만 있는 단어, 뜻이나 표기가 정답과 같은 단어는 보기에서 뺀다.
 // 읽는 법 표시: 앱 전체의 "읽는 법 켜짐/꺼짐" 설정(app.furiOn)을 그대로 따른다 (2026-12-09 통일 기준).
 const furiOn = () => { try { return window.app?.furiOn !== false; } catch { return true; } };
 const ruby = (t, r) => r && r !== t && /[一-鿿々]/.test(t) ? `<ruby>${esc(t)}<rt>${esc(r)}</rt></ruby>` : esc(t);
 const kataOnly = t => /^[ァ-ヶー・\s]+$/.test(String(t || ''));
 function options(x) {
  if (x.opts) return x.opts;
  const raw = x.raw, picked = [], seen = new Set([raw.q, raw.h]);
  const ok = w => w && w.q && w.a && w.h && !seen.has(w.q) && !seen.has(w.h) && w.a !== raw.a && !kataOnly(w.q);
  const add = w => { picked.push(w); seen.add(w.q); seen.add(w.h); };
  for (const w of similar(raw)) if (picked.length < 3 && ok(w)) add(w);
  const pool = [...wordsMap().values()].filter(ok);
  const near = pool.filter(w => Math.abs(String(w.h).length - String(raw.h).length) <= 1);
  for (const list of [near, pool]) {
   while (picked.length < 3 && list.length) { const w = list.splice(Math.floor(Math.random() * list.length), 1)[0]; if (ok(w)) add(w); }
  }
  const all = [{w: raw, right: true}, ...picked.map(w => ({w, right: false}))];
  for (let k = all.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [all[k], all[j]] = [all[j], all[k]]; }
  return (x.opts = all);
 }
 function cardHTML(x) {
  if (x.kind === 'kanji') {
   const q = x.r.question, parts = q.lines[0].parts || [];
   const on = furiOn();
   const sent = parts.map(p => p.wholeSentence ? `<mark>${esc(p.t)}</mark>` : on ? ruby(p.t, p.r) : esc(p.t)).join('');
   const target = parts.find(p => p.wholeSentence)?.t || '';
   return `<p class="rm-f-kind">약한 한자 문장, ${x.r.count}번 틀림</p>
    <p class="rm-f-sent" lang="ja">${sent}</p>
    <p class="rm-f-ask">노란색으로 표시된 부분을 소리 내서 읽어 보세요.</p>
    ${phase === 'ask' ? '<button type="button" class="rm-primary rm-wide" data-f="reveal">읽는 법 보기</button>' : `
    <div class="rm-f-answer"><span>정답</span><b lang="ja">${esc(q.answerText)}</b></div>
    <p class="rm-f-sub" lang="ja">${esc(q.audio)}</p>${q.translation?.[0] ? `<p class="rm-f-sub">${esc(q.translation[0])}</p>` : ''}
    ${q.readingCue ? `<p class="rm-f-tip">💡 ${esc(q.readingCue)}</p>` : ''}
    <div class="rm-f-two"><button type="button" data-f="ng">✕ 틀렸어요</button><button type="button" class="rm-primary" data-f="ok">✓ 맞게 읽었어요</button></div>`}`;
  }
  const raw = x.raw;
  return `<p class="rm-f-kind">계속 틀리는 단어, ${x.lap}번 틀림</p>
   <p class="rm-f-mean">${esc(raw.a)}</p>
   <p class="rm-f-ask">이 뜻에 맞는 일본어를 고르세요.</p>
   ${phase === 'ask' ? `<div class="rm-f-opts">${options(x).map((o, k) => `<button type="button" class="rm-f-opt" data-f="pick" data-k="${k}"><b lang="ja">${esc(o.w.q)}</b>${furiOn() && o.w.h && o.w.h !== o.w.q ? `<em lang="ja">${esc(o.w.h)}</em>` : ''}</button>`).join('')}</div>
    <button type="button" class="rm-link" data-f="skip">모르겠어요</button>` : `
    <div class="rm-f-opts done">${options(x).map((o, k) => `<div class="rm-f-opt ${o.right ? 'right' : String(k) === typed ? 'wrong' : ''}"><b lang="ja">${esc(o.w.q)}</b>${o.w.h && o.w.h !== o.w.q ? `<em lang="ja">${esc(o.w.h)}</em>` : ''}${o.right || String(k) === typed ? '' : `<small>${esc(o.w.a)}</small>`}</div>`).join('')}</div>
    <div class="rm-f-answer ${result ? 'ok' : 'ng'}"><span>${result ? '✓ 맞았어요' : typed === '' ? '정답' : '✕ 틀렸어요'}</span><b lang="ja">${esc(raw.q)}</b><em lang="ja">${esc(raw.h)}</em></div>
    ${!result && typed !== '' && options(x)[+typed] ? `<p class="rm-f-sub">내가 고른 답: <span lang="ja">${esc(options(x)[+typed].w.q)}</span>, 뜻은 "${esc(options(x)[+typed].w.a)}"</p>` : ''}
    <button type="button" class="rm-primary rm-wide" data-f="next">다음</button>`}`;
 }
 function paint() {
  const x = items[i], r = read();
  const head = `<header class="rm-f-head"><button type="button" class="rm-f-x ct-back" data-f="close" aria-label="뒤로">${window.IROHA_STUDY_MARKUP?.backIcon || '‹'}</button><b>⑥ ${esc(title)}</b>${window.IROHA_READING.html(furiOn(), false, 'data-f="furi"', 'rm-f-furi')}<span>${Math.min(i + 1, items.length)}/${items.length}</span></header>
   <div class="rm-f-bar"><i style="width:${items.length ? Math.round(i / items.length * 100) : 100}%"></i></div>`;
  root.innerHTML = head + `<div class="rm-f-body">${x ? cardHTML(x) : `<div class="rm-f-end iu-done"><div class="iu-check" aria-hidden="true">✓</div><h2>${items.length ? '오늘의 약점 끝!' : (r.n.weak || 0) >= WEAK_DAY ? `오늘 약점 ${WEAK_DAY}개를 다 했어요` : '지금 풀 약점 문제가 없어요'}</h2><p>${items.length ? `${items.length}개를 다시 봤어요. 3번 연속 맞힌 것은 약점에서 빠져요.` : '내일 다시 골라 드릴게요.'}</p><div class="iu-actions"><button type="button" class="rm-primary rm-wide" data-f="close">홈으로</button></div></div>`}</div>`;
  if (!x && items.length && r.weak && (r.n.weak || 0) < (r.weak.goal || 20)) { r.weak.goal = r.n.weak; save(); }
 }
 function grade(ok) {
  const x = items[i], f = focusRead(), d = day(), r = read();
  if (x.kind === 'kanji') {
   const g = f.kanji[x.id] || {s: 0, d: ''};
   f.kanji[x.id] = ok ? {s: g.d === d ? g.s : g.s + 1, d} : {s: 0, d};
  } else {
   const g = f.word[x.id] || {s: 0};
   f.word[x.id] = ok ? {s: (g.s || 0) + 1, lap: x.lap} : {s: 0, lap: x.lap};
  }
  setJSON(FOCUS, f);
  r.n.weak = (r.n.weak || 0) + 1; (r.weakDone || (r.weakDone = [])).push(x.id); save();
  weekAdd('weak', ok);
 }
 function pickOpt(k) {
  if (phase !== 'ask') return;
  const o = options(items[i])[k]; if (!o) return;
  typed = String(k); result = o.right; grade(result); phase = 'show'; paint();
 }
 function onClick(e) {
  const b = e.target.closest('[data-f]'); if (!b) return;
  const f = b.dataset.f, x = items[i];
  if (f === 'close') return close();
  if (f === 'furi') { try { window.app?.toggleFurigana?.(); } catch {} return paint(); }
  if (f === 'reveal') { phase = 'show'; return paint(); }
  if (f === 'ok' || f === 'ng') { grade(f === 'ok'); i++; phase = 'ask'; return paint(); }
  if (f === 'pick') return pickOpt(Number(b.dataset.k));
  if (f === 'skip') { typed = ''; result = false; grade(false); phase = 'show'; return paint(); }
  if (f === 'next') { i++; phase = 'ask'; typed = ''; result = null; return paint(); }
 }
 return {open, close};
})();

// ---------- 도장 ----------
function stampRead() { const v = getJSON(STAMP_KEY, null); return v && v.version === 1 && Array.isArray(v.done) ? v : {version: 1, done: [], plan: null}; }
function stampMark(today) {
 const v = stampRead();
 if (v.done.includes(today)) return true;
 if (store()?.status?.().unsaved) return false;
 v.done = [...v.done, today].slice(-4000);
 return setJSON(STAMP_KEY, v);
}
const ready = () => !!window.IROHA_HOME_ACTIONS && !window.IROHA_HOME_BOOT_PENDING && !!window.app?.getStudySummary;
const RULE = Object.freeze({
 from: OLD_FROM,
 filter(list, today) {
  const v = stampRead(), out = list.filter(d => d < OLD_FROM).concat(v.done);
  if (today >= FROM && !v.done.includes(today) && ready() && allDone() && stampMark(today)) out.push(today);
  return [...new Set(out)].sort();
 },
 remainingText() {
  if (!ready() || stampRead().done.includes(day())) return '';
  const left = SLOTS.map(s => [s, status(s)]).filter(([, x]) => !x.done).map(([s, x]) => s.no + ' ' + s.title + ' ' + (x.goal ? Math.max(0, Math.min(x.goal, s.base) - x.count) : x.left));
  return left.length ? '오늘 도장까지: ' + left.join(', ') : '';
 },
});
function installRule() { if (window.IROHA_STAMP_RULE !== RULE) { try { window.IROHA_STAMP_RULE = RULE; } catch {} } }

// ---------- 화면 ----------
const css = document.createElement('style');
css.id = 'roadmap-style';
css.textContent = `
html[data-roadmap="1"] #screen-zen .rb-daily-panel .rb-task-list { display:none !important; }
#rmRoot { --rm-ink:#2a2540; --rm-sub:#6b6585; --rm-line:#e7e3f5; --rm-acc:#6c5ce7; --rm-acc-soft:#eff0ff; --rm-ok:#2e9a5f; --rm-ok-soft:#e9f6ef; display:block; }
#rmRoot * { box-sizing:border-box; }
#rmHead { display:flex; align-items:center; gap:10px; margin:0 2px 12px; }
#rmHead .rm-track { flex:1; height:8px; border-radius:999px; background:#e8ebf3; overflow:hidden; }
#rmHead .rm-track i { display:block; height:100%; border-radius:inherit; background:var(--rm-acc); transition:width .3s; }
#rmHead small { color:var(--rm-sub); font-size:.8125rem; white-space:nowrap; }
#rmRoot .rm-list { display:grid; gap:8px; }
#rmRoot .rm-row, #rmFocus .rm-row { all:unset; box-sizing:border-box; position:relative; display:grid; grid-template-columns:34px minmax(0,1fr) auto 14px; align-items:center; gap:12px; width:100%;
 min-height:62px; padding:11px 14px; border:1px solid var(--rm-line); border-radius:16px; background:#fff; color:var(--rm-ink); cursor:pointer; -webkit-tap-highlight-color:transparent; transition:background .15s, border-color .15s; }
#rmRoot .rm-row:hover { background:#fafbff; }
#rmRoot .rm-row:active { transform:scale(.995); }
#rmRoot .rm-row:focus-visible { outline:2px solid var(--rm-acc); outline-offset:2px; }
#rmRoot .rm-ico { display:grid; place-items:center; width:34px; height:34px; border-radius:11px; background:var(--rm-acc-soft); color:var(--rm-acc); font-weight:800; font-size:1rem; line-height:1; }
#rmRoot .rm-txt { min-width:0; display:grid; gap:2px; }
#rmRoot .rm-txt b { font-weight:700; font-size:.98rem; letter-spacing:-.02em; color:var(--rm-ink); }
#rmRoot .rm-txt small { color:var(--rm-sub); font-size:.8125rem; line-height:1.45; overflow-wrap:anywhere; word-break:keep-all; }
#rmRoot .rm-badge { font-weight:750; font-size:.875rem; color:var(--rm-ink); background:#f7f5ff; border-radius:999px; padding:4px 10px; white-space:nowrap; }
#rmRoot .rm-chev { color:#a3abc0; font-size:1.1rem; }
#rmRoot .rm-row.rm-done { background:#fbfcfe; }
#rmRoot .rm-row.rm-done .rm-ico { background:var(--rm-ok-soft); color:var(--rm-ok); }
#rmRoot .rm-row.rm-done .rm-txt b { color:#4a4366; }
#rmRoot .rm-row.rm-done .rm-badge { background:var(--rm-ok-soft); color:var(--rm-ok); }
#rmRoot .rm-row.rm-next { border-color:#c9ccfa; background:#f7f7ff; box-shadow:0 0 0 3px #f1eeff; }
#rmRoot .rm-row.rm-next .rm-ico { background:var(--rm-acc); color:#fff; }
#rmRoot .rm-tag { position:absolute; top:-9px; right:14px; background:var(--rm-acc); color:#fff; font-size:.6875rem; font-weight:700; padding:2px 8px; border-radius:999px; }
#rmRoot .rm-row.rm-more { border-style:dashed; min-height:52px; background:#fcfcff; }
#rmRoot .rm-row.rm-more .rm-ico { background:#fff; border:1px dashed #c9ccfa; }
#rmRoot .rm-row.rm-sub .rm-ico { background:#f7f5ff; color:#56607a; font-size:.95rem; }
#rmNext { all:unset; box-sizing:border-box; display:block; width:100%; min-height:52px; margin:14px 0 0; border-radius:16px; background:var(--rm-acc); color:#fff; font-weight:750; font-size:1rem; text-align:center; line-height:52px; cursor:pointer; box-shadow:0 6px 16px rgba(80,88,223,.22); }
#rmNext[hidden] { display:none; }
#rmStamp { display:flex; gap:8px; align-items:flex-start; margin:12px 2px 0; padding:10px 12px; border-radius:12px; background:#f7f5ff; color:#4a4366; font-size:.8125rem; line-height:1.55; }
#rmStamp::before { content:'◎'; color:#9c96b5; }
#rmStamp.ok { background:var(--rm-ok-soft); color:var(--rm-ok); font-weight:700; font-size:.9375rem; padding:14px 14px; border:1px solid #bfe3cd; }
#rmStamp.ok::before { content:'✓'; }
#rmStamp:empty { display:none; }
#rmRoot .rm-card { margin-top:16px; border:1px solid var(--rm-line); border-radius:18px; background:#fff; padding:14px; }
#rmRoot .rm-card-h { display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin:0 2px 4px; }
#rmRoot .rm-card-h h3 { margin:0; font-size:1rem; letter-spacing:-.02em; color:var(--rm-ink); }
#rmRoot .rm-card-h small { color:var(--rm-sub); font-size:.75rem; }
#rmRoot .rm-note { margin:2px 2px 10px; color:var(--rm-sub); font-size:.8125rem; line-height:1.5; }
#rmRoot .rm-empty { margin:0; padding:12px; border-radius:12px; background:#f7f5ff; color:var(--rm-sub); font-size:.8125rem; text-align:center; }
#rmAll > summary { list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; }
#rmAll > summary::-webkit-details-marker { display:none; }
#rmAll > summary::after { content:''; width:8px; height:8px; border-right:2px solid #9c96b5; border-bottom:2px solid #9c96b5; transform:rotate(45deg); margin:0 6px 4px 0; transition:transform .2s; }
#rmAll[open] > summary::after { transform:rotate(-135deg); margin-bottom:-4px; }
#rmAll[open] > summary { margin-bottom:10px; }
#rmHelp { margin-top:10px; border-top:1px solid var(--rm-line); padding-top:10px; }
#rmHelp > summary { list-style:none; cursor:pointer; color:var(--rm-acc); font-size:.8125rem; font-weight:650; }
#rmHelp > summary::-webkit-details-marker { display:none; }
#rmHelp > summary::before { content:'ⓘ '; }
#rmHelp ul { margin:8px 0 0; padding-left:18px; color:#4a4366; font-size:.8125rem; line-height:1.65; }
#rmHelp table { width:100%; border-collapse:collapse; margin:8px 0 2px; font-size:.78rem; }
#rmHelp td, #rmHelp th { border:1px solid var(--rm-line); padding:5px 6px; text-align:left; vertical-align:top; }
#rmHelp th { background:#f7f5ff; font-weight:650; }
#rmWeek .rm-bars { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; align-items:end; height:92px; margin:8px 2px 4px; }
#rmWeek .rm-bar { display:grid; grid-template-rows:1fr auto; gap:4px; height:100%; text-align:center; }
#rmWeek .rm-bar > div { display:flex; flex-direction:column-reverse; border-radius:8px; background:#f7f5ff; overflow:hidden; }
#rmWeek .rm-bar i { display:block; background:var(--rm-acc); }
#rmWeek .rm-bar i.w { background:#aab0f2; }
#rmWeek .rm-bar span { font-size:.6875rem; color:var(--rm-sub); }
#rmWeek .rm-bar.today span { color:var(--rm-acc); font-weight:750; }
#rmWeek .rm-legend { display:flex; gap:12px; font-size:.75rem; color:var(--rm-sub); margin:0 2px 10px; }
#rmWeek .rm-legend i { display:inline-block; width:8px; height:8px; border-radius:2px; margin-right:4px; background:var(--rm-acc); }
#rmWeek .rm-legend i.w { background:#aab0f2; }
#rmWeek .rm-stats { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px; }
#rmWeek .rm-stat { border-radius:12px; background:#f7f5ff; padding:10px 12px; }
#rmWeek .rm-stat span { display:block; font-size:.75rem; color:var(--rm-sub); }
#rmWeek .rm-stat b { font-size:1.05rem; color:var(--rm-ink); }
#rmWeek ol { margin:0; padding-left:20px; font-size:.875rem; line-height:1.7; color:#4a4366; }
#rmWeek ol small { color:var(--rm-sub); }
#rmSheet { position:fixed; left:0; right:0; bottom:0; z-index:2147482000; padding:0 10px calc(10px + env(safe-area-inset-bottom,0px)); }
#rmSheet[hidden] { display:none !important; }
#rmSheet.rm-over { top:0; background:rgba(20,26,40,.45); display:flex; align-items:flex-end; }
.rm-sheet-box { width:min(560px,100%); margin:0 auto; background:#fff; border:1px solid #e7e3f5; border-radius:20px; box-shadow:0 10px 34px rgba(20,26,40,.2); padding:16px; text-align:center; }
.rm-sheet-ico { display:grid; place-items:center; width:42px; height:42px; margin:0 auto 8px; border-radius:50%; background:#e9f6ef; color:#2e9a5f; font-weight:800; font-size:1.2rem; }
.rm-over .rm-sheet-ico { background:#fff3e6; color:#c4731c; }
.rm-sheet-box b { font-size:1.02rem; color:#2a2540; }
.rm-sheet-box p { margin:6px 0 14px; color:#4a4366; font-size:.875rem; line-height:1.55; }
.rm-sheet-actions { display:flex; gap:8px; }
.rm-sheet-actions button, #rmFocus button, #rmLvlPop button { font:inherit; }
.rm-sheet-actions button { flex:1; min-height:46px; border-radius:13px; border:1px solid #e7e3f5; background:#fff; color:#2a2540; font-weight:650; cursor:pointer; }
.rm-primary { background:#6c5ce7 !important; color:#fff !important; border-color:#6c5ce7 !important; }
#rmLvl { position:fixed; z-index:2147481000; right:12px; top:calc(env(safe-area-inset-top,0px) + 76px); border:1px solid #e7e3f5; border-radius:999px; background:#fff; color:#4a4366; font:600 .75rem/1 system-ui,sans-serif; padding:7px 10px; box-shadow:0 2px 8px rgba(20,26,40,.08); cursor:pointer; }
#rmLvl[hidden] { display:none; }
.word-card-tools > #rmLvl, .rb-study-meta > #rmLvl { position:static; margin-right:auto; box-shadow:none; align-self:center; }
#rmLvl::before { content:''; display:inline-block; width:7px; height:7px; border-radius:50%; margin-right:6px; background:#f0a23b; vertical-align:1px; }
#rmLvl[data-lv="hard"]::before { background:#e5534b; }
#rmLvl[data-lv="easy"]::before { background:#2e9a5f; }
#rmLvlPop { position:fixed; inset:0; z-index:2147482500; background:rgba(20,26,40,.35); display:flex; align-items:flex-end; padding:10px; }
#rmLvlPop[hidden] { display:none; }
.rm-pop-box { width:min(520px,100%); margin:0 auto; background:#fff; border-radius:20px; padding:16px; }
.rm-pop-box b { font-size:1rem; }
.rm-pop-box p { margin:6px 0; color:#4a4366; font-size:.875rem; }
.rm-seg { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:12px 0 8px; }
.rm-seg button { min-height:44px; border-radius:12px; border:1px solid #e7e3f5; background:#fff; font-weight:650; cursor:pointer; }
.rm-seg button.on { background:#6c5ce7; color:#fff; border-color:#6c5ce7; }
.rm-pop-close { width:100%; min-height:42px; border:0; background:none; color:#6b6585; cursor:pointer; }
html.rm-focus-open, html.rm-focus-open body { overflow:hidden; }
#rmFocus { position:fixed; inset:0; z-index:2147480000; background:#f7f5ff; overflow:auto; color:#2a2540; padding:env(safe-area-inset-top,0px) 14px calc(20px + env(safe-area-inset-bottom,0px)); }
#rmFocus[hidden] { display:none; }
.rm-f-head { position:sticky; top:0; z-index:1; display:grid; grid-template-columns:44px 1fr auto auto; align-items:center; gap:6px; padding:10px 0; background:#f7f5ff; max-width:640px; margin:0 auto; }
.rm-f-head b { font-size:1rem; }
.rm-f-head span { color:#6b6585; font-size:.875rem; font-weight:650; }
.rm-f-sent rt { font-size:.55em; color:#6b6585; }
.rm-f-x { width:40px; height:40px; border-radius:12px; border:1px solid #e7e3f5; background:#fff; font-size:1.3rem; cursor:pointer; }
.rm-f-bar { max-width:612px; margin:0 auto; height:6px; border-radius:999px; background:#e7e3f5; overflow:hidden; }
.rm-f-bar i { display:block; height:100%; background:#6c5ce7; transition:width .25s; }
.rm-f-body { max-width:612px; margin:14px auto; padding:20px 18px; background:#fff; border:1px solid #e7e3f5; border-radius:20px; }
.rm-f-kind { margin:0 0 14px; display:inline-block; font-size:.75rem; font-weight:700; color:#c4731c; background:#fff3e6; border-radius:999px; padding:3px 10px; }
.rm-f-sent { margin:0 0 12px; font-size:1.35rem; line-height:1.75; }
.rm-f-sent mark { background:linear-gradient(transparent 55%,#ffe58a 55%); color:inherit; font-weight:800; }
.rm-f-mean { margin:0 0 8px; font-size:1.4rem; font-weight:750; }
.rm-f-ask { margin:0 0 16px; color:#4a4366; font-size:.9rem; }
#rmType { width:100%; min-height:52px; border:1.5px solid #c9cfe0; border-radius:14px; padding:0 14px; font:inherit; font-size:1.2rem; margin-bottom:12px; }
#rmType:focus { outline:none; border-color:#6c5ce7; box-shadow:0 0 0 3px #f1eeff; }
.rm-wide { width:100%; min-height:50px; border-radius:14px; border:0; font-weight:700; cursor:pointer; margin-top:6px; }
.rm-f-two { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:14px; }
.rm-f-two button { min-height:50px; border-radius:14px; border:1px solid #e7e3f5; background:#fff; font-weight:700; cursor:pointer; }
.rm-f-opts { display:grid; gap:8px; margin:4px 0 6px; }
.rm-f-opt { display:grid; gap:2px; text-align:left; min-height:56px; padding:10px 14px; border-radius:14px; border:1px solid #e7e3f5; background:#fff; font:inherit; cursor:pointer; }
.rm-f-opt b { font-size:1.2rem; } .rm-f-opt em { font-style:normal; color:#6b6585; font-size:.875rem; } .rm-f-opt small { color:#6b6585; font-size:.8rem; }
button.rm-f-opt:active { background:#f1eeff; }
.rm-f-opts.done .rm-f-opt { cursor:default; opacity:.75; }
.rm-f-opts.done .rm-f-opt.right { opacity:1; border-color:#2e9a5f; background:#e9f6ef; }
.rm-f-opts.done .rm-f-opt.wrong { opacity:1; border-color:#d0443c; background:#fdeeee; }
.rm-f-answer { display:grid; gap:2px; margin:6px 0 10px; padding:14px; border-radius:14px; background:#f7f5ff; }
.rm-f-answer span { font-size:.75rem; font-weight:700; color:#6b6585; }
.rm-f-answer b { font-size:1.5rem; }
.rm-f-answer em { font-style:normal; color:#4a4366; }
.rm-f-answer.ok { background:#e9f6ef; } .rm-f-answer.ok span { color:#2e9a5f; }
.rm-f-answer.ng { background:#fdeeee; } .rm-f-answer.ng span { color:#d0443c; }
.rm-f-sub { margin:4px 0; color:#4a4366; font-size:.9rem; line-height:1.6; }
.rm-f-tip { margin:10px 0 0; padding:10px 12px; border-radius:12px; background:#fffbea; font-size:.85rem; color:#5b4a12; }
.rm-f-cmp { margin:8px 0 0; padding:10px 12px; border-radius:12px; border:1px dashed #e7e3f5; font-size:.875rem; }
.rm-f-cmp span { display:block; font-size:.72rem; color:#6b6585; font-weight:700; margin-bottom:2px; }
.rm-f-cmp em { font-style:normal; color:#6b6585; }
.rm-link { display:block; margin:10px auto 0; border:0; background:none; color:#6c5ce7; font-weight:650; cursor:pointer; }
.rm-f-end { text-align:center; padding:12px 0; }
.rm-f-end b { font-size:1.1rem; }
.rm-f-end p { color:#4a4366; font-size:.9rem; }
`;
document.head.append(css);

function row({key, ico, title, detail = '', badge = '', cls = '', tag = ''}) {
 return `<button type="button" class="rm-row ${cls}" data-rm-run="${esc(key)}">`
  + (tag ? `<span class="rm-tag">${esc(tag)}</span>` : '')
  + `<span class="rm-ico" aria-hidden="true">${esc(ico)}</span>`
  + `<span class="rm-txt"><b>${esc(title)}</b>${detail ? `<small>${esc(detail)}</small>` : ''}</span>`
  + (badge ? `<span class="rm-badge">${esc(badge)}</span>` : '<span></span>')
  + '<span class="rm-chev" aria-hidden="true">›</span></button>';
}
function roadmapHTML() {
 const r = read(), list = SLOTS.map(s => [s, status(s)]), sunday = isSunday(r.day);
 const next = list.find(([, x]) => !x.done)?.[0]?.id;
 let html = '';
 for (const [s, x] of list) {
  html += row({key: s.id, ico: x.done ? '✓' : String(SLOTS.indexOf(s) + 1), title: s.id === 'wrong' && sunday ? '이번 주 틀린 문제 다시 풀기' : s.title, detail: x.detail, badge: x.badge,
   cls: (x.done ? 'rm-done' : '') + (s.id === next ? ' rm-next' : ''), tag: s.id === next ? '다음 추천' : ''});
  if (!s.more || x.rest) continue;
  if (x.count >= s.base && !r.more[s.id] && x.avail) html += row({key: 'more:' + s.id, ico: '+', title: `${s.title} ${s.more}개 더 하기`, detail: '선택, 하루 한 번만 돼요', badge: '+' + s.more, cls: 'rm-more'});
  else if (r.more[s.id] && !x.full && x.avail) html += row({key: s.id, ico: '+', title: `${s.title} 더 하기 이어서`, detail: '하루 한 번만 돼요', badge: `${x.count - s.base}/${s.more}`, cls: 'rm-more'});
 }
 return {html, next, done: list.filter(([, x]) => x.done).length};
}
function newHTML() {
 const rows = [['rbNewWordsBtn', '신규 단어', '✦'], ['rbExamListeningNewHomeBtn', '신규 청해', '♪'], ['rbExamReadingNewHomeBtn', '신규 독해', '✎']].map(([id, t, ico]) => [id, t, ico, st(id)]).filter(x => x[3] > 0);
 const nw = newWordsToday();
 return rows.length ? rows.map(([id, t, ico, n]) => id === 'rbNewWordsBtn'
  ? row({key: 'new:' + id, ico, title: t, detail: nw >= NEW_WORD_DAY ? `오늘 ${NEW_WORD_DAY}개 완료, 내일 이어서` : `하루 ${NEW_WORD_DAY}개까지, 오늘 ${nw}개 했어요`, badge: nw >= NEW_WORD_DAY ? '완료' : n + '개', cls: 'rm-sub'})
  : newExamFull(id) ? row({key: 'new:' + id, ico, title: t, detail: '오늘 10개 완료, 내일 이어서', badge: '완료', cls: 'rm-sub'})
  : row({key: 'new:' + id, ico, title: t, detail: `하루 10개까지, 오늘 ${newExamToday(id)}개 했어요`, badge: n + '개', cls: 'rm-sub'})).join('') : '<p class="rm-empty">지금 새로 들어온 학습이 없어요.</p>';
}
function allHTML() {
 const out = [], practice = $('irohaTodayPracticeBtn');
 const left = practice ? Number((practice.dataset.count || '0:0').split(':')[1]) || 0 : 0;
 if (left) out.push(row({key: 'all:practice', ico: '↻', title: '오늘 틀린 문제 연습', detail: '연습용, 기록과 일정은 안 바뀌어요', badge: left + '개', cls: 'rm-sub'}));
 out.push(row({key: 'all:conn', ico: '⛓', title: '품사접속', detail: '정리표 보기, 더 풀기, 헷갈린 문제', cls: 'rm-sub'}));
 const wk = weakKanji().length, ww = weakWords().length, wdone = (read().n.weak || 0) >= WEAK_DAY;
 if (wk) out.push(row({key: 'all:fk', ico: '漢', title: '약한 한자 문장', detail: wdone ? `오늘 약점 ${WEAK_DAY}개 완료, 내일 이어서` : `2번 이상 틀린 문장, 계속 틀리는 단어와 합쳐 하루 ${WEAK_DAY}개`, badge: wdone ? '완료' : wk + '개', cls: 'rm-sub'}));
 if (ww) out.push(row({key: 'all:fw', ico: '!', title: '계속 틀리는 단어', detail: wdone ? `오늘 약점 ${WEAK_DAY}개 완료, 내일 이어서` : `보기 4개 중 고르기, 약한 한자 문장과 합쳐 하루 ${WEAK_DAY}개`, badge: wdone ? '완료' : ww + '개', cls: 'rm-sub'}));
 return out.join('');
}
function helpHTML() {
 return `<details id="rmHelp"><summary>로드맵은 어떻게 동작하나요?</summary><ul>
  <li>매일 6칸을 다 하면 도장이 찍혀요. 순서는 추천일 뿐이라 아무 칸이나 먼저 해도 돼요.</li>
  <li>맨 위 학습 달력의 도장은 6칸을 모두 끝낸 날에만 찍혀요. 조금만 한 날은 도장 대신 로드맵 칸 숫자로 보여요.</li>
  <li>로드맵 밖(오늘 단어 복습, 실전교재 복습, 오답 복습 화면 등)에서 푼 것도 앱이 센 오늘 푼 수만큼 ①~④ 칸에 반영돼요.</li>
  <li>② 청해, ③ 독해는 10개, ④ 단어는 100개가 기본이에요. 기본을 끝내면 청해, 독해는 10개, 단어는 50개를 하루 한 번 더 할 수 있어요. 그 이상은 막혀요.</li>
  <li>이 분량은 로드맵 칸이 아닌 다른 화면(메뉴의 실전교재 복습, 단어 복습 등)으로 들어가도 똑같이 적용돼요. 분량이 차면 마지막 문제 해설까지만 보고, 다음 문제 대신 "오늘 분량을 넘었어요" 안내가 떠요. 나갔다 다시 들어와도 마찬가지예요.</li>
  <li>모든 학습에 하루 한도가 있어요 (2026-12-10). ① 오답은 전날 틀린 것 전부, ⑥ 약한 한자 문장과 계속 틀리는 단어는 어느 경로로 들어가도 합쳐서 하루 20개, 신규 단어는 하루 30개, 신규 청해·독해는 각 10개, 오늘 틀린 문제 연습은 하루 1바퀴, 실전교재 단원 연습은 하루 20문제, 품사접속은 20개 + 더 풀기 1번 + 헷갈린 문제 다시 풀기 1번이에요.</li>
  <li>한도를 채우면 다음 문제 대신 "오늘 분량 끝" 안내가 떠요. 6칸을 다 하면 "오늘 공부 끝" 표시가 나와요. 더 하고 싶은 마음이 들어도 내일로 넘기는 게 오래 가는 방법이에요.</li>
  <li>활용 연습(동사·형용사 바꿔 쓰기)은 품사접속과 겹쳐서 메뉴에서 뺐어요. 교재 활용 문제 56개는 품사접속 ④ 동사 몇 형?, ⑥ 형용사 변화 주제에 합쳐져 하루 분량 안에서 섞여 나와요.</li>
  <li>더 한 것도 똑같이 기록돼요. 틀리면 다음 날 ① 오답에 나오고, 복습 날짜도 바뀌어요.</li>
  <li>② 청해, ③ 독해 칸의 "남은 N문제"는 지금 실제로 풀 수 있는 문제 수예요. 칸을 누르면 정확히 그 개수만큼, 그 문제들이 나와요. 오늘 풀 목록은 그날 처음 정해 저장해 두고, 더 풀기(추가) 문제도 누르는 순간 정해 저장해서 나갔다 들어와도 같은 문제가 이어져요.</li>
  <li>"오늘 틀린 문제 연습"은 지금 남은 문제가 표시된 숫자와 같을 때만 하던 곳부터 이어요. 그 사이 새로 틀린 문제가 생기면 지금 기준으로 목록을 새로 만들어요.</li>
  <li>⑥ 오늘의 약점은 최근 7일 기록을 보고 가장 약한 것 하나를 골라요. 같은 약점은 3일 연속 나오지 않아요.</li>
  <li>읽는 법 표시는 앱 전체의 "읽는 법 켜짐/꺼짐" 설정 하나를 따라요. ⑥ 화면 위쪽 버튼으로 바꿔도 다른 화면에 똑같이 적용돼요. 단, 읽는 법을 맞히는 문제(한자 문장의 노란 부분, 한자 카드)는 켜짐이어도 정답 전까지 가리고 버튼이 "🔒 읽는 법 가림"으로 바뀌어요. 정답을 확인한 뒤에는 항상 읽는 법을 보여 줘요.</li>
  <li>⑥ "계속 틀리는 단어"는 입력 없이 풀어요. 뜻을 보고 보기 4개 중 맞는 일본어를 누르면 바로 채점돼요. 틀린 보기는 헷갈리기 쉬운 비슷한 단어로 나와요.</li>
  <li>일요일은 ②, ③을 쉬고 ①에서 이번 주 틀린 문제를 다시 풀어요.</li>
  <li>새로 추가한 단어, 청해, 독해는 "신규"에 따로 모여요. 로드맵과 도장에는 들어가지 않아요.</li>
  <li>단어를 1~2초 안에 연속 3번 맞히면 다음 복습 간격이 2배가 돼요. 단어는 어려운 것부터, 같은 과가 몰리지 않게 섞여 나와요.</li>
 </ul>
 <table><tr><th>난이도</th><th>기준</th></tr>
  <tr><td>어려움</td><td>2번 이상 틀림, 헷갈림, 답이 오래 걸림</td></tr>
  <tr><td>보통</td><td>처음 보는 것, 1번 틀림, 맞힌 횟수 3번 미만</td></tr>
  <tr><td>쉬움</td><td>연속 3번 이상 빠르게 맞힘</td></tr></table>
 <ul><li>단어 카드 오른쪽 위 "난이도"를 누르면 이유를 보고 직접 바꿀 수 있어요.</li></ul></details>`;
}
function weekHTML() {
 const w = weekRead(), d = day(), days = Array.from({length: 7}, (_, k) => addDays(d, k - 6));
 const tot = k => ['wrong', 'listening', 'reading', 'word', 'weak'].reduce((a, s) => a + (w.days[k]?.[s]?.[0] || 0), 0);
 const prob = k => ['wrong', 'listening', 'reading', 'weak'].reduce((a, s) => a + (w.days[k]?.[s]?.[0] || 0), 0);
 const max = Math.max(20, ...days.map(tot));
 const bars = days.map(k => {
  const p = prob(k), wd = w.days[k]?.word?.[0] || 0, lbl = '일월화수목금토'[new Date(Date.parse(k + 'T12:00:00+09:00')).getUTCDay()];
  return `<div class="rm-bar ${k === d ? 'today' : ''}"><div title="${k}: 문제 ${p}, 단어 ${wd}"><i style="height:${p / max * 100}%"></i><i class="w" style="height:${wd / max * 100}%"></i></div><span>${lbl}</span></div>`;
 }).join('');
 let W = 0, P = 0, ok = 0, all = 0;
 for (const k of days) { W += w.days[k]?.word?.[0] || 0; P += prob(k); for (const s of ['listening', 'reading', 'word', 'weak']) { all += w.days[k]?.[s]?.[0] || 0; ok += w.days[k]?.[s]?.[1] || 0; } }
 const weakest = [
  ...weakWords().slice(0, 3).map(x => `<li>${esc(x.raw.q)} <small>(${esc(x.raw.h)}, ${x.lap}번 틀림)</small></li>`),
  ...weakKanji().slice(0, 3).map(r => `<li>${esc((r.question.lines[0].parts || []).find(p => p.wholeSentence)?.t || '')} <small>(한자 읽기, ${r.count}번 틀림)</small></li>`),
 ].slice(0, 5);
 const doneDays = days.filter(k => stampRead().done.includes(k)).length;
 return `<div class="rm-legend"><span><i></i>문제</span><span><i class="w"></i>단어</span></div><div class="rm-bars">${bars}</div>
  <div class="rm-stats"><div class="rm-stat"><span>단어 : 문제</span><b>${W} : ${P}</b></div><div class="rm-stat"><span>정답률 (7일)</span><b>${all ? Math.round(ok / all * 100) + '%' : '-'}</b></div>
  <div class="rm-stat"><span>도장</span><b>${doneDays}/7일</b></div><div class="rm-stat"><span>문제 비율</span><b>${W + P ? Math.round(P / (W + P) * 100) + '%' : '-'}</b></div></div>
  <p class="rm-note" style="margin-bottom:6px">약한 것</p>${weakest.length ? `<ol>${weakest.join('')}</ol>` : '<p class="rm-empty">아직 눈에 띄는 약점이 없어요.</p>'}`;
}
function run(key) {
 if (key.startsWith('more:')) { const sid = key.slice(5), r = read(); if (!r.more[sid]) { r.more[sid] = true; save(); } return launch(sid); }
 if (key.startsWith('new:')) {
  if (key === 'new:rbNewWordsBtn' && newWordsToday() >= NEW_WORD_DAY) return toast(`신규 단어는 하루 ${NEW_WORD_DAY}개까지예요. 내일 이어서 해요.`);
  if (NEW_EXAM[key.slice(4)] && newExamFull(key.slice(4))) return toast(`신규 ${t2(key.slice(4))}는 하루 10개까지예요. 내일 이어서 해요.`);
  active = 'new'; newKey = NEW_EXAM[key.slice(4)] ? key.slice(4) : null; return window.IROHA_HOME_ACTIONS?.run?.(key.slice(4));
 }
 if (key === 'all:practice') { active = null; return $('irohaTodayPracticeBtn')?.click(); }
  if (key === 'all:conn') { active = null; return window.IROHA_CONN?.open?.(); }
 if (key === 'all:fk' || key === 'all:fw') {
  if ((read().n.weak || 0) >= WEAK_DAY) return toast(`약한 한자 문장, 계속 틀리는 단어는 합쳐서 하루 ${WEAK_DAY}개까지예요. 내일 이어서 해요.`);
  active = null; return Focus.open({type: key === 'all:fk' ? 'kanji' : 'word', goal: WEAK_DAY});
 }
 return launch(key);
}

// 오늘 로드맵이 생기기 전에 푼 것도 칸에 반영 (2026-12-09)
// 앱이 이미 세고 있는 오늘 푼 수(단어 복습·청해 복습·독해 복습·오답)보다 칸 숫자가 작으면 그만큼 올린다.
// 학습 기록·복습 일정은 건드리지 않고, 칸 숫자만 맞춘다. 같은 문제를 두 번 세지 않도록 더하지 않고 큰 쪽을 쓴다.
let seedAt = 0;
function seedToday() {
 if (Date.now() - seedAt < 4000 || store()?.status?.().unsaved) return;
 seedAt = Date.now();
 let s = null, w = null;
 try { s = window.app?.getStudySummary?.(); } catch {}
 try { w = window.IROHA_EVENING_ERRORS?.summary?.(); } catch {}
 if (!s && !w) return;
 const r = read(); let changed = false;
 const up = (id, v) => { v = Math.max(0, Math.trunc(Number(v) || 0)); if (v > (r.n[id] || 0)) { r.n[id] = v; changed = true; } };
 if (s) { up('listening', s.exam?.listening?.answered); up('reading', s.exam?.reading?.answered); }
 // 단어: '오늘 단어 복습' 계획 수(word.answered)는 다른 화면에서 푼 단어를 못 셈 → 단어 기록에서 직접 셈.
 // 오늘 복습한 단어(처음 배우는 신규 단어는 빼고) + 장기 단어 점검에서 오늘 확인한 수.
 let words = 0;
 try {
  const data = window.app?.srs?.data || {}, today = r.day;
  const dayKey = t => { try { return window.IROHA_REVIEW_POLICY.day(t); } catch { return dayOf(t); } };
  for (const rec of Object.values(data)) {
   const at = Number(rec?.lastReviewAt);
   if (!(at > 0) || dayKey(at) !== today) continue;
   if ((Number(rec.reps) || 0) >= 2 || (Number(rec.lapses) || 0) >= 1) words++;
  }
 } catch {}
 up('word', Math.max(words + (Number(s?.mastered?.answered) || 0), Number(s?.word?.answered) || 0));
 if (w) up('wrong', w.answered);
 if (changed) save();
}

// 학습 달력 맨 위 + 아래 여백. 앱의 압축 화면 규칙(가장 앞 cascade layer)보다 앞에 둬야 적용됨.
const topCss = document.createElement('style');
topCss.id = 'roadmap-top-style';
topCss.textContent = `@layer iroha-roadmap-top {
html body #screen-zen #study-stamps{margin:4px 0 28px!important}
html body #screen-zen #study-stamps .study-disclosure>summary{min-height:52px!important;padding:10px 16px!important}
html body #screen-zen .rb-home > #study-stamps + *{margin-top:0!important}
}`;
document.head.prepend(topCss);

let busy = false, lastSig = '';
function render() {
 if (busy || window.IROHA_HOME_BOOT_PENDING) return;
 installRule(); patchSrs();
 const screen = $('screen-zen'), list = screen?.querySelector('.rb-daily-panel .rb-task-list');
 if (!list || !window.IROHA_HOME_ACTIONS) return;
 busy = true;
 try {
  document.documentElement.dataset.roadmap = '1';
  const panel = list.closest('.rb-daily-panel');
  for (const id of HIDE) { const el = $(id); if (el && el.style.getPropertyValue('display') !== 'none') el.style.setProperty('display', 'none', 'important'); }
  const head = panel.querySelector('.iroha-product-section-head h2');
  if (head && head.textContent !== '오늘의 로드맵') head.textContent = '오늘의 로드맵';
  let rootEl = $('rmRoot');
  if (!rootEl) {
   rootEl = document.createElement('div'); rootEl.id = 'rmRoot';
   rootEl.innerHTML = `<div id="rmHead"></div><div class="rm-list" id="rmList"></div><button type="button" id="rmNext"></button><p id="rmStamp"></p>
    <section class="rm-card" id="rmNew"><div class="rm-card-h"><h3>신규</h3></div><div class="rm-list"></div></section>
    <details class="rm-card" id="rmAll"><summary class="rm-card-h"><h3>전체 학습</h3></summary><div class="rm-list"></div><div id="rmHelpBox"></div></details>
    <section class="rm-card" id="rmWeek"><div class="rm-card-h"><h3>이번 주</h3><small>최근 7일</small></div><div id="rmWeekBody"></div></section>`;
   rootEl.addEventListener('click', e => {
    if (e.target.closest('#rmNext')) { const id = roadmapHTML().next; if (id) launch(id); return; }
    const b = e.target.closest('.rm-row[data-rm-run]'); if (b) run(b.dataset.rmRun);
   });
  }
  if (list.previousElementSibling !== rootEl) list.before(rootEl);
  seedToday();
  const {html, next, done} = roadmapHTML();
  const todayStamp = stampRead().done.includes(day());
  if (!todayStamp && done === SLOTS.length) stampMark(day());
  const finished = todayStamp || done === SLOTS.length;
  const stampText = finished ? '오늘 공부 끝! 6칸을 모두 마쳐서 도장이 찍혔어요. 이제 푹 쉬세요. 오늘 할 일은 여기까지예요.' : RULE.remainingText();
  const nextText = next ? `${BY[next].no} ${next === 'wrong' && isSunday(day()) ? '이번 주 틀린 문제 다시 풀기' : BY[next].title} 시작` : '';
  const parts = [html, newHTML(), allHTML(), weekHTML(), done, nextText, stampText];
  const sig = parts.join('|');
  if (sig !== lastSig) {
   lastSig = sig;
   $('rmHead').innerHTML = `<span class="rm-track" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${done}"><i style="width:${done / 6 * 100}%"></i></span><small>${done}/6 완료, 약 55분</small>`;
   $('rmList').innerHTML = html;
   const nb = $('rmNext'); nb.textContent = nextText; nb.hidden = !next;
   const sl = $('rmStamp'); sl.textContent = stampText; sl.className = finished ? 'ok' : '';
   rootEl.querySelector('#rmNew .rm-list').innerHTML = parts[1];
   rootEl.querySelector('#rmAll .rm-list').innerHTML = parts[2];
   if (!$('rmHelp')) $('rmHelpBox').innerHTML = helpHTML();
   $('rmWeekBody').innerHTML = parts[3];
  }
  // 학습 달력은 맨 위로 (2026-12-09)
  const stamps = $('study-stamps'), home = panel?.parentElement;
  if (stamps && home && home.firstElementChild !== stamps) home.prepend(stamps);
  if (document.head.firstElementChild !== topCss) document.head.prepend(topCss);
 } catch (error) {
  console.warn('로드맵을 그리지 못했어요', error);
 } finally { busy = false; }
}
let queued = false;
function schedule() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; render(); }); }

let lastPage = '';
// 신규 청해·독해: 단원을 다 풀면 단원 화면에 '다음 단원 이어서'를 붙여, 홈에 돌아가지 않고 오늘 10개까지 이어 풀게 해요. (2026-12-12)
let newKey = null;
function paintNextUnit() {
 const scr = document.querySelector('#screen-exam.active'), old = document.getElementById('rmNextUnit');
 const exam = window.app?.exam;
 const ok = scr && active === 'new' && newKey && exam && exam.view !== 'lesson' && exam.view !== 'review'
  && !scr.querySelector('.exam-action.primary:not(#rmNextUnit)') && !newExamFull(newKey);
 if (!ok) { old?.remove(); return; }
 const first = scr.querySelector('.exam-action:not(#rmNextUnit)'); if (!first) { old?.remove(); return; }
 const label = `오늘 ${newExamToday(newKey)}/${window.IROHA_DAILY_20?.newExamLimit || 10}개 · 신규 ${t2(newKey)}`;
 if (old && old.nextElementSibling === first && old.dataset.label === label) return;
 old?.remove();
 const b = document.createElement('button');
 b.type = 'button'; b.id = 'rmNextUnit'; b.className = 'exam-action primary'; b.dataset.label = label;
 b.innerHTML = `<i>→</i><b>다음 단원 이어서</b><span>${esc(label)}</span>`;
 b.addEventListener('click', () => { const k = newKey; b.remove(); run('new:' + k); });
 first.parentNode.insertBefore(b, first);
}
function onScreen() {
 const page = document.querySelector('.screen.active')?.id || '';
 if (page !== lastPage) {
  if (page === 'screen-zen') { active = active === 'weak' && document.documentElement.classList.contains('rm-focus-open') ? active : null; hideSheet(); }
  lastPage = page;
 }
 if (page === 'screen-study' && active === 'word') { try { spreadQueue(); } catch {} }
 try { paintChip(); } catch {}
 try { guard(); } catch {}
 try { paintNextUnit(); } catch {}
 if (page === 'screen-zen') schedule();
}

window.addEventListener('study-sync-local-write', onWrite);
document.addEventListener('iroha-home-updated', schedule);
window.addEventListener('iroha-storage-status', schedule);
window.addEventListener('focus', schedule);
document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
installRule();
const watch = () => {
 new MutationObserver(list => {
  if (busy) return;
  for (const m of list) {
   const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
   if (t && !t.closest('#rmRoot,#rmSheet,#rmFocus,#rmLvl,#rmLvlPop')) { onScreen(); return; }
  }
 }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'disabled', 'data-count']});
 onScreen(); schedule();
 setInterval(() => { installRule(); if (document.querySelector('#screen-zen.active')) schedule(); }, 5000);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch, {once: true}); else watch();

window.IROHA_ROADMAP = Object.freeze({slots: SLOTS, status, read, render, launch, pickWeak, wordLevel, focus: Focus, _spread: spreadQueue, _source: source});
})();
