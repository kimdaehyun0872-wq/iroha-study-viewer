// 시험판 전용: 오답 복습, 교재, 자료, 설정 화면과 위쪽 막대, 메뉴를 게임 느낌으로 꾸민다 (2026-12-12).
// 동작과 기록은 건드리지 않고 겉모습만 바꾼다. 홈(game-home), 문제 화면(game-lesson)과 같은 색과 모양을 쓴다.
(() => {
'use strict';
const {C, J, I} = window.IROHA_GAME_THEME;
if (window.IROHA_GAME_REST) return;

const card = `background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:20px${I};box-shadow:none${I}`;
const press = `transition:transform .08s, border-bottom-width .08s${I}`;
const pressed = `transform:translateY(3px)${I};border-bottom-width:2px${I}`;
const primary = `background:${C.pur}${I};color:#fff${I};border:0${I};border-bottom:6px solid ${C.purD}${I};border-radius:18px${I};font-family:${J}${I};font-weight:400${I};font-size:.94rem${I};box-shadow:none${I};${press}`;
const secondary = `background:#fff${I};color:${C.pur}${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:16px${I};font-weight:800${I};box-shadow:none${I};${press}`;
const title = `font-family:${J}${I};font-weight:400${I};color:${C.ink}${I};letter-spacing:0${I}`;
const chip = `background:#fff${I};color:${C.ink}${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:999px${I};font-weight:700${I};box-shadow:none${I};${press}`;
const chipOn = `background:${C.pur}${I};color:#fff${I};border-color:${C.pur}${I};border-bottom-color:${C.purD}${I}`;
const iconBtn = `background:#fff${I};color:${C.pur}${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:14px${I};box-shadow:none${I};${press}`;
const textBtn = `background:none${I};border:0${I};box-shadow:none${I};color:${C.pur}${I};font-weight:800${I};text-decoration:none${I}`;
const field = `background:#fff${I};color:${C.ink}${I};border:2px solid ${C.line}${I};border-radius:14px${I};box-shadow:none${I}`;
const chev = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236C5CE7' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;
// 여러 화면에 같이 쓰이는 부품 묶음
const BACK = '.btn-back,.exam-back,.transfer-back,.ct-back,.v5-back-control,.lib-ch-drawer-close,.mock-history-close,.ui-close,.home-choices-close';
const PRI = '.ct-primary,.rm-primary,.transfer-primary,.ui-action-primary,.iroha-car-main,.iroha-car-queue-run,.iroha-next-study-action';
const SEC = '.ct-secondary,.ct-flag,.transfer-secondary,.ui-action-secondary,.exam-btn:not(.primary),.rm-sheet-actions button:not(.rm-primary),.iroha-car-back,.iroha-car-controls>button,.iroha-car-translation,.iroha-show-listen-options,.backup-btn,.mastered-item button';
const AUDIO = '.btn-speaker-study,.word-review-audio,.exam-replay,.exam-audio,.iroha-photo3-all-audio,.chat-play';
const CHIP = '.iroha-settings-tab,.evening-scope-chip,.transfer-token,.ct-mini,.rm-seg button,.zh-ps-toggle,.iroha-car-seg button';
const CHIP_ON = '.iroha-settings-tab[aria-selected="true"],.rm-seg button.on,.iroha-car-seg button[aria-pressed="true"],.iroha-car-seg button.active,.zh-ps-toggle[aria-pressed="true"]';
const TEXT = '.rm-link,.rm-pop-close,.transfer-text';
const OPT = '#connTrainer .ct-opt,#rmFocus .rm-f-opt,.iroha-car-choice-button';
const PANEL = 'dialog.stable-popup,.modal-content,.textbook-picker,.rm-pop-box,.rm-sheet-box';
const CARD = '.ct-card,.textbook-part,.ui-section,.iroha-listening-other-choices';
const CARD_BTN = '.mock-history-item,.exam-book-trigger';
const TITLE = '.modal-title,dialog.stable-popup>.popup-header h2,.feature-dialog-head h2,.textbook-picker-head h2,.lib-ch-drawer-head h2,.lib-ch-drawer-head b,#connTrainer .ct-top b,#rmFocus .rm-f-head b,#rmFocus .rm-f-head h2,.ct-h,.rb-study-head h1,.rb-study-head h2,.exam-head h1,.exam-head h2';
const act = list => list.split(',').map(x => x + ':not(:disabled):active').join(',');
const SCR = ['#screen-evening', '#screen-practice', '#screen-library', '#screen-settings'];
const on = SCR.map(s => `body:has(${s}.active)`).join(',');

const rules = `
/* 글자 크기: 시험판은 한 단계 작게 (2026-12-12, 너무 크다는 의견) */
:root{--fs-body:15px${I};--fs-sentence:17px${I};--fs-title:20px${I};--fs-word:25px${I};--study-word:1.55rem${I};--study-sentence:1.05rem${I};--study-meaning:.95rem${I}}
/* 화면 바탕 */
${on}{background:${C.bg}${I}}
${SCR.map(s => `${s}.active`).join(',')}{background:${C.bg}${I}}

/* 위쪽 막대 (모든 화면) */
.top-app-bar{background:#fff${I};border-bottom:2px solid #ECE8F8${I};box-shadow:none${I}}
.top-app-bar #topNavTitle{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I};font-size:1.1rem${I}}
.top-app-bar #topNavKicker{color:${C.sub}${I};font-weight:700${I}}
.top-app-bar .top-menu-btn{border-radius:14px${I};background:${C.purS}${I};color:${C.pur}${I};border:0${I}}
.top-app-bar .top-menu-btn svg{stroke:${C.pur}${I}}
.top-app-bar .furi-toggle{border-radius:999px${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};background:#fff${I};color:${C.pur}${I};font-weight:800${I};${press}}
.top-app-bar .furi-toggle:active{${pressed}}

/* 메뉴 */
#irohaMenuDrawer{background:${C.bg}${I};border-radius:0 26px 26px 0${I};box-shadow:8px 0 30px rgba(42,37,64,.18)${I}}
#irohaMenuDrawer .iroha-menu-brand b{font-family:${J}${I};font-weight:400${I};color:${C.pur}${I};font-size:1.27rem${I}}
#irohaMenuDrawer .iroha-menu-item{${card};margin:0 0 10px${I};padding:12px 14px${I};font-weight:800${I};color:${C.ink}${I};${press}}
#irohaMenuDrawer .iroha-menu-item:active{${pressed}}
#irohaMenuDrawer .iroha-menu-item svg{stroke:${C.pur}${I}}
#irohaMenuDrawer .iroha-menu-item.active{background:${C.pur}${I};border-color:${C.pur}${I};border-bottom-color:${C.purD}${I};color:#fff${I}}
#irohaMenuDrawer .iroha-menu-item.active svg{stroke:#fff${I}}
#irohaMenuDrawer .iroha-menu-close{${secondary};padding:8px 14px${I}}

/* 펼치는 칸 (여러 화면 공통) */
${SCR.slice(0,3).map(s => `${s} .study-disclosure`).join(',')}{${card};overflow:hidden${I}}
${SCR.slice(0,3).map(s => `${s} .study-disclosure>summary`).join(',')}{${title};font-size:.94rem${I}}

/* 오답 복습 */
#screen-evening .transfer-body,#screen-evening .evening-scope-body{background:transparent${I}}
#screen-evening .evening-scope-content,#screen-evening .transfer-question,#screen-evening .transfer-complete{${card}}
#screen-evening .evening-scope-start,#screen-evening .transfer-primary,#screen-evening .ui-action-primary{${primary}}
#screen-evening .evening-scope-start:active,#screen-evening .transfer-primary:active,#screen-evening .ui-action-primary:active{${pressed}}
#screen-evening .transfer-secondary,#screen-evening .ui-action:not(.ui-action-primary){${secondary}}
#screen-evening .transfer-secondary:active,#screen-evening .ui-action:not(.ui-action-primary):active{${pressed}}
#screen-evening .evening-scope-content button[data-evening="start"]:not(.evening-scope-start){border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:999px${I};background:#fff${I};font-weight:800${I};color:${C.ink}${I};${press}}
#screen-evening .evening-scope-content button[data-evening="start"]:not(.evening-scope-start):active{${pressed}}
#screen-evening .evening-scope-rules{margin:16px 0 0${I};padding:12px 2px 0${I};border:0${I};border-top:2px dashed ${C.line}${I};border-radius:0${I};background:none${I};color:${C.ink}${I}}
#screen-evening .evening-scope-rules>summary{color:${C.pur}${I};font-weight:800${I}}
#screen-evening p.evening-practice-entry{border:0${I};border-radius:14px${I};background:${C.tealS}${I};color:${C.tealD}${I};font-weight:700${I}}
#screen-evening .evening-scope-empty{${title};color:${C.sub}${I};text-align:center${I}}
#screen-evening .transfer-option,#screen-evening .ui-choice{border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:16px${I};background:#fff${I};color:${C.ink}${I};box-shadow:none${I};${press}}
#screen-evening .ui-choice:not(:disabled):active{${pressed}}
#screen-evening .ui-choice.correct,#screen-evening .transfer-option.correct{background:${C.tealS}${I};border-color:${C.teal}${I};border-bottom-color:${C.tealD}${I};color:#0E6B5A${I};opacity:1${I}}
#screen-evening .ui-choice.wrong,#screen-evening .transfer-option.wrong{background:${C.orgS}${I};border-color:${C.org}${I};border-bottom-color:${C.orgD}${I};color:#9A3A12${I};opacity:1${I}}
#screen-evening .transfer-option-index{display:inline-grid${I};place-items:center${I};min-width:28px${I};height:28px${I};border-radius:10px${I};background:${C.purS}${I};color:${C.pur}${I};font-family:${J}${I};font-weight:400${I}}
#screen-evening .transfer-feedback.is-correct{background:${C.tealS}${I};border:2px solid ${C.teal}${I};border-radius:18px${I}}
#screen-evening .transfer-feedback.is-wrong{background:${C.orgS}${I};border:2px solid ${C.org}${I};border-radius:18px${I}}
#screen-evening .evening-grade-head{${title}}
#screen-evening .transfer-progress{border-radius:999px${I}}

/* 교재 */
#screen-practice .iroha-choice-section,#screen-practice .iroha-choice-section.study-disclosure{background:none${I};border:0${I};border-radius:0${I};box-shadow:none${I};padding:0${I};margin:0 0 20px${I};overflow:visible${I}}
#screen-practice .study-disclosure>summary{${title};font-size:1.1rem${I};padding:4px 4px 10px${I};cursor:pointer${I}}
#screen-practice #studyMaterialsDetails>summary{pointer-events:none${I};cursor:default${I};list-style:none${I};min-height:0${I};margin:0${I}}
#screen-practice #studyMaterialsDetails>summary::after,#screen-practice #studyMaterialsDetails>summary::-webkit-details-marker{display:none${I};content:none${I}}
#screen-practice .iroha-choice-heading h2{${title};font-size:1.1rem${I};padding:0 4px${I}}
#screen-practice .iroha-choice-heading span{color:${C.sub}${I};font-weight:700${I}}
#screen-practice .app-textbook-button{${primary};padding:14px 16px${I}}
#screen-practice .app-textbook-button *{color:#fff${I}}
#screen-practice .app-textbook-button small{opacity:.9${I};font-family:'Noto Sans KR',system-ui,sans-serif${I};font-size:.8rem${I}}
#screen-practice .app-textbook-button .rb-task-state{background:rgba(255,255,255,.2)${I};border-radius:12px${I}}
#screen-practice .app-textbook-button:active{${pressed}}
#screen-practice .rb-tile{${card};${press}}
#screen-practice .rb-tile:active{${pressed}}
#screen-practice .rb-tile b{${title};font-size:.94rem${I}}
#screen-practice .rb-tile small{color:${C.sub}${I};font-weight:700${I}}
#screen-practice .rb-tile-icon{border-radius:14px${I}}
#screen-practice .rb-tile:nth-child(4n+1) .rb-tile-icon{background:${C.orgS}${I}} #screen-practice .rb-tile:nth-child(4n+1) svg{stroke:${C.org}${I}}
#screen-practice .rb-tile:nth-child(4n+2) .rb-tile-icon{background:${C.tealS}${I}} #screen-practice .rb-tile:nth-child(4n+2) svg{stroke:${C.teal}${I}}
#screen-practice .rb-tile:nth-child(4n+3) .rb-tile-icon{background:${C.purS}${I}} #screen-practice .rb-tile:nth-child(4n+3) svg{stroke:${C.pur}${I}}
#screen-practice .rb-tile:nth-child(4n+4) .rb-tile-icon{background:${C.goldS}${I}} #screen-practice .rb-tile:nth-child(4n+4) svg{stroke:${C.goldD}${I}}

/* 자료 */
#screen-library .lib-sticky{background:${C.bg}${I};box-shadow:none${I};border-bottom:2px solid #ECE8F8${I};padding:0 0 10px${I};backdrop-filter:none${I}}
#screen-library .lib-sticky>.header{box-sizing:border-box${I};grid-template-columns:44px minmax(0,1fr) auto${I};padding:8px 16px 4px${I};background:transparent${I};border:0${I}}
#screen-library .lib-sticky>.header .furi-toggle,#screen-library .lib-sticky>.header #btnFuri{width:auto${I};min-width:0${I};max-width:none${I};white-space:nowrap${I};padding:8px 14px${I};border-radius:999px${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};background:#fff${I};color:${C.pur}${I};font-weight:800${I};font-size:.72rem${I};${press}}
#screen-library .lib-sticky>.header .furi-toggle:active{${pressed}}
/* 검색 · 범위 · 필터: 검색은 한 줄 전체, 그 아래 두 버튼을 반씩 */
#screen-library .iroha-library-controls{box-sizing:border-box${I};display:grid${I};grid-template-columns:minmax(0,1fr) minmax(0,1fr)${I};gap:8px${I};padding:6px 16px 4px${I};border:0${I};width:100%${I}}
#screen-library .iroha-library-controls [hidden]{display:none${I}}
#screen-library .iroha-library-controls .lib-vocab-search{grid-column:1/-1${I}}
#screen-library .iroha-library-controls:not(:has(.lib-vocab-memory-filter:not([hidden]))) .lib-ch-drawer-trigger-wrap{grid-column:1/-1${I}}
#screen-library .lib-ch-drawer-trigger-wrap{margin:0${I};padding:0${I};min-width:0${I}}
#screen-library .lib-vocab-search{box-sizing:border-box${I};display:flex${I};align-items:center${I};gap:8px${I};width:100%${I};height:48px${I};min-height:48px${I};margin:0${I};padding:0 14px${I};background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:16px${I};box-shadow:none${I};outline:0${I}}
#screen-library .lib-vocab-search:focus-within{border-color:${C.pur}${I}}
#screen-library .lib-vocab-search input{flex:1 1 auto${I};width:100%${I};min-width:0${I};height:auto${I};min-height:0${I};margin:0${I};padding:0${I};border:0${I};border-radius:0${I};background:transparent${I};outline:0${I};box-shadow:none${I};color:${C.ink}${I};font:700 15px/1.3 'Noto Sans KR',system-ui,sans-serif${I}}
#screen-library .lib-vocab-search input::placeholder{color:#9C96B5${I};font-weight:600${I}}
#screen-library .lib-ch-drawer-trigger,#screen-library .lib-vocab-memory-filter{box-sizing:border-box${I};width:100%${I};height:46px${I};min-height:46px${I};margin:0${I};${secondary};color:${C.ink}${I};font:800 14px/1 'Noto Sans KR',system-ui,sans-serif${I}}
#screen-library .lib-ch-drawer-trigger{display:flex${I};align-items:center${I};justify-content:space-between${I};gap:8px${I};padding:0 12px 0 14px${I}}
#screen-library .lib-ch-drawer-trigger:active{${pressed}}
#screen-library .lib-ch-trigger-label{display:flex${I};align-items:center${I};min-width:0${I};overflow:hidden${I}}
#screen-library .lib-ch-trigger-label small{display:none${I}}
#screen-library .lib-ch-drawer-trigger b{color:${C.pur}${I};font-weight:800${I};white-space:nowrap${I};overflow:hidden${I};text-overflow:ellipsis${I}}
#screen-library .lib-ch-trigger-arrow{display:block${I};width:auto${I};height:auto${I};min-width:0${I};padding:0${I};border:0${I};background:none${I};color:${C.pur}${I};font-size:.94rem${I};line-height:1${I}}
#screen-library .lib-vocab-memory-filter{-webkit-appearance:none${I};appearance:none${I};padding:0 34px 0 14px${I};background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236C5CE7' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center/14px${I};text-overflow:ellipsis${I};cursor:pointer${I}}
#screen-library .lib-vocab-memory-filter:focus-visible{border-color:${C.pur}${I};outline:0${I}}
#screen-library .lib-vocab-result-status{color:${C.sub}${I};font-weight:700${I}}

/* 목록: 줄 하나가 카드 하나. 칸(td)에는 테두리를 두지 않는다. */
#screen-library .list-table{border-collapse:separate${I};border-spacing:0${I}}
#screen-library .list-table tr>td{background:transparent${I};border:0${I};border-radius:0${I};box-shadow:none${I}}
#screen-library .list-table tr:hover td{background:transparent${I}}
#screen-library :is(tr.lib-vocab-row,tr.lib-sentence-row,tr.dialogue-scene-row){${card};padding:14px 16px${I}}
#screen-library tr.lib-vocab-row .lib-vocab-ja>.lib-resource-speech .lib-japanese-text{font-size:1.45rem${I};line-height:1.5${I};font-weight:700${I}}
#screen-library tr.lib-vocab-row .lib-vocab-ja>.lib-resource-speech .lib-japanese-text rt{font-size:.5em${I};font-weight:500${I}}
#screen-library tr.lib-section-row{background:none${I};border:0${I};box-shadow:none${I};padding:0 4px${I};margin:10px 0 0${I}}
#screen-library tr.lib-section-row span{${title};color:${C.pur}${I};font-size:.98rem${I}}
#screen-library :is(tr.lib-word-more,tr.lib-vocab-empty,tr.lib-empty-row){background:none${I};border:0${I};box-shadow:none${I};padding:0${I}}
#screen-library tr.lib-word-more button{${secondary};width:100%${I};min-height:48px${I};font-size:.85rem${I}}
#screen-library tr.lib-word-more button:active{${pressed}}
#screen-library :is(tr.lib-vocab-empty,tr.lib-empty-row) td{color:${C.sub}${I};text-align:center${I};font-weight:700${I}}
#screen-library .lib-card-meta{display:flex${I};flex-wrap:wrap${I};align-items:center${I};gap:6px 8px${I};margin:0 0 6px${I}}
#screen-library .lib-word-chapters{color:${C.sub}${I};font-weight:600${I}}
#screen-library .lib-vocab-meaning{margin-top:10px${I}}

/* 기억 상태 표시 */
:is(#screen-library .v4-memory-badge,#screen-exam .exam-vocab-state){border:0${I};border-radius:999px${I};padding:3px 10px${I};font:400 12px/1.4 ${J}${I}}
:is(#screen-library .v4-memory-badge,#screen-exam .exam-vocab-state).mem-new{background:${C.purS}${I};color:${C.pur}${I}}
:is(#screen-library .v4-memory-badge,#screen-exam .exam-vocab-state).mem-learning{background:${C.orgS}${I};color:${C.orgD}${I}}
:is(#screen-library .v4-memory-badge,#screen-exam .exam-vocab-state).mem-settling{background:${C.tealS}${I};color:${C.tealD}${I}}
:is(#screen-library .v4-memory-badge,#screen-exam .exam-vocab-state).mem-mastered{background:${C.goldS}${I};color:#8A5A00${I}}

/* 뜻 가리개: 연보라 알약 하나 */
:is(#screen-library,#screen-exam) :is(.lib-mask,.exam-vocab-mask){box-sizing:border-box${I};width:100%${I};max-width:100%${I};min-height:44px${I};margin:0${I};padding:10px 14px${I};border:0${I};border-radius:14px${I};box-shadow:none${I};text-align:left${I};line-height:1.5${I};font-weight:700${I};transition:background .15s${I}}
:is(#screen-library,#screen-exam) :is(.lib-mask:not(.reveal),.exam-vocab-mask:not(.reveal)){background:${C.purS}${I};color:${C.pur}${I}}
:is(#screen-library,#screen-exam) :is(.lib-mask:not(.reveal),.exam-vocab-mask:not(.reveal))::after{color:${C.pur}${I};font-weight:800${I}}
:is(#screen-library,#screen-exam) :is(.lib-mask.reveal,.exam-vocab-mask.reveal){background:${C.bg}${I};color:${C.ink}${I}}
:is(#screen-library,#screen-exam) :is(.lib-mask.reveal,.exam-vocab-mask.reveal) span{color:${C.ink}${I}}
#screen-library .chat-msg .chat-avatar{display:none${I}}
:is(#iroha-voice-advanced,#studyDeviceVoiceSettings,#studyScopeDetails,.iroha-question-review,.iroha-listening-other-choices,.ct-guide)>summary{display:flex${I};align-items:center${I};justify-content:space-between${I};gap:12px${I};list-style:none${I};min-height:44px${I};padding:10px 0${I};cursor:pointer${I};color:${C.pur}${I};font-weight:800${I};font-size:.92rem${I}}
:is(#iroha-voice-advanced,#studyDeviceVoiceSettings,#studyScopeDetails,.iroha-question-review,.iroha-listening-other-choices,.ct-guide)>summary::-webkit-details-marker{display:none${I}}
:is(#iroha-voice-advanced,#studyDeviceVoiceSettings,#studyScopeDetails,.iroha-question-review,.iroha-listening-other-choices,.ct-guide)>summary::after{content:""${I};flex:none${I};width:8px${I};height:8px${I};margin:0 6px 4px 0${I};border-right:2.5px solid currentColor${I};border-bottom:2.5px solid currentColor${I};transform:rotate(45deg)${I};transition:transform .2s${I}}
:is(#iroha-voice-advanced,#studyDeviceVoiceSettings,#studyScopeDetails,.iroha-question-review,.iroha-listening-other-choices,.ct-guide)[open]>summary::after{transform:rotate(-135deg)${I};margin:4px 6px 0 0${I}}
:is(#screen-exam,#screen-evening) .iroha-listening-other-choices>summary{padding:10px 14px${I}}
:is(#screen-exam,#screen-evening) .iroha-listening-other-choices>.iroha-choice-row{margin:0 8px 8px${I}}
#screen-library .chat-msg .chat-speaker{font-size:.78rem${I};font-weight:800${I};color:${C.sub}${I};margin:0 4px 4px${I}}
#screen-library .chat-bubble .chat-meaning-mask{width:auto${I};min-height:32px${I};padding:4px 10px${I};margin-top:6px${I};border-radius:10px${I};font-size:.8rem${I};font-weight:700${I}}
#screen-library .chat-bubble .chat-meaning-mask:not(.reveal){background:none${I};padding-left:0${I}}
#screen-library .chat-bubble .chat-meaning-mask.reveal{width:100%${I};background:rgba(0,0,0,.04)${I};font-weight:600${I};font-size:.88rem${I}}

/* 쓰임·비슷한 표현: 상자 대신 점선 아래 펼침 글 */
:is(#screen-library .vocab-audit-cell){padding:0${I};background:none${I};border:0${I}}
:is(#screen-library,#screen-exam) .vocab-audit-details{margin:12px 0 0${I};padding:10px 2px 0${I};background:none${I};border:0${I};border-top:2px dashed ${C.line}${I};border-radius:0${I};box-shadow:none${I}}
:is(#screen-library,#screen-exam) .vocab-audit-details>summary{display:flex${I};align-items:center${I};gap:6px${I};min-height:32px${I};padding:0${I};background:none${I};border:0${I};color:${C.pur}${I};font-weight:800${I};font-size:.77rem${I};cursor:pointer${I};list-style:none${I}}
:is(#screen-library,#screen-exam) .vocab-audit-details>summary::-webkit-details-marker{display:none${I}}
:is(#screen-library,#screen-exam) .vocab-audit-details>summary::after{content:'';width:8px${I};height:8px${I};margin-left:2px${I};border-right:2.5px solid currentColor${I};border-bottom:2.5px solid currentColor${I};transform:rotate(45deg) translateY(-2px)${I};transition:transform .15s${I}}
:is(#screen-library,#screen-exam) .vocab-audit-details[open]>summary::after{transform:rotate(-135deg) translateY(-2px)${I}}
:is(#screen-library,#screen-exam) .vocab-audit-detail-body{margin-top:6px${I};color:${C.ink}${I}}
:is(#screen-library,#screen-exam) .vocab-audit-detail-body :is(div,p,section){background:none${I};border-color:${C.line}${I}}
:is(#screen-library,#screen-exam) .vocab-audit-related{color:${C.sub}${I}}
:is(#screen-library,#screen-exam) .vocab-audit-jp{color:${C.ink}${I}}

/* 시험 단어장 (같은 모양) */
#screen-exam .exam-vocab-row{${card};padding:14px 16px${I}}
#screen-exam .exam-vocab-search{box-sizing:border-box${I};height:48px${I};min-height:48px${I};padding:0 14px${I};background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:16px${I};box-shadow:none${I};color:${C.ink}${I};font-weight:700${I}}
#screen-exam .exam-vocab-search:focus,#screen-exam .exam-vocab-search:focus-within{border-color:${C.pur}${I};outline:0${I}}
#screen-exam .exam-vocab-search input{border:0${I};background:transparent${I};outline:0${I};box-shadow:none${I}}
#screen-exam .exam-vocab-filters button{border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:999px${I};background:#fff${I};color:${C.ink}${I};font-weight:800${I};box-shadow:none${I};${press}}
#screen-exam .exam-vocab-filters button:active{${pressed}}
#screen-exam .exam-vocab-filters :is(button.active,button[aria-pressed="true"]){background:${C.pur}${I};color:#fff${I};border-color:${C.pur}${I};border-bottom-color:${C.purD}${I}}

#screen-library #grammarCards>:not(.gr-ch-head):not(.lib-empty-state){${card}}
#screen-library #grammarCards>.gr-ch-head{background:none${I};border:0${I};box-shadow:none${I};padding:0 4px${I}}
#screen-library #grammarCards>.gr-ch-head,#screen-library #grammarCards>.gr-ch-head *{${title};color:${C.pur}${I};font-size:.98rem${I}}
#screen-library .lib-empty-state{color:${C.sub}${I};text-align:center${I};font-weight:700${I}}
#screen-exam :is(.exam-action,.exam-metric,.exam-wrong-row){${card};${press}}
#screen-exam .exam-action:active{${pressed}}
#screen-exam .exam-action i{display:inline-grid${I};place-items:center${I};width:34px${I};height:34px${I};border-radius:12px${I};background:${C.purS}${I};color:${C.pur}${I};font-style:normal${I}}
#screen-exam .exam-action b,#screen-exam .exam-section-title h2{${title}}
/* 아이콘: 글자 기호 대신 같은 굵기의 선 아이콘 */
#screen-exam .exam-action[onclick*="NewWords"]>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 5v14M5 12h14'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action:is([onclick*="openExamLesson"],[onclick*="startReading('practical'"]):not(.done)>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14M13 6l6 6-6 6'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action[onclick*="startExamReview"]>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action[onclick*="openExamVocab"]>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A2.5 2.5 0 0 0 7.5 23H19'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action[onclick*="openExamWrong"]>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7.5v5M12 16.5h.01'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action.done>i{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E");font-size:0${I}}
#screen-exam .exam-action[onclick*="NewWords"]>i::before,#screen-exam .exam-action:is([onclick*="openExamLesson"],[onclick*="startReading('practical'"]):not(.done)>i::before,#screen-exam .exam-action[onclick*="startExamReview"]>i::before,#screen-exam .exam-action[onclick*="openExamVocab"]>i::before,#screen-exam .exam-action[onclick*="openExamWrong"]>i::before,#screen-exam .exam-action.done>i::before{content:"";width:20px;height:20px;background:currentColor;-webkit-mask:var(--ico) center/contain no-repeat;mask:var(--ico) center/contain no-repeat}
#screen-exam .exam-metric b,#screen-exam .exam-metric strong{${title};color:${C.pur}${I}}
#screen-exam .exam-empty{color:${C.sub}${I};text-align:center${I};font-weight:700${I}}

#screen-library .lib-sound-icon{color:${C.teal}${I}}
#screen-library .lib-ch-drawer{background:${C.bg}${I};border-radius:26px 26px 0 0${I}}
#screen-library .lib-ch-drawer h2{${title}}
#screen-library .lib-ch-drawer-grid button{${secondary};color:${C.ink}${I}}
#screen-library .lib-ch-drawer-grid button:active{${pressed}}
#screen-library .lib-ch-drawer-grid button[aria-pressed="true"],#screen-library .lib-ch-drawer-grid button.active{background:${C.pur}${I};color:#fff${I};border-color:${C.pur}${I};border-bottom-color:${C.purD}${I}}

/* 설정 */
#screen-settings .settings-area{background:transparent${I}}
#screen-settings #settingsArea>.set-group:not(:empty){${card};padding:14px 16px${I};margin-bottom:14px${I}}
#screen-settings .set-group-title{${title};color:${C.pur}${I};font-size:1.02rem${I}}
#screen-settings .setting-select{border:2px solid ${C.line}${I};border-radius:14px${I};background:#fff${I};font-weight:700${I}}
#screen-settings .audio-switch{position:relative${I};min-width:64px${I};border-radius:999px${I};border:0${I};border-bottom:4px solid ${C.offD}${I};background:${C.off}${I};color:${C.sub}${I};font-weight:800${I};${press}}
#screen-settings .audio-switch[aria-checked="true"]{background:${C.teal}${I};border-bottom-color:${C.tealD}${I};color:#fff${I}}
#screen-settings .audio-switch:active{${pressed}}
#screen-settings .voice-preview,#screen-settings .text-btn{${secondary}}
#screen-settings .voice-preview:active,#screen-settings .text-btn:active{${pressed}}
#screen-settings .zh-ps-chips button,#screen-settings .zh-ps-chip{border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:999px${I};background:#fff${I};font-weight:700${I};${press}}
#screen-settings .zh-ps-chips button.active,#screen-settings .zh-ps-chips button[aria-pressed="true"],#screen-settings .zh-ps-chip.active{background:${C.pur}${I};color:#fff${I};border-color:${C.pur}${I};border-bottom-color:${C.purD}${I}}

/* ===== 공통 부품: 화면마다 따로 놀던 버튼·입력칸·창을 한 모양으로 ===== */
/* 뒤로 / 닫기 */
${BACK}{${iconBtn}}
${act(BACK)}{${pressed}}
/* 주 버튼 / 보조 버튼 */
${PRI}{${primary}}
${act(PRI)}{transform:translateY(4px)${I};border-bottom-width:2px${I}}
${SEC}{${secondary}}
${act(SEC)}{${pressed}}
.exam-btn.warn{color:${C.orgD}${I}}
.mastered-item button{color:${C.orgD}${I};border-radius:12px${I};border-bottom-width:4px${I}}
.ct-flag[aria-pressed="true"]{background:${C.orgS}${I};border-color:#F7B79C${I};color:${C.orgD}${I}}
:is(${PRI},${SEC},${CHIP},${BACK}):disabled{opacity:.5${I};transform:none${I}}
/* 소리 버튼 */
${AUDIO}{${iconBtn};border-radius:16px${I}}
${act(AUDIO)}{${pressed}}
/* 고르기 칩 · 탭 */
${CHIP}{${chip}}
${act(CHIP)}{${pressed}}
${CHIP_ON}{${chipOn}}
.rm-seg,.iroha-car-seg{background:transparent${I};border:0${I};box-shadow:none${I}}
.evening-scope-chip b{color:inherit${I};font-family:${J}${I};font-weight:400${I}}
/* 글자 버튼 */
${TEXT}{${textBtn}}
/* 보기 버튼 (품사접속, 약한 단어, 차에서 듣기) */
${OPT}{background:#fff${I};color:${C.ink}${I};border:2px solid ${C.line}${I};border-bottom-width:5px${I};border-radius:16px${I};box-shadow:none${I};font-weight:700${I};transition:transform .08s, border-bottom-width .08s, background .15s${I}}
${act(OPT)}{transform:translateY(3px)${I};border-bottom-width:2px${I}}
:is(${OPT}):is(.right,.correct,.is-correct){background:${C.tealS}${I};border-color:${C.teal}${I};border-bottom-color:${C.tealD}${I};color:#0E6B5A${I};opacity:1${I}}
:is(${OPT}):is(.wrong,.is-wrong){background:${C.orgS}${I};border-color:${C.org}${I};border-bottom-color:${C.orgD}${I};color:#9A3A12${I};opacity:1${I}}
#connTrainer .ct-opt.dim{opacity:.55${I}}
/* 입력칸 · 고르기 상자 */
.transfer-input,#screen-settings input:is([type="text"],[type="number"],[type="search"],[type="email"],:not([type])),#screen-settings textarea,dialog.stable-popup :is(input[type="text"],input:not([type]),textarea),.feature-dialog :is(input[type="text"],textarea){${field};min-height:48px${I};border-bottom-width:4px${I}}
.setting-select,.ui-speed select,.feature-dialog select,dialog.stable-popup select{${field};border-bottom-width:4px${I};-webkit-appearance:none${I};appearance:none${I};padding-right:40px${I};background-image:${chev}${I};background-repeat:no-repeat${I};background-position:right 14px center${I};font-weight:700${I}}
:is(.transfer-input,.setting-select,.ui-speed select,#screen-settings input,#screen-settings textarea,dialog.stable-popup :is(input,textarea,select),.feature-dialog :is(input,textarea,select)):focus{border-color:${C.pur}${I};outline:none${I};box-shadow:0 0 0 3px ${C.purS}${I}}
/* 창 · 아래에서 올라오는 판 */
.modal-overlay,.textbook-picker-overlay,.lib-ch-drawer-overlay{background:rgba(42,37,64,.42)${I}}
dialog.stable-popup::backdrop{background:rgba(42,37,64,.42)${I}}
${PANEL}{background:#fff${I};border:2px solid ${C.line}${I};border-bottom-width:6px${I};border-radius:24px${I};box-shadow:0 20px 50px rgba(42,37,64,.18)${I}}
.lib-ch-drawer{background:#fff${I};border:2px solid ${C.line}${I};border-bottom:0${I};border-radius:26px 26px 0 0${I};box-shadow:0 -10px 40px rgba(42,37,64,.16)${I}}
.lib-ch-drawer-handle{background:${C.offD}${I};border-radius:999px${I}}
.lib-ch-drawer-option{border:2px solid ${C.line}${I};border-bottom-width:4px${I};border-radius:14px${I};background:#fff${I};color:${C.ink}${I};box-shadow:none${I};${press}}
.lib-ch-drawer-option:active{${pressed}}
.lib-ch-drawer-option:is([aria-current="true"],[aria-selected="true"],.active,.lib-ch-drawer-current){background:${C.purS}${I};border-color:${C.pur}${I};color:${C.purD}${I}}
dialog.stable-popup>.popup-header,dialog.stable-popup>.popup-footer{background:#fff${I};border-color:${C.line}${I};border-width:2px${I}}
${TITLE}{${title}}
.textbook-picker{background:${C.bg}${I}}
/* 카드 */
${CARD}{${card}}
${CARD_BTN}{${card};${press}}
${act(CARD_BTN)}{${pressed}}
.textbook-part>summary{font-family:${J}${I};font-weight:400${I};color:${C.ink}${I}}
.textbook-part[open]>summary{border-bottom:2px dashed ${C.line}${I}}
.textbook-unit{border-radius:14px${I};background:transparent${I}}
.textbook-unit[aria-current="true"]{background:${C.purS}${I}}
.textbook-unit[aria-current="true"] b{color:${C.purD}${I}}
.ui-section[open]>summary{border-bottom:2px dashed ${C.line}${I}}
.ui-section>summary{font-weight:800${I};color:${C.ink}${I}}
.hint-panel{background:${C.goldS}${I};border:2px solid #F2D48A${I};border-bottom-width:4px${I};border-radius:16px${I};box-shadow:none${I};color:#5A3B00${I}}
.mastered-item{border-bottom:2px dashed ${C.line}${I}}
.mastered-item:last-child{border-bottom:0${I}}
/* 가림 글자 */
#screen-exam .exam-inline-mask{background:${C.purS}${I};color:${C.pur}${I};border:0${I};border-radius:8px${I}}
#screen-exam .exam-inline-mask.revealed{background:${C.bg}${I};color:inherit${I}}
/* 짧은 알림 */
.app-toast{background:${C.ink}${I};color:#fff${I};border:0${I};border-radius:16px${I};box-shadow:0 12px 30px rgba(42,37,64,.28)${I};font-weight:700${I}}
/* 후리가나 단추 (모든 머리줄) */
.rb-study-head .furi-toggle,.exam-head .furi-toggle,.transfer-header .furi-toggle,.transfer-furi,.ct-furi{border-radius:999px${I};border:2px solid ${C.line}${I};border-bottom-width:4px${I};background:#fff${I};color:${C.pur}${I};font-weight:800${I};box-shadow:none${I};${press}}

@media (prefers-reduced-motion: reduce){
 #irohaMenuDrawer *,${SCR.join(' *,')} *,${BACK},${PRI},${SEC},${CHIP},${OPT},${AUDIO},${CARD_BTN}{transition:none${I}}
}
`;
const css = document.createElement('style');
css.id = 'game-rest-style';
css.textContent = `@layer iroha-game-rest {${rules}}`;
// 다른 layer보다 앞에 둔다 (문제 화면 꾸밈 style 바로 뒤).
const placeCss = () => {
 const prev = document.getElementById('game-lesson-style') || document.getElementById('game-home-style');
 if (prev) { if (prev.nextElementSibling !== css) prev.after(css); return; }
 const first = document.head.firstElementChild;
 if (first === css) return;
 if (first?.id === 'roadmap-top-style') { if (first.nextElementSibling !== css) first.after(css); } else document.head.prepend(css);
};
placeCss();
setInterval(placeCss, 5000);

window.IROHA_GAME_REST = Object.freeze({version: 1});
})();
