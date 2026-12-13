// 자연스러운 소리 읽기 (iroha-natural-audio-v2, 2026-12-11에 앱 화면 틀 안에서 이 파일로 옮김. 코드는 그대로예요.)
// 소리 읽기 준비(app.media.prepareSpeech)는 두 단계로 돌아가요.
//   1) 안쪽: learning-audit-script의 'speech:reading-plan' 단계가 단어·문장 읽는 법 표를 보고 읽기 계획을 만들어요.
//   2) 바깥: 이 파일이 그 계획을 받아서,
//      - A·B 대화면 차례마다 안쪽 단계를 다시 불러 화자별로 나누고, 차례 사이에 1.5초(dialogueGap) 쉬어요.
//      - 대화가 아니면 여러 조각을 한 덩어리로 이어 읽어요.
//   바깥 단계가 안쪽 단계를 여러 번 부르기 때문에 두 단계는 일부러 따로 두었어요.
// 이 파일은 앱 화면 틀에서 예전 인라인 스크립트가 있던 자리(학습 감사 스크립트보다 뒤)에서 불러야 해요.
(()=>{
'use strict';
const app=window.app;
if(!app?.media?.prepareSpeech)throw new Error('음성 엔진을 연결하지 못했어요.');
const previous=app.media.prepareSpeech;
const jp=String.raw`\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆ヵヶー`;
const adjacentJapanese=new RegExp('(['+jp+'])[ \t\u3000\n]+(?=['+jp+'])','gu');
function spokenText(input){
return String(input??'')
.replace(/[\u200B\u2060\uFEFF]/g,'')
.replace(adjacentJapanese,'$1')
.replace(/\s*([、。，．！？!?])\s*/g,'$1')
.replace(/[ \t\u3000]+/g,' ').trim();
}
function splitSentences(text){
const pieces=[];let fragment='',quoteDepth=0;
for(let i=0;i<text.length;i++){
const char=text[i];fragment+=char;
if(/[「『]/.test(char))quoteDepth++;
if(/[」』]/.test(char))quoteDepth=Math.max(0,quoteDepth-1);
if(!/[。！？!?]/.test(char)||quoteDepth>0)continue;
let next=i+1;
while(next<text.length&&/[。！？!?」』】）]/.test(text[next]))fragment+=text[next++];
i=next-1;
if(fragment.trim()){pieces.push(fragment.trim());fragment='';}
}
if(fragment.trim())pieces.push(fragment.trim());
return pieces;
}
const dialogueGap=1500;
const speechKey=text=>String(text??'').normalize('NFKC').replace(/(?:^|\n)\s*[AB]\s*[:：]\s*/g,'').replace(/\s/g,'');
function markedTurns(input){
const text=String(input??'').trim();
if(!/^[AＡ]\s*[:：]/.test(text))return null;
const markers=[...text.matchAll(/(?:^|\n)\s*([ABＡＢ])\s*[:：]\s*/g)];
if(markers.length<2||!markers.some(m=>/[BＢ]/.test(m[1])))return null;
const turns=markers.map((m,i)=>text.slice(m.index+m[0].length,markers[i+1]?.index??text.length).trim());
return turns.every(Boolean)?turns:null;
}
let dialogueIndex=null;
function dialogueTurns(input){
const direct=markedTurns(input);
if(!dialogueIndex){
dialogueIndex=new Map;
const add=(keys,turns)=>{if(!turns||turns.length<2)return;for(const key of keys){const normalized=speechKey(key);if(normalized)dialogueIndex.set(normalized,turns)}};
for(const unit of app.exam?.reviewInventory?.()||[])for(const q of unit.questions||[])
add([q.full,q.reading,q.tts],markedTurns(q.reading));
for(const scene of(typeof CoreDB!=='undefined'?CoreDB.dialogue:[])||[]){
const lines=scene.lines||[];
if(lines.length>1)add([lines.map(l=>l.j).join(''),lines.map(l=>l.h||l.j).join('')],lines.map(l=>l.h||l.j));
}
}
return dialogueIndex.get(speechKey(input))||direct;
}
(IROHA_COMMANDS.register(app.media,"prepareSpeech","feature:101-iroha-natural-audio-v2.js:425",function(input){
const plan=(previous.apply(this,arguments));
if(!plan||plan.lang!=='ja-JP'||!Array.isArray(plan.parts)||!plan.parts.length)return plan;
const turns=dialogueTurns(input);
if(turns){
const parts=[];
for(let i=0;i<turns.length;i++){
const turnPlan=Reflect.apply(previous,this,[turns[i]]);
const text=spokenText(turnPlan.parts.map(p=>p.text??'').join(''));
parts.push({text,displayText:turns[i],pauseAfter:i===turns.length-1?0:dialogueGap});
}
this._lastNaturalSpeechPlan={input:String(input??''),mode:'dialogue',originalCount:plan.parts.length,newCount:parts.length,parts:parts.map(p=>({text:p.text,pauseAfter:p.pauseAfter,labelOnly:false}))};
return{...plan,text:parts.map(p=>p.text).join(''),parts};
}
const sourceParts=plan.parts;
const body=spokenText(sourceParts.map(p=>p.text??'').join(''));
const bodyDisplay=sourceParts.map(p=>p.displayText||p.text||'').join('');
const normalized=body?[{text:body,displayText:bodyDisplay||body,pauseAfter:0}]:[];
const updated={...plan,text:body,parts:normalized};
this._lastNaturalSpeechPlan={input:String(input??''),mode:'continuous',
originalCount:sourceParts.length,newCount:normalized.length,
parts:normalized.map(p=>({text:p.text,pauseAfter:p.pauseAfter,labelOnly:!!p.labelOnly}))};
return updated;
},undefined,{name:"",length:1}));
window.IROHA_NATURAL_SPEECH=Object.freeze({version:'2.1.0',spokenText,splitSentences,dialogueGap});
})();