
/* Shared screen-header component. Headers are created through this single factory.
   Existing screen classes, title/progress/option IDs, layout CSS, and original back routes are retained.
   Only presentation markup is centralized. No study data or save functions are modified. */
(()=>{
'use strict';
const specs=[{"name":"settings","tag":"div","attrs":{"class":"header","style":"display:flex; align-items:center; gap:12px; margin-bottom:8px;"},"content":"<div class=\"title-main\" style=\"font-size:22px; flex:1;\">설정</div>","back":"settings"},{"name":"library","tag":"div","attrs":{"class":"header","style":"padding-top:10px;"},"content":"<div id=\"libTitle\" style=\"font-weight:800; font-size:18px; color:var(--text-primary);\">자료실</div><button class=\"furi-toggle\" id=\"btnFuri\" onclick=\"app.toggleFurigana()\" style=\"width:80px; border:1px solid var(--border-color); border-radius:4px; padding:7px 0; font-size:12px; font-weight:800; cursor:pointer; color:var(--text-primary);\" type=\"button\">읽는 법 켜짐</button>","back":"library"},{"name":"study","tag":"header","attrs":{"class":"rb-study-head"},"content":"<div aria-live=\"polite\" id=\"studyProgress\" role=\"status\">1 / 20</div><button aria-label=\"읽는 법 표시 또는 숨김\" class=\"furi-toggle compact\" onclick=\"app.toggleFurigana()\" type=\"button\">읽는 법 켜짐</button>","back":"study"},{"name":"listening","tag":"header","attrs":{"class":"rb-study-head"},"content":"<div aria-live=\"polite\" id=\"listenProgress\" role=\"status\">1 / 10</div><div style=\"display:flex;align-items:center;gap:5px\"><button aria-label=\"읽는 법 표시 또는 숨김\" class=\"furi-toggle compact\" onclick=\"app.toggleFurigana()\" type=\"button\">읽는 법 켜짐</button><div id=\"listenScore\" style=\"min-width:48px;text-align:right;font-size:10px;font-weight:800;color:var(--success-color)\">정답 0</div></div>","back":"listening"},{"name":"exam","tag":"header","attrs":{"class":"exam-head"},"content":"<div class=\"exam-head-copy\"><small id=\"examHeadKicker\">실전 교재</small><b id=\"examHeadTitle\">실전 교재</b></div><button aria-label=\"읽는 법 표시 또는 숨김\" class=\"furi-toggle compact\" onclick=\"app.toggleFurigana()\" type=\"button\">읽는 법 켜짐</button>","back":"exam"}];
const routes=Object.freeze({word:'screen-study',newWord:'screen-study',wrongReview:'screen-evening',
 listening:'screen-listening',examListening:'screen-exam',examReading:'screen-exam',
 library:'screen-library',settings:'screen-settings'});
function back(name){
 switch(name){
 case 'settings':case 'study':return window.app?.goBack();
 case 'library':return window.app?.backFromLibrary();
 case 'listening':return window.app?.goHome();
 case 'exam':return window.app?.examBack();
 }
}
function renderHeader(spec){
 const mount=document.querySelector('[data-iroha-header-mount="'+spec.name+'"]');
 if(!mount)return false;
 const head=document.createElement(spec.tag);
 for(const [k,v] of Object.entries(spec.attrs))head.setAttribute(k,v);
 head.dataset.irohaCommonHeader=spec.name;
 const btn=document.createElement('button');
 btn.type='button';btn.className='btn-back';btn.setAttribute('aria-label','뒤로');btn.innerHTML='<svg class="design-back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>';
 btn.addEventListener('click',()=>back(spec.back));
 head.appendChild(btn);
 // Screen-specific content is passed as slots; markup ownership remains here.
 const template=document.createElement('template');
 template.innerHTML=spec.content;
 head.appendChild(template.content);
 mount.replaceWith(head);
 return true;
}
for(const spec of specs)renderHeader(spec);
window.IROHA_SHARED_MODULE_HEADER=Object.freeze({
 version:1,
 back,
 screenFor(type){return routes[type]||null},
 screenTypes:routes,
 headerNames:specs.map(x=>x.name)
});
})();
