// Stable key policy and identical canonical fingerprint on both devices.
const EXCLUDED=new Set(['jp_neural_voice_v1','jp_neural_speaker_v1','jp_neural_rate_v1','jp_voice_uri','jp_auto_tts','jp_feedback_sound','jp_exam_tts_rate_v1','jp_listen_rate','jp_settings_panel_v1','jp_ui_sections_v1','jp_home_optional_open_v1','jp_last_backup_v1']);
export const syncKey=k=>/^jp_[a-zA-Z0-9_-]+$/.test(k)&&!k.startsWith('jp_restore_probe_')&&!EXCLUDED.has(k);
export const syncedSnapshot=raw=>Object.fromEntries(Object.entries(raw).filter(([key,value])=>syncKey(key)&&typeof value==='string'));
export const canonical=raw=>JSON.stringify(Object.keys(raw).sort().map(k=>[k,raw[k]]));
export async function fingerprint(raw){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(raw)));return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')}
export const sameSnapshot=(a,b)=>canonical(a)===canonical(b);
// Delta encoding between a fetched DB snapshot and its transient working copy.
export {makeDelta,applyDelta,validateDelta} from './study-sync-delta.js';
