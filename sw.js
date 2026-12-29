'use strict';
// Bump the release marker in both HTML and worker when publishing new assets.
const version='turning499-web-01',base=self.registration.scope;
const assets=['index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'].map(path=>new URL(path,base).href);
async function fill(){
 const responses=await Promise.all(assets.map(url=>fetch(url,{cache:'reload',credentials:'omit',redirect:'error'})));
 if(responses.some(r=>!r.ok)||!(await responses[0].clone().text()).includes(version))throw Error('Incomplete release');
 const cache=await caches.open(version);
 await Promise.all(assets.map((url,i)=>cache.put(url,responses[i])));
}
self.addEventListener('install',event=>event.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^turning(?:45|46|47|48|49|491|492|493|494|499)-web-[0-9]+$/.test(key)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,key=r.url===base?assets[0]:r.url;
 if(r.method!=='GET'||!assets.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  const hit=await cache.match(key);
  if(hit)return hit;
  // The origin shares CacheStorage with other Pages applications.
  if(key===assets[0]){
   try{await fill();const restored=await caches.match(key,{cacheName:version});if(restored)return restored}catch{}
  }
  return fetch(r);
 })());
});
