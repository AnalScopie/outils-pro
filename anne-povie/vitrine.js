{
  const D = window.DONNEES, p = document.getElementById("panneau"), T = Object.fromEntries(D.travaux.map(t => [t.id, t])), accueil = p.innerHTML;
  const e = (n, t, c) => { const x = document.createElement(n); if (t) x.textContent = t; if (c) x.className = c; return x; };
  const los = d => { const x = e("span", "", "losange"); x.style.setProperty("--c", D.domaines[d].clair); return x; };
  let actif = null;
  function choisir(id) {
    if (id === actif) { actif = null; p.innerHTML = accueil; carte.montre(null); return; }
    actif = id; carte.montre(id); const t = T[id]; p.textContent = "";
    p.append(e("p", D.domaines[t.d].nom), e("h2", t.court), e("p", t.texte));
    if (t.genre !== "chantier") { const l = e("p"), a = e("a", "En savoir plus"); a.href = "travaux/" + id + "/"; l.style.marginTop = "12px"; l.append(a); if (t.lien) { const b = e("a", t.action); b.href = t.lien; l.append(" · ", b); } p.append(l); }
    const u = e("ul"); for (const [a, b, txt] of D.liens) if (a === id || b === id) { const v = T[a === id ? b : a], li = e("li"), bt = e("button", v.court); bt.type = "button"; bt.append(e("span", txt)); bt.addEventListener("click", () => choisir(v.id)); li.append(los(v.d), bt); u.append(li); } p.append(u);
  }
  const carte = window.CARTE.dessine(document.getElementById("carte"), { noeuds: D.travaux, liens: D.liens, couleurs: Object.fromEntries(Object.entries(D.domaines).map(([k, d]) => [k, d.clair])), texte: "#e6ebe7", trait: "#7f9da0", fond: "#254449", choisir });
  // Trois tailles sur une même règle logarithmique
  const r = document.getElementById("regle"), regle = () => {
    const W = r.clientWidth; if (!W) return; const x = s => 20 + (s + 7) / 15 * (W - 40), pts = [["Bactérie", "2 µm", Math.log10(2e-6)], ["Corps humain", "1,7 m", Math.log10(1.7)], ["Terre", "12 742 km", Math.log10(12742e3)]]; let g = `<line x1="20" y1="90" x2="${W - 20}" y2="90" stroke="var(--petrole)"/>`;
    for (let s = -7; s <= 8; s++) g += `<line x1="${x(s)}" y1="86" x2="${x(s)}" y2="${s % 5 ? 94 : 100}" stroke="var(--petrole)"/>`;
    pts.forEach(([n, t, s], i) => { const a = i === 2 ? "end" : i ? "middle" : "start", d = [-9, 0, 9][i]; g += `<path d="M${x(s)} 72l11 18-11 18-11-18z" fill="var(--feuille)" stroke="var(--pyrite)" stroke-width="1.6"/><path d="M${x(s)} 72v36M${x(s) - 11} 90l11 5 11-5" stroke="var(--pyrite)" fill="none"/><text x="${x(s) + d}" y="38" text-anchor="${a}" style="fill:var(--encre);font-size:16px">${n}</text><text x="${x(s) + d}" y="58" text-anchor="${a}">${t}</text>`; });
    r.innerHTML = `<svg viewBox="0 0 ${W} 160" height="160">${g}<text x="${(x(pts[0][2]) + x(pts[1][2])) / 2}" y="138" text-anchor="middle">× 850 000</text><text x="${(x(pts[1][2]) + x(pts[2][2])) / 2}" y="138" text-anchor="middle">× 7,5 millions</text></svg>`;
  };
  const ro = new ResizeObserver(regle); ro.observe(r);
}
