{
  const M = window.MOTEUR, REP = window.REPERES, PLACABLES = REP.filter(r => r.m), $ = i => document.getElementById(i), CLE = "continuum-reglages-v1";
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fr = (x, d = 2) => Number.isFinite(x) ? x.toLocaleString("fr-FR", { maximumFractionDigits: d }) : "non défini";
  const sci = x => { if (!Number.isFinite(x)) return "non défini"; const a = Math.abs(x); if (a === 0 || (a >= .01 && a < 1e6)) return fr(x, a < 10 ? 2 : 0); const e = Math.floor(Math.log10(a)); return fr(x / 10 ** e, 2) + "\u00a0×\u00a010" + String(e).replace(/./g, c => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] || "⁻"); };
  const pct = x => Number.isFinite(x) ? fr(100 * x, 1) + "\u00a0%" : "non défini";
  const nombre = t => { const v = String(t).trim().replace(/\s/g, "").replace(",", "."); return v === "" ? NaN : Number(v); };
  const DEPART = [["Bactérie", "2", "", "µm"], ["Corps humain", "1,7", "", "m"], ["Terre (diamètre)", "12742", "", "km"]];
  const ABSTRAIT = [["Élément", "1", "3", "u"], ["Groupe", "2", "50", "u"], ["Ensemble", "400", "9000", "u"]];
  const base = { ech: { l0: "1,7", u0: "m", sys: DEPART, rep: [] }, obs: { att: "exp", bruit: "gaussien", d: 5, T: 1, q: .15, theta: .4, p0: .5, S: 20, graine: 7 }, tps: { signal: "quasi", debut: 0, duree: 400, h: 1 }, kura: { K: 2, N: 60, sigma: 1, h: .1, graine: 3 } };
  const copie = o => JSON.parse(JSON.stringify(o));
  // Ne reprend que les réglages connus, du bon type et dans leurs bornes.
  function lire(t) {
    const r = copie(base); let o; try { o = JSON.parse(t); } catch { return null; } if (!o || typeof o !== "object") return null;
    if (o.ech) { if (typeof o.ech.l0 === "string") r.ech.l0 = o.ech.l0.slice(0, 30); if (o.ech.u0 === "u" || Object.hasOwn(M.UNITES, o.ech.u0)) r.ech.u0 = o.ech.u0; if (Array.isArray(o.ech.sys)) r.ech.sys = o.ech.sys.slice(0, 30).filter(s => Array.isArray(s) && s.length === 4).map(s => [String(s[0]).slice(0, 60), String(s[1]).slice(0, 30), String(s[2]).slice(0, 30), s[3] === "u" || Object.hasOwn(M.UNITES, s[3]) ? s[3] : "m"]); if (Array.isArray(o.ech.rep)) r.ech.rep = PLACABLES.filter(x => o.ech.rep.includes(x.id)).map(x => x.id); }
    for (const [g, l] of Object.entries(REGL)) for (const c of l) { const v = o[g]?.[c.c]; if (c.o ? c.o.some(x => x[0] === v) : typeof v === "number" && v >= c.min && v <= c.max) r[g][c.c] = v; }
    return r;
  }
  const REGL = {
    obs: [{ c: "att", n: "Atténuation", o: Object.entries(M.ATT).map(([k, v]) => [k, v.nom]) }, { c: "d", n: "Demi-distance (ordres de grandeur)", min: .5, max: 15, pas: .5 }, { c: "T", n: "Intensité T", min: .1, max: 3, pas: .1 }, { c: "theta", n: "Seuil de détection θ", min: 0, max: 2, pas: .05 }, { c: "bruit", n: "Bruit", o: [["gaussien", "Gaussien"], ["logistique", "Logistique"]] }, { c: "q", n: "Niveau de bruit q", min: .02, max: 1, pas: .01 }, { c: "p0", n: "Probabilité de départ p₀", min: .01, max: .99, pas: .01 }, { c: "S", n: "Étendue de l'axe s", min: 5, max: 40, pas: 1 }, { c: "graine", n: "Graine aléatoire", min: 1, max: 99, pas: 1 }],
    tps: [{ c: "signal", n: "Signal", o: Object.entries(M.SIGNAUX).map(([k, v]) => [k, v.nom]) }, { c: "debut", n: "Début de l'observation", min: 0, max: 950, pas: 10 }, { c: "duree", n: "Durée observée", min: 50, max: 1000, pas: 10 }, { c: "h", n: "Une mesure tous les", min: .5, max: 25, pas: .5 }],
    kura: [{ c: "K", n: "Couplage K", min: 0, max: 8, pas: .1 }, { c: "N", n: "Nombre d'oscillateurs", min: 5, max: 120, pas: 5 }, { c: "sigma", n: "Dispersion des fréquences", min: 0, max: 3, pas: .1 }, { c: "h", n: "Pas de calcul", min: .02, max: .5, pas: .02 }, { c: "graine", n: "Graine aléatoire", min: 1, max: 99, pas: 1 }]
  };
  let E = copie(base); try { E = lire(localStorage.getItem(CLE)) || E; } catch { }
  let minuteur; const garde = () => { clearTimeout(minuteur); minuteur = setTimeout(() => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { } }, 300); };

  // Tracés
  const svg = (id, h, f) => { const b = $(id), W = b.clientWidth; if (!W) return; b.innerHTML = `<svg viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="Graphique">${f(W, h)}</svg>`; };
  const trace = (pts, c, l = 1.6, plus = "") => `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")}" fill="none" stroke="${c}" stroke-width="${l}" ${plus}/>`;
  const ligne = (x1, y1, x2, y2, c = "var(--trait)", plus = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" ${plus}/>`;
  const txt = (x, y, t, a = "middle", plus = "") => `<text x="${x}" y="${y}" text-anchor="${a}" ${plus}>${esc(t)}</text>`;
  const P = "var(--petrole)", Y = "var(--pyrite)";

  // A. Échelles
  const unites = [...Object.keys(M.UNITES), "u"], opts = u => unites.map(x => `<option${x === u ? " selected" : ""}>${x}</option>`).join("");
  function systemes() {
    $("systemes").innerHTML = E.ech.sys.map((s, i) => `<div class="sys" data-i="${i}"><input class="nom" id="n${i}" data-c="0" aria-label="Nom" placeholder="Nom" value="${esc(s[0])}"><input id="a${i}" data-c="1" inputmode="decimal" aria-label="Taille ou minimum" placeholder="Taille" value="${esc(s[1])}"><input id="b${i}" data-c="2" inputmode="decimal" aria-label="Maximum, facultatif" placeholder="Max." value="${esc(s[2])}"><select id="u${i}" data-c="3" aria-label="Unité">${opts(s[3])}</select><button type="button" class="leger" aria-label="Retirer ${esc(s[0])}">×</button></div>`).join("");
  }
  const signe = v => (v < 0 ? "−" : v > 0 ? "+" : "") + fr(Math.abs(v), 1);
  function reperes(L0) { // L0 absent : référence invalide ou sans dimension de longueur
    $("liste-reperes").innerHTML = REP.map(r => { const av = r.statut === "borne" ? "< " : "", ap = r.statut === "hypothese" ? " ?" : "", d = `<span>${esc(r.nom)}<small>${esc(r.note)}</small></span>`;
      return `<tr><td>${r.m ? `<label><input type="checkbox" id="rep-${r.id}"${E.ech.rep.includes(r.id) ? " checked" : ""}>${d}</label>` : `<div class="sans">${d}</div>`}</td><td>${r.m ? av + puis(r.m) + " m" + ap : "?"}</td><td>${r.m && L0 ? av + signe(M.s(r.m, L0)) + ap : "?"}</td></tr>`; }).join("");
  }
  const puis = x => { if (x >= 1 && x < 100) return fr(x); const e = Math.round(Math.log10(x / 3) + .02), m = x / 10 ** e, t = "10" + String(e).replace(/./g, c => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] || "⁻"); return Math.abs(m - 1) < 1e-6 ? t : fr(m) + " × " + t; };
  function echelles() {
    const r = $("r-echelles"), dit = (t, stop) => { r.textContent = t; r.classList.toggle("stop", !!stop); };
    const l0 = nombre(E.ech.l0), arb = E.ech.u0 === "u", erreurs = [], ok = [];
    const vide = () => { $("g-echelles").innerHTML = ""; $("ecarts").innerHTML = ""; };
    reperes(l0 > 0 && Number.isFinite(l0) && !arb ? M.enBase(l0, E.ech.u0) : 0);
    if (!(l0 > 0) || !Number.isFinite(l0)) { vide(); return dit("La référence L₀ doit être un nombre strictement positif.", true); }
    const L0 = M.enBase(l0, E.ech.u0);
    E.ech.sys.forEach(([n, a, b, u]) => {
      const nom = n || "Sans nom", v = nombre(a), w = b.trim() === "" ? v : nombre(b);
      if (a.trim() === "" && b.trim() === "") return;
      if (!(v > 0 && w > 0) || !Number.isFinite(v * w)) return erreurs.push(`${nom} : la taille doit être un nombre strictement positif.`);
      if (w < v) return erreurs.push(`${nom} : le maximum est plus petit que le minimum.`);
      if (!M.memeDimension(u, E.ech.u0)) return erreurs.push(`${nom} : l'unité « ${u} » n'a pas la même dimension que la référence « ${E.ech.u0} ».`);
      const lo = M.enBase(v, u), hi = M.enBase(w, u); ok.push({ nom, lo, hi, c: M.centreLog(lo, hi), s1: M.s(lo, L0), s2: M.s(hi, L0) });
    });
    if (E.ech.rep.length) { if (arb) erreurs.push("L'échelle des tailles est en mètres : choisir une unité de longueur pour L₀."); else for (const r of PLACABLES) if (E.ech.rep.includes(r.id)) { const v = M.s(r.m, L0); ok.push({ nom: r.nom, lo: r.m, hi: r.m, c: r.m, s1: v, s2: v, statut: r.statut }); } }
    ok.sort((a, b) => a.c - b.c);
    if (!ok.length) { vide(); return dit(erreurs[0] || "Ajouter un système pour le placer sur l'axe.", !!erreurs.length); }
    const min = Math.floor(Math.min(0, ...ok.map(o => o.s1)) - .6), max = Math.ceil(Math.max(0, ...ok.map(o => o.s2)) + .6);
    const pasY = ok.length > 8 ? 36 : 46;
    svg("g-echelles", 70 + ok.length * pasY, (W, H) => {
      const x = s => 14 + (s - min) / (max - min) * (W - 28), pas = [1, 2, 5, 10, 20, 50, 100].find(p => (max - min) / p * 34 < W) || 200; let g = "";
      for (let s = Math.ceil(min / pas) * pas; s <= max; s += pas) g += ligne(x(s), 8, x(s), H - 34, s ? "var(--trait)" : Y, s ? "" : 'stroke-width="2"') + txt(x(s), H - 20, s > 0 ? "+" + s : s < 0 ? "−" + -s : "0");
      ok.forEach((o, i) => { const y = 40 + i * pasY, a = x(o.s1), b = x(o.s2), cx = (a + b) / 2, an = cx < W * .25 ? "start" : cx > W * .75 ? "end" : "middle", tx = an === "start" ? a - 6 : an === "end" ? b + 6 : cx;
        g += (b - a > 3 ? `<rect x="${a}" y="${y - 5}" width="${b - a}" height="10" fill="${P}" opacity=".75"/>` : o.statut === "borne" ? `<path d="M${cx} ${y - 7}v14M${cx} ${y}h-22m7-6l-7 6 7 6" fill="none" stroke="${P}" stroke-width="2"/>` : `<path d="M${cx} ${y - 9}l7 9-7 9-7-9z" ${o.statut ? `fill="var(--fond)" stroke="${P}" stroke-width="1.6" stroke-dasharray="3 2"` : `fill="${P}"`}/>`) + txt(Math.max(4, Math.min(W - 4, tx)), y - 14, o.nom.length > 34 ? o.nom.slice(0, 33) + "…" : o.nom, an, 'style="fill:var(--encre);font-size:15px"'); });
      return g + txt(W - 4, H - 5, "s, en ordres de grandeur", "end");
    });
    $("ecarts").innerHTML = ok.slice(1).map((o, i) => { const p = ok[i], rec = M.recouvrement([p.lo, p.hi], [o.lo, o.hi]), av = p.statut === "borne" ? "> " : o.statut === "borne" ? "< " : "", hyp = [p, o].some(z => z.statut === "hypothese"); return `<tr><td>${esc(p.nom)} → ${esc(o.nom)}${rec > 0 ? `<br><span class="doux">se recouvrent sur ${fr(rec)}</span>` : ""}${hyp ? '<br><span class="doux">repose sur une hypothèse</span>' : ""}</td><td>${av}${sci(o.c / p.c)}</td><td>${av}${fr(M.s(o.c, p.c))}</td></tr>`; }).join("");
    if (erreurs.length) return dit(erreurs.join(" "), true);
    const sur = ok.filter(o => !o.statut), hors = ok.filter(o => o.statut);
    if (!sur.length) return dit(hors.map(o => o.nom).join(" et ") + " : aucune taille mesurée, donc aucun écart à calculer.");
    const p = sur[0], d = sur.at(-1), reste = hors.map(o => ` ${o.nom} : ${o.statut === "borne" ? "limite supérieure" : "hypothèse"}, hors de ce calcul.`).join("");
    dit((sur.length > 1 ? `De « ${p.nom} » à « ${d.nom} » : un facteur ${sci(d.c / p.c)}, soit ${fr(M.s(d.c, p.c))} ordres de grandeur.` : `« ${p.nom} » se place à s = ${fr(M.s(p.c, L0))} de la référence.`) + reste);
  }

  // B. Observabilité
  function observabilite() {
    const p = E.obs, r = M.population(p), N = 160, xs = Array.from({ length: N + 1 }, (_, i) => -p.S + 2 * p.S * i / N);
    svg("g-obs", 280, (W, H) => {
      const ms = r.pts.map(o => o.M), hi = Math.max(p.T, p.theta, ...ms), lo = Math.min(0, ...ms), x = s => 8 + (s + p.S) / (2 * p.S) * (W - 16), y = m => 14 + (hi - m) / (hi - lo) * (H - 60);
      return r.pts.map(o => `<circle cx="${x(o.x).toFixed(1)}" cy="${y(o.M).toFixed(1)}" r="2.6" ${o.vu ? `fill="${P}"` : `fill="none" stroke="var(--doux)" opacity=".7"`}/>`).join("")
        + trace(xs.map(s => [x(s), y(M.O(p.att, p.d, s) * p.T)]), Y, 2.4) + ligne(8, y(p.theta), W - 8, y(p.theta), "var(--encre)", 'stroke-dasharray="5 4"') + txt(W - 8, y(p.theta) - 6, "seuil θ", "end")
        + [-p.S, 0, p.S].map((s, i) => txt(x(s), H - 26, s > 0 ? "+" + s : s < 0 ? "−" + -s : "0", ["start", "middle", "end"][i])).join("") + txt(W / 2, H - 6, "écart d'échelle s · plein : détecté, creux : non détecté");
    });
    $("r-obs").textContent = `Les ${r.n} cas sont tous présents dans le modèle, et ${r.vus} sont détectés (${pct(r.taux)} ; ${pct(r.attendu)} attendus par le calcul).`;
    svg("g-apres", 190, (W, H) => { const x = s => 8 + (s + p.S) / (2 * p.S) * (W - 16), y = v => 12 + (1 - v) * (H - 46);
      return [0, .5, 1].map(v => ligne(8, y(v), W - 8, y(v)) + txt(W - 8, y(v) + (v === 1 ? 15 : -4), pct(v), "end")).join("") + ligne(8, y(p.p0), W - 8, y(p.p0), Y, 'stroke-dasharray="5 4"') + trace(xs.map(s => [x(s), y(M.nonDetection(p, s).apres)]).filter(a => Number.isFinite(a[1])), P, 2.4) + txt(8, H - 8, "s = −" + p.S, "start") + txt(W / 2, H - 8, "0") + txt(W - 8, H - 8, "+" + p.S, "end"); });
    const a = M.nonDetection(p, 0), b = M.nonDetection(p, p.S);
    $("r-apres").textContent = `Partie de ${pct(p.p0)}, elle passe à ${pct(a.apres)} en s = 0 et à ${pct(b.apres)} au bout de l'axe.`;
  }

  // C. Temporalités
  function temporalites() {
    const p = E.tps, f = M.SIGNAUX[p.signal], duree = Math.min(p.duree, M.H - p.debut), v = M.echantillon(p.signal, p.debut, duree, p.h), r = $("r-temps");
    svg("g-temps", 230, (W, H) => { const x = t => 8 + t / M.H * (W - 16), y = u => H / 2 - 8 - u * (H / 2 - 30), n = 3000, xs = Array.from({ length: n + 1 }, (_, i) => i * M.H / n);
      return `<rect x="${x(p.debut)}" y="10" width="${x(p.debut + duree) - x(p.debut)}" height="${H - 40}" fill="${P}" opacity=".1"/>` + trace(xs.map(t => [x(t), y(f.f(t))]), "var(--doux)", 1, 'opacity=".55"') + trace(v.map((u, i) => [x(p.debut + i * p.h), y(u)]), P, 1.3) + txt(8, H - 6, "0", "start") + txt(W / 2, H - 6, "temps, partie colorée : ce qui est observé") + txt(W - 8, H - 6, "1000", "end"); });
    if (v.length < 4) { r.textContent = "Trop peu de mesures pour calculer un spectre : allonger la durée ou resserrer les mesures."; r.classList.add("stop"); $("g-spectre").innerHTML = ""; return; }
    const { res, pic } = M.spectre(v, p.h);
    svg("g-spectre", 230, (W, H) => { const lo = Math.log(2 * p.h), hi = Math.log(duree), x = q => 8 + (Math.log(q) - lo) / (hi - lo || 1) * (W - 16), m = pic ? pic.p : 1, y = q => 12 + (1 - q / m) * (H - 52);
      return res.map(o => ligne(x(o.P).toFixed(1), y(0), x(o.P).toFixed(1), y(o.p).toFixed(1), P, 'stroke-width="1.6"')).join("") + ligne(8, y(0), W - 8, y(0)) + txt(8, H - 24, fr(2 * p.h, 1), "start") + txt(W - 8, H - 24, fr(duree, 0), "end") + txt(W / 2, H - 6, "période, échelle logarithmique"); });
    const repli = f.Pmin && f.Pmin < 2 * p.h, court = f.Pmin && duree < f.Pmin;
    r.classList.toggle("stop", !!(repli || court));
    r.textContent = (pic ? `Dans cette fenêtre, la période dominante calculée est ${fr(pic.P, 1)}. ` : "Aucune oscillation mesurable dans cette fenêtre. ") + (repli ? `Les mesures sont trop espacées pour suivre une période de ${fr(f.Pmin, 1)} : elle apparaît repliée sur une fausse période.` : court ? "La durée observée est plus courte qu'un cycle complet : la période ne peut pas être lue." : !f.Pmin ? "Ce signal n'est pas périodique : le pic reflète la longueur de la fenêtre." : "");
  }
  function kura() {
    const p = { ...E.kura, duree: 40 }, c = M.comparerPas(p), r = $("r-kura");
    svg("g-kura", 220, (W, H) => { const x = i => 8 + i / (c.r.length - 1) * (W - 16), y = v => 12 + (1 - v) * (H - 46); return [0, .5, 1].map(v => ligne(8, y(v), W - 8, y(v)) + txt(W - 8, y(v) + (v === 1 ? 15 : -4), "r = " + fr(v, 1), "end")).join("") + trace(c.r.map((v, i) => [x(i), y(v)]), P, 2) + txt(8, H - 8, "0", "start") + txt(W - 8, H - 8, "temps 40", "end"); });
    const fin = c.r.slice(Math.floor(c.r.length * .75)), m = fin.reduce((a, b) => a + b, 0) / fin.length, fragile = c.max > .01;
    r.classList.toggle("stop", fragile);
    r.textContent = `Sur le dernier quart, r vaut ${fr(m)} en moyenne. Avec un pas deux fois plus petit, l'écart maximal est de ${sci(c.max)}${fragile ? " : le résultat dépend du pas, mieux vaut le réduire." : "."}`;
  }

  const CALC = { obs: observabilite, tps: temporalites, kura };
  function reglages() {
    for (const [g, id] of [["obs", "p-obs"], ["tps", "p-temps"], ["kura", "p-kura"]]) $(id).innerHTML = REGL[g].map(c => c.o ? `<label>${c.n}<select id="${g}-${c.c}">${c.o.map(([k, n]) => `<option value="${k}"${E[g][c.c] === k ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : `<label>${c.n}<output id="${g}-${c.c}-v">${fr(E[g][c.c])}</output><input type="range" id="${g}-${c.c}" min="${c.min}" max="${c.max}" step="${c.pas}" value="${E[g][c.c]}"></label>`).join("");
    for (const g in REGL) for (const c of REGL[g]) $(`${g}-${c.c}`).addEventListener("input", e => { E[g][c.c] = c.o ? e.target.value : Number(e.target.value); if (!c.o) $(`${g}-${c.c}-v`).textContent = fr(E[g][c.c]); garde(); requestAnimationFrame(CALC[g]); });
  }
  function toutEch() { $("l0").value = E.ech.l0; $("u0").innerHTML = opts(E.ech.u0); systemes(); echelles(); garde(); }
  $("l0").addEventListener("input", e => { E.ech.l0 = e.target.value; echelles(); garde(); });
  $("u0").addEventListener("change", e => { E.ech.u0 = e.target.value; echelles(); garde(); });
  $("systemes").addEventListener("input", e => { const i = e.target.closest(".sys")?.dataset.i; if (i !== undefined && e.target.dataset.c) { E.ech.sys[i][e.target.dataset.c] = e.target.value; echelles(); garde(); } });
  $("systemes").addEventListener("click", e => { if (e.target.closest("button")) { E.ech.sys.splice(e.target.closest(".sys").dataset.i, 1); toutEch(); } });
  $("liste-reperes").addEventListener("change", e => { const id = e.target.id.slice(4); E.ech.rep = E.ech.rep.filter(x => x !== id); if (e.target.checked) E.ech.rep.push(id); echelles(); garde(); $("rep-" + id).focus(); });
  $("rep-tout").addEventListener("click", () => { E.ech.rep = PLACABLES.map(r => r.id); echelles(); garde(); });
  $("rep-rien").addEventListener("click", () => { E.ech.rep = []; echelles(); garde(); });
  $("ajout").addEventListener("click", () => { E.ech.sys.push(["", "", "", E.ech.u0]); toutEch(); $("n" + (E.ech.sys.length - 1)).focus(); });
  $("abstrait").addEventListener("click", () => { E.ech = { l0: "1", u0: "u", sys: copie(ABSTRAIT), rep: [] }; toutEch(); });
  $("depart").addEventListener("click", () => { E.ech = copie(base.ech); toutEch(); });

  const VUES = ["echelles", "observabilite", "temporalites"];
  function dessiner() { const v = VUES.find(x => !$(x).hidden); if (v === "echelles") echelles(); else if (v === "observabilite") observabilite(); else { temporalites(); kura(); } }
  function vue() { const h = VUES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "echelles"; for (const x of VUES) { $(x).hidden = x !== h; const b = $("t-" + x); b.setAttribute("aria-selected", x === h); b.tabIndex = x === h ? 0 : -1; } dessiner(); }
  VUES.forEach((x, i) => { $("t-" + x).addEventListener("click", () => { history.replaceState(null, "", "#" + x); vue(); }); $("t-" + x).addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? 2 : 0; if (d) { const y = VUES[(i + d) % 3]; $("t-" + y).click(); $("t-" + y).focus(); } }); });
  addEventListener("hashchange", vue);
  $("copier").addEventListener("click", async () => { const t = JSON.stringify({ version: "0.2", ...E }); try { await navigator.clipboard.writeText(t); $("message").textContent = "Réglages copiés. À coller dans une note pour refaire le même calcul plus tard."; } catch { $("reprise").hidden = false; $("texte-reglages").value = t; $("texte-reglages").select(); $("message").textContent = "La copie automatique est refusée ici : copier le texte ci-dessus."; } });
  $("coller").addEventListener("click", () => { $("reprise").hidden = !$("reprise").hidden; if (!$("reprise").hidden) $("texte-reglages").focus(); });
  $("valider").addEventListener("click", () => { const r = lire($("texte-reglages").value); if (!r) { $("message").textContent = "Ce texte ne contient pas de réglages Continuum."; return; } E = r; toutEch(); reglages(); dessiner(); $("reprise").hidden = true; $("message").textContent = "Réglages repris."; });
  $("l0").value = E.ech.l0; $("u0").innerHTML = opts(E.ech.u0); systemes(); reglages(); vue();
  let l = innerWidth; const suivi = new ResizeObserver(() => { if (innerWidth !== l) { l = innerWidth; dessiner(); } }); suivi.observe(document.body);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("../sw.js").catch(() => { });
}
