// EDGE Capital Planner — offline cache (stale-while-revalidate)
const CACHE='edge-capital-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const INDEX=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 const key=r.mode==='navigate'?INDEX:r;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const cached=await c.match(key,{ignoreSearch:true});
  const update=fetch(r).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res;}).catch(()=>null);
  if(cached){e.waitUntil(update);return cached;}
  return (await update)||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}});
 })());
});
