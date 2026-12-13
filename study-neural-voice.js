/* Compatibility settings for prepared Japanese MP3s. No browser model or inference.
   Only device voice preferences are persisted; no learning state lives here. */
(()=>{'use strict';
 const storage=()=>window.IROHA_SESSION_STORAGE;
 const enabled=()=>storage()?.getItem('jp_neural_voice_v1')==='on';
 const voices=()=>window.IROHA_VOICE_AUDIO?.voices?.()||[];
 const speaker=()=>{const want=storage()?.getItem('jp_neural_speaker_v1'),list=voices().map(v=>v.id);if(!list.length)return want==='jm_kumo'?'jm_kumo':'jf_alpha';return list.includes(want)?want:list[0];};
 const speed=()=>{const n=Number(storage()?.getItem('jp_neural_rate_v1'));return [.8,.9,1,1.1].includes(n)?n:.9;};
 let panel=null;
 const render=()=>{if(!panel)return;const btn=panel.querySelector('#studyNeuralToggle'),sample=panel.querySelector('#studyNeuralSample');
  btn.textContent=enabled()?'켜짐':'꺼짐';
  const list=voices(),select=panel.querySelector('#studyNeuralSpeaker'),label=panel.querySelector('#studyNeuralSpeakerLabel'),one=panel.querySelector('#studyNeuralVoiceName');
  if(list.length&&select.dataset.ids!==list.map(v=>v.id).join('|')){select.replaceChildren(...list.map(v=>{const o=document.createElement('option');o.value=v.id;o.textContent=v.label;return o;}));select.dataset.ids=list.map(v=>v.id).join('|');}
  label.hidden=list.length===1;one.hidden=list.length!==1;one.textContent=list.length===1?'목소리 · '+list[0].label:'';
  const credit=panel.querySelector('#studyNeuralCredit'),c=window.IROHA_VOICE_AUDIO?.credit?.()||'';credit.hidden=!c;credit.textContent=c?'음성 출처 · '+c:'';
  const miss=window.IROHA_VOICE_AUDIO?.missingList?.()||[],mbox=panel.querySelector('#studyNeuralMissing');mbox.hidden=!miss.length;panel.querySelector('#studyNeuralMissingText').textContent=miss.length?'학습 음성이 없어 기기 음성으로 읽은 문장 '+miss.length+'개가 기록됐어요. 목록을 복사해서 Claude에게 보내 주면 다음 음성 만들기에 넣어요.':'';btn.setAttribute('aria-checked',String(enabled()));
  panel.querySelector('#studyNeuralStatus').textContent=enabled()?(voices().length===1?voices()[0].label+' 목소리로 읽어요. ':'준비된 학습 음성으로 읽어요. ')+'청해는 교재 원음과 기존 방식 그대로예요. 혹시 녹음이 없는 문장이 나오면 기기 음성으로 읽고 아래에 기록돼요.':'꺼져 있어서 모든 문장을 기기 음성으로 읽어요.';
  const state=window.IROHA_VOICE_AUDIO?.catalogState?.();
  sample.hidden=!enabled();sample.disabled=sample.dataset.playing==='true'||state==='loading';
  if(sample.dataset.playing!=='true')sample.textContent=state==='loading'?'학습 음성 준비 중…':state==='error'?'음성 목록 다시 불러오기':'학습 음성 들어보기';
  panel.querySelector('#studyNeuralSpeaker').value=speaker();panel.querySelector('#studyNeuralRate').value=String(speed());};
 function mountSettings(root){
  if(!root||root.querySelector('#studyNeuralVoice'))return;
  panel=document.createElement('section');panel.id='studyNeuralVoice';panel.className='study-neural-settings';
  panel.innerHTML='<div class="audio-policy-row"><span><b>일본어 학습 음성</b></span><button type="button" class="audio-switch" role="switch" id="studyNeuralToggle" aria-label="일본어 학습 음성"></button></div><p id="studyNeuralStatus" role="status" aria-live="polite"></p><div class="study-neural-controls"><label for="studyNeuralSpeaker" id="studyNeuralSpeakerLabel">목소리<select id="studyNeuralSpeaker"><option value="jf_alpha">일본어 여성</option><option value="jm_kumo">일본어 남성</option></select></label><span id="studyNeuralVoiceName" class="study-neural-voice-name" hidden></span><label for="studyNeuralRate">읽기 속도<select id="studyNeuralRate"><option value="0.8">0.8배</option><option value="0.9">0.9배</option><option value="1">1.0배</option><option value="1.1">1.1배</option></select></label></div><button id="studyNeuralSample" type="button" class="text-btn">학습 음성 들어보기</button><p id="studyNeuralCredit" class="study-voice-credit" hidden></p><div id="studyNeuralMissing" class="study-voice-missing" hidden><p id="studyNeuralMissingText"></p><button id="studyNeuralMissingCopy" type="button" class="text-btn">문장 목록 복사</button><button id="studyNeuralMissingClear" type="button" class="text-btn">목록 비우기</button></div>';
  const title=root.querySelector(':scope > .set-group-title');title?.after(panel);
  panel.querySelector('#studyNeuralToggle').onclick=()=>{window.app?.stopAllAudio?.();storage()?.setItem('jp_neural_voice_v1',enabled()?'off':'on');if(enabled())void window.IROHA_VOICE_AUDIO?.prepare?.();render();};
  panel.querySelector('#studyNeuralSpeaker').onchange=e=>{window.app?.stopAllAudio?.();storage()?.setItem('jp_neural_speaker_v1',e.target.value);render();};
  panel.querySelector('#studyNeuralRate').onchange=e=>{window.app?.stopAllAudio?.();storage()?.setItem('jp_neural_rate_v1',e.target.value);render();};
  panel.querySelector('#studyNeuralSample').onclick=async()=>{
   const media=window.app?.media,button=panel.querySelector('#studyNeuralSample');if(!media||button.dataset.playing==='true')return;
   if(!window.IROHA_VOICE_AUDIO?.count){await window.IROHA_VOICE_AUDIO?.prepare?.();return;}
   button.dataset.playing='true';button.dataset.result='pending';const started=Date.now();button.textContent='학습 음성 재생 중…';render();
   try{const result=await window.IROHA_VOICE_AUDIO?.play(media,'学校に通います。日本語を勉強しましょう。',speed(),()=>Promise.resolve({ok:false,reason:'unavailable'}),{preview:true});
    button.dataset.result=result?.ok?'ok':result?.reason||'unavailable';button.dataset.elapsedMs=String(Date.now()-started);
    if(result?.ok)window.app?.showToast?.('학습 음성 재생 완료',1800);
    else if(!['stopped','superseded','hidden','navigation'].includes(result?.reason))window.app?.showToast?.('음성을 재생하지 못했어요. 다시 눌러 주세요.',2500);
   }finally{button.dataset.playing='false';button.textContent='학습 음성 들어보기';render();}
  };
  document.addEventListener('study-voice-catalog',render);document.addEventListener('study-voice-missing',render);
  panel.querySelector('#studyNeuralMissingCopy').onclick=async()=>{const list=window.IROHA_VOICE_AUDIO?.missingList?.()||[];const text=list.join('\n');try{await navigator.clipboard.writeText(text);window.app?.showToast?.('문장 '+list.length+'개를 복사했어요',1800);}catch{window.prompt?.('아래 목록을 복사해 주세요',text);}};
  panel.querySelector('#studyNeuralMissingClear').onclick=()=>{window.IROHA_VOICE_AUDIO?.clearMissing?.();render();};
  render();
 }
 window.IROHA_NEURAL_VOICE=Object.freeze({play:()=>null,mountSettings,enabled,speaker,speed});
})();
