(()=>{'use strict';
const preserved=['jp_issue_marks_v1','jp_weak_focus_v1','jp_writing_daily_v1','jp_writing_practice_v2','jp_writing_wrong_session_v1','jp_transfer_learning_v1','jp_feature_visibility_v1',
 'jp_kanji_reading_v1','jp_kanji_bridge_v1','jp_kanji_vocab_relearn_v1'];
for(const key of preserved)IROHA_BACKUP_JSON_KEYS.add(key);
IROHA_BACKUP_VALIDATION.add('retired-learning-records',snapshot=>{
 for(const key of preserved){if(!Object.hasOwn(snapshot,key))continue;try{JSON.parse(snapshot[key]);}catch{throw Error('기존 학습 기록 형식을 확인해 주세요: '+key);}}
 return snapshot;
});
})();