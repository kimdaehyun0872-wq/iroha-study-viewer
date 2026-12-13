/* 실전 교재 독해 단원을 교재 장별 묶음으로 보여 준다.
   단원 데이터·기록·해설은 그대로 두고 교재 선택 목록만 묶는다.
   새 독해 단원은 아래 GROUPS의 알맞은 묶음에 단원 키를 추가한다. */
(()=>{
'use strict';
const app=window.app,exam=app?.exam;
if(!exam||typeof exam.textbookCatalog!=='function'||!window.IROHA_COMMANDS)return;
const GROUPS=[
 {id:'i-adj',title:'い형용사',units:['reading-i-adj','reading-practice1','reading-practice2']},
 {id:'na-drill',title:'な형용사 · 활용 연습',units:['reading-na-adj','reading-na-past229','reading-na-connect230','reading-na-condition231']},
 {id:'na-practice',title:'な형용사 · 실전 PART 5~7',units:['reading-na-practice','reading-na-practice7']},
 {id:'verb1-kanji',title:'동사 1 · 한자 읽기·표기',units:['reading-verb-reading238','reading-verb-kanji238']},
 {id:'verb-forms',title:'동사 · 활용표',units:['reading-verb-forms244']},
 {id:'verb1-practice',title:'동사 1 · 실전 PART 5~7',units:['reading-grammar-20261116','reading-20261118','reading-verb245-part5','reading-verb245-part6','reading-verb246-part7']},
 {id:'verb2-kanji',title:'동사 2 · 한자 읽기·표기',units:['reading-verb-reading249','reading-verb-kanji249']},
 {id:'verb2-practice',title:'동사 2 · 실전 PART 5~7',units:['reading-verb-practice250','reading-verb253-part5','reading-verb253-part6']}
];
const esc=v=>escapeHTML(String(v??''));
const done=u=>{
 const practical=!u.practicalTotal||u.practicalStudied>=u.practicalTotal;
 const drill=!u.drillTotal||u.drillStudied>=u.drillTotal;
 return u.practicalTotal!==undefined?practical&&drill:u.total>0&&u.studied>=u.total;
};
function group(section){
 const all=section.parts.flatMap(p=>p.units),byKey=new Map(all.map(u=>[u.key,u])),used=new Set();
 const parts=GROUPS.map(g=>{
  const units=g.units.map(k=>byKey.get(k)).filter(Boolean);
  units.forEach(u=>used.add(u.key));
  return {key:'group:'+g.id,title:g.title,units,grouped:true};
 }).filter(p=>p.units.length);
 const rest=all.filter(u=>!used.has(u.key));
 if(rest.length)parts.push({key:'group:new',title:'새로 추가한 단원',units:rest,grouped:true});
 return {...section,parts};
}
// 교재 목록 손질 단계 모음(IROHA_TEXTBOOK_STEPS)에 독해 장별 묶음을 등록해요.
IROHA_TEXTBOOK_STEPS.add('reading-groups',books=>books.map(book=>book.key==='reading'?group(book):book));

// 묶음 제목에 진행 상황을 붙이고, 안 끝난 첫 단원으로 바로 가는 버튼을 넣는다.
function decorate(){
 const picker=document.getElementById('textbookPicker');
 if(!picker||picker.hidden)return;
 const tab=picker.querySelector('[role="tab"][aria-selected="true"]');
 const section=tab?.dataset.section;
 const book=exam.textbookCatalog().find(b=>b.key===section);if(!book)return;
 const details=[...picker.querySelectorAll('.textbook-parts > details.textbook-part')];
 if(section!=='reading'){
  // 청해 등: 파트 제목에 완료 단원 수와 전부 끝났을 때 ✓ 표시
  details.forEach((el,i)=>{
   const part=book.parts[i];
   if(!part||el.dataset.partChecked)return;
   el.dataset.partChecked='1';
   const finished=part.units.filter(done).length,small=el.querySelector('summary small');
   if(small)small.textContent=part.units.length+'개 단원 · 완료 '+finished+'/'+part.units.length+(finished===part.units.length?' ✓':'');
  });
  return;
 }
 details.forEach((el,i)=>{
  const part=book.parts[i];
  if(!part||el.dataset.readingGroup)return;
  el.dataset.readingGroup=part.key;
  const units=part.units,finished=units.filter(done).length;
  const practical=units.reduce((n,u)=>n+(Number(u.practicalTotal)||0),0);
  const solved=units.reduce((n,u)=>n+(Number(u.practicalStudied)||0),0);
  const small=el.querySelector('summary small');
  if(small)small.textContent=units.length+'개 단원'+(practical?' · 실전 '+solved+'/'+practical:'')+(finished===units.length?' ✓':'');
  const next=units.find(u=>!done(u));
  if(!next||units.length<2)return;
  const list=el.querySelector('.textbook-unit-list');if(!list)return;
  list.insertAdjacentHTML('afterbegin','<button type="button" class="textbook-unit textbook-group-continue" data-unit="'+esc(next.key)+'"><span class="textbook-unit-mark" aria-hidden="true">▶</span><span><b>이어서 풀기</b><small>'+esc(next.title)+'</small></span><span class="textbook-unit-progress">'+finished+'/'+units.length+' 완료</span></button>');
 });
}
const style=document.createElement('style');
style.textContent='#textbookPicker .textbook-group-continue{border-style:dashed}#textbookPicker .textbook-group-continue b{color:var(--accent,#6c5ce7)}';
document.head.append(style);
function watch(){
 const parts=document.querySelector('#textbookPicker .textbook-parts');
 if(!parts)return false;
 new MutationObserver(decorate).observe(parts,{childList:true});
 new MutationObserver(decorate).observe(document.getElementById('textbookPicker'),{attributes:true,attributeFilter:['hidden']});
 return true;
}
if(!watch()){
 const wait=new MutationObserver(()=>{if(watch())wait.disconnect();});
 wait.observe(document.body,{childList:true});
}
})();
