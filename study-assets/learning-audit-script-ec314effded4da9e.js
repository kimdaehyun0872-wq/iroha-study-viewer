
window.IROHA_SPEECH_PLAN=(()=>{
'use strict';
const compact=text=>String(text||'').normalize('NFKC').replace(/\s+/g,'');
const kana=text=>compact(text).replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-96));
const key=text=>compact(text).replace(/[。！？!?]+$/,'');
const readingKey=text=>kana(text).replace(/[。！？!?]+$/,'');
const particles=new Set(['は','が','を','に','へ','で','と','も','から','まで','より',
'では','には','へは','とは','にも','でも','からは','までは','よりも']);
const sentenceEnd=/^[。！？!?\n]$/;
const comma=/^[、，]$/;
let segmenter;
try{segmenter=new Intl.Segmenter('ja',{granularity:'word'});}catch{}
function align(source,reading,lexicalReadings){
const original=compact(source),target=kana(reading);
const units=[...original.matchAll(/[\p{Script=Han}々]+|[A-Za-z0-9]+|./gu)]
.map(match=>({text:match[0],end:match.index+match[0].length}));
const memo=new Map();
function solve(index,offset){
if(index===units.length)return offset===target.length?[]:null;
const cacheKey=index+':'+offset;
if(memo.has(cacheKey))return memo.get(cacheKey);
const unit=units[index],literal=kana(unit.text);
let answer=null;
for(const known of[...(lexicalReadings.get(unit.text)||[])].sort((a,b)=>b.length-a.length)){
if(!target.startsWith(known,offset))continue;
const rest=solve(index+1,offset+known.length);
if(rest){answer=[offset+known.length,...rest];break;}
}
if(!answer&&target.startsWith(literal,offset)){
const rest=solve(index+1,offset+literal.length);
if(rest)answer=[offset+literal.length,...rest];
}
if(!answer&&/^[\p{Script=Han}々A-Za-z0-9]+$/u.test(unit.text)){
for(let length=1;length<=Math.min(48,target.length-offset);length++){
const rest=solve(index+1,offset+length);
if(rest){answer=[offset+length,...rest];break;}
}
}
memo.set(cacheKey,answer);
return answer;
}
const ends=solve(0,0);
if(!ends)return null;
const offsets=new Map(ends.map((end,index)=>[end,units[index].end]));
const words=new Map();
if(segmenter)for(const word of segmenter.segment(original))
words.set(word.index+word.segment.length,word.segment);
return{original,offsets,words};
}
function createStage({app,clean,resolveReading,previousPrepare}){
let signature='',catalog;
function sourceCatalog(){
const core=IROHA_IDENTITY.allCoreItems(),words=app._rbCombinedWords();
const rows=app.exam?.speechRows?.()||[],writing=window.IROHA_WRITING_PRACTICE?.questions||[];
const nextSignature=[core.length,words.length,rows.length,writing.length].join('|');
if(catalog&&signature===nextSignature)return catalog;
const bySource=new Map(),byReading=new Map(),wordReadings=new Set(),lexicalReadings=new Map();
function add(source,reading){
source=clean(source);reading=clean(reading);
if(!source||!reading||/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(reading)||!/[ぁ-ゖァ-ヺ]/.test(reading))return;
const entry={source,reading};
for(const[map,name]of[[bySource,key(source)],[byReading,readingKey(reading)]]){
if(!name)continue;
if(!map.has(name))map.set(name,[]);
if(!map.get(name).some(row=>row.source===source&&row.reading===reading))map.get(name).push(entry);
}
}
for(const q of core){add(q.q,q.h);add(q.raw?.ex_j,q.raw?.ex_h);}
for(const q of words){
add(q.q,q.h);
if(q.h){
wordReadings.add(readingKey(q.h));
const word=compact(q.q),reading=kana(q.h);
if(word&&reading){
if(!lexicalReadings.has(word))lexicalReadings.set(word,new Set());
lexicalReadings.get(word).add(reading);
}
}
}
for(const q of rows)add(q.full,q.reading);
for(const q of writing)add(q.full,q.reading);
catalog={bySource,byReading,wordReadings,lexicalReadings};signature=nextSignature;
return catalog;
}
function best(rows){
if(!rows?.length||new Set(rows.map(row=>readingKey(row.reading))).size!==1)return null;
return rows.slice().sort((a,b)=>
(b.reading.match(/\s+/g)?.length||0)-(a.reading.match(/\s+/g)?.length||0)||
(b.source.match(/[\p{Script=Han}]/gu)?.length||0)-(a.source.match(/[\p{Script=Han}]/gu)?.length||0))[0];
}
function lookup(text){
const index=sourceCatalog();
const exact=best(index.bySource.get(key(text)));
if(exact)return exact;
if(!/[\p{Script=Han}]/u.test(text))return best(index.byReading.get(readingKey(text)));
return null;
}
function planBody(text,pause){
let entry=lookup(text);
if(!entry){
const known=resolveReading(text);
if(known)entry={source:text,reading:clean(known)};
}
const reading=entry?.reading||text;
const{wordReadings,lexicalReadings}=sourceCatalog();
if(entry&&!Object.hasOwn(entry,'alignment'))entry.alignment=align(entry.source,reading,lexicalReadings);
const alignment=entry?.alignment;
const tokens=[...reading.matchAll(/[^\s、，。！？!?]+|[、，。！？!?\n]/gu)];
const parts=[];
let buffer='',written='',offset=0,sourceStart=0,lastEnd=0,quoted=0;
const flush=gap=>{
const value=buffer.replace(/[ \t\u3000]+/g,' ')
.replace(/([てで])\s+(?=い(?:る|ます|た|ない|ません|ました)|おり(?:ます)?)/g,'$1')
.replace(/く\s+(?=ありません|ない|なかった)/g,'く').trim();
const sourceEnd=alignment?.offsets.get(offset);
const displayText=Number.isInteger(sourceStart)&&Number.isInteger(sourceEnd)?alignment.original.slice(sourceStart,sourceEnd):written.trim();
if(value)parts.push({text:value,displayText:displayText||written.trim()||value,pauseAfter:gap});
sourceStart=Number.isInteger(sourceEnd)?sourceEnd:null;
buffer='';written='';
};
for(let index=0;index<tokens.length;index++){
const match=tokens[index],token=match[0];
const gap=reading.slice(lastEnd,match.index);
if(buffer&&/\s/.test(gap)){buffer+=' ';written+=' ';}
const length=kana(token).length;
offset+=length;lastEnd=match.index+token.length;
const sourceEnd=alignment?.offsets.get(offset);
const word=alignment?.words.get(sourceEnd);
const sourcePrefix=sourceEnd?alignment.original.slice(0,sourceEnd):'';
const provenParticle=particles.has(word);
let spoken=token;
if(provenParticle&&/は$/.test(word)&&/は$/.test(token))spoken=token.slice(0,-1)+'わ';
if(provenParticle&&/へ$/.test(word)&&/へ$/.test(token))spoken=token.slice(0,-1)+'え';
quoted+=(token.match(/[「『]/g)?.length||0)-(token.match(/[」』]/g)?.length||0);
quoted=Math.max(0,quoted);
buffer+=spoken;written+=token;
if(!pause)continue;
if(sentenceEnd.test(token)){flush(280);continue;}
if(comma.test(token)){flush(180);continue;}
const next=tokens[index+1]?.[0]||'';
const authoredBoundary=/\s/.test(reading.slice(lastEnd,tokens[index+1]?.index??lastEnd));
const ending=token.match(/(?:から|まで|より|は|が|を|に|へ|で|と|も)$/)?.[0];
const authoredParticle=ending&&sourcePrefix.endsWith(ending)&&
!wordReadings.has(readingKey(token));
const fallbackParticle=(!alignment||!segmenter)&&/(?:は|が|を|に|へ|で|から|まで|より)$/.test(token);
const continuation=/(?:[んい]で|ので|[んい]では)$/.test(sourcePrefix||token);
const connectedParticle=/^(?:は|が|を|に|へ|で|と|も|の|から|まで|より|[、，。！？!?])$/.test(next);
const coordinatedNoun=word==='と'&&/(?:は|が|を|に|へ|で|も)$/.test(next);
const fixedQuote=word==='と'&&/^(?:いう|いいます|いった|言う|言います|して|する|した)/.test(next);
if(authoredBoundary&&(provenParticle||authoredParticle||fallbackParticle)&&!continuation&&!connectedParticle&&
!coordinatedNoun&&!fixedQuote&&!quoted&&next&&compact(buffer).length>=2)flush(120);
}
flush(0);
if(parts.length)parts.at(-1).pauseAfter=0;
return{reading,source:entry?.source||text,matched:!!entry,parts};
}
function prepare(input){
const text=clean(input);
if(!text||/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(text))return previousPrepare.apply(this,arguments);
const pause=false;
const label=text.match(/^([A-DＡ-Ｄ])[。．.、:：)）]\s*([\s\S]+)$/);
const body=label?label[2]:text;
const plan=planBody(body,pause);
let parts=plan.parts;
if(label){
const name={'A':'エー','B':'ビー','C':'シー','D':'ディー'}[label[1].normalize('NFKC')];
if(pause)parts=[{text:name+'。',displayText:label[1].normalize('NFKC'),labelOnly:true,pauseAfter:280},...parts];
else parts=[{text:name+'。'+parts.map(part=>part.text).join(' '),displayText:label[1].normalize('NFKC')+' · '+parts.map(part=>part.displayText).join(' '),pauseAfter:0}];
}
if(parts.length)parts.at(-1).pauseAfter=0;
this._lastReadingAudit={source:text,reading:plan.reading,canonicalSource:plan.source,
resolved:!/[\p{Script=Han}]/u.test(plan.reading),matched:plan.matched,phrasePause:pause,
spoken:parts.map(part=>part.text).join(' '),parts:parts.map(part=>({...part}))};
return{lang:'ja-JP',text:parts.map(part=>part.text).join(' '),parts};
}
return prepare;
}
return Object.freeze({version:1,createStage});
})();
(()=>{'use strict';
const app=window.app,store=IROHA_STORAGE,$=id=>document.getElementById(id);
const normal=x=>String(x||'').normalize('NFKC').replace(/[\s。、，,.！？!?「」『』]/g,'');
const clean=x=>String(x||'').replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi,'').replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi,'').replace(/<[^>]*>/g,' ').replace(/[（(][^）)]*[）)]/g,'').replace(/[\[\]]/g,'').replace(/[→➡️]/g,'、').replace(/[ \t\u3000]+/g,' ').trim();
let readingIndex=null,indexSignature='';
function readings(){const words=app._rbCombinedWords(),sig=words.length+'|'+(app.exam?.speechRows?.().length||0);if(readingIndex&&sig===indexSignature)return readingIndex;const map=new Map;
const add=(text,reading)=>{text=clean(text);reading=clean(reading);if(!text||!reading||/[가-힣]/.test(reading)||!/[ぁ-ゖァ-ヺ]/.test(reading))return;const key=normal(text);if(!map.has(key))map.set(key,new Set);map.get(key).add(reading)};
for(const q of IROHA_IDENTITY.allCoreItems()){add(q.q,q.h);add(q.raw?.ex_j,q.raw?.ex_h)}for(const q of words)add(q.q,q.h);for(const q of app.exam?.speechRows?.()||[])add(q.full,q.reading);
for(const[verb,noun,,phrase]of IROHA_RECALL_POLICY.scenes||[]){const v=map.get(normal(verb)),n=map.get(normal(noun));if(v?.size===1&&n?.size===1)add(phrase,phrase.replace(noun,[...n][0]).replace(verb,[...v][0]));}readingIndex=map;indexSignature=sig;return map;
}
function knownReading(text,question=app.state?.queue?.[app.state.idx]){const key=normal(clean(text));if(!key)return null;const q=question;if(q){const pairs=[[q.q,q.h],[q.full,q.h],[q.exampleJ,q.exampleH],[q._gmBaseWord,q._gmBaseReading],[q._gmTarget,q._gmTargetReading],[q.q?.split('\n').at(-1),q._gmStemReading],...Object.entries(q.promptPhraseReadings||{})];for(const[j,h]of pairs)if(j&&h&&normal(j)===key&&!/[가-힣]/.test(h))return h;}const set=readings().get(key);return set?.size===1?[...set][0]:null}
const previousPrepare=app.media.prepareSpeech;
IROHA_COMMANDS.register(app.media,"prepareSpeech","speech:reading-plan",IROHA_SPEECH_PLAN.createStage({app,clean,resolveReading:knownReading,previousPrepare}),undefined,{name:"prepare",length:1});
const listen=app.listening.playListening;(IROHA_COMMANDS.register(app.listening,"playListening","feature:025-learning-audit-script.js:302",function(){
const q=this.state?.queue?.[this.state.idx];if(!q)return(listen.apply(this,arguments));clearTimeout(this._playTimer);clearTimeout(this._answerTTSTimer);if(document.hidden||!$('screen-listening')?.classList.contains('active'))return Promise.resolve({ok:false,reason:'inactive'});return app.media.speak(q.h||knownReading(q.j)||q.j,this.state.rate)},undefined,{name:"",length:0}));
function refreshFurigana(){window.IROHA_READING_ENGINE?.schedule();}
(app["toggleFurigana"]=function(){if(this.mockState){this.showToast('JPT형 진단 중에는 읽는 법을 가려요');return false}const next=!this.furiOn;try{store.setItem('jp_furi',next?'on':'off')}catch{this.showToast('읽는 법 설정을 저장하지 못했어요.');return false}this.furiOn=next;this.syncFuriganaUI();if(next&&$('screen-study')?.classList.contains('iroha-reading-review')&&!this.state._answerReady)this.showToast('읽기 테스트는 정답 확인 전까지 읽는 법을 숨겨요.');return true});
for(const method of['revealAnswer','revealGrammar','revealConj','showQuizAnswer']){const prior=app[method];if(typeof prior==='function')IROHA_COMMANDS.extend(app,method,"module-10:dynamic:1",previous=>function(){
const result=(previous.apply(this,arguments));refreshFurigana();return result},{name:"",length:0})}
IROHA_QUESTION_HOOKS.add('furigana-refresh',{after(){refreshFurigana();}});
const contextTask=window.IROHA_CONTEXT_TASK;const overrides=[
[/スポーツの中で何が一番好きですか/,'무엇을 묻는 질문인가요?','스포츠 중 가장 좋아하는 종목',['운동을 시작할 시각','운동할 장소','함께 운동할 사람'],'「何が一番好き」는 무엇을 가장 좋아하는지 묻습니다.'],
[/教会から帰った後で何をしますか/,'무엇을 묻는 질문인가요?','교회에서 돌아온 뒤 할 일',['교회에 간 이유','교회에서 만난 사람','교회에 도착한 시각'],'「帰った後で」는 돌아온 뒤, 「何をしますか」는 무엇을 할지 묻습니다.'],
[/卒業した後で何をする予定ですか/,'무엇을 묻는 질문인가요?','졸업한 뒤 할 계획',['졸업한 학교의 위치','입학한 날짜','지금까지 읽은 책'],'「卒業した後で」는 졸업한 뒤, 「予定」는 계획입니다.'],
[/山本さんはこれから何をしますか/,'야마모토 씨에 대해 무엇을 묻나요?','지금부터 할 일',['어제 끝낸 일','자주 가는 장소','만나고 싶은 사람'],'「これから」는 지금부터이고 「何をしますか」는 할 일을 묻습니다.'],
[/何を食べましょうか/,'화자는 무엇을 정하려고 하나요?','무엇을 함께 먹을지',['언제 식사를 끝냈는지','누가 이미 먹었는지','어디에서 음식을 샀는지'],'「何を食べましょうか」는 무엇을 먹을지 함께 정하는 표현입니다.'],
[/週末何をしましたか/,'무엇을 묻는 질문인가요?','주말에 한 일',['앞으로 하고 싶은 일','평소 좋아하는 음식','쉬는 날의 장소'],'「しましたか」는 과거에 한 일을 묻습니다.'],
[/今.*何をしていますか/,'화자는 무엇을 확인하나요?','상대방이 지금 하고 있는 일',['상대방이 어제 한 일','내일 만날 장소','상대방의 이름'],'「今、何をしていますか」는 지금 하는 일을 묻습니다.'],
[/休みの日は何をしますか/,'무엇을 묻는 질문인가요?','쉬는 날 하는 일',['휴일이 시작된 연도','지난주에 만난 사람','학교가 있는 장소'],'「休みの日は何をしますか」는 쉬는 날 하는 일을 묻습니다.']
];
function improvedContext(q){const text=String(q.q||'').replace(/\s/g,'');for(const[pattern,prompt,answer,wrong,explanation]of overrides)if(pattern.test(text))return{version:4,kind:'문맥 사실 확인',prompt,answer,options:[answer,...wrong],explanation,level:1};return contextTask(q)}
(window["IROHA_CONTEXT_TASK"]=improvedContext);
IROHA_QUESTION_HOOKS.add('context-task',{after(){const q=this.state.queue?.[this.state.idx];if($('screen-study')?.classList.contains('iroha-context-understand')&&q){const task=improvedContext(q);if(task.version===4){q._contextTask=task;this._contextSelection=null;$('qCueHint').textContent=task.prompt;const options=$('optContainer');const order=IROHA_IDENTITY.hash(this.getItemKey(q,'srs')+'|'+IROHA_REVIEW_POLICY.day())%4;options.replaceChildren();task.options.slice(order).concat(task.options.slice(0,order)).forEach(text=>{const b=document.createElement('button');b.type='button';b.className='btn-opt';b.dataset.optionText=text;b.textContent=text;b.onclick=()=>this.selectContextMeaning(text,b);options.append(b)})}}
if(q?._gmStage==='형태 만들기'&&q._gmWordMeaning&&!$('qMainText').querySelector('.gm-word-meaning')){let hint=$('auditGrammarSense');if(!hint){hint=document.createElement('p');hint.id='auditGrammarSense';$('qMainText').after(hint)}hint.textContent='이번 단어의 뜻 · '+q._gmWordMeaning;}else $('auditGrammarSense')?.remove();refreshFurigana();}});
window.IROHA_LEARNING_AUDIT=Object.freeze({version:2,knownReading,refreshFurigana,improvedContext,readingInfo:()=>app.media._lastReadingAudit||null});
})();