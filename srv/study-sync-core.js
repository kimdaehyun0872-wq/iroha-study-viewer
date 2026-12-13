// Owner-private study snapshot storage. Identity is supplied by dispatch,
// never by a client request body. D1 is authoritative; R2 preserves backups.
import {databaseSession,readDbHead,readDbRecord,writeDbRecord,databaseStats} from "./study-db.js";
import {applyDelta,validateDelta} from "../study-sync-delta.js";
import {appendAttempts,validateEvents} from "./study-attempts.js";
const ROOT='study-sync/v1/';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EXCLUDED=new Set(['jp_neural_voice_v1','jp_neural_speaker_v1','jp_neural_rate_v1','jp_voice_uri','jp_auto_tts','jp_feedback_sound','jp_exam_tts_rate_v1','jp_listen_rate','jp_settings_panel_v1','jp_ui_sections_v1','jp_home_optional_open_v1','jp_last_backup_v1']);
const MAX_REQUEST=24*1024*1024,MAX_CHARS=12*1024*1024;
const error=(msg,status=400)=>Object.assign(new Error(msg),{status});
const json=(data,status=200,timing)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...(timing?{'Server-Timing':timing}:{})}});
export function syncKey(key){return /^jp_[a-zA-Z0-9_-]+$/.test(key)&&!key.startsWith('jp_restore_probe_')&&!EXCLUDED.has(key)}
export function validateSnapshot(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw error('저장 기록 형식이 올바르지 않습니다.');
 const items=Object.entries(input);if(items.length>500)throw error('저장 항목 수가 너무 많습니다.');
 const clean={};let chars=0;
 for(const [key,value] of items){if(!syncKey(key)||typeof value!=='string'||value.length>5*1024*1024)throw error('저장 항목 형식을 확인해 주세요.');chars+=key.length+value.length;if(chars>MAX_CHARS)throw error('학습 기록 허용 용량을 초과했습니다.',413);clean[key]=value;}
 return clean;
}
export function canonical(snapshot){return JSON.stringify(Object.keys(snapshot).sort().map(k=>[k,snapshot[k]]))}
export async function sha256(value){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')}
function metadata(record){return {revision:record.revision,fingerprint:record.fingerprint,savedAt:record.savedAt}}
function readMeta(head){if(!head)return {revision:null,fingerprint:null,savedAt:null};const m=head.customMetadata;if(!m||!UUID.test(m.revision)||!/^[a-f0-9]{64}$/.test(m.fingerprint)||!Number.isFinite(Date.parse(m.savedAt)))throw Error('Stored metadata invalid');return {revision:m.revision,fingerprint:m.fingerprint,savedAt:m.savedAt};}
async function readRecord(obj){if(!obj)return null;const r=JSON.parse(await obj.text());const m=readMeta(obj);if(!r||r.revision!==m.revision||r.fingerprint!==m.fingerprint||r.savedAt!==m.savedAt)throw Error('Stored record metadata mismatch');r.snapshot=validateSnapshot(r.snapshot);if(await sha256(canonical(r.snapshot))!==r.fingerprint)throw Error('Stored snapshot integrity mismatch');return r}
function putOptions(record,reason,onlyIf){return {httpMetadata:{contentType:'application/json',cacheControl:'private, no-store'},customMetadata:{...metadata(record),reason,...(Number.isSafeInteger(record.generation)?{dbGeneration:String(record.generation)}:{})},...(onlyIf?{onlyIf}:{})}}
async function archive(bucket,prefix,record,reason){
 // Immutable archive; an existing same-ID copy must match its content.
 const key=prefix+'archive/'+record.revision+'.json';
 const saved=await bucket.put(key,JSON.stringify(record),putOptions(record,reason,{etagDoesNotMatch:'*'}));
 if(!saved){const existing=await readRecord(await bucket.get(key));if(!existing||existing.fingerprint!==record.fingerprint)throw error('보관 기록 식별자가 겹쳤습니다.',409)}
 return record.revision;
}
async function getBody(req){
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw error('JSON 요청만 지원합니다.',415);
 if(Number(req.headers.get('content-length'))>MAX_REQUEST)throw error('기록이 너무 큽니다.',413);
 if(!req.body)throw error('저장 기록이 없습니다.');
 const reader=req.body.getReader();const chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_REQUEST){await reader.cancel();throw error('기록이 너무 큽니다.',413)}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw error('JSON 기록을 읽지 못했습니다.')}
}

const EMPTY={revision:null,fingerprint:null,savedAt:null};
const asMeta=r=>({...metadata(r||EMPTY),storage:'d1',generation:r?.generation||0});
const onDisk=r=>({revision:r.revision,fingerprint:r.fingerprint,savedAt:r.savedAt,snapshot:r.snapshot});
async function checkedDbRecord(db,owner,knownRevision=null,timing){
 const readStart=performance.now();
 const record=await readDbRecord(db,owner,knownRevision);
 if(timing)timing.read+=performance.now()-readStart;
 if(!record||record.revision===knownRevision)return record;
 const verifyStart=performance.now();
 const snapshot=validateSnapshot(record.snapshot);
 if(!UUID.test(record.revision)||!Number.isSafeInteger(record.generation)||record.generation<1||!Number.isFinite(Date.parse(record.savedAt))||await sha256(canonical(snapshot))!==record.fingerprint)throw Error('Database record integrity check failed');
 if(timing)timing.verify+=performance.now()-verifyStart;
 return {...record,snapshot};
}
// Lazy, idempotent import of the actual live R2 latest, not a packaged seed.
// The imported revision/fingerprint/time remain unchanged, so browser
// baselines and unsynced local changes retain their existing meaning.
async function ensureMigrated(db,bucket,prefix,owner){
 const latest=prefix+'latest.json';
 for(let tries=0;tries<4;tries++){
  const h=await readDbHead(db,owner);
  if(h&&h.source!=='legacy')return h;
  const r2Head=await bucket.head(latest);
  if(!r2Head)return h;
  const r2Meta=readMeta(r2Head);
  if(h&&h.revision===r2Meta.revision){
   if(h.fingerprint!==r2Meta.fingerprint)throw Error('Migration fingerprint differs');
   return h;
  }
  // Until D1 accepts its first ordinary device write, R2's latest can still
  // change as an in-flight request from the previous deployment completes.
  const old=await readRecord(await bucket.get(latest));if(!old)continue;
  const previous=h?await checkedDbRecord(db,owner):null;
  if(previous&&previous.revision!==h.revision)continue;
  const r2Generation=Number(r2Head.customMetadata?.dbGeneration);
  if(previous&&Number.isSafeInteger(r2Generation)&&r2Generation>0&&r2Generation<previous.generation)return h;
  await archive(bucket,prefix,old,'db-migration');
  const committed=await writeDbRecord(db,owner,previous,{...old,generation:Number.isSafeInteger(r2Generation)&&r2Generation>0?r2Generation:1},'legacy');
  if(!committed)continue;
  const newest=await bucket.head(latest);
  if(newest&&readMeta(newest).revision===old.revision)return readDbHead(db,owner);
 }
 throw error('최신 기록 이전 중입니다. 잠시 후 다시 동기화해 주세요.',503);
}
// Maintain a verified latest R2 recovery copy for rollback. A late legacy
// writer is archived before replacement, never silently dropped. A backup
// failure never erases or rolls back a successfully committed D1 record.
async function mirrorLatest(db,bucket,prefix,owner,headHint){
 try{
  const h=headHint===undefined?await readDbHead(db,owner):headHint;
  if(!h)return true;
  const latest=prefix+'latest.json';
  const old=await bucket.head(latest),oldMeta=readMeta(old);
  const seq=Number(old?.customMetadata?.dbGeneration)||0;
  // While legacy writes may still finish, never overwrite a different source.
  if(h.source==='legacy'&&old)return oldMeta.revision===h.revision&&oldMeta.fingerprint===h.fingerprint;
  if(oldMeta.revision===h.revision&&oldMeta.fingerprint===h.fingerprint&&seq===h.generation)return true;
  if(seq>h.generation)return false;
  const current=headHint?.snapshot?headHint:await checkedDbRecord(db,owner);
  if(!current||current.revision!==h.revision||current.generation!==h.generation)return false;
  if(old&&(!seq||seq===h.generation)&&oldMeta.revision!==current.revision){
   const late=await readRecord(await bucket.get(latest));
   if(!late||late.revision!==oldMeta.revision)return false;
   await archive(bucket,prefix,late,'db-recovery');
  }
  const newer=await readDbHead(db,owner);
  if(!newer||newer.revision!==current.revision||newer.generation!==current.generation)return false;
  const result=await bucket.put(latest,JSON.stringify(onDisk(current)),putOptions(current,'db-current',old?{etagMatches:old.etag}:{etagDoesNotMatch:'*'}));
  return !!result;
 }catch(e){console.warn('Study DB mirror pending');return false}
}
export async function handleStudySync(req,bucket,userId,binding,lifecycle={}){
 if(!userId)return json({error:'로그인이 필요합니다.'},401);
 if(!bucket||!binding)return json({error:'학습 데이터베이스 또는 복구 저장소를 연결하지 못했습니다. 기존 기록은 유지됩니다.'},503);
 const db=databaseSession(binding),url=new URL(req.url),owner=await sha256(userId),prefix=ROOT+owner+'/';
 // D1 is the commit acknowledgement. Recovery mirroring is independent and
 // retried on later full reads/writes; register it with the request lifecycle.
 const backup=async head=>{
  if(!lifecycle.waitUntil)return mirrorLatest(db,bucket,prefix,owner,head);
  lifecycle.waitUntil(mirrorLatest(databaseSession(binding),bucket,prefix,owner,head));
  return null;
 };
 try{
  if(req.method==='GET'){
   if(url.searchParams.has('analysis'))return json({error:'학습 분석 기능이 종료되었습니다.'},410);
   if(url.searchParams.has('archives')){
    const result=await bucket.list({prefix:prefix+'archive/',include:['customMetadata'],limit:1000});
    const archives=result.objects.map(o=>({...readMeta(o),reason:o.customMetadata?.reason||'backup'})).sort((a,b)=>b.savedAt.localeCompare(a.savedAt)).slice(0,50);
    return json({archives});
   }
   const copy=url.searchParams.get('copy');
   if(copy!==null){if(!UUID.test(copy))throw error('보관 기록 번호를 확인해 주세요.');const r=await readRecord(await bucket.get(prefix+'archive/'+copy+'.json'));if(!r)return json({error:'보관 기록을 찾지 못했습니다.'},404);return json(r)}
   if(url.searchParams.has('meta')||url.searchParams.has('database')){
    const h=await ensureMigrated(db,bucket,prefix,owner);
    // Polling version metadata must never fetch/rebuild a recovery snapshot.
    if(url.searchParams.has('meta'))return json({...asMeta(h),recordDelta:true});
    return json({...asMeta(h),backupReady:await backup(h),...await databaseStats(db,owner)});
   }
   const knownRevision=url.searchParams.get('since');
   if(knownRevision!==null&&!UUID.test(knownRevision))throw error('기록 버전 정보가 올바르지 않습니다.');
   const timing={read:0,verify:0,migration:0};
   let record=await checkedDbRecord(db,owner,knownRevision,timing);
   if(!record||record.source==='legacy'){
    const start=performance.now();
    await ensureMigrated(db,bucket,prefix,owner);
    timing.migration=performance.now()-start;
    record=await checkedDbRecord(db,owner,knownRevision,timing);
   }
   const serverTiming=Object.entries(timing).map(([name,duration])=>name+';dur='+duration.toFixed(1)).join(', ');
   if(knownRevision&&record?.revision===knownRevision)return json({...asMeta(record),unchanged:true},200,serverTiming);
   return json({...asMeta(record),snapshot:record?.snapshot??null,backupReady:await backup(record)},200,serverTiming);

  }
  if(req.method!=='PUT')return json({error:'지원하지 않는 요청입니다.'},405);
  const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
  if((origin&&origin!==url.origin)||(site&&site!=='same-origin'&&site!=='none'))return json({error:'다른 주소에서 기록을 저장할 수 없습니다.'},403);
  const body=await getBody(req);
  if(body?.eventsOnly===true)return json({acknowledged:await appendAttempts(db,owner,body.events)});
  if(!body||typeof body!=='object'||!UUID.test(body.mutationId)||(body.baseRevision!==null&&!UUID.test(body.baseRevision)))throw error('기록 버전 정보가 올바르지 않습니다.');
  if(body.archiveOnly!==undefined&&typeof body.archiveOnly!=='boolean')throw error('보관 기록 요청이 올바르지 않습니다.');
  if(body.resolve!==undefined&&typeof body.resolve!=='boolean')throw error('기록 선택 정보가 올바르지 않습니다.');
  // One round trip for the authoritative write and detail history. A failed
  // detail insert never hides a confirmed DB commit: the client retries only
  // unacknowledged history via the existing idempotent eventsOnly endpoint.
  const events=body.events===undefined?[]:validateEvents(body.events);
  const saved=async data=>{
   if(!events.length)return json(data);
   try{return json({...data,acknowledged:await appendAttempts(db,owner,events)})}
   catch{console.warn('Study detail history pending');return json(data)}
  };

  if(body.delta!==undefined){
   if(body.resolve||body.archiveOnly||!UUID.test(body.baseRevision)||!/^([a-f0-9]{64})$/.test(body.baseFingerprint)||!/^([a-f0-9]{64})$/.test(body.fingerprint)||!validateDelta(body.delta,syncKey))throw error('변경 기록 형식을 확인해 주세요.');
   await ensureMigrated(db,bucket,prefix,owner);
   const previous=await checkedDbRecord(db,owner);if(!previous)throw error('기준 기록이 없습니다.',409);
   const same=previous.revision===body.baseRevision;
   const known=same?null:await db.prepare('SELECT fingerprint FROM study_sync_history WHERE owner=?1 AND revision=?2 ORDER BY generation DESC LIMIT 1').bind(owner,body.baseRevision).first();
   if((same?previous.fingerprint:known?.fingerprint)!==body.baseFingerprint)return json({...asMeta(previous),conflict:true,needsFull:true},409);
   const retry=previous.revision===body.mutationId;
   // A stale operation is eligible only when the client also supplied its
   // entire local branch for immutable recovery if there is a true conflict.
   let local=null;if(!same){if(body.snapshot===undefined)return json({...asMeta(previous),conflict:true,needsFull:true},409);local=validateSnapshot(body.snapshot);if(await sha256(canonical(local))!==body.fingerprint)throw error('이 기기 기록의 무결성을 확인하지 못했습니다.');}
   const result=applyDelta(previous.snapshot,body.delta);
   const fingerprint=await sha256(canonical(result.snapshot));
   if(result.conflicts.length||same&&fingerprint!==body.fingerprint){
    if(!local)return json({...asMeta(previous),conflict:true,needsFull:true},409);
    const candidate={revision:retry?crypto.randomUUID():body.mutationId,fingerprint:body.fingerprint,savedAt:new Date().toISOString(),snapshot:local};
    return json({...asMeta(previous),conflict:true,archiveId:await archive(bucket,prefix,candidate,'conflict-device')},409);
   }
   const merged=!same&&fingerprint!==body.fingerprint;
   if(fingerprint===previous.fingerprint)return saved({...asMeta(previous),alreadySaved:true,merged,...(merged?{snapshot:previous.snapshot}:{}),backupReady:await backup(previous)});
   if(retry)throw error('동일한 저장 번호에 다른 기록을 사용할 수 없습니다.',409);
   const snapshot=validateSnapshot(result.snapshot),candidate={revision:body.mutationId,fingerprint,savedAt:new Date().toISOString(),snapshot};
   if(merged){await archive(bucket,prefix,onDisk(previous),'merge-cloud');await archive(bucket,prefix,{revision:crypto.randomUUID(),fingerprint:body.fingerprint,savedAt:candidate.savedAt,snapshot:local},'merge-device');}
   else if(previous.savedAt.slice(0,10)!==candidate.savedAt.slice(0,10))await archive(bucket,prefix,onDisk(previous),'daily');
   const committed=await writeDbRecord(db,owner,previous,candidate,'device');
   if(!committed)return json({...asMeta(await readDbHead(db,owner)),conflict:true,needsFull:true},409);
   return saved({...asMeta(committed),merged,...(merged?{snapshot}:{}),backupReady:await backup(committed)});
  }
  const snapshot=validateSnapshot(body.snapshot),fingerprint=await sha256(canonical(snapshot));
  const candidate={revision:body.mutationId,fingerprint,savedAt:new Date().toISOString(),snapshot};
  if(body.archiveOnly){const archiveId=await archive(bucket,prefix,candidate,'conflict-device');return json({archiveId,fingerprint,savedAt:candidate.savedAt});}
  await ensureMigrated(db,bucket,prefix,owner);
  const previous=await checkedDbRecord(db,owner),remote=previous||EMPTY;
  if(remote.revision===candidate.revision){
   if(remote.fingerprint===candidate.fingerprint)return saved({...asMeta(remote),alreadySaved:true,backupReady:await backup(remote)});
   throw error('동일한 저장 번호에 다른 기록을 사용할 수 없습니다.',409);
  }
  if(remote.fingerprint===candidate.fingerprint)return saved({...asMeta(remote),alreadySaved:true,backupReady:await backup(remote)});
  if(remote.revision!==body.baseRevision){
   const archiveId=await archive(bucket,prefix,candidate,'conflict-device');
   return json({...asMeta(remote),conflict:true,archiveId},409);
  }
  if(previous&&(body.resolve||remote.savedAt.slice(0,10)!==candidate.savedAt.slice(0,10)))await archive(bucket,prefix,onDisk(previous),body.resolve?'conflict-cloud':'daily');
  const committed=await writeDbRecord(db,owner,previous,candidate,'device');
  if(!committed){
   const now=await readDbHead(db,owner);
   if(now?.fingerprint===candidate.fingerprint)return saved({...asMeta(now),alreadySaved:true,backupReady:await backup(now)});
   const archiveId=await archive(bucket,prefix,candidate,'conflict-device');
   return json({...asMeta(now),conflict:true,archiveId},409);
  }
  return saved({...asMeta(committed),backupReady:await backup(committed)});
 }catch(e){console.warn('Study database request failed',e?.status||500);return json({error:e?.status?e.message:'데이터베이스 기록을 확인하지 못했습니다. 이 기기의 기록과 복구 사본은 유지됩니다.'},e?.status||500)}
}
