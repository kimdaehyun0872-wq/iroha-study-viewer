
IROHA_COMMANDS.extend(window.app,'renderZenHome','startup:record-confirm',previous=>function(){
if(window.IROHA_STARTUP_RECORDS.pending())return;
return(previous.apply(this,arguments));
},{name:"",length:0});
function finishIrohaStartup(){
setTimeout(()=>{
const failed=error=>window.dispatchEvent(new ErrorEvent('error',{error,message:error.message}));
try{
window.IROHA_HOME_BOOT_PENDING=false;
window.app.renderZenHome();
window.IROHA_HOME_BOOT_PENDING=true;
queueMicrotask(()=>{
try{
window.IROHA_HOME_BOOT_PENDING=false;
document.dispatchEvent(new Event('iroha-home-updated'));
window.IROHA_SHARED_UI?.refresh();
window.IROHA_APP_WATCH.flush();
requestAnimationFrame(()=>{
try{
const status=window.IROHA_STORAGE.status();
if(status.readFailed||status.conflict)throw Object.assign(new Error('학습 기록의 저장 상태를 확인한 뒤 다시 열어 주세요.'),{name:status.readFailed?'SecurityError':'IROHAConflictError'});
window.IROHA_PREPARE_STARTUP();
document.getElementById('iroha-boot-guard')?.remove();
document.getElementById('studyDbBoot')?.remove();
performance.mark('study-home-ready');
window.IROHA_BOOT_DIAGNOSTICS.timing.ready=performance.now();
window.IROHA_VOICE_AUDIO?.warm?.();
}catch(error){failed(error);}
});
}catch(error){failed(error);}
});
}catch(error){failed(error);}
},0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',finishIrohaStartup,{once:true});else finishIrohaStartup();