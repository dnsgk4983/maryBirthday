const family=getComputedStyle(document.body).fontFamily;
const pct=(v,n)=>(v*100/n).toFixed(1)+'%';
function tint(color,v){return 'rgb('+color.slice(1).match(/../g).map(h=>Math.round(255-(255-parseInt(h,16))*v)).join(',')+')'}
const palette=["#ce9851","#7bb5a6","#edb37f","#ee9490","#af9bd7","#77c9ed","#dcce72","#97c688","#c4ced8","#80aed4","#ffa693","#a594e8","#59b9bd","#ffc783","#a8d968","#ff94ce","#8eddd4","#a5aff7","#e2afcc","#8eceeb","#e4c381","#d19cff","#82d8ac","#f3a098","#99b9f6","#d1d890"];
const swatch=(color,i)=>i===0?(color==='#c28a40'?palette[0]:tint(color,.62)):palette[i];
const headers=['상징','성격','창작물','매력','전체'];

export {pct,headers,tint,swatch};
export function ring(c,s,x,y,r,progress=1,active=-1){
 c.save();c.translate(x,y);c.scale(r/200,r/200);
 let a=-Math.PI/2;
 const arc=(radius,from,to,width,color)=>{
  c.beginPath();c.arc(0,0,radius,from,to);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 };
 s.rows.forEach(([,v],i)=>{
  const end=a+2*Math.PI*v/s.n*progress;
  const gap=Math.min(.013,(end-a)*.13);
  c.globalAlpha=active===-1||active===i?1:.42;
  arc(166,a+gap,end-gap,active===i?68:66,swatch(s.color,i));
  a=end;
 });
 c.globalAlpha=1;
 c.textAlign='center';c.textBaseline='middle';
 const multi='WCDEFNJj'.includes(s.key);
 const item=s.rows[active];
 function center(text,y,size,color,bold=false){
  c.font=(bold?'bold ':'')+size+'px '+family;
  c.fillStyle=color;c.fillText(text,0,y,202)
 }
 center(item?item[0]:multi?'총 언급':'전체 응답',item?-36:-27,17,'#66625c');
 center(item?pct(item[1],s.n):s.n+(multi?'회':'건'),item?9:15,38,'#302e2b',true);
 if(item)center(item[1]+(multi?'회':'건'),52,19,'#795326');
 c.restore()
}
// Each bubble represents one deduplicated keyword count.
const labels=['상징','성격','창작물','매력','공동 1위'];
function category([,,...counts]){
 const max=Math.max(...counts);
 return counts.indexOf(max)===counts.lastIndexOf(max)?counts.indexOf(max):4;
}
function colors(accent){
 return [accent==='#c28a40'?'#efc787':tint(accent,.47),'#92cfbe','#bbb6e7','#f5a99e','#a2cde6'];
}
function pack(rows,aspect){
 const nodes=[];
 for(const row of rows){
  const r=Math.sqrt(row[1]),p=r+.19;
  let best=Infinity,choice;
  // Consider points on the perimeter of every placed circle.
  function test(x,y){
   const cost=Math.hypot(x/aspect,y);
   if(cost>=best||nodes.some(a=>(a.x-x)**2+(a.y-y)**2<(p+a.p)**2-1e-6))return;
   best=cost;choice={x,y,p,r,row};
  }
  if(!nodes.length)test(0,0);
  for(const a of nodes)for(let i=0;i<120;i++){
   const t=i*Math.PI/60;
   test(a.x+Math.cos(t)*(p+a.p),a.y+Math.sin(t)*(p+a.p));
  }
  nodes.push(choice);
 }
 const min=k=>Math.min(...nodes.map(a=>a[k]-a.p));
 const span=k=>Math.max(...nodes.map(a=>a[k]+a.p))-min(k);
 const left=min('x'),top=min('y'),w=span('x'),h=span('y');
 return {nodes:nodes.map(a=>({...a,x:a.x-left,y:a.y-top})),w,h};
}
function linesFor(t,r){
 if(t.length<=3||(r>55&&t.length<=5))return [t];
 const parts=t.split('·');
 if(parts.length===2)return [parts[0]+'·',parts[1]];
 const i=Math.ceil(t.length/2);
 return [t.slice(0,i),t.slice(i)];
}
function drawCluster(c,s,layout,width,height,progress=1,active=-1,enter=false){
 const {nodes,w,h}=layout,scale=Math.min(width/w,height/h);
 const shades=colors(s.color);
 c.save();c.translate((width-w*scale)/2,(height-h*scale)/2);
 c.textAlign='center';c.textBaseline='middle';
 nodes.forEach(({x,y,r,row},i)=>{
  const radius=r*scale,[t,v]=row;
  c.save();c.translate(x*scale,y*scale);
  if(enter){
   const delay=.37*i/Math.max(1,nodes.length-1);
   const t=Math.max(0,Math.min(1,(progress-delay)/.63));
   if(!t){c.restore();return}
   // A small spring with a capped overshoot keeps neighbouring circles apart.
   const u=t-1,zoom=1+2.13*u**3+1.13*u**2;
   c.scale(zoom,zoom);
   c.globalAlpha=Math.min(1,t*3);
  }
  c.beginPath();c.arc(0,0,enter?radius:radius*progress,0,Math.PI*2);
  c.fillStyle=shades[category(row)];c.fill();
  if(i===active){c.strokeStyle='#473423';c.lineWidth=2;c.stroke()}
  const lines=linesFor(t,radius);
  const size=Math.min(26,Math.max(12,radius*.31),radius*1.65/Math.max(...lines.map(l=>l.length)));
  const count=radius>32;
  if(!enter)c.globalAlpha=Math.min(1,Math.max(0,(progress-.72)/.28));
  c.fillStyle='#302833';c.font='700 '+size+'px '+family;
  const step=size*1.17;
  lines.forEach((l,j)=>c.fillText(l,0,step*(j-(lines.length-1+(count?1:0))/2),radius*1.7));
  if(count){
   c.font='400 '+Math.max(11,size*.83)+'px '+family;
   c.fillText(v+'회',0,step*lines.length/2,radius*1.6);
  }
  c.restore();
 });
 c.restore();
}
export function bubbles(plot,s,play){
 plot.innerHTML='<div class="bubble-key"></div><output aria-live="polite"></output><div class="cluster"><canvas aria-hidden="true"></canvas></div>';
 const [key,out,box]=plot.children,canvas=box.firstChild;
 const palette=colors(s.color);
 labels.forEach((name,i)=>{
  if(!s.rows.some(row=>category(row)===i))return;
  const tag=document.createElement('span');
  tag.style.setProperty('--dot',palette[i]);tag.textContent=name;key.append(tag);
 });
 const describe=row=>row[0]+' · '+row[1]+'회 · '+pct(row[1],s.total);
 let selected=-1,layout,width,height;
 let progress=1,active=-1;
 function paintCluster(i){
  const c=canvas.getContext('2d');
  c.clearRect(0,0,width,height);
  drawCluster(c,s,layout,width,height,progress,i,true);
 }
 function highlight(i){
  active=i;paintCluster(i);
  out.textContent=i<0?'전체 언급 '+s.total+'회':describe(s.rows[i]);
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',selected===j));
 }
 const buttons=s.rows.map((row,i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',describe(row));
  b.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(i)};
  b.onfocus=()=>highlight(i);
  b.onpointerleave=b.onblur=()=>highlight(selected);
  b.onclick=()=>{selected=selected===i?-1:i;highlight(selected)};
  b.onkeydown=e=>{if(e.key==='Escape'){selected=-1;highlight(-1)}};
  box.append(b);return b;
 });
 function resize(){
  const available=plot.clientWidth;
  if(!available)return;
  layout=pack(s.rows,available < 520 ? .81 : 1.68);
  const {nodes,w,h}=layout;
  width=Math.min(available,(available<520?490:430)*w/h);
  height=width*h/w;
  box.style.width=width+'px';box.style.height=height+'px';
  canvas.width=Math.ceil(width*2);canvas.height=Math.ceil(height*2);
  canvas.getContext('2d').scale(canvas.width/width,canvas.height/height);
  nodes.forEach(({x,y,r},i)=>Object.assign(buttons[i].style,{
   left:(x-r)/w*100+'%',top:(y-r)/h*100+'%',width:2*r/w*100+'%',height:2*r/h*100+'%'
  }));
  highlight(selected);
 }
 resize();
 play(t=>{progress=t;paintCluster(active)});
 const observer=new ResizeObserver(()=>{if(box.isConnected)resize();else observer.disconnect()});
 observer.observe(plot);
 return ()=>observer.disconnect();
}
function exportCluster(c,s,progress){
 const shades=colors(s.color);
 c.save();c.font='bold 20px '+family;c.textAlign='left';
 labels.forEach((l,i)=>{
  const x=326+120*i;
  c.fillStyle=shades[i];c.beginPath();c.arc(x,198,9,0,Math.PI*2);c.fill();
  c.fillStyle='#302833';c.fillText(l,x+17,205);
 });
 c.translate(52,232);
 drawCluster(c,s,pack(s.rows,1.68),1096,700,progress);
 c.restore();
}
export function paint(s,scale=1,progress=1){
 const {title,note,n,rows,cap,max,color}=s,canvas=document.createElement('canvas'),h=s.mode==='버블'?1050:304+Math.max(s.mode==='도넛'?7:0,rows.length)*62;
 canvas.width=1200*scale;canvas.height=h*scale;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.scale(scale,scale);
 const ink='#302e2b',dim='#66625c';
 function box(x,y,w,height,bg){c.fillStyle=bg;c.fillRect(x,y,w,height)}
 function font(size,bold=false){c.font=(bold?700:400)+' '+size+'px '+family}
 function label(t,x,y,size,col=ink,bold=false,align='left'){font(size,bold);c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y)}
 function wrap(t,w,size){font(size);let lines=[''];for(const part of t.split(' ')){const candidate=(lines.at(-1)+' '+part).trim();if(c.measureText(candidate).width>w)lines.push(part);else lines[lines.length-1]=candidate}return lines}
 box(0,0,1200,h,'white');box(52,34,1096,3,ink);
 label('토키노 메리 생일 프로젝트 수요조사',52,76,21,color,true);label(cap,1148,76,21,dim,false,'right');
 label(title,50,142,42,ink,true);
 if(s.mode==='버블')exportCluster(c,s,progress);
 else if(s.mode==='도넛'){
 ring(c,s,268,210+Math.min(250,(h-304)/2),200,progress);
 rows.forEach(([t,v],i)=>{
 const y=249+i*62;box(505,y-20,18,18,swatch(color,i));
 wrap(t,385,22).forEach((l,j)=>label(l,540,y+25*j,22));label(v,1022,y,23,ink,true,'right');label(pct(v,n),1148,y,23,ink,false,'right')
 });
 }else if(s.mode==='비교표'){
 ['키워드',...headers].forEach((t,i)=>label(t,i?294+154*i:52,190,21,dim,false,i?'center':'left'));
 rows.forEach(([t,v,...counts],i)=>{const y=211+i*62;label(t,52,y+39,24);
 [...counts,v].forEach((a,j)=>{const f=Math.sqrt(a/rows[0][1])*progress;box(373+154*j,y,150,58,tint(color,.64*f));label(a,448+154*j,y+38,24,f>.9&&color!=='#c28a40'?'white':ink,j===4,'center')})})
 }else{
 const x=446,end=920,w=end-x;
 label('항목',52,193,19,dim);label('응답 수',1030,193,19,dim,false,'right');label('비율',1148,193,19,dim,false,'right');
 if(s.mode!=="표")for(let j=0;j<=4;j++){const at=x+w*j/4;label(max*j/4+'%',at,193,18,dim,false,'center');box(Math.round(at),211,1,rows.length*62,'#dce3e2')}
 box(52,210,1096,1,'#aeb9bc');
 rows.forEach(([t,v],i)=>{
 const y=211+i*62,lines=wrap(t,375,24);
 lines.forEach((l,j)=>label(l,52,y+39-(lines.length-1)*14+28*j,24));
 const len=Math.round(w*100*v/n/max*progress);
 if(s.mode==='점'){box(x,y+30,len,2,color);c.fillStyle=color;c.beginPath();c.arc(x+len,y+31,10,0,Math.PI*2);c.fill()}
 else if(s.mode==='표'){box(52,y+59,1096,1,'#dce3e2');box(52,y+57,1096*progress,2,tint(color,.26))}
 else box(x,y+19,len,24,color);
 label(v+'건',1030,y+39,24,ink,true,'right');label(pct(v,n),1148,y+39,24,ink,false,'right')
 });
 }
 box(52,h-93,1096,1,'#aeb9bc');
 wrap(note,1095,19).forEach((l,i)=>label(l,52,h-54+i*27,19,dim));return canvas
}
