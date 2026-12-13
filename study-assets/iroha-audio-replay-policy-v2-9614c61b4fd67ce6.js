
window.IROHA_REPLAY_POLICY=Object.freeze({
 canReplay(source){return !!(source&&typeof source.audioRef==='string'&&document.getElementById(source.audioRef)&&
   Array.isArray(source.choices)&&source.choices.length===4&&
   source.choices.every(choice=>!!String(typeof choice==='string'?choice:(choice?.full||choice?.reading||choice?.text||choice?.tts||'')).trim()));}
});
