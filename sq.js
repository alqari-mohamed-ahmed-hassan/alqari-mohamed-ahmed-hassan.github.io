var SQSVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>';
function SB(){return '<button class="sqb" onclick="sqOpen()" aria-label="بحث">'+SQSVG+'</button>'}
function sqMount(){try{var t=document.querySelector('.top');if(!t||t.querySelector('.sqb'))return;var b=document.createElement('button');b.className='sqb';b.setAttribute('aria-label','بحث');b.setAttribute('onclick','sqOpen()');b.innerHTML=SQSVG;t.insertBefore(b,t.firstChild)}catch(e){}}
function sqBuild(){if(document.getElementById('sq'))return;
 var w=document.createElement('div');w.id='sq';w.className='sqw';w.setAttribute('aria-hidden','true');
 w.innerHTML='<div class="sqin"><button class="sqx" onclick="sqClose()" aria-label="اغلاق">✕</button><input id="sqi" class="sqi" type="search" placeholder="اكتبي اسم سورة أو آية أو عنوان" oninput="sqRun()"><div id="sqr" class="sqr"></div></div>';
 document.body.appendChild(w);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')sqClose()});
 sqStyle();}
function sqStyle(){if(document.getElementById('sqst'))return;var s=document.createElement('style');s.id='sqst';
 s.textContent='.sqg{font-size:12px;opacity:.65;margin:10px 2px 4px}.sqcard{display:flex;align-items:center;gap:10px;padding:10px 12px;margin:4px 0;border:1px solid currentColor;border-radius:12px;cursor:pointer}.sqcard .n{font-size:19px;font-weight:700;flex:1}.sqcard .c{font-size:12px;opacity:.7}.sqsub{font-size:12px;opacity:.6;margin-top:2px}';
 document.head.appendChild(s);}
function sqOpen(){sqBuild();var w=document.getElementById('sq');if(!w)return;w.classList.add('on');w.setAttribute('aria-hidden','false');var i=document.getElementById('sqi');i.value='';sqRun();setTimeout(function(){try{i.focus()}catch(e){}},80)}
function sqClose(){var w=document.getElementById('sq');if(!w)return;w.classList.remove('on');w.setAttribute('aria-hidden','true')}

/* ---------- normalization (same rules as the index build) ---------- */
function sqN(t){t=String(t||'').replace(/[\u0660-\u0669\u06F0-\u06F9]/g,function(c){var i='٠١٢٣٤٥٦٧٨٩'.indexOf(c);if(i<0)i='۰۱۲۳۴۵۶۷۸۹'.indexOf(c);return i<0?'':String(i)});
 t=t.replace(/\u0671/g,'\u0627').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
 t=t.replace(/[أإآٱ]/g,'ا').replace(/ی/g,'ي').replace(/ک/g,'ك').replace(/ھ/g,'ه').replace(/ۃ/g,'ه').replace(/ى/g,'ي').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه');
 t=t.replace(/[^\w\s\u0621-\u064A]/g,' ');t=t.replace(/[^\u0621-\u064A\s0-9]/g,' ');
 return t.replace(/\s+/g,' ').trim();}
function sqAR(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}

/* ---------- data ---------- */
var SQM=null,SQMP=null,SQQ=null,SQQP=null;
function sqMap(cb){if(SQM)return cb();if(!SQMP)SQMP=fetch('sqmap.json?v=2').then(function(r){return r.json()}).then(function(j){SQM=j}).catch(function(){SQM={items:[],names:[],secs:{}}});SQMP.then(cb)}
function sqQuran(cb){if(SQQ)return cb();if(!SQQP)SQQP=fetch('quran.json').then(function(r){return r.json()}).then(function(j){SQQ=(j&&j.s)||[]}).catch(function(){SQQ=[]});SQQP.then(cb)}

var SQN=null;
function sqNames(){if(SQN)return SQN;SQN=[];var src=(SQM&&SQM.names)||(typeof MUSHAF!=='undefined'?MUSHAF:[]);
 for(var i=0;i<src.length;i++)SQN.push({n:i+1,nm:src[i],q:sqN(src[i])});
 SQN.sort(function(a,b){return b.q.length-a.q.length});return SQN;}

function sqFindSurah(nq){
 var q=nq.replace(/^سوره\s+/,'').replace(/\s+سوره$/,'').trim();if(!q)return 0;
 var L=sqNames();
 for(var i=0;i<L.length;i++){var x=L[i];
  if(q===x.q)return x.n;
  if(x.q.indexOf('ال')===0&&q===x.q.slice(2))return x.n;
  if(q.indexOf('ال')===0&&q.slice(2)===x.q)return x.n;}
 return 0;}

/* ---------- render ---------- */
function sqItemRow(it,label){var d=D.sections[it.k]||[],x=d[it.i]||{};var t=x.title||'بدون عنوان';
 return '<div class="sqit" onclick="sqGo(\''+it.k+'\','+it.i+')">'+esc(t)+(label?'<div class="sqsub">'+label+'</div>':'')+'</div>'}
function sqSecName(k){return (SQM&&SQM.secs&&SQM.secs[k])||k}
function sqAyahLabel(it){var L=sqNames(),nm='';for(var i=0;i<L.length;i++)if(L[i].n===it.s){nm=L[i].nm;break}
 if(it.h==='juz30'){var jn='';for(var k=0;k<L.length;k++)if(L[k].n===it.nm)jn=L[k].nm;return 'جزء عمّ — فيه '+(jn||'سورة النبأ')}
 return 'سورة '+nm+' — من الآية '+sqAR(it.a||1)}

function sqRun(){
 var box=document.getElementById('sqr');if(!box)return;
 var raw=document.getElementById('sqi').value||'';var nq=sqN(raw);
 if(nq.length<2){box.innerHTML='<div class="sqh">اكتبي حرفين على الأقل — اسم سورة، أو كلمة من آية، أو عنوان</div>';return}
 sqMap(function(){
  var sn=sqFindSurah(nq),out=[],seen={},used=0;
  if(sn){
   var nm='';var L=sqNames();for(var i=0;i<L.length;i++)if(L[i].n===sn){nm=L[i].nm;break}
   out.push('<div class="sqcard" onclick="sqText('+sn+')"><div class="n">سورة '+esc(nm)+'</div><div class="c">اقرئي السورة ›</div></div>');
   var full=[],clip=[];
   (SQM.items||[]).forEach(function(it){
    if(it.s===sn){if(it.h==='title'||it.h==='title+ayah')full.push(it);else clip.push(it)}
    else if(it.h==='juz30'&&sn>=78&&sn<=114)full.push(it)});
   if(full.length){out.push('<div class="sqg">تلاوات السورة</div>');full.forEach(function(it){seen[it.k+'/'+it.i]=1;if(it.h==='juz30')it.nm=sn;out.push(sqItemRow(it,sqAyahLabel(it)+' · '+sqSecName(it.k)))})}
   if(clip.length){out.push('<div class="sqg">مقاطع فيها آيات من السورة</div>');clip.forEach(function(it){seen[it.k+'/'+it.i]=1;out.push(sqItemRow(it,sqAyahLabel(it)+' · '+sqSecName(it.k)))})}
  }
  var idx=[];for(var k in D.sections){(D.sections[k]||[]).forEach(function(x,i){var t=(x&&x.title)||'';if(t)idx.push({k:k,i:i,t:t,n:sqN(t)})})}
  var hits=idx.filter(function(x){return x.n.indexOf(nq)>=0&&!seen[x.k+'/'+x.i]}).slice(0,20);
  if(hits.length){out.push('<div class="sqg">'+(sn?'عناوين فيها «'+esc(raw)+'»':'العناوين')+'</div>');hits.forEach(function(x){seen[x.k+'/'+x.i]=1;out.push('<div class="sqit" onclick="sqGo(\''+x.k+'\','+x.i+')">'+esc(x.t)+'</div>')})}
  if(!sn&&nq.length>=4){sqQuran(function(){sqAyahSearch(nq,box,out,seen)})}
  else if(!out.length)box.innerHTML='<div class="sqh">مفيش نتيجة</div>';
  else box.innerHTML=out.join('');
 });
}

function sqAyahSearch(nq,box,out,seen){
 var res=[],byAyah={};(SQM.items||[]).forEach(function(it){byAyah[it.s+':'+it.a]=byAyah[it.s+':'+it.a]||[];byAyah[it.s+':'+it.a].push(it)});
 var L=sqNames();
 for(var si=0;si<SQQ.length&&res.length<8;si++){var arr=SQQ[si]||[];
  for(var ai=0;ai<arr.length;ai++){if(sqN(arr[ai]).indexOf(nq)>=0){res.push({s:si+1,a:ai+1});
   var its=byAyah[(si+1)+':'+(ai+1)]||[];its.forEach(function(it){if(!seen[it.k+'/'+it.i]){seen[it.k+'/'+it.i]=1;out.push(sqItemRow(it,sqAyahLabel(it)+' · '+sqSecName(it.k)))}});
   if(res.length>=8)break}}}
 if(res.length){var h=['<div class="sqg">آيات فيها «'+esc(nq)+'»</div>'];
  res.forEach(function(r){var nm='';for(var i=0;i<L.length;i++)if(L[i].n===r.s){nm=L[i].nm;break}
   h.push('<div class="sqit" onclick="sqText('+r.s+')">سورة '+esc(nm)+' — الآية '+sqAR(r.a)+'<div class="sqsub">افتحي نص السورة</div></div>')});
  out=out.concat(h);}
 box.innerHTML=out.length?out.join(''):'<div class="sqh">مفيش نتيجة</div>';
}

function sqGo(k,i){sqClose();
 try{if(location.hash.slice(1)!==k)location.hash=k}catch(e){}
 setTimeout(function(){try{if(typeof draw==='function')draw()}catch(e){}
  setTimeout(function(){
   var sel='[data-k="'+k+'"][data-i="'+i+'"]';
   var row=document.querySelector('.row'+sel)||document.querySelector('.vcard'+sel)||document.querySelector(sel);
   if(row){try{row.click();return}catch(e){}}
   try{gpPlay(k,i,{target:document.body,currentTarget:document.body,preventDefault:function(){},stopPropagation:function(){}})}catch(e){}
  },220)},60)}

function sqText(n){sqClose();try{if(window.p2TextFor){p2TextFor(n);return}}catch(e){}
 try{location.hash='surahs'}catch(e){}}


/* ---------- title helper: «سورة X (opening words) N» ---------- */
var SQQ2=null,SQQ2P=null;
function sqPlain(cb){if(SQQ2)return cb();if(!SQQ2P)SQQ2P=fetch('quran-plain.json').then(function(r){return r.json()}).then(function(j){SQQ2=(j&&j.s)||[]}).catch(function(){SQQ2=[]});SQQ2P.then(cb)}
function sqSkel(t){t=String(t||'').replace(/[اوياهء]/g,'');t=t.replace(/(.)\1+/g,'$1');return t.replace(/\s+/g,' ').trim()}
function sqCleanW(t){return String(t||'').replace(/[\u0670\u06DE\u06E9\u06E1\u06E2\u06D6-\u06ED]/g,'').replace(/\ufeff/g,'').replace(/\s+/g,' ').trim()}
function sqMake(sn,a){
 var L=sqNames(),nm='';for(var i=0;i<L.length;i++)if(L[i].n===sn){nm=L[i].nm;break}
 var ay=((SQQ2||[])[sn-1]||[])[a-1];if(!ay)return null;
 var w=sqCleanW(ay).split(' ').slice(0,4).join(' ');
 return 'سورة '+nm+' ('+w+') '+a;}
function sqAyahNum(nq){var m=/(?:الايه|ايه)\s*(\d+)/.exec(nq);return m?+m[1]:0}
function sqTitleFrom(text,cb){
 var nq=sqN(text||'');if(!nq){cb(null);return}
 sqMap(function(){
  var sn=sqFindSurah(nq);
  sqPlain(function(){
   if(sn){cb(sqMake(sn,sqAyahNum(nq)||1));return}
   var sk=sqSkel(nq);if(sk.length<6){cb(null);return}
   var best=null,bl=0;
   for(var s=0;s<SQQ2.length;s++){var arr=SQQ2[s]||[];
    for(var i=0;i<arr.length;i++){var sa=sqSkel(sqN(arr[i]));
     if(sa.indexOf(sk)>=0&&sk.length>bl){best={s:s+1,a:i+1};bl=sk.length}}}
   cb(best?sqMake(best.s,best.a):null);
  });
 });
}
window.sqTitleFrom=function(t,cb){sqTitleFrom(t,cb)};
window.sqSuggest=function(tid,sid){
 var src=document.getElementById(sid),dst=document.getElementById(tid);if(!dst)return;
 var v=(src&&src.value||dst.value||'').trim();
 if(!v){try{say('الصقي آية أو اكتبي اسم السورة الأول')}catch(e){}return}
 sqTitleFrom(v,function(res){
  if(res){dst.value=res;try{say('العنوان المقترح: '+res+' — عدّليه لو مش مظبوط')}catch(e){}}
  else{try{say('مش قادر أحدد السورة من الكلام ده — اكتبي العنوان بنفسك')}catch(e){}}});
};

function sqInit(){sqBuild();sqMount();sqMap(function(){});var a=document.getElementById('app');if(a&&window.MutationObserver){try{new MutationObserver(function(){sqMount()}).observe(a,{childList:true})}catch(e){}}setTimeout(sqMount,400);setTimeout(sqMount,1500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sqInit);else sqInit();
