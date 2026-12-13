
/* Shared presentation, used by BOTH textbook practice and its wrong-answer review.
   State / storage / scoring remain owned by the calling controller. */
window.IROHA_SHARED_EXAM_VIEW=(()=>{
'use strict';
const esc=v=>escapeHTML(String(v??''));
const $=id=>document.getElementById(id);
const parts=(items,show=true,answer='',conceal=false)=>IROHA_EVENING_ERRORS.renderParts(items,show,answer,conceal);
/* Build the same shared header without borrowing hidden/stale live controls. */
function reviewHeader(section,position){
 const daily=section==='daily-listening',title=section==='reading'?'독해':'청해';
 return IROHA_STUDY_MARKUP.header({eventName:'evening',back:'home',backLabel:'홈으로',title,count:position,phase:'오답 복습',pressed:app.furiOn,escape:esc})
  .replace('class="transfer-header rb-study-head"','class="transfer-header rb-study-head iroha-shared-native-header'+(daily?'':' exam-head')+'"')
;
}
// Capture the unmodified native stage before navigation/docking changes its DOM.
const dailyStage=document.querySelector('#screen-listening .listen-stage')?.cloneNode(true);
const dailyProgress=document.querySelector('#screen-listening .rb-study-progress')?.cloneNode(true);

function sourceImage(source,row){
 let src=source?.photoSrc||'';
 if(row?.unit==='photo-practice024'){try{const media=JSON.parse($('photo024-media').textContent);src=media.photos[Number(row.id)-1]}catch{}}
 return src?'<figure class="iroha-source-photo"><img src="'+esc(src)+'" alt="'+esc(source.scene||'문제 사진')+'" decoding="async"></figure>':source?.scene?'<div class="iroha-photo3-scene"><small>장면 설명</small><b>'+esc(source.scene)+'</b></div>':'';
}
function readingMarkup(source,q,answered){
 const guard=examAnswerConceal(source);
 // Old saved attempts can contain the former wrong stem. Derive only the
 // visible prompt from the canonical source at render time; preserve old IDs,
 // selected answers, option ordering, and all stored learning records.
 if(source?.kind==='drill'&&!answered)return esc(examDrillPrompt(source)||q.prompt);
 if(source&&!source.choices)return examMaskedFurigana(source,examListeningBlank(source));
 if(source?.kind==='response'&&source.blankFull)return examMaskedFurigana(source,source.blankFull);
 if(source?.kind==='blank')return examMaskedFurigana(source,source.full);
 if(source?.segments&&window.IROHA_COMPLETE_SENTENCE_RUBY){
  return IROHA_COMPLETE_SENTENCE_RUBY.render(source,true,!answered&&guard.stem);
 }
 return q.lines.map(l=>parts(l.parts,answered||!guard.stem,q.answerText)).join('<br>');
}
function exam({section,row,source,q,answer=null,title='',position='',adapter='practice',hideOptions=false,mastery='',unsure=null}){
 const isReview=adapter==='evening',audioOnly=section==='listening'&&!!source?.choices&&!source?.kind;
 const act=isReview?'evening':'practice',result=!!answer;
 const answerKo=result&&section==='reading'?window.IROHA_READING_ANSWER_KO?.get(source,row.unit)||'':'';
 const summary=result&&section==='reading'&&source?window.IROHA_READING_CHOICE_KO?.resultSummary(source,row.unit,answer.correct,q.answerText,answerKo,q.options,q.answer,answer.selected)||'':'';
 let html='<div class="exam-section-title"><div><h2>'+esc(title||'실전 문제')+'</h2></div></div>';
 html+='<section class="exam-question-card '+(source?.choices&&!source?.kind?'iroha-photo3-question-card':'')+(section==='reading'?' reading-question':section==='listening'?' iroha-listening-question':'')+'">';
 html+='<div class="exam-q-meta"><span>'+esc(source?.kind==='drill'?'지정한 뜻의 활용형을 고르세요.':source?.kind&&source.segments?source.prompt:q.prompt)+'</span></div>'+sourceImage(source,row);
 if(section!=='listening'||!audioOnly&&(result||!hideOptions))html+='<div class="exam-jp reading-stem">'+(section==='reading'?readingLayoutMarkup(readingMarkup(source,q,result)):readingMarkup(source,q,result))+'</div>';
 html+=summary;
 if(section==='listening'){
 const label=result?'문제 다시 듣기':'문제 듣기';
 html+='<div class="iroha-unified-audio"><button type="button" class="exam-audio iroha-listening-play" data-listening-label="'+label+'" aria-label="'+label+'" data-'+act+'="audio">'+label+'</button>'+(isReview?'<span class="evening-audio-status" id="eveningAudioStatus" role="status" aria-live="polite"></span>':'')+'</div>';}

 if(hideOptions)html+='<button type="button" class="iroha-show-listen-options" data-'+act+'="options">보기 열기</button>';

 const photo=!!source?.choices&&!source?.kind;
 const readings=new Map();
 if(section==='listening'&&source&&!source.choices){
  const rows=app.exam.reviewInventory().find(u=>u.key===row.unit)?.questions||[];
  for(const item of rows)for(const pairs of [item.answers||[],...(item.distractors||[])]){
   const key=pairs.map(p=>p[0]).join(' / '),value=pairs.map(p=>p[1]).join(' / ');
   if(!key||!value)continue;if(!readings.has(key))readings.set(key,new Set());readings.get(key).add(value);
  }
 }
 const optionParts=ps=>ps.map(p=>{const values=readings.get(p.t);return !p.r&&values?.size===1?{...p,r:[...values][0]}:p;});
 let choices=IROHA_QUIZ_CORE.choiceOptions({adapter:'exam',options:q.options,
  renderParts:p=>{const html=()=>parts(optionParts(p),result||!examAnswerConceal(source).choices,q.answerText);return section==='reading'?examChoiceMarkup(source,{parts:p},()=>readingLayoutMarkup(html()),!result&&examAnswerConceal(source).choices):html();},
  answer,answerId:q.answer,photo,hide:hideOptions});
 if(isReview)choices=choices.replaceAll('data-practice="choice"','data-evening="choice"').replace(/class="exam-choice /g,'class="exam-choice ui-choice ');
 html+=choices;
 if(result){
  const translations=q.translation.filter(Boolean).map(t=>'<p class="ko">'+esc(t)+'</p>').join('');
  html+='<section class="exam-feedback '+(answer.correct?'good':'bad')+'" role="status">';
  if(isReview)html+=mastery;
  if(section==='listening'){
   const listening=window.IROHA_LISTENING_CHOICE_KO;
   html+=listening.transcript(source)+listening.render(source,q.options,q.answer,answer.selected);
   if(source?.explanationKo)html+='<p class="ko">'+esc(source.explanationKo)+'</p>';
  }else{
   html+='<div class="iroha-reading-detail">';
   const optionTranslations=window.IROHA_READING_CHOICE_KO?.render(source,row.unit,q.options,q.answer,answer.selected,!!summary)||'';
   if(!summary&&!optionTranslations)html+='<div class="reading-answer" lang="ja">'+parts([{t:q.answerText,r:''}],true)+'</div>';
   if(!optionTranslations){
    if(translations)html+=translations;
    if(answerKo&&!summary)html+='<p class="ko reading-answer-translation">정답 해석 · '+esc(answerKo)+'</p>';
    if(isReview&&q.explanation)html+='<section class="evening-explanation"><h3>정답 근거·해설</h3><p>'+esc(q.explanation)+'</p></section>';
   }
   html+=optionTranslations+'</div>';
  }
  if(!isReview)html+='<div class="exam-row-actions">'+(unsure===null?'':'<button type="button" class="exam-btn warn" data-practice="unsure" '+(unsure?'disabled':'')+'>'+(unsure?'복습에 추가됨':'헷갈렸음')+'</button>')+'<button type="button" class="exam-btn primary reading-next" data-practice="next">다음 문제</button></div>';
  html+='</section>';
 }
 return html+'</section>';
}
// The daily listening review reuses the DOM structure of the *actual*
// screen-listening instead of keeping a hand-maintained second layout.
function dailyListening({q,answer=null,position='',mastery=''}){
 const original=dailyStage;
 if(!original)throw Error('기존 청해 화면 구성 요소를 찾지 못했어요.');
 const template=original.cloneNode(true);
 template.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 template.querySelectorAll('[onclick]').forEach(el=>el.removeAttribute('onclick'));
 const type=template.querySelector('.q-type');if(type)type.textContent='청해 · 오답 복습';
 const play=template.querySelector('.listen-play');if(play){play.dataset.evening='audio';window.IROHA_LISTEN_FIRST.labelPlayback(play,!!answer);}
 const speed=template.querySelector('.listen-speed');
 if(speed){
  speed.replaceChildren(window.IROHA_SHARED_UI.createSpeedControl());
  const select=speed.querySelector('select');
  select.dataset.eveningRateSelect='1';
  select.querySelector('option[value="'+window.IROHA_LISTEN_SPEED.read()+'"]')?.setAttribute('selected','');
 }
 const status=document.createElement('span');status.id='eveningAudioStatus';status.className='evening-audio-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');if(play)play.insertAdjacentElement('afterend',status);
 const opts=template.querySelector('.listen-options');if(opts){opts.innerHTML=q.options.map((o,i)=>{
 const isAnswer=String(o.id)===String(q.answer),isWrong=answer?.selected?.includes(String(o.id))&&!isAnswer;
 return '<button type="button" class="listen-opt '+(answer?(isAnswer?'correct':isWrong?'wrong':''):'')+'" data-evening="choice" data-value="'+esc(o.id)+'" '+(answer?'disabled':'')+'>'+parts(o.parts)+'</button>';
 }).join('');}
 const script=template.querySelector('.listen-script');if(script){
  if(answer){script.style.display='block';const ja=script.querySelector('.listen-script-ja');if(ja)ja.innerHTML=q.lines.map(l=>parts(l.parts,true)).join('<br>');const h=script.querySelector('.listen-script-h');if(h)h.textContent='';const ko=script.querySelector('.listen-script-ko');if(ko)ko.textContent=q.translation.join(' ');
   if(mastery)script.insertAdjacentHTML('beforeend',mastery);
  }else{script.style.display='none';script.innerHTML='';}
 }
 let next=template.querySelector('.btn-main-action');
 if(!answer){next?.remove();}else{
  if(!next){next=document.createElement('button');next.className='btn-main-action';template.append(next);}
  next.type='button';next.hidden=false;next.disabled=false;next.style.display='flex';next.textContent='다음 문제';next.dataset.evening='next';next.removeAttribute('aria-hidden');
 }
 const progress=dailyProgress?.cloneNode(true);if(progress){progress.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));const line=progress.querySelector('.progress-fill');if(line){const pair=position.split('/').map(Number);line.style.width=(pair[1]?100*(pair[0]-1)/pair[1]:0)+'%';}}return (progress?progress.outerHTML:'')+'<main class="study-box rb-study-card">'+template.outerHTML+'</main>';
}
return Object.freeze({exam,dailyListening,reviewHeader});
})();

