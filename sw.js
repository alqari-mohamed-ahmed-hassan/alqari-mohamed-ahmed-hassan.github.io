const C='qari-v10';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!='GET'||u.origin!=location.origin||r.headers.has('range')||u.pathname.includes('/media/'))return;
 e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok&&!/admin/.test(u.pathname)&&!/data\.json/.test(u.pathname)){const c=x.clone();caches.open(C).then(y=>y.put(r,c))}return x}).catch(()=>caches.match(r)))});
