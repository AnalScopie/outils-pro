import*as THREE from "./three.module.min.js";
const $=s=>document.getElementById(s);
const lerp=(a,b,t)=>a+(b-a)*t,borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const calme=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Les planètes, de la plus proche à la plus lointaine ----------
   taille : rayon à l'écran, en part de l'écart entre deux chemins (tassé, pas à l'échelle)
   axe : inclinaison réelle en degrés */
const PLANETES=[
{id:"mercure",nom:"Mercure",voix:"Mercure",taille:.2,axe:0,couleur:"#b9b0a4",fait:"Mercure est la plus proche du Soleil, et la plus petite."},
{id:"venus",nom:"Vénus",voix:"Vénus",taille:.28,axe:3,couleur:"#efc67c",fait:"Vénus est la planète la plus chaude de toutes."},
{id:"terre",nom:"Terre",voix:"La Terre",taille:.29,axe:23,couleur:"#5aa9ff",fait:"La Terre, c'est notre maison !"},
{id:"mars",nom:"Mars",voix:"Mars",taille:.23,axe:25,couleur:"#e5703a",fait:"Mars est la planète rouge : son sol est plein de rouille."},
{id:"jupiter",nom:"Jupiter",voix:"Jupiter",taille:.46,axe:3,couleur:"#e9cba0",fait:"Jupiter est la plus grosse planète. Sa tache rouge est une tempête géante."},
{id:"saturne",nom:"Saturne",voix:"Saturne",taille:.36,axe:27,couleur:"#f0dcaa",fait:"Saturne a de grands anneaux, faits de glace et de cailloux."},
{id:"uranus",nom:"Uranus",voix:"Uranus",taille:.33,axe:98,couleur:"#a9e2e5",fait:"Uranus tourne couchée sur le côté !"},
{id:"neptune",nom:"Neptune",voix:"Neptune",taille:.32,axe:28,couleur:"#5f93ff",fait:"Neptune est la plus loin du Soleil. Il y fait très, très froid."}];
const CHEMIN=i=>1.7+i,BOUT=9.2; // rayon du chemin n° i et place totale, en nombre d'écarts

/* ---------- Réglages, son et voix ---------- */
const CLE="solaris-reglages";
let R={son:true};try{R={...R,...JSON.parse(localStorage.getItem(CLE)||"{}")}}catch{}
let ctx;
function reveil(){if(!R.son)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}}
function note(f1,f2,d,type="sine",vol=.16,quand=0){if(!R.son||!ctx)return;const t=ctx.currentTime+quand,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
const GAMME=[262,294,330,349,392,440,494,523];
const SONS={prise:()=>note(420,620,.09),pose:i=>{note(GAMME[i],GAMME[i],.5,"triangle",.2);note(GAMME[i]*2,GAMME[i]*2,.7,"sine",.08,.06)},oups:()=>note(300,220,.2,"triangle"),fin:()=>[523,659,784,1047].forEach((f,i)=>note(f,f,.35,"triangle",.18,i*.15))};
const VOIX="speechSynthesis" in window;
function dire(t){if(!R.son||!VOIX)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="fr-FR";u.rate=.95;u.pitch=1.1;const l=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang)),x=l.find(v=>v.localService)||l[0];if(x)u.voice=x;speechSynthesis.speak(u)}catch{}}
const fine=t=>t.replace(/ ([!?:])/g,"\u00a0$1");
let tBulle=0;
function bulle(t,ms=3200){clearTimeout(tBulle);$("bulle").textContent=fine(t);if(t)tBulle=setTimeout(()=>$("bulle").textContent="",ms)}
function sonBoutons(){document.querySelectorAll(".son").forEach(b=>{b.classList.toggle("coupe",!R.son);b.setAttribute("aria-pressed",R.son)})}
document.querySelectorAll(".son").forEach(b=>b.onclick=()=>{R.son=!R.son;try{localStorage.setItem(CLE,JSON.stringify(R))}catch{}sonBoutons();if(R.son)reveil();else if(VOIX)speechSynthesis.cancel()});
sonBoutons();

/* ---------- La scène : 1 unité = 1 pixel, l'axe y monte ---------- */
let rendu;
try{rendu=new THREE.WebGLRenderer({canvas:$("ciel"),alpha:true,antialias:true})}
catch{document.body.innerHTML='<p id="panne">Ce jeu a besoin de la 3D, et cet appareil ne la propose pas. Essayez avec un autre navigateur.</p>';throw new Error("WebGL absent")}
rendu.localClippingEnabled=true;
const scene=new THREE.Scene,cam=new THREE.OrthographicCamera(0,1,0,-1,1,8000);cam.position.z=4000;
const lampe=new THREE.PointLight(0xfff1d8,3.1,0,0);scene.add(lampe,new THREE.AmbientLight(0xb9b4ff,.75));
const bord=new THREE.Plane(new THREE.Vector3(0,1,0),0); // cache ce qui passerait sous les planètes à placer
const boule=new THREE.SphereGeometry(1,56,40),images=new THREE.TextureLoader;
const image=n=>{const t=images.load(`images/${n}`);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const soleil=new THREE.Mesh(boule,new THREE.MeshBasicMaterial({map:image("soleil.webp"),clippingPlanes:[bord]}));
const lueur=(()=>{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d"),d=g.createRadialGradient(128,128,40,128,128,128);d.addColorStop(0,"rgba(255,190,70,.95)");d.addColorStop(.35,"rgba(255,130,30,.38)");d.addColorStop(1,"rgba(255,90,20,0)");g.fillStyle=d;g.fillRect(0,0,256,256);
  return new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,clippingPlanes:[bord]}))})();
scene.add(lueur,soleil);
const astres=PLANETES.map((p,i)=>{
  const g=new THREE.Group,axe=new THREE.Group,m=new THREE.Mesh(boule,new THREE.MeshStandardMaterial({map:image(p.id+".webp"),roughness:.9}));
  axe.rotation.set(.32,0,-p.axe*Math.PI/180);axe.add(m);g.add(axe);
  if(p.id==="saturne"){const geo=new THREE.RingGeometry(1.25,2.15,96,1),q=geo.attributes.position,uv=geo.attributes.uv;
    for(let k=0;k<q.count;k++)uv.setXY(k,(Math.hypot(q.getX(k),q.getY(k))-1.25)/.9,.5);
    const a=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:image("anneaux.png"),transparent:true,side:THREE.DoubleSide,depthWrite:false}));a.rotation.x=-Math.PI/2;axe.add(a);axe.rotation.x=.42}
  const ch=new THREE.Mesh(new THREE.BufferGeometry,new THREE.MeshBasicMaterial({color:0xbfc8ff,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,clippingPlanes:[bord]}));
  scene.add(g,ch);
  return{p,i,g,m,ch,x:0,y:0,r:0,a:i*2.4+.6,place:true,erreurs:0,bouton:null}});

/* ---------- Mesures ---------- */
let L=1,H=1,D={},V={},v=1,sens=0,ecran="accueil",aide=true,main=null,choisi=null,vise=-1,regard=null,pince=1,tour=0,pente=0,trait="";
const jeu=()=>ecran==="jeu";
function mesures(){
  L=innerWidth;H=innerHeight;rendu.setPixelRatio(Math.min(devicePixelRatio||1,2));rendu.setSize(L,H,false);
  cam.right=L;cam.bottom=-H;cam.updateProjectionMatrix();
  if(jeu()){const q=$("plateau").getBoundingClientRect(),couche=L>H;
    D=couche?{couche,x:0,y:H/2,s:q.left/BOUT,limite:q.left}:{couche,x:L/2,y:q.top,s:(q.top-66)/BOUT,limite:q.top};
    for(const o of astres){const b=o.bouton.getBoundingClientRect(),h=b.height-20;o.bx=b.left+b.width/2;o.by=b.top+h/2;o.br=Math.min(b.width/(o.p.id==="saturne"?4.6:2.2),h/2.15)*(.5+o.p.taille*1.08)}}
  else{const z=document.querySelector(`#${ecran} .vue`);if(z){const q=z.getBoundingClientRect(),t=q.height>q.width?.6:1.12;
    V={x:q.left+q.width/2,y:q.top+q.height/2,t,s:Math.min((q.width-10)/2,(q.height-8)/2/Math.cos(t))/BOUT}}}
  trait=""}
addEventListener("resize",mesures);
/* Le chemin est en arc : l'angle est limité pour que la planète reste entière à l'écran */
function ancre(o,a){const R=CHEMIN(o.i)*D.s,r=o.p.taille*D.s*(o.p.id==="saturne"?2.1:1),m=Math.asin(borne(((D.couche?H/2-20:L/2)-r-6)/R,0,.97)),b=borne(a,-m,m);
  return{a:b,x:D.x+R*(D.couche?Math.cos(b):Math.sin(b)),y:D.y-R*(D.couche?Math.sin(b):Math.cos(b))}}
const proche=(x,y)=>{const n=Math.round(Math.hypot(x-D.x,y-D.y)/D.s-1.7);return borne(n,0,7)};

/* ---------- Boucle ---------- */
let avant=performance.now();
function image1(t){
  requestAnimationFrame(image1);if(ecran==="parents"||document.hidden)return;
  const dt=Math.min(.05,(t-avant)/1000);avant=t;
  const but=jeu()?0:1;v=calme?but:but>v?Math.min(1,v+dt/1.9):Math.max(0,v-dt/.9);
  const e=v<.5?4*v**3:1-(2-2*v)**3/2;
  const A=D.s?D:{x:V.x,y:V.y,s:V.s},B=V.s?V:{x:A.x,y:A.y,s:A.s,t:0};
  const zoom=ecran==="fin"?pince:1,cx=lerp(A.x,B.x,e),cy=lerp(A.y,B.y,e),s=lerp(A.s,B.s*zoom,e),inc=borne(B.t+pente,.1,1.4)*e,ci=Math.cos(inc),si=Math.sin(inc);
  if(D.couche){bord.normal.set(-1,0,0);bord.constant=lerp(D.limite,L*3,e)}else{bord.normal.set(0,1,0);bord.constant=lerp(D.limite||H,H*3,e)}
  soleil.position.set(cx,-cy,0);soleil.scale.setScalar(s*lerp(1,1.05,e));soleil.rotation.y+=dt*.08;soleil.rotation.x=.3;
  lueur.position.set(cx,-cy,-s*1.5);lueur.scale.setScalar(s*4.6);
  lampe.position.set(cx,-cy,lerp(Math.max(s*6,800),s*2.6,e));
  // les chemins gardent un trait lisible à toute taille
  const cle=(v<.5?"j":"f")+Math.round((v<.5?A.s:B.s)*10);if(cle!==trait){trait=cle;const u=(v<.5?1.6:1.2)/(v<.5?A.s:B.s);astres.forEach(o=>{o.ch.geometry.dispose();const r=CHEMIN(o.i);o.ch.geometry=new THREE.RingGeometry(r-u/2,r+u/2,200)})}
  const actif=main||choisi,lit=actif&&(aide||actif.erreurs>1)?actif.i:-1;
  for(const o of astres){
    const c=o.ch,mt=c.material,bon=o.i===lit,sur=jeu()&&actif&&o.i===vise;
    c.position.set(cx,-cy,-s*.9);c.rotation.x=-inc;c.scale.setScalar(s);
    if(bon||sur){const l=bon?9:5;c.material=o.gros||(o.gros=mt.clone());c.material.color.set(bon?"#ffc53d":"#ffffff");c.material.opacity=bon?.62+.3*Math.sin(t/190):.8;
      if(o.large!==l||o.ls!==A.s){o.large=l;o.ls=A.s;const u=l/A.s,r=CHEMIN(o.i);o.epais&&o.epais.dispose();o.epais=new THREE.RingGeometry(r-u/2,r+u/2,200)}
      o.fin||(o.fin=c.geometry);if(c.geometry!==o.epais){o.fin=c.geometry;c.geometry=o.epais}}
    else{if(c.geometry===o.epais&&o.fin)c.geometry=o.fin;if(o.normal)c.material=o.normal;else o.normal=mt;
      const reg=regard===o&&ecran==="fin";c.material.color.set(jeu()&&!o.place?"#bfc8ff":o.p.couleur);c.material.opacity=reg?1:jeu()&&!o.place?.5:.62}
    let x,y,r,z=0;
    if(o.place){
      if(!jeu())o.a+=dt*.95/Math.pow(o.i+1,1.15)*(calme?.25:1)*e;
      const R=CHEMIN(o.i)*s,a=o.a+tour*e; // a : sens inverse des aiguilles d'une montre, vu du nord
      x=cx+R*Math.cos(a);const h=R*Math.sin(a);y=cy-h*ci;z=-h*si;r=o.p.taille*s*lerp(1,V.s<32?1.35:1.12,e)*(regard===o&&ecran==="fin"?1.8:1);
      if(jeu()){o.x=x;o.y=y}}
    else if(o===main){x=o.cx;y=o.cy;z=300;r=Math.max(o.p.taille*A.s,o.br)*1.1}
    else{x=o.bx;y=o.by;r=o.br;z=200}
    const k=o.place&&!o.vole?1:o===main?1-Math.exp(-dt*30):1-Math.exp(-dt*11);
    if(k===1){o.x=x;o.y=y}else{o.x=lerp(o.x,x,k);o.y=lerp(o.y,y,k);if(o.vole&&(o.vole-=dt)<=0)o.vole=0}
    o.r=lerp(o.r,r,1-Math.exp(-dt*12));
    o.g.position.set(o.x,-o.y,z);o.g.scale.setScalar(Math.max(.001,o.r));o.m.rotation.y+=dt*.45}
  rendu.render(scene,cam)}

/* ---------- Écrans ---------- */
function montrer(id){
  if(jeu()&&id!=="jeu"){bulle("");main=choisi=null;vise=-1}
  if(id!=="fin")clearTimeout(tFin);
  ecran=id;document.querySelectorAll(".ecran").forEach(e=>e.hidden=e.id!==id);$("socle").hidden=id!=="jeu";$("ciel").hidden=id==="parents";$("fond").hidden=id==="parents";scrollTo(0,0);
  if(id==="accueil"){astres.forEach(o=>{if(!o.place){o.place=true;o.a=o.i*2.4+.6}});if(VOIX)speechSynthesis.cancel()}
  if(id==="parents")installation();
  regard=null;pince=1;tour=pente=0;mesures()}
const melange=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let tFin=0;
function debut(){
  reveil();
  let ordre;do ordre=melange(astres.slice());while(ordre.every((o,i)=>o.i===i));
  $("plateau").replaceChildren(...ordre.map(o=>{const b=document.createElement("button");b.textContent=o.p.nom;b.setAttribute("aria-pressed","false");b.onpointerdown=e=>prendre(e,o);b.onclick=e=>{if(e.detail===0)choisir(o)};o.bouton=b;o.place=false;o.erreurs=0;o.vole=0;return b}));
  montrer("jeu");const t="Glisse chaque planète sur son chemin !";bulle(t,4200);dire(t)}
document.querySelectorAll("[data-aide]").forEach(b=>b.onclick=()=>{aide=b.dataset.aide==="1";debut()});
$("rejouer").onclick=debut;
$("vers-parents").onclick=()=>montrer("parents");
["quitter","fin-accueil","parents-retour"].forEach(i=>$(i).onclick=()=>montrer("accueil"));

/* ---------- Prendre et poser ---------- */
function prendre(e,o){
  if(!jeu()||main||o.place)return;e.preventDefault();reveil();
  const x0=e.clientX,y0=e.clientY,deja=choisi===o,leve=e.pointerType==="mouse"?0:Math.min(46,D.s*.9);let bouge=false;
  lacher();main=o;o.cx=o.bx;o.cy=o.by;SONS.prise();dire(o.p.voix);
  const suit=m=>{if(m.pointerId!==e.pointerId||main!==o)return;if(!bouge&&Math.hypot(m.clientX-x0,m.clientY-y0)<9)return;bouge=true;
    // la planète flotte un peu au-dessus du doigt, pour qu'on la voie
    o.cx=m.clientX;o.cy=m.clientY-leve;vise=dansCiel(o.cx,o.cy)?proche(o.cx,o.cy):-1};
  const fini=m=>{if(m.pointerId!==e.pointerId)return;removeEventListener("pointermove",suit);removeEventListener("pointerup",fini);removeEventListener("pointercancel",fini);
    if(main!==o)return;main=null;vise=-1;
    if(m.type!=="pointerup")return;
    if(!bouge){if(!deja)choisir(o,true);return}
    if(dansCiel(o.cx,o.cy)){o.x=o.cx;o.y=o.cy;poser(o,proche(o.cx,o.cy),o.cx,o.cy)}};
  addEventListener("pointermove",suit);addEventListener("pointerup",fini);addEventListener("pointercancel",fini)}
const dansCiel=(x,y)=>D.couche?x<D.limite:y<D.limite;
/* Sans glisser : toucher la planète puis le chemin. Au clavier : la planète, puis 1 à 8. */
function choisir(o,muet){lacher();choisi=o;o.bouton.setAttribute("aria-pressed","true");if(!muet){reveil();dire(o.p.voix)}bulle(`Touche le chemin de ${o.p.id==="terre"?"la Terre":o.p.nom}`)}
function lacher(){if(choisi)choisi.bouton.setAttribute("aria-pressed","false");choisi=null}
$("plan").onpointerup=e=>{if(choisi&&!main)poser(choisi,proche(e.clientX,e.clientY),e.clientX,e.clientY)};
addEventListener("keydown",e=>{if(jeu()&&choisi&&e.key>="1"&&e.key<="8")poser(choisi,e.key-1,D.couche?L:D.x,D.couche?D.y:0)});
function poser(o,n,x,y){
  lacher();
  if(n!==o.i){o.erreurs++;SONS.oups();const t=`${o.p.voix} est ${n>o.i?"plus près":"plus loin"} du Soleil !`;bulle(t);dire(t);return}
  const q=ancre(o,D.couche?Math.atan2(D.y-y,x-D.x):Math.atan2(x-D.x,D.y-y));
  o.a=D.couche?q.a:Math.PI/2-q.a;o.place=true;o.vole=.5;
  const suiv=o.bouton.nextElementSibling;const clavier=document.activeElement===o.bouton;o.bouton.disabled=true;
  if(clavier){const l=[...$("plateau").children].find(b=>!b.disabled);(suiv&&!suiv.disabled?suiv:l)?.focus()}
  SONS.pose(o.i);if(navigator.vibrate)navigator.vibrate(25);bulle(o.p.fait,4600);dire(o.p.fait);
  if(astres.every(q=>q.place))tFin=setTimeout(fin,3600)}
function fin(){montrer("fin");SONS.fin();raconter(null);dire("Bravo ! Toutes les planètes tournent autour du Soleil.")}

/* ---------- Regarder tourner ---------- */
function raconter(o){regard=o;$("fin-titre").textContent=o?o.p.nom:"Bravo\u00a0!";$("fin-texte").textContent=fine(o?o.p.fait:"Toutes les planètes tournent autour du Soleil. Touche une planète pour la connaître.");
  $("noms").replaceChildren(...astres.map(q=>{const b=document.createElement("button");b.textContent=q.p.nom;b.dataset.i=q.i;b.setAttribute("aria-pressed",q===o);b.onclick=()=>{reveil();raconter(q);dire(q.p.fait);$("noms").children[q.i].focus({preventScroll:true})};return b}));mesures()}
{const z=document.querySelector("#fin .vue"),d=new Map;let parcours=0;
 z.onpointerdown=e=>{d.set(e.pointerId,[e.clientX,e.clientY]);parcours=0;try{z.setPointerCapture(e.pointerId)}catch{}};
 z.onpointermove=e=>{const a=d.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];parcours+=Math.hypot(dx,dy);
  if(d.size===2){const ec=()=>{const[p,q]=[...d.values()];return Math.hypot(p[0]-q[0],p[1]-q[1])},av=ec();d.set(e.pointerId,[e.clientX,e.clientY]);if(av>10)pince=borne(pince*ec()/av,1,5)}
  else{d.set(e.pointerId,[e.clientX,e.clientY]);tour+=dx/160;pente=borne(pente-dy/220,.1-V.t,1.4-V.t)}};
 z.onpointerup=e=>{if(d.size===1&&parcours<10){const o=astres.map(o=>[Math.hypot(o.x-e.clientX,o.y-e.clientY)-o.r,o]).sort((a,b)=>a[0]-b[0])[0];if(o[0]<34){reveil();raconter(o[1]);dire(o[1].p.fait)}}d.delete(e.pointerId)};
 z.onpointercancel=e=>d.delete(e.pointerId);
 z.addEventListener("wheel",e=>{e.preventDefault();pince=borne(pince*Math.exp(-e.deltaY/500),1,5)},{passive:false})}

/* ---------- Coin des parents ---------- */
let invite=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e;if(ecran==="parents")installation()});
addEventListener("appinstalled",()=>{invite=null;if(ecran==="parents")installation()});
function installation(){const dedans=matchMedia("(display-mode:standalone)").matches||navigator.standalone,ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  $("partager").textContent="Envoyer le lien du jeu";$("installer").hidden=!invite&&!window.navigateurIntegre;$("installer-aide").textContent=dedans?"Le jeu est installé. Il marche aussi sans internet.":window.navigateurIntegre?window.navigateurIntegre.texte:invite?"Le jeu aura son icône et marchera sans internet.":ios?"Sur iPhone et iPad, dans Safari : touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ».":"Dans le menu du navigateur (les trois points), touchez « Installer l'application » ou « Ajouter à l'écran d'accueil »."}
$("installer").onclick=async()=>{if(window.navigateurIntegre)return window.navigateurIntegre.proposer();if(!invite)return;invite.prompt();await invite.userChoice;invite=null;installation()};
$("partager").onclick=async()=>{const url=new URL("./",location.href).href;try{if(navigator.share)await navigator.share({title:"Solaris, le puzzle des planètes",url});else{await navigator.clipboard.writeText(url);$("partager").textContent="Lien copié"}}catch(e){if(e.name!=="AbortError")$("partager").textContent=url}};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&VOIX)speechSynthesis.cancel()});

/* Bouton « Installer » de l'accueil : installe tout de suite si le navigateur le permet, sinon montre comment faire */
$("accueil-installer").hidden=matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
addEventListener("appinstalled",()=>$("accueil-installer").hidden=true);
$("accueil-installer").onclick=()=>{if(invite||window.navigateurIntegre)return $("installer").onclick();montrer("parents");$("installer-aide").parentElement.scrollIntoView({block:"center"})};

/* Dans l'application commune (dossier jeux/), le jeu s'affiche dans un cadre : « Autres jeux » y revient sans recharger, et on installe l'application entière. */
if(window.parent!==window){
  document.querySelector(".autres").onclick=e=>{e.preventDefault();if(VOIX)speechSynthesis.cancel();window.parent.postMessage("jeux:accueil",location.origin)};
  $("accueil-installer").hidden=true;$("installer").closest("section").classList.add("integre")}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
mesures();document.fonts?.ready.then(mesures);requestAnimationFrame(image1);
