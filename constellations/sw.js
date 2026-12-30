// Garde le jeu disponible sans réseau. Changer le numéro de version à chaque mise à jour.
// On ne supprime que les anciennes versions de CE jeu : les autres outils du site ont leur propre réserve.
const NOM="constellations-",C=NOM+"v3",F=["./","../commun/navigateur.js","index.html","jeu.css","jeu.js","donnees.js","manifest.webmanifest","grandstander.woff2","voie.webp","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(NOM)&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}))))});
