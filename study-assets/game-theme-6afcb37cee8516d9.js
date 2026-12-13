// 시험판 게임 화면이 함께 쓰는 색과 글꼴 (2026-12-12).
// 홈(game-home), 문제 화면(game-lesson), 나머지 화면(game-rest)이 각자 같은 값을 따로 들고 있던 것을 한곳에 모았다.
(() => {
'use strict';
if (window.IROHA_GAME_THEME) return;
const C = Object.freeze({
 pur: '#6C5CE7', purD: '#4B3FC4', purS: '#F1EEFF', purM: '#E3DEFF',
 gold: '#FFC531', goldD: '#D99A00', goldS: '#FFF4D6',
 teal: '#1FB89A', tealD: '#13917A', tealS: '#E3FAF4',
 org: '#F26B3A', orgD: '#C9501F', orgS: '#FFEDE6',
 bg: '#F7F5FF', ink: '#2A2540', sub: '#6B6585', line: '#E7E3F5', off: '#E9E6F5', offD: '#CFC9E6'
});
window.IROHA_GAME_THEME = Object.freeze({C, J: `'Jua','Noto Sans KR',system-ui,sans-serif`, I: ' !important'});
})();
