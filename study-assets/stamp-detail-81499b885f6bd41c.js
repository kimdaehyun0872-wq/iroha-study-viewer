/* 도장 안내 문구를 "할 일 순서"로 보여 주고, 오늘 안에 열리지 않는 복습은 오늘 도장 조건에서 뺀다.
   "오늘 도장까지 · 기본 학습 14" →
   "오늘 도장까지: ① 지금 새 단어 6, 청해 4 → ② 18:30 이후 '오늘 복습'에서 4개"
   The stamp itself is still decided by cloud/stamp.js; this only adds the
   "opens tomorrow" exception and writes the day into the same record it uses. */
(() => {
'use strict';
const KEY = 'jp_stamp_quota_v1', FROM = '2026-12-06';
const pad = n => String(n).padStart(2, '0');
const hm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

function stateOf(id) {
 try { const s = window.IROHA_HOME_ACTIONS?.state?.(id); return s && !s.disabled ? Math.max(0, Number(s.count) || 0) : 0; }
 catch { return 0; }
}
// 청해/독해 복습: today's fixed review plan (jp_fixed_exam_plan_v1), each planned
// question sorted into: can do now / opens later today / already done today in
// another screen (e.g. 오답 복습) / only opens tomorrow.
function examPlan() {
 const exam = window.app?.exam, policy = window.IROHA_REVIEW_POLICY, store = window.IROHA_STORAGE;
 if (!exam?.reviewInventory || !policy?.day || !store) return null;
 const root = JSON.parse(store.getItem('jp_fixed_exam_plan_v1') || 'null');
 const today = policy.day(), now = Date.now();
 if (!root || root.date !== today || !root.sections) return null;
 const units = new Map(exam.reviewInventory().map(u => [u.key, u]));
 const out = {listening: {now: 0, later: 0, elsewhere: 0, tomorrow: 0}, reading: {now: 0, later: 0, elsewhere: 0, tomorrow: 0}, first: null};
 for (const section of ['listening', 'reading']) {
  const p = root.sections[section];
  if (!p || !Array.isArray(p.keys)) continue;
  const done = new Set(p.completed || []);
  for (const k of p.keys) {
   if (done.has(k)) continue;
   const i = k.lastIndexOf(':'), r = units.get(k.slice(0, i))?.data?.qSrs?.[k.slice(i + 1)];
   const next = Number(r?.next), last = Number(r?.last);
   const c = out[section];
   if (last > 0 && policy.day(last) === today && !(next <= now)) c.elsewhere++;
   else if (!(next > now)) c.now++;
   else if (policy.day(next) === today) { c.later++; if (!out.first || next < out.first) out.first = next; }
   else c.tomorrow++;
  }
 }
 return out;
}
// 기본 학습 = 단어 복습 + 새 단어 + 청해 복습 + 독해 복습 (새 청해/독해 문제는 도장과 무관)
function basic() {
 const summary = window.app?.getStudySummary?.();
 const req = window.IROHA_REQUIRED_DAY?.compute?.(summary)?.requiredParts;
 if (!summary || !req) return null;
 const left = part => Math.max(0, (Number(part?.assigned) || 0) - (Number(part?.answered) || 0));
 const now = [];
 let nowTotal = 0, later = 0, elsewhere = 0, tomorrow = 0;
 for (const [label, part, id] of [['단어 복습', req.review, 'rbWordReviewBtn'], ['신규 단어', req.newlyAdded, 'rbNewWordsBtn']]) {
  const l = left(part); if (!l) continue;
  const n = Math.min(l, stateOf(id));
  if (n) { now.push(label + ' ' + n); nowTotal += n; }
  later += l - n;                       // words: when they open is unknown → keep them for today
 }
 const plan = examPlan();
 for (const [label, section, part] of [['청해 복습', 'listening', req.listening], ['독해 복습', 'reading', req.reading]]) {
  const l = left(part); if (!l) continue;
  if (!plan) { now.push(label + ' ' + l); nowTotal += l; continue; }
  const c = plan[section];
  if (c.now) { now.push(label + ' ' + c.now); nowTotal += c.now; }
  later += c.later; elsewhere += c.elsewhere; tomorrow += c.tomorrow;
 }
 const other = left(req.otherExam);
 if (other) { now.push('교재 복습 ' + other); nowTotal += other; }
 return {now, nowTotal, today: later, elsewhere, tomorrow, first: plan?.first || null};
}
// the other stamp parts (오답, 한자 카드) as stamp.js reports them
function otherParts(text) {
 return text.replace(/^오늘 도장까지\s*·\s*/, '').split(' · ').filter(p => p && !p.startsWith('기본 학습'));
}
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function markDone(today) {
 const s = window.IROHA_STORAGE;
 if (!s || s.status?.().unsaved) return false;
 try {
  const v = JSON.parse(s.getItem(KEY) || 'null');
  if (!v || v.version !== 1 || !Array.isArray(v.done)) return false;
  if (!v.done.includes(today)) { v.done = [...v.done, today].slice(-4000); s.setItem(KEY, JSON.stringify(v)); }
  return true;
 } catch { return false; }
}

function wrap(rule) {
 if (!rule || rule.__detail) return rule;
 const baseText = rule.remainingText?.bind(rule), baseFilter = rule.filter.bind(rule);
 return Object.freeze({
  ...rule,
  __detail: true,
  filter(list, today) {
   const out = baseFilter(list, today);
   if (today < FROM || out.includes(today)) return out;
   try {
    const text = baseText ? baseText() : '';
    if (!text.startsWith('오늘 도장까지') || otherParts(text).length) return out;
    const b = basic();
    // only basic-study items that open tomorrow are left → today's stamp is earned
    if (b && b.nowTotal === 0 && b.today === 0 && (b.tomorrow + b.elsewhere) > 0 && markDone(today)) return [...out, today].sort();
   } catch {}
   return out;
  },
  remainingText() {
   const text = baseText ? baseText() : '';
   if (!text || !text.startsWith('오늘 도장까지')) return text;
   try {
    const others = otherParts(text), hasBasic = text.includes('기본 학습');
    const b = hasBasic ? basic() : null;
    if (hasBasic && !b) return text;
    const nowList = [...(b ? b.now : []), ...others];
    const steps = [];
    if (nowList.length) steps.push('지금 ' + nowList.join(', '));
    if (b && b.today) steps.push((b.first ? hm(b.first) + ' 이후' : '조금 뒤') + " '오늘 복습'에서 " + b.today + '개');
    if (!steps.length) return b && (b.tomorrow || b.elsewhere) ? '오늘 도장 조건을 모두 채웠어요' : text;
    const mark = ['①', '②'];
    let out = '오늘 도장까지: ' + (steps.length > 1 ? steps.map((s, i) => mark[i] + ' ' + s).join(' → ') : steps[0]);
    const notes = [];
    if (b && b.elsewhere) notes.push('오답 복습 등에서 이미 푼 ' + b.elsewhere + '개는 끝낸 걸로 쳤어요');
    if (b && b.tomorrow) notes.push(b.tomorrow + '개는 내일 열려서 뺐어요');
    if (notes.length) out += ' (' + notes.join(', ') + ')';
    return out;
   } catch { return text; }
  },
 });
}
function install() {
 const r = window.IROHA_STAMP_RULE;
 if (!r) return false;
 if (!r.__detail) { try { window.IROHA_STAMP_RULE = wrap(r); } catch {} }
 return true;
}
if (!install()) { let n = 0; const t = setInterval(() => { if (install() || ++n > 200) clearInterval(t); }, 100); }
})();

/* 수리: 오늘 청해·독해 복습 계획에 단어 카드 키(sid:…:meaning)가 섞여 들어가 풀 수 없는 문제로 남는 경우가 있다.
   앱 자체 규칙(키 = 단원:숫자)에 맞지 않는 키만 계획에서 뺀다. 학습 기록(qSrs 등)은 건드리지 않는다. */
(() => {
'use strict';
const KEY = 'jp_fixed_exam_plan_v1', VALID = /^.{1,160}:[0-9]+$/;
let fixedFor = null;
function repair() {
 const store = window.IROHA_STORAGE, policy = window.IROHA_REVIEW_POLICY;
 if (!store || !policy?.day || window.IROHA_HOME_BOOT_PENDING || store.status?.().unsaved) return false;
 const today = policy.day();
 let root;
 try { root = JSON.parse(store.getItem(KEY) || 'null'); } catch { return false; }
 if (!root || !root.sections || typeof root.sections !== 'object') { fixedFor = today; return true; }
 let changed = false;
 for (const p of Object.values(root.sections)) {
  if (!p || !Array.isArray(p.keys)) continue;
  const keys = p.keys.filter(k => typeof k === 'string' && VALID.test(k));
  const completed = Array.isArray(p.completed) ? p.completed.filter(k => typeof k === 'string' && VALID.test(k)) : p.completed;
  if (keys.length !== p.keys.length || (Array.isArray(p.completed) && completed.length !== p.completed.length)) { p.keys = keys; p.completed = completed; changed = true; }
 }
 if (changed) {
  try { store.setItem(KEY, JSON.stringify(root)); } catch { return false; }
  try { window.IROHA_HOME_ACTIONS?.refresh?.(); } catch {}
  try { window.app?.renderZenHome?.(); } catch {}
 }
 fixedFor = today;
 return true;
}
let n = 0;
const t = setInterval(() => { if ((repair() && ++n > 5) || n > 300) clearInterval(t); }, 1000);
setInterval(repair, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) repair(); });
window.addEventListener('focus', repair);
})();
