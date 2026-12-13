// 독해 규칙 화면 (2026-12-11 정리)
// 예전에는 な형용사 단원(교재 내용 2026-11-02)과 오늘 사진 단원(2026-11-04)이 각자
// exam.renderReadingRules를 한 겹씩 덧씌워 "내 단원이면 내가 그리고, 아니면 다음 겹으로" 넘겼어요.
// 이제 이 파일이 단원별 표 하나를 갖고, 각 기능은 IROHA_READING_RULES.add(단원, 함수)로 자기 화면을 등록해요.
// 표에 없는 단원은 아래 renderDefault가 예전처럼 그려요. 이 파일은 그 두 기능보다 먼저 불러야 해요.
(()=>{'use strict';
const app=window.app,exam=app.exam;
const jp=(text,reading)=>`<span lang="ja" class="rule-jp">${furigana(text,reading)}</span>`;
const section=(title,body)=>`<section class="rule-section"><h3>${title}</h3>${body}</section>`;
const example=(text,reading,meaning)=>`<div class="rule-example">${jp(text,reading)}<span class="rule-translation">${escapeHTML(meaning)}</span></div>`;
function renderDefault(){
const unit=IROHA_STORAGE.getItem('jp_exam_active_unit_v1'),practice=unit==='reading-practice1';
app.stopAllAudio();document.getElementById('screen-exam').classList.add('exam-reading');
this.setHead('독해 · PART 5~7',practice?'실전 문제 풀이 1회 · 문법 보기':'가정형과 변화형 · 문법 보기');
let content;
if(practice){
content=section('먼저, い형용사는 어떤 말인가요?',
`<p>사물의 성질이나 상태를 나타내는 말입니다. 이 단원에서는 끝의 <b>い를 다른 모양으로 바꾸는 것</b>이 핵심입니다.</p>`+
example('暑い・寒い・面白い','あつい・さむい・おもしろい','덥다 · 춥다 · 재미있다'))+
section('1. ~했습니다: い → かったです',
`<p>과거의 상태를 말할 때는 <b>끝의 い를 빼고 かったです</b>를 붙입니다.</p><div class="rule-build">${jp('暑い','あつい')} → ${jp('暑','あつ')} + かったです → ${jp('暑かったです','あつかったです')}</div>`+
example('昨日は暑かったです。','きのうは あつかったです。','어제는 더웠습니다.')+
example('映画は面白かったです。','えいがは おもしろかったです。','영화는 재미있었습니다.')+
`<p class="rule-warning"><b>주의</b> ${jp('暑いでした','あついでした')} ✕ / ${jp('面白いでした','おもしろいでした')} ✕<br>い형용사 뒤에 でした를 바로 붙이지 않습니다.</p>`)+
section('2. ~하고 / ~해서: い → くて',
`<p>두 상태를 연결하거나 뒤 행동의 이유를 말할 때 씁니다. <b>い를 빼고 くて</b>를 붙이세요.</p><div class="rule-build">${jp('忙しい','いそがしい')} → ${jp('忙しくて','いそがしくて')}<span>바쁘다 → 바빠서</span></div>`+
example('忙しくて、旅行に行けません。','いそがしくて、りょこうに いけません。','바빠서 여행을 갈 수 없습니다.')+
`<p class="rule-warning"><b>주의</b> ${jp('忙しいで','いそがしいで')} ✕ → ${jp('忙しくて','いそがしくて')} ○</p>`)+
section('3. ~하지 않습니다: い → くありません',
`<p>상태를 부정할 때는 <b>い를 빼고 くありません</b>을 붙입니다. くないです로 말해도 됩니다.</p><div class="rule-build">${jp('寒い','さむい')} → ${jp('寒くありません','さむくありません')}<span>춥다 → 춥지 않습니다</span></div>`+
example('今日は寒くありません。','きょうは さむくありません。','오늘은 춥지 않습니다.')+
`<p class="rule-warning"><b>주의</b> ${jp('寒いではありません','さむいではありません')} ✕<br>이 단원의 ‘없다’라는 ない와도 구별하세요. ${jp('時間がない','じかんがない')}는 ‘시간이 없다’입니다.</p>`)+
section('4. ~해지다: い → く + なる',
`<p>어떤 상태로 <b>변한다</b>는 뜻입니다. い를 빼고 くなる를 붙입니다. 정중하게는 くなります라고 합니다.</p><div class="rule-build">${jp('懐かしい','なつかしい')} → ${jp('懐かしくなる','なつかしくなる')}<span>그립다 → 그리워지다</span></div>`+
example('この写真を見ると、昔が懐かしくなります。','この しゃしんを みると、むかしが なつかしくなります。','이 사진을 보면 옛날이 그리워집니다.'))+
section('5. ~라고 생각합니다: 형용사 + '+jp('と思います','とおもいます'),
`<p>い형용사의 기본형 뒤에 <b>${jp('と思います','とおもいます')}</b>를 바로 붙입니다. 사이에 だ를 넣지 않습니다.</p>`+
example('早く帰った方がいいと思います。','はやく かえった ほうが いいと おもいます。','일찍 돌아가는 편이 좋다고 생각합니다.')+
`<p class="rule-warning"><b>주의</b> ${jp('いいだと思います','いいだとおもいます')} ✕ → ${jp('いいと思います','いいとおもいます')} ○</p>`)+
section('6. A만큼 ~하지 않다: Aほど + 부정',
`<p><b>ほど 앞은 비교 기준</b>이고, 뒤에는 부정 표현이 옵니다. 먼저 부정형을 만든 다음 뜻을 연결하세요.</p>`+
example('去年ほど寒くありません。','きょねんほど さむくありません。','작년만큼 춥지는 않습니다.')+
`<p>비교 기준: ${jp('去年','きょねん')}(작년) / 부정: ${jp('寒くありません','さむくありません')}(춥지 않습니다)</p>`)+
section('7. 기대하다: '+jp('楽しみにする','たのしみにする'),
`<p>${jp('楽しみ','たのしみ')}는 ‘기대·즐거움’이라는 명사입니다. <b>${jp('楽しみ','たのしみ')} + にする</b>를 한 덩어리로 익히세요. 공손하게는 ${jp('楽しみにしております','たのしみにしております')}라고 합니다.</p>`+
example('またお会いできることを楽しみにしております。','また おあいできる ことを たのしみに しております。','다시 뵐 수 있기를 기대하고 있습니다.')+
`<p>${jp('またお会いできること','また おあいできる こと')} = 다시 뵐 수 있는 일<br>이 내용을 を로 받아 ‘기대하고 있다’고 말합니다.</p>`+
`<p class="rule-warning"><b>주의</b> ${jp('楽しく','たのしく')}는 ‘즐겁게’입니다. ‘기대하다’ 자리의 ${jp('楽しみ','たのしみ')}와 다릅니다.</p>`)+
section('문제에 나오는 단어도 구별하세요',
example('熱いお茶','あついおちゃ','뜨거운 차 — 물건의 온도에는 熱い를 씁니다.')+
example('暑い日','あついひ','더운 날 — 날씨에는 暑い를 씁니다.')+
example('厚い本','あついほん','두꺼운 책 — 두께에는 厚い를 씁니다. 세 형용사는 모두 あつい로 읽습니다.')+
example('細い線 ↔ 太い線','ほそい せん ↔ ふとい せん','가는 선 ↔ 굵은 선')+
example('絵がうまい ＝ 絵が上手です','えが うまい ＝ えが じょうずです','그림을 잘 그리다 — 두 표현은 여기서 같은 뜻입니다.'));
}else{
content=section('1. ~하면: い → ければ',
`<p>어떤 조건을 말합니다. <b>끝의 い를 빼고 ければ</b>를 붙이세요.</p><div class="rule-build">${jp('易しい','やさしい')} → ${jp('易し','やさし')} + ければ → ${jp('易しければ','やさしければ')}<span>쉽다 → 쉬우면</span></div>`+
example('安ければ、買います。','やすければ、かいます。','싸면 사겠습니다.')+
`<p>여기서 やさしい는 ${jp('易しい','やさしい')}(쉽다)입니다. ${jp('優しい','やさしい')}(상냥하다)와 한자가 다릅니다.</p>`)+
section('2. ~해지다: い → く + なる',
`<p>이전과 다른 상태로 <b>변한다</b>는 뜻입니다. い를 빼고 くなる를 붙입니다.</p><div class="rule-build">${jp('面白い','おもしろい')} → ${jp('面白くなる','おもしろくなる')}<span>재미있다 → 재미있어지다</span></div>`+
example('日本語の勉強が少しずつ面白くなってきました。','にほんごの べんきょうが すこしずつ おもしろく なってきました。','일본어 공부가 조금씩 재미있어졌습니다.')+
`<p>くなる가 くなってきました로 바뀌면, 지금까지 점점 그렇게 변해 왔다는 뜻입니다.</p>`+
example('部屋が汚くなりました。','へやが きたなく なりました。','방이 더러워졌습니다.')+
example('野菜の値段が安くなりました。','やさいの ねだんが やすく なりました。','채소 가격이 싸졌습니다.')+
`<p class="rule-warning"><b>주의</b> おもしろいになる ✕ → おもしろくなる ○<br>い형용사는 に가 아니라 く로 연결합니다.</p>`)+
section('3. いい / よい는 よ를 기준으로 바꿉니다',
`<p>‘좋다’라는 いい는 모양을 바꿀 때 <b>よい의 끝 い를 뺀 よ</b>를 기준으로 만듭니다.</p><div class="rule-build">いい / よい → よ + ければ = よければ<span>좋다 → 좋으면</span></div><div class="rule-build">いい / よい → よ + くなる = よくなる<span>좋다 → 좋아지다</span></div>`+
example('明日、天気がよければ、出かけましょう。','あした、てんきが よければ、でかけましょう。','내일 날씨가 좋으면 나갑시다.')+
`<p class="rule-warning"><b>주의</b> いいければ ✕ / よいければ ✕ → よければ ○</p>`)+
section('4. ~も~ば、~も: 두 가지를 나열하기',
`<p>ければ가 들어 있어도 <b>이 단원 첫 문제에서는 ‘만약’이라는 조건이 아닙니다.</b> も가 두 번 나와, 두 장점을 ‘~도 ~하고, ~도’라고 나열합니다.</p>`+
example('この店は品物もよければ、値段も安くていい。','この みせは しなものも よければ、ねだんも やすくて いい。','이 가게는 물건도 좋고 가격도 싸서 좋다.')+
`<p>${jp('品物もよければ','しなものも よければ')} = 물건도 좋고<br>${jp('値段も安くていい','ねだんも やすくて いい')} = 가격도 싸서 좋다</p><p class="rule-warning"><b>독해 포인트</b> 물건과 가격을 <b>둘 다 마음에 들어 한다</b>는 선택지를 찾습니다.</p>`);
}
const progress=this.readingProgress();
document.getElementById('examView').innerHTML=`<article class="exam-card reading-rules"><h2>${practice?'い형용사, 바뀌는 이유부터':'가정형과 변화형, 하나씩 보기'}</h2><p class="rule-intro">뜻을 확인한 뒤, 화살표를 따라 끝부분이 어떻게 바뀌는지 보세요.</p>${content}<div class="exam-row-actions"><button type="button" class="exam-btn" onclick="app.exam.go('hub')">실전 교재로</button>${progress.drills.total?`<button type="button" class="exam-btn" onclick="app.exam.startReading('drills')">활용 연습 ${progress.drills.total}문제</button>`:''}<button type="button" class="exam-btn primary" onclick="app.exam.startReading('practical')">실전 ${progress.practical.total}문제</button></div></article>`;
window.IROHA_SHARED_UI?.refresh();
}
const byUnit=new Map();
exam.renderReadingRules=function(){
const own=byUnit.get(IROHA_STORAGE.getItem('jp_exam_active_unit_v1'));
return own?own.apply(this,arguments):renderDefault.apply(this,arguments);
};
window.IROHA_READING_RULES=Object.freeze({
add(unit,render){
if(typeof unit!=='string'||!unit||typeof render!=='function')throw new TypeError('독해 규칙 등록이 올바르지 않아요: '+unit);
if(byUnit.has(unit))throw new Error('독해 규칙 단원 중복: '+unit);
byUnit.set(unit,render);
},
units:()=>[...byUnit.keys()]
});
})();