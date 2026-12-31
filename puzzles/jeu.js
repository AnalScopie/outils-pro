"use strict";
const $=s=>document.getElementById(s);
const IMAGES=[["savane","La savane"],["mer","Au fond de la mer"],["ferme","À la ferme"],["dinosaures","Les dinosaures"],["espace","Dans l'espace"],["port","Le port"],["foret","La forêt"],["chateau","Le château"]].map(([id,nom])=>({id,nom,src:`images/${id}.webp`}));
const NIVEAUX={2:"4",3:"9",4:"16",5:"25"}; // côté du puzzle : nombre de pièces

/* ---------- Réglages et photos, gardés sur l'appareil ---------- */
const CLE="puzzles-reglages";
let R={cote:2,son:true,modele:true,faits:{}};
try{R={...R,...JSON.parse(localStorage.getItem(CLE)||"{}")}}catch{}
if(!NIVEAUX[R.cote])R.cote=2;
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(R))}catch{}};
const base=new Promise((ok,ko)=>{try{const q=indexedDB.open("puzzles-photos",1);q.onupgradeneeded=()=>q.result.createObjectStore("photos",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}catch(e){ko(e)}});
base.catch(()=>{});
const magasin=async(mode,f)=>{const db=await base;return new Promise((ok,ko)=>{const t=db.transaction("photos",mode),q=f(t.objectStore("photos"));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ko(t.error)})};
let photos=[];
async function charger(){photos.forEach(p=>URL.revokeObjectURL(p.src));try{photos=(await magasin("readonly",s=>s.getAll())).map(p=>({id:p.id,nom:"Ma photo",src:URL.createObjectURL(p.image)}))}catch{photos=[]}}

/* ---------- Son et voix ---------- */
let ctx;
function reveil(){if(!R.son)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}}
function note(f1,f2,d,type="sine",vol=.16,quand=0){if(!R.son||!ctx)return;const t=ctx.currentTime+quand,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
const SONS={prise:()=>note(420,620,.08),clic:k=>{note(900,300,.05,"square",.08);const f=330*2**k;note(f,f,.3,"triangle",.18,.04)},retour:()=>note(300,230,.18,"triangle",.12),fin:()=>[523,659,784,1047].forEach((f,i)=>note(f,f,.35,"triangle",.18,i*.14))};
const VOIX="speechSynthesis" in window;
function dire(t){if(!R.son||!VOIX)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="fr-FR";u.rate=.95;u.pitch=1.12;const l=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)),x=l.find(v=>v.localService)||l[0];if(x)u.voice=x;speechSynthesis.speak(u)}catch{}}
const taire=()=>{if(VOIX)speechSynthesis.cancel()};
let tBulle=0;
function bulle(t,ms=2600){clearTimeout(tBulle);$("bulle").textContent=t.replace(/ ([!?])/g,"\u00a0$1");if(t)tBulle=setTimeout(()=>$("bulle").textContent="",ms)}

/* ---------- Écrans ---------- */
let ecran="accueil";
function montrer(id){if(ecran==="jeu"&&id!=="jeu")fermer();ecran=id;document.querySelectorAll(".ecran").forEach(e=>e.hidden=e.id!==id);scrollTo(0,0);if(id==="accueil")accueil();if(id==="parents")parents()}
const ETOILE='<svg class="fait" viewBox="0 0 24 24" role="img" aria-label="Réussi"><path d="m12 1.8 3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.8l-6.2 3.3 1.2-7L1.9 9.2l7-1z" fill="#ffd23f" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
function accueil(){
  $("niveaux").replaceChildren(...Object.entries(NIVEAUX).map(([c,n])=>{const b=document.createElement("button");b.setAttribute("role","radio");b.setAttribute("aria-checked",+c===R.cote);b.append(n,Object.assign(document.createElement("small"),{textContent:"pièces"}));b.onclick=()=>{R.cote=+c;garder();accueil();$("niveaux").children[c-2].focus({preventScroll:true})};return b}));
  const l=[...photos,...IMAGES].map(m=>{const b=document.createElement("button"),i=new Image;i.src=m.src;i.alt="";i.width=i.height=300;b.append(i,m.nom);if((R.faits[m.id]||[]).includes(R.cote))b.insertAdjacentHTML("beforeend",ETOILE);b.onclick=()=>debut(m);return b});
  const p=document.createElement("button"),i=document.createElement("i");p.className="plus-photo";i.textContent="+";p.append(i,"Mes photos");p.onclick=()=>montrer("parents");
  $("images").replaceChildren(...l,p)}
$("vers-parents").onclick=()=>montrer("parents");
["quitter","parents-retour","autre"].forEach(i=>$(i).onclick=()=>montrer("accueil"));
function boutons(){$("son").classList.toggle("coupe",!R.son);$("son").setAttribute("aria-pressed",R.son);$("modele").classList.toggle("coupe",!R.modele);$("modele").setAttribute("aria-pressed",R.modele);$("jeu").classList.toggle("sans-modele",!R.modele)}
$("son").onclick=()=>{R.son=!R.son;garder();boutons();if(R.son)reveil();else taire()};
$("modele").onclick=()=>{R.modele=!R.modele;garder();boutons()};

/* ---------- Découpe : de vraies pièces, avec tenons et creux ---------- */
const BORD=[[.35,.03,.4,.06,.39,.0],[.38,-.05,.31,-.08,.31,-.13],[.31,-.2,.4,-.23,.5,-.23],[.6,-.23,.69,-.2,.69,-.13],[.69,-.08,.62,-.05,.61,0],[.6,.06,.65,.03,1,0]];
const MARGE=.26; // place autour de la case pour les tenons
/* Trace un côté de (x,y) vers (x+dx, y+dy). s=0 : droit ; sinon le tenon sort du côté (nx,ny)*s */
function cote(g,x,y,dx,dy,nx,ny,s){if(!s){g.lineTo(x+dx,y+dy);return}s*=Math.abs(dx+dy);const p=(t,n)=>[x+dx*t-nx*n*s,y+dy*t-ny*n*s];for(const[a,b,c,d,e,f]of BORD)g.bezierCurveTo(...p(a,b),...p(c,d),...p(e,f))}
function decouper(im,n,l,c,V,Hz,t){
  const T=Math.ceil(t*(1+2*MARGE)),k=document.createElement("canvas");k.width=k.height=T;const g=k.getContext("2d"),m=t*MARGE;
  g.beginPath();g.moveTo(m,m);
  cote(g,m,m,t,0,0,1,l?Hz[l-1][c]:0);cote(g,m+t,m,0,t,1,0,c<n-1?V[l][c]:0);cote(g,m+t,m+t,-t,0,0,1,l<n-1?Hz[l][c]:0);cote(g,m,m+t,0,-t,1,0,c?V[l][c-1]:0);
  g.closePath();g.save();g.clip();const q=im.width/n;g.drawImage(im,(c-MARGE)*q,(l-MARGE)*q,q*(1+2*MARGE),q*(1+2*MARGE),0,0,T,T);g.restore();
  g.lineWidth=Math.max(1.5,t*.018);g.strokeStyle="rgba(255,255,255,.55)";g.stroke();g.lineWidth*=.45;g.strokeStyle="rgba(0,40,45,.5)";g.stroke();return k}

/* ---------- Le jeu ---------- */
let P=null,essai=0;
const melange=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function carre(src){const i=new Image;i.src=src;await i.decode();const c=document.createElement("canvas"),T=1000,q=Math.min(i.naturalWidth,i.naturalHeight);c.width=c.height=T;c.getContext("2d").drawImage(i,(i.naturalWidth-q)/2,(i.naturalHeight-q)/2,q,q,0,0,T,T);return c}
async function debut(m){
  reveil();const jeton=++essai;let im;try{im=await carre(m.src)}catch{return}if(jeton!==essai)return;
  if(ecran==="jeu")fermer();montrer("jeu");essai=jeton;boutons();
  const n=R.cote,sens=()=>Math.random()<.5?1:-1,V=Array.from({length:n},()=>Array.from({length:n-1},sens)),Hz=Array.from({length:n-1},()=>Array.from({length:n},sens));
  P={m,im,n,V,Hz,pieces:[],main:null,choisie:null,faits:0,vise:0};
  $("fantome").src=m.src;$("plateau").classList.remove("entier");$("fin").hidden=true;$("reserve").hidden=false;
  const places=melange(Array.from({length:n*n},(_,i)=>i));if(n===2&&places.every((p,i)=>p===i))places.reverse();
  for(let i=0;i<n*n;i++){const el=document.createElement("button"),o={i,l:i/n|0,c:i%n,place:places[i],pose:false,erreurs:0,el};el.className="piece";el.setAttribute("aria-label",`Pièce ${places[i]+1}`);el.onpointerdown=e=>prendre(e,o);el.onclick=e=>{if(e.detail===0)P.choisie===o?lacher():choisir(o)};P.pieces.push(o)}
  $("pieces").replaceChildren(...P.pieces.slice().sort((a,b)=>a.place-b.place).map(o=>o.el));
  mesures();const t=m.id[0]==="p"&&m.nom==="Ma photo"?"Remets la photo en place !":`${m.nom} ! Remets l'image en place.`;bulle("Glisse les pièces !");dire(t)}
function fermer(){essai++;P=null;clearTimeout(tFin);bulle("");taire();$("pieces").replaceChildren();$("viseur").hidden=true;document.querySelectorAll(".confetti").forEach(c=>c.remove())}
/* Plateau et réserve : l'un sous l'autre, ou côte à côte si l'écran est couché */
function mesures(){if(!P)return;
  const s=getComputedStyle($("jeu")),L=innerWidth,H=innerHeight,hG=parseFloat(s.paddingLeft),hD=parseFloat(s.paddingRight),bas=parseFloat(s.paddingBottom),haut=parseFloat(s.paddingTop)+64,couche=L>H;
  let T,x,y,r;
  if(couche){T=Math.floor(Math.min(H-haut-bas,(L-hG-hD)*.58));x=hG+6;y=haut+(H-haut-bas-T)/2;r={x:x+T+22,y:haut-4,w:L-hD-(x+T+22),h:H-haut-bas+8}}
  else{T=Math.floor(Math.min(L-hG-hD-4,(H-haut-bas)*.64));x=(L-T)/2;y=haut;r={x:hG,y:y+T+20,w:L-hG-hD,h:H-bas-(y+T+20)}}
  const boite=(e,x,y,w,h)=>Object.assign(e.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
  boite($("plateau"),x,y,T,T);boite($("reserve"),r.x,r.y,r.w,r.h);boite($("fin"),r.x,r.y,r.w,r.h);
  const t=T/P.n,N=P.n*P.n;let best=[0];
  for(let k=1;k<=N;k++){const g=Math.ceil(N/k),z=Math.min((r.w-10)/k,(r.h-10)/g)/1.4;if(z>best[0])best=[z,k,g]}
  const e=Math.min(1,best[0]/t),taille=t*(1+2*MARGE),dpr=Math.min(devicePixelRatio||1,2.5),px=Math.min(t*dpr,1000/P.n);
  Object.assign(P,{x,y,t,e,taille});
  for(const o of P.pieces){
    if(o.px!==Math.round(px)){o.px=Math.round(px);o.el.replaceChildren(decouper(P.im,P.n,o.l,o.c,P.V,P.Hz,px))}
    o.el.style.width=o.el.style.height=taille+"px";
    const k=best[1],cw=(r.w-10)/k,ch=(r.h-10)/best[2];o.rx=r.x+5+cw*(o.place%k+.5);o.ry=r.y+5+ch*((o.place/k|0)+.5);
    o.cx=x+t*(o.c+.5);o.cy=y+t*(o.l+.5);if(o!==P.main)ranger(o)}
  if(P.choisie)viser(P.vise)}
addEventListener("resize",mesures);
function mettre(o,x,y,e){o.x=x;o.y=y;o.el.style.transform=`translate(${x-P.taille/2}px,${y-P.taille/2}px) scale(${e})`}
const ranger=o=>o.pose?mettre(o,o.cx,o.cy,1):mettre(o,o.rx,o.ry,P.e);
const caseSous=(x,y)=>{const c=Math.floor((x-P.x)/P.t),l=Math.floor((y-P.y)/P.t);return c>=0&&l>=0&&c<P.n&&l<P.n?l*P.n+c:-1};
function viser(i){P.vise=i;const v=$("viseur");v.hidden=false;Object.assign(v.style,{left:P.t*(i%P.n)+"px",top:P.t*(i/P.n|0)+"px",width:P.t+"px",height:P.t+"px"})}
const eteindre=()=>$("viseur").hidden=true;
function prendre(e,o){
  if(!P||P.main||o.pose)return;e.preventDefault();reveil();const q=P,x0=e.clientX,y0=e.clientY,deja=P.choisie===o,leve=e.pointerType==="mouse"?0:Math.min(44,P.t*.45);let bouge=false;
  lacher();P.main=o;SONS.prise();if(o.erreurs>1)viser(o.i);
  const suit=m=>{if(m.pointerId!==e.pointerId||P!==q)return;if(!bouge&&Math.hypot(m.clientX-x0,m.clientY-y0)<8)return;bouge=true;o.el.classList.add("main");mettre(o,m.clientX,m.clientY-leve,1.04)};
  const fini=m=>{if(m.pointerId!==e.pointerId)return;removeEventListener("pointermove",suit);removeEventListener("pointerup",fini);removeEventListener("pointercancel",fini);o.el.classList.remove("main");if(P!==q)return;P.main=null;eteindre();
    if(!bouge&&m.type==="pointerup"){ranger(o);if(!deja)choisir(o);return}
    if(m.type!=="pointerup"){ranger(o);return}
    // le centre de la pièce doit être assez près de sa case
    if(Math.hypot(o.x-o.cx,o.y-o.cy)<P.t*.48)poser(o);else rater(o,caseSous(o.x,o.y)>=0)};
  addEventListener("pointermove",suit);addEventListener("pointerup",fini);addEventListener("pointercancel",fini)}
function rater(o,surPlateau){ranger(o);if(surPlateau){o.erreurs++;SONS.retour();if(o.erreurs===2){bulle("La case jaune !")}else bulle("Essaie ailleurs !",1300)}}
/* Sans glisser : toucher la pièce, puis sa case. Au clavier : Entrée, flèches, Entrée. */
function choisir(o){lacher();P.choisie=o;o.el.classList.add("choisie");if(o.erreurs>1)viser(o.i);bulle("Touche sa place !",1800)}
function lacher(){if(P&&P.choisie){P.choisie.el.classList.remove("choisie");P.choisie=null;eteindre()}}
$("jeu").addEventListener("click",e=>{if(!P||!P.choisie||e.detail===0||e.target.closest("button"))return;const i=caseSous(e.clientX,e.clientY);if(i>=0)tenter(i)});
function tenter(i){const o=P.choisie;lacher();if(i===o.i)poser(o);else rater(o,true)}
addEventListener("keydown",e=>{if(!P||!P.choisie)return;const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-P.n,ArrowDown:P.n}[e.key];
  if(d){e.preventDefault();const libre=$("viseur").hidden,i=libre?0:P.vise+d;if(i>=0&&i<P.n*P.n&&!(Math.abs(d)===1&&!libre&&(i/P.n|0)!==(P.vise/P.n|0)))viser(i)}
  else if(e.key==="Enter"&&!$("viseur").hidden){e.preventDefault();tenter(P.vise)}else if(e.key==="Escape")lacher()});
let tFin=0;
function poser(o){
  const clavier=document.activeElement===o.el;o.pose=true;o.el.classList.add("pose");o.el.disabled=true;ranger(o);P.faits++;SONS.clic(P.faits/P.pieces.length);if(navigator.vibrate)navigator.vibrate(20);
  if(clavier)$("pieces").querySelector("button:not(:disabled)")?.focus();
  if(P.faits===P.pieces.length){clearTimeout(tFin);tFin=setTimeout(fin,650)}else if(P.faits===Math.ceil(P.pieces.length/2)&&P.n>2)bulle("Déjà la moitié !",1800)}
function fin(){
  const m=P.m,l=R.faits[m.id]=R.faits[m.id]||[];if(!l.includes(P.n))l.push(P.n);garder();
  $("plateau").classList.add("entier");$("pieces").replaceChildren();$("reserve").hidden=true;bulle("");
  $("fin-titre").textContent="Bravo\u00a0!";const plus=P.n<5;$("suite").textContent=plus?`Avec ${NIVEAUX[P.n+1]} pièces`:"Encore";$("suite").onclick=()=>{if(plus){R.cote=P.n+1;garder()}debut(m)};
  $("fin").hidden=false;SONS.fin();dire(`Bravo ! ${m.nom==="Ma photo"?"La photo est entière":m.nom+", c'est réussi"} !`);
  $("jeu").append(...Array.from({length:36},(_,i)=>{const c=document.createElement("i");c.className="confetti";c.style.cssText=`left:${Math.random()*100}%;top:0;background:${["#ffd23f","#ff6f59","#fff","#7be0c3","#b79cff"][i%5]};animation-delay:${Math.random()*.8}s`;c.onanimationend=()=>c.remove();return c}))}
document.addEventListener("visibilitychange",()=>{if(document.hidden)taire()});

/* ---------- Coin des parents ---------- */
$("ajouter").onclick=()=>$("fichier").click();
$("fichier").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const u=URL.createObjectURL(f);
  try{const c=await carre(u),b=await new Promise((ok,ko)=>c.toBlob(x=>x?ok(x):ko(),"image/jpeg",.88));
    try{await magasin("readwrite",s=>s.put({id:"p"+Date.now(),image:b}));navigator.storage?.persist?.().catch(()=>{});$("photo-aide").textContent="C'est prêt : la photo est en premier dans les puzzles."}
    catch{$("photo-aide").textContent="La photo n'a pas pu être gardée sur cet appareil. En navigation privée, ce n'est pas possible."}}
  catch{$("photo-aide").textContent="Cette image ne s'ouvre pas. Essayez-en une autre."}
  finally{URL.revokeObjectURL(u)}await charger();listePhotos()};
function listePhotos(){$("liste-photos").replaceChildren(...photos.map(p=>{const d=document.createElement("div"),i=new Image,b=document.createElement("button");i.src=p.src;i.alt="";b.className="lien";b.textContent="Supprimer";let sur=false;b.onclick=async()=>{if(!sur){sur=true;b.textContent="Toucher encore pour supprimer";return}try{await magasin("readwrite",s=>s.delete(p.id))}catch{}delete R.faits[p.id];garder();await charger();listePhotos()};d.append(i,b);return d}))}
function parents(){$("photo-aide").textContent="";listePhotos();installation()}
let invite=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;if(ecran==="parents")installation()});
addEventListener("appinstalled",()=>{invite=null;$("accueil-installer").hidden=true;if(ecran==="parents")installation()});
const dedans=()=>matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
function installation(){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  $("partager").textContent="Envoyer le lien du jeu";$("installer").hidden=!invite&&!window.navigateurIntegre;
  $("installer-aide").textContent=dedans()?"Le jeu est installé. Il marche aussi sans internet.":window.navigateurIntegre?window.navigateurIntegre.texte:invite?"Le jeu aura son icône et marchera sans internet.":ios?"Sur iPhone et iPad, dans Safari : touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ».":"Dans le menu du navigateur (les trois points), touchez « Installer l'application » ou « Ajouter à l'écran d'accueil »."}
$("installer").onclick=async()=>{if(window.navigateurIntegre)return window.navigateurIntegre.proposer();if(!invite)return;invite.prompt();await invite.userChoice;invite=null;installation()};
$("accueil-installer").hidden=dedans();
$("accueil-installer").onclick=()=>{if(invite||window.navigateurIntegre)return $("installer").onclick();montrer("parents");$("installer-aide").parentElement.scrollIntoView({block:"center"})};
$("partager").onclick=async()=>{const url=new URL("./",location.href).href;try{if(navigator.share)await navigator.share({title:"Puzzles",url});else{await navigator.clipboard.writeText(url);$("partager").textContent="Lien copié"}}catch(e){if(e.name!=="AbortError")$("partager").textContent=url}};

/* Dans l'application commune (dossier jeux/), le jeu s'affiche dans un cadre : « Autres jeux » y revient sans recharger, et on installe l'application entière. */
if(window.parent!==window){
  document.querySelector(".autres").onclick=e=>{e.preventDefault();taire();window.parent.postMessage("jeux:accueil",location.origin)};
  $("accueil-installer").hidden=true;$("installer").closest("section").classList.add("integre")}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
accueil();charger().then(()=>{if(ecran==="accueil")accueil()});
