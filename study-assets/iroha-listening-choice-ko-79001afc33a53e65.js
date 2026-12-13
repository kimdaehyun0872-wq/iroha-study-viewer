
/* Fallback Korean translations for answer options absent from the source question catalog.
   Display only. No progress, grading, SRS or storage calls. */
window.IROHA_LISTENING_CHOICE_KO = (() => {
'use strict';
const values = Object.freeze({
 '置いて':'놓고', '置かれて':'놓여',
 '使う':'사용하다', '入れる':'넣다', '払う':'지불하다',
 '有料':'유료', '半額':'반값', '特価':'특가',
 '四角い':'네모나다', '長い':'길다', '細い':'가늘다',
 '雪':'눈', '飲んで':'마시고',
 '勉強中':'공부 중', 'どこで/いぬ/ねこ':'어디에서 / 개 / 고양이',
 'いつ/とり/うま':'언제 / 새 / 말',
 'だれと/いぬ/うし':'누구와 / 개 / 소',
 'えんぴつ':'연필', '晩ごはん':'저녁 식사',
 '30分':'30분', '2時間':'2시간', '15分':'15분',
 '一人目':'첫 번째 사람', '三人目':'세 번째 사람', '四人目':'네 번째 사람',
 '春休み/から/まで':'봄방학 / 부터 / 까지',
 '秋休み/から/まで':'가을방학 / 부터 / 까지',
 '冬休み/から/まで':'겨울방학 / 부터 / 까지'
});
const normalize = v => String(v || '').normalize('NFKC').replace(/[\s。、！？!?.,，·「」『』"'()（）]/gu,'');
const index = new Map(Object.entries(values).map(([jp, ko])=>[normalize(jp),ko]));
const lesson043 = Object.freeze({
 'お正月':'설', '料理':'요리', '豆':'콩', '節分':'세쓰분', '着物':'기모노',
 '雪':'눈', 'まだ':'아직', '降り':'내리다(어간)', '梅雨':'장마', '長い':'길다',
 '一か月':'한 달', '休み':'휴가', 'ずっと':'계속', 'そうです':'~라고 해요',
 '台風':'태풍', 'どう':'어떤가', '寒':'춥다(어간)', '涼しい':'선선하다',
 '暑':'덥다(어간)', '暖かい':'따뜻하다', '暑い':'덥다',
 '制服':'제복', '着替え':'갈아입을 옷', '上着':'겉옷'
});
function transcript(source) {
 if (!source?.full || source.choices && source.kind!=='response') return '';
 const lines=String(source.full).trim().split('\n');
 const readings=String(source.reading||'').split('\n');
 const translations=String(source.ko||'').trim().split(/\s+\/\s+|\n+/u);
 const speaker=/^\s*([A-Z])\s*[:：]\s*/u;
 const labels=lines.map(line=>line.match(speaker)?.[1]);
 const paired=lines.length>1&&translations.length===lines.length&&labels.every((label,index)=>{
  const translationLabel=translations[index].match(speaker)?.[1];
  return label&&translations[index].replace(speaker,'').trim()&&(!translationLabel||translationLabel===label);
 });
 if(paired){
  return '<div class="iroha-transcript-turns">'+lines.map((line,index)=>
   '<div class="iroha-transcript-turn"><span class="iroha-ab-label">'+labels[index]+'</span><div>'+
   '<p class="jp" lang="ja">'+furigana(line.replace(speaker,''),(readings[index]||'').replace(speaker,''))+'</p>'+
   '<p class="ko" lang="ko">'+escapeHTML(translations[index].replace(speaker,''))+'</p></div></div>'
  ).join('')+'</div>';
 }
 const japanese=lines.map((line,index)=>'<p class="jp" lang="ja">'+furigana(line,readings[index])+'</p>').join('');
 return japanese+(source.ko?'<p class="ko" lang="ko">'+escapeHTML(source.ko)+'</p>':'');
}
function render(source,options,answerId,selectedId){

 if(!Array.isArray(options)||!options.length)return '';
 const esc=v=>escapeHTML(String(v??''));
 const rows=options.map((o,i)=>{
  const jp=String(o.answers?.map(a=>a[0]).join(' / ')||o.parts?.map(p=>p.t||'').join('')||o.full||'');
  const matches=(source?.choices||[]).flatMap((choice,index)=>{
   const text=typeof choice==='string'?choice:(choice.full||choice.text||choice.label||'');
   return normalize(text)===normalize(jp)?[{choice,index}]:[];
  });
  const nativeIndex=matches.find(row=>row.index===o.choiceIndex)?.index
   ?? (o.parts?matches.find(row=>String(row.index)===String(o.id))?.index:undefined)
   ?? (matches.length===1?matches[0].index:undefined);
  const meanings=[...new Set(matches.map(({choice:c})=>typeof c==='object'?String(c.ko||c.translation||c.meaning||'').trim():'').filter(Boolean))];
  const supplemental={'電車':'전철','バス':'버스','来ない':'오지 않는다','動かない':'움직이지 않는다','止まらない':'멈추지 않는다'};
  const partsOfChoice=jp.split(/\s*\/\s*/u);
  const lesson042={"痛い":"아프다","方":"편","お風呂":"목욕·욕조","だめ":"안 됨","入れ":"타다·넣다","日帰り":"당일치기","あらかじめ":"미리","上手":"능숙함","うまく":"능숙하게·잘","ひどく":"심하게","医者":"의사","カメラ":"카메라","けっこう":"꽤·제법","うるさい":"시끄럽다","閉めた":"닫았다","暑すぎ":"너무 덥다(지나침 표현)","消して":"끄고","飲み":"마시다(어간)","買い":"사다(어간)","運び":"운반하다(어간)","泊まり":"숙박","来週":"다음 주","旅行":"여행","すぐ":"곧","あとで":"나중에","ときどき":"때때로"};
  const lookupExact=(value,reading)=>{if(source?.sourceTrack==='043'&&Object.hasOwn(lesson043,value))return lesson043[value];if(source?.sourceTrack==="042"&&Object.hasOwn(lesson042,value))return lesson042[value];if(Object.hasOwn(supplemental,value))return supplemental[value];const direct=index.get(normalize(value));if(direct)return direct;const found=[...new Set((typeof CoreDB!=='undefined'?CoreDB.master:[]).filter(w=>String(w.k||'').trim()===value).map(w=>String(w.m||'').trim()).filter(Boolean))];return found.length===1?found[0]:(window.IROHA_CHOICE_GLOSS?.lookup(value,reading)||'');};
  const glosses=partsOfChoice.map((value,i)=>lookupExact(value,o.answers?.[i]?.[1]||''));
  const exact=meanings.length===1?meanings[0]:meanings.length===0?index.get(normalize(jp))||'':'';
  const right=String(o.id)===String(answerId),wrong=!right&&String(o.id)===String(selectedId);
  const ko=exact||(right&&source?.choices&&!source.kind?source.ko:'')
   ||(meanings.length===0&&glosses.some(Boolean)?glosses.map(v=>v||'–').join(' / '):'');
  const letter=String.fromCharCode(65+i);
  const replay=source?.audioRef&&source.audioChoiceRanges?.[nativeIndex]
   ? '<button type="button" class="exam-btn iroha-listening-choice-audio" data-listening-choice-ref="'+esc(source.audioRef)+'" data-choice-index="'+nativeIndex+'" aria-label="'+letter+' 보기 다시 듣기">'+letter+' 다시 듣기</button>' : '';
  const markup='<div class="iroha-choice-row '+(right?'is-answer':wrong?'is-chosen-wrong':'')+'"><span class="iroha-choice-letter">'+letter+'.</span><div class="iroha-listening-choice-text"><div lang="ja">'+esc(jp)+'</div>'+(()=>{const label=[ko,right?'정답':wrong?'내 답':''].filter(Boolean).join(' · ');return label?'<div class="iroha-choice-label">'+esc(label)+'</div>':'';})()+'</div>'+replay+'</div>';
  return {markup,priority:right?2:wrong?1:0};
 });
 const focus=rows.filter(row=>row.priority).sort((a,b)=>b.priority-a.priority);
 const rest=rows.filter(row=>!row.priority);
 return '<section class="iroha-all-choice-meaning phase4-listening-choices" aria-label="청해 보기 해석">'+focus.map(row=>row.markup).join('')
  +(rest.length?'<details class="iroha-listening-other-choices"><summary>나머지 보기 해석</summary>'+rest.map(row=>row.markup).join('')+'</details>':'')+'</section>';
}
document.addEventListener('click', event => {
 const button=event.target.closest?.('button[data-listening-choice-ref]');
 if(!button || !button.closest('.screen.active'))return;
 window.IROHA_RECORDED_AUDIO.playChoice(button.dataset.listeningChoiceRef,Number(button.dataset.choiceIndex),button);
});
return Object.freeze({render,transcript});
})();
