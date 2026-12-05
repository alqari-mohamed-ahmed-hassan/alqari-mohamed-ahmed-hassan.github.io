window.SQCOVER=null;window.SQSE=null;
function clipBind(v,x){try{if(!v||!x||x.s==null)return;var s=+x.s||0,e=(x.e==null?null:+x.e);
 v.addEventListener('loadedmetadata',function(){try{if(v.currentTime<s)v.currentTime=s}catch(_){}});
 v.addEventListener('seeked',function(){try{if(v.currentTime<s-0.3)v.currentTime=s}catch(_){}});
 v.addEventListener('timeupdate',function(){try{if(e!=null&&v.currentTime>=e){v.pause();v.currentTime=s}}catch(_){}});
 try{v.currentTime=s}catch(_){}}catch(_){}}
function clipUI(f,host){
 var w=document.createElement('div');w.className='clw';
 var u=URL.createObjectURL(f);
 var v=document.createElement('video');v.src=u;v.controls=true;v.playsInline=true;v.preload='metadata';v.muted=true;
 w.appendChild(v);
 var h=document.createElement('div');h.className='clh';h.textContent='اختاري الغلاف من صورة من الفيديو';w.appendChild(h);
 var fr=document.createElement('div');fr.className='clfr';w.appendChild(fr);
 var h2=document.createElement('div');h2.className='clh';h2.textContent='التقصيص: منين لفين';w.appendChild(h2);
 var r1=document.createElement('div');r1.className='clrow';
 var s1=document.createElement('input');s1.type='range';s1.min=0;s1.max=1;s1.step=0.1;s1.value=0;
 var l1=document.createElement('span');l1.textContent='0:00';r1.appendChild(l1);r1.appendChild(s1);
 w.appendChild(r1);
 var r2=document.createElement('div');r2.className='clrow';
 var s2=document.createElement('input');s2.type='range';s2.min=0;s2.max=1;s2.step=0.1;s2.value=1;
 var l2=document.createElement('span');l2.textContent='0:00';r2.appendChild(l2);r2.appendChild(s2);
 w.appendChild(r2);
 var pv=document.createElement('button');pv.className='clb';pv.textContent='معاينة الجزء';w.appendChild(pv);
 var clr=document.createElement('button');clr.className='clb';clr.style.marginInlineStart='6px';clr.textContent='إلغاء التقصيص';w.appendChild(clr);
 host.appendChild(w);
 var dur=0,blobs=[],selIdx=0;
 function fmt(t){t=Math.max(0,t||0);var m=Math.floor(t/60),s=Math.round(t%60);return m+':'+(s<10?'0':'')+s}
 function sync(){l1.textContent=fmt(+s1.value);l2.textContent=fmt(+s2.value);
  var a=+s1.value,b=+s2.value;if(b-a<0.5){if(this===s1)s2.value=Math.min(dur,a+0.5);else s1.value=Math.max(0,b-0.5)}
  var A=+s1.value,B=+s2.value;
  window.SQSE=(A<=0.2&&B>=dur-0.2)?null:{s:Math.round(A*10)/10,e:Math.round(B*10)/10};}
 s1.oninput=sync;s2.oninput=sync;
 pv.onclick=function(){try{v.currentTime=+s1.value;v.play()}catch(_){}};
 clr.onclick=function(){s1.value=0;s2.value=dur;sync();v.currentTime=0};
 v.onloadedmetadata=function(){try{dur=v.duration||0;s1.max=dur;s2.max=dur;s2.value=dur;sync()}catch(_){}};
 v.onloadedmetadata=null;
 v.addEventListener('loadedmetadata',function(){dur=v.duration||0;s1.max=dur;s2.max=dur;s2.value=dur;sync();frames()});
 function frames(){var n=6;fr.innerHTML='';blobs=[];
  for(var i=0;i<n;i++){(function(i){
   var t=dur*((i+0.5)/n);
   var c=document.createElement('canvas');
   var vv=document.createElement('video');vv.src=u;vv.muted=true;vv.playsInline=true;vv.preload='auto';
   vv.addEventListener('loadeddata',function(){try{vv.currentTime=t}catch(_){}});
   vv.addEventListener('seeked',function(){try{var W=Math.min(320,vv.videoWidth||320),H=Math.round(W*(vv.videoHeight||180)/(vv.videoWidth||320));c.width=W;c.height=H;c.getContext('2d').drawImage(vv,0,0,W,H);c.style.width='64px';fr.appendChild(c);
    if(i===0)selIdx=0;
    c.onclick=function(){selIdx=i;Array.prototype.forEach.call(fr.children,function(x){x.classList.remove('sel')});c.classList.add('sel');c.toBlob(function(b){window.SQCOVER=b},'image/jpeg',0.85)};}catch(_){}});
  })(i)}
  setTimeout(function(){var f0=fr.children[0];if(f0){f0.classList.add('sel');f0.toBlob&&f0.toBlob(function(b){window.SQCOVER=b},'image/jpeg',0.85)}},900);
 }
}
function clipHook(){var a=document.getElementById('a4');
 if(!a||a.dataset.clh)return;
 a.dataset.clh='1';
 a.addEventListener('change',function(){try{var f=(a.files||[])[0];if(!f)return;
  if(!/\.(mp4|m4v|webm|mov)$/i.test(f.name))return;
  var old=document.querySelector('.clw');if(old)old.remove();
  window.SQCOVER=null;window.SQSE=null;
  var host=a.parentNode;clipUI(f,host);
 }catch(e){}});
}

function clipResolve(el){try{
 var card=el.closest?el.closest('.vcard'):null;
 if(card){var k=card.getAttribute('data-k'),i=+card.getAttribute('data-i');var x=(window.D&&D.sections[k]||[])[i];return x||null}
 if(el.closest&&el.closest('#pl2')){return (typeof GX!=='undefined')?GX:null}
 if(el.tagName==='AUDIO'){retuon (typeof GX!=='undefined')?GX:null}
}catch(e){}return null}
function clipWatch(){if(!window.MutationObserver)return;
 try{new MutationObserver(function(muts){muts.forEach(function(m){Array.prototype.forEach.call(m.addedNodes||[],function(n){
  if(!n||n.nodeType!==1)return;
  var els=[];
  if(n.tagName==='VIDEO'||n.tagName==='AUDIO')els.push(n);
  if(n.querySelectorAll)els=els.concat(Array.prototype.slice.call(n.querySelectorAll('video,audio')));
  els.forEach(function(v){if(v.dataset.clb)return;v.dataset.clb='1';var x=clipResolve(v);if(x)clipBind(v,x)});
 })})}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
function clipInit(){clipHook();clipWatch();var m=document.body;if(window.MutationObserver){try{new MutationObserver(clipHook).observe(m,{childList:true,subtree:true})}catch(e){}}setTimeout(clipHook,600);setTimeout(clipHook,1800)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',clipInit);else clipInit();
