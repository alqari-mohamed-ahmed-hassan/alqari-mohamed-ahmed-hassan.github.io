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
function pbNote(t,err){
  var e=document.getElementById('qprnote');if(!e)return;
  e.className='qprnote'+(err?' qprerr':'');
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
  if(p!==null&&pbProg._p!==p){
    pbProg._p=p;
    bar.classList.remove('err');
    bar.firstChild.style.width=p+'%';
    pct.textContent=p+'%';
  }
  if(/فشلت/.test(t)&&pbProg._e!==t){pbProg._e=t;bar.classList.add('err');pct.textContent='وقف';pbNote(t,1)}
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
   '<div class="qprnote" id="qprnote"></div>'+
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

  var resume=null;
  if(QPR_PEND&&QPR_PEND.sec===cur){
    resume=QPR_PEND;QPR_PEND=null;QPR_RESUME_ID=resume.id;
    if(resume.title)a1.value=resume.title;
    if(resume.s!=null&&resume.e!=null)window.SQSE={s:resume.s,e:resume.e};
    if(resume.th){try{fetch(resume.th).then(function(r){return r.blob()}).then(function(b){window.SQCOVER=b}).catch(function(){})}catch(e){}}
    pbNote('كمّلي المسودة: اختاري نفس الملف '+(resume.name||'')+(resume.size?(' ('+qprFmt(resume.size)+')'):'')+' والرفع هيكمل من آخر جزء وقف عنده');
  }

  document.getElementById('qprpick').onclick=function(){pbNote('');a4.click()};
  a4.addEventListener('change',function(){
    if(!hasFile())return;
    pbNote('');
    if(resume&&resume.s!=null&&resume.e!=null){
      var rr=resume,t0=setInterval(function(){
        var host=document.getElementById('qprcover');
        var rs=host?host.querySelectorAll('input[type=range]'):[];
        if(rs.length===2&&+rs[0].max>0){
          rs[0].value=rr.s;rs[0].dispatchEvent(new Event('input'));
          rs[1].value=rr.e;rs[1].dispatchEvent(new Event('input'));
          clearInterval(t0);
        }
      },300);
      setTimeout(function(){clearInterval(t0)},6000);
    }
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
    pbProg._p=0;pbProg._e=null;
    pbNote('');
    qprSaveDraft(sel.value||cur);
    try{adGo(sel.value||cur)}catch(e){pbNote('حصل خطأ: '+e)}
  };

  var busy=false;
  var ob=new MutationObserver(function(){
    if(busy)return;
    busy=true;
    try{
      var cl=mb.querySelector('.clw'),host=document.getElementById('qprcover');
      if(cl&&host&&cl.parentNode!==host)host.appendChild(cl);
      var at=document.getElementById('adm');
      if(at){pbProg(at.textContent||'');qprAfter(at.textContent||'')}
    }finally{busy=false}
  });
  ob.observe(mb,{childList:true,subtree:true,characterData:true});
}
/* ---------- المسودات ---------- */
var QPR_PEND=null,QPR_CUR=null,QPR_RESUME_ID=null;
function qprDR(){try{var a=JSON.parse(localStorage.getItem('qdrafts')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function qprDS(a){try{localStorage.setItem('qdrafts',JSON.stringify(a.slice(0,20)))}catch(e){}}
function qprBlobURL(b){return new Promise(function(res){try{var r=new FileReader();r.onload=function(){res(String(r.result))};r.onerror=function(){res(null)};r.readAsDataURL(b)}catch(e){res(null)}})}
function qprFmt(b){b=b||0;return b>1048576?(b/1048576).toFixed(1)+' ميجا':Math.round(b/1024)+' ك.ب'}
function qprSecName(k){try{var x=S.filter(function(y){return y[0]===k})[0];return x?(x[2]+' '+x[1]):k}catch(e){return k}}
function qprSaveDraft(sec){
  try{
    var a1=document.getElementById('a1'),a4=document.getElementById('a4'),a2=document.getElementById('a2');
    var f=((a4&&a4.files)||[])[0];
    var rec={id:'d'+Date.now(),ts:Date.now(),sec:sec,title:(a1&&a1.value||'').trim(),
      name:f?f.name:((a2&&a2.value||'').trim()?'رابط':''),size:f?f.size:0,lm:f?f.lastModified:0,
      link:(a2&&a2.value||'').trim(),s:null,e:null,th:null};
    if(window.SQSE){rec.s=window.SQSE.s;rec.e=window.SQSE.e}
    QPR_CUR=rec.id;
    var arr=qprDR().filter(function(x){return !(x.id===QPR_RESUME_ID)&&!(x.name===rec.name&&x.size===rec.size&&x.lm===rec.lm&&x.sec===rec.sec)});
    arr.unshift(rec);qprDS(arr);
    QPR_RESUME_ID=null;
    if(window.SQCOVER&&window.SQCOVER.size){
      qprBlobURL(window.SQCOVER).then(function(u){
        if(!u)return;
        var b=qprDR();
        for(var i=0;i<b.length;i++){if(b[i].id===rec.id){b[i].th=u;break}}
        qprDS(b);
      });
    }
  }catch(e){}
}
function qprAfter(t){
  try{
    if(/تمت الإضافة بنجاح/.test(t)&&QPR_CUR){
      qprDS(qprDR().filter(function(x){return x.id!==QPR_CUR}));
      QPR_CUR=null;
      qprSettings();
    }
  }catch(e){}
}
function qprSettings(){
  try{
    var l=document.querySelector('#app .list');
    if(!l)return;
    var n=qprDR().length,d=document.getElementById('qprdrafts');
    var hint=n?('عندك '+n+' مسودة ناقصة، تكمّليها أو تمسحيها'):'مفيش مسودات دلوقتي';
    if(d){var s=d.querySelector('.hint');if(s&&s.textContent!==hint)s.textContent=hint;return}
    d=document.createElement('div');
    d.className='row';d.id='qprdrafts';
    d.innerHTML='<div class="n">📤</div>المسودات<span class="hint">'+hint+'</span>';
    d.onclick=qprDrafts;
    l.insertBefore(d,l.firstChild);
  }catch(e){}
}
function qprDrafts(){
  var a=qprDR(),h='<h3>المسودات</h3>';
  if(!a.length)h+='<p class="hint">مفيش مسودات. أي رفع تبدأيه وتقفليه هيظهر هنا.</p>';
  else{
    h+='<p class="hint">لو بدأتي رفع وسيبتي الصفحة، كمّلي من هنا. الملف نفسه لازم تختاريه تاني، والرفع بيكمل من آخر جزء وقف عنده.</p>';
    for(var i=0;i<a.length;i++){
      var d=a[i];
      h+='<div class="qprd"><div class="qprdt">'+((d.title||'بدون عنوان'))+'</div><div class="qprdm">'+qprSecName(d.sec)+' • '+(d.name||'')+' • '+qprFmt(d.size)+(d.s!=null?(' • مقصوص '+d.s+'–'+d.e+' ث'):'')+'</div><div class="qprdb"><button class="qprnext" onclick="qprGo(\''+d.id+'\')">كمّل</button><button class="qprnext qprdel" onclick="qprDel(\''+d.id+'\')">امسح</button></div></div>';
    }
  }
  adM(h);}
function qprDel(id){
  var a=qprDR(),d=null;
  a=a.filter(function(x){if(x.id===id){d=x;return false}return true});
  qprDS(a);
  try{
    if(d&&d.name&&d.size){
      var Q=JSON.parse(localStorage.upq||'{}'),k=d.name+'|'+d.size+'|'+d.lm;
      if(Q[k]){delete Q[k];localStorage.upq=JSON.stringify(Q)}
    }
  }catch(e){}
  try{var row=document.getElementById('qprdrafts');if(row&&row.parentNode)row.parentNode.removeChild(row)}catch(e){}
  qprSettings();
  qprDrafts();
}
function qprGo(id){
  var a=qprDR(),d=null;
  for(var i=0;i<a.length;i++)if(a[i].id===id)d=a[i];
  if(!d)return;
  QPR_PEND=d;
  try{adX()}catch(e){}
  setTimeout(function(){try{addUI(d.sec)}catch(e){}},150);
}
function pbTick(){
  if(pbTick._b)return;
  pbTick._b=1;
  try{pbHook();qprSettings()}finally{pbTick._b=0}
}
function pbInit(){
  if(!window.MutationObserver)return;
  try{new MutationObserver(pbTick).observe(document.body,{childList:true,subtree:true})}catch(e){}
  pbTick();
  setTimeout(pbTick,500);
  setTimeout(pbTick,1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pbInit);else pbInit();
