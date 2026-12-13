
(()=>{'use strict';
const app=window.app,exam=app?.exam,scope=window.IROHA_LEARNING_SCOPE,store=window.IROHA_STORAGE;
if(!app||!exam||!scope||!window.IROHA_COMMANDS)throw Error('교재 학습 판정 연결 실패');
const eligible=item=>scope.allowed(item);
const studied=item=>app.hasWordStudyRecord(item);
const current=()=>exam.reviewInventory().find(u=>u.key===store.getItem('jp_exam_active_unit_v1'));
const pending=item=>eligible(item)&&!item._examVocab?.referenceOnly&&!studied(item);
const learned=item=>eligible(item)&&studied(item);
// 새 단어·외운 단어 목록은 여기 한 곳에서만 계산해요. 아래 두 함수는 앞 단계를 부르지 않아요.
// 2026-12-11 정리: 런타임·화면 틀·오늘 사진 파일에 있던 예전 단어 목록 겹 여섯 개는 쓰이지 않아 지웠어요.
IROHA_COMMANDS.extend(exam,'newWordItems','qa-v128:shared-pending',()=>function(){
return this.wordItems().filter(pending)},{name:"",length:0});
IROHA_COMMANDS.extend(exam,'learnedWordItems','qa-v128:shared-learned',()=>function(){
return this.wordItems().filter(learned)},{name:"",length:0});
IROHA_COMMANDS.extend(app,'startExamNewWords','qa-v128:empty-reason',previous=>function(...args){
if(!this.exam.newWordItems().length){
const excluded=this.exam.wordItems().filter(item=>!eligible(item)&&!item._examVocab?.referenceOnly&&!studied(item)).length;
this.showToast(excluded?`현재 출제 설정에서 제외된 신규 단어 ${excluded}개가 있어요. 설정을 켜면 학습할 수 있어요.`:'이 단원의 신규 단어 학습을 모두 마쳤어요.',2200);
return false;
}
return(previous.apply(this,args));
},{name:"",length:0});
IROHA_COMMANDS.extend(exam,'renderHub','qa-v128:explain-restarted-unit',previous=>function(...args){
const result=(previous.apply(this,args)),u=current(),hero=document.querySelector('#examView .exam-hero');
if(!u||!hero||u.section!=='listening')return result;
const total=u.questions.length,index=Math.max(0,Math.min(total,Number(u.data.progress?.index)||0));
const srsDone=u.questions.filter(q=>!!u.data.qSrs?.[String(q.id)]).length;
if(srsDone>index&&srsDone===total){
const el=document.createElement('p');el.className='exam-progress-note';
el.textContent=`복습 기록은 ${srsDone}/${total}문제 완료되어 있어요. 현재 표시된 진도(${index}/${total})는 이 단원을 다시 학습하는 진행도를 나타냅니다.`;
el.classList.add('iroha-progress-note');
hero.append(el);
}
return result;
},{name:"",length:0});
function underlineIssues(q){
if(!/밑줄|下線|underlined/iu.test(q.prompt||''))return[];
const problems=[],segments=q.segments||[],targets=segments.filter(p=>p&&typeof p==='object'&&String(p.text||p.t||'').trim());
if(!targets.length)return['밑줄 대상 누락'];
const surface=segments.map(p=>typeof p==='string'?p:p.text||p.t||'').join('');
if(surface!==q.full&&surface!==q.studyFull)problems.push('밑줄 문장 불일치');
if(window.IROHA_COMPLETE_SENTENCE_RUBY){
try{const template=document.createElement('template');template.innerHTML=IROHA_COMPLETE_SENTENCE_RUBY.render(q);if(![...template.content.querySelectorAll('u')].some(n=>n.textContent.trim()))problems.push('밑줄 렌더링 누락');}
catch{problems.push('밑줄 렌더링 오류');}
}
return problems;
}
function blankIssues(q){
if(!q?.qBlank||!q.q)return[];
const template=document.createElement('template');template.innerHTML=q.qBlank;
template.content.querySelectorAll('rt,rp').forEach(node=>node.remove());
const compact=value=>String(value||'').replace(/\s+/g,'');
const problems=[];
if(compact(template.content.textContent)!==compact(q.q))problems.push('빈칸 표시 문장 불일치');
if(['grammar','particle','cloze','confuse'].includes(q.type)&&template.content.querySelectorAll('.grammar-blank').length!==1)problems.push('빈칸 표시 개수 오류');
return problems;
}
function audit(){
const units=exam.reviewInventory(),words=exam.allWordItems(),groups=new Map(),issues=[],notices=[];
const han=/[\u3400-\u9fff々]/,kana=/[\u3040-\u30ff]/;
for(const word of words){const group=groups.get(word._examUnit)||[];group.push(word);groups.set(word._examUnit,group)}
let questions=0,choices=0,wordCount=0;
for(const q of app.state?.queue||[])for(const issue of blankIssues(q))issues.push((q.questionId||q.q)+': '+issue);
for(const u of units){
const set=groups.get(u.key)||[];wordCount+=set.length;
const available=set.filter(eligible),open=available.filter(pending),done=available.filter(studied);
const linked=available.filter(w=>w._examVocab?.referenceOnly&&!studied(w)).length;
if(open.length+done.length+linked!==available.length)issues.push(u.key+': 신규/완료 분할 오류');
const currentKey=store.getItem('jp_exam_active_unit_v1');
if(u.key===currentKey){
const listed=exam.newWordItems(),completed=exam.learnedWordItems();
const key=w=>exam.wordKey(w),same=(a,b)=>a.length===b.length&&a.every((w,i)=>key(w)===key(b[i]));
if(!same(listed,open)||!same(completed,done))issues.push(u.key+': 신규 학습 버튼과 대상 불일치');
}
if(u.section==='listening'){
const completed=u.questions.filter(q=>u.data.qSrs?.[String(q.id)]).length,progress=Math.max(0,Number(u.data.progress?.index)||0);
if(completed===u.questions.length&&progress<u.questions.length)notices.push({unit:u.key,kind:'restarted-lesson',lessonProgress:progress,reviewRecorded:completed,total:u.questions.length});
}
for(const q of u.questions){
questions++;
for(const issue of underlineIssues(q))issues.push(u.key+': '+issue+' '+q.id);
if(han.test(q.full||'')&&(!kana.test(q.reading||'')||han.test(q.reading||'')))issues.push(u.key+': 질문 읽기 누락 '+q.id);
for(const choice of q.choices||[]){
choices++;
if(choice.invalidSpelling===true){if(!isReadingQuestion(q)||q.choices[q.correct]===choice||choice.reading||choice.ko!=='잘못된 한자 표기')issues.push(u.key+': 잘못된 표기 예외 오류 '+q.id);continue;}
const surface=choice.full||choice.text||(choice.displayParts||[]).map(p=>p.text||'').join('');
const hasReading=kana.test(choice.reading||'')||(choice.displayParts||[]).some(p=>kana.test(p.reading||''));
if(han.test(surface)&&!hasReading)issues.push(u.key+': 보기 읽기 누락 '+q.id);
}
if(q.choices?.length&&(!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.choices.length))issues.push(u.key+': 정답 위치 오류 '+q.id);
}
}
const integrity=window.IROHA_INTEGRITY_QA?.inspect();
if(integrity&&!integrity.ok)issues.push(...integrity.issues.map(x=>'기존 문제은행: '+x));
return Object.freeze({ok:issues.length===0,units:units.length,examQuestions:questions,examChoices:choices,examWords:wordCount,contentQuestions:integrity?.checked||0,issues,notices});
}
window.IROHA_ALL_UNIT_QA=Object.freeze({version:130,audit,eligible,studied,underlineIssues,blankIssues});
})();