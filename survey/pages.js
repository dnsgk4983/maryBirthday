import {groups,series,sections,slugs} from './data.js';

const root=new URL('./',import.meta.url);
const link=slug=>new URL(slug ? slug+'/' : './',root).href;
const page=document.body.dataset.page;
const nav=document.querySelector('aside');
const menu=document.getElementById('question');
const article=document.querySelector('article');
function route(parent,slug,title,section=false){
 const a=document.createElement('a');
 a.textContent=title;
 a.href=link(slug);
 a.className=section?'group':'entry';
 if(page===slug)a.setAttribute('aria-current','page');
 nav.append(a);
 parent.append(new Option(title,a.href,false,page===slug));
}
menu.append(new Option('설문 목차',link(''),false,!page));
groups.forEach(([label,keys],i)=>{
 const g=document.createElement('optgroup');
 g.label=label;
 route(g,sections[i],label+' 전체',true);
 nav.lastChild.textContent=label;
 keys.forEach(k=>route(g,slugs[k],series(k)[1]));
 menu.append(g);
});
menu.onchange=()=>location.assign(menu.value);
window.addEventListener('pageshow',()=>{menu.value=link(page)});
const key=Object.keys(slugs).find(k=>slugs[k]===page);
if(key){
 const {start}=await import('./chart.js');
 start(key);
}else{
 const index=sections.indexOf(page);
 const heading=document.createElement('h2');
 heading.textContent=index<0?'설문 목차':groups[index][0];
 article.append(heading);
 groups.forEach(([label,keys],i)=>{
  if(index>=0&&i!==index)return;
  const section=document.createElement('section');
  if(index<0){
   const a=document.createElement('a');
   a.className='section-title';
   a.href=link(sections[i]);
   a.textContent=label;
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
  article.append(section);
 });
}
