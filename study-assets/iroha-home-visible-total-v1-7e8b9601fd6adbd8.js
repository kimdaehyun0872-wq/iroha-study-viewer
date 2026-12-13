(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const setText = (element, value) => {
    if (element.textContent !== value) element.textContent = value;
  };

  function refresh() {
    const screen = byId('screen-zen');
    const heading = byId('requiredProgressCount');
    if (!screen || !heading || window.IROHA_HOME_BOOT_PENDING || !window.IROHA_HOME_ACTIONS) return null;

    let plan;
    try {
      plan = window.IROHA_HOME_ACTIONS.basePlan();
    } catch {
      return null;
    }
    const {assigned, answered, remaining} = plan;
    heading.hidden = remaining > 0;
    screen.dataset.visibleHomeRemaining = String(remaining);

    const progress = byId('irohaBasicProgress');
    const remainingTitle = byId('irohaRemainingTitle');
    const percent = assigned ? Math.floor(answered / assigned * 100) : 100;
    progress.hidden = remaining === 0;
    remainingTitle.hidden = remaining === 0;
    const bar = byId('v35DailyBar');
    bar.style.width = `${percent}%`;
    bar.parentElement.setAttribute('aria-valuenow', String(percent));
    setText(byId('v35DailyPercent'), `${percent}%`);
    setText(byId('irohaMandatoryCount'), `${assigned}개 중 ${answered}개 완료`);
    setText(remainingTitle, remaining ? `${remaining}개 남음` : '');

    return plan;
  }

  document.addEventListener('iroha-home-updated', refresh);
  window.IROHA_HOME_TOTAL = Object.freeze({refresh});
  refresh();
})();
(() => {
 const card = document.getElementById('studyKanjiCardsLink');
 const status = document.getElementById('studyKanjiCardStatus');
 const action = document.getElementById('studyKanjiCardAction');
 const home = document.getElementById('screen-zen');
 let checked = false, loading = false, resetTimer;

 function paint(state, message, label) {
  card.dataset.state = state;
  if (status.textContent !== message) status.textContent = message;
  action.textContent = label;
 }

 async function refresh() {
  if (loading || document.hidden || window.IROHA_HOME_BOOT_PENDING || !home.classList.contains('active')) return;
  loading = true;
  try {
   const response = await fetch('/api/study-kanji-cards?view=home&sentenceReview=1', {
    credentials:'same-origin', cache:'no-store', signal:AbortSignal.timeout(8000),
   });
   if (!response.ok) throw Error('Card progress unavailable');
   const {completed, goal, exhausted, resetAfterMs, sentenceReviews} = await response.json();
   if (!Number.isInteger(goal) || goal < 1 || !Number.isInteger(completed) || completed < 0 ||
       completed > goal || typeof exhausted !== 'boolean' || !Number.isFinite(resetAfterMs))
    throw Error('Invalid card progress');

   if (completed === goal) paint('complete', '✓ 오늘 한자 읽기 완료', '카드 열기');
   else if (exhausted) paint('complete', completed ? '✓ 오늘 풀 수 있는 문제 완료' : '오늘 풀 수 있는 카드 없음', '카드 열기');
   else if (completed) paint('in-progress', `오늘 ${completed} / ${goal}문제 · ${goal - completed}문제 남음`, '이어서 하기');
   else paint('pending', `오늘 아직 안 했어요 · 하루 ${goal}문제`, '오늘 학습 시작');

   try {
    window.IROHA_EVENING_ERRORS?.importCardSentences(sentenceReviews);
   } catch (error) {
    console.warn('한자 문장 복습을 반영하지 못했어요.',error);
   }

   clearTimeout(resetTimer);
   resetTimer = setTimeout(() => {
    checked = false;
    paint('', '하루 30문제 · 진도 확인 중', '카드 열기');
    refresh();
   }, Math.max(1000, resetAfterMs));
  } catch {
   paint('', '진도를 확인할 수 없어요 · 하루 30문제', '카드 열기');
  } finally {
   checked = true;
   loading = false;
  }
 }

 document.addEventListener('iroha-home-updated', () => {
  if (!checked) refresh();
 });
 document.addEventListener('visibilitychange', refresh);
 window.addEventListener('pageshow', event => {
  if (event.persisted) refresh();
 });
 refresh();
})();
