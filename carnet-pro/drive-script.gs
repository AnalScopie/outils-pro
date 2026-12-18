/**
 * Mon carnet pro : rangement automatique des papiers dans le Google Drive de la personne.
 * À installer UNE fois, sur le compte Google de la personne (pas le vôtre) :
 * 1. Ouvrir https://script.new (connecté au compte Google de la personne).
 * 2. Tout effacer, coller ce fichier, Enregistrer.
 * 3. Changer la CLE ci-dessous (un mot de passe simple, à recopier dans l'appli).
 * 4. Déployer > Nouveau déploiement > Application Web : « Exécuter en tant que : moi »,
 *    « Qui a accès : Tout le monde ». Autoriser (c'est la personne qui clique).
 * 5. Copier l'adresse qui finit par /exec dans l'appli : Mon entreprise > Mon Google Drive.
 * Les papiers arrivent dans des dossiers #DOMAINE à la racine du Drive, puis par sorte et par année.
 * Ce script ne lit, ne modifie et ne supprime aucun autre fichier.
 */
const CLE = 'changez-moi';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.cle !== CLE) return rep({ ok: false, erreur: 'Mauvaise clé' });
    if (d.test) return rep({ ok: true, test: true });
    let dossier = DriveApp.getRootFolder();
    (d.chemin || ['#A_VERIFIER']).forEach(nom => {
      nom = String(nom).slice(0, 80);
      const it = dossier.getFoldersByName(nom);
      dossier = it.hasNext() ? it.next() : dossier.createFolder(nom);
    });
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mime || 'image/jpeg', String(d.nom || 'papier.jpg').slice(0, 120));
    const f = dossier.createFile(blob);
    if (d.note) f.setDescription(String(d.note).slice(0, 500));
    return rep({ ok: true, url: f.getUrl(), dossier: dossier.getUrl() });
  } catch (err) {
    return rep({ ok: false, erreur: String(err) });
  }
}
function rep(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
