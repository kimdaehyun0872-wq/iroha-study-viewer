
(()=>{
'use strict';
const app=window.app,policy=IROHA_LEARNING_SCOPE,storage=IROHA_STORAGE;
const group=document.querySelector('#settingsArea > .set-group');
const controls=[
{field:'katakanaWords',id:'katakanaWordsSetting',label:'카타카나 단어 출제',enabled:policy.katakanaEnabled},
];
let previousRow=group.querySelector('.set-group-title');
for(const control of controls){
const row=document.createElement('div');
row.className='audio-policy-row';
row.innerHTML='<span><b>'+control.label+'</b>'+(control.description?'<small>'+control.description+'</small>':'')+'</span><button id="'+control.id+'" class="audio-switch" type="button" role="switch" aria-checked="true"></button>';
previousRow.after(row);
previousRow=row;
control.button=row.querySelector('button');
control.button.onclick=()=>{
if(storage.status().unsaved)return app.showToast('미저장 기록을 먼저 다시 저장해 주세요.');
try{
storage.setItem(policy.key,JSON.stringify({...policy.preferences(),[control.field]:!control.enabled()}));
app.stopAllAudio();
app.renderZenHome();
refresh();
}catch(error){refresh();app.showToast('설정을 저장하지 못했어요. '+error.message,3000);}
};
}
function refresh(){
for(const control of controls){
const enabled=control.enabled(),button=control.button;
button.setAttribute('aria-checked',String(enabled));
button.setAttribute('aria-label',control.label+' '+(enabled?'켜짐':'꺼짐'));
button.textContent=enabled?'켜짐':'꺼짐';
}
}
const reviewWord=app._rbIsReviewWord;
(IROHA_COMMANDS.register(app,"_rbIsReviewWord","feature:034-learning-scope-ui.js:321",function(q){
return policy.allowed(q)&&(reviewWord.apply(this,arguments));},undefined,{name:"",length:1}));
const wrongItems=app.getReviewableWrongNoteItems;
(IROHA_COMMANDS.register(app,"getReviewableWrongNoteItems","feature:034-learning-scope-ui.js:323",function(){
return(wrongItems.apply(this,arguments)).filter(policy.allowed);},undefined,{name:"",length:0}));
IROHA_QUESTION_HOOKS.add('learning-scope',{before(){
while(this.state.queue?.[this.state.idx]&&!policy.allowed(this.state.queue[this.state.idx]))this.state.idx++;
}});
IROHA_GRADE_HOOKS.add("learning-scope",{around(next,args){
if(!policy.allowed(this.state.queue?.[this.state.idx])){
this.loadQuestion();
return false;
}
return(next(args));
}});
IROHA_BACKUP_JSON_KEYS.add(policy.key);
IROHA_BACKUP_VALIDATION.add('learning-scope',snapshot=>{
if(Object.hasOwn(snapshot,policy.key)){
const value=JSON.parse(snapshot[policy.key]);
if(!value||value.version!==1||
(Object.hasOwn(value,'katakanaWords')&&typeof value.katakanaWords!=='boolean')){
throw new Error('학습 범위 설정의 형식이 올바르지 않아요.');
}
}
return snapshot;
});
document.addEventListener('iroha-home-updated',refresh);
IROHA_RESUME.add('learning-scope',refresh);
refresh();
})();
(()=>{'use strict';
 const key='jp_feature_visibility_v1';IROHA_BACKUP_JSON_KEYS.add(key);
 IROHA_BACKUP_VALIDATION.add('retired-visibility',snapshot=>{if(Object.hasOwn(snapshot,key))JSON.parse(snapshot[key]);return snapshot;});
 const materials=document.getElementById('studyMaterialsDetails');if(materials)materials.hidden=false;
})();