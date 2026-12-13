(()=>{
'use strict';
const app=window.app,exam=app.exam;
const added=new Set(['listening-question028','listening-question029','listening-question030','reading-na-past229','reading-na-connect230','reading-na-condition231','reading-na-practice']);
const listen=new Set(['listening-question028','listening-question029','listening-question030']);
// 새 단어·외운 단어 목록(newWordItems·learnedWordItems)은 iroha-20261104-all-unit-consistency 파일 한 곳에서 계산해요.
function active(){return IROHA_STORAGE.getItem('jp_exam_active_unit_v1');}
function applyNotes(){
const screen=document.getElementById('screen-exam');
screen?.classList.toggle('today-listening-lines',listen.has(active()));
const view=document.getElementById('examView'),unit=exam.reviewInventory().find(row=>row.key===active());
const rule=readingRules[active()];
if(rule){const label=view.querySelector('button[onclick*="openReadingRules"] span');if(label)label.textContent=rule.summary;}
if(listen.has(active())&&view.querySelector('.exam-hub-actions')&&!view.querySelector('.textbook-audio-note')){
const note=document.createElement('p');note.className='textbook-audio-note';note.textContent='교재 문장을 브라우저 음성으로 읽습니다.';view.querySelector('.exam-hub-actions').before(note);
}
if(!view.querySelector('.exam-feedback'))return;
const state=exam.view==='review'?exam.review?.current:exam.lessonOptions;
const question=exam.question(Number(exam.view==='review'?exam.review?.rows?.[exam.review.idx]?.id:state?.qid));
if(!state?.answered||!question?.wordForms?.length||view.querySelector('.lexeme-feedback'))return;
const note=document.createElement('aside');note.className='lexeme-feedback';note.setAttribute('aria-label','기준 단어와 활용');
for(const form of question.wordForms){
const base=IROHA_LEXEMES.resolve(form.q,form.h),line=document.createElement('p');
line.textContent=form.q+' → 기준 단어 '+base.base+(base.form?' · '+base.form:'');note.append(line);
}
view.querySelector('.exam-feedback .exam-row-actions')?.before(note);
}
const readingRules={"reading-na-past229":{"title":"な형용사 · 과거형","summary":"だった · でした","body":"<h3>1. 과거형(た형)과 정중 과거</h3><p><b>静かだ → 静かだった → 静かでした</b><span class=\"rule-translation\">조용하다 → 조용했다 → 조용했습니다</span></p><p>な형용사의 과거형은 어미 だ를 だった로, 정중하게는 でした로 바꿉니다.</p><h3>2. 교재 229쪽 예문</h3><p lang=\"ja\">高校生の時、数学が苦手だった。</p><p>고등학생 때 수학을 못했습니다.</p><p lang=\"ja\">10年前、この町は賑やかでした。</p><p>10년 전 이 거리는 번화했습니다.</p><p><b>주의:</b> 便利だったでした는 이중 과거형입니다. 便利でした가 정중한 과거형입니다.</p>"},"reading-na-connect230":{"title":"な형용사 · 부사형과 중지형","summary":"동작 수식 ～に · 상태 연결 ～で","body":"<h3>1. 부사형(~に)과 중지형(~で)</h3><p><b>静かだ → 静かに / 静かで</b><span class=\"rule-translation\">조용하다 → 조용히 / 조용하고</span></p><p>な형용사의 だ를 떼고 に를 붙이면 동작을 꾸미는 부사형, で를 붙이면 문장을 연결하는 중지형입니다.</p><h3>2. 교재 230쪽 예문</h3><p lang=\"ja\">新幹線に乗ったら楽に行けます。</p><p>신칸센을 타면 편하게 갈 수 있습니다.</p><p lang=\"ja\">この教室は静かで、きれいだ。</p><p>이 교실은 조용하고 깨끗하다.</p><p><b>주의:</b> 大事にしてください(소중히 해 주세요). 大事でしてください는 틀린 표현입니다.</p>"},"reading-na-condition231":{"title":"な형용사 · 가정형과 변화형","summary":"なら（ば） · になる · 同じなら","body":"<h3>1. 가정형: ～なら（ば）</h3><p lang=\"ja\">静かだ → 静かなら（ば）</p><p>だ를 떼고 なら（ば）를 붙여 조용하다면이라는 조건을 나타냅니다.</p><h3>2. 변화형: ～になる</h3><p lang=\"ja\">丈夫だ → 丈夫になる<br>きれいだ → きれいになる</p><p>な형용사의 어간 뒤에 になる를 붙여 튼튼해지다·깨끗해지다처럼 상태 변화를 말합니다.</p><h3>3. 同じ와 親しい 구분</h3><p lang=\"ja\">同じだなら × → 同じなら ○<br>親しい → 親しくなる</p><p>同じなら에는 だ를 넣지 않습니다. 親しい는 い형용사이므로 い를 く로 바꿉니다.</p><h3>4. 같은 단어, 새로운 활용</h3><p>静かだ・静かな・静かに는 기준 단어를 공유합니다. 뜻 학습과 활용 문제의 정오답은 구분해서 기록합니다.</p>"},"reading-na-practice":{"title":"な형용사 · 실전 문제 풀이","summary":"표기 · 읽기 · 같은 뜻 · 비교 표현","body":"<h3>1. 표기와 읽기</h3><p lang=\"ja\">盛ん（さかん）・真面目（まじめ）・賑やか（にぎやか）・便利（べんり）・下手（へた）</p><h3>2. 명사 수식과 이유</h3><p lang=\"ja\">嫌いなもの・好きなので</p><p>명사를 꾸밀 때 な, 이유를 말할 때 なので를 씁니다.</p><h3>3. 표현의 의미</h3><p lang=\"ja\">一日中・あまり～ない・しか～ない・～ばかり</p><p>하루 종일 / 그다지 ~하지 않다 / ~밖에 없다 / ~만을 구분합니다.</p><h3>4. 비교</h3><p lang=\"ja\">東京ほどにぎやかではありません。<br>飛行機より電車の方がいいでしょう。</p><p>～ほど～ない는 그만큼은 ~하지 않다, AよりBの方が는 A보다 B 쪽이 더 ~하다는 비교입니다.</p>"}};
for(const ruleUnit of Object.keys(readingRules))IROHA_READING_RULES.add(ruleUnit,function(){
const rule=readingRules[ruleUnit];
app.stopAllAudio();document.getElementById('screen-exam').classList.add('exam-reading');
const progress=this.readingProgress();this.setHead('독해 · PART 5~7',rule.title);
document.getElementById('examView').innerHTML='<article class="exam-card reading-rules"><h2>'+escapeHTML(rule.title)+'</h2>'+rule.body+'<div class="exam-row-actions"><button class="exam-btn" onclick="app.exam.go(\'hub\')">교재로</button>'+(progress.drills.total?'<button class="exam-btn" onclick="app.exam.startReading(\'drills\')">활용 연습 '+progress.drills.total+'문제</button>':'')+'<button class="exam-btn primary" onclick="app.exam.startReading(\'practical\')">실전 '+progress.practical.total+'문제</button></div></article>';
window.IROHA_SHARED_UI?.refresh();
});
let frame=null;const schedule=()=>{if(frame!==null)return;frame=requestAnimationFrame(()=>{frame=null;applyNotes()})};
IROHA_APP_WATCH.add('today-textbook-notes',records=>{if(records.some(record=>record.type==='childList'&&record.target.closest?.('#examView')))schedule()});
IROHA_RESUME.add('today-20261104',schedule);
for(const method of['renderHub','renderLesson','renderReview'])IROHA_COMMANDS.extend(exam,method,'today-20261104:'+method,previous=>function(){
const result=(previous.apply(this,arguments));schedule();return result},{name:"",length:0});
window.IROHA_TODAY_20261104=Object.freeze({units:[...added],listening028:20,listening029:20,listening030:10,readingDrills:12,readingPractical:19,embeddedOriginalAudio:false});
schedule();
})();