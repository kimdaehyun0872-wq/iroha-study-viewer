
/* Track 033: existing 15 recordings were present but not mapped to questions.
   Playback-only fix: no changes to progress, answers, SRS, or stored records. */
window.IROHA_AUDIO_033_BINDING = (() => {
  'use strict';
  const unit = window.app?.exam?.reviewInventory?.().find(row => row.key === 'listening-question033');
  if(!unit || unit.questions.length !== 15) throw new Error('청해 033의 15문제를 확인해 주세요.');
  const refs=[];
  for(const question of unit.questions){
    const number=Number(question.sourceNo || question.id);
    if(!Number.isInteger(number) || number < 1 || number > 15) throw new Error('청해 033 문항 번호 불일치');
    const ref='jpt-audio-033-'+String(number).padStart(2,'0');
    if(!document.getElementById(ref)) throw new Error('청해 033 원음 누락: '+ref);
    question.audioRef=ref;
    question.sourceTrack='033';
    question.sourceType='textbook-exercise-with-recorded-audio';
    refs.push(ref);
  }
  if(new Set(refs).size !== 15) throw new Error('청해 033 음원 중복 연결');
  return Object.freeze({count:refs.length,refs:Object.freeze(refs)});
})();
