const C='qari-v23';
const SZ=new Map();
const RAWREPO=r=>'https://raw.githubusercontent.com/alqari-mohamed-ahmed-hassan/'+r+'/main/';
const SITEREPO='alqari-mohamed-ahmed-hassan.github.io';
let MAP=null,MAPT=0,MAPP=null;
async function mmap(){const n=Date.now();if(MAP&&n-MAPT<60000)return MAP;if(!MAPP)MAPP=fetch('/media-map.json',{cache:'no-store'}).then(x=>x.ok?x.json():{}).catch(()=>({}));MAP=await MAPP;MAPT=n;MAPP=null;return MAP}
async function cands(path){const m=await mmap(),o=[];if(m[path]&&!/^https?:/i.test(m[path]))o.push(RAWREPO(m[path]));o.push('');o.push(RAWREPO(SITEREPO));return o}
async function hl(f,i){const list=Array.isArray(f)?f:[f];for(const b of list){try{const r=await fetch((b||'')+f0(f)+'.p'+i,{cache:'no-store'});if(!r.ok)continue;return (await r.arrayBuffer()).byteLength}catch(e){}}return 0}
function f0(f){return Array.isArray(f)?f._p||'':f}
async function rsz(f,n){const a=[];for(let s=0;s<n;s+=8){const ch=await Promise.all(Array.from({length:Math.min(8,n-s)},function(_,j){return hl(f,s+j)}));a.push.apply(a,ch)}if(!a.every(function(x){return x>0}))throw 0;return a}
async function szs(f,n,sp){const k=f0(f)+'|'+n;if(SZ.has(k))return SZ.get(k);let a=null;if(sp){const t=sp.split(',').map(Number);if(t.length==n&&t.every(x=>x>0))a=t}
 if(a){const h0=await hl(f,0);if(!h0||h0!=a[0])a=null}if(!a)a=await rsz(f,n);
 const o=[0];a.forEach(x=>o.push(o[o.length-1]+x));const v={a,o,total:o[o.length-1]};SZ.set(k,v);return v}
function mkBases(path,bases){bases._p=path;return bases}
async function stitch(r,u){const q=u.searchParams,f=q.get('u'),n=+q.get('n'),mt=q.get('m')||'application/octet-stream';
 const pm=/^(media[12]?)\/([\w.\-\/]+)$/.exec(f);
 if(!pm||!(n>0)||/\.\./.test(f))return new Response('',{status:400});
 const rep=pm[1],path=rep=='media'?f:pm[2];
 if(rep=='media'){const mv=(await mmap())[f];if(mv&&/^https?:/i.test(mv))return Response.redirect(mv,302)}
 const fp=rep=='media'?mkBases(f,await cands(f)):mkBases(path,[RAWREPO(rep)]);
 const z=await szs(fp,n,q.get('s')),o=z.o,total=z.total;let s=0,e=total-1;const rg=r.headers.get('range'),m=/bytes=(\d*)-(\d*)/.exec(rg||'');
 if(m){if(m[1]!=='')s=+m[1];if(m[2]!=='')e=Math.min(+m[2],total-1);if(m[1]===''&&m[2]!==''){s=Math.max(0,total-(+m[2]));e=total-1}}
 if(s>e||s>=total)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
 const idx=b=>{let lo=0,hi=n-1;while(lo<hi){const mid=(lo+hi+1)>>1;if(o[mid]<=b)lo=mid;else hi=mid-1}return lo};
 const p0=idx(s),last=idx(e);let p=p0;
 const get=async i=>{for(const b of fp){try{const x=await fetch((b||'')+fp._p+'.p'+i);if(x.ok)return await x.arrayBuffer()}catch(e){}}throw 0};
 let nx=get(p);
 const st=new ReadableStream({async pull(c){if(p>last){c.close();return}const cur=nx;nx=p<last?get(p+1):null;const b=new Uint8Array(await cur);if(b.length!=o[p+1]-o[p])throw new Error('size');const a=p==p0?s-o[p]:0,z2=p==last?e-o[p]+1:b.length;c.enqueue(b.subarray(a,z2));p++;if(p>last)c.close()},cancel(){nx=null}});
 const h={'Content-Type':mt,'Accept-Ranges':'bytes','Content-Length':String(e-s+1),'Cache-Control':'no-store'};if(m)h['Content-Range']='bytes '+s+'-'+e+'/'+total;
 return new Response(st,{status:m?206:200,headers:h})}
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(u.origin==location.origin&&u.pathname=='/__stitch'){e.respondWith(stitch(r,u).catch(()=>new Response('',{status:502})));return}
 if(u.origin==location.origin&&/^\/media\//.test(u.pathname)){e.respondWith((async()=>{const path=u.pathname.slice(1),hr={};if(r.headers.has('range'))hr['Range']=r.headers.get('range');
  const mv0=(await mmap())[path];if(mv0&&/^https?:/i.test(mv0))return Response.redirect(mv0,302);
  const list=await cands(path);let last=null;
  for(const b of list){const url=b?b+path+u.search:u.pathname+u.search;const x=await fetch(url,{headers:hr}).catch(()=>null);if(x&&x.ok)return x;if(x)last=x}
  return last||new Response('',{status:404})})());return}
 if(u.origin==location.origin&&/^\/media[12]\//.test(u.pathname)){const pm=/^\/(media[12])\/(?:main\/)?(.+)$/.exec(u.pathname);if(!pm)return;const t=RAWREPO(pm[1])+pm[2]+u.search;const hr={};if(r.headers.has('range'))hr['Range']=r.headers.get('range');e.respondWith(fetch(t,{headers:hr}).catch(()=>new Response('',{status:502})));return}
 if(u.origin==location.origin&&/\/data\.json$/.test(u.pathname)){e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok){const c=x.clone();caches.open('qari-data').then(y=>y.put('/__data',c))}return x}).catch(()=>caches.open('qari-data').then(y=>y.match('/__data')).then(m=>m||new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}))));return}
 if(r.method!='GET'||u.origin!=location.origin||r.headers.has('range')||u.pathname.includes('/media/'))return;
 e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok&&!/admin/.test(u.pathname)&&!/data\.json/.test(u.pathname)){const c=x.clone();caches.open(C).then(y=>y.put(r,c))}return x}).catch(()=>caches.match(r)))});
