const C='qari-v28';
const MT={mp4:'video/mp4',m4v:'video/mp4',mov:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'};
function retype(resp,path){try{const ext=(path.split('.').pop()||'').toLowerCase(),mt=MT[ext];if(!mt||!resp)return resp;const h=new Headers(resp.headers);h.set('Content-Type',mt);return new Response(resp.body,{status:resp.status,statusText:resp.statusText,headers:h})}catch(e){return resp}}

const SZ=new Map();async function hl(f,i){try{const r=await fetch(f+'.p'+i,{cache:'no-store'});if(!r.ok)return 0;return (await r.arrayBuffer()).byteLength}catch(e){return 0}}async function rsz(f,n){const a=[];for(let s=0;s<n;s+=8){const ch=await Promise.all(Array.from({length:Math.min(8,n-s)},function(_,j){return hl(f,s+j)}));a.push.apply(a,ch)}if(!a.every(function(x){return x>0}))throw 0;return a}
async function szs(f,n,sp){const k=f+'|'+n;if(SZ.has(k))return SZ.get(k);let a=null;if(sp){const t=sp.split(',').map(Number);if(t.length==n&&t.every(x=>x>0))a=t}
 if(a){const h0=await hl(f,0);if(!h0||h0!=a[0])a=null}if(!a)a=await rsz(f,n);
 const o=[0];a.forEach(x=>o.push(o[o.length-1]+x));const v={a,o,total:o[o.length-1]};SZ.set(k,v);return v}
async function stitch(r,u){const q=u.searchParams,f=q.get('u'),n=+q.get('n'),mt=q.get('m')||'application/octet-stream';
 const pm=/^(media[12]?)\/([\w.\-\/]+)$/.exec(f),rep=pm?pm[1]:'',bse=pm?('https://raw.githubusercontent.com/alqari-mohamed-ahmed-hassan/'+(rep=='media'?'alqari-mohamed-ahmed-hassan.github.io':rep)+'/main/'):'',fp=pm?(bse+(rep=='media'?'media/':'')+pm[2]):'';
 if(!pm||!(n>0)||/\.\./.test(f))return new Response('',{status:400});
 const z=await szs(fp,n,q.get('s')),o=z.o,total=z.total;let s=0,e=total-1;const rg=r.headers.get('range'),m=/bytes=(\d*)-(\d*)/.exec(rg||'');
 if(m){if(m[1]!=='')s=+m[1];if(m[2]!=='')e=Math.min(+m[2],total-1);if(m[1]===''&&m[2]!==''){s=Math.max(0,total-(+m[2]));e=total-1}}
 if(s>e||s>=total)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
 const idx=b=>{let lo=0,hi=n-1;while(lo<hi){const mid=(lo+hi+1)>>1;if(o[mid]<=b)lo=mid;else hi=mid-1}return lo};
 const p0=idx(s),last=idx(e);let p=p0;const get=i=>fetch(fp+'.p'+i).then(x=>{if(!x.ok)throw 0;return x.arrayBuffer()});let nx=get(p);
 const st=new ReadableStream({async pull(c){if(p>last){c.close();return}const cur=nx;nx=p<last?get(p+1):null;const b=new Uint8Array(await cur);if(b.length!=o[p+1]-o[p])throw new Error('size');const a=p==p0?s-o[p]:0,z2=p==last?e-o[p]+1:b.length;c.enqueue(b.subarray(a,z2));p++;if(p>last)c.close()},cancel(){nx=null}});
 const h={'Content-Type':mt,'Accept-Ranges':'bytes','Content-Length':String(e-s+1),'Cache-Control':'no-store'};if(m)h['Content-Range']='bytes '+s+'-'+e+'/'+total;
 return new Response(st,{status:m?206:200,headers:h})}

/* ---- web push ---- */
self.addEventListener('push',function(e){
  var d={};
  try{ d = e.data ? e.data.json() : {}; }catch(err){ try{ d = {body: e.data ? e.data.text() : ''}; }catch(e2){ d = {}; } }
  var title = d.title || 'القارئ محمد أحمد حسن';
  var opts = {
    body: d.body || 'نزل جديد على الموقع',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'alqari',
    renotify: true,
    data: {url: d.url || './'}
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var target = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    for (var i=0;i<list.length;i++){
      var c = list[i];
      if ('focus' in c){ try{ if ('navigate' in c) c.navigate(target); }catch(_){} return c.focus(); }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  }));
});

self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(u.origin==location.origin&&u.pathname=='/__stitch'){e.respondWith(stitch(r,u).catch(()=>new Response('',{status:502})));return}
 if(u.origin==location.origin&&/^\/media\//.test(u.pathname)){e.respondWith((async()=>{const hr={};if(r.headers.has('range'))hr['Range']=r.headers.get('range');try{const x=await fetch('https://raw.githubusercontent.com/alqari-mohamed-ahmed-hassan/alqari-mohamed-ahmed-hassan.github.io/main'+u.pathname,{headers:hr});if(x.ok||x.status===206)return retype(x,u.pathname)}catch(err){}try{return await fetch(r)}catch(err2){return new Response('',{status:404})}})());return}
 if(u.origin==location.origin&&/^\/media[12]\//.test(u.pathname)){const pm=/^\/(media[12])\/(?:main\/)?(.+)$/.exec(u.pathname);if(!pm)return;const t='https://raw.githubusercontent.com/alqari-mohamed-ahmed-hassan/'+pm[1]+'/main/'+pm[2]+u.search;const hr={};if(r.headers.has('range'))hr['Range']=r.headers.get('range');e.respondWith(fetch(t,{headers:hr}).then(x=>retype(x,u.pathname)).catch(()=>new Response('',{status:502})));return}
 if(u.origin==location.origin&&/\/data\.json$/.test(u.pathname)){e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok){const c=x.clone();caches.open('qari-data').then(y=>y.put('/__data',c))}return x}).catch(()=>caches.open('qari-data').then(y=>y.match('/__data')).then(m=>m||new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}))));return}
 if(r.method!='GET'||u.origin!=location.origin||r.headers.has('range')||u.pathname.includes('/media/'))return;
 e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok&&!/admin/.test(u.pathname)&&!/data\.json/.test(u.pathname)){const c=x.clone();caches.open(C).then(y=>y.put(r,c))}return x}).catch(()=>caches.match(r)))});
