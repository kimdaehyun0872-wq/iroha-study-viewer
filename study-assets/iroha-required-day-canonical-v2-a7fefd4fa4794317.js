
/* Display-only calculation: never writes study history or SRS data. */
window.IROHA_REQUIRED_DAY = Object.freeze({
  compute(summary){
    const clean = part => {
      const assigned=Math.max(0,Math.trunc(Number(part?.assigned)||0));
      const answered=Math.min(assigned,Math.max(0,Math.trunc(Number(part?.answered)||0)));
      return {assigned,answered};
    };
    const review=clean(summary?.word), newlyAdded=clean(summary?.newlyAdded);
    const listening=clean(summary?.exam?.listening), reading=clean(summary?.exam?.reading);
    const exam=clean(summary?.exam);
    const otherExam={assigned:Math.max(0,exam.assigned-listening.assigned-reading.assigned),answered:Math.max(0,exam.answered-listening.answered-reading.answered)};
    otherExam.answered=Math.min(otherExam.assigned,otherExam.answered);
    const requiredTotal=review.assigned+newlyAdded.assigned+exam.assigned;
    const requiredAnswered=Math.min(requiredTotal,review.answered+newlyAdded.answered+exam.answered);
    return {requiredTotal,requiredAnswered,requiredDone:requiredAnswered>=requiredTotal,
      requiredParts:{review,newlyAdded,listening,reading,otherExam}};
  },
  detail(summary){
    const p=summary?.requiredParts || this.compute(summary).requiredParts;
    const rows=[['단어 복습',p.review],['신규 단어',p.newlyAdded],['청해 복습',p.listening],['독해 복습',p.reading],['교재 복습',p.otherExam]];
    return rows.filter(([,part])=>part?.assigned>0).map(([title,part])=>title+' '+part.answered+'/'+part.assigned+' 완료').join(' · ');
  }
});
