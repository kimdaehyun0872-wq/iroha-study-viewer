(()=>{'use strict';
const diagnostics=[],timing={started:performance.now(),ready:null};window.IROHA_BOOT_DIAGNOSTICS=Object.freeze({events:diagnostics,timing});
let failed=false;
const note=(type,error,filename,line)=>diagnostics.push({type,name:String(error?.name||'Error'),message:String(error?.message||error||'').slice(0,240),filename:String(filename||'').slice(0,240),line:Number(line)||0});
function recovery(error,kind='code'){
if(failed||document.getElementById('iroha-startup-recovery'))return;failed=true;window.IROHA_BOOT_FAILED=true;
note(kind,error);document.getElementById('iroha-boot-guard')?.remove();document.getElementById('studyDbBoot')?.remove();
document.body.classList.add('iroha-recovery');
const panel=document.createElement('section');panel.id='iroha-startup-recovery';panel.setAttribute('role','alert');
const h=document.createElement('h1');h.textContent=kind==='storage'?'학습 기록 저장소에 접근할 수 없어요':'앱 시작을 완료하지 못했어요';
const desc=document.createElement('p');desc.textContent=kind==='storage'?'DB 연결과 브라우저 상태를 확인한 뒤 다시 열어 주세요. 서버의 기존 학습 기록은 유지돼요.':'학습 화면을 준비하지 못했어요. 서버의 학습 기록은 유지돼요. 다시 열어도 문제가 계속되면 오류 정보를 확인해 주세요.';
const code=document.createElement('pre');code.textContent='진단: '+String(error?.name||'Error')+' · '+String(error?.message||'원인을 특정하지 못했어요.').slice(0,240);
const status=document.createElement('p');status.setAttribute('role','status');
const retry=document.createElement('button');retry.type='button';retry.textContent='다시 열기';retry.onclick=()=>location.reload();
const diag=document.createElement('button');diag.type='button';diag.textContent='오류 정보 보기';diag.onclick=()=>{code.textContent=JSON.stringify(diagnostics,null,2)};
panel.append(h,desc,code,retry,diag,status);document.body.append(panel);
}
window.addEventListener('error',event=>{
if(!document.getElementById('iroha-boot-guard')||failed)return;
const masked=!event.error&&/^Script error\.?$/i.test(String(event.message||'').trim());
if(masked){note('masked-script',new Error(event.message),event.filename,event.lineno);event.preventDefault();return;}
note('startup-script',event.error||new Error(event.message),event.filename,event.lineno);
const err=event.error||new Error(event.message);event.preventDefault();recovery(err,err?.name==='SecurityError'?'storage':'code');
});
window.addEventListener('unhandledrejection',event=>{if(!document.getElementById('iroha-boot-guard')||failed)return;note('startup-rejection',event.reason);});
window.addEventListener('load',()=>setTimeout(()=>{
if(!document.getElementById('iroha-boot-guard')||failed)return;
try{const s=window.IROHA_STORAGE?.status?.();if(s?.readFailed){const e=new Error('저장소 읽기 권한이 없어요.');e.name='SecurityError';recovery(e,'storage');return;}
const error=new Error(diagnostics.some(x=>x.type==='masked-script')?'외부 파일 뷰어가 스크립트 오류를 가렸어요. 시작 코드와 파일 열기 방법을 확인해 주세요.':'앱 초기화가 완료되지 않았어요.');error.name='IROHABootError';recovery(error,'code');}
catch(e){recovery(e,e.name==='SecurityError'?'storage':'code')}
},16000),{once:true});
})();