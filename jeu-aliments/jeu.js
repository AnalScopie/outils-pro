"use strict";
const $=s=>document.getElementById(s);
/* ---------- Les aliments : [dessin, ce que dit la voix, nom court, groupe de départ] ---------- */
const LISTE=[
["red-apple","la pomme","Pomme","bon"],["banana","la banane","Banane","bon"],["strawberry","la fraise","Fraise","bon"],["grapes","le raisin","Raisin","bon"],["pear","la poire","Poire","bon"],["tangerine","l'orange","Orange","bon"],["watermelon","la pastèque","Pastèque","bon"],
["carrot","la carotte","Carotte","bon"],["broccoli","le brocoli","Brocoli","bon"],["tomato","la tomate","Tomate","bon"],["cucumber","le concombre","Concombre","bon"],["ear-of-corn","le maïs","Maïs","bon"],["avocado","l'avocat","Avocat","bon"],["leafy-green","la salade","Salade","bon"],
["bread","le pain","Pain","bon"],["cheese-wedge","le fromage","Fromage","bon"],["egg","l'œuf","Œuf","bon"],["fish","le poisson","Poisson","bon"],["glass-of-milk","le lait","Lait","bon"],["cooked-rice","le riz","Riz","bon"],
["cookie","le biscuit","Biscuit","bon"],["popcorn","le pop-corn","Pop-corn","bon"],["french-fries","les frites","Frites","bon"],["hamburger","le hamburger","Hamburger","bon"],["chocolate-bar","le chocolat","Chocolat","bon"],["shortcake","le gâteau","Gâteau","bon"],["doughnut","le beignet","Beignet","bon"],
["candy","le bonbon","Bonbon","bon"],["lollipop","la sucette","Sucette","bon"],["cup-with-straw","le soda","Soda","bon"],["soft-ice-cream","la glace","Glace","bon"],
["chaussette-puante","la chaussette puante","Chaussette puante","jeter"],["basket-puante","la basket puante","Basket puante","jeter"],["slip-sale","le slip sale","Slip sale","jeter"],["crotte","la crotte","Crotte","jeter"],["ver-de-terre","le ver de terre","Ver de terre","jeter"],
["rock","le caillou","Caillou","jeter"],["herbe","l'herbe","Herbe","jeter"],["wood","le bout de bois","Bois","jeter"],["sponge","la vieille éponge","Éponge","jeter"],["soap","le savon","Savon","jeter"],["battery","la pile","Pile","jeter"],
["fallen-leaf","la feuille morte","Feuille","non"],["feather","la plume","Plume","non"],["soccer-ball","le ballon","Ballon","non"],["key","la clé","Clé","non"]
].map(([id,voix,nom,g])=>({id,voix,nom,g,src:`aliments/${id}.svg`}));
const RYTHMES={attente:"Ils attendent sur la nappe",lent:"Ils défilent doucement",vite:"Ils défilent vite"};
const DUREES={6:"Courte : 6 aliments",12:"Normale : 12 aliments"};
/* Aucun aliment n'est « mauvais » : tout ce qui se mange se mange. Les douceurs ont juste une phrase à elles. */
const DOUCEURS=["candy","lollipop","cup-with-straw","soft-ice-cream"];
const nourriture=a=>a.g==="bon";
const phraseMiam=a=>`Miam, ${a.voix} !`+(DOUCEURS.includes(a.id)?" C'est pour de temps en temps.":"");
/* Un parent peut mettre un aliment « à jeter » : on dit alors « pas maintenant », jamais « beurk » */
const PUANTS=["chaussette-puante","basket-puante","slip-sale","crotte"];
const phraseNon=a=>nourriture(a)?`${maj(a.voix)}, pas maintenant !`:`${maj(a.voix)}, ça ${PUANTS.includes(a.id)?"pue":"ne se mange pas"} !`;
const LISTES={tout:["Dans le jeu, de temps en temps",{}],sans:["Pas dans le jeu",Object.fromEntries(DOUCEURS.map(i=>[i,"non"]))]};
const DESSIN={ouvert:"visage-ouvert.svg",sourire:"visage-sourire.svg",beurk:"visage-beurk.svg"};

/* ---------- Réglages et photos, gardés sur l'appareil ---------- */
const CLE="miam-reglages";
let R={rythme:"lent",duree:12,son:true,groupes:{},joueur:"dessin"};
try{R={...R,...JSON.parse(localStorage.getItem(CLE)||"{}")}}catch{}
/* Ancien réglage « seulement ce qui ne se mange pas » : il retirait biscuits, frites… C'est maintenant la règle de départ, on repart donc de la nouvelle liste. */
if(["cookie","popcorn","hamburger","french-fries"].every(i=>R.groupes[i]==="non")&&R.groupes.soap==="jeter")R.groupes={};
if(!RYTHMES[R.rythme])R.rythme="lent";if(!DUREES[R.duree])R.duree=12;
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(R))}catch{}};
const groupe=a=>R.groupes[a.id]||a.g;
const base=new Promise((ok,ko)=>{try{const q=indexedDB.open("miam-photos",1);q.onupgradeneeded=()=>q.result.createObjectStore("enfants",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}catch(e){ko(e)}});
base.catch(()=>{});
const magasin=async(mode,f)=>{const db=await base;return new Promise((ok,ko)=>{const t=db.transaction("enfants",mode),q=f(t.objectStore("enfants"));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ko(t.error)})};
let enfants=[];
const urls=e=>({ouvert:URL.createObjectURL(e.ouvert),sourire:URL.createObjectURL(e.sourire),beurk:URL.createObjectURL(e.beurk)});
async function charger(){try{enfants=(await magasin("readonly",s=>s.getAll())).map(e=>({id:e.id,v:urls(e)}))}catch{enfants=[]}if(!enfants.some(e=>e.id===R.joueur))R.joueur="dessin"}
const visages=()=>(enfants.find(e=>e.id===R.joueur)||{v:DESSIN}).v;

/* ---------- Son et voix ---------- */
let ctx;
function reveil(){if(!R.son)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}}
function note(f1,f2,d,type="sine",vol=.18,quand=0){if(!R.son||!ctx)return;const t=ctx.currentTime+quand,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
const SONS={prise:()=>note(420,620,.09),miam:()=>{for(let i=0;i<3;i++)note(240,130,.1,"square",.07,i*.17);note(520,880,.22,"sine",.16,.5)},beurk:()=>note(190,70,.5,"sawtooth",.12),jeter:()=>{note(700,160,.22);note(120,60,.16,"square",.12,.2)},oups:()=>{note(330,300,.14,"triangle");note(250,200,.22,"triangle",.18,.16)},fin:()=>[523,659,784,1047].forEach((f,i)=>note(f,f,.28,"triangle",.18,i*.14))};
const VOIX="speechSynthesis" in window;
function dire(t){if(!R.son||!VOIX)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="fr-FR";u.rate=.95;u.pitch=1.15;const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));const x=v.find(v=>v.localService)||v[0];if(x)u.voice=x;speechSynthesis.speak(u)}catch{}}
const maj=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- Écrans ---------- */
let ecran="accueil";
function montrer(id){if(ecran==="photo"&&id!=="photo")arretCamera();if(ecran==="jeu"&&id!=="jeu")arretJeu();ecran=id;document.querySelectorAll(".ecran").forEach(e=>e.hidden=e.id!==id);scrollTo(0,0);if(id==="accueil")accueil();if(id==="parents")parents()}
function accueil(){
  $("visage-accueil").src=visages().ouvert;
  const z=$("joueurs");z.replaceChildren();
  [{id:"dessin",v:DESSIN},...enfants].forEach((e,i)=>{const b=document.createElement("button"),im=new Image;im.src=e.v.sourire;im.alt="";b.append(im);b.setAttribute("aria-label",i?`Enfant ${i}`:"Le personnage dessiné");b.setAttribute("aria-pressed",e.id===R.joueur);b.onclick=()=>{R.joueur=e.id;garder();accueil()};z.append(b)});
  const p=document.createElement("button");p.className="plus";p.textContent=enfants.length?"Un autre enfant":"Mettre mes photos";p.onclick=()=>debutPhotos();z.append(p)}
$("jouer").onclick=$("rejouer").onclick=()=>{reveil();montrer("jeu");debutJeu()};
$("vers-parents").onclick=()=>montrer("parents");
["quitter","fin-accueil","parents-retour"].forEach(i=>$(i).onclick=()=>montrer("accueil"));

/* ---------- Le jeu ---------- */
let P=null,boucle=0,tBulle=0,tVisage=0;
const melange=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function tirage(){
  const bon=melange(LISTE.filter(a=>groupe(a)==="bon")),jet=melange(LISTE.filter(a=>groupe(a)==="jeter"));
  const n=+R.duree;let nj=Math.min(jet.length,n>>1),nb=Math.min(bon.length,n-nj);nj=Math.min(jet.length,n-nb);
  return melange([...bon.slice(0,nb),...jet.slice(0,nj)])}
function mesures(){if(!P)return;const j=$("jeu").getBoundingClientRect(),n=$("nappe").getBoundingClientRect(),b=$("bouche").getBoundingClientRect(),p=$("poubelle").getBoundingClientRect();
  P.L=j.width;P.t=Math.min(n.height*.8,j.width*.27,128);P.y=n.top-j.top+n.height/2;P.dx=j.left;P.dy=j.top;
  P.bouche={x:b.left-j.left+b.width/2,y:b.top-j.top+b.height*.66,cy:b.top-j.top+b.height/2,r:b.width/2};
  P.poub={x:p.left-j.left+p.width/2,y:p.top-j.top+p.height/2,w:p.width,h:p.height};
  $("aliments").style.setProperty("--t",P.t+"px")}
function visage(v,ms){clearTimeout(tVisage);$("bouche").dataset.v=v;if(ms)tVisage=setTimeout(()=>{$("bouche").dataset.v=P&&(P.main||P.choisi)?"ouvert":"sourire"},ms)}
function bulle(t,ms=1900){clearTimeout(tBulle);$("bulle").textContent=t.replace(/ ([!?])/g,"\u00a0$1");tBulle=setTimeout(()=>$("bulle").textContent="",ms)}
function anime(id,c){const e=$(id);e.classList.remove("miam","non");void e.offsetWidth;e.classList.add(c)}
function debutJeu(){
  arretJeu();let file=tirage();if(!file.length){R.groupes={};garder();file=tirage()}
  P={file,total:file.length,faits:0,bon:[],jeter:[],vus:[],main:null,choisi:null,t0:performance.now()};
  $("aliments").replaceChildren();const v=visages();$("bouche").querySelectorAll("img").forEach(i=>i.src=v[i.dataset.v]);
  points();visage("sourire");mesures();sonBouton();
  bulle("Miam ou poubelle ?",3600);dire("Donne à manger ce qui se mange, et jette le reste !");
  boucle=requestAnimationFrame(tour)}
function arretJeu(){cancelAnimationFrame(boucle);clearTimeout(tVisage);clearTimeout(tBulle);if(P){clearTimeout(P.tFin);P=null}$("bulle").textContent="";$("aliments").replaceChildren();if(VOIX)speechSynthesis.cancel()}
function points(){const z=$("points");z.setAttribute("aria-label",`${P.faits} sur ${P.total}`);z.replaceChildren(...Array.from({length:P.total},(_,i)=>{const d=document.createElement("i");if(i<P.faits)d.className="fait";return d}))}
function poser(o){o.el.style.transform=`translate3d(${o.x-P.t/2}px,${o.y-P.t/2}px,0) scale(${o.e??1})`;o.el.style.opacity=o.o??1}
function apparait(a){
  const el=document.createElement("button"),im=new Image;el.className="aliment";im.src=a.src;im.alt="";el.setAttribute("aria-label",a.nom);el.append(im);
  const o={a,el,x:P.L+P.t*.6,y:P.y,etat:"nappe"};
  el.onpointerdown=e=>prendre(e,o);el.onclick=e=>{if(e.detail===0)choisir(o)};
  $("aliments").append(el);P.vus.push(o);poser(o)}
/* Déplacement animé vers un point, puis suite */
function voler(o,x,y,ms,fin,e2=1,arc=0){o.etat="vol";o.vol={x0:o.x,y0:o.y,x,y,e0:o.e??1,e2,ms,t:0,fin,arc}}
function tour(t){
  if(!P)return;const dt=Math.min(50,t-P.t0);P.t0=t;
  const pas=P.t*1.28,surNappe=P.vus.filter(o=>o.etat==="nappe"||o.etat==="retour").sort((a,b)=>a.x-b.x);
  const attente=R.rythme==="attente",v=(attente?P.L/2600:P.L/(R.rythme==="vite"?4600:9000))*dt;
  let place=P.t*.75;
  for(const o of surNappe){
    if(attente){if(o.x>place)o.x=Math.max(place,o.x-v);place=Math.max(place,o.x)+pas}
    else o.x-=v;
    if(o.etat==="retour"){o.y+=(P.y-o.y)*Math.min(1,dt/70);if(Math.abs(o.y-P.y)<1){o.y=P.y;o.etat="nappe"}}
    if(o.x<-P.t*.6){if(o===P.choisi)lacher();o.el.remove();P.vus.splice(P.vus.indexOf(o),1);P.file.push(o.a);continue}
    poser(o)}
  const dernier=Math.max(-1e9,...P.vus.filter(o=>o.etat==="nappe"||o.etat==="retour").map(o=>o.x));
  if(P.file.length&&dernier<=P.L+P.t*.6-pas)apparait(P.file.shift());
  for(const o of P.vus.slice()){if(o.etat!=="vol")continue;const w=o.vol;w.t+=dt;const k=Math.min(1,w.t/w.ms),s=k<.5?2*k*k:1-(2-2*k)**2/2;
    o.x=w.x0+(w.x-w.x0)*s;o.y=w.y0+(w.y-w.y0)*s-Math.sin(Math.PI*k)*w.arc;o.e=w.e0+(w.e2-w.e0)*s;poser(o);if(k===1){o.etat="";w.fin()}}
  boucle=requestAnimationFrame(tour)}
const zone=(x,y)=>Math.hypot(x-P.bouche.x,y-P.bouche.cy)<P.bouche.r*1.08?"bouche":Math.abs(x-P.poub.x)<P.poub.w/2+P.t*.45&&Math.abs(y-P.poub.y)<P.poub.h/2+P.t*.45?"poubelle":"";
function viser(z){$("bouche").classList.toggle("vise",z==="bouche");$("poubelle").classList.toggle("vise",z==="poubelle")}
function prendre(e,o){
  if(!P||P.main||!/nappe|retour/.test(o.etat))return;e.preventDefault();reveil();
  const el=o.el,x0=e.clientX,y0=e.clientY;let bouge=false;
  if(P.choisi&&P.choisi!==o)lacher();
  P.main=o;o.etat="main";const ox=o.x-(x0-P.dx),oy=o.y-(y0-P.dy);
  el.classList.add("prise");try{el.setPointerCapture(e.pointerId)}catch{}
  SONS.prise();dire(maj(o.a.voix));visage("ouvert");
  const suit=m=>{if(m.pointerId!==e.pointerId||!P)return;if(!bouge&&Math.hypot(m.clientX-x0,m.clientY-y0)<9)return;bouge=true;o.x=m.clientX-P.dx+ox;o.y=m.clientY-P.dy+oy;o.e=1.15;poser(o);viser(zone(o.x,o.y))};
  const fini=m=>{if(m.pointerId!==e.pointerId)return;el.removeEventListener("pointermove",suit);el.removeEventListener("pointerup",fini);el.removeEventListener("pointercancel",fini);el.classList.remove("prise");if(!P||P.main!==o)return;P.main=null;o.e=1;viser("");
    const z=bouge&&m.type==="pointerup"?zone(o.x,o.y):"";
    if(z){if(P.choisi===o)lacher();vers(o,z)}
    else{o.etat="retour";if(!bouge){P.choisi===o?lacher():choisir(o,true)}else{lacher();visage("sourire")}}};
  el.addEventListener("pointermove",suit);el.addEventListener("pointerup",fini);el.addEventListener("pointercancel",fini)}
/* Sans glisser : toucher l'aliment, puis la bouche ou la poubelle (marche aussi au clavier) */
function choisir(o,muet){if(!P||!/nappe|retour/.test(o.etat))return;lacher();P.choisi=o;o.el.classList.add("choisi");visage("ouvert");if(!muet)dire(maj(o.a.voix))}
function lacher(){if(!P||!P.choisi)return;P.choisi.el.classList.remove("choisi");P.choisi=null;visage("sourire")}
["bouche","poubelle"].forEach(z=>$(z).onclick=()=>{if(!P||!P.choisi)return;const o=P.choisi;lacher();vers(o,z)});
function vers(o,z){
  const bon=groupe(o.a)==="bon",q=P;
  if(z==="bouche"){visage("ouvert");voler(o,P.bouche.x,P.bouche.y,260,()=>{
    if(bon){visage("sourire",1300);anime("bouche","miam");SONS.miam();const d=phraseMiam(o.a);bulle(d,DOUCEURS.includes(o.a.id)?2800:1900);dire(d);range(o,"bon")}
    else{const n=nourriture(o.a);if(n){visage("sourire");SONS.oups()}else{visage("beurk",1700);SONS.beurk()}anime("bouche","non");const d=(n?"":PUANTS.includes(o.a.id)?"Pouah ! ":"Beurk ! ")+phraseNon(o.a);bulle(d);dire(d);o.o=1;retour(o)}},bon?.12:.3)}
  else{$("poubelle").classList.add("vise");voler(o,P.poub.x,P.poub.y-P.poub.h*.1,300,()=>{
    setTimeout(()=>$("poubelle").classList.remove("vise"),180);
    if(!bon){visage("sourire");SONS.jeter();const d=phraseNon(o.a);bulle(d);dire(d);range(o,"jeter")}
    else{SONS.oups();const d=`Oh, ${o.a.voix}, ça se mange !`;bulle(d);dire(d);retour(o)}},bon?.6:.15,P.t*.5)}}
/* Une erreur n'est pas perdue : l'aliment revient sur la nappe pour réessayer */
function retour(o){const x=Math.min(P.L-P.t*.6,Math.max(P.t*.8,P.L*.62));voler(o,x,P.y,620,()=>{o.e=1;o.etat="nappe"},1,P.t*.9)}
function range(o,g){o.el.remove();P.vus.splice(P.vus.indexOf(o),1);P[g].push(o.a);P.faits++;points();if(P.faits===P.total)P.tFin=setTimeout(fin,1700)}
function fin(){const b=P.bon,j=P.jeter;montrer("fin");$("visage-fin").src=visages().sourire;
  const m=(id,l)=>$(id).replaceChildren(...l.map(a=>{const i=new Image;i.src=a.src;i.alt=a.nom;return i}));m("bilan-bon",b);m("bilan-jeter",j);SONS.fin();dire("Bravo ! Tout est bien rangé.")}
function sonBouton(){$("son").classList.toggle("muet",!R.son);$("son").setAttribute("aria-pressed",R.son)}
$("son").onclick=()=>{R.son=!R.son;garder();sonBouton();if(R.son)reveil();else if(VOIX)speechSynthesis.cancel()};
/* L'écran tourne : on repose les aliments sur la nappe */
addEventListener("resize",()=>{if(!P)return;mesures();let x=P.t*.75;P.vus.filter(o=>/nappe|retour/.test(o.etat)).sort((a,b)=>a.x-b.x).forEach(o=>{o.x=x;o.y=P.y;x+=P.t*1.28;poser(o)})});
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(VOIX)speechSynthesis.cancel();if(ecran==="photo")arretCamera()}else if(ecran==="photo"&&!F.source)camera()});

/* ---------- Les trois photos ---------- */
const POSES=[["ouvert","Bouche grande ouverte","On attend une bonne cuillère !"],["sourire","Bouche fermée, avec un sourire","Miam, c'était bon."],["beurk","Bouche fermée, dégoûté","Beurk, ça ne passe pas !"]];
const F={n:0,photos:{},source:null,sens:"user",flux:null,jeton:0,x:0,y:0,z:1};
function debutPhotos(){F.n=0;F.photos={};montrer("photo");etape()}
function etape(){const p=POSES[F.n];F.source=null;$("photo-etape").textContent=`Photo ${F.n+1} sur 3`;$("photo-titre").textContent=p[1];$("photo-modele").src=DESSIN[p[0]];
  $("toile").hidden=true;$("zone-zoom").hidden=true;$("act-prise").hidden=false;$("act-reglage").hidden=true;$("photo-aide").textContent="Placez la bouche dans le rond en pointillés.";camera()}
function arretCamera(){F.jeton++;if(F.flux)F.flux.getTracks().forEach(t=>t.stop());F.flux=null;$("video").srcObject=null;$("video").hidden=true}
async function camera(){arretCamera();const j=F.jeton;$("declencher").disabled=true;
  try{const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:F.sens,width:{ideal:1280},height:{ideal:1280}}});
    if(j!==F.jeton){f.getTracks().forEach(t=>t.stop());return}
    F.flux=f;const v=$("video");v.srcObject=f;v.classList.toggle("miroir",F.sens==="user");v.hidden=false;await v.play();if(j===F.jeton)$("declencher").disabled=false}
  catch(e){if(j===F.jeton)$("photo-aide").textContent="La caméra n'est pas disponible. Autorisez-la dans le navigateur, ou touchez « Choisir une image »."}}
$("tourner").onclick=()=>{F.sens=F.sens==="user"?"environment":"user";camera()};
$("declencher").onclick=()=>{const v=$("video"),c=document.createElement("canvas");if(!v.videoWidth)return;c.width=v.videoWidth;c.height=v.videoHeight;const g=c.getContext("2d");if(F.sens==="user"){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(v,0,0);regler(c)};
$("choisir").onclick=()=>$("fichier").click();
$("fichier").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const u=URL.createObjectURL(f),im=new Image;
  im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);if(ecran==="photo")regler(c)};
  im.onerror=()=>{URL.revokeObjectURL(u);$("photo-aide").textContent="Cette image ne s'ouvre pas. Essayez-en une autre."};im.src=u};
function regler(c){arretCamera();F.source=c;F.z=1;F.x=F.y=0;$("zoom").value=1;$("toile").hidden=false;$("zone-zoom").hidden=false;$("act-prise").hidden=true;$("act-reglage").hidden=false;$("photo-aide").textContent="Faites glisser l'image pour mettre la bouche dans les pointillés.";dessiner()}
/* x et y : décalage en pixels de la toile (640 de côté) */
function dessiner(){const c=F.source,t=$("toile"),g=t.getContext("2d"),T=640,k=T/Math.min(c.width,c.height)*F.z,w=c.width*k,h=c.height*k;
  const mx=(w-T)/2,my=(h-T)/2;F.x=Math.max(-mx,Math.min(mx,F.x));F.y=Math.max(-my,Math.min(my,F.y));g.drawImage(c,(T-w)/2+F.x,(T-h)/2+F.y,w,h)}
function zoomer(z){z=Math.max(1,Math.min(4,z));F.x*=z/F.z;F.y*=z/F.z;F.z=z;$("zoom").value=z;dessiner()}
$("zoom").oninput=e=>{if(F.source)zoomer(+e.target.value)};
{const d=new Map,cadre=$("cadre");
 cadre.onpointerdown=e=>{if(!F.source)return;d.set(e.pointerId,[e.clientX,e.clientY]);try{cadre.setPointerCapture(e.pointerId)}catch{}};
 cadre.onpointermove=e=>{const a=d.get(e.pointerId);if(!a||!F.source)return;const k=640/cadre.clientWidth;
  if(d.size===2){const [p,q]=[...d.values()],av=Math.hypot(p[0]-q[0],p[1]-q[1]);d.set(e.pointerId,[e.clientX,e.clientY]);const [r,s]=[...d.values()],ap=Math.hypot(r[0]-s[0],r[1]-s[1]);if(av>10)zoomer(F.z*ap/av)}
  else{F.x+=(e.clientX-a[0])*k;F.y+=(e.clientY-a[1])*k;d.set(e.pointerId,[e.clientX,e.clientY]);dessiner()}};
 cadre.onpointerup=cadre.onpointercancel=e=>d.delete(e.pointerId)}
$("refaire").onclick=()=>etape();
$("photo-retour").onclick=()=>{F.source=null;montrer("accueil")};
$("valider").onclick=async()=>{const b=$("valider");b.disabled=true;
  try{F.photos[POSES[F.n][0]]=await new Promise((ok,ko)=>$("toile").toBlob(x=>x?ok(x):ko(),"image/jpeg",.88));
    if(ecran!=="photo")return;
    if(++F.n<3){etape();return}
    const id="e"+Date.now();await magasin("readwrite",s=>s.put({id,...F.photos}));R.joueur=id;garder();F.source=null;F.photos={};
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    await charger();montrer("accueil")}
  catch{if(F.n>2)F.n=2;$("photo-aide").textContent="La photo n'a pas pu être gardée sur cet appareil. En navigation privée, ce n'est pas possible."}
  finally{b.disabled=false}};

/* ---------- Coin des parents ---------- */
let invite=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;if(ecran==="parents")installation()});
addEventListener("appinstalled",()=>{invite=null;if(ecran==="parents")installation()});
function installation(){const dedans=matchMedia("(display-mode:standalone)").matches||navigator.standalone,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  $("installer").hidden=!invite&&!window.navigateurIntegre;$("installer-aide").textContent=dedans?"Le jeu est installé. Il marche aussi sans internet.":window.navigateurIntegre?window.navigateurIntegre.texte:invite?"Le jeu aura son icône et marchera sans internet.":ios?"Sur iPhone et iPad, dans Safari : touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ». Prenez les photos après, depuis l'icône du jeu.":"Dans le menu du navigateur (les trois points), touchez « Installer l'application » ou « Ajouter à l'écran d'accueil »."}
$("installer").onclick=async()=>{if(window.navigateurIntegre)return window.navigateurIntegre.proposer();if(!invite)return;invite.prompt();await invite.userChoice;invite=null;installation()};
$("partager").onclick=async()=>{const url=new URL("./",location.href).href;try{if(navigator.share)await navigator.share({title:"Miam ou poubelle",url});else{await navigator.clipboard.writeText(url);$("partager").textContent="Lien copié"}}catch(e){if(e.name!=="AbortError")$("partager").textContent=url}};
function parents(){
  installation();$("partager").textContent="Envoyer le lien du jeu";
  $("liste-enfants").replaceChildren(...enfants.map((e,i)=>{const d=document.createElement("div");["ouvert","sourire","beurk"].forEach(k=>{const im=new Image;im.src=e.v[k];im.alt="";d.append(im)});const b=document.createElement("button");b.className="lien";b.textContent="Supprimer";b.setAttribute("aria-label",`Supprimer les photos de l'enfant ${i+1}`);
    b.onclick=()=>{$("confirme-texte").textContent="Supprimer ces trois photos du jeu ?";$("confirme").showModal();$("conf-oui").onclick=async()=>{$("confirme").close();try{await magasin("readwrite",s=>s.delete(e.id))}catch{}Object.values(e.v).forEach(u=>URL.revokeObjectURL(u));await charger();garder();parents()}};d.append(b);return d}));
  const choix=(id,l,actif,f)=>$(id).replaceChildren(...l.map(([k,t])=>{const b=document.createElement("button");b.setAttribute("role","radio");b.setAttribute("aria-checked",actif(k));b.textContent=t;b.onclick=()=>{f(k);garder();parents();[...$(id).children].find(x=>x.textContent===t).focus({preventScroll:true})};return b}));
  choix("rythme",Object.entries(RYTHMES),k=>R.rythme===k,k=>R.rythme=k);
  choix("duree",Object.entries(DUREES),k=>+R.duree===+k,k=>R.duree=+k);
  choix("listes",Object.entries(LISTES).map(([k,l])=>[k,l[0]]),k=>LISTE.every(a=>groupe(a)===(LISTES[k][1][a.id]||a.g)),k=>R.groupes={...LISTES[k][1]});
  const suite={bon:"jeter",jeter:"non",non:"bon"};
  for(const g of["bon","jeter","non"])$("g-"+g).replaceChildren(...LISTE.filter(a=>groupe(a)===g).map(a=>{const b=document.createElement("button"),i=new Image;i.src=a.src;i.alt="";b.append(i,a.nom);b.onclick=()=>{R.groupes[a.id]=suite[g];garder();parents()};return b}))}
$("conf-non").onclick=()=>$("confirme").close();
$("ajouter").onclick=()=>debutPhotos();
$("defaut").onclick=()=>{R.groupes={};garder();parents()};

/* Bouton « Installer » de l'accueil : installe tout de suite si le navigateur le permet, sinon montre comment faire */
$("accueil-installer").hidden=matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
addEventListener("appinstalled",()=>$("accueil-installer").hidden=true);
$("accueil-installer").onclick=()=>{if(invite||window.navigateurIntegre)return $("installer").onclick();montrer("parents");$("installer-aide").parentElement.scrollIntoView({block:"center"})};

/* Dans l'application commune (dossier jeux/), le jeu s'affiche dans un cadre : « Autres jeux » y revient sans recharger, et on installe l'application entière. */
if(window.parent!==window){
  document.querySelector(".autres").onclick=e=>{e.preventDefault();window.parent.postMessage("jeux:accueil",location.origin)};
  $("accueil-installer").hidden=true;$("installer").closest("section").classList.add("integre")}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
charger().then(accueil);
