import {data} from './sealed.js';
if(data){
 await import('./pages.js?share=1');
}else{
 const message=document.createElement('h1');
 message.textContent='권한이 없어요';
 document.body.replaceChildren(message);
 Object.assign(document.body.style,{display:'grid',placeItems:'center',minHeight:'100dvh'});
}
