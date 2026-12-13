
window.IROHA_LEARNING_SCOPE=(()=>{
'use strict';
const key='jp_learning_scope_v1';
let cachedRaw,cachedPreferences;
function preferences(){
const raw=window.IROHA_STORAGE.getItem(key);
if(cachedPreferences&&raw===cachedRaw)return cachedPreferences;
cachedRaw=raw;
cachedPreferences={version:1,katakanaWords:raw===null||JSON.parse(raw).katakanaWords!==false};
return cachedPreferences;
}
function katakanaEnabled(){return preferences().katakanaWords!==false;}
function isKatakanaWord(q){
if(!q||!(q.type==='word'||q.type==='examvocab'||q._qmode==='examvocab'))return false;
const text=String(q.type==='examvocab'||q._qmode==='examvocab'?q.target||q.q||'':q.k||q.q||'')
.normalize('NFKC').replace(/\s+/g,'');
return/\p{Script=Katakana}/u.test(text)&&/^[\p{Script=Katakana}ー・]+$/u.test(text);
}

function allowed(q){return katakanaEnabled()||!isKatakanaWord(q);}
return Object.freeze({key,preferences,katakanaEnabled,isKatakanaWord,allowed});
})();