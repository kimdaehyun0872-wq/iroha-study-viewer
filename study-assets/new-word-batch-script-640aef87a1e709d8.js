
(()=>{'use strict';
const $=id=>document.getElementById(id);
IROHA_COMPLETE_HOOKS.add("module-12:showCompleteScreen:1",function(){
const result=undefined;
if(this.state.sessionKind!=='dailynew')return result;
const plan=this._rbEnsurePlan(),left=plan.newKeys.filter(key=>!this.hasWordStudyRecord(key)).length,done=plan.newKeys.length-left;
$('completeTitle').textContent=left?'신규 단어 학습 종료':'신규 단어 첫 학습 완료';
$('completeSub').textContent=`이번 학습 ${this.state.queue.length}개를 확인했어요. 전체 ${plan.newKeys.length}개 중 ${done}개 완료 · ${left}개 남음.`+(left?' 남은 신규 단어는 오늘 화면에서 이어서 학습할 수 있어요.':' 기억 상태는 복습에서 계속 갱신돼요.');
return result;
});
})();