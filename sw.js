'use strict';
// Bump the release marker in both HTML and worker when publishing new assets.
const version='turning45-web-01',base=self.registration.scope;
const assets=['index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const responses=await Promise.all(assets.map(url=>fetch(url,{cache:'reload',credentials:'omit',redirect:'error'})));
 if(responses.some(r=>!r.ok)||!(await responses[0].clone().text()).includes(version))throw Error('Incomplete release');
 const cache=await caches.open(version);
 await Promise.all(assets.map((url,i)=>cache.put(url,responses[i])));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('turning45-web-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,key=r.url===base?assets[0]:r.url;
 if(r.method!=='GET'||!assets.includes(key))return;
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(key))||fetch(r)));
});
