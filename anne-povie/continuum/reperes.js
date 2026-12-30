// Échelle des tailles : ordres de grandeur en mètres, d'après « The Ladder of Scales » (Mathemetica), recoupés un par un le 30/12/2026.
// statut absent : taille mesurée. "borne" : on sait seulement que c'est plus petit. "hypothese" : jamais observé. m absent : aucune taille.
(function (racine) {
  const r = (id, nom, m, note, statut) => ({ id, nom, m, note, statut });
  const REPERES = [
    r("multivers", "Multivers", null, "Hypothèse sans taille définie : impossible à placer.", "hypothese"),
    r("univers", "Univers observable", 9e26, "Diamètre d'environ 93 milliards d'années-lumière."),
    r("complexe", "Complexe de superamas", 1e25, "Poissons-Baleine : environ 1 milliard d'années-lumière."),
    r("superamas", "Superamas", 1e24, "Superamas de la Vierge : environ 110 millions d'années-lumière."),
    r("amas", "Amas de galaxies", 1e23, "Le plus souvent de 0,3 à 1,5 × 10²³ m."),
    r("galaxie", "Galaxie", 1e21, "Voie lactée : de 1 à 2 × 10²¹ m selon la limite choisie."),
    r("systeme", "Système stellaire", 9e12, "Diamètre de l'orbite de Neptune."),
    r("planete", "Planète", 1e7, "Terre : 1,27 × 10⁷ m."),
    r("continent", "Continent", 5e6, "Ordre de grandeur, variable d'un continent à l'autre."),
    r("pays", "Pays", 1e6, "France métropolitaine : environ 1 000 km."),
    r("region", "Région ou État fédéré", 3e5, "Ordre de grandeur, très variable."),
    r("ville", "Ville", 3e4, "Une grande agglomération, 30 km."),
    r("quartier", "Quartier ou village", 1e3, "Ordre de grandeur, 1 km."),
    r("maison", "Maison", 10, "Ordre de grandeur."),
    r("personne", "Personne", 1.7, "Taille d'un adulte."),
    r("organe", "Organe", 1e-1, "Cœur humain : une douzaine de centimètres."),
    r("tissu", "Tissu", 1e-3, "Ordre de grandeur d'une épaisseur, 1 mm."),
    r("cellule", "Cellule", 1e-5, "Globule rouge : 7 µm. Cellule de peau : 30 µm."),
    r("organite", "Organite", 1e-6, "Mitochondrie : 0,5 à 1 µm de diamètre."),
    r("molecule", "Molécule", 1e-9, "Eau : 0,28 nm. Largeur de l'ADN : 2 nm."),
    r("atome", "Atome", 1e-10, "Hydrogène : environ 1,1 × 10⁻¹⁰ m de diamètre."),
    r("proton", "Proton", 1e-15, "Rayon de charge mesuré : 0,84 × 10⁻¹⁵ m."),
    r("quark", "Quark", 1e-19, "Aucune taille mesurée, seulement une limite supérieure.", "borne"),
    r("corde", "Corde", 1e-35, "Objet théorique, jamais observé. Valeur proche de la longueur de Planck.", "hypothese")
  ];
  if (typeof module !== "undefined") module.exports = REPERES; else racine.REPERES = REPERES;
})(typeof window !== "undefined" ? window : null);
