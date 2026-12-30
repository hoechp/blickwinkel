/* Der Stein: Markenzeichen von Transparent und Bild der ganzen Partie. Roh ist er mattes Glas; jede überstandene Begegnung schleift eine Facette hinein,
   in der Farbe der Welt, in der sie gespielt wurde: je mehr Substanz sie kostete, desto tiefer. Prüfungen funkeln. Gerechnet aus api.buch oder einem Stein der Sammlung (geschichte.js).
   Bau: Schnitt von Halbräumen, eine Ebene je Facette; gezeichnet auf Leinwand, Rückseiten scheinen durch. */
const STEIN = (() => {
  const FARBE = [null, [179, 38, 46], [63, 143, 74], [224, 169, 43], [43, 95, 184]], rest = x => x - Math.floor(x), mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  /* gleichmäßig über die Kugel verteilt, und zwar bei jeder Zahl von Facetten: neue verschieben alte nicht */
  const ort = (i, a = .5, b = .5) => { const z = 1 - 2 * rest(a + i * .7548776662), r = Math.sqrt(1 - z * z), p = 2 * Math.PI * rest(b + i * .5698402910); return [r * Math.cos(p), r * Math.sin(p), z]; };
  const lager = new Map();
  function bau(b, sch) {                                    /* sch: { k, q } Facette k ist erst zum Anteil q geschliffen */
    const F = b.k.map((x, i) => [x, i]).filter(([x]) => facetten({ k: [x] }).length), n = F.length, key = b.p + '/' + (b.d || 0) + '/' + n + '/' + F.map(([x]) => x.f || 0).join(''); if (!sch && lager.has(key)) return lager.get(key);
    const weit = 2 / Math.sqrt(Math.max(1, n)), tief = Math.min(.1, (1 - Math.cos(Math.min(1.2, weit))) * .42), E = [];
    for (let i = 0; i < 34; ++i) E.push({ n: ort(i, .13, .71), d: 1 + .035 * rest(i * .618), roh: 1 });
    F.forEach(([x, k], i) => { const an = x.t == 't' ? 0 : Math.min(1, .25 + 1.5 * (x.v || 0) / Math.max(1, x.m || 1)); E.push({ n: ort(i), d: .945 - tief * an, i, k, f: x.f || 0, r: x.r, pruefung: x.t == 'k' && DATEN.kaempfe[x.id].rang > 2 }); });
    if (sch) { const e = E.find(x => x.k === sch.k); if (e) { e.d = 1.03 + (e.d - 1.03) * sch.q; e.neu = 1; } }
    for (const e of E) {
      const u = eins(kreuz(e.n, Math.abs(e.n[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), v = kreuz(e.n, u); let P = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([a, c]) => e.n.map((q, j) => q * e.d + u[j] * a + v[j] * c));
      for (const o of E) { if (o == e || !P.length) continue; const N = []; for (let j = 0; j < P.length; ++j) { const p = P[j], q = P[(j + 1) % P.length], a = mal(o.n, p) - o.d, c = mal(o.n, q) - o.d; if (a <= 0) N.push(p); if (a * c < 0) { const t = a / (a - c); N.push(p.map((w, m) => w + (q[m] - w) * t)); } } P = N; }
      e.P = P; e.m = P.length ? P.reduce((a, p) => a.map((x, j) => x + p[j] / P.length), [0, 0, 0]) : null;
    }
    const g = { E: E.filter(e => e.P.length > 2), n, key }; g.max = Math.max(...g.E.flatMap(e => e.P.map(q => Math.hypot(...q)))); if (sch) return g; if (lager.size > 60) lager.delete(lager.keys().next().value); lager.set(key, g); return g;
  }
  const dreh = (M, achse, w) => { const [x, y, z] = achse, c = Math.cos(w), s = Math.sin(w), t = 1 - c, R = [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; return R.map(r => [0, 1, 2].map(j => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j])); };
  const wende = (M, p) => M.map(r => mal(r, p)), START = dreh(dreh([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1, 0, 0], -.5), [0, 1, 0], .4);
  /* so gedreht, dass Facette i den Betrachter ansieht; anteil < 1 nähert sich nur */
  const zu = (M, n, anteil = 1) => { const q = wende(M, n), w = Math.acos(Math.max(-1, Math.min(1, q[2]))); return w < .002 ? M : dreh(M, w > 3.1 ? [1, 0, 0] : eins(kreuz(q, [0, 0, 1])), w * anteil); };
  let karo = null; const muster = c => { if (!karo) { karo = document.createElement('canvas'); karo.width = karo.height = 32; const x = karo.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#c3c7ca'; x.fillRect(0, 0, 16, 16); x.fillRect(16, 16, 16, 16); } return c.createPattern(karo, 'repeat'); };
  const LICHT = eins([-.5, -.65, .75]), GLANZ = eins([-.28, -.36, 1.3]);
  function male(c, w, g, M, o = {}) {                       /* o.hell: Menge leuchtender Facetten, o.wahl: angetippte, o.puls 0 bis 1 */
    c.clearRect(0, 0, w, w); const R = w * .488 / g.max, mi = w / 2, klein = w < 130, p = muster(c), L = g.E.map(e => ({ e, N: wende(M, e.n), Q: e.P.map(q => { const r = wende(M, q); return [mi + r[0] * R, mi + r[1] * R]; }) })).sort((a, b) => a.N[2] - b.N[2]);
    for (const { e, N, Q } of L) {
      const vorn = N[2] > 0, hell = o.hell && o.hell.has(e.k), wahl = o.wahl != null && o.wahl === e.k; c.beginPath(); Q.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); const F = FARBE[e.f];
      if (vorn) {
        if (!klein) { const s = (e.roh ? .8 : 1.15) * w / 330; p.setTransform(new DOMMatrix([s, .22 * N[0], -.22 * N[1], s, N[0] * 46, N[1] * 46])); c.globalAlpha = e.roh ? .3 : .55; c.fillStyle = p; c.fill(); c.globalAlpha = 1; }
        const l = Math.max(0, mal(N, LICHT)), gl = Math.max(0, mal(N, GLANZ)) ** 28;
        if (e.roh) c.fillStyle = `rgba(${[0, 0, 0].map(() => Math.round(168 + 74 * l)).join()},.62)`; else if (F) c.fillStyle = `rgba(${F.map(x => Math.round(x * (.62 + .5 * l) + 40 * l)).join()},${klein ? .86 : .7})`; else c.fillStyle = `rgba(255,255,255,${.2 + .55 * l})`; c.fill(); if (!F) { c.fillStyle = `rgba(74,90,100,${(.08 + .42 * (1 - N[2]) ** 1.6 * (1 - l * .5)).toFixed(3)})`; c.fill(); }   /* klares Glas wird zum Rand hin dunkler */
       
        if (gl > .02) { c.fillStyle = `rgba(255,255,255,${(e.roh ? .25 : .75) * gl})`; c.fill(); }
        if (hell || wahl) { c.fillStyle = `rgba(255,255,255,${wahl ? .28 : .3 + .3 * (o.puls || 0)})`; c.fill(); }
        c.lineJoin = 'round'; c.strokeStyle = e.roh ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.92)'; c.lineWidth = klein ? .8 : w / 260; c.stroke(); if (!e.roh) { c.strokeStyle = 'rgba(20,28,34,.42)'; c.lineWidth = klein ? .5 : w / 560; c.stroke(); }
        if (wahl) { c.strokeStyle = '#111'; c.lineWidth = w / 130; c.stroke(); }
        if (e.pruefung && N[2] > .15) { const m = wende(M, e.m), x = mi + m[0] * R, y = mi + m[1] * R, s = R * .17 * N[2] * (1 + .15 * (o.puls || 0)); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); for (let i = 0; i < 8; ++i) { const a = i * Math.PI / 4, q = i % 2 ? s * .16 : s; c[i ? 'lineTo' : 'moveTo'](x + q * Math.sin(a), y - q * Math.cos(a)); } c.fill(); }
      } else { c.fillStyle = e.roh || !F ? 'rgba(120,130,136,.2)' : `rgba(${F.join()},${hell ? .95 : .55})`; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .7; c.stroke(); }
    }
    return L;
  }
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  /* Leinwand beleben. o: vorn (Facette zeigt nach vorn), folge (Facetten leuchten nacheinander auf), dreht (langsam von selbst), schliff (diese Facette wird vor deinen Augen geschliffen), tipp(k) */
  function zeige(el, b, o = {}) {
    let g = bau(b); const ganz = g, w = Math.round((el.clientWidth || 40) * Math.min(3, devicePixelRatio || 1)), c = el.getContext('2d'); el.width = el.height = w; const mit = k => g.E.find(e => e.k === k);
    let M = START, wahl = o.wahl, ziel = null, hell = new Set(o.vorn != null ? [o.vorn] : []), vx = 0, vy = 0, faust = null, L = null, alt = 0, T0 = performance.now(), lebt = !ruhig.matches && (o.dreht || o.folge || o.tipp), schleift = lebt && o.schliff != null && !!mit(o.schliff); const max = g.max, spaene = []; if (schleift) hell = new Set();
    if (o.vorn != null && mit(o.vorn)) M = dreh(zu(M, mit(o.vorn).n), eins([1, -.6, 0]), .32); if (wahl != null && mit(wahl)) M = zu(M, mit(wahl).n); if (ruhig.matches && o.folge) hell = new Set(o.folge);
    const mal1 = t => { L = male(c, w, g, M, { hell, wahl, puls: .5 + .5 * Math.sin(t / 260) }); }; mal1(0);
    const lauf = t => {
      if (!el.isConnected) return; requestAnimationFrame(lauf); if (t - alt < 30) return; alt = t; const z = t - T0;
      if (o.folge) o.folge.forEach((k, i) => { if (z > 500 + i * Math.min(420, 4200 / o.folge.length)) hell.add(k); });
      if (ziel) { M = zu(M, ziel.n, .16); if (wende(M, ziel.n)[2] > .9995) ziel = null; } else if (!faust) { if (Math.abs(vx) + Math.abs(vy) > .0015) { M = dreh(dreh(M, [0, 1, 0], vx), [1, 0, 0], -vy); vx *= .93; vy *= .93; } else if (o.dreht && wahl == null) M = dreh(M, [0, 1, 0], .008); }
      if (schleift) {                                       /* der Stein ruckt gegen die Scheibe, Glasstaub fliegt, am Ende blitzt die Fläche auf */
        const q = Math.max(0, Math.min(1, (z - 260) / 1050)); g = q < 1 ? bau(b, { k: o.schliff, q: q * (2 - q) }) : ganz; g.max = max; M = q < 1 ? dreh(M, [0, 0, 1], Math.sin(t * .11) * .006) : M; if (q >= 1) { schleift = false; hell.add(o.schliff); } mal1(t); const e = mit(o.schliff), m = e && e.m && wende(M, e.m), R = w * .488 / max, mi = w / 2;
        if (m && q > 0 && q < 1) for (let i = 0; i < 4; ++i) { const a = Math.random() * 6.3, v = w * (.004 + Math.random() * .011); spaene.push({ x: mi + m[0] * R + Math.cos(a) * w * .1, y: mi + m[1] * R + Math.sin(a) * w * .1, vx: v * (1.1 + Math.cos(a) * .7), vy: -v * .9, a: 1 }); }
      } else mal1(t);
      for (let i = spaene.length - 1; i >= 0; --i) { const p = spaene[i]; p.x += p.vx; p.y += p.vy; p.vy += w * .0009; p.a -= .045; if (p.a <= 0) { spaene.splice(i, 1); continue; } c.fillStyle = `rgba(${p.a > .6 ? '255,255,255' : '96,116,128'},${p.a.toFixed(2)})`; c.fillRect(p.x, p.y, w * .011, w * .011); }
    }; if (lebt) requestAnimationFrame(lauf);
    if (!o.tipp) return; el.style.touchAction = 'none';
    el.onpointerdown = e => { faust = { x: e.clientX, y: e.clientY, weg: 0 }; ziel = null; vx = vy = 0; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (!faust) return; const s = 2.1 / el.clientWidth / GROSS, dx = (e.clientX - faust.x) * s, dy = (e.clientY - faust.y) * s; faust.weg += Math.abs(e.clientX - faust.x) + Math.abs(e.clientY - faust.y); faust.x = e.clientX; faust.y = e.clientY; vx = dx; vy = dy; M = dreh(dreh(M, [0, 1, 0], dx), [1, 0, 0], -dy); if (!lebt) mal1(0); };
    el.onpointerup = el.onpointercancel = e => { const f = faust; faust = null; if (!f || f.weg > 9 || e.type == 'pointercancel') return; const r = el.getBoundingClientRect(), x = (e.clientX / GROSS - r.x) * w / r.width, y = (e.clientY / GROSS - r.y) * w / r.height;
      for (let i = L.length - 1; i >= 0 && L[i].N[2] > 0; --i) { const Q = L[i].Q; let drin = false; for (let a = 0, d = Q.length - 1; a < Q.length; d = a++) if ((Q[a][1] > y) != (Q[d][1] > y) && x < (Q[d][0] - Q[a][0]) * (y - Q[a][1]) / (Q[d][1] - Q[a][1]) + Q[a][0]) drin = !drin; if (drin) { const q = L[i].e; if (q.roh) { wahl = null; o.tipp(null); } else { wahl = q.k; ziel = q; o.tipp(q.k); } if (!lebt) { if (ziel) M = zu(M, ziel.n); mal1(0); } return; } } };
  }
  return { bau, zeige, FARBE };
})();
