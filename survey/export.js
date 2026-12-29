import {paint,swatch} from './render.js';
import {data} from './data.js';
const $=id=>document.getElementById(id);
let generation=0;
const ready={};
// GIF89a. A fixed palette keeps the lettering and bar colours consistent between frames.
async function animation(s,rev){
 const canvas=paint(s,1,0),c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const bytes=[],word=n=>bytes.push(n&255,n>>8),ascii=t=>{for(const l of t)bytes.push(l.charCodeAt(0))};
 ascii('GIF89a');word(W);word(H);bytes.push(246,0,0);
 const colors=[];
 for(const hex of ['#1d2932',s.color,'#58656e','#dce3e2']){
 const rgb=hex.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16));
 for(let i=0;i<32;i++){let p=rgb.map(v=>Math.round(255+(v-255)*i/31));colors.push(p);bytes.push(...p)}
 }
 bytes.push(33,255,11);ascii('NETSCAPE2.0');bytes.push(3,1,0,0,0);
 if(s.mode==='도넛')s.rows.forEach((_,i)=>{c.fillStyle=swatch(s.color,i);const rgb=c.fillStyle.slice(1).match(/../g).map(h=>parseInt(h,16));colors[96+i]=rgb;bytes.splice(13+3*(96+i),3,...rgb)});
 const cache=new Map();
 function index(r,g,b){
 let key=r*65536+g*256+b;if(cache.has(key))return cache.get(key);
 let d=Infinity,best=0;colors.forEach(([a,u,v],i)=>{const z=(a-r)**2+(u-g)**2+(v-b)**2;if(z<d){d=z;best=i}});cache.set(key,best);return best
 }
 const table=new Int32Array(32768);
 function frame(x,y,w,h,delay){
 bytes.push(33,249,4,4);word(delay);bytes.push(0,0,44);[x,y,w,h].forEach(word);bytes.push(0,7);
 const rgba=c.getImageData(x,y,w,h).data;
 let block=[],next=130,prior=-1;table.fill(0);
 function send(code){block.push(code);if(block.length===255){bytes.push(255,...block);block=[]}}
 send(128);
 for(let p=0;p<rgba.length;p+=4){
 const v=index(rgba[p],rgba[p+1],rgba[p+2]);
 if(prior<0){prior=v;continue}
 const pair=prior*128+v;
 if(table[pair]){prior=table[pair];continue}
 send(prior);table[pair]=next++;prior=v;
 if(next===254){send(128);table.fill(0);next=130}
 }
 send(prior);send(129);if(block.length)bytes.push(block.length,...block);bytes.push(0)
 }
 frame(0,0,W,H,12);
 for(let f=1;f<=12;f++){
 await new Promise(resolve=>setTimeout(resolve,0));
 if(rev!==generation)return null;
 c.drawImage(paint(s,1,1-(1-f/12)**3),0,0);
 frame(50,210,1100,H-303,f===12?360:7)
 }
 bytes.push(59);return new Blob([new Uint8Array(bytes)],{type:'image/gif'})
}
export function prepare(s,delay=0){
 const rev=++generation;
 if(!s)return;
 for(const type of ['png','gif']){
 const a=$(type);a.removeAttribute('href');a.removeAttribute('download');a.querySelector('span').textContent=type.toUpperCase()+' 준비 중';
 if(ready[type]){const old=ready[type].url;setTimeout(()=>URL.revokeObjectURL(old),60000);delete ready[type]}
 const done=blob=>{
 if(rev!==generation)return;
 if(!blob){a.querySelector('span').textContent='생성 실패';return}
 const url=URL.createObjectURL(blob),name='Mary-'+String(data.findIndex(d=>d[0]===s.key)+1).padStart(2,'0')+'-'+s.mode+'-'+s.rows.length+'.'+type;
 ready[type]={blob,url,name};a.download=name;a.href=url;a.querySelector('span').textContent=type.toUpperCase()+' 저장';
 };
 setTimeout(async()=>{
  if(rev!==generation)return;
  try{
   if(type==='png')paint(s,2).toBlob(done,'image/png');
   else done(await animation(s,rev));
  }catch{done(null)}
 },delay+(type==='gif'?40:0));
 }
}
let current;
function preview(type){
 current=ready[type];if(!current)return;
 $('image').src=current.url;$('save').href=current.url;$('save').download=current.name;
 $('save').textContent=type.toUpperCase()+' 다운로드';
 $('pick').hidden=typeof window.showSaveFilePicker!=='function';
 $('help').textContent='저장되지 않으면 이미지를 길게 누르거나 우클릭해서 저장하세요.';
 $('preview').showModal()
}
$('pick').onclick=async()=>{
 try{const {blob,name}=current;const handle=await window.showSaveFilePicker({suggestedName:name});
 const w=await handle.createWritable();await w.write(blob);await w.close();$('help').textContent='저장 완료 · '+handle.name
 }catch(e){if(e.name!=='AbortError')$('help').textContent='이 브라우저에서 직접 저장할 수 없습니다. 이미지를 길게 누르거나 우클릭해 주세요.'}
};
$('close').onclick=()=>$('preview').close();
for(const type of ['png','gif'])$(type).onclick=()=>{if(ready[type])setTimeout(()=>preview(type),150)};
$('view').onclick=()=>preview('png');
