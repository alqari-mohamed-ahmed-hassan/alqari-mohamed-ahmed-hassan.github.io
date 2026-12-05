var SQSVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>';
function SB(){return '<button class="sqb" onclick="sqOpen()" aria-label="بحث">'+SQSVG+'</button>'}
function sqMount(){try{var t=document.querySelector('.top');if(!t||t.querySelector('.sqb'))return;var b=document.createElement('button');b.className='sqb';b.setAttribute('aria-label','بحث');b.setAttribute('onclick','sqOpen()');b.innerHTML=SQSVG;t.insertBefore(b,t.firstChild)}catch(e){}}
function sqBuild(){if(document.getElementById('sq'))return;
 var w=document.createElement('div');w.id='sq';w.className='sqw';w.setAttribute('aria-hidden','true');
 w.innerHTML='<div class="sqin"><button class="sqx" onclick="sqClose()" aria-label="اغلاق">✕</button><input id="sqi" class="sqi" type="search" placeholder="ابحث في العناوين" oninput="sqRun()"><div id="sqr" class="sqr"></div></div>';
 document.body.appendChild(w);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')sqClose()});}
function sqOpen(){sqBuild();var w=document.getElementById('sq');if(!w)return;w.classList.add('on');w.setAttribute('aria-hidden','false');var i=document.getElementById('sqi');i.value='';sqRun();setTimeout(function(){try{i.focus()}catch(e){}},80)}
function sqClose(){var w=document.getElementById('sq');if(!w)return;w.classList.remove('on');w.setAttribute('aria-hidden','true')}
var SQX=null;
function sqIdx(){var o=[];try{for(var k in D.sections){var a=D.sections[k]||[];for(var i=0;i<a.length;i++){var t=(a[i]&&a[i].title)||'';if(t)o.push({k:k,i:i,t:t,n:nz(t)})}}}catch(e){}return o}
function sqRun(){var box=document.getElementById('sqr'),q=(document.getElementById('sqi').value||'');var nq=nz(q);if(!SQX)SQX=sqIdx();
 if(nq.length<2){box.innerHTML='<div class="sqh">اكتب حرفين على الأقل</div>';return}
 var h=SQX.filter(function(x){return x.n.indexOf(nq)>=0}).slice(0,40);
 if(!h.length){box.innerHTML='<div class="sqh">مفيش نتيجة</div>';return}
 box.innerHTML=h.map(function(x){return '<div class="sqit" onclick="sqGo(\''+x.k+'\','+x.i+')">'+esc(x.t)+'</div>'}).join('')}
function sqGo(k,i){sqClose();
 try{if(location.hash.slice(1)!==k)location.hash=k}catch(e){}
 setTimeout(function(){try{if(typeof draw==='function')draw()}catch(e){}
  setTimeout(function(){try{gpPlay(k,i,{target:document.body,currentTarget:document.body,preventDefault:function(){},stopPropagation:function(){}})}catch(e){}},180)},60)}
function sqInit(){sqBuild();sqMount();var a=document.getElementById('app');if(a&&window.MutationObserver){try{new MutationObserver(function(){sqMount()}).observe(a,{childList:true})}catch(e){}}setTimeout(sqMount,400);setTimeout(sqMount,1500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sqInit);else sqInit();
