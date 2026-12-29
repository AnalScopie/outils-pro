{
  const a = (window.ADRESSE || "").trim(), b = document.getElementById("adresses");
  if (/^[^\s@<>"]+@[^\s@<>"]+$/.test(a) && b) { const l = document.createElement("a"); l.href = "mailto:" + a; l.textContent = a; b.prepend(l); }
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register(new URL("sw.js", document.querySelector('link[rel=manifest]').href)).catch(() => { });
}
