const id='pocket-mail-1:'+self.registration.scope;
const shell=['./','./index.html','./site.webmanifest','./envelope.svg'];
// Update the envelope and encrypted core as a set. Keep the last working
// copy if connectivity drops during the upgrade.
const current='post-v3.bin';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(id);
  const updates=shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}));
  if(await cache.match('./post-v2.bin') && !await cache.match(current)){
    updates.push(new Request(new URL(current,self.registration.scope),{cache:'reload'}));
  }
  await cache.addAll(updates);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const cache=await caches.open(id);
  if(await cache.match(current))await cache.delete('./post-v2.bin');
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const request=e.request;
  if (request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(id).then(async c=>{
    const hit=await c.match(request);
    if(hit)return hit;
    const res=await fetch(request);
    if(res.ok && request.url.endsWith('.bin'))await c.put(request,res.clone());
    return res;
  }));
});
