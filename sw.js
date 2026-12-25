// (c) 2026 Dennis Hermann, Hermann's Repair, Bremen. Alle Rechte vorbehalten.
// Pfeilo Offline-Cache: immer zuerst aus dem Netz (frisch geprüft), sonst aus dem Cache
const CACHE='pfeilo-v2.7.0';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pfeilo-')&&n!==CACHE).map(n=>caches.delete(n)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url);
  // version.json nie aus einem Zwischenspeicher – damit die Update-Prüfung stimmt
  if(u.pathname.endsWith('/version.json')){e.respondWith(fetch(q,{cache:'no-store'}));return}
  // Seitenaufrufe beim Server neu prüfen (umgeht den 10-Minuten-Zwischenspeicher von GitHub)
  const net=q.mode==='navigate'?fetch(q.url,{cache:'no-cache'}):fetch(q);
  e.respondWith(net.then(r=>{if(r.ok&&u.origin===location.origin){const copy=r.clone();caches.open(CACHE).then(c=>c.put(q.mode==='navigate'?'./index.html':q,copy))}return r})
    .catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
