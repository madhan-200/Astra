const CACHE='nalam-v1.1'
const assets=['./','./index.html','./mark.svg','./app.js','./style.css','./model.js','./nalam.png','./DMSans_400Regular.ttf','./DMSans_700Bold.ttf','./NotoSansTamil-Regular.ttf','./NotoSansTamil-Bold.ttf']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nalam-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.some(path=>new URL(path,self.registration.scope).href===e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
})
