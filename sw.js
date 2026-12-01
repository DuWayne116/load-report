const CACHE="ips-load-report-v10-photofix";
const ASSETS=["./","index.html","manifest.json","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return res;}).catch(()=>caches.match("index.html"))))});
// Web Push from the IPS Command Centre: "New load: <customer>" -> tap opens My jobs on that load
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:"IPS Report",body:e.data?e.data.text():""}}
 e.waitUntil(self.registration.showNotification(d.title||"IPS Report",{body:d.body||"",tag:d.tag||"ips",renotify:true,icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./#jobs",id:d.load_id||""}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const d=e.notification.data||{};const url=new URL(d.url||"./#jobs",self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)){c.postMessage({type:"open-job",id:d.id});return c.focus()}}return clients.openWindow(url)}))});
