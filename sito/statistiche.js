/* Orchestra — statistiche del sito: Google Analytics 4, solo dopo il consenso.
   ID vuoto = spente: nessun banner, nessun cookie, nessuna richiesta a Google. */

const GA4 = "";   // l'ID di misurazione, es. "G-XXXXXXXXXX" (vedi lancio/3-google.md)

if (GA4) {
  const en = document.documentElement.lang === "en", CHIAVE = "orchestra-statistiche";
  window.dataLayer = [];
  window.gtag = function () { dataLayer.push(arguments); };

  function accendi() {
    window["ga-disable-" + GA4] = false;
    if (document.getElementById("ga4")) return;
    const s = document.createElement("script");
    s.id = "ga4"; s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4;
    document.head.append(s);
    gtag("js", new Date());
    gtag("config", GA4);
  }

  function spegni() {
    window["ga-disable-" + GA4] = true;
    document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => n.startsWith("_ga"))
      .forEach((n) => { document.cookie = `${n}=; max-age=0; path=/; domain=${location.hostname}`; document.cookie = `${n}=; max-age=0; path=/`; });
  }

  function chiedi() {
    if (document.getElementById("consenso")) return;
    const b = document.createElement("section");
    b.id = "consenso"; b.className = "consenso"; b.setAttribute("aria-label", en ? "Statistics consent" : "Consenso alle statistiche");
    b.innerHTML = `<p>${en ? "May we count visits and downloads with Google Analytics? It uses cookies and starts only if you accept." : "Possiamo contare visite e download con Google Analytics? Usa dei cookie e parte solo se accetti."}
      <a href="${en ? "../privacy.html#english" : "privacy.html"}">${en ? "Privacy" : "Informativa"}</a></p>
      <div><button type="button" data-scelta="no">${en ? "Decline" : "Rifiuta"}</button><button type="button" data-scelta="si">${en ? "Accept" : "Accetta"}</button></div>`;
    b.addEventListener("click", (e) => {
      const scelta = e.target.dataset.scelta;
      if (!scelta) return;
      localStorage.setItem(CHIAVE, scelta);
      (scelta === "si" ? accendi : spegni)();
      b.remove();
    });
    document.body.append(b);
  }

  const scelta = localStorage.getItem(CHIAVE);
  if (scelta === "si") accendi();
  else if (!scelta) chiedi();
  const riapri = document.getElementById("cookie");
  riapri.hidden = false;
  riapri.addEventListener("click", chiedi);

  // le due domande che contano: chi scarica (e per quale computer), chi prova a comprare
  document.addEventListener("click", (e) => {
    if (localStorage.getItem(CHIAVE) !== "si") return;
    const a = e.target.closest("#dl-win, #dl-mac-arm, #dl-mac-intel, #compra[href]");
    if (!a) return;
    if (a.id === "compra") gtag("event", "checkout_clicked");
    else gtag("event", "download_clicked", { os: a.id.slice(3), version: a.querySelector(".dl-versione").textContent });
  });
}
