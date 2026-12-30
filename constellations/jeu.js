import CIELS from "./donnees.js";
const $=s=>document.getElementById(s);
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- Réglages, son et voix ---------- */
const CLE="constellations-reglages";
let R={son:true,aide:true,trouvees:[]};try{R={...R,...JSON.parse(localStorage.getItem(CLE)||"{}")}}catch{}
if(!Array.isArray(R.trouvees))R.trouvees=[];
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(R))}catch{}};
let ctx;
function reveil(){if(!R.son)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}}
function note(f1,f2,d,type="sine",vol=.16,quand=0){if(!R.son||!ctx)return;const t=ctx.currentTime+quand,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
const GAMME=[262,294,330,392,440,523,587,659,784,880,1047,1175,1319]; // pentatonique : toujours joli
const SONS={prise:()=>note(420,620,.09),trait:i=>{const f=GAMME[Math.min(i,12)];note(f,f,.5,"triangle",.2);note(f*2,f*2,.8,"sine",.07,.05)},oups:()=>note(300,220,.2,"triangle"),fin:()=>[523,659,784,1047,1319].forEach((f,i)=>note(f,f,.6,"triangle",.16,.25+i*.13))};
const VOIX="speechSynthesis" in window;
const taire=()=>{if(VOIX)speechSynthesis.cancel()};
function dire(t){if(!R.son||!VOIX)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="fr-FR";u.rate=.95;u.pitch=1.1;const l=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)),x=l.find(v=>v.localService)||l[0];if(x)u.voice=x;speechSynthesis.speak(u)}catch{}}
const fine=t=>t.replace(/ ([!?:])/g,"\u00a0$1");
let tBulle=0;
function bulle(t,ms=3600){clearTimeout(tBulle);$("bulle").textContent=fine(t);if(t)tBulle=setTimeout(()=>$("bulle").textContent="",ms)}
function sonBoutons(){document.querySelectorAll(".son").forEach(b=>{b.classList.toggle("coupe",!R.son);b.setAttribute("aria-pressed",R.son)})}
document.querySelectorAll(".son").forEach(b=>b.onclick=()=>{R.son=!R.son;garder();sonBoutons();if(R.son)reveil();else taire()});
sonBoutons();

/* ---------- Dessiner (dans le repère des étoiles) ---------- */
const TEINTES={noir:"#1b1140",blanc:"#fff",d:"#1b1140",joue:"#ff7d8f",peau:"#f6bd92",peauOmbre:"#d98f66",cheveux:"#5a2f1e",robe:"#7c5cff",rouge:"#e2445c",orange:"#ff8a2a",bois:"#8a5230",violet:"#b8a4ff",eau:"#a8ecff",roux:"#c4571c",rose:"#ffb3bd",corne:"#ffe9b8"};
let compteur=0;
const rond='stroke-linecap="round" stroke-linejoin="round"';
/* D'abord toutes les formes un peu plus grandes et claires : cela fait un seul contour lumineux autour du personnage. */
function dessin(c){const id="g"+ ++compteur;let bord="",plein="";
  for(const[k,d,w]of c.d){const t=k==="a"?`url(#${id})`:k==="b"?c.couleur[1]:k==="c"?c.couleur[0]:TEINTES[k],o=k==="d"||k==="joue"?' opacity=".6"':"";
    if(w){if(k!=="d"&&k!=="noir")bord+=`<path d="${d}" fill="none" stroke-width="${w+16}"/>`;plein+=`<path d="${d}" fill="none" stroke="${t}" stroke-width="${w}"${o}/>`}
    else{bord+=`<path d="${d}" stroke-width="16"/>`;plein+=`<path d="${d}" fill="${t}"${o}/>`}}
  return`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c.haut[0]}" y2="${c.haut[1]}"><stop stop-color="${c.couleur[0]}"/><stop offset="1" stop-color="${c.couleur[1]}"/></linearGradient><g ${rond}><g fill="#fff6dc" stroke="#fff6dc">${bord}</g>${plein}</g>`}
const ombre=c=>`<g fill="#6a51c9" stroke="#6a51c9" ${rond} opacity=".55">${c.d.map(([k,d,w])=>w?`<path d="${d}" fill="none" stroke-width="${w}"/>`:`<path d="${d}" stroke="none"/>`).join("")}</g>`;
const segments=c=>c.t.flatMap(t=>t.slice(1).map((b,i)=>[t[i],b]));
const lignes=c=>c.t.map(t=>"M"+t.map(i=>c.e[i].slice(0,2).join(" ")).join("L")).join("");
/* Couleur d'une étoile selon son indice B-V : bleue, blanche, jaune, orange */
const teinte=v=>v<-.05?"#b9d0ff":v<.25?"#eef2ff":v<.75?"#fff6d6":v<1.2?"#ffdf9e":"#ffb27a";
const cadre=(b,m)=>[b[0]-m,b[1]-m,b[2]+2*m,b[3]+2*m];
const boiteEtoiles=c=>{const x=c.e.map(e=>e[0]),y=c.e.map(e=>e[1]),a=Math.min(...x),b=Math.min(...y);return[a,b,Math.max(...x)-a,Math.max(...y)-b]};
function union(a,b){const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return[x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y]}
function mini(c,vu){const p=c.e.map(e=>`<circle cx="${e[0]}" cy="${e[1]}" r="${vu?15:24}" fill="${vu?"#fff":teinte(e[3])}"/>`).join("");
  return`<svg class="mini" viewBox="${cadre(union(c.boite,boiteEtoiles(c)),30).join(" ")}" aria-hidden="true">${vu?dessin(c)+`<path d="${lignes(c)}" fill="none" stroke="#fff" stroke-width="7" opacity=".75"/>`:ombre(c)}${p}</svg>`}

/* ---------- La constellation du jour ---------- */
const trouvee=c=>R.trouvees.includes(c.id);
const duJour=()=>{const d=new Date;return CIELS[Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%CIELS.length]};
/* Celle du jour d'abord, puis celles qui restent à trouver, puis au hasard */
function prochaine(sauf){const j=duJour();if(j!==sauf&&!trouvee(j))return j;
  const n=CIELS.indexOf(j),suite=CIELS.map((_,i)=>CIELS[(n+i)%CIELS.length]).filter(c=>c!==sauf);
  return suite.find(c=>!trouvee(c))||(sauf?suite[Math.random()*suite.length|0]:j)}
function accueil(){const c=prochaine(),vu=trouvee(c);
  $("annonce").textContent=fine(vu?`Aujourd'hui : ${c.nom}`:c===duJour()?"Aujourd'hui, qui se cache ici ?":"Et ici, qui se cache ?");
  $("mystere").innerHTML=mini(c,vu)}

/* ---------- Écrans ---------- */
let ecran="accueil";
function montrer(id){ecran=id;document.querySelectorAll(".ecran").forEach(e=>e.hidden=e.id!==id);scrollTo(0,0);bulle("");
  clearTimeout(tFin);taire();
  if(id==="accueil")accueil();if(id==="album")album();if(id==="parents")installation()}
document.querySelectorAll("[data-aide]").forEach(b=>b.onclick=()=>{R.aide=b.dataset.aide==="1";garder();jouer(prochaine())});
$("vers-parents").onclick=()=>montrer("parents");
$("vers-album").onclick=$("fin-album").onclick=()=>montrer("album");
["quitter","album-retour","parents-retour"].forEach(i=>$(i).onclick=()=>montrer("accueil"));
function album(){const n=CIELS.filter(trouvee).length;
  $("compte").textContent=fine(n===CIELS.length?`Bravo ! Tu as trouvé les ${n} constellations.`:n?`${n} sur ${CIELS.length} trouvée${n>1?"s":""}. Touche une ombre pour la chercher.`:"Touche une ombre pour chercher qui s'y cache.");
  $("grille").replaceChildren(...CIELS.map((c,i)=>{const b=document.createElement("button"),vu=trouvee(c);b.innerHTML=mini(c,vu);const s=document.createElement("span");s.textContent=vu?c.nom:"À trouver";b.append(s);if(!vu)b.setAttribute("aria-label",`Constellation ${i+1}, à trouver`);b.onclick=()=>{jouer(c);if(vu)finir(true)};return b}))}

/* ---------- Le jeu ---------- */
let C=null,faits,ici,erreurs,fini=true,tFin=0,k=1,ox=0,oy=0,doigt=null;
const NS="http://www.w3.org/2000/svg";
const cree=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const i in a)e.setAttribute(i,a[i]);p?.append(e);return e};
let monde,gLignes,gAide,gEtoiles,elastique;
const reste=()=>segments(C).filter((_,i)=>!faits.has(i));
const numero=(a,b)=>segments(C).findIndex(([p,q])=>p===a&&q===b||p===b&&q===a);
function jouer(c){
  C=c;faits=new Set;ici=null;erreurs=0;fini=false;doigt=null;clearTimeout(tFin);reveil();montrer("jeu");
  const s=$("ciel");s.classList.remove("trouve");s.classList.add("fige");$("carte").hidden=true;
  $("modele").hidden=R.aide;
  if(!R.aide)$("modele").innerHTML=`<svg class="mini" viewBox="${cadre(boiteEtoiles(c),20).join(" ")}" aria-hidden="true"><path d="${lignes(c)}" fill="none" stroke="#cfc4ff" stroke-width="5" vector-effect="non-scaling-stroke" ${rond}/>${c.e.map(e=>`<circle cx="${e[0]}" cy="${e[1]}" r="32" fill="#fff"/>`).join("")}</svg>`;
  s.innerHTML='<radialGradient id="lueur"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b0" stop-opacity=".45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>';
  monde=cree("g",{id:"monde"},s);cadrer();
  const u=1/k; // un pixel, dans le repère des étoiles
  const fond=cree("g",{},monde);
  c.f.forEach((f,i)=>{const e=cree("circle",{cx:f[0],cy:f[1],r:(borne(3.4-f[2]*.45,.8,2.6)*u).toFixed(1),fill:"#dcd6ff"},fond);if(i%5===0){e.classList.add("scint");e.style.animationDelay=-(i*.37%3.4)+"s"}});
  cree("g",{class:"dessin"},monde).innerHTML=dessin(c);
  gLignes=cree("g",{},monde);gAide=cree("g",{},monde);
  elastique=cree("line",{class:"trait"},monde);elastique.style.display="none";
  gEtoiles=cree("g",{},monde);
  c.e.forEach(e=>{const r=borne(8.6-e[2]*1.25,3.6,8)*u;const g=cree("g",{transform:`translate(${e[0]} ${e[1]})`},gEtoiles);
    cree("circle",{r:(r*3.6).toFixed(1),fill:"url(#lueur)"},g);
    const l=(r*2.5).toFixed(1),m=(r*.32).toFixed(1);cree("path",{d:`M0 -${l}Q${m} -${m} ${l} 0Q${m} ${m} 0 ${l}Q-${m} ${m} -${l} 0Q-${m} -${m} 0 -${l}Z`,fill:teinte(e[3])},g);
    cree("circle",{r:r.toFixed(1),fill:teinte(e[3])},g)});
  aider();
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove("fige")));
  const t=R.aide?"Relie les étoiles avec ton doigt !":"Retrouve le modèle dans les étoiles !";bulle(t,4500);dire(t)}

/* Place la constellation dans la partie libre de l'écran */
function cadrer(){
  const L=innerWidth,H=innerHeight,couche=L>H;let x=0,y=70,w=L,h=H-70,b=boiteEtoiles(C),marge=fini?14:44;
  if(fini){b=cadre(union(b,C.boite),12);const q=$("carte");if(couche){w=q.offsetLeft}else h=q.offsetTop-y}
  else if(!R.aide){const q=$("modele");if(couche)w=q.offsetLeft;else h=q.offsetTop-y}
  if(couche){x=fini?0:70;w-=x+(fini||!R.aide?0:70);y=fini?12:56;h=H-y-(fini?12:20)}
  k=Math.min((w-2*marge)/b[2],(h-2*marge)/b[3]);ox=x+w/2-k*(b[0]+b[2]/2);oy=y+h/2-k*(b[1]+b[3]/2);
  monde.style.transform=`translate(${ox}px,${oy}px) scale(${k})`}
addEventListener("resize",()=>{if(ecran==="jeu")cadrer()});

/* L'étoile à rejoindre : la suite du trait en cours, sinon le début du trait suivant */
function suite(){const r=reste();if(!r.length)return null;const s=r.find(p=>ici!==null&&p.includes(ici));return s?[ici,s[0]===ici?s[1]:s[0]]:[null,r[0][0],r[0][1]]}
function anneau(i){const e=C.e[i];cree("circle",{cx:e[0],cy:e[1],r:(21/k).toFixed(1),class:"appel"},gAide)}
function aider(){gAide.replaceChildren();if(fini)return;
  if(ici!==null){const e=C.e[ici];cree("circle",{cx:e[0],cy:e[1],r:(15/k).toFixed(1),fill:"#ffc53d",opacity:.35},gAide)}
  if(!R.aide&&erreurs<2)return;
  const s=suite();if(!s)return;
  if(s[0]!==null||s.length>2){const a=C.e[s[0]??s[1]],b=C.e[s[0]===null?s[2]:s[1]];cree("path",{d:`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,class:"guide"},gAide)}
  anneau(s[1])}
function tracer(a,b){const n=numero(a,b);if(n<0||faits.has(n))return;faits.add(n);
  const p=C.e[a],q=C.e[b],d=`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;gLignes.prepend(cree("path",{d,class:"halo"}));cree("path",{d,class:"trait"},gLignes);
  ici=b;erreurs=0;SONS.trait(faits.size-1);if(navigator.vibrate)navigator.vibrate(15);bulle("");aider();
  if(!reste().length)finir()}
function finir(relire){
  fini=true;doigt=null;elastique.style.display="none";gAide.replaceChildren();
  if(relire){segments(C).forEach(([a,b])=>{const p=C.e[a],q=C.e[b];cree("path",{d:`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`,class:"trait"},gLignes)})}
  else{SONS.fin();if(!trouvee(C)){R.trouvees.push(C.id);garder()}}
  bulle("");$("modele").hidden=true;$("fin-titre").textContent=C.nom;$("fin-texte").textContent=fine(C.histoire);$("fin-voir").textContent=fine("Où la voir : "+C.voir[0].toLowerCase()+C.voir.slice(1));
  $("carte").hidden=false;$("ciel").classList.add("trouve");cadrer();
  tFin=setTimeout(raconter,relire?300:1500)}
const raconter=()=>dire(`${C.nom}. ${C.histoire}`);
$("reecouter").onclick=()=>{clearTimeout(tFin);reveil();raconter()};
$("rejouer").onclick=()=>jouer(C);
$("suivante").onclick=()=>jouer(prochaine(C));

/* ---------- Le doigt : glisser d'étoile en étoile, ou les toucher une par une ---------- */
const PRISE=34;
function etoileA(x,y){let m=null,d=PRISE;C.e.forEach((e,i)=>{const q=Math.hypot(ox+k*e[0]-x,oy+k*e[1]-y);if(q<d){d=q;m=i}});return m}
function passer(x,y){const i=etoileA(x,y);if(i===null||i===ici)return i;
  const n=ici===null?-1:numero(ici,i);if(n<0)return i;
  if(faits.has(n)){if(reste().some(p=>p.includes(i))){ici=i;aider()}}else tracer(ici,i);return i}
const ciel=$("ciel");
ciel.addEventListener("pointerdown",e=>{if(fini||doigt!==null)return;e.preventDefault();reveil();
  const i=etoileA(e.clientX,e.clientY);if(i===null)return;
  doigt={id:e.pointerId,x:e.clientX,y:e.clientY,bouge:0};try{ciel.setPointerCapture(e.pointerId)}catch{}
  if(i===ici)return;
  if(ici!==null&&numero(ici,i)>=0&&!faits.has(numero(ici,i)))return tracer(ici,i);
  ici=i;SONS.prise();aider()});
ciel.addEventListener("pointermove",e=>{if(!doigt||doigt.id!==e.pointerId||fini)return;
  // un doigt rapide saute des points : on vérifie aussi entre les deux
  const dx=e.clientX-doigt.x,dy=e.clientY-doigt.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8));doigt.bouge+=Math.hypot(dx,dy);
  for(let j=1;j<=n&&!fini;j++)passer(doigt.x+dx*j/n,doigt.y+dy*j/n);
  if(fini||!doigt)return;doigt.x=e.clientX;doigt.y=e.clientY;
  if(ici!==null){const s=C.e[ici];for(const[a,v]of[["x1",s[0]],["y1",s[1]],["x2",(e.clientX-ox)/k],["y2",(e.clientY-oy)/k]])elastique.setAttribute(a,v);elastique.style.display=""}});
const lever=e=>{if(!doigt||doigt.id!==e.pointerId)return;const b=doigt.bouge;doigt=null;elastique.style.display="none";
  if(fini||e.type!=="pointerup"||b<20)return;const i=etoileA(e.clientX,e.clientY);
  if(i!==null&&i!==ici){erreurs++;SONS.oups();const t=R.aide?"Va vers l'étoile qui brille !":erreurs>1?"Suis l'étoile qui brille !":"Regarde bien le modèle !";bulle(t);dire(t);aider()}};
ciel.addEventListener("pointerup",lever);ciel.addEventListener("pointercancel",lever);
ciel.addEventListener("keydown",e=>{if(fini||e.key!=="Enter"&&e.key!==" ")return;e.preventDefault();reveil();const s=suite();if(!s)return;if(s[0]===null){ici=s[1];tracer(s[1],s[2])}else tracer(s[0],s[1])});

/* ---------- Coin des parents ---------- */
let invite=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;if(ecran==="parents")installation()});
addEventListener("appinstalled",()=>{invite=null;$("accueil-installer").hidden=true;if(ecran==="parents")installation()});
function installation(){const dedans=matchMedia("(display-mode:standalone)").matches||navigator.standalone,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  $("effacer").textContent="Vider « Mon ciel »";sur=false;
  $("partager").textContent="Envoyer le lien du jeu";$("installer").hidden=!invite&&!window.navigateurIntegre;$("installer-aide").textContent=dedans?"Le jeu est installé. Il marche aussi sans internet.":window.navigateurIntegre?window.navigateurIntegre.texte:invite?"Le jeu aura son icône et marchera sans internet.":ios?"Sur iPhone et iPad, dans Safari : touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ».":"Dans le menu du navigateur (les trois points), touchez « Installer l'application » ou « Ajouter à l'écran d'accueil »."}
$("installer").onclick=async()=>{if(window.navigateurIntegre)return window.navigateurIntegre.proposer();if(!invite)return;invite.prompt();await invite.userChoice;invite=null;installation()};
$("partager").onclick=async()=>{const url=new URL("./",location.href).href;try{if(navigator.share)await navigator.share({title:"Relie les étoiles, le jeu des constellations",url});else{await navigator.clipboard.writeText(url);$("partager").textContent="Lien copié"}}catch(e){if(e.name!=="AbortError")$("partager").textContent=url}};
let sur=false;
$("effacer").onclick=()=>{if(!sur){sur=true;$("effacer").textContent="Toucher encore pour confirmer";return}R.trouvees=[];garder();sur=false;$("effacer").textContent="« Mon ciel » est vide"};
$("accueil-installer").hidden=matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
$("accueil-installer").onclick=()=>{if(invite||window.navigateurIntegre)return $("installer").onclick();montrer("parents");$("installer-aide").parentElement.scrollIntoView({block:"center"})};
document.addEventListener("visibilitychange",()=>{if(document.hidden)taire();else if(ecran==="accueil")accueil()});

/* Dans l'application commune (dossier jeux/), le jeu s'affiche dans un cadre : « Autres jeux » y revient sans recharger, et on installe l'application entière. */
if(window.parent!==window){
  document.querySelector(".autres").onclick=e=>{e.preventDefault();if(VOIX)speechSynthesis.cancel();window.parent.postMessage("jeux:accueil",location.origin)};
  $("accueil-installer").hidden=true;$("installer").closest("section").classList.add("integre")}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
accueil();
