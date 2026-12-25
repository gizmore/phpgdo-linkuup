// Holt und entpackt alle Bilder neben dem Scrollen. Läuft als eigener Faden (Worker);
// wo das nicht geht, ruft r7.js dieselben Funktionen direkt auf.
(welt => {
  'use strict';
  const roh = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }, warte = ms => new Promise(r => setTimeout(r, ms));
  const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer);
  const halb = v => { f32[0] = v; const x = i32[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x & 0x7fffff; return e <= 0 ? s : e > 30 ? s | 0x7bff : (s | e << 10 | m >>> 13) + (m >>> 12 & 1); };

  // Bewegungsfelder aller Bilder: je vier 16-Bit-Zahlen (hin x, hin y, zurück x, zurück y)
  welt.Bewegungsfelder = (punkte, breit, kopf) => {
    const { kb, kh, spalten, mass } = kopf, stueck = kb * kh * 4, aus = new Uint16Array(mass.length * stueck), tafel = new Uint16Array(256);
    mass.forEach((m, n) => {
      for (let v = 0; v < 256; v++) { const w = (v - 128) / 127; tafel[v] = halb(Math.sign(w) * w * w * m); }
      const z = Math.floor(n / spalten), s = n % spalten; let k = n * stueck;
      for (let y = 0; y < kh; y++) { let a = ((2 * z * kh + y) * breit + s * kb) * 4, b = a + kh * breit * 4; for (let x = 0; x < kb; x++, a += 4, b += 4, k += 4) { aus[k] = tafel[punkte[a]]; aus[k + 1] = tafel[punkte[a + 1]]; aus[k + 2] = tafel[punkte[b]]; aus[k + 3] = tafel[punkte[b + 1]]; } }
    });
    return aus;
  };

  welt.Helfer = sende => {
    const pakete = {}, stueck = (P, o, l) => new Blob([P.puffer.subarray(o, o + l)], { type: 'image/webp' });
    async function felder(P, form) {
      const [o, l] = P.kopf.fluss; if (P.felder || P.da < o + l) return; P.felder = true; const q = await createImageBitmap(stueck(P, o, l), roh);
      if (typeof OffscreenCanvas !== 'function') return sende({ art: 'atlas', form, q }, [q]);
      const g = new OffscreenCanvas(q.width, q.height).getContext('2d', { willReadFrequently: true, alpha: false }); g.drawImage(q, 0, 0); const b = q.width, h = q.height; q.close();
      const f = welt.Bewegungsfelder(g.getImageData(0, 0, b, h).data, b, P.kopf); sende({ art: 'felder', form, f }, [f.buffer]);
    }
    const tun = {
      async hol(d) { const a = await fetch(d.u, d.eilig ? {} : { priority: 'low' }); if (!a.ok) throw Error(d.u + ' ' + a.status); return createImageBitmap(await a.blob(), d.vor ? { ...roh, premultiplyAlpha: 'premultiply' } : roh); },
      async stadt(d) {
        const P = pakete[d.form] = { kopf: d.kopf, puffer: new Uint8Array(d.ganz), da: 0, felder: false }; let zuletzt = 0;
        const melde = () => { zuletzt = Date.now(); sende({ art: 'da', form: d.form, da: P.da }); };
        for (let v = 0; P.da < d.ganz; v++) try {
          const a = await fetch(d.u, { priority: 'low' }); if (!a.ok) throw Error(a.status); const l = a.body.getReader(); let ort = 0;
          for (;;) { const { done, value } = await l.read(); if (done) break; if (ort + value.length > P.da) { P.puffer.set(value, ort); P.da = ort + value.length; if (Date.now() - zuletzt > 90) melde(); felder(P, d.form).catch(() => { P.felder = false; }); } ort += value.length; }
          if (P.da < d.ganz) throw Error('unvollständig');
        } catch (e) { if (v > 9) throw e; await warte(Math.min(12000, 800 * 2 ** v)); }
        melde();
      },
      bild(d) { const P = pakete[d.form], [, o, l] = P.kopf.bilder[d.j]; return createImageBitmap(stueck(P, o, l), d.b ? { ...roh, resizeWidth: d.b, resizeHeight: d.h, resizeQuality: 'medium' } : roh); }
    };
    return async d => { try { const q = await tun[d.art](d); sende({ nr: d.nr, q }, q ? [q] : []); } catch (e) { sende({ nr: d.nr, fehler: String(e) }); } };
  };

  if (typeof document === 'undefined') { const h = welt.Helfer((m, mit) => welt.postMessage(m, mit)); welt.onmessage = e => h(e.data); }
})(self);
