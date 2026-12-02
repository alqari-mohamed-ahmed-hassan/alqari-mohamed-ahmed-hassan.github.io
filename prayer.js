(function(){
'use strict';
var LAT=30.0444,LNG=31.2357,TZ='Africa/Cairo';
var NAMES={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
var ORDER=['fajr','dhuhr','asr','maghrib','isha'];
var PRE={fajr:'قوموا لربكم، ففي الفجر بركة اليوم كله.',dhuhr:'استريحوا بالصلاة من زحمة اليوم.',asr:'صلاة العصر نور يحفظ يومكم.',maghrib:'اختموا نهاركم بصلاة وذكر.',isha:'اجعلوا ختام يومكم طمأنينة بالصلاة.'};
var DHIKR=['اللهم صلِّ وسلِّم على سيدنا محمد صلى الله عليه وسلم','سبحان الله وبحمده، سبحان الله العظيم','الحمد لله','اللهم صلِّ على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد','سبحان الله','لا إله إلا الله','الله أكبر','أستغفر الله العظيم','لا حول ولا قوة إلا بالله','اللهم صلِّ على سيدنا محمد صلى الله عليه وسلم'];
var R=Math.PI/180;
function fix(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a}
function sin(d){return Math.sin(d*R)}function cos(d){return Math.cos(d*R)}function tan(d){return Math.tan(d*R)}
function asin(x){return Math.asin(x)/R}function acos(x){return Math.acos(x)/R}function atan2(y,x){return Math.atan2(y,x)/R}
function jdOf(y,m,d){if(m<=2){y-=1;m+=12}var A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){var D=jd-2451545,g=fix(357.529+0.98560028*D,360),q=fix(280.459+0.98564736*D,360),L=fix(q+1.915*sin(g)+0.020*sin(2*g),360),e=23.439-0.00000036*D,RA=atan2(cos(e)*sin(L),cos(L))/15;return{decl:asin(sin(e)*sin(L)),eqt:q/15-fix(RA,24)}}
function cairoOffsetHours(y,m,d){try{var dt=new Date(Date.UTC(y,m-1,d,10,0,0));var f=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour12:false,hour:'numeric',timeZoneName:'shortOffset'}).formatToParts(dt);var z=f.filter(function(p){return p.type=='timeZoneName'})[0].value;var mm=/GMT([+-]\d+)/.exec(z);return mm?+mm[1]:2}catch(e){return 2}}
function timesFor(y,m,d){
 var tz=cairoOffsetHours(y,m,d),jd=jdOf(y,m,d)-LNG/(15*24);
 function angT(ang,t,ccw){var s=sunPos(jd+t/24),mid=fix(12-s.eqt,24),v=acos((-sin(ang)-sin(s.decl)*sin(LAT))/(cos(s.decl)*cos(LAT)))/15;return mid+(ccw?-v:v)}
 function asrT(t){var s=sunPos(jd+t/24),mid=fix(12-s.eqt,24),a=-Math.atan(1/(1+tan(Math.abs(LAT-s.decl))))/R;var v=acos((-sin(a)-sin(s.decl)*sin(LAT))/(cos(s.decl)*cos(LAT)))/15;return mid+v}
 var t={fajr:5,sunrise:6,dhuhr:12,asr:13,sunset:18,maghrib:18,isha:18};
 for(var i=0;i<2;i++){
  var s=sunPos(jd+t.dhuhr/24);var mid=fix(12-s.eqt,24);
  t={fajr:angT(19.5,t.fajr,true),dhuhr:mid,asr:asrT(t.asr),maghrib:angT(0.833,t.maghrib,false),isha:angT(17.5,t.isha,false)};
  t.sunrise=t.fajr;t.sunset=t.maghrib;
 }
 var out={},adj=tz-LNG/15;
 ORDER.forEach(function(k){var h=t[k]+adj;out[k]=Date.UTC(y,m-1,d,0,0,0)+Math.round(h*60)*60000-tz*3600000});
 return out;
}
function cairoParts(ms){var p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms)).split('-');return{y:+p[0],m:+p[1],d:+p[2]}}
function fmt(ms){return new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(ms))}
var OFF=0;try{var pc=new URLSearchParams(location.search).get('pclock');if(pc){var m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?$/.exec(pc);if(m){var o=cairoOffsetHours(+m[1],+m[2],+m[3]);OFF=Date.UTC(+m[1],+m[2]-1,+m[3],+m[4]-o,+m[5],+(m[6]||0))-Date.now()}}}catch(e){}
function now(){return Date.now()+OFF}
function dayList(ms){var c=cairoParts(ms),res=[];[-1,0,1].forEach(function(k){var t=timesFor(c.y,c.m,c.d+k>0?c.d+k:c.d);var dd=new Date(Date.UTC(c.y,c.m-1,c.d+k));t=timesFor(dd.getUTCFullYear(),dd.getUTCMonth()+1,dd.getUTCDate());ORDER.forEach(function(n){res.push({n:n,t:t[n]})})});res.sort(function(a,b){return a.t-b.t});return res}
function nextPrayer(ms){var l=dayList(ms);for(var i=0;i<l.length;i++)if(l[i].t>ms)return l[i];return l[l.length-1]}
window.PRAYER={timesFor:timesFor,next:function(){return nextPrayer(now())},fmt:fmt};

var css=document.createElement('style');
css.textContent='#dk{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:400;pointer-events:none;opacity:0;transition:opacity .8s;background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#dk.on{opacity:1}#dk div{max-width:82%;text-align:center;background:var(--card2,#0e2a66);color:var(--gold2,#f3d98e);border:1.5px solid var(--gold,#d9b25f);border-radius:22px;padding:22px 26px;font-size:24px;line-height:1.9;box-shadow:0 10px 40px var(--shadow,rgba(0,0,0,.5))}'
+'#pb{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);width:min(92%,440px);z-index:390;background:var(--card2,#0e2a66);color:var(--text,#f7f1de);border:1.5px solid var(--gold,#d9b25f);border-radius:18px;padding:14px 16px;box-shadow:0 10px 36px var(--shadow,rgba(0,0,0,.55));direction:rtl;line-height:1.8;font-size:17px}#pb b{color:var(--gold2,#f3d98e);display:block;font-size:19px}#pb button{margin-top:8px;margin-inline-end:8px;background:transparent;color:var(--gold2,#f3d98e);border:1px solid var(--gold,#d9b25f);border-radius:12px;padding:6px 14px;font:inherit}'
+'#pt{position:fixed;left:8px;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:80;display:flex;align-items:center;gap:4px;opacity:.9;background:var(--card2,#0e2a66);color:var(--gold2,#f3d98e);border:1.5px solid var(--gold,#d9b25f);border-radius:14px;padding:3px 9px;font:inherit;font-size:11.5px;line-height:1.5;box-shadow:0 4px 16px var(--shadow,rgba(0,0,0,.45));direction:rtl}';
document.head.appendChild(css);

var audio=new Audio('adhan.mp3');audio.preload='none';var unlocked=false;
function on(){try{return localStorage.adhanOn=='1'}catch(e){return false}}
function prime(){if(unlocked)return;try{var v=audio.volume;audio.volume=0;var p=audio.play();if(p&&p.then)p.then(function(){audio.pause();audio.currentTime=0;audio.volume=v;unlocked=true}).catch(function(){audio.volume=v});else{audio.pause();audio.volume=v;unlocked=true}}catch(e){}}
['pointerdown','touchend','keydown'].forEach(function(ev){document.addEventListener(ev,function h(){if(on()){prime()}},{passive:true})});

var btn=document.createElement('button');btn.id='pt';btn.type='button';btn.setAttribute('aria-label','صوت الأذان');
function paint(){var n=nextPrayer(now());btn.textContent=(on()?'🔔 ':'🔕 ')+NAMES[n.n]+' '+fmt(n.t)}
btn.onclick=function(){var v=!on();try{localStorage.adhanOn=v?'1':'0'}catch(e){}if(v){prime();box('<b>تم تشغيل صوت الأذان</b>هيشتغل الأذان في وقت الصلاة طالما الموقع مفتوح على الشاشة.',9000)}else{stopAdhan();box('<b>تم إيقاف صوت الأذان</b>هتفضلوا تشوفوا التنبيهات من غير صوت.',6000)}paint()};
function mount(){if(!document.body){return setTimeout(mount,50)}document.body.appendChild(btn);paint()}
mount();

var bt=null;
function box(html,ms,extra){var o=document.getElementById('pb');if(o)o.remove();var d=document.createElement('div');d.id='pb';d.innerHTML=html+(extra||'');var c=document.createElement('button');c.textContent='إغلاق';c.onclick=function(){d.remove()};d.appendChild(c);document.body.appendChild(d);clearTimeout(bt);if(ms)bt=setTimeout(function(){if(d.parentNode)d.remove()},ms);return d}
function stopAdhan(){try{audio.pause();audio.currentTime=0}catch(e){}}
function num(n){return n.toLocaleString('ar-EG')}
function showPre(n,ms){var mins=Math.max(1,Math.ceil((n.t-now())/60000));var when=mins>=3?'باقي ٣ دقائق':mins==2?'باقي دقيقتان':'باقي أقل من دقيقة';box('<b>'+when+' على أذان '+NAMES[n.n]+'</b>'+PRE[n.n],30000)}
function showNow(n,late){var d=box('<b>حان الآن وقت '+NAMES[n.n]+'</b>حيَّ على الصلاة، حيَّ على الفلاح.',late?20000:60000);
 if(on()&&!late){var p;try{p=audio.play()}catch(e){}if(p&&p.catch)p.catch(function(){box('<b>حان الآن وقت '+NAMES[n.n]+'</b>اضغطوا على زر الجرس تحت عشان يشتغل الأذان.',20000)});
  var s=document.createElement('button');s.textContent='إيقاف الأذان';s.onclick=function(){stopAdhan();s.remove()};d.appendChild(s);audio.onended=function(){if(s.parentNode)s.remove()}}}
var fired={};
function tick(){var t=now(),l=dayList(t);paint();
 for(var i=0;i<l.length;i++){var p=l[i],key=p.n+'@'+p.t,dt=p.t-t;
  if(dt>0&&dt<=180000&&!fired['p'+key]){fired['p'+key]=1;showPre(p)}
  if(dt<=0&&dt>-300000&&!fired['n'+key]){fired['n'+key]=1;showNow(p,dt<-30000)}}}
setInterval(tick,1000);setTimeout(tick,1500);

function dhikr(t,s){s=(+s>0?+s:5);var e=document.createElement('div');e.id='dk';e.setAttribute('role','status');var i=document.createElement('div');i.textContent=t;e.appendChild(i);document.body.appendChild(e);setTimeout(function(){e.classList.add('on')},50);var ms=s*1000;setTimeout(function(){e.classList.remove('on')},ms);setTimeout(function(){e.remove()},ms+1000)}
function go(){if(!document.body)return setTimeout(go,50);var D=DHIKR.map(function(t){return{t:t,s:5}});fetch('azkar.json?x='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():D}).catch(function(){return D}).then(function(L){if(!Array.isArray(L)||!L.length)L=D;var i=0;try{i=parseInt(localStorage.azi)||0}catch(e){}var z=L[i%L.length];try{localStorage.azi=String((i+1)%L.length)}catch(e){}dhikr(z.t,z.s)})}
go();
})();
