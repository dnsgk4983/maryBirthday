import {series} from './data.js';
import {bubbles,ring,headers,pct,tint,swatch} from './render.js';
import {prepare} from './export.js';
const $=id=>document.getElementById(id);
let key,mode,dispose;
export function start(k){
 dispose?.();
 key=k;
 if(!k){prepare(null);return}
 $('color').selectedIndex=0;
 mode=key==='W'?'비교표':key==='K'||key==='G'||key==='j'?'도넛':'막대';
 $('limit').disabled=series(k)[4].length<=8;
 $('limit').value=$('limit').disabled?'99':'8';
 draw();
}
function state(){
const [k,title,note,n,all]=series(key),rows=all.slice(0,+$('limit').value),multi='WCDEFNJj'.includes(k);
let cap='응답 '+n+'건   ·   '+(multi?'복수 분류':'단일 선택')+(rows.length<all.length?'   ·   '+all.length+'개 중 상위 '+rows.length+'개':'');
const max= Math.min(100,Math.ceil(Math.max(...rows.map(r=>r[1]))*100/n/10)*10);
const total=all.reduce((v,r)=>v+r[1],0);
if(mode==='도넛'){
 const rem=total-rows.reduce((v,r)=>v+r[1],0);if(rem)rows.push(['나머지 항목',rem]);
 cap=multi?'응답 '+n+'건 · 총 '+total+'개 주제 언급 기준':'응답 '+n+'건 · 단일 선택'
}
if(mode==='버블')return {title,mode,total,rows,color:$('color').value,key:k,cap:'응답 '+n+'건 · 총 '+total+'회 언급 · '+rows.length+'개 키워드',note:'원의 면적은 언급 횟수, 색은 가장 많이 언급된 문항을 나타냅니다. 비율은 전체 언급 횟수 기준입니다.'};
return {title,mode,total,note:mode==='도넛'&&multi?'각 조각은 전체 주제 언급 중 비중입니다. 한 응답에서 여러 주제를 언급할 수 있습니다.':note,n:mode==='도넛'?total:n,rows,cap,max,color:$('color').value,key:k}
}
for(const b of $('range').children)b.onclick=()=>{$('limit').value=b.value;draw()};
function draw(){
dispose?.();dispose=null;
if(!key)return;
$('range').hidden=$('limit').disabled;
for(const b of $('range').children)b.setAttribute('aria-pressed',$('limit').value===b.value);
prepare(state());
const {title,note,n,rows,cap,max,color}=state();
document.body.style.setProperty('--accent',color);
$('title').textContent=title;$('caption').textContent=cap;$('note').textContent=note;$('status').textContent='';
const plot=$('plot');plot.className=mode==='점'?'point':'';
$('modes').replaceChildren();
for(const t of [...key==='W'?['비교표','막대','도넛','버블']:['막대','도넛'],'점','표']){
 const b=document.createElement('button');b.textContent=t==="점"?"점 차트":t==="표"?"수치표":t;b.dataset.mode=t;b.setAttribute('aria-pressed',mode===t);b.onclick=e=>{if(t==='버블'&&mode!==t)$('limit').value='99';mode=t;draw();if(!e.detail)[...$('modes').children].find(x=>x.dataset.mode===t).focus({preventScroll:true})};$('modes').append(b)
}
if(mode==='버블'){dispose=bubbles(plot,state());return}
if(mode==='비교표'||mode==='표'){
const heat=mode==='비교표';
plot.innerHTML='<table><thead><tr><th>항목</th>'+(heat?headers:['응답 수','비율']).map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([t,v,...counts])=>'<tr><th scope="row">'+t+'</th>'+(heat?[...counts,v].map(x=>{const f=Math.sqrt(x/rows[0][1]);return '<td style="background:'+tint(color,f*.64)+';color:'+(f>.9&&color!=='#c28a40'?'white':'#302e2b')+'">'+x+'</td>'}).join(''):'<td>'+v+'건</td><td>'+pct(v,n)+'</td>')+'</tr>').join('')+'</tbody></table>';return}
if(mode==='도넛'){
 const s=state();
 plot.innerHTML='<div class="donuts"><div class="wheel"><canvas id="ring" width="800" height="800" aria-label="'+cap+'"></canvas><output aria-live="polite"></output></div><div class="legend"></div></div>';
 plot.firstElementChild.classList.toggle("compact",rows.length<=9);
 const canvas=$('ring'),ctx=canvas.getContext('2d');
 const unit='WCDEFNJj'.includes(key)?'회':'건';
 let selected=-1;
 function highlight(i){
  const item=rows[i];
  canvas.setAttribute('aria-label',item?item[0]+' '+item[1]+unit+' '+pct(item[1],n):cap);
  plot.querySelector('output').textContent=item?item[0]+' · '+item[1]+unit+' · '+pct(item[1],n):'';
  plot.querySelectorAll('.slice').forEach((row,j)=>row.classList.toggle('active',i===j));
 
  ctx.clearRect(0,0,800,800);
  ring(ctx,s,400,400,400,1,i);
 }
 function hit(event){
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width-.5;
  const y=(event.clientY-rect.top)/rect.height-.5;
  const distance=Math.hypot(x,y);
  if(distance<.33||distance>.5)return -1;
  const value=(Math.atan2(x,-y)/(2*Math.PI)+1)%1*n;
  let sum=0;
  return rows.findIndex(([,v])=>(sum+=v)>value);
 }
 canvas.onpointermove=e=>{if(e.pointerType!=='touch')highlight(hit(e))};
 canvas.onpointerleave=e=>{if(e.pointerType!=='touch')highlight(selected)};
 canvas.onclick=e=>{const i=hit(e);selected=i===selected?-1:i;highlight(selected)};
 highlight(-1);
 rows.forEach(([t,v],i)=>{
  const row=document.createElement('button');
  row.className='slice';row.tabIndex=0;
  row.innerHTML='<span><i style="background:'+swatch(color,i)+'"></i>'+t+'</span><b>'+v+'</b><em>'+pct(v,n)+'</em>';
  row.onmouseenter=row.onfocus=()=>highlight(i);
  row.onmouseleave=row.onblur=()=>highlight(selected);
  row.onclick=()=>{selected=i===selected?-1:i;highlight(selected)};
  row.onkeydown=e=>{if(e.key==='Escape'){selected=-1;highlight(-1)}};
  plot.querySelector('.legend').append(row)
 });
 return}
$('plot').innerHTML='<div class="row head"><span>항목</span><div><span>0%</span><span>'+max+'%</span></div><b>응답 수</b><em>비율</em></div>'+rows.map(([t,v])=>'<div class="row"><span>'+t+'</span><i><u style="width:'+10000*v/n/max+'%"></u></i><b>'+v+'건</b><em>'+pct(v,n)+'</em></div>').join('')
}
$('color').onchange=$('limit').onchange=draw;
