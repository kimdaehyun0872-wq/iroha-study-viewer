/* Retired personal review archive: retain legacy backup validation only.
   The learning-tools UI and its active functions have been removed. */
(()=>{
'use strict';
const archiveKey='jp_personal_review_list_v1';
const kinds=new Set(['word','sentence','dialogue','grammar','exam']);
const text=(v,max=8000)=>String(v??'').trim().slice(0,max);
function row(v){
 const result={key:text(v?.key,500),kind:text(v?.kind,30),title:text(v?.title,200),jp:text(v?.jp),reading:text(v?.reading),meaning:text(v?.meaning,12000),audioRef:text(v?.audioRef,200),speakable:v?.speakable===true};
 if(!result.key||!kinds.has(result.kind)||!result.jp)throw Error('복습 항목의 내용을 확인해 주세요.');
 return result;
}
function validateSaved(v){
 if(!v||v.version!==1||!Array.isArray(v.items)||v.items.length>500)throw Error('개인 복습 목록 형식이 올바르지 않아요.');
 const ids=new Set();
 for(const item of v.items){
  if(!item||typeof item.key!=='string'||typeof item.kind!=='string'||typeof item.title!=='string'||typeof item.jp!=='string'||typeof item.reading!=='string'||typeof item.meaning!=='string'||typeof item.audioRef!=='string'||typeof item.speakable!=='boolean'||!Number.isFinite(item.at)||item.at<0)throw Error('개인 복습 항목이 올바르지 않아요.');
  const clean=row(item);if(Object.keys(clean).some(k=>clean[k]!==item[k])||ids.has(clean.key))throw Error('복습 항목 중복 또는 길이를 확인해 주세요.');
  ids.add(clean.key);
 }
 return v;
}
IROHA_BACKUP_JSON_KEYS.add(archiveKey);
IROHA_BACKUP_VALIDATION.add('personal-review-list',snapshot=>{
 if(Object.hasOwn(snapshot,archiveKey))validateSaved(JSON.parse(snapshot[archiveKey]));
 return snapshot;
});
})();
