
window.IROHA_FURIGANA_MODES=(()=>{
'use strict';
const app=window.app,store=IROHA_STORAGE,key='jp_furigana_modes_v1',names={study:'단어·문장 학습',exam:'실전 교재',library:'자료실'};
const globalOn=()=>store.getItem('jp_furi')!=='off';
function defaults(){const on=globalOn();return{version:1,enabled:false,modes:{study:on,exam:on,library:on}};}
function validate(value){
if(!value||value.version!==1||typeof value.enabled!=='boolean'||!value.modes||Array.isArray(value.modes)||Object.keys(value.modes).length!==3||Object.keys(names).some(mode=>typeof value.modes[mode]!=='boolean'))throw new Error('학습 종류별 읽는 법 표시 설정을 확인해 주세요.');
return value;
}
function read(){const raw=store.getItem(key);return raw===null?defaults():validate(JSON.parse(raw));}
let warned=false;
function safeRead(){try{return read()}catch(error){if(!warned){warned=true;app.showToast(error.message,3000)}return defaults()}}
function mode(){return({'screen-study':'study','screen-evening':'study','screen-exam':'exam','screen-library':'library'})[document.querySelector('.screen.active')?.id]||null;}
function apply(){const prefs=safeRead();if(prefs.enabled&&!app.mockState)app.furiOn=mode()?prefs.modes[mode()]:globalOn();}
function refreshReadings(){IROHA_LEARNING_AUDIT.refreshFurigana();window.IROHA_EXAM_FEEDBACK_FURIGANA?.refresh();window.IROHA_FURIGANA_REPAIR?.refresh();}
const section=document.createElement('section');section.id='furiganaModeSettings';section.className='feature-furigana-modes';
section.innerHTML='<h3>읽는 법 표시</h3><label class="feature-mode-enable"><input id="furiganaModeEnabled" type="checkbox">학습 종류별 표시 상태 기억</label><div class="feature-mode-options"></div>';
const enabled=section.querySelector('#furiganaModeEnabled'),options=section.querySelector('.feature-mode-options');
for(const[mode,label]of Object.entries(names)){const row=document.createElement('label'),select=document.createElement('select');row.append(document.createTextNode(label));select.dataset.mode=mode;select.setAttribute('aria-label',label+' 읽는 법 표시');select.innerHTML='<option value="on">켜짐</option><option value="off">꺼짐</option>';select.onchange=()=>change(prefs=>{prefs.modes[mode]=select.value==='on'});row.append(select);options.append(row);}
function render(){const prefs=safeRead();enabled.checked=prefs.enabled;for(const select of options.querySelectorAll('select')){select.disabled=!prefs.enabled;select.value=prefs.modes[select.dataset.mode]?'on':'off';}}
function change(update){try{const prefs=read();update(prefs);store.setItem(key,JSON.stringify(validate(prefs)));app.furiOn=globalOn();apply();app.syncFuriganaUI();refreshReadings()}catch(error){app.showToast(error.message,3000)}render();}
enabled.onchange=()=>change(prefs=>{prefs.enabled=enabled.checked});
document.getElementById('iroha-settings-panel-audio').append(section);
IROHA_COMMANDS.extend(app,'syncFuriganaUI','furigana-modes:sync',previous=>function(){
apply();return(previous.apply(this,arguments))},{name:"",length:0});
IROHA_SCREEN_HOOKS.add('furigana-modes',{after(){apply();app.syncFuriganaUI();refreshReadings();render();}});
IROHA_COMMANDS.extend(app,'toggleFurigana','furigana-modes:toggle',previous=>function(){
const prefs=safeRead(),current=mode();
if(!prefs.enabled||!current)return(previous.apply(this,arguments));
if(this.mockState){this.showToast('JPT형 진단 중에는 읽는 법을 가려요');return false;}
prefs.modes[current]=!this.furiOn;
try{store.setItem(key,JSON.stringify(validate(prefs)))}catch{this.showToast('읽는 법 표시 설정을 저장하지 못했어요.');return false;}
apply();this.syncFuriganaUI();render();
if(this.furiOn&&document.getElementById('screen-study')?.classList.contains('iroha-reading-review')&&!this.state._answerReady)this.showToast('읽기 테스트는 정답 확인 전까지 읽는 법을 숨겨요.');
return true;
},{name:"",length:0});
IROHA_BACKUP_JSON_KEYS.add(key);
IROHA_BACKUP_VALIDATION.add('furigana-modes',snapshot=>{if(Object.hasOwn(snapshot,key))validate(JSON.parse(snapshot[key]));return snapshot;});
IROHA_RESUME.add('furigana-modes',()=>{apply();app.syncFuriganaUI();refreshReadings();render()});
apply();app.syncFuriganaUI();render();
return Object.freeze({key,read,validate,mode,refresh:render});
})();