// Une pièce de métal par discipline : contour simple, chanfrein mat. Sert à la fabrication (Node) et, dans la page, habille la carte sans toucher à carte.js.
{
  const rond = n => (r => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)]; }));
  const FORME = { matiere: rond(28)(11), savoir: [[0, -13], [11, 0], [0, 13], [-11, 0]], cite: [[-10, -10], [10, -10], [10, 10], [-10, 10]], terre: rond(6)(12), territoire: [[-13, -8], [13, -8], [13, 8], [-13, 8]], transmission: [[0, -12], [13, 10], [-13, 10]] }, rang = Object.keys(FORME);
  const mix = (c, avec, pc) => `color-mix(in srgb,${c} ${pc.toFixed(1)}%,${avec})`, pt = p => p.map(v => v.map(u => +u.toFixed(2)).join()).join(" ");
  // Lumière venant d'en haut à gauche : chaque pan du chanfrein s'éclaire selon son orientation
  const dessin = k => {
    const c = `var(--d${rang.indexOf(k) + 1})`, q = FORME[k], tri = k === "transmission", cy = tri ? 3.2 : 0, t = tri ? .56 : .66, r = q.map(([x, y]) => [x * t, cy + (y - cy) * t]);
    return q.map((A, i) => { const j = (i + 1) % q.length, B = q[j], nx = B[1] - A[1], ny = A[0] - B[0], l = -(nx * .55 + ny * .83) / Math.hypot(nx, ny), f = l > 0 ? mix(c, "#e6ebf1", 100 - 58 * l) : mix(c, "#05080f", 100 + 55 * l); return `<polygon class="pan" points="${pt([A, B, r[j], r[i]])}" style="fill:${f};stroke:${f}"/>`; }).join("") + `<polygon points="${pt(r)}" style="fill:${c}"/><polygon class="bord" points="${pt(q)}" style="fill:none"/>`;
  };
  const icone = k => `<svg viewBox="-15 -15 30 30" aria-hidden="true">${dessin(k)}</svg>`;
  if (typeof module !== "undefined") module.exports = { icone };
  else {
    const boite = document.getElementById("carte"), panneau = document.getElementById("panneau"), cle = Object.fromEntries(Object.entries(DONNEES.domaines).map(([k, d]) => [d.clair.toLowerCase(), k]));
    const marque = () => { const h = panneau.querySelector("h2"), t = h && h.textContent; boite.querySelectorAll(".n").forEach(g => g.classList.toggle("sel", g.getAttribute("aria-label") === t)); };
    const carte = () => {
      boite.querySelectorAll(".n").forEach(g => {
        if (g.querySelector(".cr")) return;
        const p = g.querySelectorAll("path"), cr = document.createElementNS("http://www.w3.org/2000/svg", "g"); cr.setAttribute("class", "cr"); cr.innerHTML = dessin(cle[p[0].getAttribute("stroke").toLowerCase()]);
        p.forEach(x => x.style.display = "none"); p[0].before(cr);
      });
      marque();
    };
    const legende = () => { panneau.querySelectorAll(".losange:empty").forEach(x => { x.innerHTML = icone(cle[x.style.getPropertyValue("--c").toLowerCase()]); }); marque(); };
    new MutationObserver(carte).observe(boite, { childList: true }); new MutationObserver(legende).observe(panneau, { childList: true });
    carte();
  }
}
