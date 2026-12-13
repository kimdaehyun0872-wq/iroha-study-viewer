/* Page-level adapters for hosting inside a Claude artifact.
   1. Prepared voice clips live in 1.5 MB packs; play a clip from its pack.
   2. Old absolute paths (/audio/..., /study-photos/...) become relative. */
const KNOWN = /^\/(?:audio\/|study-photos\/|study-assets\/|study[\w.-]*\.(?:js|css|html|json))/;
const fix = value => typeof value === 'string' && KNOWN.test(value) ? '.' + value : value;

function patchProperty(proto, name) {
 const d = Object.getOwnPropertyDescriptor(proto, name);
 if (!d?.set) return;
 Object.defineProperty(proto, name, {...d, set(v) { d.set.call(this, fix(v)); }});
}

let installed = false;
export function installRuntime() {
 if (installed) return;
 installed = true;
 patchProperty(HTMLMediaElement.prototype, 'src');
 patchProperty(HTMLImageElement.prototype, 'src');
 patchProperty(HTMLScriptElement.prototype, 'src');
 patchProperty(HTMLLinkElement.prototype, 'href');
 patchProperty(HTMLSourceElement.prototype, 'src');
 const setAttribute = Element.prototype.setAttribute;
 Element.prototype.setAttribute = function (name, value) {
  return setAttribute.call(this, name, (name === 'src' || name === 'href') ? fix(value) : value);
 };
 const sweep = node => {
  if (node.nodeType !== 1) return;
  for (const el of [node, ...node.querySelectorAll('[src],[href]')]) {
   for (const attr of ['src', 'href']) {
    const v = el.getAttribute?.(attr);
    if (v && KNOWN.test(v)) setAttribute.call(el, attr, '.' + v);
   }
  }
 };
 new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) sweep(n); })
  .observe(document, {childList: true, subtree: true});

 window.IROHA_CLAUDE_VOICE = voice;
 window.IROHA_CLAUDE_AUDIO = audio;
}

// ---- prepared voice from packs ----
let indexPromise = null;
const packs = new Map(), blobs = new Map();
let rangeWorks = null;
function index() {
 indexPromise ||= fetch(new URL('../voice/voice-index.json?v=vv29-20261210a', import.meta.url)).then(r => r.json());
 return indexPromise;
}
async function pack(name, dir = '../voice/') {
 const key = dir + name;
 if (!packs.has(key)) packs.set(key, fetch(new URL(dir + name, import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { packs.delete(key); throw e; }));
 return packs.get(key);
}
const bytes = (name, offset, length) => bytesFrom('../voice/', name, offset, length);
async function bytesFrom(dir, name, offset, length) {
 if (packs.has(dir + name)) return (await pack(name, dir)).slice(offset, offset + length);
 if (rangeWorks !== false) {
  try {
   const r = await fetch(new URL(dir + name, import.meta.url), {headers: {Range: 'bytes=' + offset + '-' + (offset + length - 1)}});
   if (r.status === 206) { const b = await r.arrayBuffer(); if (b.byteLength === length) { rangeWorks = true; return b; } }
   rangeWorks = false;
  } catch { rangeWorks = false; }
 }
 return (await pack(name, dir)).slice(offset, offset + length);
}
const voice = {
 async blobUrl(url) {
  if (blobs.has(url)) return blobs.get(url);
  const entry = (await index())[url];
  if (!entry) throw Error('voice clip not packed');
  const [name, offset, length] = entry;
  const objectUrl = URL.createObjectURL(new Blob([await bytes(name, offset, length)], {type: 'audio/mpeg'}));
  blobs.set(url, objectUrl);
  if (blobs.size > 300) { const [oldest, old] = blobs.entries().next().value; blobs.delete(oldest); URL.revokeObjectURL(old); }
  return objectUrl;
 },
};

// ---- listening recordings from packs ----
let audioIndex = null;
const audioBlobs = new Map();
const audio = {
 ready: url => audioBlobs.has(url),
 url: url => audioBlobs.get(url) || null,
 async load(url) {
  if (audioBlobs.has(url)) return audioBlobs.get(url);
  audioIndex ||= fetch(new URL('../apack/audio-index.json', import.meta.url)).then(r => r.json());
  const entry = (await audioIndex)[url];
  if (!entry) throw Error('recording not packed');
  const [name, offset, length] = entry;
  const objectUrl = URL.createObjectURL(new Blob([await bytesFrom('../apack/', name, offset, length)], {type: 'audio/mpeg'}));
  audioBlobs.set(url, objectUrl);
  if (audioBlobs.size > 60) { const [k, v] = audioBlobs.entries().next().value; audioBlobs.delete(k); URL.revokeObjectURL(v); }
  return objectUrl;
 },
};
