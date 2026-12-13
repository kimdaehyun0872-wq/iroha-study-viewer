/* Compact home screen (2026-12-06): smaller top bar, tighter cards and a
   smaller "N개 남음" headline, so more of the home fits on one phone screen.
   The rules sit in a cascade layer placed first in <head>: for !important
   declarations the earliest layer wins, so they override the app's own
   layered !important spacing without editing its stylesheets. */
const CSS = `@layer iroha-compact {
html.iroha-app-layout{--iroha-layout-topbar:calc(52px + var(--iroha-layout-safe-top))!important;--iroha-layout-edge:12px!important}
html.iroha-app-layout body.iroha-modern.has-tabbar .top-app-bar{padding-top:calc(6px + var(--iroha-layout-safe-top))!important;padding-bottom:6px!important}
html body.iroha-modern .top-app-bar .top-menu-btn{width:40px!important;height:40px!important;min-height:40px!important}
html body.iroha-modern #screen-zen.iroha-grouped-home .required-progress{padding:14px 16px!important;margin:0 0 12px!important}
html body.iroha-modern #screen-zen .required-progress .iroha-remaining-title{font-size:1.5rem!important;line-height:1.2!important;margin:2px 0!important}
html body.iroha-modern #screen-zen .required-progress h1,html body.iroha-modern #screen-zen .rb-daily-panel h1{font-size:1.0625rem!important;line-height:1.3!important;margin:0!important}
html body.iroha-modern #screen-zen.iroha-grouped-home #study-stamps{margin:0 0 12px!important}
html body.iroha-modern #screen-zen.iroha-grouped-home #study-stamps .study-disclosure>summary{min-height:44px!important;padding:6px 14px!important}
html body.iroha-modern #screen-zen .daily-kanji-card{margin:0 0 12px!important;align-items:center!important}
html body.iroha-modern #screen-zen .daily-kanji-card-action{align-self:center!important}
html body.iroha-modern #screen-zen .daily-kanji-card-label{display:none!important}
html body.iroha-modern #screen-zen .iroha-product-section-head{margin:8px 0 10px!important}
/* Explanations read left to right like text, not as centred captions. */
html body .exam-feedback .ko,html body .exam-feedback .jp,html body .exam-feedback p,
html body .evening-explanation,html body .evening-explanation p,
html body #screen-evening .evening-recall-explanation,html body #screen-evening .evening-recall-explanation p,
html body #screen-evening .transfer-feedback p,html body #screen-evening .transfer-feedback .transfer-answer-note,
html body .iroha-gloss-note,html body .feedback-translation,html body .feedback-translation p{text-align:left!important}
html body #screen-evening[data-kanji-recall="true"] .iroha-kanji-recall .evening-recall-explanation{margin:8px 0 16px!important}
/* Short lines break only between words (Korean), never inside one. */
html body :is(.btn-opt,.ui-choice,.exam-choice,.transfer-option,.exam-feedback,.evening-explanation,#answerArea) {word-break:keep-all!important;overflow-wrap:anywhere!important}
html body .iroha-fit-line{white-space:nowrap!important}
}`;

// Drawer menu: "복습" only pressed the home screen's 오답 복습 button, and
// "교재" and "자료" opened the same screen at two places. Keep 오늘,
// 교재·자료 and 설정.
function tidyMenu() {
 const drawer = document.getElementById('irohaMenuDrawer');
 if (!drawer || drawer.dataset.tidy) return;
 drawer.dataset.tidy = '1';
 drawer.querySelector('.iroha-menu-item[data-menu-target="evening"]')?.remove();
 drawer.querySelector('.iroha-menu-item[data-menu-section="library"]')?.remove();
 const book = drawer.querySelector('.iroha-menu-item[data-menu-section="textbook"]');
 if (book) { const label = book.querySelector('span'); if (label) label.textContent = '교재·자료'; book.setAttribute('aria-label', '교재와 학습 자료로 이동'); }
}

// A short choice or answer that wraps onto two lines is set on one line when
// it fits, shrinking the type a little at most; long text wraps as before.
const FIT = '.btn-opt,.ui-choice,.exam-choice,.transfer-option,.choices button,.q-main,.transfer-answer,.word-review-answer';
function fit(el) {
 const text = el.textContent.trim();
 if (!text || text.length > 26 || el.dataset.fitText === text) return;
 el.dataset.fitText = text;
 el.classList.remove('iroha-fit-line'); el.style.fontSize = '';
 const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.5;
 if (el.clientHeight && el.scrollHeight <= lh * 1.6 && el.getClientRects().length) return; // already one line
 el.classList.add('iroha-fit-line');
 for (const scale of [1, .94, .88]) {
  if (scale < 1) el.style.fontSize = scale + 'em';
  if (el.scrollWidth <= el.clientWidth + 1) return;
 }
 el.classList.remove('iroha-fit-line'); el.style.fontSize = '';
}
let fitQueued = false;
function fitAll() {
 fitQueued = false;
 for (const el of document.querySelectorAll(FIT)) if (el.offsetParent) fit(el);
}

// Word reviews may now be up to 90 days apart (was 45). The plan helper that
// spreads long reviews over nearby days capped them at 45 days; replace just
// that function with the same rule and a 90-day cap.
function widenSpread() {
 const plan = window.IROHA_DAILY_PLAN_V2;
 if (!plan || plan.spreadCap === 90) return;
 const DAY = 86400000;
 function spreadDelay({delay, quality, key, at, loads = {}}) {
  if (quality < 4 || !Number.isFinite(delay) || delay < 7 * DAY) return delay;
  const days = Math.round(delay / DAY), width = Math.min(2, Math.floor(days * .08));
  if (!width) return delay;
  const date = t => new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date(t));
  let best = delay, bestScore = Infinity;
  for (let offset = -width; offset <= width; offset++) {
   const d = Math.max(DAY, Math.min(90 * DAY, delay + offset * DAY)), id = date(at + d);
   const score = Number(loads[id] || 0) * 3 + Math.abs(offset);
   if (score < bestScore) { bestScore = score; best = d; }
  }
  return best;
 }
 try { window.IROHA_DAILY_PLAN_V2 = Object.freeze({...plan, spreadDelay, spreadCap: 90}); } catch {}
}

export function installCompact() {
 widenSpread();
 if (document.getElementById('iroha-compact-home')) return;
 const style = document.createElement('style');
 style.id = 'iroha-compact-home';
 style.textContent = CSS;
 // First in <head>, so this layer is the earliest one declared.
 document.head.prepend(style);
 tidyMenu();
 new MutationObserver(() => { tidyMenu(); if (!fitQueued) { fitQueued = true; requestAnimationFrame(fitAll); } })
  .observe(document.body, {childList: true, subtree: true});
 addEventListener('resize', () => { document.querySelectorAll('[data-fit-text]').forEach(el => delete el.dataset.fitText); fitAll(); });
 fitAll();
}
