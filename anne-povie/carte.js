// Carte des connaissances : place les idées par domaine, sans chevauchement d'étiquettes, et relie celles qui se répondent.
// CARTE.dessine(conteneur, {noeuds:[{id,court,d,creux}], liens:[[a,b,texte]], couleurs:{d:couleur}, texte, trait, choisir})
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  function coupe(t) { // deux lignes au plus
    if (t.length <= 15) return [t];
    const m = t.split(" "); let a = "", i = 0;
    while (i < m.length - 1 && (a + m[i]).length < t.length / 2) a += m[i++] + " ";
    if (!a) return [t.length > 28 ? t.slice(0, 27) + "…" : t];
    const f = s => s.length > 26 ? s.slice(0, 25) + "…" : s;
    return [f(a.trim()), f(m.slice(i).join(" "))];
  }
  function place(N, L, W, H) {
    const ds = [...new Set(N.map(n => n.d))], etroit = W < 620;
    const centre = {};
    ds.forEach((d, i) => {
      if (etroit) centre[d] = [W * (i % 2 ? .68 : .32), H * (i + .5) / ds.length];
      else { const a = Math.PI + 2 * Math.PI * i / ds.length; centre[d] = [W / 2 + W * .36 * Math.cos(a), H / 2 + H * .36 * Math.sin(a)]; }
    });
    const rang = {};
    N.forEach(n => { const k = rang[n.d] = (rang[n.d] || 0) + 1, a = k * 2.4; n.x = centre[n.d][0] + 22 * Math.sqrt(k) * Math.cos(a); n.y = centre[n.d][1] + 22 * Math.sqrt(k) * Math.sin(a);
      n.lignes = coupe(n.court); n.w = Math.max(44, Math.max(...n.lignes.map(l => l.length)) * 7.1 + 14); n.h = 34 + n.lignes.length * 16; });
    const par = Object.fromEntries(N.map(n => [n.id, n]));
    for (let t = 0; t < 1100; t++) {
      const f = Math.max(0, 1 - t / 520); // puis seulement l'écartement des étiquettes
      for (const n of N) { n.x += (centre[n.d][0] - n.x) * .02 * f; n.y += (centre[n.d][1] - n.y) * .02 * f; }
      for (const [a, b] of L) { const p = par[a], q = par[b]; if (!p || !q) continue; const dx = q.x - p.x, dy = q.y - p.y, r = Math.hypot(dx, dy) || 1, k = (r - 110) / r * .012 * f; p.x += dx * k; p.y += dy * k; q.x -= dx * k; q.y -= dy * k; }
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const p = N[i], q = N[j], dx = q.x - p.x || .1, dy = (q.y + q.h / 2) - (p.y + p.h / 2) || .1, ox = (p.w + q.w) / 2 + 6 - Math.abs(dx), oy = (p.h + q.h) / 2 + 4 - Math.abs(dy);
        if (ox > 0 && oy > 0) { if (ox / (p.w + q.w) < oy / (p.h + q.h)) { const m = Math.sign(dx) * ox * .5; p.x -= m; q.x += m; } else { const m = Math.sign(dy) * oy * .5; p.y -= m; q.y += m; } }
      }
      for (const n of N) { n.x = Math.min(W - n.w / 2 - 2, Math.max(n.w / 2 + 2, n.x)); n.y = Math.min(H - n.h + 16, Math.max(18, n.y)); }
    }
  }
  function dessine(boite, o) {
    let largeur = 0, choisi = null, G = {};
    function peint() {
      const W = Math.round(boite.clientWidth); if (!W || W === largeur) return; largeur = W;
      const N = o.noeuds.map(n => ({ ...n })), ids = new Set(N.map(n => n.id)), L = o.liens.filter(l => ids.has(l[0]) && ids.has(l[1]));
      const surface = N.length * 118 * 66 * (W < 620 ? 1.5 : 1.9), H = Math.round(Math.max(W < 620 ? 420 : 380, surface / W));
      place(N, L, W, H);
      const par = Object.fromEntries(N.map(n => [n.id, n]));
      boite.textContent = ""; G = { n: {}, l: [] };
      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Carte des connaissances" }, boite);
      for (const [a, b] of L) G.l.push([el("line", { x1: par[a].x, y1: par[a].y, x2: par[b].x, y2: par[b].y, stroke: o.trait, "stroke-width": 1 }, svg), a, b]);
      for (const n of N) {
        const c = o.couleurs[n.d] || o.couleurs._, g = el("g", { class: "n", tabindex: 0, role: "button", "aria-label": n.court, transform: `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})` }, svg);
        el("rect", { x: -n.w / 2, y: -17, width: n.w, height: n.h, fill: "transparent" }, g);
        el("path", { d: "M0-11 8 0 0 11-8 0Z", fill: n.creux ? o.fond : c, stroke: c, "stroke-width": 1.4 }, g);
        if (!n.creux) el("path", { d: "M0-11 0 11M-8 0 0 3 8 0", fill: "none", stroke: o.fond, "stroke-width": .8, opacity: .55 }, g);
        n.lignes.forEach((l, i) => { const t = el("text", { y: 27 + i * 16, "text-anchor": "middle", fill: o.texte, stroke: o.fond, "stroke-width": 4, "paint-order": "stroke", "stroke-linejoin": "round" }, g); t.textContent = l; });
        const va = () => o.choisir(n.id);
        g.addEventListener("click", va); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); va(); } });
        G.n[n.id] = g;
      }
      montre(choisi);
    }
    function montre(id) { // met en avant une idée et ses voisines
      choisi = id; const v = new Set([id]);
      for (const [, a, b] of G.l) { if (a === id) v.add(b); if (b === id) v.add(a); }
      for (const k in G.n) G.n[k].style.opacity = !id || v.has(k) ? 1 : .32;
      for (const [l, a, b] of G.l) { const oui = a === id || b === id; l.style.opacity = !id ? .75 : oui ? 1 : .15; l.setAttribute("stroke-width", oui ? 1.8 : 1); }
    }
    const ro = new ResizeObserver(peint); ro.observe(boite); peint();
    return { montre, fin: () => ro.disconnect() };
  }
  window.CARTE = { dessine };
})();
