(function(){
  var box=null, frame=null, titleEl=null, kindEl=null, dl=null, lastFocus=null;
  function build(){
    box=document.createElement('div');
    box.className='viewer';
    box.id='viewer';
    box.innerHTML='<div class="veil" data-close="1"></div>'+
      '<div class="vwrap" role="dialog" aria-modal="true" aria-labelledby="vtitle">'+
        '<div class="vhead"><span class="vkind" id="vkind">ملف</span><b class="vtitle" id="vtitle"></b>'+
        '<button type="button" class="vclose" id="vclose">إغلاق ✕</button></div>'+
        '<div class="vbody"><iframe id="vframe" title="عارض المحتوى" allow="fullscreen; encrypted-media; picture-in-picture; autoplay" referrerpolicy="no-referrer" loading="lazy"></iframe></div>'+
        '<div class="vfoot"><a class="vdl" id="vdl" href="#" rel="noopener" hidden>تنزيل الملف</a>'+
        '<span class="vhint" id="vhint">يُعرض داخل الموقع. وإن لم يظهر فالمصدر يمنع العرض المضمَّن.</span></div>'+
      '</div>';
    document.body.appendChild(box);
    frame=box.querySelector('#vframe'); titleEl=box.querySelector('#vtitle');
    kindEl=box.querySelector('#vkind'); dl=box.querySelector('#vdl');
    box.addEventListener('click',function(e){
      if(e.target.getAttribute('data-close')||e.target.id==='vclose'){ close(); }
    });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&box.classList.contains('on')) close(); });
  }
  function open(a){
    if(!box) build();
    lastFocus=document.activeElement;
    titleEl.textContent=a.getAttribute('data-title')||a.textContent.trim()||'محتوى';
    kindEl.textContent=a.getAttribute('data-kind')||'ملف';
    var d=a.getAttribute('data-dl');
    if(d){ dl.href=d; dl.hidden=false; } else { dl.hidden=true; dl.removeAttribute('href'); }
    frame.src=a.getAttribute('data-embed');
    box.classList.add('on');
    document.body.classList.add('noscroll');
    box.querySelector('#vclose').focus();
  }
  function close(){
    if(!box) return;
    box.classList.remove('on');
    document.body.classList.remove('noscroll');
    frame.src='about:blank';
    if(lastFocus&&lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[data-embed]');
    if(!a) return;
    e.preventDefault();
    open(a);
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){
      var a=e.target.closest && e.target.closest('a[data-embed]');
      if(a){ e.preventDefault(); open(a); }
    }
  });
})();
