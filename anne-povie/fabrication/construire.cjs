// Fabrique la vitrine à partir de donnees.js : node fabrication/construire.cjs
const fs = require("fs"), path = require("path"), D = require("../donnees.js"), R = path.join(__dirname, ".."), { icone } = require("../pieces.js");
const BASE = "https://analscopie.github.io/outils-pro/anne-povie/", ORCID = "https://orcid.org/0009-0009-6975-9764", IN = "https://www.linkedin.com/in/povia-agent";
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const T = Object.fromEntries(D.travaux.map(t => [t.id, t]));
D.liens.forEach(l => { if (!T[l[0]] || !T[l[1]]) throw Error("Lien inconnu : " + l); });
// doi : DOI vérifié auprès de DataCite. depot : adresse Zenodo seule, quand le DOI n'est pas enregistré.
const adr = t => t.doi ? "https://doi.org/" + t.doi : t.depot || "";
const los = d => `<span class="losange">${icone(d)}</span>`;
const titre = t => esc(t).replace(/^pH /, '<span class="ph">pH</span> '); // les titres sont en capitales, pH garde sa minuscule
const voisins = id => D.liens.filter(l => l[0] === id || l[1] === id).map(l => [T[l[0] === id ? l[1] : l[0]], l[2]]);
const url = (t, r) => t.genre === "chantier" ? "" : r + "travaux/" + t.id + "/";
const personne = { "@type": "Person", "@id": BASE + "#anne-povie", name: "Anne Povie", url: BASE, identifier: ORCID, sameAs: [ORCID, IN], address: { "@type": "PostalAddress", addressLocality: "Saint-Nazaire", addressCountry: "FR" }, knowsAbout: Object.values(D.domaines).map(d => d.nom) };
const ld = o => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003c")}</script>`;
const tete = (r, titre, desc, u, o) => `<!DOCTYPE html>
<html lang="fr" data-p="nuit"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title><meta name="description" content="${esc(desc)}"><meta name="author" content="Anne Povie"><link rel="canonical" href="${u}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${BASE}apercu.jpg"><meta property="og:locale" content="fr_FR"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f333d"><link rel="manifest" href="${r}manifest.webmanifest"><link rel="icon" href="${r}icone-192.png"><link rel="stylesheet" href="${r}charte.css"><link rel="stylesheet" href="${r}vitrine.css"><link rel="stylesheet" href="${r}nuit.css">
${ld(o)}</head><body>`;
const pied = r => `<img class="quartier" src="${r}quartier.svg" alt=""><footer class="bande" id="contact"><div class="large contact"><div><h2>Écrire à Anne Povie</h2><p>Pour une question, une mission, une collaboration de recherche.</p></div><p class="adresses" id="adresses"><a href="${IN}" rel="me">LinkedIn</a><a href="${ORCID}" rel="me">ORCID 0009-0009-6975-9764</a></p><p class="bas"><span>Anne Povie, Saint-Nazaire, 2026</span></p></div></footer><script src="${r}contact.js"></script><script src="${r}commun.js"></script>`;
const carteT = (t, r) => { const u = url(t, r); return `<li id="${t.id}">${los(t.d)}<div><h3>${u ? `<a href="${u}"${t.lg ? ` lang="${t.lg}"` : ""}>${titre(t.titre)}</a>` : titre(t.titre)}</h3><p>${esc(t.texte)}</p><p class="etat">${esc(t.etat || "En chantier")}${adr(t) ? ` · <a href="${adr(t)}">${t.doi ? "DOI " + t.doi : "Dépôt Zenodo"}</a>` : ""}</p></div></li>`; };

// Accueil
const outils = D.travaux.filter(t => t.genre === "outil" && t.id !== "continuum"), chantier = D.travaux.filter(t => t.genre === "chantier"), rech = D.travaux.filter(t => t.genre === "recherche");
const desc = "Anne Povie, recherche indépendante et outils numériques à Saint-Nazaire : échelles du vivant, ingénierie de la connaissance, démocratie, territoires. Travaux déposés avec DOI, prototypes en ligne.";
fs.writeFileSync(path.join(R, "index.html"), `${tete("", "Anne Povie, recherches et outils", desc, BASE, { "@type": "ProfilePage", mainEntity: personne })}
<header class="hero accueil"><div class="large"><div class="barre"><h1>Anne Povie, recherches et outils</h1><nav aria-label="Rubriques"><a href="#continuum">Continuum</a><a href="#outils">Outils</a><a href="#recherches">Recherches</a><a href="#contact">Contact</a></nav></div>
<div class="scene"><div class="carte" id="carte"></div><aside id="panneau" aria-live="polite"><p class="inv">Toucher une idée pour voir ce qu'elle contient et ce qui la relie aux autres.</p><ul>${Object.entries(D.domaines).map(([k, d]) => `<li>${los(k)}${esc(d.nom)}</li>`).join("")}</ul></aside></div></div><img class="port" src="port.svg" alt=""></header>
<main>
<section class="bande" id="continuum"><div class="large cont"><div><h2>Continuum</h2><p>${esc(T.continuum.texte)}</p><p>${esc(T["continuum-dynamique"].texte)}</p><p class="boutons"><a class="bouton" href="continuum/">Ouvrir Continuum</a><a class="bouton leger" href="travaux/continuum-dynamique/">Lire la question de recherche</a></p></div><div id="regle" class="regle" role="img" aria-label="Une bactérie de 2 micromètres, un corps humain de 1,7 mètre et la Terre, 12 742 kilomètres de diamètre, placés sur une même échelle logarithmique."></div></div></section>
<section class="bande feuille" id="outils"><div class="large"><h2>Des outils à essayer</h2><ul class="liste deux">${outils.map(t => carteT(t, "")).join("")}</ul></div></section>
<section class="bande" id="recherches"><div class="large"><h2>Recherches et textes déposés</h2><p class="chapo">Une sélection. Ces dépôts sont datés et citables grâce à leur DOI ; ils n'ont pas été relus par des pairs. La liste complète est sur <a href="${ORCID}">ORCID</a>.</p>${Object.entries(D.domaines).map(([k, d]) => { const l = rech.filter(t => t.d === k); return l.length ? `<div class="groupe"><h3 class="dom">${esc(d.nom)}</h3><ul class="liste">${l.map(t => carteT(t, "")).join("")}</ul></div>` : ""; }).join("")}</div></section>
<section class="bande feuille" id="chantiers"><div class="large"><h2>En chantier</h2><ul class="liste deux">${chantier.map(t => carteT(t, "")).join("")}</ul></div></section>
</main>${pied("")}
<script src="donnees.js"></script><script src="carte.js"></script><script src="vitrine.js"></script><script src="pieces.js"></script></body></html>`);

// Une page par travail
fs.rmSync(path.join(R, "travaux"), { recursive: true, force: true });
const pages = D.travaux.filter(t => t.genre !== "chantier");
for (const t of pages) {
  const u = BASE + "travaux/" + t.id + "/", r = "../../", v = voisins(t.id), dir = path.join(R, "travaux", t.id), autres = D.travaux.filter(x => x.d === t.d && x.id !== t.id && !v.some(y => y[0].id === x.id));
  const o = { "@type": adr(t) ? "ScholarlyArticle" : t.genre === "outil" ? "WebApplication" : "CreativeWork", name: t.titre, description: t.texte, author: personne, url: u, ...(adr(t) ? { headline: t.titre, identifier: adr(t), sameAs: adr(t), datePublished: String(t.an) } : {}), ...(t.genre === "outil" ? { applicationCategory: "EducationalApplication", operatingSystem: "Web" } : {}) };
  const cite = adr(t) ? `Povie, A. (${t.an}). ${t.titre}. Zenodo. ${adr(t)}` : "";
  const item = (x, txt) => { const w = url(x, r); return `<li>${los(x.d)}<div><h3>${w ? `<a href="${w}">${esc(x.court)}</a>` : esc(x.court)}</h3><p>${esc(txt)}</p></div></li>`; };
  const bouton = t.lien ? `<a class="bouton" href="${t.interne ? r + t.lien : t.lien}">${esc(t.action)}</a>` : adr(t) ? `<a class="bouton" href="${adr(t)}">Lire le dépôt</a>` : `<a class="bouton" href="#contact">${t.genre === "outil" ? "Demander une démonstration" : "En parler avec Anne Povie"}</a>`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), `${tete(r, `${t.court}, Anne Povie`, t.texte, u, o)}
<header class="hero court"><div class="large"><nav aria-label="Rubriques"><a href="${r}">Anne Povie</a><a href="${r}#outils">Outils</a><a href="${r}#recherches">Recherches</a><a href="#contact">Contact</a></nav><p class="fil">${los(t.d)}${esc(D.domaines[t.d].nom)}, ${esc(t.theme[0].toLowerCase() + t.theme.slice(1))}</p><h1${t.lg ? ` lang="${t.lg}"` : ""}>${esc(t.titre)}</h1></div></header>
<main><section class="bande"><div class="large article"><p class="chapo">${esc(t.texte)}</p>${(t.plus || []).map(p => `<p>${esc(p)}</p>`).join("")}<p class="etat">${esc(t.etat)}, ${t.an}</p>
<p class="boutons">${bouton}</p>${cite ? `<h2>Citer ce travail</h2><p class="cite">${esc(cite)}</p>` : ""}</div></section>
<section class="bande feuille"><div class="large"><h2>Voir aussi</h2><ul class="liste deux">${v.map(x => item(x[0], x[1])).join("")}${autres.slice(0, Math.max(0, 4 - v.length)).map(x => item(x, x.texte)).join("")}</ul></div></section></main>${pied(r)}</body></html>`);
}
fs.writeFileSync(path.join(R, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", "continuum/", ...pages.map(t => "travaux/" + t.id + "/")].map(p => `<url><loc>${BASE}${p}</loc></url>`).join("")}</urlset>\n`);
console.log(pages.length + " pages de travaux, accueil et plan du site fabriqués");
