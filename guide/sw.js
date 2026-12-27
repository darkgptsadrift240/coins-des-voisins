/* Le guide sans réseau : on sert ce qui est gardé sur l’appareil, pis on se met à jour quand y a du réseau. Il s’occupe juste du guide, pas du reste du site. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open('guide'),k=u.pathname.replace(/index\.html$/,''),g=await c.match(k,{ignoreSearch:true}),neuf=()=>fetch(e.request).then(r=>{if(r.ok&&g)c.put(k,r.clone());return r});
  /* les gros morceaux bougent pas : direct de l’appareil. Les pages : le réseau d’abord, deux secondes et demie max */if(g&&/\/(ia|q)\//.test(k)&&!k.endsWith('reserve.bin')&&!k.endsWith('nature.json'))return g;
  if(g)return Promise.race([neuf(),new Promise((o,n)=>setTimeout(()=>n(Error('lent')),2500))]).catch(()=>g);return neuf()})())});
