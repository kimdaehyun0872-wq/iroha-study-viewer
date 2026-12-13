
(()=>{'use strict';
const app=window.app;
if(!app||window.IROHA_READING_QA_20261119)return;
const overrides={"reading-20261118":{"1":["ここからは じてんしゃでは はしるにくい みちなので、あるいて いきましょう。","ここからは じてんしゃでは はしりにくい みちなので、あるいて いきましょう。"],"2":["あした、しけんが あるのに、いちにちじゅうゲームばかりしてつづけています。","あした、しけんが あるのに、いちにちじゅうゲームばかりしつづけています。"],"3":["やくそくじかんは もう30ぷんも すぎたのに3にんしか あつまりなかった。","やくそくじかんは もう30ぷんも すぎたのに3にんしか あつまらなかった。"],"4":["じゅうようなことなのに わからないんですか。ぜったいに じゅぎょうちゅうは ねらないでください。","じゅうようなことなのに わからないんですか。ぜったいに じゅぎょうちゅうは ねないでください。"],"5":["さいきん、てがみは あまり＿＿＿＿なりました。それは てがみより でんわの ほうが ずっと はやいからです。","さいきん、てがみは あまりかかなくなりました。それは てがみより でんわの ほうが ずっと はやいからです。"],"6":["この あたらしいスマホの＿＿＿＿かたを しっていますか。","この あたらしいスマホのつかいかたを しっていますか。"],"7":["おなかを こわしたので、いまは なにも＿＿＿＿ほうが いい。","おなかを こわしたので、いまは なにもたべないほうが いい。"],"8":["とつぜん、はっしゃのベルが＿＿＿＿だして、びっくりしました。","とつぜん、はっしゃのベルがなりだして、びっくりしました。"]},"listening-expression036":{"2":["A: ほんとうに おせわに なりました。\nB: いいえ、こちらこそ。"],"4":["A: ただいま。\nB: おかえりなさい。"],"5":["A: また あいましょう。\nB: それじゃ、きを つけてね。"],"6":["A: すみません。\nB: だいじょうぶです。"],"8":["A: ごうかくしましたね。おめでとうございます。\nB: ええ、おかげさまで。"],"9":["A: はじめまして。わたしは じんじかの すずきと もうします。\nB: わたしは たむらです。どうぞよろしく おねがいします。"],"10":["A: おひさしぶりですね。\nB: おかわりないですね。"]},"listening-expression037":{"1":["A: ここで しゃしんを とっても いいですか。\nB: はい、いいですよ。"],"2":["A: タバコを すっても いいですか。\nB: いいえ、しつないは だめです。"],"3":["A: おみずを のんでも いいですか。\nB: はい、どうぞ。"],"4":["A: どうぶつえんの さるに えさを やらないでください。\nB: はい、わかりました。"],"5":["A: もんげんは11じまでですから、おくれては いけませんよ。\nB: はい、11じまえまでに かえります。"],"6":["A: この かわで およいでも いいですか。\nB: いいえ、ふかいから およいでは いけません。"],"7":["A: としょかんで ともだちと はなしても いいですか。\nB: いいえ、うるさくしては いけません。"],"8":["A: ここで ケータイを つかっては だめです。\nB: はい、すぐに でんげんを きります。"],"9":["A: もう おなかが いっぱいです。\nB: むりに たべなくても いいですよ。"],"10":["A: この はこの ペンを つかっても いいですか。\nB: はい、じゆうに つかってください。"]}};
const curated={"走る":"はしる","歩いて":"あるいて","行きましょう":"いきましょう","走り":"はしり","明日":"あした","もう30分も":"もう30ぷんも","集まりなかった":"あつまりなかった","集まらなかった":"あつまらなかった","重要な":"じゅうような","分からない":"わからない","絶対に":"ぜったいに","寝らないで":"ねらないで","寝ないで":"ねないで","書かないに":"かかないに","書かなく":"かかなく","書かないで":"かかないで","書かない":"かかない","使う":"つかう","使わ":"つかわ","使い":"つかい","使え":"つかえ","食べた":"たべた","食べない":"たべない","食べなくて":"たべなくて","食べて":"たべて","鳴り":"なり","要り":"いり","売り":"うり","乗り":"のり","会社員":"かいしゃいん","お父さん":"おとうさん","お母さん":"おかあさん","父":"ちち","母":"はは","真面目":"まじめ","平日":"へいじつ","人":"ひと","日本":"にほん","高い":"たかい","交通":"こうつう","自分":"じぶん","家":"いえ","昨日":"きのう","桜":"さくら","有名":"ゆうめい","目黒川":"めぐろがわ","本当に":"ほんとうに","何で":"なにで","地下鉄":"ちかてつ","発車":"はっしゃ","手紙":"てがみ","電源":"でんげん","お腹":"おなか","お皿":"おさら","皿":"さら","箱":"はこ","使い方":"つかいかた","人事課":"じんじか","鈴木":"すずき","田村":"たむら","門限":"もんげん","室内":"しつない","何":"なに／なん","私":"わたし","今日":"きょう","授業":"じゅぎょう","部屋":"へや","一番":"いちばん","一緒":"いっしょ","試験":"しけん","階":"かい／がい","木":"き","家族":"かぞく","何人":"なんにん","授業中":"じゅぎょうちゅう","寿司":"すし","宿題":"しゅくだい","茶碗":"ちゃわん","普通":"ふつう","指":"ゆび","北漢山":"プッカンサン","最近":"さいきん","服":"ふく","開く":"あく／ひらく","週末":"しゅうまつ","毎朝":"まいあさ","日本語":"にほんご","熱":"ねつ","時間":"じかん","通販":"つうはん","話":"はなし","火事":"かじ","兄":"あに","研究室":"けんきゅうしつ","弟":"おとうと","上":"うえ","下":"した","中":"なか／ちゅう","畳":"たたみ","空":"そら","氷":"こおり","紙":"かみ","妹":"いもうと","方":"かた／ほう","去年":"きょねん","口":"くち","先週":"せんしゅう","来週":"らいしゅう","半":"はん","後":"あと","間":"あいだ","冊":"さつ","匹":"ひき","内":"うち","五段":"ごだん","一段":"いちだん","五":"ご","非":"ひ","一":"いち","毎":"まい","読んだ":"よんだ","読んで":"よんで","読み":"よみ","読もう":"よもう","読む":"よむ","見た":"みた","見ます":"みます","見る":"みる","来た":"きた","来て":"きて","来ます":"きます","来ない":"こない","来る":"くる","行こう":"いこう","行きます":"いきます","行く":"いく","行った":"いった","消す":"けす","消した":"けした","消して":"けして","消える":"きえる","開ける":"あける","開いた":"あいた","開かない":"あかない","降った":"ふった","降られた":"ふられた","降る":"ふる","研究":"けんきゅう","伺う":"うかがう","小声":"こごえ","周り":"まわり","時":"とき／じ","週":"しゅう","今":"いま","今週":"こんしゅう","先月":"せんげつ","今月":"こんげつ","来月":"らいげつ","今年":"ことし","来年":"らいねん","行って":"いって","行かせる":"いかせる","行かせたり":"いかせたり","見":"み","見ました":"みました","見よう":"みよう","見られる":"みられる","見られて":"みられて","消":"け","消します":"けします","消さ":"けさ","消さないで":"けさないで","着":"き","着ます":"きます","着ないで":"きないで","降り始めました":"ふりはじめました","降り":"ふり","降られる":"ふられる","降られました":"ふられました","読":"よ","読まなくても":"よまなくても","来い":"こい","来られる":"こられる","来られた":"こられた","来られました":"こられました","来させる":"こさせる","出かけました":"でかけました","閉まっ":"しまっ","閉まった":"しまった","閉まったまま":"しまったまま","開け":"あけ","開けましょうか":"あけましょうか"};
const kanji=/[\u3400-\u9fff々]/u;
const kana=/[ぁ-ゖァ-ヺー]/u;
const invalidReading=/[\u3400-\u9fff々가-힣ㄱ-ㅎㅏ-ㅣ]/u;
const compact=s=>String(s??'').normalize('NFKC').replace(/[\s\u3000]+/g,'');
const comparableReading=s=>compact(s).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const pairs=new Map(),index=new Map(),ambiguous=new Set();
let built=false,repaired=false,scheduled=false,refreshes=0,patched=0,seedCount=0,markupCacheHits=0;
const markupCache=new Map();
const escape=s=>escapeHTML(String(s??''));
function add(surface,reading,force=false){
 surface=String(surface??'').trim();reading=String(reading??'').trim();
 const key=compact(surface),r=comparableReading(reading);
 if(!key||surface===reading||!kanji.test(surface)||!kana.test(r)||invalidReading.test(r)||surface.length>300||reading.length>500)return;
 if(force){pairs.set(key,{surface,reading,force:true});ambiguous.delete(key);return;}
 if(ambiguous.has(key))return;
 const previous=pairs.get(key);
 if(previous&&!previous.force&&comparableReading(previous.reading)!==r){pairs.delete(key);ambiguous.add(key);return;}
 if(!previous)pairs.set(key,{surface,reading,force:false});
}
function repairReadings(){
 if(repaired)return;
 // Restore data that was accidentally saved with the Japanese writing repeated
 // in the pronunciation field. This only repairs pronunciation; it never changes questions/answers.
 for(const unit of app.exam?.reviewInventory?.()||[]){
  const unitFix=overrides[unit.key]||{};
  for(const q of unit.questions||[]){
   const fix=unitFix[q.id];
   if(fix){q.reading=fix[0];if(fix[1])q.studyReading=fix[1];}
   if(unit.key==='reading-20261118'){
    for(const c of q.choices||[])if(curated[c.full]&&(!c.reading||invalidReading.test(c.reading)))c.reading=curated[c.full];
    for(const a of q.answers||[])if(Array.isArray(a)&&curated[a[0]]&&(!a[1]||invalidReading.test(a[1])))a[1]=curated[a[0]];
   }
  }
 }
 repaired=true;
}
function compileReadings(){
 if(built)return;
 repairReadings();
 Object.entries(curated).forEach(([s,r])=>add(s,r,true));
 // Word cards, textbook vocabulary and example sentences.
 const core=typeof IROHA_IDENTITY!=='undefined'?IROHA_IDENTITY:null;
 const coreItems=core?.allCoreItems?.()||[];
 for(const q of [...coreItems,...(app._rbCombinedWords?.()||[])]){
  add(q.q||q.k,q.h||q.reading);
  add(q.raw?.ex_j,q.raw?.ex_h);
  add(q.raw?.raw?.ex_j,q.raw?.raw?.ex_h);
 }
 // Textbook questions, all choices, answers and explanations with explicit kana readings.
 for(const unit of app.exam?.reviewInventory?.()||[])for(const q of unit.questions||[]){
  add(q.full,q.reading);add(q.studyFull,q.studyReading);
  for(const c of q.choices||[]){add(c.full||c.text,c.reading);for(const part of c.displayParts||[])add(part.text,part.reading);}
  for(const a of q.answers||[])if(Array.isArray(a))add(a[0],a[1]);
  for(const [i,seg] of (q.segments||[]).entries())add(typeof seg==='string'?seg:seg?.text,q.segmentReadings?.[i]);
 }
 // Include full dialogue scripts (the prior repair omitted these).
 if(typeof CoreDB!=='undefined')for(const dialog of CoreDB.dialogue||[])for(const line of dialog.lines||[])add(line.j,line.h);
 for(const row of app.exam?.speechRows?.()||[])add(row.full,row.reading);
 for(const [s,r] of Object.entries(window.IROHA_EXAM_FEEDBACK_READINGS||{}))add(s,r);
 // Safely extract word-level readings from already aligned, explicitly supplied sentences.
 const tmpl=document.createElement('template');
 const seed=[...pairs.values()];
 for(const item of seed){
  if(!kanji.test(item.surface)||!kana.test(item.reading))continue;
  let html;try{html=furigana(item.surface,item.reading)}catch{continue;}
  if(!html.includes('<ruby'))continue;
  tmpl.innerHTML=html;
  for(const ruby of tmpl.content.querySelectorAll('ruby')){
   const base=[...ruby.childNodes].filter(x=>x.nodeType===Node.TEXT_NODE).map(x=>x.textContent).join('');
   const rt=ruby.querySelector('rt')?.textContent||'';
   if(base&&rt&&rt.indexOf('／')<0)add(base,rt);
  }
 }
 seedCount=pairs.size;
 for(const item of pairs.values()){
  const first=item.surface[0];if(!index.has(first))index.set(first,[]);
  index.get(first).push(item);
 }
 for(const entries of index.values())entries.sort((a,b)=>b.surface.length-a.surface.length);
 built=true;
}
function render(surface,reading){
 let html;try{html=furigana(surface,reading)}catch{return null;}
 if(!html?.includes('<ruby'))return null;
 const check=document.createElement('template');check.innerHTML=html;
 check.content.querySelectorAll('ruby').forEach(node=>node.remove());
 if(kanji.test(check.content.textContent||''))return null;
 return html.replace(/<ruby(?=>)/g,'<ruby class="iroha-auto-reading"');
}
function buildMarkup(text){
 compileReadings();
 const str=String(text??'');if(!kanji.test(str))return null;
 if(markupCache.has(str)){markupCacheHits++;return markupCache.get(str);}
 const result=computeMarkup(str);
 if(str.length<=600){if(markupCache.size>=512)markupCache.delete(markupCache.keys().next().value);markupCache.set(str,result);}
 return result;
}
function computeMarkup(str){
 const exact=pairs.get(compact(str));
 if(exact){const result=render(str,exact.reading);if(result)return result;}
 let html='',changed=false;
 for(let i=0;i<str.length;){
  const candidates=index.get(str[i])||[];
  let selected=null,result=null;
  for(const item of candidates){
   if(!str.startsWith(item.surface,i))continue;
   const end=i+item.surface.length;
   if(kanji.test(item.surface.at(-1)||'')&&kanji.test(str[end]||''))continue;
   if(i>0&&kanji.test(str[i-1]||'')&&kanji.test(item.surface[0]||''))continue;
   const candidate=render(item.surface,item.reading);
   if(candidate){selected=item;result=candidate;break;}
  }
  if(!selected){html+=escape(str[i]);i++;continue;}
  html+=result;changed=true;i+=selected.surface.length;
 }
 return changed?html:null;
}
const excluded='ruby,rt,rp,script,style,textarea,code,pre,select,[contenteditable="true"],[data-answer-concealed],[data-invalid-spelling],[data-word-answer-written],[data-explicit-answer-reading],.iroha-reading-result-note,.kr-word,.kt-card .kr-word,.hint-mask,.reading-hidden,.reading-test-hidden';
const roots=[
 '#screen-study #qMainText','#screen-study #qSubMean','#screen-study #answerArea',
 '#screen-study #optContainer','#screen-study .word-review-card',
 '#screen-exam #examView','#screen-evening .exam-section-title','#screen-evening .exam-question-card','#screen-listening #listenScriptJa','#screen-listening #listenOptions',
 '#screen-library #libBody','#screen-library #grammarCards','#screen-library .chat-thread',
 '#screen-evening .transfer-lesson',
 '.transfer-line p','.exam-example-jp','.exam-vocab-word','.exam-vocab-book-ja','.reading-rules .rule-jp','.reading-rules .rule-example','.word-review-prompt .q-main','.lib-vocab-word','.lib-sentence-ja','.chat-ja','.gm-jp','.writing-prompt .jp',
 '.modal-overlay[style*="flex"] .modal-content',
 ].join(',');
function eligible(node){
 const parent=node.parentElement;
 if(!parent||!node.isConnected||parent.closest(excluded)||parent.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
 const screen=parent.closest('.screen');if(screen&&!screen.classList.contains('active'))return false;
 if(screen?.id==='screen-study'&&(screen.classList.contains('iroha-reading-review')&&!app.state?._answerReady||isStudyReadingTestPending(app))&&parent.closest('#qMainText'))return false;
 if(app.mockState)return false;
 return true;
}
function syncState(){
 const on=!!app.furiOn&&!app.mockState;
 document.documentElement.classList.toggle('iroha-readings-on',on);
 document.documentElement.classList.toggle('iroha-readings-off',!on);
 return on;
}
function refresh(){
 refreshes++;
 if(app.mockState)return 0;
 // Prepare ruby on render so the visibility toggle does not change line layout.
 const screen=document.querySelector('.screen.active');
 const targets=[
  ...(screen?.querySelectorAll(roots)||[]),
  ...document.querySelectorAll('.modal-overlay[style*="flex"] .modal-content')
 ];
 if(!targets.length)return 0;
 const targetSet=new Set(targets);
 const distinct=targets.filter(x=>{for(let p=x.parentElement;p;p=p.parentElement)if(targetSet.has(p))return false;return true;});
 let changed=0;
 for(const target of distinct){
  const tw=document.createTreeWalker(target,NodeFilter.SHOW_TEXT,{acceptNode(n){return eligible(n)&&kanji.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  const pending=[];while(tw.nextNode())pending.push(tw.currentNode);
  for(const n of pending){
   if(!n.isConnected)continue;
   const markup=buildMarkup(n.data);
   if(!markup)continue;
   const template=document.createElement('template');template.innerHTML=markup;
   n.replaceWith(template.content);changed++;
  }
 }
 patched+=changed;
 return changed;
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;try{refresh()}catch(e){console.warn('읽는 법 일괄 처리',e)}});}
function audit(){
 compileReadings();
 const screen=document.querySelector('.screen.active');
 let count=0;const examples=[];
 if(screen)for(const root of screen.querySelectorAll(roots)){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){return eligible(n)&&kanji.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  while(tw.nextNode()){const s=tw.currentNode.textContent;if(s.trim()){count++;if(examples.length<20)examples.push(s.trim().slice(0,80));}}
 }
 return Object.freeze({uncoveredTextNodes:count,examples,screen:screen?.id||null});
}
// Watch dynamically inserted practice questions and results, not just page transitions.
IROHA_APP_WATCH.add('reading-consistency-20261119',records=>{
 const relevant=records.filter(record=>{
  const el=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
  if(el?.closest?.('ruby,rt,rp,style,script'))return false;
  return (record.type==='childList'&&record.addedNodes.length)||(record.type==='attributes'&&['class','hidden','aria-hidden'].includes(record.attributeName));
 });
 if(IROHA_APP_WATCH.affectsActive(relevant))schedule();
});
if(typeof IROHA_COMMANDS!=='undefined'&&typeof app.toggleFurigana==='function')IROHA_FURIGANA_TOGGLE.after('reading-consistency',()=>{syncState();});
IROHA_COMMANDS.extend(app,'syncFuriganaUI','furigana-consistency-20261119:syncFuriganaUI',previous=>function(){
 const result=previous.apply(this,arguments);
 syncState();return result;
},{name:'',length:0});
IROHA_SCREEN_HOOKS.add('furigana-consistency-20261119',{after(){syncState();schedule();}});
syncState();schedule();
window.IROHA_READING_QA_20261119=Object.freeze({version:'3.0.0',refresh,schedule,audit,stats:()=>Object.freeze({indexed:built,indexEntries:seedCount,ambiguous:ambiguous.size,patchedTextNodes:patched,refreshes,markupCacheHits,markupCacheSize:markupCache.size})});
})();
