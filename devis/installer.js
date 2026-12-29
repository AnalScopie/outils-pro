// Rend l'outil installable et ajoute le bouton « Installer » dans l'en-tête.
(()=>{
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
  if(matchMedia("(display-mode:standalone)").matches||navigator.standalone)return;
  let invite=null;
  const zone=document.createElement("div"),bouton=document.createElement("button"),aide=document.createElement("p"),style=document.createElement("style");
  zone.className="installer";bouton.type="button";bouton.textContent="Installer";aide.setAttribute("aria-live","polite");
  style.textContent=".installer button{background:#0b0b0b;color:#fff;border-color:#0b0b0b}.installer p:empty{display:none}@media print{.installer{display:none}}";
  zone.append(style,bouton,aide);document.querySelector("header .in").append(zone);
  addEventListener("beforeinstallprompt",e=>{e.preventDefault();invite=e});
  addEventListener("appinstalled",()=>zone.remove());
  bouton.onclick=async()=>{
    if(invite){invite.prompt();await invite.userChoice;invite=null;return}
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    aide.textContent=ios?"Dans Safari : touchez Partager (le carré avec une flèche), puis « Sur l'écran d'accueil ».":"Dans le menu du navigateur, choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil »."};
})();
