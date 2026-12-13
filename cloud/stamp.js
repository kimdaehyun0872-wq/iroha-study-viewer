/* Study-stamp rule from 2026-12-06: a day gets its stamp only when that
   day's quota is finished, not after the first answer.
   The quota is fixed the first time the app is opened that day:
     - 오늘 기본 학습 (word review, new words, listening, reading), whose
       lists the app already fixes for the day
     - 오답 복습: the number available at that moment (at most 50)
     - 한자 카드: the day's card count (30)
   Things that become due later in the day do not raise the quota.
   Days before 2026-12-06 keep the stamps they already had.
   The plan and finished days are kept in jp_stamp_quota_v1, so every device
   sees the same quota. */
const FROM = '2026-12-06';
const KEY = 'jp_stamp_quota_v1';
const WRONG_CAP = 50;
const storage = () => window.IROHA_STORAGE;
const kanjiDay = (t = Date.now()) => Math.floor((t + 9 * 3600e3) / 864e5);

function read() {
 try {
  const v = JSON.parse(storage()?.getItem(KEY) || 'null');
  if (v && v.version === 1 && Array.isArray(v.done)) return v;
 } catch {}
 return {version: 1, done: [], plan: null};
}
function write(v) {
 const s = storage();
 if (!s || s.status?.().unsaved) return false;
 try { s.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; }
}

function wrongSummary() { try { return window.IROHA_EVENING_ERRORS?.summary?.() || null; } catch { return null; } }
function kanjiProgress() {
 try {
  const p = JSON.parse(window.__studyCloud?.kanji?.progress || 'null');
  if (!p) return null;
  const today = p.day === kanjiDay();
  return {done: today ? (p.completed || []).length : 0, total: Number(p.limit) || 30};
 } catch { return null; }
}
let summaryAt = 0, summaryCache = null;
function studySummary() {
 if (Date.now() - summaryAt < 800) return summaryCache;
 summaryAt = Date.now();
 try { summaryCache = window.app?.getStudySummary?.() || null; } catch { summaryCache = null; }
 return summaryCache;
}

// Fix today's quota on the first look of the day.
function plan(today) {
 const v = read();
 if (v.plan?.date === today) return v.plan;
 const w = wrongSummary(), k = kanjiProgress();
 if (!w || !studySummary()) return null;   // app not ready yet
 v.plan = {date: today, wrong: Math.min(WRONG_CAP, Math.max(0, Number(w.assigned) || 0)), kanji: k?.total || 30};
 return write(v) ? v.plan : null;
}

function parts(today) {
 const p = plan(today), s = studySummary(), w = wrongSummary(), k = kanjiProgress();
 if (!p || !s || !w) return null;
 return [
  {label: '기본 학습', done: Math.min(s.requiredTotal || 0, s.requiredAnswered || 0), total: s.requiredTotal || 0},
  {label: '오답', done: Math.min(p.wrong, Number(w.answered) || 0), total: p.wrong},
  {label: '한자 카드', done: Math.min(p.kanji, k?.done || 0), total: p.kanji},
 ];
}
const complete = today => { const list = parts(today); return !!list && list.every(x => x.done >= x.total); };

window.IROHA_STAMP_RULE = Object.freeze({
 from: FROM,
 // Stamp list for the calendar: old days as they were, new days only when finished.
 filter(list, today) {
  const v = read();
  const out = list.filter(d => d < FROM);
  for (const d of v.done) out.push(d);
  if (today >= FROM && !v.done.includes(today) && complete(today)) {
   v.done = [...v.done, today].slice(-4000);
   if (write(v)) out.push(today);
  }
  return [...new Set(out)].sort();
 },
 remainingText() {
  const today = new Date(), key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (read().done.includes(key)) return '';
  const list = parts(key);
  if (!list) return '오늘 도장 미완료';
  const left = list.filter(x => x.done < x.total).map(x => x.label + ' ' + (x.total - x.done));
  return left.length ? '오늘 도장까지 · ' + left.join(' · ') : '오늘 도장 미완료';
 },
});
