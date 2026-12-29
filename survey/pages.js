import {groups,series,sections,slugs} from './sealed.js';


const root=new URL('./',import.meta.url);
const link=slug=>new URL(slug?slug+'/':'./',root).href+location.hash;
document.querySelector('.top a').href=link();
const nav=document.querySelector('aside');
const menu=document.getElementById('question');
const chart=document.getElementById('chart');
chart.innerHTML=`<div class="intro"><div><h2 id="title"></h2><p id="caption"></p></div><div class="buttons"><a id="png" download><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2v10m-4-4 4 4 4-4M3 12v4h14v-4"/></svg><span>PNG 저장</span></a><a id="gif" download><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2v10m-4-4 4 4 4-4M3 12v4h14v-4"/></svg><span>GIF 저장</span></a><button id="view"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M1 10Q10-3 19 10Q10 23 1 10Z"/><circle cx="10" cy="10" r="3"/></svg>미리보기</button></div></div>

<div class="tools"><nav id="modes" aria-label="차트 형식"></nav><div class="options"><div id="range" class="segment" role="group" aria-label="항목 수"><button value="5">상위 5개</button><button value="8">상위 8개</button><button value="99">전체</button></div><input id="limit" type="hidden" value="8"><select id="color" aria-label="차트 색"><option value="#c28a40">파스텔</option><option value="#216356">딥그린</option><option value="#344f85">네이비</option><option value="#97512f">브라운</option><option value="#34363a">흑백</option></select></div></div>
<section id="result"></section><template id="resultTemplate"><div id="plot"></div><p id="note"></p><p id="status" role="status"></p><footer>주관식은 비슷한 표현을 묶고 같은 주제는 한 응답에서 한 번만 집계했습니다. 여러 주제를 언급할 수 있어 합계가 100%를 넘을 수 있습니다.</footer></template>
<dialog id="preview"><button id="close">닫기</button><a id="save">다시 다운로드</a> <button id="pick" hidden>다른 이름으로 저장</button><p id="help">이미지를 길게 누르거나 우클릭해서 저장할 수도 있습니다.</p><img id="image" alt="선택한 문항의 차트"></dialog>`;
const {start}=await import('./chart.js');
const index=document.getElementById('contents');
const destinations=new Map();
const titleSuffix=' · 메리 생일 프로젝트 수요조사';
function route(parent,slug,label,key,group=false){
 const url=link(slug);
 destinations.set(url,{slug,label,key});
 parent.append(new Option(label+(group?' 전체':''),url));
 if(!slug)return;
 const a=document.createElement('a');
 a.href=url;
 a.textContent=label;
 a.className=group?'group':'entry';
 nav.append(a);
}
route(menu,'','설문 목차');
groups.forEach(([label,keys],i)=>{
 const g=document.createElement('optgroup');
 g.label=label;
 route(g,sections[i],label,null,true);
 keys.forEach(k=>route(g,slugs[k],series(k)[1],k));
 menu.append(g);
});
function showIndex(slug,label){
 const h=document.createElement('h2');
 h.textContent=label;
 index.replaceChildren(h);
 groups.forEach(([name,keys],i)=>{
  if(slug&&sections[i]!==slug)return;
  const section=document.createElement('section');
  if(!slug){
   const a=document.createElement('a');
   a.className='section-title';
   a.href=link(sections[i]);
   a.textContent=name;
   section.append(a);
  }
  for(const k of keys){
   const [,title,,n]=series(k);
   const a=document.createElement('a');
   a.className='topic';
   a.href=link(slugs[k]);
   a.innerHTML='<span>'+title+'</span><small>'+n+'건</small>';
   section.append(a);
  }
  index.append(section);
 });
}
function render(url,move=false){
 const {slug,label,key}=destinations.get(url);
 menu.value=url;
 document.body.dataset.page=slug;
 document.title=label+titleSuffix;
 for(const a of nav.children){
  if(a.href===url)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 document.querySelector('dialog[open]')?.close();
 chart.hidden=!key;
 index.hidden=!!key;
 if(key){
  document.getElementById('result').replaceChildren(document.getElementById('resultTemplate').content.cloneNode(true));
  start(key);
 }
 else {start(null);showIndex(slug,label);}
 if(move && scrollY>0)scrollTo(0,0);
}
function navigate(url){
 if(!destinations.has(url))return;
 if(location.href===url)return;
 history.pushState(null,'',url);
 render(url,true);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||a.hasAttribute('download')||!destinations.has(a.href))return;
 e.preventDefault();
 navigate(a.href);
});
menu.onchange=()=>navigate(menu.value);
const current=()=>new URL(location.pathname.replace(/index\.html$/,''),location.origin).href+location.hash;
window.addEventListener('popstate',()=>{if(destinations.has(current()))render(current())});
window.addEventListener('pageshow',()=>{menu.value=current()});
await Promise.allSettled([400,700].map(weight=>document.fonts.load(weight+' 16px Pretendard','메리 123')));
render(current());
document.getElementById('splash').remove();
