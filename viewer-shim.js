/* 보기용 판: Claude 밖에서 시험판 화면을 열어 보기 위한 가짜 저장소.
   기록은 이 브라우저의 localStorage에만 남고, 처음에는 비어 있다. */
(() => {
 const PFX = 'iroha-viewer-db:';
 const mem = new Map();
 try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PFX)) mem.set(k.slice(PFX.length), JSON.parse(localStorage.getItem(k))); } } catch {}
 const clone = v => v === undefined ? v : structuredClone(v);
 const persist = (p, v) => { try { v === undefined ? localStorage.removeItem(PFX + p) : localStorage.setItem(PFX + p, JSON.stringify(v)); } catch {} };
 const watchers = new Map();
 const snapOf = p => ({exists: mem.has(p), id: p.split('/').pop(), data: () => clone(mem.get(p)), metadata: {hasPendingWrites: false}});
 const tell = p => (watchers.get(p) || []).forEach(f => { try { f(snapOf(p)); } catch {} });
 const doc = p => ({
  id: p.split('/').pop(),
  get: async () => snapOf(p),
  set: async d => { mem.set(p, clone(d)); persist(p, d); tell(p); },
  delete: async () => { mem.delete(p); persist(p); tell(p); },
  acquire: async () => ({acquired: true}),
  release: async () => {},
  onSnapshot: f => { const l = watchers.get(p) || []; l.push(f); watchers.set(p, l); setTimeout(() => f(snapOf(p)), 0); return () => watchers.set(p, (watchers.get(p) || []).filter(x => x !== f)); },
  collection: n => coll(p + '/' + n)
 });
 const list = (pre, n) => ({get: async () => ({docs: [...mem.keys()].filter(k => k.startsWith(pre + '/') && !k.slice(pre.length + 1).includes('/')).slice(0, n).map(snapOf)})});
 const coll = pre => ({doc: id => doc(pre + '/' + id), limit: n => list(pre, n), get: list(pre, 1e9).get});
 const db = {doc};
 const user = {id: async () => 'viewer'};
 window.claude = {use: async name => name === 'db' ? db : name === 'user' ? user : null};
})();
