/* Start-up for the kanji card page: same private store, then the unchanged
   card script. The page has no import step; the main app does that. */
import {connect} from './boot.js?v=20261210v';
import {installApi} from './api.js?v=20261206m';
import {installRuntime} from './runtime.js?v=20261210v';

const note = text => { const el = document.getElementById('sync'); if (el) el.textContent = text; };
try {
 note('Claude 저장소 연결 중…');
 const store = await connect();
 store.startEvents().catch(() => {});
 const [state] = await Promise.all([store.load(), store.loadKanji(), store.startEvents()]);
 if (!state) throw Error('먼저 학습 앱에서 기록을 가져와 주세요.');
 store.watchHead();
 window.__studyCloud = store;
 installRuntime();
 installApi(store);
 await import('../study-kanji-cards.js?v=20261209u');
} catch (err) {
 note(err?.message || '학습 기록을 불러오지 못했어요.');
 console.warn('Kanji cloud start failed', err);
}
