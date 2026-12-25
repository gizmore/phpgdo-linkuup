// LinkUUp R7: eine Geschichte, ein Fortschritt. Alles Sichtbare folgt aus der Scrollposition s (in Fensterhöhen), nur die Erde dreht sich von selbst.
(() => {
  'use strict';
  const WO = new URL('.', document.currentScript.src).href, hole = u => fetch(WO + u);     // alle Dateien liegen neben diesem Skript, egal wo die Seite selbst liegt
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const klemm = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, misch = (a, b, t) => a + (b - a) * t, RAD = Math.PI / 180;
  const weich = (x, a, b) => { x = klemm((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const sanft = (x, a, b) => { x = klemm((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
  const punktMisch = (p, q, t) => ({ x: misch(p.x, q.x, t), y: misch(p.y, q.y, t) });
  // Weiche monotone Kurve durch Stützpunkte, gleiche Formel wie beim Rechnen der Erdbilder
  function spur(p) {
    const n = p.length, x = p.map(q => q[0]), y = p.map(q => q[1]), d = [], m = [];
    for (let k = 0; k < n - 1; k++) d.push((y[k + 1] - y[k]) / (x[k + 1] - x[k]));
    for (let k = 0; k < n; k++) m.push(k === 0 || k === n - 1 || d[k - 1] * d[k] <= 0 ? 0 : 2 / (1 / d[k - 1] + 1 / d[k]));
    return i => { let k = 0; while (k < n - 2 && i > x[k + 1]) k++; const h = x[k + 1] - x[k], t = klemm((i - x[k]) / h), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y[k] + (b - 2 * a + t) * h * m[k] + (3 * a - 2 * b) * y[k + 1] + (b - a) * h * m[k + 1]; };
  }

  // ---------- Zeitplan in Fensterhöhen ----------
  const ENDE = 16.66;
  // Kamera: 0 bis 48 Erde, 48 bis 75 durch die Wolken, ab 75 Stadt (75 = über den Dächern, 187 = vor dem Café)
  const hin = spur([[2.70, 0], [3.72, 48], [4.20, 75], [4.55, 85], [6.25, 141], [7.10, 187]]), heim = spur([[15.50, 75], [15.77, 68.6], [15.93, 49], [15.99, 43], [16.24, 0]]);
  const WORTE = { held: [-2, -1, .36, .66], gruende: [1.02, 1.20, 2.04, 2.24], stadt: [4.34, 4.52, 6.30, 6.46], tuer: [6.74, 6.92, 7.32, 7.42], cafe: [7.86, 8.00, 8.42, 8.54], chat: [8.86, 9.00, 9.90, 10.00], anfrage: [10.04, 10.16, 10.54, 10.64], five: [11.20, 11.34, 11.84, 11.96], bestellen: [12.10, 12.24, 13.14, 13.24], stimme: [13.28, 13.40, 13.76, 13.86], shout: [13.90, 14.02, 14.66, 14.76], gruss: [15.00, 15.14, 15.42, 15.54], ende: [16.36, 16.58, 90, 91] };
  const RUHE = [0, 1.74, 3.4, 4.9, 5.9, 7.2, 8.15, 9.75, 10.4, 11.6, 12.66, 13.08, 13.65, 14.28, 15.4, ENDE];
  const KAPITEL = [4.36, 7.96, 10.68, 12.06, 13.92];                                // ab hier gilt der jeweilige Punkt der Kapitelleiste
  // Ausschnitt des Handydisplays je Ansicht: [ab, bis, oben, unten] im Displaymaß 390 x 860
  const BLICKE = [['chat', 0, 9.28, 30, 700], ['chat', 9.44, 9.98, 176, 860], ['anfrage', 10.10, 10.62, 150, 780], ['bestellen', 11.4, 12.92, 178, 860], ['bestellen', 13.04, 13.22, 40, 740], ['stimme', 13.34, 13.84, 84, 760], ['shout', 13.96, 99, 226, 860]];

  // ---------- Bauteile ----------
  const wurzel = document.documentElement, reise = $('.reise'), buehne = $('.buehne'), leinwand = $('.bild'), texte = $('.texte'), kopf = $('.kopf'), schleier = $('.schleier');
  const wort = {}; for (const e of $$('.wort')) wort[e.dataset.wort] = { e, y: 0, h: 0, mitte: 0 };
  const gruende = $$('.gruende li'), arten = $('.arten'), artenBand = $('.arten ul'), art = $$('.arten li'), eintritt = $('.eintritt'), lichter = $('.lichter'), daumen = $('.daumen'), botschaft = $('.botschaft'), haeuser = $('.haeuser'), blasen = $$('.blasen p');
  const geraet = {}; for (const e of $$('.geraet')) geraet[e.dataset.geraet] = { e, f: $('iframe', e), glanz: $('.glanz', e), app: null };
  const beg = $('.begleiter'), begForm = $('.form', beg), begAuge = $('.auge', beg), begSchrift = $('.schrift', beg), begFarbe = $$('stop', beg);
  const knopfMenue = $('#knopf-menue'), knopfKonto = $('#knopf-konto'), kapitel = $('.kapitel'), kapitelKnopf = $$('.kapitel button'), weite = $('.weite');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const stil = new Map();                                                         // schreibt nur, was sich wirklich geändert hat
  let bildSeit = Infinity; const bildSteht = () => { if (bildSeit === Infinity) { bildSeit = performance.now(); wurzel.classList.add('bereit'); } };
  const setze = (e, k, v) => { let m = stil.get(e); if (!m) stil.set(e, m = {}); if (m[k] === v) return; m[k] = v; k[0] === '-' ? e.style.setProperty(k, v) : e.style[k] = v; };
  const sparsam = !!(navigator.connection && navigator.connection.saveData);         // Datensparen am Handy: Standbilder statt Stadtflug
  const M = window.Bildmaschine && !sparsam ? Bildmaschine(leinwand) : null; const RM = (window.Bildmaschine || {}).rechnen;

  let W = 1, Hl = 1, Hs = 1, hoch = false, dichte = 1, guete = 1, fb = 1, fh = 1, FL = 1.38889, kopfhoch = 64;
  const platz = { held: { x: 0, y: 0 }, ende: { x: 0, y: 0 }, dock: { x: 0, y: 0 } };
  let zeilen = [], artMitte = [], artBreit = [], satzSpur = [], rahmen = [], kisten = {}, displaykarte = null, radius = .5, gesendet = false, angenommen = null, sicht = {};

  // ---------- Maße ----------
  function messen() {
    W = buehne.clientWidth; Hl = buehne.clientHeight; Hs = texte.clientHeight; hoch = W / Hl < .8; FL = hoch ? 2.51852 : 1.38889;
    const seite = hoch ? 864 / 1536 : 16 / 9; fb = Math.max(W, Hl * seite); fh = fb / seite;
    if (M) { const d = Math.min(devicePixelRatio || 1, hoch ? 2 : 1.5); dichte = d * Math.min(1, Math.sqrt(3.6e6 / (W * Hl * d * d))) * guete; M.groesse(Math.round(W * dichte), Math.round(Hl * dichte)); }
    for (const n in wort) { const w = wort[n]; w.h = w.e.offsetHeight; w.oben = w.e.offsetTop; w.mitte = hoch || n === 'five' || (n === 'gruende' && hoch) ? 0 : -w.h / 2; }
    for (const n of ['held', 'ende']) { const k = $('.knopfplatz', wort[n].e); platz[n] = { x: wort[n].e.offsetLeft + k.offsetLeft + 122, y: wort[n].oben + wort[n].mitte + k.offsetTop + 31 }; }
    const kiste = e => { const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width / 2, h: r.height / 2 } : null; };
    kisten = { menue: kiste(knopfMenue), konto: kiste(knopfKonto), kapitel: kiste(kapitel), punkte: kapitelKnopf.map(kiste) }; const dock = kiste($('.dock')); platz.dock = { x: dock.x, y: dock.y };
    // Zeilen, über deren Buchstaben der Begleiter läuft
    zeilen = gruende.map(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), t = wort.gruende.e.getBoundingClientRect(), f = parseFloat(getComputedStyle(e).fontSize); return { x0: wort.gruende.e.offsetLeft + r.left - t.left, x1: wort.gruende.e.offsetLeft + r.right - t.left, y: wort.gruende.oben + wort.gruende.mitte + (r.top + r.bottom) / 2 - t.top - f * .37 }; });
    artMitte = art.map(b => b.offsetLeft + b.offsetWidth / 2); artBreit = art.map(b => b.offsetWidth / 2); artenBand.breite = artenBand.offsetWidth; kisten.arten = { x: W / 2, y: arten.offsetTop + arten.offsetHeight / 2, b: arten.offsetWidth / 2, h: arten.offsetHeight / 2 }; displaykarte = null;
    satzSpur = ['stadt', 'tuer', 'cafe', 'chat', 'anfrage', 'five', 'bestellen', 'stimme', 'shout', 'gruss'].map(n => ({ von: WORTE[n][0], bis: WORTE[n][3], h: wort[n].h + wort[n].oben + 10 }));
    // Zielrahmen des Displays je Ansicht: so groß wie möglich, nie unter dem Text
    rahmen = BLICKE.map(([n, von, bis, a, b]) => {
      const o = hoch ? wort[n].oben + wort[n].h + 14 : Math.max(16, Hs * .03), u = Hs - (hoch ? 12 : Math.max(16, Hs * .03));
      const m = Math.min(hoch ? W * .86 / 390 : 1, (u - o) / (hoch ? b - a : Math.min(860, Math.max(b - a, (u - o)))), hoch ? 1.15 : W * .42 / 390), sk = hoch ? m : Math.max(m, Math.min(1, (u - o) / (b - a)));
      const h = 860 * sk, y = h <= u - o ? (o + u - h) / 2 : o + ((u - o) - (b - a) * sk) / 2 - a * sk, x = hoch ? W / 2 : Math.max(W * .70, W - 372 * (390 * sk / 233));
      return { von, bis, x: x - 195 * sk, y: hoch ? Math.min(o, y) : y, m: sk };
    });
    tuer.ort();
  }
  function rahmenBei(s) {
    let k = 0; while (k < rahmen.length - 1 && s >= rahmen[k + 1].von) k++;
    const a = rahmen[k], b = rahmen[k + 1]; if (!b || s <= a.bis) return a; const t = sanft(s, a.bis, b.von); return { x: misch(a.x, b.x, t), y: misch(a.y, b.y, t), m: misch(a.m, b.m, t) };
  }

  // ---------- Laden ----------
  const tx = {}, fotos = {}; let FOTO = null;
  const wartend = new Map(); let helfer = null, nummer = 0;                        // eigener Faden zum Holen und Entpacken, siehe helfer.js
  const empfange = m => { if (!m.nr) return pakete[m.form] && pakete[m.form].nachricht(m); const w = wartend.get(m.nr); if (!w) return; wartend.delete(m.nr); m.fehler ? w.nein(Error(m.fehler)) : w.ja(m.q); };
  const ohneFaden = () => { const h = Helfer(m => empfange(m)); helfer = { postMessage: h }; for (const w of wartend.values()) h(w.d); };
  if (M) try { helfer = new Worker(WO + 'helfer.js'); helfer.onmessage = e => { helfer.onerror = null; empfange(e.data); }; helfer.onerror = e => { e.preventDefault(); ohneFaden(); }; } catch (e) { ohneFaden(); }
  const bitte = d => new Promise((ja, nein) => { d.nr = ++nummer; wartend.set(d.nr, { ja, nein, d }); helfer.postMessage(d); });
  const holBild = (u, o = {}) => bitte({ art: 'hol', u: WO + u, ...o });
  const nochmal = async (f, n = 3) => { for (let k = 0; ; k++) try { return await f(); } catch (e) { if (k >= n) return null; await new Promise(r => setTimeout(r, 600 * 2 ** k)); } };
  const hochladen = [];                                                           // höchstens eine große Übertragung je Bild
  const textur = (q, o) => new Promise(r => { hochladen.push(() => { const t = M.textur(q, o); q.close && q.close(); r(t); }); wecke(); });

  function Paket(form) {                                                          // Stadtflug: grobe Bilder zuerst, dann immer feiner
    const P = { form, mass: 1, ruht: false, lang: [], da: 0, ganz: 1, kopf: null, bild: [], fluss: [], felder: null, laufend: 0, spur: null, start: false };
    P.lade = async () => {
      if (P.start) return; P.start = true;
      const [k, s] = await Promise.all([nochmal(async () => (await hole(`medien/stadt-${form}.json`)).json()), nochmal(async () => (await hole(`medien/spuren-${form}.json`)).json())]); if (!k || !s) { P.start = false; return; }
      P.kopf = k; P.spur = s; P.bild = k.bilder.map(() => ({ t: null, z: 0 })); P.ganz = Math.max(...k.bilder.map(b => b[1] + b[2]), k.fluss[0] + k.fluss[1]); wecke();
      bitte({ art: 'stadt', u: `${WO}medien/stadt-${form}.bin`, form, kopf: k, ganz: P.ganz }).catch(() => {});
    };
    P.nachricht = m => {
      if (m.art === 'da') P.da = m.da; else if (m.art === 'felder') P.felder = m.f;
      else { const c = document.createElement('canvas'), b = c.width = m.q.width, h = c.height = m.q.height, g = c.getContext('2d', { willReadFrequently: true, alpha: false }); g.drawImage(m.q, 0, 0); m.q.close(); P.felder = Bewegungsfelder(g.getImageData(0, 0, b, h).data, b, P.kopf); }
      wecke();
    };
    P.bewegung = k => {                                                           // Bewegung zwischen Bild k-1 und k
      if (P.fluss[k] || !P.felder || k < 1) return P.fluss[k] || null; const { kb, kh } = P.kopf, l = kb * kh * 4;
      return P.fluss[k] = M.textur(P.felder.subarray((k - 1) * l, k * l), { halb: true, b: kb, h: kh });
    };
    P.stelle = x => { const a = P.spur.stellen; x = klemm(x, a[0], a[a.length - 1]); let l = 0, h = a.length - 1; while (h - l > 1) { const m = (l + h) >> 1; a[m] <= x ? l = m : h = m; } return { a: l, b: h, t: (x - a[l]) / (a[h] - a[l]) }; };
    const entpacke = (j, m) => bitte({ art: 'bild', form, j, ...(m < 1 && { b: Math.round(P.kopf.b * m), h: Math.round(P.kopf.h * m) }) });
    P.schaerfe = (...l) => { for (const j of l) { const b = P.bild[j]; if (!b.t || b.m === P.kopf.b || b.holt) continue; b.holt = true; entpacke(j, 1).then(q => hochladen.push(() => { b.holt = false; if (b.t && P.ruht) { M.frei(b.t); b.t = M.textur(q); b.m = q.width; } q.close(); }) && wecke(), () => { b.holt = false; }); } };   // im Stand die volle Auflösung nachlegen
    P.vorrat = (k, richtung) => {                                                 // nur Nachbarn entpacken, weit Entferntes wiederverwenden
      if (!P.kopf) return; const n = P.bild.length, wunsch = []; for (const d of [0, 1, -1, 2, 3, 4, -2, 5, 6, -3]) { const j = k + (richtung >= 0 ? d : 1 - d); if (j >= 0 && j < n) wunsch.push(j); }
      for (const j of wunsch) { const b = P.bild[j], [, o, l] = P.kopf.bilder[j]; if (!l || b.z || P.laufend >= 4 || P.da < o + l) continue; b.z = 1; P.laufend++;
        const m = P.mass; entpacke(j, m).then(q => { P.laufend--; hochladen.push(() => {
          let alt = null; const voll = P.bild.filter(c => c.t).length >= (hoch ? 13 : 16); if (voll) { let weit = -1; P.bild.forEach((c, i) => { if (c.t && Math.abs(i - P.jetzt) > weit) { weit = Math.abs(i - P.jetzt); alt = c; } }); }
          const a = performance.now(); if (alt && alt.m === q.width) b.t = M.ersetze(alt.t, q); else { if (alt) M.frei(alt.t); b.t = M.textur(q); } if (alt) { alt.t = null; alt.z = 0; } b.z = 2; b.m = q.width; q.close();
          if (m === 1 && P.lang.push(performance.now() - a) === 8) { if (P.lang.sort((x, y) => x - y)[4] > 4.5) P.mass = .62; P.lang = []; } }); wecke(); }, () => { P.laufend--; b.z = 0; }); }
    };
    P.naechstes = k => { for (let d = 0; d < P.bild.length; d++) { if (P.bild[k - d]?.t) return k - d; if (P.bild[k + d]?.t) return k + d; } return -1; };
    return P;
  }
  const pakete = {}; const paket = () => pakete[hoch ? 'hoch' : 'quer'] ||= Paket(hoch ? 'hoch' : 'quer');
  async function ladeFoto(n) { const f = hoch ? 'hoch' : 'quer', id = n + f; if (fotos[id]) return; fotos[id] = { b: null, t: null }; const [b, t] = await Promise.all([nochmal(() => holBild(`medien/${n}-${f}.webp`)), nochmal(() => holBild(`medien/${n}-tiefe.webp`))]); if (!b || !t) { fotos[id] = null; return; } fotos[id].t = await textur(t); fotos[id].b = await textur(b, { stufen: true }); fotos[id].x = hoch ? FOTO.ausschnitt[n] : [0, 1672]; wecke(); }
  const foto = n => { const f = fotos[n + (hoch ? 'hoch' : 'quer')]; return f && f.b ? f : null; };
  async function ladeAlles() {
    (window.requestIdleCallback || setTimeout)(() => M.wolkenbereit(), { timeout: 1500 }); FOTO = await nochmal(async () => (await hole('medien/fotos.json')).json()); hole('medien/orte.json').then(r => r.json()).then(l => { orteListe = l; }).catch(() => {});
    const erst = await nochmal(() => holBild('medien/erde-tag-klein.webp', { eilig: true })); if (erst) { tx.tag = await textur(erst, { stufen: true, rund: true }); bildSteht(); }
    nochmal(() => holBild('medien/erde-tag.webp', { eilig: true })).then(async b => { if (b) { const alt = tx.tag; tx.tag = await textur(b, { stufen: true, rund: true }); alt && M.frei(alt); bildSteht(); wecke(); } });
    nochmal(() => holBild(hoch ? 'medien/erde-nw-klein.webp' : 'medien/erde-nw.webp')).then(async b => { if (b) tx.nw = await textur(b, { stufen: true, rund: true }); });
    nochmal(() => holBild('medien/stadt-tag.webp', { vor: true })).then(async b => { if (b) { tx.stadt = await textur(b, { stufen: true }); wecke(); } });
    (async () => { const w = await nochmal(() => holBild('medien/oben-weit.webp')), o = await nochmal(() => holBild('medien/oben-orte.webp')), n = await nochmal(() => holBild('medien/oben-nah.webp')); if (w && o && n) { tx.oo = await textur(o); tx.on = await textur(n, { stufen: true }); tx.ow = await textur(w, { stufen: true }); wecke(); } paket().lade(); })();
    const [a, b] = await Promise.all([nochmal(() => holBild('medien/europa-tag.webp')), nochmal(() => holBild('medien/europa-nacht.webp'))]); if (a) tx.et = await textur(a, { stufen: true }); if (b) tx.en = await textur(b, { stufen: true });
    for (const n of ['cafe', 'handy', 'tisch']) await ladeFoto(n);
  }

  // ---------- Erde ----------
  const richtung = (lo, la) => { lo *= RAD; la *= RAD; const c = Math.cos(la); return [c * Math.cos(lo), c * Math.sin(lo), Math.sin(la)]; }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const NEIG = { quer: [2.75, 2.45, .0005961711366513234, -.3852712910632159], hoch: [3.3, 2.95, .0006079572863937362, -.38502377016453915] }, hoehe = {};
  for (const f in NEIG) hoehe[f] = spur([[0, Math.log(NEIG[f][0])], [10, Math.log(NEIG[f][1])], [34, Math.log(.42)], [54, Math.log(.036)], [74, Math.log(NEIG[f][2])]]);
  const quer4 = spur([[0, 0], [9, .13], [30, .955], [42, 1], [74, 1]]), dreh4 = spur([[0, 0], [30, 0], [74, 1]]), STADT = [10.5243, 52.2647], BS = richtung(...STADT);
  function erdlage(s, z, i, zurueck) {
    const f = hoch ? 'hoch' : 'quer', K = FL * fb, dx = Math.sin(z / 13) * W * .006, dy = Math.sin(z / 17) * Hs * .006;
    const start = { x: W * (hoch ? .93 : .845) + dx, y: Hs * (hoch ? .285 : .26) + dy, r: hoch ? Math.min(W * .56, Hs * .275) : Math.min(W * .305, Hs * .60) }, da = { x: W * .5, y: Hs * (hoch ? .50 : .53), r: hoch ? Math.min(W * .40, Hs * .30) : Hs * .35 };
    let p = da, an = true;
    if (!zurueck && s < 2.08) { const u = sanft(s, .36, 1.16); an = u < 1; p = { x: start.x + W * .05 * u, y: misch(start.y, -start.r * 1.28, u), r: start.r * (1 + .05 * u) }; }
    else if (!zurueck && s < 2.72) { const u = 1 - (1 - klemm((s - 2.08) / .62)) ** 3; p = { x: da.x, y: misch(-da.r * 1.35, da.y, u), r: da.r }; }
    else if (zurueck && s > 16.06) { const u = sanft(s, 16.06, 16.60); p = { x: misch(da.x, start.x, u), y: misch(da.y, start.y, u), r: misch(da.r, start.r, u) }; }
    const alt0 = Math.sqrt(1 + (K / p.r) ** 2) - 1, alt = Math.exp(misch(Math.log(alt0), hoehe[f](i), weich(i, 5, 34))), q = quer4(i), ab = 1 - weich(i, 2, 38);
    const lo0 = 13 - 25 * Math.sin(z * .0166), lo = misch(lo0, STADT[0], q), la = misch(27, STADT[1], q), C = richtung(lo, la).map(v => v * (1 + alt)), l = 1 + alt, V = C.map(v => -v / l), ost = [-Math.sin(lo * RAD), Math.cos(lo * RAD), 0], nord = kreuz(V.map(v => -v), ost), ne = -23.4 * RAD * (1 - q) * .55 - NEIG[f][3] * dreh4(i), c = Math.cos(ne), t = Math.sin(ne);
    const re = ost.map((v, k) => v * c + nord[k] * t), ob = nord.map((v, k) => v * c - ost[k] * t), so = weich(i, 4, 30);
    return { an, C, V, re, ob, S: richtung(misch(lo0 - 34, -122, so), misch(24, -6, so)), vx: (p.x - W / 2) / fb * ab, vy: (p.y - Hl / 2) / fh * ab, i, hell: 1 - weich(i, 5, 26), abend: i < 15 ? .5 * weich(i, 3, 17) / weich(15, 3, 17) * .5 / .5 : misch(.5, 1, weich(i, 15, 34)), europa: weich(i, 5, 17), wd: z * 1.6e-5 };
  }
  function aufKugel(L, n) { const v = [n[0] - L.C[0], n[1] - L.C[1], n[2] - L.C[2]], t = mal(v, L.V); return { x: W / 2 + (mal(v, L.re) / t * FL + L.vx) * fb, y: Hl / 2 - mal(v, L.ob) / t * FL * fb + L.vy * fh, vorn: mal(n, L.C) > 1 }; }

  // ---------- Stadt ----------
  const imBild = (u, v) => ({ x: W / 2 + (u - .5) * fb, y: Hl / 2 + (v - .5) * fh });
  function stadtlage(i) {                                                          // Bildpaar, Straßenebene und Weg an dieser Stelle
    const P = paket(); if (!P.kopf) return null; const e = P.stelle(i - 75), S = P.spur, nimm = (l, f) => { const a = S[l][e.a], b = S[l][e.b]; return a && b ? f(a, b) : a || b; };
    e.boden = nimm('boden', (a, b) => a.map((v, k) => misch(v, b[k], e.t))); e.punkt = nimm('punkt', (a, b) => [misch(a[0], b[0], e.t), misch(a[1], b[1], e.t)]); return e;
  }
  function aufKarte(e, x, y) { if (!e || !e.boden) return null; const H = e.H ||= RM.kehr(e.boden), [u, v, w] = RM.wende(H, x, y); const m = RM.wende(e.boden, u, v)[2]; return m * w > 0 ? imBild(u, v) : null; }
  function maleFlug(i, alpha, o = {}) {
    const P = paket(); if (!P.kopf || !P.leer) { if (P.kopf) P.leer = M.textur(new Uint16Array(4), { halb: true, b: 1, h: 1 }); return false; }
    const e = P.stelle(i - 75), k = e.t > .5 ? e.b : e.a; P.jetzt = k; P.vorrat(e.a, tempo); if (P.ruht && P.mass < 1) P.schaerfe(e.a, e.b);
    let a = P.bild[e.a].t, b = P.bild[e.b].t, f = P.bewegung(e.b), t = e.t; if (!a || !b || !f) { const n = a && t < .5 ? e.a : b && t >= .5 ? e.b : P.naechstes(k); if (n < 0) return false; a = b = P.bild[n].t; f = P.leer; t = 0; }
    M.flug({ fb: fb * dichte, fh: fh * dichte, zx: .5, zy: .5, zoom: 1, t, alpha, helle: 1, a, b, fluss: f, ...o }); return true;
  }

  // ---------- Stadt von oben: eine Lage ist { x, y: Café im Fenster, s: Punkte je Meter, w: Drehung } ----------
  function lageFlug(i) {                                                           // deckungsgleich mit den Anflugbildern: Bildmitte = Stadtmitte, 32° gedreht
    const f = hoch ? 'hoch' : 'quer', w = 32 * RAD, sk = fb / (hoch ? 1188.6 : 2113) * Math.exp(hoehe[f](74) - hoehe[f](Math.min(i, 74))), c = Math.cos(w), t = Math.sin(w);
    return { x: W / 2 + (563 * c - 391.8 * t) * sk, y: Hl / 2 + (563 * t + 391.8 * c) * sk, s: sk, w };
  }
  function zwischen(a, b, u) {                                                     // Drehstreckung um ihren Fixpunkt: fährt ohne Schlenker von Lage a nach Lage b
    const kb = b.s / a.s, kw = b.w - a.w, kx = kb * Math.cos(kw), ky = kb * Math.sin(kw), nx = 1 - kx, ny = -ky, n = nx * nx + ny * ny; if (n < 1e-5) return { x: misch(a.x, b.x, u), y: misch(a.y, b.y, u), s: a.s, w: a.w };
    const zx = b.x - kx * a.x + ky * a.y, zy = b.y - kx * a.y - ky * a.x, fx = (zx * nx + zy * ny) / n, fy = (zy * nx - zx * ny) / n, r = kb ** u, c = r * Math.cos(kw * u), t = r * Math.sin(kw * u), dx = a.x - fx, dy = a.y - fy;
    return { x: fx + c * dx - t * dy, y: fy + c * dy + t * dx, s: a.s * r, w: a.w + kw * u };
  }
  function lageDisplay(s) {                                                        // die Karte im Shout-Fenster, wie sie gerade auf dem Handy zu sehen ist
    const A = geraet.app.app; if (!displaykarte && A && A.karte) { const k = A.karte(); if (k && k[2] > 0) displaykarte = k; } const k = displaykarte || [195, 520, .92], z = rahmenBei(s); return { x: z.x + k[0] * z.m, y: z.y + k[1] * z.m, s: k[2] * z.m * 6.2 / Math.max(radius * 100, 26), w: 0 };
  }
  function lageShout() { const r = hoch ? Math.min(W * .40, Hs * .25) : Math.min(Hs * .36, W * .25); return { x: W * (hoch ? .5 : .67), y: Hs * (hoch ? .60 : .52), s: Math.min(r / (radius * 1000), hoch ? .85 : 1.25), w: 0 }; }
  function lageOben(s, i) { const B = lageShout(); if (s < 15.06) return zwischen(lageDisplay(s), B, sanft(s, 14.70, 15.06)); const u = sanft(s, 15.46, 15.82); return u > 0 ? zwischen(B, lageFlug(i), u) : B; }
  function lochOben(s, l) { if (s >= 15.06) return null; const ring = radius * 1000 * l.s, fern = Math.hypot(Math.max(l.x, W - l.x), Math.max(l.y, Hl - l.y)) + 24; return { r: ring * sanft(s, 14.68, 14.78) + (fern - ring) * sanft(s, 14.75, 15.05) ** 1.5, rand: 1 - weich(s, 14.96, 15.05) }; }
  function maleOben(l, alpha, o = {}) { if (!tx.ow) return false; const d = dichte; M.oben({ x: l.x * d, y: l.y * d, s: l.s * d, w: l.w, e: d, alpha, nah: tx.on, weit: tx.ow, orte: tx.oo, ...o }); return true; }

  const lochSpur = spur([[58, -.45], [61.5, -.18], [64, .10], [66.5, .34], [71, 1]]);
  function maleWolken(i, z) {                                                      // Wolkenschichten auf 6,4 und 3,4 km Ausschnittsbreite, wir fallen mitten hindurch
    if (i < 45 || i > 72) return; const g = Math.max(fb, fh), km = g / lageFlug(i).s / 1000;
    M.wolken({ x: Math.round(W * dichte) / 2, y: Math.round(Hl * dichte) / 2, km, zeit: z, deck: .30 * weich(i, 45, 50) + .58 * weich(i, 50, 57.5) + .12 * weich(i, 57, 60), loch: lochSpur(i), glut: weich(i, 51, 58) * (1 - .7 * weich(i, 60, 66)) });
  }

  // ---------- Fotos ----------
  const KERZE = { cafe: [268, 750, 90, .30], handy: [764, 668, 120, .34], tisch: [1172, 876, 110, .36] };
  const deckung = (f, fx, zoom = 1) => { const [x0, x1] = f.x, c = Math.max(W / (x1 - x0), Hl / 941) * zoom; return { c, tx: klemm(W / 2 - fx * c, W - x1 * c, -x0 * c), ty: (Hl - 941 * c) / 2 }; };
  function maleFoto(n, m, o) {                                                     // m: Foto -> Fenster (3x3)
    const f = foto(n); if (!f) return false; const zurueck = RM.kehr(m).map((v, k) => k % 3 < 2 ? v / dichte : v);
    M.foto({ zurueck, x0: f.x[0], x1: f.x[1], kx: 0, ky: 0, kz: 0, fx: .5, fy: .5, dof: 0, scharf: .5, d0: .5, helle: 1, alpha: 1, kerze: KERZE[n], bild: f.b, tief: f.t, ...o, tuer: o.tuer && o.tuer.map(v => v * dichte) }); return true;
  }
  const naheran = (f, fx, fy, zoom) => { const b = deckung(f, fx), x = fx * b.c + b.tx, y = fy * b.c + b.ty, c = b.c * zoom; return [c, 0, x - fx * c, 0, c, y - fy * c, 0, 0, 1]; };
  function handlage(s, k) {                                                       // vier Displayecken: erst wie im Foto, dann gerade und groß
    const f = foto('handy'), z = rahmenBei(s), E = FOTO.ecken, b = deckung(f || { x: hoch ? FOTO.ausschnitt.handy : [0, 1672] }, hoch ? 1291 : 836), A = E.map(([x, y]) => [x * b.c + b.tx, y * b.c + b.ty]), Z = [[z.x, z.y], [z.x + 390 * z.m, z.y], [z.x + 390 * z.m, z.y + 860 * z.m], [z.x, z.y + 860 * z.m]];
    const la = Math.log(860 * z.m / (534 * b.c)), u = Math.abs(la) < .02 ? k : (Math.exp(la * k) - 1) / (Math.exp(la) - 1), P = A.map((p, j) => [misch(p[0], Z[j][0], u), misch(p[1], Z[j][1], u)]);
    return { foto: M ? RM.vier(E, P) : null, css: vierCss(P) };
  }
  const vierM = window.Bildmaschine ? Bildmaschine.vier : null;
  const vierCss = P => { if (!vierM) return ''; const m = vierM([[0, 0], [390, 0], [390, 860], [0, 860]], P), t = m[8]; return `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, t, 0, m[2], m[5], 0, t].map(v => (v / t).toFixed(7)).join()})`; };

  // ---------- Tür zum Café ----------
  const TUER = { quer: { x: .7015, y: .5415, b: .0370, h: .1340, schild: .335 }, hoch: { x: .5935, y: .4285, b: .0405, h: .0570, schild: .345 } };
  const tuer = {
    ort() { const t = TUER[hoch ? 'hoch' : 'quer'], m = imBild(t.x, t.y), o = imBild(t.x, t.schild).y, b = Math.max(280, t.b * fb * 3.4), u = Math.min(m.y + t.h * fh + (hoch ? 186 : 112), Hs - 16); tuer.m = m; tuer.b = t.b * fb; tuer.h = t.h * fh; setze(eintritt, 'width', Math.round(b) + 'px'); setze(eintritt, 'height', Math.round(u - o) + 'px'); tuer.knopf = { x: m.x, y: u - 49, b: eintritt.firstElementChild.offsetWidth / 2, h: 29 }; tuer.css = `translate3d(${Math.round(m.x - b / 2)}px,${Math.round(o)}px,0)`; }
  };

  // ---------- Begleiter: Knopf und GPS sind dasselbe Element ----------
  const N = 96, kreis = [], nadel = [], pille = { b: 122 };
  (() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), lies = (d, ziel, f) => { p.setAttribute('d', d); const l = p.getTotalLength(); for (let k = 0; k < N; k++) { const q = p.getPointAtLength(l * k / N); ziel.push(f(q)); } };
    lies('M0-31A31 31 0 0 0 0 31A31 31 0 0 0 0-31Z', kreis, q => [q.x, q.y]); lies('M100 10C50 10 10 50 10 100c0 68 90 155 90 155s90-87 90-155c0-50-40-90-90-90Z', nadel, q => [(q.x - 100) * .19, (q.y - 132.5) * .19]); })();
  let formAlt = ''; const farbe = (a, b, t) => `rgb(${a.map((v, k) => Math.round(misch(v, b[k], t))).join()})`;
  function form(m, voll) {                                                         // m: 0 Knopf, .5 Kreis, 1 GPS. voll: 1 = gemalte Fläche statt Glas
    m = Math.round(m * 500) / 500; const c = Math.max(voll, weich(m, .46, .62)).toFixed(3), id = m + '|' + c; if (id === formAlt) return; formAlt = id; pille.b = misch(122, 31, sanft(m, 0, .5));
    let d = ''; if (m <= .5) { const b = (pille.b - 31).toFixed(1); d = `M-${b}-31A31 31 0 0 0-${b} 31H${b}A31 31 0 0 0 ${b}-31`; } else { const t = weich(m, .5, 1); for (let k = 0; k < N; k++) d += (k ? 'L' : 'M') + misch(kreis[k][0], nadel[k][0], t).toFixed(1) + ' ' + misch(kreis[k][1], nadel[k][1], t).toFixed(1); }
    begForm.setAttribute('d', d + 'Z'); begAuge.setAttribute('r', (7.4 * weich(m, .62, .95)).toFixed(2)); begAuge.setAttribute('cy', ((98 - 132.5) * .19 * weich(m, .5, 1)).toFixed(2)); setze(begForm, 'opacity', c);
    begFarbe[0].style.stopColor = farbe([38, 48, 92], [179, 160, 255], m); begFarbe[1].style.stopColor = farbe([15, 21, 44], [69, 187, 235], m);
    setze(begSchrift, 'opacity', (1 - klemm(m / .22)).toFixed(3)); beg.classList.toggle('klein', m > .5);
  }
  const bogen = (p, q, t, hub) => ({ x: misch(p.x, q.x, t), y: misch(p.y, q.y, t) - Math.sin(Math.PI * t) * hub });
  function laufsteg(u) {                                                          // über Zeile 1 nach rechts, Zeile 2 zurück, Zeile 3 wieder nach rechts
    const z = zeilen, g = hoch ? .8 : 1.15, r = (k, t) => ({ x: misch(z[k].x0 + 14 * g, z[k].x1 - 14 * g, t), y: z[k].y }); u = klemm(u) * 3;
    const k = Math.min(2, Math.floor(u)), t = u - k, w = klemm(t / .8), a = r(k, k === 1 ? 1 - w : w); if (k < 2 && t > .8) { const n = r(k + 1, k === 0 ? 1 : 0), h = (t - .8) / .2; return { ...bogen(a, n, h, 18 * g), k: h > .5 ? k + 1 : k, g }; } return { ...a, k, g };
  }
  function begleite(s, z, i, L, e, ueber, oben) {
    let p, m = 1, g = 1, gehen = 0, dock = 0, tip = 1, dreh = 0; const bs = L ? aufKugel(L, BS) : null, weg = e && e.punkt ? imBild(e.punkt[0], e.punkt[1]) : bs, heldY = { x: platz.held.x, y: platz.held.y + wort.held.y };
    if (s < 1.24) { const u = sanft(s, .64, 1.22), a = laufsteg(0); m = sanft(s, .44, 1.02); p = bogen(heldY, a, u, 60); g = misch(1, a.g, u); tip = weich(m, .5, 1); gehen = weich(s, 1.0, 1.2); }
    else if (s < 2.08) { p = laufsteg((s - 1.24) / .80); g = p.g; gehen = 1; }
    else if (s < 3.78) { const a = laufsteg(1), u = sanft(s, 2.16, 2.80); p = bogen(a, bs || a, u, hoch ? 40 : 90); g = misch(a.g, hoch ? 1 : 1.15, u); gehen = 1 - weich(s, 2.5, 2.8); }
    else if (s < 5.96) { const u = sanft(i, 75, 92), mitte = bs || { x: W * .5, y: Hs * .5 }; p = weg ? punktMisch(mitte, weg, u) : mitte; g = misch(hoch ? 1 : 1.15, hoch ? .92 : 1.05, u); gehen = weich(i, 72, 84); }
    else if (s < 6.48) { const u = sanft(s, 5.96, 6.42); p = bogen(weg || platz.dock, platz.dock, u, 40); g = misch(hoch ? .92 : 1.05, .8, u); tip = 1 - u; dock = weich(s, 6.36, 6.48); gehen = 1 - weich(s, 5.96, 6.10); }
    else if (s < 14.98) { p = platz.dock; g = .8; dock = 1; tip = 0; }
    else if (s < 16.02) { const u = sanft(s, 14.98, 15.22), q = klemm((s - 15.40) / .24), ziel = oben && bs ? punktMisch(bs, oben, weich(i, 58, 66)) : oben || bs || platz.dock; p = bogen(platz.dock, ziel, u, -30); g = misch(.8, hoch ? 1 : 1.15, u); dock = 1 - weich(s, 14.98, 15.08); tip = u; if (q > 0 && q < 1) { p.y -= Math.sin(Math.PI * q) * (hoch ? 88 : 120); g *= 1 + .22 * Math.sin(Math.PI * q); dreh = Math.sin(2 * Math.PI * q) * 13; gehen = Math.sin(Math.PI * q); } }
    else { const u = sanft(s, 16.02, 16.40), E = { x: platz.ende.x, y: platz.ende.y - ueber }; m = 1 - sanft(s, 16.06, 16.44); p = bogen(bs || E, E, u, 50); g = misch(hoch ? 1 : 1.15, 1, u); tip = weich(m, .5, 1);
      if (ueber > 0) { const w = 1 - weich(E.y, platz.dock.y + 6, platz.dock.y + 130); p = punktMisch(E, platz.dock, w); if (w >= 1) p = platz.dock; m = sanft(w, .05, .95); g = misch(1, .8, w); tip = 0; dock = weich(w, .85, 1); } }
    const voll = glasAn ? Math.max(klemm(ueber / 24), 1 - klemm((performance.now() - bildSeit - 420) / 260)) : 1; form(m, voll); const takt = Math.sin((s * Hs) * Math.PI / 26), ho = gehen * Math.abs(takt) * 2.2 * g, y = p.y - 23.3 * g * tip - ho;
    setze(beg, 'transform', `translate3d(${p.x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${g.toFixed(3)})${dreh ? ` rotate(${dreh.toFixed(1)}deg)` : ''}`);
    setze(beg, '--gehen', gehen.toFixed(2)); setze(beg, '--schritt', gehen ? (takt * 3.2).toFixed(1) + 'px' : '0px'); setze(beg, '--dock', dock.toFixed(2)); return { p, k: p.k, dock, glas: { x: p.x, y, b: pille.b * g, h: 31 * g, alpha: (1 - voll) * (1 - weich(m, .52, .66)) } };
  }

  // ---------- Glas: Knöpfe und Leisten brechen das Bild, das wirklich dahinter liegt ----------
  let glasAn = !!(M && !M.weg), kapitelAn = -1; const griff = new Map();
  for (const e of [knopfMenue, knopfKonto, beg, eintritt]) { const g = { ziel: 0, wert: 0 }; griff.set(e, g); const auf = v => { g.ziel = v; gemalt = 0; wecke(); }; let drauf = 0; e.addEventListener('pointerenter', v => { drauf = v.pointerType === 'mouse' ? 1 : 0; auf(drauf); }); e.addEventListener('pointerleave', () => { drauf = 0; auf(0); }); e.addEventListener('pointerdown', () => auf(-1)); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => auf(drauf)); }
  function griffe(dt) { let l = false; for (const g of griff.values()) { const d = g.ziel - g.wert; if (Math.abs(d) < .01) { g.wert = g.ziel; continue; } g.wert += d * (1 - Math.exp(-dt / 65)); l = true; } return l; }
  function glaeser(s, i, B, ueber, ar, tu, veil) {
    const l = [], d = dichte, n = s > 2.7 && s < 16.42 ? weich(i, 8, 20) : 0, da = (1 - klemm(ueber / 24)) * (hoch ? 1 - veil : 1), klar = [misch(1, .13, n), misch(1, .18, n), misch(1, .38, n), misch(.16, .34, n)], voll = [.40, .27, .96, .76], voll2 = [.08, .47, .90, .76], tinte = [.125, .165, .33, .80], tinte2 = [.05, .07, .16, .84], rosa = [.957, .50, .404, .88], rosa2 = [.93, .40, .42, .88];
    const dazu = (g, k, alpha, ton, o = {}) => { if (!k || alpha < .004) return; const w = o.griff ? griff.get(o.griff).wert : 0, z = 1 + (w > 0 ? .035 : .06) * w, h = Math.max(w, 0) * .12, f = t => [t[0] + (1 - t[0]) * h, t[1] + (1 - t[1]) * h, t[2] + (1 - t[2]) * h, t[3]]; l.push({ g, x: k.x * d, y: k.y * d, b: k.b * z * d, h: k.h * z * d, r: k.h * z * d, alpha, ton: f(ton), ton2: o.ton2 && f(o.ton2), neu: o.neu, brechung: o.brechung, woelbung: o.woelbung, streuung: (o.streuung ?? 1.1) + Math.log2(d), schatten: (o.schatten ?? .20) * misch(.42, 1, n) }); };
    dazu('kopf', kisten.menue, da, klar, { griff: knopfMenue }); dazu('kopf', kisten.konto, da, klar, { griff: knopfKonto }); dazu('kopf', { ...platz.dock, b: 22, h: 22 }, da * B.dock, klar, { griff: beg });
    if (kisten.kapitel) { dazu('kopf', kisten.kapitel, da, klar); let q = 0; for (let k = 1; k < KAPITEL.length; k++) q += weich(s, KAPITEL[k] - .12, KAPITEL[k] + .12); const a = Math.floor(q), u = q - a, x = kisten.punkte[a], y = kisten.punkte[Math.min(a + 1, KAPITEL.length - 1)], an = weich(s, 4.24, 4.44) * (1 - weich(s, 15.5, 15.7)), dehn = 1 + .16 * Math.sin(Math.PI * u); dazu('kopf', { x: misch(x.x, y.x, u), y: x.y, b: misch(x.b, y.b, u) * dehn, h: x.h - 1 }, da * an, [.62, .74, 1, .26], { neu: true, brechung: .8, schatten: .12 });
      const nr = an > .5 ? Math.round(q) : -1; if (nr !== kapitelAn) { kapitelAn = nr; kapitelKnopf.forEach((b, k) => { b.classList.toggle('an', k === nr); k === nr ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); } }
    dazu('knopf', B.glas, B.glas.alpha, tinte, { ton2: tinte2, griff: beg, brechung: .8, streuung: .8, schatten: .30 });
    if (ar > .004) { dazu('arten', kisten.arten, ar, [.09, .13, .30, .44], { schatten: .26 }); dazu('arten', { x: linseX, y: kisten.arten.y, b: linse, h: kisten.arten.h - 5 }, ar, voll, { ton2: voll2, neu: true, brechung: .85, schatten: .16 }); }
    if (tu > .004) dazu('tuer', tuer.knopf, tu, rosa, { ton2: rosa2, griff: eintritt, brechung: .8, streuung: .8, schatten: .34 });
    if (l.length && !window.r7?.ohneGlas) M.glas(l, d);
  }
  let linse = 60, linseX = 0;

  // ---------- Ein Bild der Geschichte ----------
  let orteListe = null, PLATZ = { cafe: [538, -261.8] }, tempo = 1, orteDa = false, artAn = -1, dunkel = null, fest = null;
  const fenster = (s, [a, b, c, d]) => ({ ein: weich(s, a, b), aus: weich(s, c, d) });
  function lichterBauen(P) { if (orteDa || !P.spur) return; orteDa = true; PLATZ = { ...P.spur.orte }; PLATZ.cafe = P.spur.orte.cafe; for (const n of Object.keys(PLATZ)) if (n.startsWith('kat')) { const k = +n[3], e = document.createElement('i'), r = document.createElement('b'), w = document.createElement('span'); w.innerHTML = `<i class="material-icons">${ZEICHEN[k][0]}</i>${ZEICHEN[k][1]}`; lichter.append(e, r, w); licht.push({ n, e, r, w, xy: PLATZ[n], k }); } }
  const SAETZE = lichter.dataset.worte.split('|'), ZEICHEN = ['local_bar', 'theater_comedy', 'restaurant', 'school', 'sports_soccer', 'nightlife', 'park'].map((z, k) => [z, SAETZE[k]]), ruck = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const licht = [], GRUSS = [...$('p', botschaft).textContent];

  let faehrt = false;
  function zeichne(s, z, ueber) {
    if (faehrt !== s > .22) wurzel.classList.toggle('faehrt', faehrt = !faehrt);                                  // Hinweise nur ganz oben, nie über der Reise
    glasAn = !!(M && !M.weg); const zurueck = s > 14.6, i = zurueck ? heim(s) : glasAn || s < 4 ? hin(s) : s < 6.6 ? 141 : 187, P = paket(); if (P.kopf) lichterBauen(P);   // ohne Grafik steht die Kamera an zwei festen Orten
    const L = i < 75 ? erdlage(s, z, Math.min(i, 74), zurueck) : null, e = !zurueck && i > 44 && s < 7.9 ? stadtlage(i) : null, oben = zurueck && s > 14.66 && i > 57 ? lageOben(s, i) : null, loch = oben ? lochOben(s, oben) : null;
    const veil = weich(s, 4.20, 4.50) * (1 - weich(s, 15.50, 15.76)) * (hoch ? 1 : 1 - .2 * weich(s, 6.5, 6.8) * (1 - weich(s, 7.7, 7.95)));
    const ar = zurueck ? 0 : weich(s, 4.44, 4.60) * (1 - weich(s, 6.42, 6.58)), tu = zurueck ? 0 : weich(s, 6.86, 7.02) * (1 - weich(s, 7.36, 7.44)), x = i - 75;
    // --- Worte ---
    for (const n in wort) { const w = wort[n], { ein, aus } = fenster(s, WORTE[n]), rand = w.oben + w.mitte - ueber, a = ein * (1 - aus) * (n === 'ende' && !hoch ? weich(rand, 62, 118) : 1); w.y = n === 'held' ? -Math.min(s, 1.45) * Hs * (hoch ? .42 : .34) : (1 - ein) * 28 - aus * 24; if (n === 'ende') w.y = (1 - ein) * 40;
      setze(w.e, 'opacity', a.toFixed(3)); if (a > .001 || w.an) setze(w.e, 'transform', `translate3d(0,${(w.y + w.mitte).toFixed(1)}px,0)`); w.an = a > .001; }
    // --- Kategorien: Band unter einer festen Linse ---
    setze(arten, 'opacity', ar.toFixed(3)); setze(arten, 'visibility', ar > .01 ? 'visible' : 'hidden');
    if (ar > .002 && P.spur) { const h = [...P.spur.kat, 74], j = h.reduce((n, v, k) => x > v - 4 ? k : n, 0); let q = 0; for (let k = 1; k < 8; k++) q += weich(x, h[k] - 5.3, h[k] - 2.7); const l = Math.floor(q), r = Math.min(7, l + 1), c = misch(artMitte[l], artMitte[r], q - l); linse = misch(artBreit[l], artBreit[r], q - l); const frei = 2 * kisten.arten.b - artenBand.breite, x0 = frei > 0 ? frei / 2 : klemm(kisten.arten.b - c, frei, 0); linseX = kisten.arten.x - kisten.arten.b + x0 + c; setze(artenBand, 'transform', `translate3d(${x0.toFixed(1)}px,0,0)`); if (j !== artAn) { artAn = j; art.forEach((b, k) => { b.classList.toggle('an', k === j); }); } }
    // --- Leinwand ---
    if (glasAn) {
      if (i < 68.5 || !tx.ow) M.erde({ zeit: z, abend: L ? L.abend : 1, kugel: L && L.an && i < 68.5, fb: fb * dichte, fh: fh * dichte, vx: L ? L.vx : 0, vy: L ? L.vy : 0, fl: FL, europa: L ? L.europa : 0, wd: L ? L.wd : 0, hell: L ? L.hell : 0, bel: 1.55, i, C: L ? L.C : [2, 0, 0], V: L ? L.V : [-1, 0, 0], re: L ? L.re : [0, 1, 0], ob: L ? L.ob : [0, 0, 1], S: L ? L.S : [1, 0, 0] }, tx);
      if (!zurueck) {
        const st = weich(s, .42, 1.14) * (1 - sanft(s, 2.10, 2.66)); if (st > .002 && tx.stadt) { const hb = Hs * (hoch ? .50 : .54), k = Math.max(W / 2400, hb / 890) * (1.04 + .05 * klemm((s - .6) / 1.6)); M.tafel({ x: (W - 2400 * k) * .46 * dichte, y: (Hl - hb + (1 - st) * hb * 1.03) * dichte, b: 2400 * k * dichte, h: 890 * k * dichte, alpha: 1, bild: tx.stadt }); }
        if (i >= 48 && s < 7.86) {
          const u = klemm((s - 7.40) / .44), w = u * u * (3 - 2 * u); let o = {};
          if (u > 0) { const zoom = Math.exp(Math.log(5.6) * w), D = TUER[hoch ? 'hoch' : 'quer'], hier = punktMisch(tuer.m, { x: W / 2, y: Hl / 2 }, w); tuer.jetzt = hier; tuer.zoom = zoom; const ux = (hier.x - W / 2) / fb + .5, uy = (hier.y - Hl / 2) / fh + .5; o = { zoom, zx: zoom > 1.002 ? (D.x * zoom - ux) / (zoom - 1) : D.x, zy: zoom > 1.002 ? (D.y * zoom - uy) / (zoom - 1) : D.y }; } else tuer.jetzt = null;
          const ok = i >= 75 && maleFlug(i, 1, o), a = weich(i, 57.5, 61.5); if (i < 75 && P.kopf) { P.jetzt = P.stelle(0).a; P.vorrat(P.jetzt, 1); } if (a > 0 && (!ok || i < 77)) maleOben(i > 75 && !ok ? zwischen(lageFlug(74), { x: W * .55, y: Hl * .52, s: 1.5, w: 32 * RAD }, weich(i, 75, 187)) : lageFlug(i), a * (ok ? 1 - weich(i, 75, 77) : 1)); maleWolken(i, z);
        }
        maleFotos(s, z, false);
      } else {
        if (s < 15.06) { maleFotos(s, z, true); } const a = weich(i, 57.5, 61.5);
        if (oben && a > .001) { const ring = radius * 1000, d = dichte; maleOben(oben, a, { loch: loch && [oben.x * d, oben.y * d, loch.r * d, loch.rand], ring, kraft: 1 - weich(s, 15.52, 15.72), welle: ring * 1.08 * sanft(s, 15.00, 15.36), schub: weich(s, 15.00, 15.05) * (1 - weich(s, 15.36, 15.48)) }); }
        if (s > 15.4) maleWolken(i, z);
      }
      if (!hoch && veil > .003) M.schleier(veil);
    } else ersatz(s);
    setze(schleier, 'opacity', hoch || !glasAn ? veil.toFixed(3) : '0'); if (hoch) { let k = 0; while (k < satzSpur.length - 1 && s > satzSpur[k + 1].von) k++; const a = satzSpur[k], b = satzSpur[k + 1]; setze(schleier, 'transform', `translate3d(0,${(b ? misch(a.h, b.h, weich(s, a.bis - .12, b.von + .04)) : a.h).toFixed(1)}px,0)`); } else setze(schleier, 'transform', 'none');
    const B = begleite(s, z, i, L, e, ueber, oben); gruende.forEach((g, k) => setze(g, 'opacity', (.26 + .74 * weich(s, 1.22 + k * .27, 1.34 + k * .27)).toFixed(3)));
    if (glasAn) glaeser(s, i, B, ueber, ar, tu, veil);
    const cg = !glasAn || performance.now() - bildSeit < 420 || ueber > 2 || hoch && veil > .5; if (cg !== cssglas) { cssglas = cg; wurzel.classList.toggle('cssglas', cg); }
    // --- Schild und Tür ---
    setze(eintritt, 'opacity', tu.toFixed(3)); setze(eintritt, 'visibility', tu > .01 ? 'visible' : 'hidden'); if (tuer.css) setze(eintritt, 'transform', tuer.css); if (eintritt.inert !== tu < .5) eintritt.inert = tu < .5;
    // --- Im Vorbeigehen: das Haus leuchtet auf, ein Ring läuft los, das Schild springt hoch ---
    for (const l of licht) { const d = P.spur ? x - P.spur.kat[l.k] : 99, q = e && s < 6.6 && d > -5 && d < 9 ? aufKarte(e, l.xy[0], l.xy[1]) : null, a = q ? weich(d, -4.5, -.6) * (1 - weich(d, 5, 9)) : 0, r = klemm((d + .8) / 5), k = q ? ruck((d + .4) / 2.4) * (1 - weich(d, 5.6, 8.4)) : 0;
      setze(l.e, 'opacity', a.toFixed(3)); setze(l.r, 'opacity', q && r > 0 ? ((1 - r) * .9).toFixed(3) : '0'); setze(l.w, 'opacity', klemm(k * 1.6).toFixed(3)); if (!q) continue; const o = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0)`;
      setze(l.e, 'transform', `${o} scale(${((hoch ? 1.5 : 2.1) * (1 + .5 * Math.exp(-d * d * .5))).toFixed(3)})`); setze(l.r, 'transform', `${o} scale(${(.3 + 2.6 * r).toFixed(3)})`); const b = l.w.breite ||= l.w.offsetWidth; setze(l.w, 'transform', `translate3d(${(klemm(q.x, b / 2 + 14, W - b / 2 - 14) - b / 2).toFixed(1)}px,${(q.y - 84).toFixed(1)}px,0) scale(${k.toFixed(3)})`); }
    // --- Tür auf: Stimmen aus dem Café kommen uns entgegen ---
    { const h = tuer.jetzt || tuer.m, dr = weich(s, 7.24, 7.29) * (1 - weich(s, 7.31, 7.37)); setze(eintritt, '--druck', (1 - .06 * dr).toFixed(3)); blasen.forEach((b, k) => { const t = zurueck || !h ? 0 : klemm((s - 7.27 - k * .035) / .50), a = t > 0 && t < 1 ? weich(t, 0, .16) * (1 - weich(t, .66, 1)) : 0; setze(b, 'opacity', a.toFixed(3)); if (a > .002) { const [vx, vy] = (hoch ? FLUGH : FLUG)[k], w = t ** (hoch ? 1.1 : 1.5); setze(b, 'transform', `translate3d(${(h.x + vx * w * Math.min(W * .5, 640)).toFixed(1)}px,${(h.y + vy * w * Hl * .46).toFixed(1)}px,0) translate(-50%,-50%) scale(${((.22 + 1.25 * w + .25 * ruck(t * 3)) * (hoch ? .74 : 1)).toFixed(3)})`); } }); }
    ruf(s, i, oben);
    // --- Handy ---
    handy(s, z, oben, loch);
    const d = glasAn ? i > 13 && s > 2.7 && s < 16.24 : s >= 4 && s < 15.9; if (d !== dunkel) { dunkel = d; wurzel.classList.toggle('dunkel', d); }
    const fe = ueber > Hs * .5; if (fe !== fest) { fest = fe; wurzel.classList.toggle('unten', fe); }
    return L && L.an && i < 40 ? 16 : s > 7.8 && s < 14.9 ? 33 : 0;                // Was bewegt sich von selbst?
  }
  let cssglas = null; const FLUG = [[-.82, -.52], [.78, -.40], [-.62, .30], [.66, .46], [.06, -.86]], FLUGH = [[-.30, -.42], [.26, -.02], [-.34, .36], [.30, .74], [.04, -.80]];
  // Shout: die Nachricht fliegt aus dem Handy, dann ploppt im Umkreis ein Haus nach dem anderen auf
  let hausWahl = '', hausListe = []; const haus = [];
  function hausSuche(ring, sk) { const id = Math.round(ring) + '|' + hoch; if (id === hausWahl || !orteListe) return; hausWahl = id; const weg = (hoch ? 40 : 56) / sk; hausListe = []; for (const [a, b] of orteListe) { const d = Math.hypot(a, b); if (d < weg * .9 || d > ring * .97 || hausListe.length > 33 || hausListe.some(h => Math.hypot(a - h.a, b - h.b) < weg)) continue; hausListe.push({ a, b, d }); }
    while (haus.length < hausListe.length) { const e = document.createElement('i'); e.innerHTML = '<svg><use href="#z-haus"/></svg><b></b>'; haeuser.append(e); haus.push({ e, b: e.lastChild }); } haus.forEach((h, k) => { if (k >= hausListe.length) setze(h.e, 'opacity', '0'); }); }
  function ruf(s, i, l) {
    const f = rahmenBei(s), t = klemm((s - 14.56) / .44), von = ZIEL.shout ? { x: f.x + ZIEL.shout[0] * f.m, y: f.y + ZIEL.shout[1] * f.m } : { x: W / 2, y: Hs * .8 }, a = t > 0 && s < 15.12 ? weich(t, 0, .14) * (1 - weich(s, 15.00, 15.10)) : 0; setze(botschaft, 'opacity', a.toFixed(3)); setze(botschaft, 'visibility', a > .002 ? 'visible' : 'hidden');
    if (a > .002) { const u = sanft(t, 0, .82), z = l || { x: W / 2, y: Hs * .6 }, p = bogen(von, { x: z.x, y: z.y - (hoch ? 8 : 0) }, u, hoch ? 60 : 110); setze(botschaft, 'transform', `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-50%) scale(${((.36 + .74 * ruck(t / .8) + 1.1 * weich(s, 15.00, 15.10)) * (hoch ? .86 : 1)).toFixed(3)})`); }
    const da = l && s > 14.98 && s < 15.86; setze(haeuser, 'visibility', da ? 'visible' : 'hidden'); if (!da) return; const ring = radius * 1000, weg = 1 - weich(s, 15.62, 15.80), c = Math.cos(l.w), n = Math.sin(l.w); hausSuche(ring, lageShout().s);
    hausListe.forEach((h, k) => { const q = klemm((s - 15.01 - .29 * h.d / ring) / .085), g = ruck(q), H = haus[k]; setze(H.e, 'opacity', (klemm(q * 3) * weg).toFixed(3)); if (q > 0) { setze(H.e, 'transform', `translate3d(${(l.x + (h.a * c + h.b * n) * l.s).toFixed(1)}px,${(l.y + (h.a * n - h.b * c) * l.s).toFixed(1)}px,0) scale(${(g * misch(.6, 1, weg)).toFixed(3)})`); setze(H.b, 'transform', `scale(${ruck(klemm((s - 15.06 - .29 * h.d / ring) / .07)).toFixed(3)})`); } });
  }
  // Der Daumen: kommt von unten rechts, drückt genau auf den Knopf der App und geht wieder
  const ZIEL = {}; function zielMessen(n) { const [k, q] = n === 'karte' ? ['bestellen', '#mobile-checkout'] : ['shout', '[data-blick=shout] .purchase-confirm'], d = geraet[n].f.contentDocument, e = d && d.querySelector(q), r = e && e.getBoundingClientRect(); if (r && r.width) ZIEL[k] = [r.x + r.width * .60, r.y + r.height * .54]; }
  function zeigeDaumen(s) {
    let z = null, an = 0, dr = 0; if (s > 12.66 && s < 13.2) { z = ZIEL.bestellen; an = sanft(s, 12.70, 12.87) * (1 - sanft(s, 12.98, 13.14)); dr = weich(s, 12.87, 12.90) * (1 - weich(s, 12.93, 12.97)); } else if (s > 14.3 && s < 14.8) { z = ZIEL.shout; an = sanft(s, 14.34, 14.50) * (1 - sanft(s, 14.60, 14.74)); dr = weich(s, 14.50, 14.53) * (1 - weich(s, 14.56, 14.60)); }
    const da = z && an > .002; setze(daumen, 'visibility', da ? 'visible' : 'hidden'); if (!da) return; const f = rahmenBei(s), m = f.m, q = 1 - an; setze(daumen, 'transform', `translate3d(${(f.x + z[0] * m + q * 330 * m).toFixed(1)}px,${(f.y + z[1] * m + q * 460 * m).toFixed(1)}px,0) rotate(${(-34 + 16 * q).toFixed(1)}deg) scale(${(m * (1.04 - .05 * dr)).toFixed(3)})`);
  }
  function maleFotos(s, z, rueck) {
    const atem = Math.sin(z * .55) * .5, handA = weich(s, 8.42, 8.60), handB = weich(s, 12.10, 12.28);
    if (!FOTO && s > 8.42) { dunkelgrund(z); return; }                              // mitten in der Fahrt gelandet, die Fotoliste lädt noch
    if (s > 7.38 && s < 8.62) { const f = foto('cafe'), u = klemm((s - 7.40) / .44), w = u * u * (3 - 2 * u), v = klemm((s - 7.40) / 1.2);
      if (f) { const fx = hoch ? 1130 : 1180, fy = 440, m = naheran(f, fx, fy, 1.02 + .20 * v); let o = { kx: .004 * atem, kz: .05 + .05 * v, fx: fx / 1672, fy: fy / 941, d0: .2, helle: 1.22, zeit: z };
        if (u < 1) { const h = tuer.jetzt || tuer.m, zo = tuer.zoom || 1, zu = 1 + 1.75 * w * w, hb = tuer.b * zo * zu, hh = tuer.h * zo * zu, x0 = Math.max(0, h.x - hb), x1 = Math.min(W, h.x + hb), y0 = Math.max(0, h.y - hh), y1 = Math.min(Hl, h.y + hh), c1 = m[0];   // das Foto deckt immer die ganze sichtbare Tür
          const c = Math.max(Math.exp(misch(Math.log(tuer.h * 2.3 / 941), Math.log(c1), w)), (x1 - x0) / (f.x[1] - f.x[0]) * 1.03, (y1 - y0) / 941 * 1.03), tx0 = klemm(misch(h.x, fx * c1 + m[2], w) - fx * c, x1 - f.x[1] * c, x0 - f.x[0] * c), ty0 = klemm(misch(h.y, fy * c1 + m[5], w) - fy * c, y1 - 941 * c, y0); m.splice(0, 9, c, 0, tx0, 0, c, ty0, 0, 0, 1); o = { ...o, alpha: weich(u, .02, .24), tuer: [h.x, h.y, hb, hh] }; } maleFoto('cafe', m, o); }
      else if (s > 7.84) dunkelgrund(z); }
    if (s > 8.42 && s < 10.90) { const k = sanft(s, 8.46, 8.92), h = handlage(s, k); if (!maleFoto('handy', h.foto, { kx: .010 * atem, d0: .56, scharf: .52, tiefe: .16, dof: 1 + 6 * k, helle: 1.06, alpha: handA, zeit: z }) && handA >= 1) dunkelgrund(z); }
    if (s > 10.62 && s < 11.26) { const v = klemm((s - 10.62) / .64), f = foto('cafe'), w = v * v * (3 - 2 * v); if (f) maleFoto('cafe', naheran(f, misch(1010, 905, w), 452, Math.exp(1.05 * v * v + .06)), { kx: .03 * (.5 - v), kz: .05 + .30 * v * v, fx: .56, fy: .48, d0: .12, helle: 1.22, dof: 7 * weich(v, .55, 1), alpha: weich(s, 10.66, 10.86), zeit: z }); }
    if (s > 11.02 && s < 12.30) { const v = klemm((s - 11.02) / 1.0), t = sanft(s, 11.86, 12.26), um = Math.cos(Math.PI * klemm((s - 11.02) / .98)), f = foto('tisch'); if (f) maleFoto('tisch', naheran(f, misch(1062, 1330, t), misch(330, 820, t), 1.02 + .12 * v + .95 * t), { kx: .030 * um + .003 * atem, kz: .05 * v, fx: .628, fy: .40, d0: misch(.40, .55, t), scharf: misch(.40, .55, t), tiefe: .12, dof: 2.2 + 3 * t, helle: 1.10, alpha: weich(s, 11.04, 11.24), zeit: z }); }
    if (s > 12.10) { const k = misch(.84, 1, sanft(s, 12.10, 12.36)), h = handlage(s, k); if (!maleFoto('handy', h.foto, { kx: .010 * atem, d0: .56, scharf: .52, tiefe: .16, dof: 1 + 6 * k, helle: 1.06, alpha: handB, zeit: z }) && handB >= 1) dunkelgrund(z); }
  }
  let vorwaermen = 30;
  // Tippflächen: liegen genau über den Stellen der App, die man ausprobieren kann
  const tasten = $('.tasten'), taste = {}, STELLEN = { hallo: '[data-blick=chat] .place-composer', annehmen: '[data-blick=leute] .place-person-friend.is-incoming', ablehnen: '[data-blick=leute] .place-person-decline', radius: '[data-blick=shout] .regler' }; let tastenAn = ''; for (const e of $$('[data-taste]', tasten)) taste[e.dataset.taste] = e;
  function tastenLegen() { const d = geraet.app.f.contentDocument; if (d) for (const n in STELLEN) { const e = d.querySelector(STELLEN[n]), r = e && e.getBoundingClientRect(); if (r) Object.assign(taste[n].style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' }); } }
  const dunkelgrund = z => M.erde({ zeit: z, abend: 1, kugel: false }, tx);

  function handy(s, z, oben, loch) {
    const an = FOTO && (s > 8.42 && s < 10.90 || s > 12.10 && s < 15.05), k = s < 11.5 ? sanft(s, 8.46, 8.92) : misch(.84, 1, sanft(s, 12.10, 12.36)), auf = !an ? 0 : s < 11.5 ? weich(s, 8.42, 8.60) * (1 - weich(s, 10.66, 10.86)) : weich(s, 12.10, 12.28), karte = weich(s, 12.04, 12.05) * (1 - weich(s, 13.22, 13.32)), css = auf > .001 ? handlage(s, k).css : '';
    if (vorwaermen > 0 && auf <= .001 && FOTO && geraet.app.app && geraet.karte.app) {   // alle Ansichten einmal unsichtbar malen lassen, damit das erste Erscheinen nicht hakt
      const l = ['chat', 'leute', 'stimmen', 'shout'], n = 30 - vorwaermen--, c = handlage(9.2, 1).css; geraet.app.app.zeige(l[Math.min(3, n / 7.5 | 0)]); geraet.app.app.nachrichten(4); geraet.karte.app.zeige(n < 15 ? 'karte' : 'bestellt'); for (const g of Object.values(geraet)) { setze(g.e, 'visibility', 'visible'); setze(g.e, 'opacity', '.006'); setze(g.e, 'transform', c); } wecke(); return;
    }
    for (const n in geraet) { const g = geraet[n], a = n === 'karte' ? auf * (karte > 0 ? 1 : 0) * (karte < 1 ? 1 : 1) : s > 12.04 && karte >= 1 ? 0 : auf, o = n === 'karte' && karte < 1 ? auf * karte : a; setze(g.e, 'visibility', o > .001 ? 'visible' : 'hidden'); if (o > .001) { setze(g.e, 'opacity', o.toFixed(3)); setze(g.e, 'transform', css); setze(g.glanz, 'opacity', (1 - .8 * k).toFixed(2)); }
    }
    const dran = auf < .9 ? '' : s > 9 && s < 10 ? 'chat' : s > 10.1 && s < 10.62 ? 'leute' : s > 13.98 && s < 14.34 ? 'shout' : ''; if (dran !== tastenAn) tasten.dataset.an = tastenAn = dran; if (dran) setze(tasten, 'transform', css);
    zeigeDaumen(s); let ma = ''; if (loch && auf > .001) { const f = rahmenBei(s), r = loch.r / f.m; ma = `radial-gradient(circle at ${((oben.x - f.x) / f.m).toFixed(1)}px ${((oben.y - f.y) / f.m).toFixed(1)}px,#0000 ${Math.max(0, r - .7).toFixed(1)}px,#000 ${(r + .7).toFixed(1)}px)`; } setze(geraet.app.e, 'maskImage', ma);
    if (s < 8 || s > 15.1) return; const A = geraet.app.app, K = geraet.karte.app;
    if (A) { const v = s < 10.02 ? 'chat' : s < 11.5 ? 'leute' : s < 13.88 ? 'stimmen' : 'shout'; A.zeige(v); const t = 'Hallo! Ich komm rüber 👋'; const zahl = gesendet || s > 9.62 ? 4 : s > 9.20 ? 3 : s > 8.98 ? 2 : s > 8.74 ? 1 : 0; if (v === 'chat') { A.nachrichten(zahl); A.tippe(zahl === 4 ? '' : [...t].slice(0, Math.round([...t].length * klemm((s - 9.34) / .22))).join('')); A.druck(s > 9.58 && s < 9.64); }
      if (v === 'leute') A.anfrage(angenommen === null ? s > 10.46 : angenommen); if (v === 'stimmen') A.stimme(s > 13.50); if (v === 'shout') { A.radius(radius); const r = GRUSS; A.ruf(r.slice(0, Math.round(r.length * klemm((s - 14.08) / .24))).join('')); A.sende(s > 14.50 && s < 14.60); } }
    if (K) { K.zeige(s < 12.94 ? 'karte' : 'bestellt'); K.korb(s > 12.62 ? 3 : s > 12.52 ? 2 : s > 12.42 ? 1 : 0, s > 12.42 && s < 12.47 || s > 12.52 && s < 12.57 ? 'a' : s > 12.62 && s < 12.67 ? 'b' : s > 12.88 && s < 12.95 ? 'c' : ''); }
  }

  // ---------- Ohne Grafikkarte: Standbilder ----------
  let ersatzBau = null;
  function ersatz(s) {
    if (!ersatzBau) { wurzel.classList.add('ohnebild'); const f = hoch ? 'hoch' : 'quer'; ersatzBau = {}; for (const n of ['erde', 'stadt', 'tuer', 'cafe', 'tisch']) { const e = new Image(); e.className = 'ersatz'; e.alt = ''; e.decoding = 'async'; e.src = WO + (n === 'erde' || n === 'stadt' || n === 'tuer' ? `medien/ersatz-${n}-${f}.webp` : `medien/${n}-${f}.webp`); leinwand.after(e); ersatzBau[n] = e; } }
    const n = s < .9 || s > 2.1 && s < 4 || s > 15.9 ? 'erde' : s < 2.1 ? '' : s < 6.6 || s > 14.9 ? 'stadt' : s < 7.7 ? 'tuer' : s < 8.5 ? 'cafe' : s > 10.8 && s < 12.2 ? 'tisch' : 'dunkel'; for (const k in ersatzBau) ersatzBau[k].classList.toggle('an', k === n); setze(buehne, 'background', n === 'dunkel' ? '#0d1330' : '');
  }

  // ---------- Takt ----------
  let s = 0, letzte = 0, laeuft = false, gemalt = 0, still = 0, traege = [], sprung = 0; const seit = performance.now();
  const lies = () => scrollY / Hs;
  function wecke() { if (!laeuft && !document.hidden) { laeuft = true; letzte = performance.now(); requestAnimationFrame(schritt); } }
  function schritt(t) {
    if (document.hidden) { laeuft = false; return; }
    const dt = klemm(t - letzte, 0, 100); letzte = t; let ziel = Math.min(lies(), ENDE), ueber = Math.max(0, scrollY - ENDE * Hs);
    if (ruhig.matches) { let r = 0; for (const q of RUHE) if (ziel >= q - .30) r = q; ziel = r; if (ziel !== s) { buehne.classList.add('wechsel'); requestAnimationFrame(() => requestAnimationFrame(() => buehne.classList.remove('wechsel'))); s = ziel; } }
    const d = ziel - s; if (d) tempo = d; s = Math.abs(d) < .0006 || Math.abs(d) > 4 ? ziel : s + d * (1 - Math.exp(-dt / 80));
    const bewegt = griffe(dt) || vorwaermen > 0 && s < 7 && geraet.app.app && geraet.karte.app || bildSeit < t && t - bildSeit < 760 || s !== ziel || s !== gemaltS || ueber !== still || hochladen.length > 0; still = ueber;
    const beginn = performance.now(); if (hochladen.length) do hochladen.shift()(); while (hochladen.length && performance.now() - beginn < 2.5); paket().ruht = s === ziel;
    if (bewegt || t - gemalt >= takt - 1.5) { const n = zeichne(s, ruhig.matches ? 8 : (t - seit) / 1000, ueber); takt = n || 1e9; if (bewegt && dt > 0 && dt < 90 && vorwaermen < 1) messeTempo(dt, performance.now() - beginn); gemalt = t; gemaltS = s; }
    if (bewegt || takt < 1e8) requestAnimationFrame(schritt); else { laeuft = false; }
  }
  let takt = 0, gemaltS = -1;
  function messeTempo(dt, eigen) { traege.push([dt, eigen]); if (traege.length < 50) return; const q = (k, u) => traege.map(x => x[k]).sort((a, b) => a - b)[Math.floor(50 * u)], lahm = q(0, .8) > 24, selbst = q(1, .6) > 8; traege = []; if (!lahm || !M) return; if (selbst) paket().mass = .62; else if (guete > .64) { guete = Math.max(.64, guete * .8); messen(); } }

  // ---------- Wege per Klick ----------
  function fahre(ziel) {
    const a = scrollY, b = Math.round(ziel * Hs), weg = Math.abs(b - a) / Hs; if (weg < .01) return; if (ruhig.matches) { scrollTo(0, b); return; }
    const dauer = klemm(420 + weg * 520, 560, 3600), t0 = performance.now(), nr = ++sprung; const f = t => { if (nr !== sprung) return; const u = klemm((t - t0) / dauer), w = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; scrollTo(0, a + (b - a) * w); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  for (const n of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(n, () => { sprung++; }, { passive: true });
  const stelleFuer = i => { let a = 2.7, b = 7.1; for (let k = 0; k < 26; k++) { const m = (a + b) / 2; hin(m) < i ? a = m : b = m; } return a; };
  // Kategorien: antippen, wischen oder mit Tabulator
  eintritt.addEventListener('click', () => fahre(9.05));
  $('.marke').addEventListener('click', e => { e.preventDefault(); fahre(0); });
  const zeigeWeite = () => { const m = Math.round(radius * 1000); weite.textContent = m < 1000 ? m + ' m' : '1 km'; }; zeigeWeite();
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data) return; const n = Object.keys(geraet).find(k => geraet[k].f.contentWindow === e.source); if (!n) return; const { demo } = e.data;
    if (demo !== 'bereit') return; geraet[n].app = e.source.app; displaykarte = null; zielMessen(n); e.source.document.fonts.ready.then(() => zielMessen(n)); if (n === 'app') { tastenLegen(); e.source.document.fonts.ready.then(tastenLegen); } gemalt = 0; wecke(); });
  const TUN = { hallo() { gesendet = true; }, annehmen() { angenommen = true; }, ablehnen() { angenommen = false; }, radius(e) { radius = klemm(+e.value || .3, .1, 1); zeigeWeite(); } };
  for (const n in taste) taste[n].addEventListener(n === 'radius' ? 'input' : 'click', () => { TUN[n](taste[n]); gemalt = 0; wecke(); });
  for (const b of $$('[data-ziel]')) b.addEventListener('click', () => { const z = b.dataset.ziel, los = () => z[0] === '#' ? $(z).scrollIntoView({ behavior: ruhig.matches ? 'auto' : 'smooth' }) : fahre(z === '4.9' && paket().spur ? stelleFuer(75 + paket().spur.kat[1] + 3) : +z); offen ? schliesse(los) : los(); });

  // ---------- Menü und Konto ----------
  let offen = null, sperre = 0; const schatten = $('.schatten'), dahinter = [$('main'), $('.fuss'), kopf, beg, $('.hinweise')].filter(Boolean);
  function oeffne(id, k) { if (offen) return; offen = { e: $(id), k }; offen.e.scrollTop = 0; sperre = scrollY; sprung++; k.setAttribute('aria-expanded', 'true'); offen.e.inert = false; offen.e.classList.add('auf'); schatten.classList.add('auf'); for (const e of dahinter) e.inert = true; setTimeout(() => offen && $('.zu', offen.e).focus({ preventScroll: true }), 30); }
  function schliesse(danach) { if (!offen) return; const { e, k } = offen; offen = null; e.classList.remove('auf'); e.inert = true; schatten.classList.remove('auf'); k.setAttribute('aria-expanded', 'false'); for (const d of dahinter) d.inert = false; if (typeof danach === 'function') danach(); else k.focus({ preventScroll: true }); gemalt = 0; wecke(); }
  knopfMenue.addEventListener('click', () => oeffne('#menue', knopfMenue)); knopfKonto.addEventListener('click', () => oeffne('#konto', knopfKonto)); schatten.addEventListener('click', () => schliesse()); $('[data-konto]').addEventListener('click', () => schliesse(() => oeffne('#konto', knopfKonto))); $$('.blatt .zu').forEach(b => b.addEventListener('click', () => schliesse()));
  addEventListener('keydown', e => { if (!offen) return; if (e.key === 'Escape') { e.preventDefault(); schliesse(); } else if (e.key === 'Tab') { const l = $$('a[href],button,summary', offen.e).filter(x => x.offsetParent), a = document.activeElement; if (e.shiftKey && a === l[0]) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && a === l[l.length - 1]) { e.preventDefault(); l[0].focus(); } } });
  for (const n of ['wheel', 'touchmove']) schatten.addEventListener(n, e => e.preventDefault(), { passive: false }); addEventListener('scroll', () => { if (offen && Math.abs(scrollY - sperre) > 1) scrollTo(0, sperre); }, { passive: true });

  // ---------- Hinweis zu Cookies: bestätigen, ohne die Seite neu zu laden ----------
  const keks = $('.keks'), keksOk = $('.keks .ok'); if (keksOk) keksOk.addEventListener('click', async e => {
    e.preventDefault(); if (keks.inert) return; keks.inert = true; // Erst schließen, wenn der Server es sich gemerkt hat.
    if (await fetch(keksOk.href, { credentials: 'same-origin' }).then(r => r.ok, () => false)) { keks.remove(); beg.focus({ preventScroll: true }); return; }
    const p = $('p', keks); keks.inert = false; p.setAttribute('role', 'alert'); p.firstChild.textContent = keks.dataset.nochmal + ' '; keksOk.focus({ preventScroll: true });
  });

  // ---------- Funktionsliste: das Bild folgt der Zeile ----------
  const zeilenF = $$('.liste button[data-bild]'), bilderF = $$('.liste figure img'), zeigeF = n => bilderF.forEach(b => b.classList.toggle('an', b.dataset.bild === n)); for (const b of zeilenF) for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => zeigeF(b.dataset.bild));
  const mitte = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) zeigeF(x.target.dataset.bild); }, { rootMargin: '-46% 0px -46% 0px' }); zeilenF.forEach(b => mitte.observe(b));
  new IntersectionObserver(l => wurzel.classList.toggle('amfuss', l[l.length - 1].isIntersecting), { rootMargin: '0px 0px -82% 0px' }).observe($('.fuss'));

  // ---------- Start ----------
  let breite = 0, hoehe_ = 0; const neu = () => { if (innerWidth === breite && buehne.clientHeight === hoehe_) return; breite = innerWidth; hoehe_ = buehne.clientHeight; const h = hoch; messen(); if (h !== hoch && FOTO) { paket().lade(); (async () => { for (const n of ['cafe', 'handy', 'tisch']) await ladeFoto(n); })(); } gemalt = 0; takt = 0; wecke(); };
  addEventListener('resize', neu); addEventListener('scroll', wecke, { passive: true }); document.addEventListener('visibilitychange', wecke); ruhig.addEventListener('change', () => { takt = 0; wecke(); }); leinwand.addEventListener('verloren', () => { gemalt = 0; takt = 0; wecke(); });
  leinwand.addEventListener('webglcontextrestored', () => { try { if (sessionStorage.r7neu) return; sessionStorage.r7neu = 1; } catch (e) { return; } const los = () => document.hidden || laeuft || offen ? setTimeout(los, 700) : location.reload(); los(); });   // Grafik wieder da: einmal frisch laden, die Stelle bleibt
  neu(); s = Math.min(lies(), ENDE); document.fonts && document.fonts.ready.then(() => { breite = 0; neu(); });
  if (M && !M.weg) ladeAlles(); else { (async () => { const f = hoch ? 'hoch' : 'quer', l = n => nochmal(async () => (await hole(`medien/${n}.json`)).json()), [a, b, c] = await Promise.all([l('fotos'), l('stadt-' + f), l('spuren-' + f)]), P = paket(); FOTO = a; if (b && c) { P.spur = c; P.kopf = b; P.start = true; } takt = 0; wecke(); })(); wurzel.classList.add('bereit'); }
  const rahmenLaden = () => { for (const n in geraet) { const f = geraet[n].f; if (f.dataset.src) { f.src = f.dataset.src; delete f.dataset.src; } } }; addEventListener('load', () => (window.requestIdleCallback || setTimeout)(rahmenLaden, { timeout: 2500 }));
  window.r7 = { get s() { return s; }, get guete() { return guete; }, get mass() { return paket().mass; }, get geladen() { const P = paket(); return { stadt: P.kopf ? P.da / P.ganz : 0, fotos: Object.keys(fotos).filter(k => fotos[k] && fotos[k].b), erde: Object.keys(tx), bilder: P.bild.filter(b => b.t).length }; }, fahre, ENDE, RUHE };
})();
