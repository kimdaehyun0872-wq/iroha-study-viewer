
window.IROHA_WORD_ENGINE=(()=>{
'use strict';
const escape=s=>escapeHTML(String(s??''));
// 2026-12-07: 버튼을 '몰랐음/알았음' 두 개로 줄인다. 예전 '보고 알겠음'(2) 기록은 읽을 수 있게 남긴다.
const allWords=Object.freeze([ Object.freeze({quality:1,action:'self-wrong',label:'몰랐음',style:'bg-again'}), Object.freeze({quality:2,action:'self-partial',label:'몰랐음',style:'bg-again'}), Object.freeze({quality:4,action:'self-good',label:'알았음',style:'bg-good'}) ]);
const words=Object.freeze(allWords.filter(w=>w.quality!==2));
const byAction=new Map(allWords.map(w=>[w.action,w])); const byQuality=new Map(allWords.map(w=>[w.quality,w]));
function fromStudy(q){
return Object.freeze({written:String(q?.q||q?.k||q?.full||''),
reading:String(q?.h||''),meaning:String(q?.a||q?.m||'')});
}
function fromReview(q){
const parts=(q?.lines||[]).map(line=>(line.parts||[]).map(part=>{
if(typeof part==='string')return{text:part,reading:part};
return{text:String(part?.t||''),reading:String(part?.r||part?.t||'')};
}));
const written=parts.map(line=>line.map(part=>part.text).join('')).join(' ').trim();
const reading=parts.map(line=>line.map(part=>part.reading).join('')).join(' ').trim();
const markup=parts.map(line=>line.map(part=>part.text&&part.reading?
furigana(part.text,part.reading):escape(part.text)).join('')).join(' ');
return Object.freeze({written,reading,markup,
meaning:q?.answerText||q?.translation?.join(' · ')||''});
}
// Present a supplied pronunciation once. Kana-only spellings do not need a second line.
function answerReading(written,reading){
 const sound=String(reading||'').trim();
 const normalized=value=>String(value||'').normalize('NFKC')
  .replace(/[ァ-ヶ]/gu,c=>String.fromCharCode(c.charCodeAt(0)-96))
  .replace(/[\s・/／]/gu,'');
 if(!/[ぁ-ゖァ-ヺ]/u.test(sound)||/[^\p{Script=Hiragana}\p{Script=Katakana}\p{P}\sー]/u.test(sound))return '';
 return normalized(written)!==normalized(sound)?sound:'';
}
function face(model,revealed,showFurigana=false){
const written=escape(model.written);
const kanji=/[\u3400-\u9fff々]/u.test(model.written);
let main=showFurigana&&model.markup&&model.markup.includes('<ruby')
?model.markup:showFurigana&&kanji&&model.reading&&model.reading!==model.written
?furigana(model.written,model.reading):written;
const fixed={'申し訳ございません':[['申し訳','もうしわけ'],['ございません','ございません']], 'どうぞよろしくお願いします':[['どうぞ','どうぞ'],['よろしく','よろしく'],['お願いします','おねがいします']]};
let pieces=fixed[model.written];
if(!pieces&&model.written.includes('・')){const ws=model.written.split('・'),rs=model.reading.split('・');if(ws.length===rs.length&&ws.every(Boolean)&&rs.every(Boolean))pieces=ws.map((w,i)=>[w+(i<ws.length-1?'・':''),rs[i]+(i<rs.length-1?'・':'')]);}
if(pieces&&pieces.map(p=>p[1]).join('')===model.reading)main=pieces.map(([w,r])=>'<span class="word-phrase-part">'+(showFurigana?furigana(w,r):escape(w))+'</span>').join('<wbr>');
return Object.freeze({main,reading:revealed?answerReading(model.written,model.reading):'',
meaning:revealed?escape(model.meaning).replace(/\n/g,'<br>'):''});
}
function grades(adapter){
if(adapter!=='study'&&adapter!=='review')throw TypeError('지원하지 않는 학습 평가 방식');
return words.map(w=>'<button type="button" class="btn-eval '+w.style+'" '+
(adapter==='study'?'onclick="window.app.evaluate('+w.quality+')"':'data-evening="'+w.action+'"')+
' aria-label="'+w.label+'"><b>'+w.label+'</b></button>').join('');
}
function resolve(action){return byAction.get(action)||null;}
function resolveQuality(quality){return byQuality.get(Number(quality))||null;}
function reviewCard(...args){return IROHA_WORD_VIEW.reviewCard(...args);}
function syncStudyCard(app){return IROHA_WORD_VIEW.syncStudyCard(app);}
return Object.freeze({version:2,fromStudy,fromReview,face,answerReading,grades,resolve,resolveQuality,reviewCard,syncStudyCard});
})();
window.IROHA_WORD_VIEW=(()=>{
'use strict';
// Presentation only: keep the catalog and review records unchanged.
// Move only explicitly reviewed editorial notes (or answer-bearing parentheticals)
// after reveal. Sense/register/usage qualifiers stay part of the question.
const editorialNotes=new Set(['한자 표기는 뜻에 따라 달라질 수 있음','기본 동사','1그룹 동사','2그룹 동사','3그룹 동사','발음주의','뒤에 오는 말에 따라 なに/なん']);
function splitGloss(value,written='',reading=''){
 const original=String(value??'').trim();
 const notes=[];
 let primary=original.replace(/[（(]([^()（）]*)[）)]/gu,(whole,inside)=>{
  const v=inside.trim();
  if(editorialNotes.has(v)||(written&&v.includes(written))||(reading&&v.includes(reading))){
   notes.push(v);return '';
  }
  return whole;
 }).replace(/\s{2,}/gu,' ').trim();
 if(!primary)return {primary:original,notes:[]};
 // Semicolons between meanings may be presented as a Korean sense separator.
 primary=primary.replace(/[（(][^()（）]*[）)]|\s*;\s*/gu,m=>m.includes(';')&&!/^[（(]/u.test(m)?' · ':m);
 return {primary,notes:[...new Set(notes)]};
}
// The nine audited identical-gloss groups. These are presentation-only cues:
 // their source IDs, answer strings and SRS histories are never changed.
 // A near-equivalent answer is explained after reveal, not shown as a clue.
const recallSenses=Object.freeze([
 ['いらっしゃいませ','いらっしゃいませ','어서 오세요','어서 오세요 (가게에서 손님에게)','가게나 식당에서 손님을 맞이하는 인사입니다.'],
 ['お帰りなさい','おかえりなさい','어서 오세요','잘 다녀왔어요? (귀가한 사람에게)','귀가한 사람을 맞이하는 인사입니다. 가게 손님을 맞는 인사와 구별합니다.'],
 ['休みの日','やすみのひ','휴일','휴일 (쉬는 날이라는 일상 표현)','休日도 일반적인 휴일을 뜻합니다. 이번 카드는 쉬는 날이라는 일상 표현입니다.'],
 ['休日','きゅうじつ','휴일','휴일 (한자어 명사)','休みの日도 쉬는 날을 뜻합니다. 이번 카드는 한자어 명사입니다.'],
 ['受かる','うかる','합격하다','시험에 합격하다 (일상 동사)','合格する도 합격한다는 의미로 사용할 수 있습니다.'],
 ['合格する','ごうかくする','합격하다','합격하다 (한자어 + 하다)','受かる도 시험에 합격한다는 의미로 사용할 수 있습니다.'],
 ['急に','きゅうに','갑자기','갑자기 (나형용사의 부사형)','突然과 의미가 겹칩니다. 갑작스러운 변화에도 쓰입니다.'],
 ['突然','とつぜん','갑자기','갑자기 (부사로 쓰이는 두 글자 한자어)','急に와 의미가 겹칩니다. 예고 없이 일어나는 일을 나타낼 때도 쓰입니다.'],
 ['おなかがすく','おなかがすく','배가 고프다','배가 고프다 (배를 포함한 표현 전체)','허기를 나타내는 전체 표현입니다.'],
 ['空く','すく','배가 고프다','배가 고프다 (배와 결합하는 동사만)','이 읽기와 문맥에서는 배가 비어 고픈 상태를 나타냅니다.'],
 ['遅い','おそい','늦다','늦다, 느리다 (시간·속도의 상태)','시간이 늦거나 속도가 느리다는 상태를 나타내는 형용사입니다.'],
 ['遅れる','おくれる','늦다','늦다 (예정 시간에 늦어지다)','예정된 시간에 늦어지는 동작·변화를 나타내는 동사입니다.'],
 ['雪','ゆき','눈','눈 (하늘에서 내리는 눈)','날씨를 나타내는 명사입니다.'],
 ['目','め','눈','눈 (신체의 눈)','신체 부위를 나타내는 명사입니다.'],
 ['すみません','すみません','죄송합니다','죄송합니다 (일상적인 사과)','申し訳ございません은 더욱 격식 있고 정중한 사과입니다.'],
 ['申し訳ございません','もうしわけございません','죄송합니다','죄송합니다 (매우 정중한 사과)','すみません도 일반적인 사과에 사용할 수 있지만 정중함의 정도가 다릅니다.'],
 ['少々','しょうしょう','조금, 잠깐','조금, 잠깐 (공손한 표현)','ちょっと도 같은 기본 의미를 나타내며 일상에서 자주 사용합니다.'],
 ['ちょっと','ちょっと','조금, 잠깐','조금, 잠깐 (일상 회화)','少々도 같은 기본 의미를 나타내는 비교적 공손한 표현입니다.']
].map(([written,reading,meaning,cue,note])=>Object.freeze({written,reading,meaning,cue,note})));
const normSenseWord=s=>String(s??'').normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s+/g,'');
const normSenseGloss=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'').replace(/[·,，;]/g,',');
// 2026-12-07: 뜻이 비슷한 단어 묶음. 뜻을 보고 일본어를 떠올릴 때 구별 단서를 보여 준다.
const extraRecallSenses=Object.freeze([["だいぶ", "だいぶ", "꽤, 상당히 (상태가 꽤 변함 · ~よくなった)", "ずいぶん·結構·なかなか도 \"꽤\"예요. だいぶ는 상태가 꽤 달라졌을 때(だいぶよくなった) 자주 써요."],["ずいぶん", "ずいぶん", "꽤, 상당히 (생각보다 훨씬 · 놀라움)", "だいぶ·結構도 비슷해요. ずいぶん은 \"생각보다 훨씬\"이라는 놀람이 담겨요."],["結構", "けっこう", "꽤, 제법 (기대보다 괜찮음 · 한자 2글자)", "だいぶ·ずいぶん도 \"꽤\"예요. 結構는 \"생각보다 괜찮다\"는 느낌이고, 結構です는 \"괜찮습니다(사양)\"로도 써요."],["なかなか", "なかなか", "꽤, 제법 / 부정문에서 좀처럼 ~않다", "긍정문에서는 結構·だいぶ처럼 \"꽤\", 부정문(なかなか来ない)에서는 \"좀처럼 ~않다\"예요."],["近所", "きんじょ", "근처 (내가 사는 집 주변 동네 · 이웃)", "近く는 어떤 장소에서 \"가까운 곳\" 전반, 近所는 집 주변 동네·이웃을 말해요."],["近く", "ちかく", "근처 (어떤 장소에서 가까운 곳)", "近所는 집 주변 동네, 近く는 駅の近く처럼 어느 장소든 \"가까운 곳\"이에요."],["辺", "へん", "이 부근, 이 근방 (この～ 형태 · 대략적 범위)", "この辺은 \"이 근방\"처럼 범위를 넓게 말할 때 써요. 近く·近所와 구별하세요."],["そば", "そば", "곁, 바로 옆 (손 닿을 만큼 가까이)", "隣는 나란히 붙은 옆, そば는 아주 가까운 곁이에요."],["隣", "となり", "옆 (나란히 붙은 바로 옆 · 옆집)", "そば는 가까운 곁, 隣는 같은 종류가 나란히 붙은 옆(옆자리·옆집)이에요."],["このごろ", "このごろ", "요즘 (요 근래 계속되는 일 · 회화체)", "このところ·最近도 비슷해요. このごろ는 요 근래 이어지는 경향을 말해요."],["このところ", "このところ", "요즘, 최근 (요 며칠~몇 주 사이)", "このごろ·最近과 비슷해요. このところ는 아주 가까운 최근 기간을 말해요."],["最近", "さいきん", "최근 (한자어 · 가장 일반적)", "このごろ·このところ도 \"요즘\"이에요. 最近은 가장 일반적인 한자어예요."],["少し", "すこし", "조금 (양·정도 · 기본 표현)", "ちょっと는 회화체, 少々는 공손한 표현이에요. 少し는 기본 표현이에요."],["すぐ", "すぐ", "곧, 바로 (시간·거리가 바로)", "もうすぐ는 \"이제 곧 다가옴\", すぐに는 \"즉시\"를 강조해요."],["もうすぐ", "もうすぐ", "곧, 머지않아 (이제 곧 다가옴)", "すぐ는 \"바로\", もうすぐ는 시점이 곧 다가온다는 뜻이에요."],["すぐに", "すぐに", "곧바로, 즉시 (に가 붙은 부사)", "すぐ와 같은 뜻이며 \"즉시\"를 조금 더 강조해요."],["寝る", "ねる", "자다 (잠자리에 들다 · 눕다)", "眠る는 실제로 잠이 드는 것, 寝る는 잠자리에 드는 것까지 포함해요."],["眠る", "ねむる", "잠들다 (실제로 잠이 든 상태)", "寝る는 \"자다·눕다\", 眠る는 실제로 잠이 드는 것이에요."],["住む", "すむ", "살다 (어디에 거주하다 · ～に住む)", "暮らす는 \"생활하다\", 住む는 사는 장소를 말할 때 써요."],["暮らす", "くらす", "살다 (생활하다 · 지내다)", "住む는 거주하는 장소, 暮らす는 어떻게 생활하는지를 말해요."],["分かる", "わかる", "알다 (이해되다 · ～が分かる)", "知る는 정보를 \"알게 되다\", 分かる는 내용을 \"이해하다\"예요."],["知る", "しる", "알다 (정보를 알게 되다 · 知っている)", "分かる는 이해하다, 知る는 정보·사실을 아는 것이에요."],["食事", "しょくじ", "식사 (한자어 · 끼니 전체)", "ご飯은 \"밥\" 또는 일상적인 식사, 食事는 격식 있는 한자어예요."],["ご飯", "ごはん", "밥 (쌀밥 · 일상적인 식사)", "食事는 한자어 \"식사\", ご飯은 밥·끼니의 일상어예요."],["ごはん", "ごはん", "밥 (쌀밥 · 일상적인 식사)", "食事는 한자어 \"식사\", ごはん은 밥·끼니의 일상어예요."],["場所", "ばしょ", "장소 (한자어 · 위치)", "ところ는 일상어 \"곳\", 場所는 한자어 \"장소\"예요."],["ところ", "ところ", "곳 (일상어 · ～ところ 시점 표현에도)", "場所는 한자어 \"장소\", ところ는 일상어 \"곳\"이에요."],["所", "ところ", "곳 (일상어 · 한자 표기)", "場所는 한자어 \"장소\", 所(ところ)는 일상어 \"곳\"이에요."],["だんだん", "だんだん", "점점 (서서히 조금씩)", "どんどん은 빠르게 계속, だんだん은 서서히 변하는 것이에요."],["どんどん", "どんどん", "점점, 자꾸 (빠르게 계속 · 척척)", "だんだん은 서서히, どんどん은 기세 있게 계속되는 것이에요."],["着く", "つく", "도착하다 (사람·탈것이 목적지에 닿다)", "届く는 물건이 도착, 到着する는 격식 있는 표현이에요."],["届く", "とどく", "도착하다 (물건·우편이 닿다)", "着く는 사람·탈것, 届く는 물건이 도착하는 것이에요."],["到着する", "とうちゃくする", "도착하다 (격식 있는 한자어 + する)", "着く의 격식 있는 표현이에요. 안내 방송 등에서 자주 써요."],["なんだか", "なんだか", "왠지, 어쩐지 (느낌·기분)", "なんとなく는 \"별 이유 없이\" 행동할 때, なんだか는 느낌을 말할 때 써요."],["なんとなく", "なんとなく", "왠지 모르게 (별 이유 없이 행동)", "なんだか는 기분·느낌, なんとなく는 이유 없이 무언가를 할 때 써요."],["たいてい", "たいてい", "대개 (대부분의 경우 · 빈도)", "だいたい는 \"대략\"(양·정도), たいてい는 \"대개\"(빈도)예요."],["だいたい", "だいたい", "대략, 대체로 (양·정도)", "たいてい는 빈도, だいたい는 양·정도가 대략 그렇다는 뜻이에요."],["とても", "とても", "매우, 무척 (기본 표현)", "すごく는 회화체 \"굉장히\", とても는 기본 표현이에요."],["すごく", "すごく", "굉장히, 매우 (회화체)", "とても는 기본 표현, すごく는 회화에서 자주 써요."],["一生懸命", "いっしょうけんめい", "열심히 (힘을 다해 · 부사)", "熱心은 \"열심·열정적\"(な형용사), 一生懸命는 \"힘껏 열심히\"예요."],["熱心", "ねっしん", "열심 (열정적임 · な형용사)", "一生懸命는 힘을 다하는 모습, 熱心은 열정적인 태도예요."],["余裕", "よゆう", "여유 (시간·돈·마음의 여유)", "暇는 할 일이 없는 \"한가함\", 余裕는 넉넉한 여유예요."],["暇", "ひま", "한가함 (할 일이 없는 시간)", "余裕는 넉넉함, 暇는 할 일이 없어 한가한 것이에요."],["上手", "じょうず", "잘함, 능숙함 (남의 실력 평가)", "得意는 \"내가 자신 있는 것\", 上手는 실력이 좋다는 평가예요."],["得意", "とくい", "잘함, 자신 있음 (나의 특기)", "上手는 실력 평가, 得意는 스스로 자신 있는 분야예요."],["調べる", "しらべる", "찾다, 조사하다 (정보를 알아보다)", "探す는 물건·사람을 찾아다니는 것, 引く는 사전을 찾는 것이에요."],["探す", "さがす", "찾다 (잃어버린 물건·사람을 찾아다니다)", "調べる는 정보 조사, 探す는 무엇이 어디 있는지 찾는 것이에요."],["合う", "あう", "맞다 (어울리다 · 일치하다)", "当たる는 예상이 적중·당첨, 正しい는 \"올바르다\"예요."],["当たる", "あたる", "맞다 (적중하다 · 당첨되다)", "合う는 어울리다·일치하다, 当たる는 예상·제비가 맞는 것이에요."]].map(([written,reading,cue,note])=>Object.freeze({written,reading,meaning:cue,cue,note,any:true})));
const senseMap=new Map([...recallSenses,...extraRecallSenses].map(v=>[normSenseWord(v.written)+'|'+normSenseWord(v.reading),v]));
function recallSense(written,reading,meaning){
 const v=senseMap.get(normSenseWord(written)+'|'+normSenseWord(reading));
 if(!v)return null;
 if(v.any)return v;
 const normalized=normSenseGloss(meaning);
 return normalized===normSenseGloss(v.meaning)||normalized===normSenseGloss(v.cue)||
  v.written==='遅い'&&normalized===normSenseGloss('늦다 (い형용사)')?v:null;
}
function senseGuidance(sense){
 // For shared meanings, acknowledge legitimate synonyms without merging the distinct
 // target-card identities or automatically changing the learner's self-rating.
 return sense?'<div class="iroha-gloss-note iroha-sense-guidance" lang="ko" role="note"><p>'+escapeHTML(sense.note)+'</p></div>':'';
}
function glossSize(text){
 const n=[...String(text??'').replace(/\s/g,'')].length;
 return n>=23?'long':n>=14?'medium':'short';
}
function glossNoteHTML(notes){
 return notes.length?'<div class="iroha-gloss-note" lang="ko" role="note">'+notes.map(v=>'<p>'+escapeHTML(v)+'</p>').join('')+'</div>':'';
}
// The current stage determines which face is the answer. recallDirection is
// set by daily review and can otherwise survive into a new-word session.
function isReverseStudy(state,word){
 return state?.sessionKind==='masteredcheck'?word?._masteredDirection==='produce':state?.stage===2;
}
function syncGlossPresentation(app){
 const state=app?.state,raw=state?.queue?.[state.idx];
 const main=document.getElementById('qMainText'),meaning=document.getElementById('qSubMean'),answer=document.getElementById('answerArea');
 if(!main||!meaning||!answer)return;
 // Mark only Korean vocabulary faces. Remove all custom styling/notes on
 // transition to another question, including all non-word learning modes.
 main.removeAttribute('data-iroha-gloss');meaning.removeAttribute('data-iroha-gloss');
 const strictPending=state?.mode==='srs'&&state.sessionKind==='masteredcheck'&&raw?.type==='word'&&raw._masteredDirection==='recognize'&&!state._answerReady;
 if(strictPending)main.setAttribute('data-iroha-mastered-reading-pending','true');
 else main.removeAttribute('data-iroha-mastered-reading-pending');
 answer.querySelectorAll('.iroha-gloss-note').forEach(note=>note.remove());
 if(raw?.type!=='word'||state.mode!=='srs')return;
 const reverse=isReverseStudy(state,raw);
 const revealed=!!state._answerReady;
 const model=window.IROHA_WORD_ENGINE.fromStudy(raw);
 const split=splitGloss(model.meaning,model.written,model.reading);
 const sense=recallSense(model.written,model.reading,split.primary);
 if(reverse&&!main.querySelector('ruby')&&(/[가-힣]/u.test(main.textContent)||main.textContent.trim()===split.primary||main.textContent.trim()===model.meaning.trim())){
  // Never replace a different prompt, e.g. an unrelated contextual task.
  // The prior sanitizer may already have concealed answer-bearing brackets.
  const safe=splitGloss(main.textContent,model.written,model.reading);
  const matchingSense=!state.recallScene&&sense&&(
   normSenseGloss(safe.primary)===normSenseGloss(split.primary)||normSenseGloss(safe.primary)===normSenseGloss(sense.cue)
  );
  const cue=matchingSense?sense.cue:safe.primary;
  if(cue!==main.textContent)main.textContent=cue;
  main.dataset.irohaGloss=glossSize(cue);
 }
 if(!revealed)return;
 const actual=meaning.textContent.trim();
 if((actual===model.meaning.trim()||actual===split.primary||sense&&actual===sense.cue)&&(/[가-힣]/u.test(actual)||split.notes.length)&&!meaning.querySelector('ruby')){
  const display=sense?sense.cue:split.primary;
  if(actual!==display)meaning.textContent=display;
  meaning.dataset.irohaGloss=glossSize(display);
 }
 if(split.notes.length)answer.insertAdjacentHTML('beforeend',glossNoteHTML(split.notes));
 if(sense)answer.insertAdjacentHTML('beforeend',senseGuidance(sense));
}
function hideReading(app){
const state=app?.state,q=state?.queue?.[state.idx];
if(q?.type==='word'&&state.mode==='srs'){
const reading=document.getElementById('qSubHira');
if(reading)reading.style.display='none';
}
}
// Both adapters use this presentation model; only their action/record owners differ.
function wordCardPresentation(model,{revealed=false,reversed=false,strictReading=false,choice=false}={}){
 const surface=window.IROHA_WORD_ENGINE.face(model,revealed,!strictReading&&!reversed&&!revealed);
 const instruction=reversed?'표기·읽기를 떠올리세요.':strictReading?'읽기·뜻을 모두 떠올리세요.':choice?'뜻을 떠올리고 보기를 고르세요.':'뜻을 떠올리세요.';
 const gradeGuide=strictReading||reversed?'답을 보기 전에 모두 떠올렸을 때만 ‘혼자 떠올림’.':'답을 보기 전에 떠올렸으면 ‘혼자 떠올림’, 아니면 ‘모름’.';
 return {surface,instruction,gradeGuide};
}
function reverseAnswer(written,reading){
 return '<span lang="ja" data-word-answer-written>'+escapeHTML(written)+'</span>'+
  (reading?'<span class="word-answer-kana" lang="ja">'+escapeHTML(reading)+'</span>':'');
}
function reviewCard(question,session,draft,result,header,sourceKey){
const{fromReview,answerReading,grades}=window.IROHA_WORD_ENGINE;
const model={...fromReview(question)},revealed=!!draft.revealed||!!result;
const reversed=question.prompt==='뜻을 보고 일본어를 떠올리세요.';
if(!reversed&&!answerReading(model.written,model.reading)&&answerReading(model.written,question.audio)){
 model.reading=question.audio;
}
const displayModel=reversed?{...model,meaning:[...new Set(model.meaning.split(/\s*·\s*/u).map(v=>v.trim()).filter(Boolean))].join(' · ')}:model;
const strictReading=question.prompt==='읽는 법과 뜻을 떠올리세요.';
const reviewGloss=reversed
 ? splitGloss(model.written,String(question.answerText||'').split(/\s*·\s*/u)[0],String(question.audio||''))
 : splitGloss(model.meaning,model.written,model.reading);
const sense=reversed
 ? recallSense(String(question.answerText||'').split(/\s*·\s*/u)[0],String(question.audio||''),reviewGloss.primary)
 : recallSense(model.written,model.reading,reviewGloss.primary);
const displayedGloss=sense?sense.cue:reviewGloss.primary;
const koPrompt=reversed;
const presentation=wordCardPresentation(displayModel,{revealed,reversed,strictReading});
const answerParts=reversed?String(question.answerText||'').trim().split(/\s+·\s+/u):[];
const suppliedReading=String(question.audio||'').trim();
if(answerParts.length>1&&answerParts.at(-1)===suppliedReading&&answerReading(answerParts[0],suppliedReading))answerParts.pop();
const reverseWritten=answerParts.join(' · ');
const reverseReading=reversed?answerReading(reverseWritten,suppliedReading):'';
const view=presentation.surface;
const context=(!strictReading||revealed)?window.app?.__homonymSenseDisplayV1?.reviewContext(sourceKey,reversed,revealed):null;
let html=header(reversed?'뜻 → 일본어 · 단어 복습':strictReading?'일본어 → 읽기·뜻 · 단어 복습':'일본어 → 뜻 · 단어 복습',(session.index+1)+' / '+session.tasks.length)+
'<main class="transfer-body word-review-body" data-word-engine="shared-v2">'+
'<div class="transfer-progress"><i style="width:'+Math.round(session.index/session.tasks.length*100)+'%"></i></div>'+
'<section class="word-review-card rb-study-card" data-iroha-word-card="true" aria-label="단어 복습 카드">'+
'<div class="rb-study-meta"><span class="q-type">'+(reversed?'뜻 → 일본어':strictReading?'일본어 → 읽기·뜻':'일본어 → 뜻')+'</span></div>'+
'<div class="study-prompt word-review-prompt" data-iroha-word-prompt="true">'+
(question.audio&&(!(reversed||strictReading)||revealed)?'<button type="button" class="word-review-audio ui-audio-button" data-evening="audio"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12"/></svg>듣기</button>':'')+
'<div class="q-main notranslate" lang="'+(reversed?'ko':'ja')+'"'+(strictReading&&!revealed?' data-answer-concealed="reading"':'')+(!reversed&&revealed?' data-word-answer-written':'')+(koPrompt?' data-iroha-gloss="'+glossSize(displayedGloss)+'"':'')+'>'+(koPrompt?escapeHTML(displayedGloss):context?.display&&!reversed?(revealed?escapeHTML(context.display):furigana(context.display,context.reading)):view.main)+'</div>';
if(context)html+=window.app.__homonymSenseDisplayV1.contextHTML(context,revealed);
if(question.audio&&(!(reversed||strictReading)||revealed))html+='<span id="eveningAudioStatus" class="evening-audio-status phase3-word-audio-status" role="status" aria-live="polite"></span>';
if(revealed){
html+='<p class="phase3-review-grade-guide">'+escapeHTML(presentation.gradeGuide)+'</p>';
if(!reversed&&view.reading)html+='<div class="q-sub notranslate word-review-reading word-answer-kana" lang="ja">'+escapeHTML(view.reading)+'</div>';
html+='<div class="q-sub word-review-meaning" data-iroha-word-answer="true" lang="'+(reversed?'ja':'ko')+'"'+(!reversed?' data-iroha-gloss="'+glossSize(displayedGloss)+'"':'')+'>'+(reversed?reverseAnswer(reverseWritten,reverseReading):escapeHTML(displayedGloss).replace(/\n/g,'<br>'))+'</div>';
html+=glossNoteHTML(reviewGloss.notes);
html+=senseGuidance(sense);
}else html+='<p class="word-review-instruction">'+escapeHTML(presentation.instruction)+'</p>';
if(revealed){
 const extra=(Array.isArray(question.translation)?question.translation:[]).filter(v=>{
  const text=String(v||'').trim();return text&&text!==String(model.meaning||'').trim()&&!String(model.meaning||'').includes(text)&&(!reversed||text!==model.written.trim());
 });
 if(extra.length)html+='<section class="word-review-addendum iroha-word-info" aria-label="단어 뜻과 쓰임">'+
  '<h3 class="word-info-title">뜻과 쓰임</h3>'+extra.map(v=>'<p>'+escapeHTML(String(v))+'</p>').join('')+'</section>';
 if(typeof window.app?.renderWordAuditReview==='function')html+=window.app.renderWordAuditReview(sourceKey);
}
html+='</div>';
if(!revealed)html+='<button type="button" class="flashcard-cover-inline transfer-primary word-review-reveal" data-evening="reveal">정답 확인</button>';
html+='</section>';
if(result)html+='<section class="word-review-completed"><button type="button" class="transfer-primary" data-evening="next">'+(session.index+1>=session.tasks.length?'결과 보기':'다음 문제')+'</button></section>';
else if(revealed)html+='<div class="word-review-grades" role="group" aria-label="단어를 기억한 정도">'+grades('review')+'</div>';
return html+'</main>';
}
function syncStudyCard(app){
const{fromStudy,grades}=window.IROHA_WORD_ENGINE;
const existingGroup=document.querySelector('#screen-study .iroha-compound-guide');
if(app?.state?.sessionKind==='masteredcheck'){
 const raw=app.state.queue?.[app.state.idx];const tokens=String(raw?.q||'').split('・').filter(Boolean);
 const main=document.getElementById('qMainText');
 if(tokens.length>1&&main){
  let guide=existingGroup;
  if(!guide){guide=document.createElement('p');guide.className='iroha-compound-guide';main.insertAdjacentElement('afterend',guide)}
  guide.textContent='묶음 단어 '+tokens.length+'개 · 모두 떠올렸는지 평가하세요.';
 }else existingGroup?.remove();
}else existingGroup?.remove();
const state=app?.state,raw=state?.queue?.[state.idx];
const card=document.querySelector('#screen-study .rb-study-card');
const main=document.getElementById('qMainText');
const reading=document.getElementById('qSubHira');
const meaning=document.getElementById('qSubMean');
main?.removeAttribute('data-word-answer-written');
if(reading?.classList.contains('word-answer-kana')){
 reading.classList.remove('word-answer-kana');
 reading.classList.add('furi-reading');
}
if(!card){hideReading(app);return;}
const reverse=isReverseStudy(state,raw);
if(raw?.type==='word'&&state.mode==='srs'&&!state._answerReady&&reverse){
const written=String(raw.q||raw.k||''),sound=String(raw.h||'');
if(main){
const prompt=main.textContent.replace(/[（(][^()（）]*[）)]/gu,note=>{if(written&&note.includes(written)||sound&&note.includes(sound))return '';return note;}).trim();
if(prompt&&main.textContent!==prompt)main.textContent=prompt;
}
}
const sentenceReview=state?.sessionKind==='dailyword'&&raw?._dailySentence;
if(!sentenceReview)window.IROHA_DAILY_SENTENCE_REVIEW.paint(app,document.getElementById('qMainText'));
if(!raw||raw.type!=='word'||state.mode!=='srs'||
['weakfocus','wrongnote'].includes(state.sessionKind)){
card.removeAttribute('data-word-engine');card.removeAttribute('data-iroha-word-card');card.querySelector('.study-prompt')?.removeAttribute('data-iroha-word-prompt');document.getElementById('answerArea')?.removeAttribute('data-iroha-word-answer');card.querySelector('.lexeme-feedback')?.remove();card.querySelector('.phase3-recall-guide')?.remove();hideReading(app);return;
}
const model=fromStudy(raw),revealed=!!state._answerReady;
const presentation=wordCardPresentation(model,{revealed,reversed:reverse,strictReading:state.sessionKind==='masteredcheck'&&!reverse,choice:state.stage===1});
card.dataset.irohaWordCard='true';
const promptNode=card.querySelector('.study-prompt');if(promptNode)promptNode.dataset.irohaWordPrompt='true';
const answerNode=document.getElementById('answerArea');if(answerNode)answerNode.dataset.irohaWordAnswer='true';
let guide=card.querySelector('.phase3-recall-guide');
if(!guide){guide=document.createElement('p');guide.className='phase3-recall-guide';const prompt=card.querySelector('#qMainText');if(prompt)prompt.insertAdjacentElement('afterend',guide);}
if(guide){const guideText=revealed?presentation.gradeGuide:presentation.instruction;if(guide.textContent!==guideText)guide.textContent=guideText;}
const surface=presentation.surface;
card.querySelector('.lexeme-feedback')?.remove();
const base=IROHA_LEXEMES.resolve(model.written,model.reading);
if(revealed&&base.base!==model.written){
const note=document.createElement('aside');note.className='lexeme-feedback';
note.textContent='기준 단어: '+base.base+' · '+(base.form||'같은 단어의 표기');
card.append(note);
}
card.dataset.wordEngine='shared-v2';
if(!reverse&&main&&main.innerHTML!==surface.main)main.innerHTML=surface.main;
const explicitReading=!reverse&&!sentenceReview&&surface.reading;
if(reading){
 reading.style.display=explicitReading?'block':'none';
 if(explicitReading){
  reading.textContent=surface.reading;
  reading.classList.remove('furi-reading');
  reading.classList.add('word-answer-kana');
 }
}
if(revealed){
 if(!reverse&&!sentenceReview)main?.setAttribute('data-word-answer-written','');
 if(meaning){
  const answer=reverse?reverseAnswer(model.written,surface.reading):surface.meaning;
  if(meaning.innerHTML!==answer)meaning.innerHTML=answer;
 }
const buttons=document.getElementById('evalContainer');
if(buttons){
const next=grades('study');
if(buttons.innerHTML!==next)buttons.innerHTML=next;
buttons.classList.add('anki-eval');
buttons.style.visibility='visible';buttons.style.opacity='1';
buttons.style.pointerEvents='auto';buttons.setAttribute('aria-hidden','false');
}
}
if(sentenceReview)window.IROHA_DAILY_SENTENCE_REVIEW.paint(app,main,guide,sentenceReview,revealed,splitGloss(model.meaning,model.written,model.reading).primary);
}
function afterMasteredLoad(){const result=undefined;if(this.state.sessionKind!=='masteredcheck')return result;const q=this.state.queue[this.state.idx];if(!q)return result;const key=this.getItemKey(q,'srs');q._masteredDirection=window.IROHA_MASTERED_BALANCE.direction(key);const reverse=q._masteredDirection==='produce';this.stopAllAudio();clearTimeout(this._autoTTSTimer);document.getElementById('screen-study').classList.toggle('iroha-reverse',reverse);document.getElementById('qTypeLabel').textContent=reverse?'장기 단어 점검 · 뜻 → 일본어':'장기 단어 점검 · 일본어 → 읽기·뜻';document.getElementById('qMainText').textContent=reverse?(q.a||q.m||''):(q.q||q.k||'');document.getElementById('qSubMean').textContent='';document.getElementById('qSubHira').style.display='none';document.getElementById('qCueHint').style.display='none';document.getElementById('btnSpeaker').style.display='none';this.state.ttsLocked=true;return result}
function afterMasteredReveal(){const result=undefined;const q=this.state.queue?.[this.state.idx];if(this.state.sessionKind==='masteredcheck'&&q?._masteredDirection==='produce'&&this.state._answerReady){document.getElementById('screen-study').classList.add('iroha-revealed');}return result}
function afterStudy(app,method,args){
const hook=window.IROHA_MASTERED_BALANCE?.[method==='loadQuestion'?'afterLoad':'afterReveal'];
if(typeof hook==='function')hook.apply(app,args);
window.IROHA_WORD_ENGINE.syncStudyCard(app);
syncGlossPresentation(app);
}
return Object.freeze({reviewCard,syncStudyCard,afterStudy,afterMasteredLoad,afterMasteredReveal,splitGloss,glossSize,syncGlossPresentation,recallSense,wordCardPresentation});
})();