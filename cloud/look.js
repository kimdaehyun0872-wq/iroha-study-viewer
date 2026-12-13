/* 공부 화면 밖에서 이 폴더가 그리는 것(DB 표시, 백업·불러오기 칸)의 색과 글꼴.
   study-assets/game-*.js 의 게임 디자인, study-assets/boot-screen.css 와 같은 값이다. */
export const C = {
 purple: '#6C5CE7', purpleDark: '#4B3FC4', purpleSoft: '#F1EEFF',
 teal: '#1FB89A', orange: '#F26B3A', orangeDark: '#C9501F', orangeSoft: '#FFEDE6', warn: '#9A3A12',
 ink: '#2A2540', sub: '#6B6585', line: '#E7E3F5', off: '#9C96B5',
};
export const FONT = `'Jua','Noto Sans KR',system-ui,sans-serif`;

// 꾹 눌리는 게임 버튼. sel 에 맞는 요소를 같은 모양으로 그린다.
export function buttonCSS(sel, ghost) {
 return `${sel}{position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:50px;margin-top:12px;border:0;border-bottom:6px solid ${C.purpleDark};border-radius:18px;background:${C.purple};color:#fff;font:400 1.05rem/1.3 ${FONT};cursor:pointer;transition:transform .08s,border-bottom-width .08s}
${sel}:active{transform:translateY(3px);border-bottom-width:3px}
${sel}:disabled,${sel}:has(input:disabled){opacity:.55;cursor:default}
${ghost}{border:2px solid ${C.line};border-bottom-width:5px;background:#fff;color:${C.purple}}`;
}
