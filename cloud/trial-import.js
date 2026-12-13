/* 시험판 전용: 실제 앱의 "전체 백업 파일"로 시험판 기록을 채운다 (2026-12-12).
   실제 앱 설정의 "전체 백업 파일 받기"로 받은 파일(iroha-claude-db-backup-v1)을
   읽어, 기록 헤드·기록 조각·학습 이력·한자 진도·음성 설정을 시험판 저장소에
   그대로 복사한다. 실제 앱의 저장소는 읽지도 쓰지도 않는다. 시험판에서 공부한
   내용은 시험판에만 남는다.
   쓰기 전에 파일 안의 조각으로 기록을 다시 만들어 지문을 확인하고, 맞을 때만
   복사한다. 헤드는 맨 마지막에 바꾸므로, 중간에 멈추면 이전 시험판 기록이 남는다. */
import {sha256} from './store.js?v=20261206m';
import {cacheDrop} from './cache.js?v=20261206m';
import {canonical} from '../study-sync-shared.js';

const FORMAT = 'iroha-claude-db-backup-v1';
const SKIP = new Set(['lock', 'head']);

async function unzip(b64) {
 const bin = atob(b64), bytes = new Uint8Array(bin.length);
 for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}

// Parse and prove a backup file. Returns what copyBackup needs.
export async function readBackup(file, progress = () => {}) {
 progress('파일 읽는 중');
 let e;
 try { e = JSON.parse(await file.text()); } catch { throw Error('JSON 파일이 아니에요.'); }
 if (e?.format !== FORMAT || typeof e.base !== 'string' || !Array.isArray(e.docs)) throw Error('실제 앱에서 받은 전체 백업 파일이 아니에요.');
 const prefix = e.base + '/';
 const docs = new Map();
 for (const d of e.docs) {
  if (typeof d?.path !== 'string' || !d.path.startsWith(prefix) || !d.data || typeof d.data !== 'object') continue;
  docs.set(d.path.slice(prefix.length), d.data);
 }
 const head = docs.get('head');
 if (!head?.base || !Array.isArray(head.log) || !head.fingerprint) throw Error('기록 헤드가 없어요.');
 progress('기록 확인 중');
 const blob = async ref => {
  if (typeof ref.t === 'string') return ref.t;
  const parts = [];
  for (let i = 0; i < ref.n; i++) {
   const part = docs.get('store/blobs/' + ref.id + '~' + i);
   if (!part || typeof part.s !== 'string') throw Error('기록 조각이 빠져 있어요: ' + ref.id);
   parts.push(part.s);
  }
  const text = parts.join('');
  return docs.get('store/blobs/' + ref.id + '~0').z ? unzip(text) : text;
 };
 let baseText, logTexts;
 try { [baseText, ...logTexts] = await Promise.all([head.base, ...head.log].map(blob)); }
 catch (err) { throw Error(err?.message?.startsWith('기록 조각') ? err.message : '백업 파일의 기록 조각이 망가져 있어요. 파일을 다시 받아 주세요.'); }
 return {e, docs, head, baseText, logTexts};
}

export async function copyBackup(store, {docs, head, baseText, logTexts}, progress = () => {}) {
 const snapshot = store.replay(JSON.parse(baseText), logTexts);
 if (await sha256(canonical(snapshot)) !== head.fingerprint) throw Error('백업 파일의 기록 지문이 맞지 않아요. 파일을 다시 받아 주세요.');
 const kanji = docs.get('kanji');
 if (kanji?.blob) for (let i = 0; i < kanji.blob.n; i++) if (!docs.has('store/blobs/' + kanji.blob.id + '~' + i)) throw Error('한자 카드 기록 조각이 빠져 있어요.');
 // Archives are old full copies kept for undo; the trial does not need them.
 const writes = [...docs.entries()].filter(([rel]) => !SKIP.has(rel) && !rel.startsWith('store/arch/'));
 await store.withLease(async () => {
  progress('이전 시험판 이력 정리 중');
  const old = await store.sub('events').limit(1000).get();
  const keepEvents = new Set(writes.filter(([rel]) => rel.startsWith('store/events/')).map(([rel]) => rel.slice(13)));
  for (const d of old.docs) if (!keepEvents.has(d.id)) await store.sub('events').doc(d.id).delete();
  let done = 0, next = 0;
  const worker = async () => {
   while (next < writes.length) {
    const [rel, data] = writes[next++];
    await store.db.doc(store.base + '/' + rel).set(data);
    done++;
    if (done % 10 === 0 || done === writes.length) progress('기록 복사 중 ' + done + '/' + writes.length);
   }
  };
  await Promise.all(Array.from({length: Math.min(6, writes.length)}, worker));
  progress('기록 헤드 바꾸는 중');
  await store.headRef().set(head);
 });
 await cacheDrop(store.cacheKey());
 return {docs: writes.length + 1, savedAt: head.savedAt || null};
}

// Settings panel: pick the file, copy, reload.
export function installTrialImport(store) {
 let busy = false;
 function build() {
  const g = document.createElement('div');
  g.className = 'set-group'; g.id = 'irohaTrialImportGroup';
  g.innerHTML = '<div class="set-group-title">실제 앱 기록 불러오기</div>'
   + '<p class="backup-note">실제 앱에서 받은 전체 백업 파일을 고르면 그 기록이 시험판에 복사돼요.</p>'
   + '<label class="backup-btn">백업 파일 고르기<input type="file" accept="application/json,.json"></label>'
   + '<p class="backup-status" role="status"></p>';
  const input = g.querySelector('input'), status = g.querySelector('.backup-status');
  const say = (t, warn) => { status.textContent = t; status.classList.toggle('warn', !!warn); };
  input.addEventListener('change', async () => {
   const file = input.files?.[0];
   if (!file || busy) return;
   busy = true; input.disabled = true;
   try {
    const data = await readBackup(file, t => say(t + '…'));
    const r = await copyBackup(store, data, t => say(t + '…'));
    say('불러오기 완료. 문서 ' + r.docs + '개 · 기록 시점 ' + (r.savedAt ? new Date(r.savedAt).toLocaleString('ko-KR') : '-') + '. 화면을 다시 여는 중이에요.');
    setTimeout(() => location.reload(), 400);
   } catch (err) {
    say('불러오지 못했어요: ' + (err?.message || err), true);
    busy = false; input.disabled = false; input.value = '';
   }
  });
  return g;
 }
 function place() {
  const area = document.getElementById('settingsArea');
  if (!area || document.getElementById('irohaTrialImportGroup')) return;
  const backup = document.getElementById('irohaBackupGroup');
  if (backup) backup.after(build()); else area.append(build());
 }
 place();
 let queued = false;
 new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } })
  .observe(document.documentElement, {childList: true, subtree: true});
}
