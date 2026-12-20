// Space Math Adventure V3: independent cache, offline fallback for its own scope.
const CACHE='space-math-adventure-v3-20261220-level351';
const SHELL=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.add(new Request(SHELL,{cache:'reload'}));await c.add(new Request(new URL('question-voice.mp3',self.registration.scope).href,{cache:'reload'}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('space-math-adventure-v3-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}
  catch(err){const m=await c.match(e.request);if(m)return m;if(e.request.mode==='navigate')return (await c.match(SHELL))||Response.error();return Response.error()}
 })());
});


