/* 2026-12-07: 뜻이 겹치는 단어를 오답 보기로 내지 않는다.
   예) だいぶ(꽤, 상당히) 문제에 結構(꽤·제법)가 오답 보기로 나오면 정답이 두 개가 된다.
   보기 고르기에만 쓰이고, 문항 ID·기록은 건드리지 않는다. */
(()=>{
'use strict';
if(typeof AppController==='undefined'||!window.IROHA_COMMANDS)return;
const proto=AppController.prototype;
if(typeof proto._questionChoicesEquivalent!=='function')return;
const CLUSTERS=[
 ['근처','가까운 곳','동네 주변','이웃 지역','이웃','부근','근방','이 부근','이 근방','곁','바로 곁','가까운 옆','바로 옆','옆','옆집'],
 ['꽤','상당히','제법'],
 ['매우','무척','굉장히','아주'],
 ['요즘','최근','요즈음'],
 ['곧','바로','즉시','곧바로','머지않아'],
 ['조금','잠깐','약간'],
 ['점점','자꾸'],
 ['자다','잠들다'],
 ['살다','거주하다','생활하다'],
 ['휴일','쉬는 날','쉬는 시간'],
 ['밥','식사'],
 ['장소','곳'],
 ['알다','이해하다'],
 ['도착하다','닿다'],
 ['그러면','그럼'],
 ['같이','함께'],
 ['대개','대부분','대략','대체로'],
 ['항상','언제나'],
 ['열심히','열심'],
 ['힘들다','큰일이다'],
 ['되도록','가급적','최대한'],
 ['왠지','어쩐지'],
 ['찾다','조사하다'],
 ['맞다','어울리다','적중하다'],
 ['여유','한가함'],
 ['잘함','능숙함','자신 있음']
];
const hangul=/[가-힣]/u,japanese=/[ぁ-んァ-ヶ一-龯々]/u;
const strip=m=>String(m??'').normalize('NFKC').replace(/<[^>]*>/g,'').replace(/[（(][^()（）]*[)）]/gu,' ');
function tokens(m){
 return new Set(strip(m).split(/[·,，;/、]|\s{2,}|\s*\/\s*/u).map(t=>t.replace(/^~|^～/u,'').trim()).filter(t=>t&&hangul.test(t)));
}
function clusters(m){
 const out=new Set(),list=[...tokens(m)];
 CLUSTERS.forEach((group,i)=>{
  if(list.some(t=>group.includes(t)))out.add(i);
 });
 return out;
}
function synonym(a,b){
 if(!a||!b||!hangul.test(a)||!hangul.test(b)||japanese.test(a)||japanese.test(b))return false;
 const ta=tokens(a),tb=tokens(b);
 for(const t of ta)if(tb.has(t))return true;
 const ca=clusters(a);if(!ca.size)return false;
 for(const c of clusters(b))if(ca.has(c))return true;
 return false;
}
IROHA_COMMANDS.extend(proto,'_questionChoicesEquivalent','feature:141-synonym-choices.js:57',previous=>function(e,t,n=null){
  if(previous.call(this,e,t,n))return true;
 return synonym(String(e??''),String(t??''));
},{name:'',length:2});
// 뜻을 보고 일본어를 고를 때: 뜻이 겹치는 다른 단어를 오답 보기에서 뺀다.
IROHA_COMMANDS.extend(proto,'pickJapaneseDistractors','feature:141-synonym-choices.js:63',previous=>function(e,t,n=3,s={}){
  const meaning=String(s?.source?.m??s?.source?.a??'');
 const list=meaning?(t||[]).filter(row=>!(row&&typeof row==='object'&&synonym(meaning,String(row.m??row.a??'')))):t;
 return previous.call(this,e,list,n,s);
},{name:'',length:2});
window.IROHA_SYNONYM_CHOICES=Object.freeze({synonym,tokens});
})();
