// IX Obudowy – praca offline (iPad / telefon / komputer)
const C='ix-obudowy-202612220003',CORE=['./','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./three.min.js','./widok.jpg','./widok_glebia.png','/fonts/manrope-latin-wght-normal.woff2','/fonts/manrope-latin-ext-wght-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ix-obudowy-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html');
  // strona: najpierw sieć (świeża wersja), bez sieci z pamięci; reszta: najpierw pamięć
  if(page){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./'))));return;}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;})));});
