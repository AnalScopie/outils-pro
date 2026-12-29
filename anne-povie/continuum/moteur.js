// Moteur de Continuum : fonctions mathématiques pures, sans affichage. Aucune ne qualifie ce qui existe.
(function (racine) {
  const LN2 = Math.LN2, log10 = Math.log10;
  const UNITES = { nm: 1e-9, "µm": 1e-6, mm: 1e-3, cm: 1e-2, m: 1, km: 1e3, "ua": 1.495978707e11, "al": 9.4607304725808e15 };
  // u = unité arbitraire : elle n'est pas convertible en longueur.
  const enBase = (v, unite) => unite === "u" ? v : v * UNITES[unite];
  const memeDimension = (a, b) => (a === "u") === (b === "u");

  // A. Échelles
  const s = (L, L0) => L > 0 && L0 > 0 ? log10(L / L0) : NaN;
  const centreLog = (min, max) => Math.sqrt(min) * Math.sqrt(max);
  const recouvrement = (a, b) => { // en ordres de grandeur ; null si disjoints
    const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]);
    return hi >= lo ? log10(hi / lo) : null;
  };
  const partLog = (min, max, La, Lb) => Math.log(max / min) / Math.log(Lb / La); // mesure c/L sur [La, Lb]

  // B. Observabilité : k est calé pour que O vaille 1/2 à la demi-distance d
  const ATT = {
    exp: { nom: "exp(−k|s|)", k: d => LN2 / d, f: (k, x) => Math.exp(-k * Math.abs(x)) },
    rat: { nom: "1/(1+k|s|)", k: d => 1 / d, f: (k, x) => 1 / (1 + k * Math.abs(x)) },
    gau: { nom: "exp(−ks²)", k: d => LN2 / (d * d), f: (k, x) => Math.exp(-k * x * x) }
  };
  const O = (nom, d, x) => ATT[nom].f(ATT[nom].k(d), x);
  function erfc(x) { // Numerical Recipes, erreur relative < 1,2e-7
    const z = Math.abs(x), t = 1 / (1 + z / 2);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  const REP = { // fonctions de répartition du bruit
    gaussien: x => erfc(-x / Math.SQRT2) / 2,
    logistique: x => 1 / (1 + Math.exp(-x))
  };
  function nonDetection(p, x) { // a = P(D=0 | présent, s), b = P(D=0 | absent)
    const F = REP[p.bruit], a = F((p.theta - O(p.att, p.d, x) * p.T) / p.q), b = F(p.theta / p.q);
    const den = p.p0 * a + (1 - p.p0) * b;
    return { a, b, detection: 1 - a, apres: den > 0 ? p.p0 * a / den : NaN };
  }
  function alea(graine) { // mulberry32 : même graine, même suite
    let a = graine >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const normale = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const logistique = r => { const u = Math.min(1 - 1e-12, Math.max(1e-12, r())); return Math.log(u / (1 - u)); };
  function population(p, n = 400) {
    const r = alea(p.graine), pts = [];
    let attendu = 0, vus = 0;
    for (let i = 0; i < n; i++) {
      const x = -p.S + 2 * p.S * r(), e = p.q * (p.bruit === "gaussien" ? normale(r) : logistique(r));
      const M = O(p.att, p.d, x) * p.T + e, vu = M > p.theta;
      pts.push({ x, M, vu }); vus += vu; attendu += nonDetection(p, x).detection;
    }
    return { pts, vus, n, taux: vus / n, attendu: attendu / n };
  }

  // C. Temporalités
  const H = 1000, PHI = (1 + Math.sqrt(5)) / 2;
  const phases = (() => { const r = alea(16); return Array.from({ length: 16 }, (_, i) => ({ P: 5 * Math.pow(100, i / 15), f: 2 * Math.PI * r() })); })();
  const sin = (t, P, f = 0) => Math.sin(2 * Math.PI * t / P + f);
  const SIGNAUX = {
    rapide: { nom: "Périodique rapide (P = 3)", Pmin: 3, f: t => sin(t, 3) },
    lent: { nom: "Périodique lent (P = 600)", Pmin: 600, f: t => sin(t, 600) },
    quasi: { nom: "Quasi périodique (P = 40, rapport φ)", Pmin: 40 / PHI, f: t => (sin(t, 40) + sin(t, 40 / PHI)) / 2 },
    multi: { nom: "Somme de 16 sinusoïdes", Pmin: 5, f: t => phases.reduce((a, o) => a + sin(t, o.P, o.f), 0) / 6 },
    amorti: { nom: "Périodique amorti", Pmin: 40, f: t => Math.exp(-t / 250) * sin(t, 40) },
    sigmoide: { nom: "Transition (sigmoïde)", Pmin: null, f: t => 2 / (1 + Math.exp(-(t - H / 2) / 60)) - 1 }
  };
  const echantillon = (nom, debut, duree, h) => {
    const n = Math.floor(duree / h + 1e-9), v = [];
    for (let i = 0; i < n; i++) v.push(SIGNAUX[nom].f(debut + i * h));
    return v;
  };
  function spectre(v, h) { // périodogramme (transformée directe), moyenne retirée
    const n = v.length, m = v.reduce((a, x) => a + x, 0) / n, res = [];
    for (let k = 1; k <= Math.floor(n / 2); k++) {
      let c = 0, d = 0;
      for (let i = 0; i < n; i++) { const w = 2 * Math.PI * ((k * i) % n) / n; c += (v[i] - m) * Math.cos(w); d += (v[i] - m) * Math.sin(w); }
      res.push({ f: k / (n * h), P: n * h / k, p: (c * c + d * d) / (n * n) });
    }
    const pic = res.reduce((a, b) => b.p > a.p ? b : a, { p: 0, P: NaN });
    return { res, pic: pic.p > 1e-12 ? pic : null };
  }
  function kuramoto({ N, K, sigma, duree, h, graine }) { // champ moyen, Runge-Kutta 4 ; rend r(t)
    const r = alea(graine), w = Array.from({ length: N }, () => sigma * normale(r));
    let th = Array.from({ length: N }, () => 2 * Math.PI * r());
    const ordre = a => { let c = 0, d = 0; for (const x of a) { c += Math.cos(x); d += Math.sin(x); } c /= N; d /= N; return [Math.hypot(c, d), c, d]; };
    const der = a => { const [, c, d] = ordre(a); return a.map((x, i) => w[i] + K * (d * Math.cos(x) - c * Math.sin(x))); };
    const add = (a, b, k) => a.map((x, i) => x + k * b[i]);
    const n = Math.round(duree / h), out = [ordre(th)[0]];
    for (let i = 0; i < n; i++) {
      const k1 = der(th), k2 = der(add(th, k1, h / 2)), k3 = der(add(th, k2, h / 2)), k4 = der(add(th, k3, h));
      th = th.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      out.push(ordre(th)[0]);
    }
    return out;
  }
  function comparerPas(p) { // même système calculé avec h puis h/2, comparé sur la grille commune
    const a = kuramoto(p), b = kuramoto({ ...p, h: p.h / 2 });
    let q = 0, max = 0;
    a.forEach((x, i) => { const e = Math.abs(x - b[2 * i]); q += e * e; max = Math.max(max, e); });
    return { r: a, rms: Math.sqrt(q / a.length), max };
  }
  const M = { UNITES, enBase, memeDimension, s, centreLog, recouvrement, partLog, ATT, O, nonDetection, population, alea, H, SIGNAUX, echantillon, spectre, kuramoto, comparerPas, REP };
  if (typeof module !== "undefined") module.exports = M; else racine.MOTEUR = M;
})(typeof window !== "undefined" ? window : null);
