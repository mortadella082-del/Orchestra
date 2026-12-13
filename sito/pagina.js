/* Orchestra — sito vetrina: lingua, caricamento, header, i fili del Miscuglio che diventano le tessere
   della frase, download dalle GitHub Releases, prezzi. La sfera del Miscuglio è in miscuglio.js. */

// ---------------------------------------------------------------- da compilare quando Polar è pronto
const CONFIG = {
  repo: "mortadella082-del/Orchestra",              // repository pubblico: da qui vengono le Release
  checkout: { mese: "", anno: "" }                  // link di checkout Polar (vuoti = "In arrivo", senza link)
};

const RIDOTTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, d = document) => d.querySelector(s);
const $$ = (s, d = document) => [...d.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------- lingua: una pagina per lingua (strumenti/sito_en.py) */

const INGLESE = document.documentElement.lang === "en";
// solo i testi che cambiano mentre si usa la pagina: gli altri sono nel markup
const T = (k) => ({
  "pr.anno.per": ["/anno", "/year"], "pr.mese.per": ["/mese", "/month"],
  "pr.pro.s.anno": ["Pari a €7,42 al mese, fatturati una volta l'anno.", "Just €7.42 a month, billed once a year."],
  "pr.pro.s.mese": ["Fatturati ogni mese, disdici quando vuoi.", "Billed monthly, cancel anytime."],
  "pr.pro.cta": ["Passa a Pro", "Go Pro"], "pr.presto": ["In arrivo", "Coming soon"]
})[k][+INGLESE];
// chi ha il browser nell'altra lingua riceve un invito, mai un salto automatico: i motori di ricerca vedrebbero una pagina sola
if ((navigator.language || "it").startsWith("it") === INGLESE) $("#altra-lingua").hidden = false;

/* ---------------------------------------------------------------- tessere: 5 animazioni procedurali */

const Tessere = (() => {
  const COLORI = ["#fb923c", "#22d3ee", "#a78bfa", "#a3e635", "#f472b6"];
  const tessere = [];
  let visibili = false, t0 = performance.now();

  // superellisse (esponente 4.2): la forma "squircle" delle tessere
  function squircle(c, s) {
    c.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
      const x = Math.sign(co) * Math.pow(Math.abs(co), 2 / 4.2), y = Math.sign(si) * Math.pow(Math.abs(si), 2 / 4.2);
      c[i ? "lineTo" : "moveTo"](s / 2 + x * s / 2, s / 2 + y * s / 2);
    }
    c.closePath();
  }

  // un fagiolo con gli occhi a pillola, come nell'app
  function fagiolo(c, x, y, w, colore, guarda = 0) {
    const h = w * 1.3;
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, colore); g.addColorStop(1, "rgba(0,0,0,0.25)");
    c.fillStyle = colore; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, w * 0.48); c.fill();
    c.fillStyle = g; c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1;
    c.fillStyle = "#0b0d12";
    [-1, 1].forEach((l) => { c.beginPath(); c.roundRect(x + l * w * 0.19 - w * 0.07 + guarda, y - h * 0.16, w * 0.14, h * 0.22, w * 0.07); c.fill(); });
  }

  function girino(c, x, y, r, dir, fase, colore) {
    c.save(); c.translate(x, y); c.rotate(dir);
    c.fillStyle = colore; c.shadowColor = colore; c.shadowBlur = r * 1.6;
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, tx = -u * r * 3.2, ty = Math.sin(fase - u * 5) * r * 0.5 * u;
      c[i ? "lineTo" : "moveTo"](tx, ty - r * (1 - u) * 0.9);
    }
    for (let i = 10; i >= 0; i--) {
      const u = i / 10, tx = -u * r * 3.2, ty = Math.sin(fase - u * 5) * r * 0.5 * u;
      c.lineTo(tx, ty + r * (1 - u) * 0.9);
    }
    c.fill();
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    c.shadowBlur = 0; c.fillStyle = "#fff"; c.beginPath(); c.arc(r * 0.15, -r * 0.2, r * 0.35, 0, 7); c.fill();
    c.restore();
  }

  const SCENE = [
    // 0 Miscuglio: tre girini attorno alla sfera che si mescola
    (c, s, t) => {
      sfondo(c, s, "#2a1650", "#0c0a1d");
      const cx = s / 2, cy = s / 2, R = s * 0.2;
      const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R * 1.3);
      g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.35, "rgba(196,181,253,0.65)"); g.addColorStop(1, "rgba(124,58,237,0)");
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.3 * (1 + Math.sin(t * 2) * 0.05), 0, 7); c.fill();
      for (let i = 0; i < 3; i++) {
        const a = t * 1.3 + i * 2.094, r = s * 0.3 + Math.sin(t * 2 + i) * s * 0.03;
        girino(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, s * 0.05, a + Math.PI / 2, t * 8 + i, COLORI[i]);
      }
    },
    // 1 Esplorazione: un fagiolo scorre le cartelle sotto un radar
    (c, s, t) => {
      sfondo(c, s, "#06323c", "#04141a");
      c.strokeStyle = "rgba(255,255,255,0.18)"; c.lineCap = "round"; c.lineWidth = s * 0.03;
      const righe = [0.24, 0.36, 0.48, 0.6, 0.72];
      righe.forEach((y, i) => { c.beginPath(); c.moveTo(s * (0.2 + (i % 2) * 0.08), s * y); c.lineTo(s * (0.52 + (i * 37 % 20) / 100), s * y); c.stroke(); });
      const k = (t * 0.6) % 1, iy = Math.floor(k * righe.length);
      c.strokeStyle = "rgba(34,211,238,0.9)"; c.beginPath(); c.moveTo(s * (0.2 + (iy % 2) * 0.08), s * righe[iy]); c.lineTo(s * (0.52 + (iy * 37 % 20) / 100), s * righe[iy]); c.stroke();
      const a = t * 2.2, cx = s * 0.72, cy = s * 0.68;
      c.fillStyle = "rgba(34,211,238,0.18)"; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, s * 0.22, a, a + 0.9); c.closePath(); c.fill();
      fagiolo(c, cx, cy, s * 0.16, "#22d3ee", Math.cos(a) * s * 0.012);
    },
    // 2 In parallelo: tre fagioli scrivono insieme
    (c, s, t) => {
      sfondo(c, s, "#3a1a06", "#160a02");
      ["#fb923c", "#22d3ee", "#a3e635"].forEach((col, i) => {
        const x = s * (0.24 + i * 0.26), salto = Math.abs(Math.sin(t * 4 + i * 1.3)) * s * 0.04;
        fagiolo(c, x, s * 0.36 - salto, s * 0.15, col);
        const lung = ((t * 0.5 + i * 0.3) % 1);
        c.strokeStyle = col; c.globalAlpha = 0.75; c.lineWidth = s * 0.025; c.lineCap = "round";
        for (let r = 0; r < 3; r++) {
          const L = Math.max(0, Math.min(1, lung * 3 - r)) * s * 0.16;
          if (L > 0) { c.beginPath(); c.moveTo(x - s * 0.08, s * (0.6 + r * 0.09)); c.lineTo(x - s * 0.08 + L, s * (0.6 + r * 0.09)); c.stroke(); }
        }
        c.globalAlpha = 1;
      });
    },
    // 3 Verifica: le spunte si disegnano una dopo l'altra
    (c, s, t) => {
      sfondo(c, s, "#0d3a24", "#04170e");
      const k = (t * 0.45) % 1;
      for (let r = 0; r < 3; r++) {
        const y = s * (0.3 + r * 0.2), p = Math.max(0, Math.min(1, k * 4 - r));
        c.fillStyle = "rgba(255,255,255,0.12)"; c.beginPath(); c.roundRect(s * 0.18, y - s * 0.07, s * 0.14, s * 0.14, s * 0.04); c.fill();
        c.strokeStyle = "rgba(255,255,255,0.2)"; c.lineWidth = s * 0.03; c.lineCap = "round";
        c.beginPath(); c.moveTo(s * 0.4, y); c.lineTo(s * 0.8, y); c.stroke();
        if (p > 0) {
          c.strokeStyle = "#a3e635"; c.lineWidth = s * 0.035; c.lineJoin = "round"; c.beginPath();
          const P = [[0.21, 0], [0.245, 0.035], [0.3, -0.04]].map(([x, d]) => [s * x, y + s * d]);
          c.moveTo(...P[0]);
          if (p < 0.4) c.lineTo(P[0][0] + (P[1][0] - P[0][0]) * p / 0.4, P[0][1] + (P[1][1] - P[0][1]) * p / 0.4);
          else { c.lineTo(...P[1]); const q = (p - 0.4) / 0.6; c.lineTo(P[1][0] + (P[2][0] - P[1][0]) * q, P[1][1] + (P[2][1] - P[1][1]) * q); }
          c.stroke();
          c.strokeStyle = "rgba(163,230,53,0.75)"; c.beginPath(); c.moveTo(s * 0.4, y); c.lineTo(s * (0.4 + 0.4 * p), y); c.stroke();
        }
      }
    },
    // 4 Sintesi: i colori si fondono in un'unica luce e nasce il risultato
    (c, s, t) => {
      sfondo(c, s, "#0b2048", "#040a1a");
      const k = (t * 0.4) % 1, cx = s / 2, cy = s * 0.46;
      ["#fb923c", "#22d3ee", "#a78bfa"].forEach((col, i) => {
        const a = i * 2.094 + t * 2, r = s * 0.3 * (1 - Math.min(1, k * 1.6));
        c.fillStyle = col; c.shadowColor = col; c.shadowBlur = s * 0.08;
        c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * 0.05, 0, 7); c.fill();
      });
      c.shadowBlur = 0;
      const luce = Math.max(0, Math.min(1, (k - 0.5) * 3));
      if (luce > 0) {
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, s * 0.3);
        g.addColorStop(0, `rgba(255,255,255,${luce})`); g.addColorStop(1, "rgba(56,189,248,0)");
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, s * 0.3, 0, 7); c.fill();
        c.globalAlpha = luce; c.fillStyle = "#f8fafc";
        c.beginPath(); c.roundRect(cx - s * 0.12, s * 0.62 - luce * s * 0.06, s * 0.24, s * 0.2, s * 0.03); c.fill();
        c.fillStyle = "#38bdf8"; c.fillRect(cx - s * 0.08, s * 0.67 - luce * s * 0.06, s * 0.16, s * 0.02); c.fillRect(cx - s * 0.08, s * 0.71 - luce * s * 0.06, s * 0.1, s * 0.02);
        c.globalAlpha = 1;
      }
    }
  ];

  function sfondo(c, s, alto, basso) {
    const g = c.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, alto); g.addColorStop(1, basso);
    c.fillStyle = g; c.fillRect(0, 0, s, s);
  }

  function disegna(i, t) {
    const { c, s } = tessere[i];
    c.save(); c.clearRect(0, 0, s, s);
    squircle(c, s); c.clip();
    SCENE[i](c, s, t + i * 0.7);
    // bagliore bianco interno lungo il bordo
    squircle(c, s);
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = s * 0.05; c.shadowColor = "rgba(255,255,255,0.8)"; c.shadowBlur = s * 0.08; c.stroke();
    c.restore();
  }

  function ciclo(ora) {
    if (visibili && !RIDOTTO) {
      const t = (ora - t0) / 1000;
      for (let i = 0; i < tessere.length; i++) disegna(i, t);
    }
    requestAnimationFrame(ciclo);
  }

  function crea() {
    const dpr = Math.min(devicePixelRatio || 1, 2), S = Math.round(120 * dpr);
    $$("#frase .slot").forEach((slot, i) => {
      const el = document.createElement("span");
      el.className = "tessera";
      const cv = document.createElement("canvas");
      cv.width = cv.height = S;
      el.appendChild(cv);
      slot.appendChild(el);
      tessere[i] = { el, c: cv.getContext("2d"), s: S };
      disegna(i, 1.2);
    });
    new IntersectionObserver(([e]) => { visibili = e.isIntersecting; }, { rootMargin: "100px" }).observe($("#frase"));
    requestAnimationFrame(ciclo);
  }

  return { crea, get elementi() { return tessere.map((t) => t.el); } };
})();

/* ---------------------------------------------------------------- fili: dal Miscuglio alla frase */
// Cinque fili del Data Flow si condensano dal liquido: partono invisibili dal cuore del Miscuglio (opacità 0),
// diventano semitrasparenti dentro la sfera e arrivano a opacità 1 appena superata la membrana; poi scendono con
// lo scroll fino ai cinque spazi della frase, dove le punte si condensano nelle tessere. Stile dell'app
// linea 3.2 px, alone largo e tenue, gradiente a due colori (un pigmento del Miscuglio →
// il colore dell'agente), impulsi di luce che corrono verso la punta. Ogni filo è una catena di Bézier cubiche con le tangenti verticali nei punti di
// passaggio: i punti di controllo stanno fra le due quote, quindi la y cresce sempre (niente cappi, niente
// risalite). Tre fili passano dietro le scritte, due davanti.

const Fili = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const box = $("#fili"), dietro = $(".fili-dietro"), davanti = $(".fili-davanti");
  const DAVANTI = [1, 3];
  const stato = { p: 0 };   // a riposo nessun filo è visibile: cresce solo con lo scroll
  let fili = [], tAnim = 0, prima = 0, ultimaY = 0;

  const el = (tag, attr, padre) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attr) n.setAttribute(k, attr[k]);
    padre?.appendChild(n);
    return n;
  };

  function svuota() {
    [dietro, davanti].forEach((s) => s.replaceChildren(el("defs", {})));
    fili = [];
  }

  function costruisci() {
    const misc = window.BeanMiscuglio;
    if (!misc) return;
    svuota();
    const base = $("main").getBoundingClientRect().top + scrollY;
    const W = $("main").clientWidth, c = misc.centro(), r = c.r;
    const slots = $$("#frase .slot").map((s) => {
      const b = s.getBoundingClientRect();
      return { x: b.left + scrollX + b.width / 2, y: b.top + scrollY - base, h: b.height };
    });
    const fine = Math.max(...slots.map((s) => s.y + s.h));
    [dietro, davanti].forEach((s) => { s.setAttribute("width", W); s.setAttribute("height", fine + 40); });
    box.style.height = fine + 40 + "px";
    const metà = misc.colori.length / 2 - 0.5;
    // il ventaglio segue l'ordine orizzontale degli spazi: così i fili arrivano senza incrociarsi
    const rango = slots.map((s, i) => i).sort((a, b) => slots[a].x - slots[b].x);

    fili = slots.map((sl, i) => {
      const ri = rango.indexOf(i);
      const dx = (ri - metà) * r * 0.24, x0 = c.x + dx, x1 = sl.x, y1 = sl.y - sl.h * 0.08;
      const y0 = c.y - base;   // il filo parte dal cuore del Miscuglio
      const salto = y1 - y0;
      // tappe: una ogni ~mezzo schermo, onde larghe in fase per tutti (un nastro), aperte a ventaglio al centro
      const K = Math.max(3, Math.round(salto / (innerHeight * 0.5)));
      const ampiezza = Math.min(W * 0.14, 190), ventaglio = Math.min(W * 0.11, 150);
      const pt = [];
      for (let k = 0; k <= K; k++) {
        const u = k / K, inviluppo = Math.sin(Math.PI * u);
        let x = x0 + (x1 - x0) * u * u * (3 - 2 * u) + inviluppo * ((ri - metà) * ventaglio + ampiezza * Math.sin(u * Math.PI * (K - 1) * 0.5 + 0.9));
        x = Math.min(W - 24, Math.max(24, x));
        pt.push([x, y0 + salto * u]);
      }
      let d = "M" + pt[0][0].toFixed(1) + " " + pt[0][1].toFixed(1);
      for (let k = 1; k < pt.length; k++) {
        const [xa, ya] = pt[k - 1], [xb, yb] = pt[k], m = (yb - ya) * 0.5;
        d += " C" + [xa, ya + m, xb, yb - m, xb, yb].map((v) => v.toFixed(1)).join(" ");
      }
      const svg = DAVANTI.includes(i) ? davanti : dietro, colore = misc.colori[i];
      const grad = el("linearGradient", { id: "filo-g" + i, gradientUnits: "userSpaceOnUse", x1: 0, y1: y0, x2: 0, y2: y1 }, svg.firstChild);
      // colore di partenza: un altro pigmento del Miscuglio (mai lo stesso dell'arrivo)
      const partenza = misc.colori[(i + 2) % misc.colori.length], bordo = Math.min(0.45, (r * 1.05) / salto);
      [[0, partenza, 0], [bordo * 0.55, partenza, 0.3], [bordo, partenza, 1], [1, colore, 1]]
        .forEach(([o, col, a]) => el("stop", { offset: o.toFixed(4), "stop-color": col, "stop-opacity": a }, grad));
      const g = el("g", {}, svg);
      const tratto = { d, stroke: "url(#filo-g" + i + ")" };
      const alone = el("path", { ...tratto, class: "filo-alone", "stroke-width": 11, opacity: 0.16 }, g);
      const alone2 = el("path", { ...tratto, class: "filo-alone", "stroke-width": 5, opacity: 0.3 }, g);
      const linea = el("path", { ...tratto, class: "filo-linea", "stroke-width": 3.2, opacity: 0.95 }, g);
      const impulsi = [0, 1, 2].map(() => [el("circle", { r: 7, fill: colore, opacity: 0 }, g), el("circle", { r: 2.6, fill: "#fff", opacity: 0 }, g)]);
      const punta = [el("circle", { r: 13, fill: colore, opacity: 0.25 }, g), el("circle", { r: 4.5, fill: "#fff" }, g)];
      const L = linea.getTotalLength();
      // tabella quota -> lunghezza (la y cresce sempre: ricerca binaria)
      const N = 360, ys = new Float32Array(N + 1);
      for (let k = 0; k <= N; k++) ys[k] = linea.getPointAtLength((k / N) * L).y;
      [alone, alone2, linea].forEach((p) => { p.style.strokeDasharray = L + " " + (L + 10); });
      const f = { i, r, x0, y0, y1, L, ys, N, tratti: [alone, alone2, linea], linea, impulsi, punta, tessera: Tessere.elementi[i], fase: i * 0.21 };
      f.lBordo = lunghezzaA(f, y0 + r * 1.05);   // lunghezza del filo alla membrana del Miscuglio
      return f;
    });
    ultimaY = $("#flusso").offsetTop + $("#flusso").offsetHeight;
    disegna();
  }

  function lunghezzaA(f, y) {
    let a = 0, b = f.N;
    while (b - a > 1) { const m = (a + b) >> 1; if (f.ys[m] < y) a = m; else b = m; }
    return (b / f.N) * f.L;
  }

  const lim = (v) => Math.min(1, Math.max(0, v));
  const molla = (u) => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);   // back.out leggero

  // un fotogramma: quanto filo si vede, dove sta la punta, come sboccia la tessera
  function disegna() {
    const { p } = stato;
    fili.forEach((f) => {
      // p = 0 (pagina appena aperta): la lunghezza è zero, il filo non si vede; con lo scroll la punta scende
      const lung = p >= 0.999 ? f.L : lunghezzaA(f, f.y0 + (f.y1 - f.y0) * p);
      f.lung = lung;
      f.tratti.forEach((t) => { t.style.strokeDashoffset = f.L - lung; });
      // condensazione: le punte rallentano sugli spazi e diventano tessere, una dopo l'altra
      // l'ultima tessera deve chiudersi prima che p arrivi a 1: 0.8 + 4 * 0.018 + 0.1 = 0.972
      const q = RIDOTTO || p >= 0.999 ? 1 : lim((p - 0.8 - f.i * 0.018) / 0.1);
      const pos = f.linea.getPointAtLength(Math.max(0.01, lung));
      const vita = (1 - q) * lim((lung - f.lBordo - f.r * 0.45) / 40);   // la punta si vede solo ben fuori dalla sfera
      f.punta[0].setAttribute("cx", pos.x); f.punta[0].setAttribute("cy", pos.y);
      f.punta[1].setAttribute("cx", pos.x); f.punta[1].setAttribute("cy", pos.y);
      f.punta[0].setAttribute("r", 13 * (1 + q * 1.6)); f.punta[0].setAttribute("opacity", 0.25 * vita);
      f.punta[1].setAttribute("opacity", vita);
      if (f.tessera) gsap.set(f.tessera, q >= 1 ? { opacity: 1, scale: 1, rotation: 0 } : { opacity: q, scale: 0.3 + 0.7 * molla(q), rotation: -18 * (1 - q) });
    });
  }

  // impulsi di luce: corrono dal Miscuglio alla punta, sempre, anche a scroll fermo
  function impulsi(ora) {
    requestAnimationFrame(impulsi);
    const dt = Math.min(0.05, (ora - (prima || ora)) / 1000);
    prima = ora;
    if (!fili.length || scrollY > ultimaY) return;
    tAnim += dt;
    fili.forEach((f) => {
      const lung = f.lung || 0;
      f.impulsi.forEach(([alone, nucleo], j) => {
        const tratto = lung - f.lBordo;   // gli impulsi corrono solo fuori dalla sfera
        if (tratto < 60) { alone.setAttribute("opacity", 0); nucleo.setAttribute("opacity", 0); return; }
        const u = ((tAnim * 300) / Math.max(tratto, 600) + j / 3 + f.fase) % 1;
        const pos = f.linea.getPointAtLength(f.lBordo + u * tratto), a = Math.sin(u * Math.PI);
        alone.setAttribute("cx", pos.x); alone.setAttribute("cy", pos.y); alone.setAttribute("opacity", (0.35 * a).toFixed(3));
        nucleo.setAttribute("cx", pos.x); nucleo.setAttribute("cy", pos.y); nucleo.setAttribute("opacity", (0.95 * a).toFixed(3));
      });
    });
  }

  function avvia() {
    gsap.set(Tessere.elementi, { opacity: RIDOTTO ? 1 : 0 });
    if (RIDOTTO) stato.p = 1;
    else {
      gsap.to(stato, {
        p: 1, ease: "none", onUpdate: disegna,
        scrollTrigger: { trigger: "#hero", start: "top top", endTrigger: "#frase", end: "center 62%", scrub: 1.2, invalidateOnRefresh: true }
      });
      requestAnimationFrame(impulsi);
    }
    ScrollTrigger.addEventListener("refresh", costruisci);
    costruisci();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  return { avvia };
})();

/* ---------------------------------------------------------------- download dalle GitHub Releases */

const Download = (() => {
  let rel = null;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  function disegna() {
    $(mac ? "#dl-mac" : "#dl-win").classList.add("consigliata");
    if (!rel) return;
    const asset = (re) => (rel.assets || []).find((a) => re.test(a.name) && !a.name.endsWith(".sha256"));
    const win = asset(/^Orchestra-Setup-.*\.exe$/i) || asset(/-Setup-.*\.exe$/i), arm = asset(/mac-arm64\.dmg$/i), intel = asset(/mac-x86_64\.dmg$/i);
    if (win) $("#dl-win").href = win.browser_download_url;
    if (arm) $("#dl-mac-arm").href = arm.browser_download_url;
    if (intel) $("#dl-mac-intel").href = intel.browser_download_url;
    $$(".dl-griglia .dl-versione").forEach((e) => { e.textContent = rel.tag_name || ""; });
  }
  async function carica() {
    disegna();
    try {
      const r = await fetch(`https://api.github.com/repos/${CONFIG.repo}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
      if (r.ok) { rel = await r.json(); disegna(); }
    } catch { /* niente rete o nessuna release: i pulsanti portano alla pagina delle versioni */ }
  }
  // Obsidian (facoltativo): l'ultima versione per questo computer, dalle sue release ufficiali.
  // Telefono, Linux, niente rete: resta il link alla pagina di download di Obsidian.
  async function obsidian() {
    const tipo = /^Win/.test(navigator.platform) ? /^Obsidian-[\d.]+\.exe$/ : /^Mac/.test(navigator.platform) ? /^Obsidian-[\d.]+\.dmg$/ : null;
    if (!tipo) return;
    try {
      const r = await fetch("https://api.github.com/repos/obsidianmd/obsidian-releases/releases/latest", { headers: { Accept: "application/vnd.github+json" } });
      const ultima = r.ok ? await r.json() : {}, file = (ultima.assets || []).find((a) => tipo.test(a.name));
      if (!file) return;
      $("#obs-scarica").href = file.browser_download_url;
      $("#obs-versione").textContent = ultima.tag_name;
    } catch { /* resta la pagina ufficiale */ }
  }
  return { carica, disegna, obsidian };
})();

/* ---------------------------------------------------------------- prezzi */

const Prezzi = (() => {
  let periodo = "anno";
  function disegna() {
    const anno = periodo === "anno";
    $("#prezzo-pro").textContent = anno ? "€89" : "€10";
    $("#prezzo-per").textContent = T(anno ? "pr.anno.per" : "pr.mese.per");
    $("#prezzo-sotto").textContent = T(anno ? "pr.pro.s.anno" : "pr.pro.s.mese");
    $$(".periodo button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.periodo === periodo)));
    const link = CONFIG.checkout[periodo], b = $("#compra");
    b.textContent = T(link ? "pr.pro.cta" : "pr.presto");
    // senza checkout non c'è nessun link, nemmeno provvisorio: il pulsante è solo un'etichetta "In arrivo"
    if (link) { b.href = link; b.setAttribute("rel", "noopener"); b.removeAttribute("aria-disabled"); }
    else { b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); }
  }
  $$(".periodo button").forEach((b) => b.addEventListener("click", () => {
    periodo = b.dataset.periodo;
    disegna();
    if (!RIDOTTO) gsap.fromTo("#prezzo-pro", { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "expo.out" });
  }));
    return { disegna };
})();

/* ---------------------------------------------------------------- caricamento, entrata, scroll */

// la schermata di caricamento sfuma lasciando il Miscuglio (lo stesso canvas dell'hero) al suo posto, mentre
// titolo e testi gli entrano attorno
function entrata(schermata) {
  const testi = [".sottotitolo", ".hero-col .bottone", ".hero-nota"];
  // stato di partenza esplicito (non dipende dalla classe CSS), poi si toglie la classe senza scatti
  gsap.set(".titolone .riga", { yPercent: 105 });
  gsap.set(testi, { opacity: 0, y: 24 });
  gsap.set(".pillola", { opacity: 0, y: -20 });
  document.documentElement.classList.remove("carica");
  // un'unica timeline: il velo comincia a sfumare e, nello stesso istante (t = 0), partono i contenuti
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .to(schermata, { autoAlpha: 0, duration: 0.9, ease: "power2.inOut", onComplete: () => schermata.remove() }, 0)
    .to(".titolone .riga", { yPercent: 0, duration: 1.3, stagger: 0.12, clearProps: "transform" }, 0)
    .to(testi, { y: 0, opacity: 1, duration: 1, stagger: 0.1, clearProps: "transform,opacity" }, 0.35)
    .to(".pillola", { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, clearProps: "transform,opacity" }, 0.2);
  window.BeanMiscuglio?.entra();
}

// pronta quando font e pagina sono caricati (almeno 0,8 s, per non lampeggiare); dopo 5 s si entra comunque
function loader() {
  const el = $("#loader");
  if (!el) return;
  if (RIDOTTO) { el.remove(); return; }
  const c = window.BeanMiscuglio.centro();
  $("p", el).style.top = c.y - scrollY + c.r * 1.7 + "px";   // la scritta sta sotto il Miscuglio
  const inizio = performance.now();
  let uscito = false;
  const esci = () => { if (!uscito) { uscito = true; entrata(el); } };
  Promise.all([document.fonts?.ready, new Promise((ok) => (document.readyState === "complete" ? ok() : addEventListener("load", ok, { once: true })))])
    .then(() => setTimeout(esci, Math.max(0, 800 - (performance.now() - inizio))));
  setTimeout(esci, 5000);
}

// Prima: fromTo a ogni onEnter (senza once) => risalendo e riscendendo i blocchi tornavano a opacity 0 e
// rientravano, e la transition CSS di .dl-carta inseguiva il transform di gsap. Ora lo stato nascosto si fissa
// una volta, ogni blocco entra una sola volta, e "end: max" fa entrare anche ciò che è già sopra lo schermo.
function rivelazioni() {
  if (RIDOTTO) return;
  const sel = ".rivela, .sezione-testa > *, .dl-carta, .piano, .faq details";
  gsap.set(sel, { autoAlpha: 0, y: 40, transition: "none" });
  ScrollTrigger.batch(sel, {
    start: "top 88%", end: "max", once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, overwrite: true, clearProps: "transform,opacity,visibility,transition" })
  });
}

Tessere.crea();
Fili.avvia();
Prezzi.disegna();
Download.carica();
Download.obsidian();
rivelazioni();
loader();
