const keys=new Set(['jp_srs_v6','jp_grammar_mastery_srs_v4','jp_kanji_reading_v1','jp_evening_errors_v1','jp_mastered_word_check_v1']);
const expectedKind={jp_srs_v6:'word',jp_grammar_mastery_srs_v4:'grammar',jp_kanji_reading_v1:'kanji',jp_evening_errors_v1:'wrong',jp_mastered_word_check_v1:'mastered'};
const optionalInt=(v,max)=>v==null?null:Number.isSafeInteger(v)&&v>=0&&v<=max?v:null;
export function validateEvents(input){
 if(!Array.isArray(input)||input.length>200)throw Object.assign(Error('학습 이력 형식이 올바르지 않습니다.'),{status:400});
 return input.map(e=>{
  const kind=keys.has(e?.key)?expectedKind[e.key]:typeof e?.key==='string'&&/^jp_exam_book_[a-zA-Z0-9_-]+$/.test(e.key)?'exam':null;
  if(!kind||e.kind!==kind||typeof e.entry!=='string'||!e.entry||e.entry.length>4096||!Number.isSafeInteger(e.at)||e.at<1||e.at>Date.now()+7*86400000||![1,2,3,4,5].includes(e.quality)||e.id!==JSON.stringify([e.key,e.entry,e.at]))throw Object.assign(Error('학습 이력 항목이 올바르지 않습니다.'),{status:400});
  return {...e,kind,direction:['produce','recognize','meaning','reading'].includes(e.direction)?e.direction:null,responseMs:optionalInt(e.responseMs,60*60*1000),hinted:optionalInt(e.hinted,1),listens:optionalInt(e.listens,1000)};
 });
}
export async function appendAttempts(db,owner,input){
 const events=validateEvents(input);
 for(let i=0;i<events.length;i+=20){
  const chunk=events.slice(i,i+20).map(e=>[e.id,e.key,e.entry,e.kind,e.at,e.quality,e.direction,e.responseMs,e.hinted,e.listens]);
  const result=await db.prepare("INSERT OR IGNORE INTO study_attempt_events(owner,event_id,storage_key,entry_key,kind,happened_at,quality,direction,response_ms,hinted,listens) SELECT ?1,json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),json_extract(value,'$[4]'),json_extract(value,'$[5]'),json_extract(value,'$[6]'),json_extract(value,'$[7]'),json_extract(value,'$[8]'),json_extract(value,'$[9]') FROM json_each(?2)").bind(owner,JSON.stringify(chunk)).run();
  if(!result.success)throw Error('Attempt history storage failed');
 }
 return events.map(e=>e.id);
}
