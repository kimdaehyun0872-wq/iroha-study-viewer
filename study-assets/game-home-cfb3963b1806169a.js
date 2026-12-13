// 시험판 전용: 홈 화면을 게임 느낌으로 꾸민다 (2026-12-12).
// 학습 기록, 로드맵 계산, 버튼 동작은 건드리지 않는다. 화면 모양과 꾸밈 요소만 더한다.
// 로드맵(roadmap.js)이 그린 #rmRoot 위에 겉모습만 씌우고, 연속 학습일과 마스코트 말풍선을 덧붙인다.
(() => {
'use strict';
const {C, J, I} = window.IROHA_GAME_THEME;
if (window.IROHA_GAME_HOME) return;

const $ = id => document.getElementById(id);
const fmt = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'});
const dayOf = t => fmt.format(new Date(t));
const today = () => { try { return window.IROHA_REVIEW_POLICY.day(); } catch { return dayOf(Date.now()); } };
const addDays = (d, n) => dayOf(Date.parse(d + 'T12:00:00+09:00') + n * 864e5);
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---------- 글꼴 ----------
// 웹 글꼴을 못 받으면 기본 글꼴로 보인다.
if (!document.querySelector('link[data-game-font]')) {
 const font = document.createElement('link');
 font.rel = 'stylesheet'; font.dataset.gameFont = '1';
 font.href = 'https://fonts.googleapis.com/css2?family=Jua&display=swap';
 document.head.append(font);
}

// ---------- 모양 ----------
// 앱 규칙에 !important가 많아서, 가장 앞 cascade layer + !important로 둔다.
// (중요 선언은 앞 layer가 이긴다. roadmap.js의 iroha-roadmap-top도 같은 방식.)
const rules = `
body:has(#screen-zen.active){background:${C.bg}${I}}
body:has(#screen-zen.active) .top-app-bar{background:#fff${I};border-bottom:2px solid #ECE8F8${I};box-shadow:none${I}}
body:has(#screen-zen.active) #topNavTitle{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I};font-size:1.1rem${I}}
#screen-zen .rb-home{background:transparent${I}}
#screen-zen #study-stamps{border-radius:20px${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};background:#fff${I};overflow:hidden${I}}
#screen-zen #study-stamps .study-disclosure>summary{font-family:${J}${I};font-weight:400${I};font-size:.94rem${I};color:${C.ink}${I}}
#screen-zen .rb-daily-panel{background:transparent${I};border:0${I};box-shadow:none${I};padding-left:0${I};padding-right:0${I}}
#screen-zen .rb-daily-panel .rb-panel-head{background:${C.pur}${I};color:#fff${I};border-radius:20px${I};border-bottom:5px solid ${C.purD}${I};padding:16px 18px${I};margin:0 0 4px${I};align-items:center${I}}
#screen-zen .rb-daily-panel .rb-panel-head *{color:#fff${I}}
#screen-zen .rb-daily-panel .rb-panel-head small{opacity:.9${I};font-weight:700${I}}
#screen-zen .rb-daily-panel .rb-panel-head h1{font-family:${J}${I};font-weight:400${I};font-size:1.36rem${I};margin-top:2px${I}}
#screen-zen #rbDailyPercent{font-family:${J}${I};font-weight:400${I};font-size:1.27rem${I};background:rgba(255,255,255,.18)${I};border-radius:14px${I};padding:6px 12px${I}}
#screen-zen .rb-daily-panel .rb-panel-head .iroha-today-date{background:rgba(255,255,255,.22)${I};border:0${I};border-radius:999px${I};padding:5px 12px${I};width:auto${I};min-width:0${I};max-width:none${I};font-size:.8rem${I};font-weight:800${I};white-space:nowrap${I};box-shadow:none${I};color:#fff${I}}
#screen-zen .rb-daily-panel .rb-progress{display:none${I}}
#screen-zen .iroha-product-section-head{display:none${I}}

#ghHero{display:flex${I};flex-direction:column${I};gap:12px${I};margin:12px 0 4px${I};font-family:'Noto Sans KR',system-ui,sans-serif${I};color:${C.ink}${I}}
#ghStats{display:flex${I};justify-content:space-around${I};align-items:center${I};gap:6px${I};padding:10px 12px${I};border-radius:18px${I};background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I}}
#ghStats .gh-chip{display:flex${I};align-items:center${I};gap:5px${I};font-family:${J}${I};font-size:.94rem${I};line-height:1${I};white-space:nowrap${I}}
#ghStats .gh-chip small{font-family:'Noto Sans KR',system-ui,sans-serif${I};letter-spacing:0${I};font-size:.72rem${I};font-weight:700${I};color:${C.sub}${I}}
#ghStats .gh-fire{color:${C.org}${I}} #ghStats .gh-star{color:${C.goldD}${I}} #ghStats .gh-ring{color:#1A9C84${I}}
#ghStats svg{width:24px${I};height:24px${I};flex:none${I}}
#ghTalk{display:flex${I};align-items:flex-end${I};gap:10px${I};padding:0 4px${I}}
#ghTalk .gh-mascot{width:76px${I};height:76px${I};flex:none${I}}
#ghBubble{position:relative${I};flex:1${I};margin-bottom:14px${I};padding:10px 14px${I};border-radius:16px${I};background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};font-size:.77rem${I};font-weight:700${I};line-height:1.45${I};color:${C.ink}${I};word-break:keep-all${I}}
#ghBubble::before{content:''${I};position:absolute${I};left:-9px${I};bottom:12px${I};width:14px${I};height:14px${I};background:#fff${I};border-left:2px solid ${C.line}${I};border-bottom:2px solid ${C.line}${I};transform:rotate(45deg)${I}}
#ghBubble b{color:${C.pur}${I};font-family:${J}${I};font-weight:400${I};font-size:.89rem${I}}

#rmRoot{--rm-acc:${C.pur}${I};font-family:'Noto Sans KR',system-ui,sans-serif${I}}
#rmHead{margin:6px 2px 4px${I}}
#rmHead .rm-track{height:14px${I};background:${C.off}${I};border-radius:999px${I}}
#rmHead .rm-track i{background:linear-gradient(90deg,${C.gold},#FFB000)${I};border-radius:999px${I};box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)${I};transition:width .6s cubic-bezier(.3,1.4,.5,1)${I}}
#rmHead small{font-weight:800${I};color:${C.sub}${I}}

#rmList{display:flex${I};flex-direction:column${I};align-items:center${I};gap:10px${I};padding:18px 0 8px${I}}
#rmList>.rm-row{all:unset${I};box-sizing:border-box${I};position:relative${I};display:flex${I};flex-direction:column${I};align-items:center${I};gap:4px${I};width:min(230px,66%)${I};min-height:0${I};padding:0${I};border:0${I};background:none${I};box-shadow:none${I};cursor:pointer${I};-webkit-tap-highlight-color:transparent${I};text-align:center${I};transform:translateX(var(--gh-x,0))${I}}
#rmList>.rm-row:nth-child(8n+1){--gh-x:0px} #rmList>.rm-row:nth-child(8n+2){--gh-x:-44px} #rmList>.rm-row:nth-child(8n+3){--gh-x:-64px} #rmList>.rm-row:nth-child(8n+4){--gh-x:-34px}
#rmList>.rm-row:nth-child(8n+5){--gh-x:10px} #rmList>.rm-row:nth-child(8n+6){--gh-x:48px} #rmList>.rm-row:nth-child(8n+7){--gh-x:64px} #rmList>.rm-row:nth-child(8n+8){--gh-x:34px}
#rmList>.rm-row:focus-visible{outline:none${I}}
#rmList>.rm-row:focus-visible .rm-ico{outline:3px solid ${C.pur}${I};outline-offset:4px${I}}
#rmList .rm-ico{position:relative${I};display:grid${I};place-items:center${I};width:72px${I};height:66px${I};border-radius:50%${I};background:${C.off}${I};border:0${I};border-bottom:6px solid ${C.offD}${I};color:#8A83A8${I};font-family:${J}${I};font-weight:400${I};font-size:1.44rem${I};line-height:1${I};overflow:hidden${I};transition:transform .08s, border-bottom-width .08s${I}}
#rmList>.rm-row:active .rm-ico{transform:translateY(4px)${I};border-bottom-width:2px${I}}
#rmList .rm-row.rm-done .rm-ico{background:${C.gold}${I};border-bottom-color:${C.goldD}${I};color:#fff${I}}
#rmList .rm-row.rm-done .rm-ico::after{content:''${I};position:absolute${I};inset:0${I};background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.7) 50%,transparent 65%)${I};animation:gh-shine 3.2s ease-in-out infinite${I}}
#rmList .rm-row.rm-next .rm-ico{width:88px${I};height:80px${I};background:${C.pur}${I};border-bottom:7px solid ${C.purD}${I};color:#fff${I};font-size:1.7rem${I};overflow:visible${I};animation:gh-breathe 1.8s ease-in-out infinite${I}}
#rmList .rm-row.rm-more .rm-ico{width:60px${I};height:56px${I};border-radius:16px${I};background:#fff${I};border:2px dashed #B8AEF2${I};border-bottom:5px solid #B8AEF2${I};color:${C.pur}${I};font-size:1.19rem${I}}
#rmList .rm-txt{display:grid${I};gap:1px${I};min-width:0${I}}
#rmList .rm-txt b{font-size:.71rem${I};font-weight:800${I};color:#3A3550${I};letter-spacing:-.02em${I}}
#rmList .rm-txt small{font-size:.72rem${I};font-weight:600${I};color:${C.sub}${I};line-height:1.35${I};word-break:keep-all${I};display:-webkit-box${I};-webkit-line-clamp:2${I};-webkit-box-orient:vertical${I};overflow:hidden${I}}
#rmList .rm-row.rm-more .rm-txt b{color:${C.pur}${I}}
#rmList .rm-badge{order:-1${I};position:absolute${I};top:-4px${I};right:calc(50% - 64px)${I};z-index:1${I};padding:2px 8px${I};border-radius:999px${I};background:#fff${I};border:2px solid ${C.line}${I};font-size:.7rem${I};font-weight:800${I};color:${C.ink}${I};white-space:nowrap${I}}
#rmList .rm-row.rm-done .rm-badge{border-color:${C.gold}${I};color:${C.goldD}${I}}
#rmList .rm-row.rm-next .rm-badge{position:static${I};order:3${I}}
#rmList .rm-row.rm-next .rm-ico{margin-bottom:12px${I}}
#rmList .rm-chev{display:none${I}}
#rmList .rm-tag{position:static${I};order:-2${I};margin-bottom:6px${I};padding:6px 14px${I};border-radius:12px${I};background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};color:transparent${I};font-size:0${I};animation:gh-hop 1.2s ease-in-out infinite${I}}
#rmList .rm-tag::after{content:'시작!'${I};font-family:${J}${I};font-size:.89rem${I};color:${C.pur}${I}}

#rmList.gh-intro>.rm-row{animation:gh-pop .45s cubic-bezier(.3,1.5,.5,1) both${I}}
#rmList.gh-intro>.rm-row:nth-child(2){animation-delay:.06s${I}} #rmList.gh-intro>.rm-row:nth-child(3){animation-delay:.12s${I}} #rmList.gh-intro>.rm-row:nth-child(4){animation-delay:.18s${I}}
#rmList.gh-intro>.rm-row:nth-child(5){animation-delay:.24s${I}} #rmList.gh-intro>.rm-row:nth-child(6){animation-delay:.3s${I}} #rmList.gh-intro>.rm-row:nth-child(7){animation-delay:.36s${I}} #rmList.gh-intro>.rm-row:nth-child(n+8){animation-delay:.42s${I}}

#rmNext{border-radius:18px${I};background:${C.pur}${I};border-bottom:6px solid ${C.purD}${I};box-shadow:none${I};font-family:${J}${I};font-weight:400${I};font-size:1.02rem${I};min-height:58px${I};line-height:52px${I};margin-top:10px${I};transition:transform .08s, border-bottom-width .08s${I}}
#rmNext:active{transform:translateY(4px)${I};border-bottom-width:2px${I}}
#rmStamp{border-radius:16px${I};background:#fff${I};border:2px solid ${C.line}${I};color:${C.sub}${I};font-weight:600${I}}
#rmStamp::before{content:'🏆'${I}}
#rmStamp.ok{background:${C.goldS}${I};border:2px solid #F2D48A${I};border-bottom-width:5px${I};color:#8A5A00${I};font-family:${J}${I};font-weight:400${I};font-size:.89rem${I};animation:gh-pop .5s cubic-bezier(.3,1.5,.5,1) both${I}}
#rmStamp.ok::before{content:'🎉'${I};color:inherit${I}}

#rmRoot .rm-card{border-radius:20px${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};background:#fff${I}}
#rmRoot .rm-card-h h3{font-family:${J}${I};font-weight:400${I};font-size:1.02rem${I};color:${C.ink}${I}}
#rmRoot .rm-card .rm-row{border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:16px${I};transition:transform .08s${I}}
#rmRoot .rm-card .rm-row:active{transform:translateY(3px)${I};border-bottom-width:2px${I}}
#rmRoot .rm-card .rm-ico{border-radius:12px${I};background:${C.purS}${I};color:${C.pur}${I};font-family:${J}${I};font-weight:400${I}}
#rmRoot .rm-card .rm-row.rm-done .rm-ico{background:${C.goldS}${I};color:${C.goldD}${I}}
#rmRoot .rm-bar i{background:${C.pur}${I}} #rmRoot .rm-bar i.w{background:${C.gold}${I}}
#rmRoot .rm-bar.today span{color:${C.pur}${I};font-weight:800${I}}
#rmRoot .rm-stat{border-radius:14px${I};background:${C.bg}${I}}
#rmRoot .rm-stat b{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I}}

#ghConfetti{position:fixed${I};inset:0${I};pointer-events:none${I};z-index:2147483000${I};overflow:hidden${I}}
#ghConfetti i{position:absolute${I};top:-16px${I};width:9px${I};height:14px${I};border-radius:2px${I};animation:gh-fall 2.4s cubic-bezier(.2,.6,.4,1) forwards${I}}

.gh-mascot .gh-body{animation:gh-bob 2.4s ease-in-out infinite${I};transform-origin:50% 100%${I};transform-box:fill-box${I}}
.gh-mascot .gh-eye{animation:gh-blink 4s infinite${I};transform-box:fill-box${I};transform-origin:center${I}}
#ghHero.gh-cheer .gh-mascot .gh-body{animation:gh-jump .6s ease-in-out 3${I}}
#ghStats .gh-fire svg{animation:gh-flick .9s ease-in-out infinite alternate${I};transform-origin:50% 90%${I}}
#ghStats .gh-fire.gh-zero svg{animation:none${I};opacity:.4${I}}

@media (prefers-reduced-motion: reduce){
 #ghHero *,#rmList *,#rmList,#rmNext,#rmStamp,#ghConfetti *{animation:none${I};transition:none${I}}
 #ghConfetti{display:none${I}}
}
`;
const keyframes = `
@keyframes gh-breathe{0%,100%{box-shadow:0 0 0 8px ${C.purM};transform:scale(1)}50%{box-shadow:0 0 0 14px #EEEAFF;transform:scale(1.05)}}
@keyframes gh-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes gh-bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(-4deg)}}
@keyframes gh-jump{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px) rotate(6deg)}}
@keyframes gh-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes gh-flick{0%{transform:scale(1) rotate(-5deg)}100%{transform:scale(1.15) rotate(5deg)}}
@keyframes gh-shine{0%,60%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
@keyframes gh-pop{0%{opacity:0;transform:translateX(var(--gh-x,0)) scale(.6)}100%{opacity:1;transform:translateX(var(--gh-x,0)) scale(1)}}
@keyframes gh-fall{0%{transform:translate3d(0,0,0) rotate(0)}100%{transform:translate3d(var(--dx),105vh,0) rotate(var(--rot))}}
`;
const css = document.createElement('style');
css.id = 'game-home-style';
css.textContent = `@layer iroha-game-home {${rules}}\n${keyframes}`;
// 다른 layer보다 앞에 있어야 하므로 head 맨 앞 근처에 둔다. roadmap.js가 자기 style을 맨 앞으로 옮겨도 그 바로 뒤라 괜찮다.
const placeCss = () => {
 const first = document.head.firstElementChild;
 if (first === css || (first?.id === 'roadmap-top-style' && first.nextElementSibling === css)) return;
 if (first?.id === 'roadmap-top-style') first.after(css); else document.head.prepend(css);
};
placeCss();

// ---------- 마스코트 (주먹밥) ----------
const MASCOT = `<svg class="gh-mascot" viewBox="0 0 96 96" aria-hidden="true"><g class="gh-body">
<path d="M48 8c8 0 14 6 20 16l18 34c6 12-2 28-18 28H28C12 86 4 70 10 58l18-34C34 14 40 8 48 8z" fill="#fff" stroke="${C.ink}" stroke-width="3"/>
<rect x="28" y="62" width="40" height="22" rx="3" fill="${C.ink}"/>
<circle class="gh-eye" cx="38" cy="44" r="4" fill="${C.ink}"/><circle class="gh-eye" cx="58" cy="44" r="4" fill="${C.ink}"/>
<path d="M42 52q6 5 12 0" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
<circle cx="31" cy="52" r="4" fill="#FFB3C1"/><circle cx="65" cy="52" r="4" fill="#FFB3C1"/></g></svg>`;
const FIRE = `<svg viewBox="0 0 24 24" fill="#FF8A4C" stroke="#E0592A" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>`;
const STAR = `<svg viewBox="0 0 24 24" fill="${C.gold}" stroke="${C.goldD}" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>`;
const ring = n => { const a = Math.max(0, Math.min(6, n)) / 6, r = 9, L = 2 * Math.PI * r;
 return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="${r}" stroke="#DDF5EF" stroke-width="3"/><circle cx="12" cy="12" r="${r}" stroke="${C.teal}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(a * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 12 12)"/></svg>`; };

// ---------- 숫자 (읽기만 한다) ----------
function streak() {
 // 6칸을 모두 끝내 도장을 받은 날이 며칠 이어졌는지. 오늘 아직이면 어제까지 센다.
 let done = [];
 try { const v = JSON.parse(window.IROHA_STORAGE?.getItem('jp_stamp_quota_v1') || 'null'); if (v && Array.isArray(v.done)) done = v.done; } catch {}
 const set = new Set(done), t = today();
 let d = set.has(t) ? t : addDays(t, -1), n = 0;
 while (set.has(d) && n < 4000) { n++; d = addDays(d, -1); }
 return n;
}
function solvedToday() {
 try { const n = window.IROHA_ROADMAP?.read?.().n || {}; return Object.values(n).reduce((a, v) => a + (Number(v) || 0), 0); } catch { return 0; }
}
const doneCount = () => document.querySelectorAll('#rmList > .rm-row.rm-done:not(.rm-more)').length;

// ---------- 그리기 ----------
let hero = null, lastSig = '', introDone = false, cheered = '';
function ensureHero(root) {
 if (!hero) {
  hero = document.createElement('div'); hero.id = 'ghHero';
  hero.innerHTML = `<div id="ghStats" role="group" aria-label="오늘 기록">
   <span class="gh-chip gh-fire" id="ghStreak"></span><span class="gh-chip gh-star" id="ghSolved"></span><span class="gh-chip gh-ring" id="ghDone"></span></div>
   <div id="ghTalk">${MASCOT}<p id="ghBubble" aria-live="polite"></p></div>`;
 }
 if (root.previousElementSibling !== hero) root.before(hero);
}
function paint() {
 const root = $('rmRoot');
 if (!root || !document.querySelector('#screen-zen.active')) return;
 placeCss();
 ensureHero(root);
 const s = streak(), solved = solvedToday(), done = doneCount();
 const next = $('rmNext'), stamp = $('rmStamp'), finished = stamp?.classList.contains('ok');
 const talk = finished ? '오늘 6칸을 모두 끝냈어요! 도장 받았어요. 푹 쉬어요.'
  : next && !next.hidden && next.textContent ? `다음은 <b>${esc(next.textContent.replace(/\s*시작$/, ''))}</b>! 같이 가요.`
  : '오늘의 로드맵을 불러오는 중이에요.';
 const sig = [s, solved, done, talk].join('|');
 if (sig !== lastSig) {
  lastSig = sig;
  const st = $('ghStreak');
  st.innerHTML = `${FIRE}${s}<small>일 연속</small>`; st.classList.toggle('gh-zero', s === 0);
  st.title = '6칸을 모두 끝낸 날이 이어진 수';
  $('ghSolved').innerHTML = `${STAR}${solved}<small>오늘 푼 수</small>`;
  $('ghDone').innerHTML = `${ring(done)}${done}/6`;
  $('ghBubble').innerHTML = talk;
 }
 const list = $('rmList');
 if (list && !introDone && list.children.length) {
  introDone = true;
  if (!reduced()) { list.classList.add('gh-intro'); setTimeout(() => list.classList.remove('gh-intro'), 1400); }
 }
 if (finished) celebrate();
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// 6칸을 다 끝낸 날, 그 기기에서 처음 홈을 볼 때 한 번 축하한다. (기기에만 남기는 표시라 학습 기록과 상관없음)
function celebrate() {
 const t = today(), KEY = 'game_home_cheer_day_v1';
 if (cheered === t) return;
 cheered = t;
 let seen = '';
 try { seen = localStorage.getItem(KEY) || ''; } catch {}
 if (seen === t) return;
 try { localStorage.setItem(KEY, t); } catch {}
 hero?.classList.add('gh-cheer'); setTimeout(() => hero?.classList.remove('gh-cheer'), 2000);
 if (reduced()) return;
 const box = document.createElement('div'); box.id = 'ghConfetti'; box.setAttribute('aria-hidden', 'true');
 const colors = [C.gold, C.pur, C.teal, C.org, '#FF7AA2', '#7FD3FF'];
 let html = '';
 for (let i = 0; i < 48; i++) {
  html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${colors[i % colors.length]};--dx:${(Math.random() * 160 - 80).toFixed(0)}px;--rot:${(Math.random() * 900 - 450).toFixed(0)}deg;animation-delay:${(Math.random() * .5).toFixed(2)}s"></i>`;
 }
 box.innerHTML = html; document.body.append(box);
 setTimeout(() => box.remove(), 3200);
}

let queued = false;
const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; try { paint(); } catch (e) { console.warn('게임 홈을 그리지 못했어요', e); } }); };

function start() {
 // 로드맵이 #rmRoot를 다시 그리면 따라서 다시 칠한다. 우리 요소 안의 변화는 무시해 서로 부르는 일이 없게 한다.
 new MutationObserver(list => {
  for (const m of list) {
   const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
   if (t && !t.closest('#ghHero,#ghConfetti')) { schedule(); return; }
  }
 }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden']});
 document.addEventListener('iroha-home-updated', schedule);
 document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
 setInterval(schedule, 5000);
 schedule();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true}); else start();

window.IROHA_GAME_HOME = Object.freeze({paint, streak});
})();
