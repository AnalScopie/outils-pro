# Outils pro

Outils numériques simples, duplicables pour chaque client (artisans, indépendants, petites structures).
En ligne : https://analscopie.github.io/outils-pro/

| Dossier | Outil | Ce qu'on adapte pour un client |
|---|---|---|
| `carnet-pro/` | Appli téléphone (PWA) : rendez-vous, semaine, clients, devis, papiers en photo, infos entreprise | Rien dans le code : la personne remplit « Mon entreprise » dans l'appli. Bouton « Voir un exemple » pour les démonstrations. |
| `devis/` | Outil de devis seul | Bloc `CONFIG` en haut de `index.html` |
| `rh-entretien/` | Entretien de parcours professionnel (loi n° 2025-989) | Bloc `CONFIG` |
| `geometre/` | Calcul de surfaces et de matériaux | Rien |

Les données restent dans le navigateur de l'appareil (localStorage, IndexedDB pour les photos).
Tous les outils s'installent sur téléphone et ordinateur (PWA). Après une mise à jour, changer le numéro de version dans le `sw.js` du dossier concerné.

## jeu-aliments

« Miam ou poubelle », jeu pour les petits (PWA) : trois photos de l'enfant, des aliments qui défilent, à donner à manger ou à jeter. Les photos restent sur l'appareil. À chaque mise à jour, changer le numéro de version dans `jeu-aliments/sw.js`.

## solaris

« Solaris », puzzle du Système solaire pour les enfants (PWA) : glisser chaque planète sur son chemin, puis les regarder tourner. Deux niveaux : avec aide (dès 4 ans), sans aide (dès 7 ans). Nouvelle version, pensée pour le téléphone, du projet Lovable « Solar Orbit Puzzle ». À chaque mise à jour, changer le numéro de version dans `solaris/sw.js`.

## constellations

« Relie les étoiles », jeu des constellations pour les enfants (PWA) : relier les étoiles du doigt, voir apparaître le personnage et écouter son histoire. Douze constellations, une proposée chaque jour, collection dans « Mon ciel ». Deux niveaux : avec aide (dès 4 ans), sans aide (dès 7 ans). `donnees.js` est fabriqué par des scripts ; à chaque mise à jour, changer le numéro de version dans `constellations/sw.js`.

## jeux

« Mes jeux », l'application commune (PWA) qui réunit Solaris, Relie les étoiles et Miam ou poubelle. Chaque jeu garde son dossier et son adresse ; l'accueil l'ouvre dans un cadre, et « Autres jeux » y ramène. Pour ajouter un jeu : une entrée dans `jeux/index.html`, son image dans `jeux/sw.js`, et le bouton `.autres` dans le jeu.

## anne-povie

Site public d'Anne Povie (PWA) : recherches, dépôts avec DOI et outils, plus Continuum, petit logiciel d'exploration multi-échelles (`anne-povie/continuum/`). Les pages de `travaux/` sont fabriquées : modifier `donnees.js`, puis lancer `node anne-povie/fabrication/construire.cjs`. Contrôles mathématiques de Continuum : `node anne-povie/fabrication/essai-moteur.cjs`. L'adresse affichée se règle dans `contact.js`. À chaque mise à jour, changer le numéro de version dans `anne-povie/sw.js`.

## commun/navigateur.js

Partagé par l'accueil des jeux et chaque jeu. Il repère les navigateurs intégrés (Facebook, Messenger, Instagram…), qui ne savent pas installer une application, et propose de copier le lien pour le coller dans Chrome ou Safari. Tout nouveau jeu doit le charger avant son propre script et l'ajouter à la liste de son `sw.js`.
