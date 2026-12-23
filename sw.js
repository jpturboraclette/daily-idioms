// Cache hors-ligne du code de l'app uniquement : les mots, fiches et la progression viennent du dépôt privé (API GitHub), jamais mis en cache ici.
// Les images des cartes (cache « mv-img-… ») sont gérées par la page et conservées entre les versions.
const CACHE="daily-idioms-v46";
const ASSETS=["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("daily-idioms-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const req=e.request; if(req.method!=="GET") return; const url=new URL(req.url);
  if(url.origin===location.origin){
    if(url.pathname.includes("/__mvimg/")) return;
    e.respondWith(fetch(req.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>{const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)); return res;}).catch(()=>caches.match(req).then(r=>r||caches.match("./index.html"))));
  } else if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)); return res;})));
  }
});
// Rappels : notifications envoyées par GitHub Actions (Web Push)
self.addEventListener("push",e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(_){ d={title:"Multivers",body:e.data?e.data.text():""}; }
  e.waitUntil(self.registration.showNotification(d.title||"Multivers",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",tag:d.tag||"mv",data:{url:d.url||"./"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const target=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
  const go=new URL(target).searchParams.get("go");
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){ if(c.url.startsWith(self.registration.scope)){ if(go) c.postMessage({go}); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
