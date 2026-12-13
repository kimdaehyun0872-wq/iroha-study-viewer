
window.IROHA_COMPLETE_SENTENCE_RUBY=(()=>{'use strict';
const own=(value)=>String(value??'');
const escape=(value)=>escapeHTML(own(value));
const kanji=/[\u3400-\u9fff々]/u;
function fallback(source,labelFirst,concealReading){
return(source.segments||[]).map((part,i)=>{
const raw=typeof part==='string'?part:part.text||part.t||'';
const reading=source.segmentReadings?.[i]||'';
const html=concealReading&&typeof part!=='string'?'<span data-answer-concealed="reading">'+escape(raw)+'</span>':reading?furigana(raw,reading):escape(raw);
if(typeof part==='string')return html;
if(part.wholeSentence===true)return'<u class="reading-sentence-target" data-question-emphasis="cue" data-reading-kind="whole" lang="ja">'+html+'</u>';
const label=part.label?'<b>'+escape(part.label)+'</b>':'';
const under='<u data-question-emphasis="cue" lang="ja">'+html+'</u>';
return'<span class="reading-segment"'+(label?' data-reading-label="'+escape(part.label)+'"':'')+'>'+label+under+'</span>';
}).join('');
}
function render(source,labelFirst=false,concealReading=false){
if(!Array.isArray(source?.segments)||!source.segments.length)return furigana(source?.full||'',source?.reading||'');
const segments=source.segments;
const surface=segments.map(p=>typeof p==='string'?p:p.text||p.t||'').join('');
let written='',reading='';
if(surface===source.full){written=own(source.full);reading=own(source.reading)}
else if(surface===source.studyFull){written=own(source.studyFull);reading=own(source.studyReading)}
else return fallback(source,labelFirst,concealReading);
if(!reading||!kanji.test(written))return fallback(source,labelFirst,concealReading);
const complete=furigana(written,reading);
if(!complete.includes('<ruby'))return fallback(source,labelFirst,concealReading);
const template=document.createElement('template');template.innerHTML=complete;
const tokens=[];
for(const node of template.content.childNodes){
if(node.nodeType===Node.TEXT_NODE){
const text=node.textContent||'';
for(let i=0;i<text.length;i++)tokens.push({plain:text[i],html:escape(text[i])});
}else if(node.nodeType===Node.ELEMENT_NODE&&node.tagName==='RUBY'){
const plain=Array.from(node.childNodes).filter(child=>!(child.nodeType===Node.ELEMENT_NODE&&['RT','RP'].includes(child.tagName))).map(child=>child.textContent||'').join('');
tokens.push({plain,html:node.outerHTML});
}else return fallback(source,labelFirst,concealReading);
}
let cursor=0,index=0,result='';
for(const segment of segments){
const word=typeof segment==='string'?segment:segment.text||segment.t||'';
const end=cursor+word.length;
let portion='';
while(cursor<end){
const token=tokens[index++];
if(!token||!token.plain||cursor+token.plain.length>end)return fallback(source,labelFirst,concealReading);
portion+=token.html;cursor+=token.plain.length;
}
if(typeof segment==='string')result+=portion;
else{
if(concealReading)portion='<span data-answer-concealed="reading">'+escape(word)+'</span>';
if(segment.wholeSentence===true){result+='<u class="reading-sentence-target" data-question-emphasis="cue" data-reading-kind="whole" lang="ja">'+portion+'</u>';continue;}
const label=segment.label?'<b>'+escape(segment.label)+'</b>':'';
const under='<u data-question-emphasis="cue" lang="ja">'+portion+'</u>';
result+='<span class="reading-segment"'+(label?' data-reading-label="'+escape(segment.label)+'"':'')+'>'+label+under+'</span>';
}
}
if(cursor!==written.length||index!==tokens.length)return fallback(source,labelFirst,concealReading);
return result;
}
return Object.freeze({render});
})();