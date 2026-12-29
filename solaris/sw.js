// Garde le jeu disponible sans réseau. Changer le numéro de version à chaque mise à jour.
// On ne supprime que les anciennes versions de CE jeu : les autres outils du site ont leur propre réserve.
const NOM="solaris-",C=NOM+"v2",F=["./","index.html","solaris.css","solaris.js","three.module.min.js","manifest.webmanifest","grandstander.woff2","icon-192.png","icon-512.png",...["voie","soleil","mercure","venus","terre","mars","jupiter","saturne","uranus","neptune"].map(n=>`images/${n}.webp`),"images/anneaux.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(NOM)&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}))))});
