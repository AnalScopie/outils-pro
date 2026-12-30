// Garde la vitrine et Continuum disponibles hors connexion. Changer le numéro de version à chaque mise à jour.
// On ne supprime que les anciennes réserves de CETTE plateforme : les autres outils du site ont la leur.
const NOM = "anne-povie-", C = NOM + "v6", F = ["./", "charte.css", "vitrine.css", "nuit.css", "nuit.webp", "meteorite.webp", "port.svg", "quartier.svg", "pieces.js", "vitrine.js", "commun.js", "contact.js", "donnees.js", "carte.js", "icone-192.png", "manifest.webmanifest", "continuum/", "continuum/continuum.css", "continuum/continuum.js", "continuum/moteur.js", "continuum/reperes.js", "polices/jost-latin-400-normal.woff2", "polices/jost-latin-500-normal.woff2", "polices/jost-latin-700-normal.woff2", "polices/ibm-plex-sans-latin-400-normal.woff2", "polices/ibm-plex-sans-latin-600-normal.woff2", "polices/ibm-plex-serif-latin-400-normal.woff2", "polices/ibm-plex-serif-latin-500-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(NOM) && x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); } return r; }).catch(async () => (await (await caches.open(C)).match(e.request, { ignoreSearch: true })) || Response.error()));
});
