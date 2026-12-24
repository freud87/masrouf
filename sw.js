const CACHE='masrouf-v1';
const FICHIERS=['./','index.html','manifest.json','icon-192.png','icon-512.png','ferico.png','sabico.png'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FICHIERS.map(f=>c.add(f)))));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('masrouf-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())
));
// Réseau d'abord, cache en secours. Les appels au Web App ne sont jamais interceptés.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net'))return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok){const copie=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copie)))}
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||Response.error()))
  );
});
