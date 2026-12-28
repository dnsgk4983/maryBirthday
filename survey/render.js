const pct=(v,n)=>(v*100/n).toFixed(1)+'%';
function tint(color,v){return 'rgb('+color.slice(1).match(/../g).map(h=>Math.round(255-(255-parseInt(h,16))*v)).join(',')+')'}
const palette=['#eeb956','#77a3bd','#e4947c','#83b7a4','#ba99bc','#a7b775','#e4a1ab','#93bddd','#c9b8a6','#9cb1b9','#f0a780','#ada5da','#63afa7','#ffca90','#b6c582','#ed9ab9','#8eddd4','#a5aff7','#dfafbc','#8eceeb','#e4c381','#d19cff','#82d8ac','#f3a098','#99b9f6','#d1d890'];
const swatch=(color,i)=>i===0?(color==='#6385a2'?palette[0]:tint(color,.62)):palette[i];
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
  arc(160,a+gap,end-gap,active===i?66:56,swatch(s.color,i));
  a=end;
 });
 c.globalAlpha=1;
 c.setLineDash([4,6]);arc(121,0,2*Math.PI,1.6,'#c5aa7b');c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 const multi='WCDEFNJj'.includes(s.key);
 const item=s.rows[active];
 function center(text,y,size,color,bold=false){
  c.font=(bold?'bold ':'')+size+'px system-ui,"Malgun Gothic",sans-serif';
  c.fillStyle=color;c.fillText(text,0,y,202)
 }
 center(item?item[0]:multi?'총 언급':'전체 응답',-35,20,'#70553f');
 center(item?pct(item[1],s.n):s.n+(multi?'회':'건'),12,46,'#493c33',true);
 center(item?item[1]+(multi?'회':'건'):'✦',58,19,'#946e38');
 c.restore()
}
export function paint(s,scale=1,progress=1){
 const {title,note,n,rows,cap,max,color}=s,canvas=document.createElement('canvas'),h=304+Math.max(s.mode==='도넛'?7:0,rows.length)*62;
 canvas.width=1200*scale;canvas.height=h*scale;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.scale(scale,scale);
 const ink='#493c33',dim='#70553f';
 function box(x,y,w,height,bg){c.fillStyle=bg;c.fillRect(x,y,w,height)}
 function font(size,bold=false){c.font=(bold?700:400)+' '+size+'px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'}
 function label(t,x,y,size,col=ink,bold=false,align='left'){font(size,bold);c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y)}
 function wrap(t,w,size){font(size);let lines=[''];for(const part of t.split(' ')){const candidate=(lines.at(-1)+' '+part).trim();if(c.measureText(candidate).width>w)lines.push(part);else lines[lines.length-1]=candidate}return lines}
 box(0,0,1200,h,'white');box(52,34,1096,3,ink);
 label('토키노 메리 생일 프로젝트 수요조사',52,76,21,color,true);label(cap,1148,76,21,dim,false,'right');
 label(title,50,142,42,ink,true);
 if(s.mode==='도넛'){
 ring(c,s,268,210+Math.min(250,(h-304)/2),200,progress);
 rows.forEach(([t,v],i)=>{
 const y=249+i*62;box(505,y-20,18,18,swatch(color,i));
 wrap(t,385,22).forEach((l,j)=>label(l,540,y+25*j,22));label(v,1022,y,23,ink,true,'right');label(pct(v,n),1148,y,23,ink,false,'right')
 });
 }else if(s.mode==='비교표'){
 ['키워드',...headers].forEach((t,i)=>label(t,i?294+154*i:52,190,21,dim,false,i?'center':'left'));
 rows.forEach(([t,v,...counts],i)=>{const y=211+i*62;label(t,52,y+39,24);
 [...counts,v].forEach((a,j)=>{const f=Math.sqrt(a/rows[0][1])*progress;box(373+154*j,y,150,58,tint(color,.64*f));label(a,448+154*j,y+38,24,f>.9&&color!=='#6385a2'?'white':ink,j===4,'center')})})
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
