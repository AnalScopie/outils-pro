/* Les liens touchés dans Facebook, Messenger, Instagram… s'ouvrent dans un navigateur intégré qui ne sait pas installer une application.
   Ici on le repère, et on propose de copier le lien pour ouvrir la page dans le vrai navigateur, où l'installation se propose toute seule (?installer).
   À charger avant le script de la page. window.navigateurIntegre vaut null dans un navigateur normal. */
(()=>{
  const ua=navigator.userAgent,ios=/iPad|iPhone|iPod/.test(ua),android=/Android/.test(ua);
  const APPLIS=[[/Instagram/,"Instagram"],[/Orca-|MessengerForiOS|MessengerLite/,"Messenger"],[/FBAN|FBAV|FB_IAB/,"Facebook"],[/TikTok|musical_ly|BytedanceWebview/i,"TikTok"],[/Snapchat/,"Snapchat"],[/LinkedInApp/,"LinkedIn"],[/Pinterest/,"Pinterest"],[/WhatsApp/,"WhatsApp"]];
  const connue=(APPLIS.find(([r])=>r.test(ua))||[])[1];
  const installee=matchMedia("(display-mode:standalone)").matches||!!navigator.standalone;
  const inconnue=android&&/; wv\)/.test(ua)||ios&&/AppleWebKit/.test(ua)&&!/Safari\//.test(ua);
  const integre=window.parent===window&&!installee&&(ios||android)&&(connue||inconnue);
  const appli=connue||"une autre application";
  const adresse=new URL("./?installer",location.href).href;
  const style="margin:auto;border:0;border-radius:28px;background:#2b1d63;color:#f4efff;padding:24px;width:min(90vw,420px);max-height:92dvh;overflow:auto;font:600 18px/1.35 Grandstander,system-ui,sans-serif;text-align:left";
  const bouton=(t,plein)=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.style.cssText="display:block;font:inherit;font-weight:800;min-height:48px;border:0;border-radius:999px;cursor:pointer;margin-top:12px;"+(plein?"width:100%;background:#ffc53d;color:#2a1600;padding:13px 20px 10px;font-size:20px":"background:none;color:inherit;padding:10px 0;text-decoration:underline;text-underline-offset:4px");return b};
  const para=t=>{const p=document.createElement("p");p.textContent=t;p.style.marginTop="10px";return p};
  function fenetre(titre,...contenu){const d=document.createElement("dialog"),h=document.createElement("h2");d.id="navigateur";d.style.cssText=style;h.textContent=titre;h.style.cssText="font-size:26px;line-height:1.1;font-weight:850;margin:0;color:inherit";
    const f=bouton("Fermer");f.onclick=()=>d.close();d.append(h,...contenu,f);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d}

  function ouvrir(){
    if(android)location.href="intent://"+adresse.replace(/^https?:\/\//,"")+"#Intent;scheme=https;end";
    else if(connue==="Instagram")location.href="instagram://extbrowser/?url="+encodeURIComponent(adresse);
    else window.open("x-safari-"+adresse,"_blank")}
  /* Consigne choisie par Anne, la plus simple à expliquer : copier le lien, le coller dans le navigateur */
  async function copier(champ){
    try{await navigator.clipboard.writeText(adresse);return true}catch{}
    champ.hidden=false;champ.focus();champ.setSelectionRange(0,adresse.length);
    try{if(document.execCommand("copy")){champ.hidden=true;return true}}catch{}
    return false}
  function proposer(){
    const b=bouton("Copier le lien",true),champ=document.createElement("input"),o=bouton("Ou l'ouvrir directement");
    champ.readOnly=true;champ.hidden=true;champ.value=adresse;champ.setAttribute("aria-label","Lien à copier");champ.style.cssText="width:100%;margin-top:12px;font:16px system-ui,sans-serif;padding:12px;border:0;border-radius:12px;background:#fff;color:#1c1148;user-select:text;-webkit-user-select:text";
    const suite=para(`Ensuite, ouvrez ${ios?"Safari":"Chrome"} et collez le lien en haut, là où on écrit les adresses.`);suite.setAttribute("aria-live","polite");
    b.onclick=async()=>{if(await copier(champ))b.textContent="Lien copié !";else suite.textContent=`Restez appuyé sur le lien pour le copier, puis collez-le dans ${ios?"Safari":"Chrome"}, là où on écrit les adresses.`};
    o.onclick=ouvrir;
    fenetre("Pour installer",para(`Dans ${appli}, l'installation ne marche pas. Copiez le lien et collez-le dans votre navigateur.`),b,champ,suite,o)}
  window.navigateurIntegre=integre?{proposer,texte:`Dans ${appli}, l'installation ne marche pas. Copiez le lien et collez-le dans ${ios?"Safari":"Chrome"}.`}:null;

  /* On arrive du bouton ci-dessus : l'installation est proposée tout de suite */
  if(!integre&&window.parent===window&&new URLSearchParams(location.search).has("installer")){
    history.replaceState(null,"",location.pathname+location.hash);
    if(!installee)addEventListener("load",()=>{const b=bouton("Installer",true),d=fenetre("Installer",para("C'est la dernière étape. Il y aura une icône sur votre écran d'accueil, et ça marchera aussi sans internet."),b);
      b.onclick=()=>{d.close();(document.getElementById("accueil-installer")||document.getElementById("installer")).click()}})}
})();
