
window.IROHA_QUIZ_CORE=(()=>{
'use strict';
const esc=value=>escapeHTML(String(value??''));
const letter=i=>String.fromCharCode(65+i);
const selectedIsCorrect=(selected,expected,options)=>{
if(!Array.isArray(options)||!options.some(item=>item.id===selected))return false;
return selected===expected;
};
const textIsCorrect=(answer,accepted,normalize)=>
String(answer??'').trim()!==''&&accepted.some(v=>normalize(v)===normalize(answer));
const scoreQuality=({correct,hinted=false,vocabulary=false})=>
vocabulary?0:correct?(hinted?2:4):1;
const progress=({index,total,adapter='transfer'})=>{
const pct=total>0?Math.round(index/ total*100):0;
if(adapter==='evening')return'<div class="transfer-progress"><i style="width:'+pct+'%"></i></div>';
if(adapter==='transfer')return'<div class="transfer-progress" role="progressbar" aria-label="학습 진행" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+index+'"><i style="width:'+pct+'%"></i></div>';
throw new TypeError('알 수 없는 학습 진행 표시');
};
const choiceOptions=({adapter,options,renderParts,answer=null,answerId='',
language='ja',photo=false,hide=false})=>{
if(adapter==='transfer'){
return'<div class="transfer-options" role="group" aria-labelledby="transferQuestionTitle">'+
options.map((o,i)=>'<button type="button" class="transfer-option btn-opt ui-choice" data-action="choose" data-value="'+esc(o.id)+'"><span class="transfer-option-index">'+letter(i)+'</span><span lang="'+language+'">'+renderParts(o.parts)+'</span></button>').join('')+'</div>';
}
if(adapter==='evening'){
return'<div class="transfer-options">'+
options.map((o,i)=>'<button type="button" class="transfer-option btn-opt ui-choice'+(answer?(o.id===answerId?' correct':o.id===answer.selected?' wrong':''):'')+'" data-evening="choice" data-value="'+esc(o.id)+'"'+(answer?' disabled':'')+'><span class="transfer-option-index">'+letter(i)+'</span><span>'+renderParts(o.parts)+'</span></button>').join('')+'</div>';
}
if(adapter==='exam'){
return'<div class="exam-options" data-practice-options'+(hide?' hidden':'')+'>'+
options.map((o,i)=>(photo?'<div class="iroha-photo3-option">':'')+
'<button type="button" class="exam-choice '+(answer?(o.id===answerId?'correct':o.id===answer.selected?'wrong':''):'')+
'" data-practice="choice" data-value="'+esc(o.id)+'" aria-label="'+esc('보기 '+letter(i)+' · '+(o.parts||[]).map(p=>p.t||'').join(''))+'" '+(answer?'disabled':'')+
'><b class="iroha-photo3-letter" aria-hidden="true">'+letter(i)+'</b><span class="exam-choice-ja" lang="ja">'+renderParts(o.parts)+'</span></button>'+
(photo?'</div>':'')).join('')+'</div>';
}
throw new TypeError('알 수 없는 선택지 표시');
};
const normalizeAnswer=value=>String(value??'').normalize('NFKC').replace(/[\s。、，,.！？!?「」『』]/gu,'');
function assessment({mode,correct,hinted,vocabulary,retry=false}){return Object.freeze({ability:vocabulary?'vocabulary':mode==='arrange'||mode==='input'?'construction':mode==='correct'?'correction':mode==='context'?'context':'recognition',independent:!!correct&&!hinted&&!vocabulary&&!retry});}
function validateTransfer(content){
const ids=new Set;
for(const q of content.questions){
if(!q.id||ids.has(q.id)||!content.byId.has(q.skill)||!Array.isArray(q.options)||q.options.length<2)throw Error('학습 문항 연결 오류: '+q.id);
ids.add(q.id);
if(new Set(q.options.map(o=>o.id)).size!==q.options.length||!q.options.some(o=>o.id===q.answer))throw Error('학습 정답 연결 오류: '+q.id);
if(new Set(q.options.map(o=>normalizeAnswer(content.text(o.parts)))).size!==q.options.length)throw Error('같은 보기 중복: '+q.id);
if(q.chunks){const n=q.targetChunkCount||q.chunks.length;if(n<2||n>q.chunks.length)throw Error('문장 조각 연결 오류: '+q.id);}
}return ids.size;
}
function validateWriting(content){
const ids=new Set,patterns=new Set(content.patterns.map(p=>p.id));
for(const q of content.questions){
if(!q.id||ids.has(q.id)||!patterns.has(q.pattern)||!q.tokens?.length||!q.answers?.length)throw Error('문장 문제 연결 오류: '+q.id);
ids.add(q.id);
for(const a of q.answers)if(a.length!==q.tokens.length||new Set(a).size!==a.length||a.some(i=>!Number.isInteger(i)||i<0||i>=q.tokens.length))throw Error('문장 정답 조각 오류: '+q.id);
const correct=new Set(q.tokens.map(t=>normalizeAnswer(t.text)));
if(q.distractors.some(t=>!t.text||!t.reading||correct.has(normalizeAnswer(t.text))))throw Error('정답과 같은 오답 조각: '+q.id);
}return ids.size;
}
return Object.freeze({version:4,choiceOptions,selectedIsCorrect,textIsCorrect,scoreQuality,progress,assessment,validateTransfer,validateWriting,normalizeAnswer});
})();