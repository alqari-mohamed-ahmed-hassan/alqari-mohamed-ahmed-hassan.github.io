/* خطوات النشر: الفيديو ← الغلاف ← العنوان والقسم ← النشر مع شريط تقدم */
function pbSecs(){
  try{
    var skip=['posts','occasions','quranradio','gallery'];
    return S.filter(function(x){return skip.indexOf(x[0])<0});
  }catch(e){return []}
}
function pbStep(n){
  var pb=document.getElementById('qprw');if(!pb)return;
  Array.prototype.forEach.call(pb.querySelectorAll('.qprstep'),function(p){p.hidden=(+p.dataset.p!==n)});
  Array.prototype.forEach.call(pb.querySelectorAll('.qprdots i'),function(d,i){d.className=(i<n?'on':'')});
}
function pbNote(t){
  var e=document.getElementById('qprnote');if(!e)return;
  e.textContent=t||'';e.style.display=t?'block':'none';
}
function pbProg(t){
  var bar=document.getElementById('qprbar'),pct=document.getElementById('qprpct');
  if(!bar||!pct)return;
  var p=null;
  if(/تمت الإضافة/.test(t))p=100;
  else if(/جاري الحفظ/.test(t))p=96;
  else if(/الصورة المصغرة/.test(t))p=92;
  else if(/التحقق من الجلسة/.test(t))p=4;
  else{var m=/تم (\d+)%/.exec(t);if(m)p=Math.max(5,Math.min(90,5+(+m[1])*0.85))}
  if(p!==null){
    bar.classList.remove('err');
    bar.firstChild.style.width=p+'%';
    pct.textContent=p+'%';
  }
  if(/فشلت/.test(t)){bar.classList.add('err');pct.textContent='وقف';pbNote(t)}
}
function pbHook(){
  var mb=document.querySelector('#ad .mb');
  if(!mb||mb.dataset.pb)return;
  var a4=document.getElementById('a4'),a1=document.getElementById('a1'),a2=document.getElementById('a2');
  if(!a4||!a1||!a2)return;
  var btn=mb.querySelector('button[onclick^="adGo"]');
  if(!btn)return;
  var m=/adGo\('([^']+)'\)/.exec(btn.getAttribute('onclick')||'');
  if(!m)return;
  mb.dataset.pb='1';
  var cur=m[1];
  a1.style.display='none';a2.style.display='none';a4.style.display='none';btn.style.display='none';
  Array.prototype.forEach.call(mb.querySelectorAll('p.hint'),function(p){p.style.display='none'});

  var secs=pbSecs(),opts='';
  for(var i=0;i<secs.length;i++){
    opts+='<option value="'+secs[i][0]+'"'+(secs[i][0]===cur?' selected':'')+'>'+secs[i][2]+' '+secs[i][1]+'</option>';
  }

  var w=document.createElement('div');
  w.className='qpr';w.id='qprw';
  w.innerHTML=
   '<div class="qprdots"><i></i><i></i><i></i><i></i></div>'+
   '<div class="qprstep" data-p="1">'+
     '<button class="qprbig" id="qprpick">🎬 اختاري الفيديو أو الصوت</button>'+
     '<p class="qprh">من ملف على الجهاز، أو الصقي رابط تحت</p>'+
     '<div id="qprlink"></div>'+
     '<button class="qprnext" id="qprnext1">التالي</button>'+
   '</div>'+
   '<div class="qprstep" data-p="2" hidden>'+
     '<p class="qprh">اختاري الغلاف من صورة من الفيديو، ولو عايزة قصّي جزء معيّن</p>'+
     '<div id="qprcover"></div>'+
     '<button class="qprnext" id="qprnext2">التالي</button>'+
   '</div>'+
   '<div class="qprstep" data-p="3" hidden>'+
     '<p class="qprh">العنوان والقسم</p>'+
     '<div id="qprtitle"></div>'+
     '<select id="qprsec" class="qprsel">'+opts+'</select>'+
     '<button class="qprnext" id="qprnext3">التالي</button>'+
   '</div>'+
   '<div class="qprstep" data-p="4" hidden>'+
     '<div class="qprsum" id="qprsum"></div>'+
     '<button class="qprnext" id="qprgo">انشر الآن</button>'+
     '<div class="qprbar" id="qprbar"><i></i></div>'+
     '<div class="qprpct" id="qprpct"></div>'+
     '<div class="qprnote" id="qprnote"></div>'+
   '</div>';
  var adm=document.getElementById('adm');
  if(adm)mb.insertBefore(w,adm);else mb.appendChild(w);

  w.querySelector('#qprlink').appendChild(a2);
  w.querySelector('#qprtitle').appendChild(a1);
  a1.style.display='';a2.style.display='';

  function fileVid(){
    var f=(a4.files||[])[0];if(!f)return false;
    return /^video\//.test(f.type||'')||/\.(mp4|m4v|webm|mov)$/i.test(f.name||'');
  }
  function hasFile(){return !!(a4.files||[])[0]}
  function linkOK(){return /^https?:\/\//.test((a2.value||'').trim())}

  document.getElementById('qprpick').onclick=function(){pbNote('');a4.click()};
  a4.addEventListener('change',function(){
    if(!hasFile())return;
    pbNote('');
    pbStep(fileVid()?2:3);
  });
  a2.addEventListener('input',function(){if(linkOK())pbNote('')});

  document.getElementById('qprnext1').onclick=function(){
    if(!hasFile()&&!linkOK()){pbNote('اختاري ملف أو الصقي رابط الأول');return}
    pbStep(hasFile()&&fileVid()?2:3);
  };
  document.getElementById('qprnext2').onclick=function(){pbStep(3)};
  document.getElementById('qprnext3').onclick=function(){
    var t=(a1.value||'').trim();
    if(!t){pbNote('اكتبي العنوان');return}
    pbNote('');
    var sel=document.getElementById('qprsec');
    var name=sel.options[sel.selectedIndex].textContent;
    var bits=['<b>'+name+'</b>','العنوان: '+t];
    if(hasFile())bits.push('الملف: '+(a4.files[0].name||''));
    else bits.push('رابط');
    if(window.SQCOVER)bits.push('الغلاف: من صورة الفيديو ✔');
    if(window.SQSE)bits.push('مقصوص من '+window.SQSE.s+' لـ '+window.SQSE.e+' ثانية');
    document.getElementById('qprsum').innerHTML=bits.join('<br>');
    pbStep(4);
  };
  document.getElementById('qprgo').onclick=function(){
    var sel=document.getElementById('qprsec');
    var bar=document.getElementById('qprbar');
    bar.style.display='block';bar.firstChild.style.width='2%';
    document.getElementById('qprpct').textContent='0%';
    pbNote('');
    try{adGo(sel.value||cur)}catch(e){pbNote('حصل خطأ: '+e)}
  };

  var ob=new MutationObserver(function(){
    var cl=mb.querySelector('.clw'),host=document.getElementById('qprcover');
    if(cl&&host&&cl.parentNode!==host)host.appendChild(cl);
    var at=document.getElementById('adm');
    if(at)pbProg(at.textContent||'');
  });
  ob.observe(mb,{childList:true,subtree:true,characterData:true});
}
function pbInit(){
  if(!window.MutationObserver)return;
  try{new MutationObserver(pbHook).observe(document.body,{childList:true,subtree:true})}catch(e){}
  pbHook();
  setTimeout(pbHook,500);
  setTimeout(pbHook,1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pbInit);else pbInit();
