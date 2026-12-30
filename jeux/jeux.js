/* Accueil commun. Chaque jeu garde son dossier et son adresse ; ici il s'ouvre en plein écran dans un cadre,
   pour rester dans la même application. Le bouton « retour » du téléphone ramène à cet accueil. */
const $=s=>document.getElementById(s);
const JEUX=[...document.querySelectorAll("[data-jeu]")].map(a=>a.dataset.jeu);
const couleur=document.querySelector('meta[name="theme-color"]'),TITRE=document.title;
let courant=null,depuisIci=false;
function afficher(){
  const j=JEUX.includes(location.hash.slice(1))?location.hash.slice(1):null;if(j===courant)return;
  const avant=courant;courant=j;$("accueil").hidden=!!j;$("scene").hidden=!j;
  if(!j){$("scene").replaceChildren();couleur.content="#140c34";document.title=TITRE;depuisIci=false;if(avant)document.querySelector(`[data-jeu="${avant}"]`).focus({preventScroll:true,focusVisible:false});return}
  const f=document.createElement("iframe"),nom=document.querySelector(`[data-jeu="${j}"] span`).firstChild.textContent;
  f.title=document.title=nom;f.src=`../${j}/`;f.onload=()=>f.contentWindow.focus();couleur.content=j==="jeu-aliments"?"#FFCB2E":"#140c34";$("scene").replaceChildren(f)}
document.querySelectorAll("[data-jeu]").forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();depuisIci=true;location.hash=a.dataset.jeu});
addEventListener("hashchange",afficher);
addEventListener("message",e=>{if(e.origin!==location.origin||e.data!=="jeux:accueil")return;
  if(depuisIci)history.back();else{history.replaceState(null,"","./");afficher()}});

/* ---------- Installer et partager ---------- */
let invite=null;
const dedans=()=>matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
$("installer").hidden=dedans();
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;if($("aide").open)pret()});
/* Le navigateur autorise parfois l'installation quelques secondes après : la fenêtre d'aide devient alors un vrai bouton */
function pret(){$("aide-texte").textContent="Tous les jeux seront dans la même application.";$("aide-fermer").textContent="Installer maintenant"}
addEventListener("appinstalled",()=>{invite=null;$("installer").hidden=true});
const demander=()=>{const i=invite;invite=null;i.prompt()};
$("installer").onclick=()=>{if(window.navigateurIntegre)return window.navigateurIntegre.proposer();if(invite)return demander();
  $("aide-fermer").textContent="D'accord";
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  $("aide-texte").textContent=ios?"Dans Safari, touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ». Les trois jeux seront dans la même application.":"Dans le menu du navigateur (les trois points), touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ». Les trois jeux seront dans la même application.";
  $("aide").showModal()};
$("aide-fermer").onclick=()=>{$("aide").close();if(invite)demander()};
$("partager").onclick=async()=>{const url=new URL("./",location.href).href;try{if(navigator.share)await navigator.share({title:"Mes jeux",url});else{await navigator.clipboard.writeText(url);$("partager").textContent="Lien copié"}}catch(e){if(e.name!=="AbortError")$("partager").textContent=url}};

/* Prépare aussi les trois jeux, pour qu'ils marchent sans internet même s'ils n'ont jamais été ouverts */
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(()=>{});
  addEventListener("load",()=>JEUX.forEach(j=>navigator.serviceWorker.register(`../${j}/sw.js`,{scope:`../${j}/`}).catch(()=>{})))}
afficher();
