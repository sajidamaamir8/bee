// Smart Bee Farm — service worker (offline cache)
const CACHE='sbf-v9';
const ASSETS=['./','index.html','css/style.css','js/i18n.js','js/store.js','js/data.js','js/ai.js','js/app.js','manifest.webmanifest','data/wilayas-69.geojson'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
// Network-first: online users always get the newest files, and each online
// load refreshes the offline copy. The cache is only a fallback when offline.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const req=e.request;
  e.respondWith((async()=>{
    try{
      const res=await fetch(req);
      if(res && res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); }
      return res;
    }catch(err){
      const hit=await caches.match(req);
      if(hit) return hit;
      if(req.mode==='navigate'){ const fb=await caches.match('index.html'); if(fb) return fb; }
      return Response.error();
    }
  })());
});
