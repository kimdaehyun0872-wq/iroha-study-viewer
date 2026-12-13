// Materialized per-day plans derived from canonical app records. Existing
// days remain available after the app rolls over the daily snapshot.
const read=(snapshot,key)=>{try{return JSON.parse(snapshot[key]||'null')}catch{return null}};
const ids=v=>Array.isArray(v)?[...new Set(v.filter(k=>typeof k==='string'&&k.length>0&&k.length<=4096))]:[];
const date=v=>typeof v==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(v)?v.replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/,(_,y,m,d)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')):null;
export function projectDayPlans(snapshot){
 const out=[];
 function add(day,area,assigned,completed){
  day=date(day);if(!day)return;
  const a=ids(assigned),keys=new Set(a),c=ids(completed).filter(k=>keys.has(k));
  out.push([day,area,JSON.stringify(a),JSON.stringify(c)]);
 }
 const w=read(snapshot,'jp_rebuild_daily_plan_v1');
 if(w?.dailyReviewCapVersion==='fixed40-v1'){
  add(w.date,'word',w.reviewKeys,w.reviewAnswered);
  add(w.date,'new-word',w.newKeys,w.newAnswered);
 }
 const master=read(snapshot,'jp_mastered_word_check_v1');
 if(master?.balanceVersion>=4){add(master.date,'mastered',master.baseKeys||master.keys,master.answered);if(master.extraKeys)add(master.date,'mastered-extra',master.extraKeys,master.answered);}
 const exam=read(snapshot,'jp_fixed_exam_plan_v1');
 if(exam?.sections)for(const [section,p] of Object.entries(exam.sections)){
  if(!['listening','reading'].includes(section)||!p?.keys)continue;
  const completed=ids(p.completed);
  add(exam.date,section,p.keys,completed);
 }
 const kanji=read(snapshot,'jp_kanji_reading_v1')?.daily;
 if(kanji?.fixedPlan)add(kanji.date,'kanji',kanji.fixedPlan.keys,Object.keys(kanji.answers||{}));
 if(kanji?.fixedExtraPlan)add(kanji.date,'kanji-extra',kanji.fixedExtraPlan.keys,Object.keys(kanji.answers||{}));
 const wrong=read(snapshot,'jp_evening_errors_v1');
 if(wrong?.fixedDayPlan)add(wrong.fixedDayPlan.day,'wrong',wrong.fixedDayPlan.keys,wrong.fixedDayPlan.keys.filter(k=>wrong.records?.[k]?.checkedDay===wrong.fixedDayPlan.day||wrong.records?.[k]?.status==='done'));
 return out;
}
