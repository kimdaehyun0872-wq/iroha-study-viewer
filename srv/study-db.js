/* D1 persistence for the existing versioned app snapshot contract.
   The raw fragments preserve exact key names, serialization and fingerprints.
   A transaction CAS guards every derived row and history update. */
import {projectDayPlans} from "./study-day-plans.js";
const UTF8=new TextEncoder();
const CHUNK_CHARS=32768, GROUP_BYTES=350000;
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const integer=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:null;
const date=v=>{if(typeof v==='number')return integer(v);if(typeof v!=='string'||!v.trim())return null;const n=Date.parse(v);return Number.isSafeInteger(n)&&n>=0?n:null;};
const parse=s=>{try{return JSON.parse(s)}catch{return null}};
function groupRows(rows){
 const groups=[];let values=[],size=2;
 for(const row of rows){const encoded=JSON.stringify(row),bytes=UTF8.encode(encoded).length+1;
  if(bytes>GROUP_BYTES)throw Error('DB row exceeds safe batch payload');
  if(values.length&&size+bytes>GROUP_BYTES){groups.push('['+values.join(',')+']');values=[];size=2;}
  values.push(encoded);size+=bytes;
 }
 if(values.length)groups.push('['+values.join(',')+']');return groups;
}
export function fragments(storageKey,raw){
 // JSON string notation preserves lone surrogates and escapes exactly.
 const encoded=JSON.stringify(raw),result=[];
 for(let pos=0,index=0;pos<encoded.length;index++){
  let end=Math.min(pos+CHUNK_CHARS,encoded.length);
  if(end<encoded.length&&/[\uD800-\uDBFF]/.test(encoded[end-1])&&/[\uDC00-\uDFFF]/.test(encoded[end]))end--;
  result.push([storageKey,index,encoded.slice(pos,end)]);pos=end;
 }
 return result;
}
const projectionSchemas={
 jp_srs_v6:['word',null],
 jp_skill_v1:['skill',null],
 jp_grammar_mastery_srs_v4:['grammar',null],
 jp_kanji_reading_v1:['kanji','records'],
 jp_mastered_word_check_v1:['mastered','history'],
 jp_evening_errors_v1:['wrong','records'],
 jp_practice_question_history_v1:['practice','rows'],
};
export function learningEntries(key,raw){
 if(typeof raw!=='string')return [];
 const schema=projectionSchemas[key];if(!schema)return [];
 const value=parse(raw);if(!object(value))return [];
 const [kind,field]=schema,records=field?value[field]:value;
 if(!object(records))return [];
 const rows=[];
 for(const [entry,record] of Object.entries(records)){
  if(!entry||entry.length>4096||!object(record))continue;
  // Skill rows contain per-skill counters. Aggregate only explicitly numeric
  // fields; raw state remains authoritative even if a legacy record differs.
  let seen=integer(record.seen),correct=integer(record.correct);
  if(kind==='skill'&&(seen===null||correct===null)){
   const stats=Object.values(record).filter(object);
   const s=stats.map(r=>integer(r.seen)).filter(v=>v!==null),c=stats.map(r=>integer(r.correct)).filter(v=>v!==null);
   if(s.length)seen=integer(s.reduce((a,b)=>a+b,0));if(c.length)correct=integer(c.reduce((a,b)=>a+b,0));
  }
  rows.push([key,entry,kind,date(record.nextReviewDate??record.nextReviewAt??record.dueAt),date(record.lastStudied??record.lastAt??record.last),integer(record.reps),seen,correct]);
 }
 return rows;
}
function planChanges(before,after){
 const changed=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>before[k]!==after[k]);
 const rawRows=[],oldEntries=[],newEntries=[];
 for(const key of changed){
  if(Object.hasOwn(after,key))rawRows.push(...fragments(key,after[key]));
  const prev=new Map(learningEntries(key,before[key]).map(row=>[row[1],row]));
  const next=new Map(learningEntries(key,after[key]).map(row=>[row[1],row]));
  for(const [id,row] of prev)if(!next.has(id)||JSON.stringify(next.get(id))!==JSON.stringify(row))oldEntries.push([key,id]);
  for(const [id,row] of next)if(!prev.has(id)||JSON.stringify(prev.get(id))!==JSON.stringify(row))newEntries.push(row);
 }
 return {changed,rawRows,oldEntries,newEntries};
}
function head(row){return row?{revision:row.revision,fingerprint:row.fingerprint,savedAt:row.saved_at,generation:Number(row.generation),source:row.source}:null}
export function databaseSession(db){return db.withSession?db.withSession("first-primary"):db}
export async function readDbHead(db,owner){return head(await db.prepare('SELECT revision,fingerprint,saved_at,generation,source FROM study_sync_head WHERE owner=?1').bind(owner).first())}
export async function readDbRecord(db,owner,knownRevision=null){
 // Skip snapshot fragments when the caller already holds the current revision.
 const q=await db.prepare('SELECT h.revision,h.fingerprint,h.saved_at,h.generation,h.source,f.storage_key,f.chunk_index,f.payload FROM study_sync_head h LEFT JOIN study_storage_fragments f ON f.owner=h.owner AND (?2 IS NULL OR h.revision<>?2) WHERE h.owner=?1 ORDER BY f.storage_key,f.chunk_index').bind(owner,knownRevision).all();
 if(!q.success)throw Error('DB record read failed');
 const rows=q.results||[];if(!rows.length)return null;const meta=head(rows[0]),snapshot={};
 if(meta.revision===knownRevision)return meta;
 let key=null,parts=[],nextIndex=0;
 const flush=()=>{if(key!==null){const value=JSON.parse(parts.join(''));if(typeof value!=='string')throw Error('DB fragment invalid');snapshot[key]=value;}};
 for(const row of rows){
  if(row.storage_key===null)continue;
  if(row.storage_key!==key){flush();key=row.storage_key;parts=[];nextIndex=0;}
  if(Number(row.chunk_index)!==nextIndex++||typeof row.payload!=='string')throw Error('DB fragment order invalid');
  parts.push(row.payload);
 }
 flush();return {...meta,snapshot};
}
export async function writeDbRecord(db,owner,before,candidate,source='device'){
 const prev=before?.snapshot||{},next=candidate.snapshot;
 const p=planChanges(prev,next),generation=before?before.generation+1:Math.max(1,Number.isSafeInteger(candidate.generation)?candidate.generation:1);
 const target={...candidate,generation,source};
 // CAS in the first statement. Guard against a concurrent writer also reusing
 // the candidate UUID by checking generation and fingerprint.
 const guard='EXISTS(SELECT 1 FROM study_sync_head WHERE owner=?1 AND revision=?2 AND fingerprint=?3 AND generation=?4 AND source=?5)';
 const g=(sql,...extra)=>db.prepare(sql).bind(owner,candidate.revision,candidate.fingerprint,generation,source,...extra);
 const statements=[];
 if(before){
  statements.push(db.prepare('UPDATE study_sync_head SET revision=?2,fingerprint=?3,saved_at=?4,generation=?5,source=?6 WHERE owner=?1 AND revision=?7 AND fingerprint=?8 AND generation=?9')
   .bind(owner,candidate.revision,candidate.fingerprint,candidate.savedAt,generation,source,before.revision,before.fingerprint,before.generation));
 }else{
  statements.push(db.prepare('INSERT INTO study_sync_head(owner,revision,fingerprint,saved_at,generation,source) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(owner) DO NOTHING')
   .bind(owner,candidate.revision,candidate.fingerprint,candidate.savedAt,generation,source));
 }
 // One bounded statement per group, not one DB statement per learning item.
 for(const chunk of groupRows(p.changed.map(key=>[key])))statements.push(g('DELETE FROM study_storage_fragments WHERE owner=?1 AND storage_key IN (SELECT json_extract(value,\'$[0]\') FROM json_each(?6)) AND '+guard,chunk));
 for(const chunk of groupRows(p.rawRows))statements.push(g('INSERT OR REPLACE INTO study_storage_fragments(owner,storage_key,chunk_index,payload) SELECT ?1,json_extract(value,\'$[0]\'),json_extract(value,\'$[1]\'),json_extract(value,\'$[2]\') FROM json_each(?6) WHERE '+guard,chunk));
 for(const chunk of groupRows(p.oldEntries))statements.push(g('DELETE FROM study_learning_index WHERE owner=?1 AND (storage_key,entry_key) IN (SELECT json_extract(value,\'$[0]\'),json_extract(value,\'$[1]\') FROM json_each(?6)) AND '+guard,chunk));
 for(const chunk of groupRows(p.newEntries))statements.push(g('INSERT OR REPLACE INTO study_learning_index(owner,storage_key,entry_key,kind,due_at,last_at,repetitions,seen,correct) SELECT ?1,json_extract(value,\'$[0]\'),json_extract(value,\'$[1]\'),json_extract(value,\'$[2]\'),json_extract(value,\'$[3]\'),json_extract(value,\'$[4]\'),json_extract(value,\'$[5]\'),json_extract(value,\'$[6]\'),json_extract(value,\'$[7]\') FROM json_each(?6) WHERE '+guard,chunk));
 const oldPlans=new Map(projectDayPlans(prev).map(row=>[JSON.stringify(row.slice(0,2)),JSON.stringify(row)]));
 const newPlans=projectDayPlans(next).filter(row=>oldPlans.get(JSON.stringify(row.slice(0,2)))!==JSON.stringify(row));
 for(const chunk of groupRows(newPlans))statements.push(g("INSERT OR REPLACE INTO study_day_plans(owner,day,area,assigned_json,completed_json,revision) SELECT ?1,json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),?2 FROM json_each(?6) WHERE "+guard,chunk));
 const nextIds=new Set(p.newEntries.map(row=>JSON.stringify([row[0],row[1]])));
 statements.push(g('INSERT OR IGNORE INTO study_sync_history(owner,generation,revision,fingerprint,saved_at,source,changed_keys,changed_entries) SELECT ?1,?4,?2,?3,?6,?5,?7,?8 WHERE '+guard,candidate.savedAt,p.changed.length,p.newEntries.length+p.oldEntries.filter(([k,id])=>!nextIds.has(JSON.stringify([k,id]))).length));
 // D1 batch is transactional. A rejected write must not partially modify data.
 if(statements.length>95)throw Error('DB transaction exceeds safe statement count');
 const result=await db.batch(statements);if(result.some(r=>!r.success))throw Error('DB transaction failed');
 if(Number(result[0].meta?.changes)===0)return null;
 return target;
}
export async function databaseStats(db,owner){
 const [groups,keys]=await db.batch([
  db.prepare('SELECT kind,COUNT(*) AS count FROM study_learning_index WHERE owner=?1 GROUP BY kind').bind(owner),
  db.prepare('SELECT COUNT(DISTINCT storage_key) AS count FROM study_storage_fragments WHERE owner=?1').bind(owner)]);
 if(!groups.success||!keys.success)throw Error('DB stats failed');
 return {storageKeys:Number(keys.results?.[0]?.count||0),learning:Object.fromEntries((groups.results||[]).map(r=>[r.kind,Number(r.count)]))};
}
