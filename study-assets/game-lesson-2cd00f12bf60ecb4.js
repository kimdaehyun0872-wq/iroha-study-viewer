// 시험판 전용: 문제 푸는 화면(단어, 청해, 실전교재)과 결과 화면을 게임 느낌으로 꾸민다 (2026-12-12).
// 채점, 기록, 다음 문제로 넘어가는 동작은 건드리지 않는다. 겉모습과 정답·오답 때의 짧은 효과만 더한다.
// 정답 표시는 앱이 보기 버튼에 붙이는 correct / wrong 표시를 보고 따라 한다.
(() => {
'use strict';
const {C, J, I} = window.IROHA_GAME_THEME;
if (window.IROHA_GAME_LESSON) return;

const S = '#screen-study,#screen-listening,#screen-exam';
const ANY = S + ',#screen-evening';
let pickNo = 0, pickAt = 0, handledPick = -1;
const each = (sel, scope = S) => scope.split(',').map(s => sel.split(',').map(x => `${s} ${x.trim()}`).join(',')).join(',');
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const rules = `
body:has(#screen-study.active),body:has(#screen-listening.active),body:has(#screen-exam.active){background:${C.bg}${I}}
${S.split(',').map(s => `${s}.active`).join(',')}{background:${C.bg}${I}}

${each('.progress-bar')}{height:16px${I};border-radius:999px${I};background:${C.off}${I};overflow:hidden${I};border:0${I}}
${each('.progress-fill')}{border-radius:999px${I};background:linear-gradient(180deg,#5FE0C3 0 30%,${C.teal} 30%)${I};transition:width .45s cubic-bezier(.3,1.4,.5,1)${I}}

${each('.rb-study-card,.exam-view>section.exam-card:not(.ui-practice-entry),.exam-view>section.exam-question-card')}{background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:22px${I};box-shadow:none${I}}
${each('.q-type')}{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I};letter-spacing:0${I}}
${each('#qMainText')}{color:${C.ink}${I}}

${each('.ui-choice,.btn-opt,.listen-opt,.exam-choice')}{border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:16px${I};background:#fff${I};color:${C.ink}${I};box-shadow:none${I};font-weight:700${I};transition:transform .08s, border-bottom-width .08s, background .15s${I}}
${each('.ui-choice:not(:disabled):active,.btn-opt:not(:disabled):active,.listen-opt:not(:disabled):active,.exam-choice:not(:disabled):active')}{transform:translateY(3px)${I};border-bottom-width:2px${I}}
${each('.ui-choice.exam-picked,.listen-opt.exam-picked')}{border-color:${C.pur}${I};background:${C.purS}${I}}
${each('.ui-choice.correct,.btn-opt.correct,.listen-opt.correct,.exam-choice.correct')}{background:${C.tealS}${I};border-color:${C.teal}${I};border-bottom-color:${C.tealD}${I};color:#0E6B5A${I};opacity:1${I}}
${each('.ui-choice.wrong,.btn-opt.wrong,.listen-opt.wrong,.exam-choice.wrong')}{background:${C.orgS}${I};border-color:${C.org}${I};border-bottom-color:${C.orgD}${I};color:#9A3A12${I};opacity:1${I}}
${each('.gl-pop', ANY)}{animation:gl-pop .4s cubic-bezier(.3,1.6,.5,1)${I}}
${each('.gl-shake', ANY)}{animation:gl-shake .4s ease-in-out${I}}

${each('#btnNext,#listenNext,.btn-main-action,.exam-btn.primary,.kr-primary')}{border:0${I};border-bottom:6px solid ${C.purD}${I};border-radius:18px${I};background:${C.pur}${I};color:#fff${I};font-family:${J}${I};font-weight:400${I};font-size:.98rem${I};box-shadow:none${I};transition:transform .08s, border-bottom-width .08s${I}}
${each('#btnNext:active,#listenNext:active,.btn-main-action:active,.exam-btn.primary:active,.kr-primary:active')}{transform:translateY(4px)${I};border-bottom-width:2px${I}}
${each('#flashcardCover')}{border:2px dashed #B8AEF2${I};border-bottom:5px solid #B8AEF2${I};border-radius:18px${I};background:${C.bg}${I};color:${C.pur}${I};font-family:${J}${I};font-weight:400${I};font-size:.98rem${I}}

${each('.btn-eval')}{border:0${I};border-radius:18px${I};font-family:${J}${I};font-weight:400${I};font-size:.98rem${I};color:#fff${I};box-shadow:none${I};transition:transform .08s, border-bottom-width .08s${I}}
${each('.btn-eval b')}{font-weight:400${I};color:#fff${I}}
${each('.btn-eval.bg-again')}{background:${C.org}${I};border-bottom:6px solid ${C.orgD}${I}}
${each('.btn-eval.bg-good')}{background:${C.teal}${I};border-bottom:6px solid ${C.tealD}${I}}
${each('.btn-eval:active')}{transform:translateY(4px)${I};border-bottom-width:2px${I}}

${each('#btnSpeaker,.listen-play')}{border:0${I};border-bottom:5px solid ${C.tealD}${I};background:${C.teal}${I};color:#fff${I};font-family:${J}${I};font-weight:400${I};box-shadow:none${I};transition:transform .08s${I}}
${each('#btnSpeaker:active,.listen-play:active')}{transform:translateY(3px)${I};border-bottom-width:2px${I}}
${each('.listen-speed button')}{border-radius:12px${I};border:2px solid ${C.line}${I};background:#fff${I};font-weight:700${I}}

${each('.exam-feedback.good,.iroha-choice-result.is-correct,.iroha-reading-verdict.is-correct,.transfer-feedback.is-correct')}{background:${C.tealS}${I};border:2px solid ${C.teal}${I};border-radius:18px${I};color:#0E6B5A${I}}
${each('.exam-feedback.bad,.iroha-choice-result.is-wrong,.iroha-reading-verdict.is-incorrect,.transfer-feedback.is-wrong')}{background:${C.orgS}${I};border:2px solid ${C.org}${I};border-radius:18px${I};color:#9A3A12${I}}

#complete-overlay .iroha-shared-complete-panel{background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:6px${I};border-radius:26px${I};box-shadow:0 20px 50px rgba(42,37,64,.18)${I}}
#complete-overlay .complete-title{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I};font-size:1.53rem${I}}
#complete-overlay .complete-emoji{animation:gl-jump 1s ease-in-out 2${I}}
#complete-overlay .complete-stat{background:${C.goldS}${I};border:2px solid #F2D48A${I};border-bottom-width:5px${I};border-radius:18px${I}}
#complete-overlay .complete-stat .n{font-family:${J}${I};font-weight:400${I};color:${C.goldD}${I}}

#glToast{position:fixed${I};left:50%${I};top:calc(env(safe-area-inset-top,0px) + 70px)${I};z-index:2147482000${I};pointer-events:none${I};display:flex${I};align-items:center${I};gap:8px${I};padding:10px 18px${I};border-radius:999px${I};font-family:${J}${I};font-size:.98rem${I};color:#fff${I};white-space:nowrap${I};box-shadow:0 8px 20px rgba(42,37,64,.18)${I};transform:translateX(-50%)${I};animation:gl-toast 1.3s ease forwards${I}}
#glToast.ok{background:${C.teal}${I}} #glToast.no{background:${C.org}${I}} #glToast.fire{background:${C.gold}${I};color:#5A3B00${I}}

@media (prefers-reduced-motion: reduce){
 ${each('.gl-pop,.gl-shake', ANY)}{animation:none${I}}
 #complete-overlay .complete-emoji,#glToast{animation:none${I}}
 ${each('.progress-fill,.ui-choice,.btn-opt,.listen-opt,.exam-choice')}{transition:none${I}}
}
`;
const keyframes = `
@keyframes gl-pop{0%{transform:scale(1)}40%{transform:scale(1.06)}100%{transform:scale(1)}}
@keyframes gl-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
@keyframes gl-jump{0%,100%{transform:translateY(0)}40%{transform:translateY(-18px) rotate(-8deg)}}
@keyframes gl-toast{0%{opacity:0;transform:translateX(-50%) translateY(-10px) scale(.8)}15%{opacity:1;transform:translateX(-50%) translateY(0) scale(1.05)}25%{transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-8px)}}
`;
const css = document.createElement('style');
css.id = 'game-lesson-style';
css.textContent = `@layer iroha-game-lesson {${rules}}\n${keyframes}`;
// 다른 layer보다 앞에 둔다 (홈 꾸밈 style 바로 뒤, 없으면 맨 앞 근처).
const placeCss = () => {
 if (css.isConnected && css.previousElementSibling?.id === 'game-home-style') return;
 const home = document.getElementById('game-home-style');
 if (home) { if (home.nextElementSibling !== css) home.after(css); return; }
 const first = document.head.firstElementChild;
 if (first === css) return;
 if (first?.id === 'roadmap-top-style') { if (first.nextElementSibling !== css) first.after(css); } else document.head.prepend(css);
};
placeCss();

// ---------- 정답·오답 효과 (화면에만, 기록과 상관없음) ----------
const CHOICE = '.btn-opt,.listen-opt,.exam-choice,.ui-choice';
const seen = new WeakSet();
let streak = 0, toastTimer = 0;
function toast(text, cls) {
 document.getElementById('glToast')?.remove();
 const t = document.createElement('div'); t.id = 'glToast'; t.className = cls; t.setAttribute('aria-hidden', 'true'); t.textContent = text;
 document.body.append(t);
 clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 1400);
}
function graded(button, fresh) {
 const box = button.closest('#optContainer,#listenOptions,.exam-options,.listen-options,[role="group"]') || button.parentElement;
 if (!box) return;
 const buttons = [...box.querySelectorAll(CHOICE)];
 if (!fresh && buttons.some(b => seen.has(b))) return;
 buttons.forEach(b => seen.add(b));
 const wrong = buttons.find(b => b.classList.contains('wrong'));
 const right = buttons.find(b => b.classList.contains('correct'));
 if (!reduced()) {
  if (wrong) { wrong.classList.add('gl-shake'); setTimeout(() => wrong.classList.remove('gl-shake'), 450); }
  if (right) { right.classList.add('gl-pop'); setTimeout(() => right.classList.remove('gl-pop'), 450); }
 }
 if (wrong) { streak = 0; toast('아쉬워요, 정답을 확인해요', 'no'); }
 else if (right) { streak++; toast(streak >= 3 ? `${streak}연속 정답!` : pick(['정답!', '좋아요!', '맞았어요!']), streak >= 3 ? 'fire' : 'ok'); }
}
const pick = list => list[Math.floor(Math.random() * list.length)];

const watch = () => {
 new MutationObserver(list => {
  for (const m of list) {
   const b = m.target;
   if (b.nodeType !== 1) continue;
   // 홈으로 돌아오면 연속 정답 수는 처음부터
   if (b.id === 'screen-zen') { if (b.classList.contains('active')) streak = 0; continue; }
   if (!b.matches?.(CHOICE) || !b.closest(ANY)) continue;
   if (!b.classList.contains('correct') && !b.classList.contains('wrong')) continue;
   if (m.oldValue && /\b(correct|wrong)\b/.test(m.oldValue)) continue;
   handledPick = pickNo;
   setTimeout(() => graded(b), 30);   // 앱이 정답 보기에도 표시를 다 붙인 뒤에 본다
  }
 }).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true});
 // 오답 복습·실전 문제처럼 고른 뒤 보기를 새로 그리는 화면: 방금 누른 보기가
 // 있을 때만, 새로 그려진 보기에 붙은 정답/오답 표시를 한 번 본다.
 document.addEventListener('click', e => { if (e.target.closest?.(CHOICE)?.closest(ANY)) { pickNo++; pickAt = Date.now(); } }, true);
 new MutationObserver(list => {
  if (handledPick === pickNo || Date.now() - pickAt > 1500) return;
  for (const m of list) for (const n of m.addedNodes) {
   if (n.nodeType !== 1 || !n.closest(ANY)) continue;
   const b = (n.matches(CHOICE) && /\b(correct|wrong)\b/.test(n.className) ? n : null) || n.querySelector?.(CHOICE.split(',').map(c => c + '.correct,' + c + '.wrong').join(','));
   if (!b) continue;
   handledPick = pickNo;
   setTimeout(() => graded(b, true), 30);
   return;
  }
 }).observe(document.body, {subtree: true, childList: true});
 setInterval(placeCss, 5000);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch, {once: true}); else watch();

window.IROHA_GAME_LESSON = Object.freeze({streak: () => streak});
})();
