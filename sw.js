const id='pocket-mail-1:'+self.registration.scope;
const shell=['./','./index.html','./site.webmanifest','./envelope.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const request=e.request;
  if (request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(id).then(async c=>{
    const hit=await c.match(request);
    if(hit)return hit;
    const res=await fetch(request);
    if(res.ok && request.url.endsWith('-v2.bin'))await c.put(request,res.clone());
    return res;
  }));
});
