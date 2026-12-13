// Detailed explanation for the textbook's な-adjective unit.
export function renderTextbookRules(app,exam,furigana,escapeHTML){
const jp=(text,reading)=>'<span lang="ja" class="rule-jp">'+furigana(text,reading)+'</span>';
const section=(title,body)=>'<section class="rule-section"><h3>'+title+'</h3>'+body+'</section>';
const example=(text,reading,meaning)=>'<div class="rule-example">'+jp(text,reading)+'<span class="rule-translation">'+escapeHTML(meaning)+'</span></div>';
app.stopAllAudio();document.getElementById('screen-exam').classList.add('exam-reading');
exam.setHead('독해 · PART 5~7','な형용사 · 기본 활용과 부정형');
const content=section('1. 기본형과 정중형: だ → です','<p>な형용사는 상태나 성질을 나타냅니다. 사전에는 보통 어미 だ를 뺀 형태로 실립니다.</p>'+example('静かだ → 静かです','しずかだ → しずかです','조용하다 → 조용합니다'))+
section('2. 명사를 꾸밀 때: だ → な','<p>な형용사 뒤에 명사를 붙일 때는 だ 대신 な를 씁니다.</p>'+example('静かな町','しずかなまち','조용한 마을')+example('真面目な人','まじめなひと','성실한 사람')+example('親切な人','しんせつなひと','친절한 사람')+example('大変なこと','たいへんなこと','힘든 일')+'<p class="rule-warning">親切人 ✕ → 親切な人 ○<br>명사 앞에 종지형 だ를 남기지 않습니다.</p>')+
section('3. 同じ는 명사 앞에서 な 없이','<p>이 교재의 同じ는 명사를 바로 수식합니다.</p>'+example('同じ辞書','おなじじしょ','똑같은 사전')+example('この辞書とその辞書は同じだ。','この じしょと その じしょは おなじだ。','이 사전과 그 사전은 똑같다.')+'<p class="rule-warning">同じな辞書 ✕ → 同じ辞書 ○</p>')+
section('4. 부정형: だ를 빼고 ではない','<p>보통체는 ではない, 정중하게는 ではないです 또는 ではありません입니다. 회화에서는 じゃない・じゃありません도 씁니다.</p>'+example('静かではない','しずかではない','조용하지 않다')+example('静かではないです','しずかではないです','조용하지 않습니다')+example('静かではありません','しずかではありません','조용하지 않습니다')+example('好きだ → 好きではありません','すきだ → すきではありません','좋아하다 → 좋아하지 않습니다')+'<p class="rule-warning">好きだではありません ✕ → 好きではありません ○<br>활용 연습 4문항에서는 교재의 ではない형을 연습합니다.</p>')+
section('5. きれい도 な형용사','<p>きれい는 い로 끝나지만 な형용사입니다.</p>'+example('きれいな部屋','きれいなへや','깨끗한 방')+example('部屋は広いけど、あまりきれいではありません。','へやは ひろいけど、あまり きれいではありません。','방은 넓지만 그다지 깨끗하지 않습니다.')+'<p class="rule-warning">きれくありません ✕ → きれいではありません ○</p>')+
section('6. 문제의 핵심 단어와 문장','<p>あまり는 부정 표현과 함께 별로·그다지라는 뜻입니다. のは는 앞의 행동을 화제로, なので는 이유로 연결합니다.</p>'+example('上手 ↔ 下手','じょうず ↔ へた','능숙함 ↔ 서투름')+example('得意・苦手','とくい・にがて','자신 있음 · 잘 못함이나 부담스러움')+example('素直・新鮮・丈夫','すなお・しんせん・じょうぶ','솔직함 · 신선함 · 튼튼함')+example('毎日料理を作って食べるのは大変なことなので、日曜日は外食をします。','まいにち りょうりを つくって たべるのは たいへんなことなので、にちようびは がいしょくを します。','매일 요리를 만들어 먹는 것은 힘든 일이라서 일요일은 외식을 합니다.'));
const progress=exam.readingProgress();
document.getElementById('examView').innerHTML='<article class="exam-card reading-rules"><h2>な형용사, 문장 속에서 익히기</h2><p class="rule-intro">교재 227~228쪽 · 기본 활용과 부정형</p>'+content+'<div class="exam-row-actions"><button type="button" class="exam-btn" onclick="app.exam.go(\'hub\')">실전 교재로</button><button type="button" class="exam-btn" onclick="app.exam.startReading(\'drills\')">활용 연습 '+progress.drills.total+'문제</button><button type="button" class="exam-btn primary" onclick="app.exam.startReading(\'practical\')">실전 '+progress.practical.total+'문제</button></div></article>';
window.IROHA_SHARED_UI?.refresh();
}
