/* Rot: die Bühne. Gang in Schichten, Figuren in Haltungen, eine Fackel als einzige Lichtquelle, Hiebe, Funken, Laufen. Nur Beiwerk: liest den Zustand, ändert nichts.
   Fertige Bilder liegen in skins/rot/bilder (Namen wie in bilder/auftrag.py). Fehlt eins, steht dort ein Umriss mit denselben Bewegungen.
   Figurenbild: quadratisch, Füße bei 94 % der Höhe, Körpermitte bei 50 %. */
const GRUFT = (() => {
  const R = REGIE, FUSS = .94, svg = (vb, t, b = 512) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${b}" height="${Math.round(b * +vb.split(' ')[3] / +vb.split(' ')[2])}">${t}</svg>`, viel = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  /* ---------------- Umrisse, solange Bilder fehlen */
  const HELD = ['<path d="M34 150V96L22 92 26 52q4-12 24-12t24 12l4 40-12 4v54H54v-40h-8v40z"/><circle cx="50" cy="25" r="15"/><path d="M34 22q0-20 16-20t16 20l-6-4H40z"/>', '<path d="M26 150 34 90 26 86 30 50q4-10 20-10t20 10l4 36-8 4 8 60z"/><path d="M32 40Q28 4 50 4T68 40q-4-20-18-20T32 40z"/><circle cx="50" cy="26" r="11"/>', '<path d="M20 150V92L12 84 18 50q6-14 32-14t32 14l6 34-8 8v58H56v-34H44v34z"/><circle cx="50" cy="22" r="16"/><path d="M36 26q14 34 28 0l2 12q-16 24-32 0z"/>'];
  const WAFFE = ['<path d="M80 96 96 18l6 2-14 78z"/><path d="M74 92 96 98l-2 5-22-6z"/>', '<path d="M88 150V8" stroke-width="5"/><path d="M88 10q-22 2-20 24 8-12 20-12z"/>', '<path d="M90 150V20" stroke-width="7"/><path d="M76 14H108V44H76z"/>'];
  const held = i => svg('-35.75 -26.25 187.5 187.5', `<g fill="#2a1c1c" stroke="#e8a273" stroke-width="2.2">${HELD[i]}<path d="M26 74 8 66 4 72 24 86z"/></g><path d="M4 98 9 34" stroke="#a87a50" stroke-width="5"/><g fill="#c9c6c0" stroke="#c9c6c0">${WAFFE[i]}</g><path d="M42 24h6M54 24h6" stroke="#fff" stroke-width="3"/>`);
  const U = '<path d="M22 116 30 84 6 94 12 62 4 58 20 46 32 40 24 12 42 28q12-10 26 0L86 12 78 40l12 6 16 12-8 4 6 32-24-10 8 32H64l-6-18h-6l-6 18z"/><path fill="none" d="M34 48q8 10 4 26M76 48q-8 10-4 26M42 62h26M44 70h22M46 78h18M16 60l6 16M94 60l-6 16"/><path fill="none" stroke="#ff7a42" stroke-width="4" d="M44 38l9 5M66 38l-9 5"/>', K = '<path d="M22 146 30 104 0 118 10 74 2 66 26 50 44 42 18 8 34 14 58 28q17-8 34 0L116 14l16-6-26 34 18 8 24 16-8 8 10 44-30-14 8 42H92l-10-24H68l-10 24z"/><path fill="none" d="M44 60q12 14 6 36M106 60q-12 14-6 36M56 78h38M58 88h34M60 98h30M20 76l10 24M130 76l-10 24M58 30l6 10M92 30l-6 10"/><path fill="none" stroke="#ff7a42" stroke-width="4" d="M56 44l13 7M94 44l-13 7M60 64l6-5 5 5 4-5 4 5 5-5 6 5"/>';
  const HOCH = { KLEIN: 40, KLEIN_GIFT: 42, TEIL: 42, GIFTER: 56, RAECHER: 58, STACHEL: 64, TEILER: 68, UHR: 90, ZAEHER: 88 };
  const feind = (id, boss) => { const [w, h, d] = boss ? [150, 146, K] : [110, 116, U], v = h / ((boss ? 90 : HOCH[id] || 74) / 100); return svg(`${(w - v) / 2} ${h - FUSS * v} ${v} ${v}`, `<g fill="#231516" stroke="#d27a58" stroke-width="${(2.2 * v / 165).toFixed(2)}">${d}</g>`); };
  const TON = [['#4b302a', '#573a31', '#432823', '#5f4236'], ['#3c3f45', '#474a50', '#34373d', '#52555a'], ['#33262f', '#3f2f39', '#2b1f28', '#4a3843']];
  const wand = z => { const T = TON[z]; return svg('0 -90 750 316', `<path d="M0-90H750V160H0z" fill="#0d0707"/>${viel(11, r => viel(14, i => { const v = (i * 7 + r * 5) % 11, x = i * 64 - (r % 2) * 32 - 64; return `<path d="M${x + 2} ${r * 26 - 114}h${v == 3 ? 28 : 60}v22h-${v == 3 ? 28 : 60}z" fill="${T[v % 4]}" stroke="#000" stroke-width="2.5"/>`; }))}<path d="M150 150V46q0-32 30-32t30 32v104zM560 150V46q0-32 30-32t30 32v104z" fill="#050203" stroke="#000" stroke-width="8"/>${z == 1 ? '<path d="M566 150v-22h48v22zM574 124q-8-18 16-20 24 2 16 20z" fill="#a99a80" stroke="#000" stroke-width="3"/>' : '<path d="M160 150V30M172 150V20M188 150V20M200 150V30M152 70h56M152 116h56" stroke="#241816" stroke-width="4" fill="none"/>'}<path d="M0 150H750V226H0z" fill="${T[2]}"/><path d="M0 150H750M0 166H750M0 190H750M20 150-20 226M140 150l-34 76M260 150l-16 76M380 150v76M500 150l16 76M620 150l34 76M740 150l50 76" stroke="#000" stroke-width="3" fill="none"/>`, 1500); };
  const mitte = z => svg('0 -90 750 316', `<g fill="${TON[z][3]}" stroke="#000" stroke-width="5"><path d="M330-92h52v18l-7 8V136l8 10v14h-54v-14l8-10V-66l-7-8z"/><path d="M337-60h10v190h-10z" fill="#0004" stroke="none"/></g><path d="M640-90V34M640 34q-9 7 0 14 9-7 0-14" stroke="#0c0707" stroke-width="5" stroke-dasharray="8 3" fill="none"/>`, 1500);
  const vorn = svg('0 -90 750 316', '<path d="M0-90H750V-62Q640-40 560-66T330-58 90-64 0-48zM0 226H750V212q-60-12-130-2t-150 2-190-6-160 8-120-8z" fill="#050202"/>', 1500);
  const lager = svg('0 -30 750 360', `<path d="M0-30H750V330H0z" fill="#1b1a2c"/>${viel(46, i => `<circle cx="${(i * 137) % 750}" cy="${(i * 53) % 150 - 20}" r="${.7 + i % 3 * .4}" fill="#d9cfe0"/>`)}<circle cx="655" cy="56" r="24" fill="#d5c9ae"/><circle cx="645" cy="50" r="22" fill="#1b1a2c"/><path d="M0 250V170l50-50 44 30 60-74 60 66 40-26 70 70 80-90 66 60 50-36 70 60 60-40 100 70v60z" fill="#0f0c18"/><path d="M470 262V150q0-66 66-66t66 66v112z" fill="#4b3634" stroke="#000" stroke-width="6"/><path d="M492 262V154q0-44 44-44t44 44v108z" fill="#050304"/><path d="M0 256q190-20 380 0t370-6V330H0z" fill="#3a2621"/><path d="M8 276 78 150l70 126z" fill="#7a3a2c" stroke="#000" stroke-width="5"/><path d="M78 150 60 276h38z" fill="#160c0b"/>`, 1500);
  const zone = t => t < 4 ? 0 : t < 8 ? 1 : 2, ZN = ['gewoelbe', 'krypta', 'abgrund'];
  const ort = (z, s) => R.bild(`rot/orte/${ZN[z]}_${s}`) || !R.hat(`rot/orte/${ZN[z]}_${s}`) && R.bild(`rot/orte/${ZN[0]}_${s}`) || (s == 'vorn' ? R.eigen('rot-vorn', vorn) : R.eigen(`rot-${s}${z}`, s == 'hinten' ? wand(z) : mitte(z)));
  const BILD = { PLAGE: 'GIFTER' }, POSEN = { angriff: 'hilft', hilft: 'stehen', gehen1: 'stehen', gehen2: 'stehen', gehen3: 'stehen', gehen4: 'stehen', rast: 'stehen', schwach: 'stehen', abwehr: 'stehen' };
  /* Bild einer Figur; sagt auch, ob es die gewünschte Haltung schon gibt. Hochkant (S.steil) dieselben Figuren aus der zweiten Perspektive: der Held von schräg hinten, die Gegner von vorn; solange sie laden, steht dort noch niemand. Beim Drehen des Geräts (S.wendet) kurz das Zwischenbild. Rast, Gefallene und Quelle gibt es nur von der Seite */
  const nenne = a => a.held != null ? R.hat(`rot/figuren/held${a.held}_stehen`) ? 'held' + a.held : 'held0' : BILD[a.id] || a.id, NURSEITE = ['rast', 'gefallen'];
  const suche = (n, pose, steil) => { for (let p = pose; ; p = POSEN[p] || 'stehen') { const i = R.bild(`rot/figuren${steil ? '_hoch' : ''}/${n}_${p}`); if (i) return { i, echt: p == pose, steil, n: `${steil ? 'hoch ' : ''}${n}_${p}` }; if (p == 'stehen') return null; } };
  const gestalt = (a, pose) => {
    const n = nenne(a); if (a.id == 'BAU') pose = 1 + Math.min(2, Math.floor((a.teil || 0) * 2.99));
    if (!NURSEITE.includes(pose)) {
      if (S.wendet) { const i = R.bild(`rot/figuren_hoch/${n}_dreh`); if (i) return { i, echt: false, steil: true, n: `hoch ${n}_dreh` }; }
      if (S.steil && R.hat(`rot/figuren_hoch/${n}_${a.id == 'BAU' ? pose : 'stehen'}`)) return suche(n, a.id == 'SOELDNER' && a.hilft && pose == 'stehen' ? 'hilft' : pose, true) || { i: null, echt: false, steil: true, n: '-' };
    }
    /* Bis das gemalte Bild geladen ist, steht auch quer niemand da: Die alte Zeichnung hätte keine Fackel */
    return suche(n, pose, false) || (a.id != 'BAU' && R.hat(`rot/figuren/${n}_stehen`) ? { i: null, echt: false, n: '-' } : 0) || { i: R.eigen('rot-' + n, a.held != null ? held(a.held) : feind(a.id, a.boss)), echt: false, n: 'rot-' + n };
  };
  /* Alle Bilder schauen nach links. Von der Seite dreht sich nur, wer für einen kämpft; hochkant, wer links vom Helden steht: Er schaut nach rechts zu ihm. Schatten und Lichtkante rechnen das mit */
  const gewendet = (a, g) => !!(g.steil ? a.links : a.dreh), OHNESEITE = /^(BAU|QUELLE)$/;
  const fallbild = a => { const n = BILD[a.id] || a.id; return S.steil && R.bild('rot/effekte_hoch/' + n) || R.bild('rot/effekte/' + n); };
  /* Fackel in der Hand: Anteil an Breite und Höhe des Bilds, je Haltung; wird beim Einbau der Bilder nachgeführt */
  const FACKEL = { ...ROTFACKEL }; for (const k in ROTFACKEL_HOCH) FACKEL['hoch ' + k] = ROTFACKEL_HOCH[k];
  /* einfarbige Schablonen für Schatten, Treffer und Gift */
  const farbig = new Map(), schablone = (g, f) => { const k = g.n + f; let c = farbig.get(k); if (!c && g.i) { if (farbig.size > 48) farbig.clear(); c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.drawImage(g.i, 0, 0, 256, 256); x.globalCompositeOperation = 'source-in'; x.fillStyle = f; x.fillRect(0, 0, 256, 256); farbig.set(k, c); } return c; };

  /* ---------------- Zustand der Bühne */
  const S = { cam: 0, ich: null, l: [], weg: [], h: [], licht: 1, nah: 0, nx: .5, ruck: 0, blitz: 0, art: '', zone: 0, irr: 0, tief: 0, glut: 0 }, staub = R.wolke(200), Z = () => R.zeit('rot');
  const figur = o => ({ pose: 'stehen', dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, a: 1, blitz: 0, bf: '#fff', gift: 0, wut: 0, rue: 0, takt: Math.random() * 9, ...o });
  const karte = document.createElement('canvas'), kx = karte.getContext('2d');
  /* ---------------- Malen */
  /* Flamme in flachen Farben wie die Bilder: außen Glut, innen hell, die Spitzen wandern. s = Größe, k = Deckkraft */
  const zunge = (x, px, py, w, h, q, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(px, py + w * .2); x.bezierCurveTo(px - w * .85, py + w * .1, px - w * .5, py - h * .42, px + q * w, py - h); x.bezierCurveTo(px + w * .22 + q * w * .3, py - h * .5, px + w * .85, py + w * .1, px, py + w * .2); x.fill(); };
  const flamme = (x, px, py, s, t, k = 1) => { x.save(); const w = i => R.flacker(t * 1.15 + i * 3.1, i) * .55, w0 = w(0), hh = s * (1.5 + R.flacker(t, 5) * .22); x.globalAlpha = k; for (const [m, f] of [[1, '#a92c16'], [.78, '#f4701f'], [.54, '#ffb63f'], [.3, '#fff0b4']]) { zunge(x, px - s * .24 * m, py, s * .36 * m, hh * (.58 + w(1) * .22) * m, -.35 + w(1), f); zunge(x, px + s * .25 * m, py, s * .34 * m, hh * (.5 + w(2) * .22) * m, .35 + w(2), f); zunge(x, px, py, s * .56 * m, hh * m, w0, f); }
    for (let i = 0; i < 2; ++i) { const l = (t * 1.3 + i * .5) % 1; x.globalAlpha = k * (1 - l) * .9; zunge(x, px + (w(3 + i) * .5 + (i ? .16 : -.14)) * s, py - hh * (.72 + l * .5), s * .13 * (1 - l * .6), s * .26 * (1 - l * .5), w0, i ? '#ff9a35' : '#f4701f'); } x.restore(); };
  const schein = (x, px, py, r, f, k = 1) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = k; x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); x.globalAlpha = 1; };
  // Zwei gemalte 4×2-Bögen. Eine ruhige Basis, unabhängig von der Lichtkarte.
  function feuer(x, px, py, s, t, k, gross) {
    const i = R.bild('rot/effekte/' + (gross ? 'lager' : 'fackel'));
    if (!i) { flamme(x, px, py, s, R.ruhig() ? 0 : t, k); return; }
    const w = i.naturalWidth / 4, h = i.naturalHeight / 2;
    const frame = R.ruhig() ? 2 : Math.floor(t * (gross ? 10 : 12)) % 8;
    const H = s * (gross ? 1.31 : 1.64), W = H * w / h;
    x.save();
    x.globalAlpha *= Math.max(0, Math.min(1, k));
    x.drawImage(i, frame % 4 * w, (frame >> 2) * h, w, h,
      px - W * .5, py - H * (gross ? .92 : .90), W, H);
    x.restore();
  }
  /* Atmen: Die Figur wird in Streifen gezeichnet, die von den Füßen bis zu ihrem Scheitel immer mehr mitgehen. Kleine Tiere füllen nur den unteren Teil ihres Bilds; gemessen wird deshalb ab dem Scheitel, nicht ab dem Bildrand */
  const scheitel = new Map(), oben = g => { if (!scheitel.has(g.n)) { const c = document.createElement('canvas'); c.width = c.height = 64; const m = c.getContext('2d', { willReadFrequently: true }); m.drawImage(g.i, 0, 0, 64, 64); const d = m.getImageData(0, 0, 64, 64).data; let y = 0; for (let n = 0; y < 48; ++y) { n = 0; for (let q = 0; q < 64; ++q) n += d[(y * 64 + q) * 4 + 3] > 90; if (n > 2) break; } scheitel.set(g.n, y / 64); } return scheitel.get(g.n); };
  /* Stein und Holz atmen nicht, der Steinwächter und das Baumwesen kaum, der Schildträger wenig (PK, 30.12.2026) */
  const ATMET = { QUELLE: 0, BAU: 0, WAECHTER: .35, ZAEHER: .55, PANZER: .7 };
  const atem = (a, t) => R.ruhig() || a.sinkt || a.pose == 'gefallen' ? 0 : (ATMET[a.id] ?? 1) * Math.sin(t * (a.pose == 'schwach' ? 3.3 : /^(KLEIN|TEIL$)/.test(a.id) ? 3.1 : a.boss ? 1.6 : 1.95) + a.takt);
  /* wie weit ein Punkt in Höhe k (0 Füße, 1 Scheitel) beim Einatmen steigt, sich neigt und wie viel breiter der Brustkorb dort wird */
  const zug = (a, s, at, k) => { const klein = /^(KLEIN|TEIL$)/.test(a.id), h = Math.max(klein ? 1.1 : 1.3, s * (klein ? .0078 : .0075)) * at, b = (k - .6) / .24; return [h * .5 * k * k * (a.held != null ? -1 : 1), -h * k, at * (klein ? .012 : .011) * Math.exp(-b * b)]; };
  /* Hochkant blickt man in die Tiefe, die Fackel steht vor den Gegnern. Jede Körperhöhe H wirft einen Strahl vom Licht (Höhe lh) durch die Figur: Trifft er den Boden, bevor die Wand kommt, liegt der Schatten dort, sonst steigt er von der Kante an ihr hinauf, größer und zur Seite gewandert. Beide Teile treffen sich an der Kante.
     Alle Schatten kommen deckend auf eine eigene, gröbere Leinwand und dann zusammen ins Bild: weiche Ränder, keine Nähte, nichts wird doppelt dunkel. */
  const TIEFE = .45, dunkel = document.createElement('canvas'), dx2 = dunkel.getContext('2d');
  function wurfschatten(x, a, i, px, py, s, um, t, sch) {
    const L = S.lampe, nah = L.y - py, zf = (Math.abs(nah) < 26 ? nah < -13 ? -26 : 26 : nah) / TIEFE, zw = zf + (py - S.linie) / TIEFE, lx = L.x + R.flacker(t, 3) * 1.6, lh = L.h * (1 + R.flacker(t, 7) * .012), kopf = FUSS * s, tau = H => H >= lh * .84 ? 6 : lh / (lh - H), wand = zf > 0 && zw > zf, H0 = wand ? Math.min(kopf, lh * (1 - zf / zw)) : Math.min(kopf, lh * .84);
    const at = a.sinkt ? 0 : atem(a, t), zugbei = H => at ? zug(a, s, at, Math.max(0, Math.min(1, H / (kopf - sch * s)))) : [0, 0, 0];
    const stueck = (ha, hb, m, naht = 0) => { x.save(); x.transform(...m); if (um) x.scale(-1, 1); const q = 256 / s, v = (kopf - hb) * q, w = (hb - ha) * q, [u, , br] = zugbei((ha + hb) / 2), va = zugbei(ha)[1], vb = zugbei(hb)[1]; x.drawImage(i, 0, v, 256, w, -s / 2 + u - s * br / 2, -hb + vb, s * (1 + br), hb - ha + va - vb + naht); x.restore(); };   /* Streifen des Umrisses zwischen zwei Körperhöhen; er atmet mit der Figur */
    x.globalAlpha = a.a; const n = Math.max(4, Math.min(18, Math.ceil(H0 / 6)));
    for (let k = 0; k < n; ++k) {
      const ha = k ? H0 * k / n : -.03 * s, hb = H0 * (k + 1) / n, ta = tau(Math.max(0, ha)), tb = tau(hb), ya = py - (ta - 1) * zf * TIEFE, yb = py - (tb - 1) * zf * TIEFE, d = (ya - yb) / (hb - ha), c = (tb - ta) * (px - lx) / (hb - ha);
      if (ya < -99 || ya > 9999) break; stueck(ha, hb, [(ta + tb) / 2, 0, -c, d, lx + ta * (px - lx) - c * ha, ya + d * ha]);
    }
    if (wand && H0 < kopf) { const g = zw / zf, n = at ? 12 : 1; for (let k = 0; k < n; ++k) stueck(H0 + (kopf - H0) * k / n, H0 + (kopf - H0) * (k + 1) / n, [g, 0, 0, g, lx + g * (px - lx), S.linie - lh + g * lh], k ? .8 : 0); }
    x.globalAlpha = 1;
  }
  /* Der Held hält die Fackel selbst; aus seinem Umriss von hinten lässt sich sein Schatten nicht ableiten. Er ist deshalb für jede Haltung gemalt, von der Fackel aus gesehen. Das Figurenbild liegt im mittleren Drittel des doppelt so breiten Schattenbilds, oben bündig */
  function eigenschatten(x, a, g, px, py, t) {
    const n = 'rot/schatten_hoch/', i = R.bild(n + g.n.replace('hoch ', '')) || R.bild(n + nenne(a) + '_stehen'), s = a.S; if (!i) return;
    x.save(); x.globalAlpha = a.a; x.translate(px, py); if (a.sx < 0) x.scale(-1, 1); const at = atem(a, t); x.transform(1 + at * .006, 0, at * .008, 1 + at * .012, 0, 0); x.drawImage(i, -s * 5 / 6, -s * FUSS, s * 2, s * 4 / 3); x.restore();
  }
  /* Schlagschatten, von der Fackel weg; er liegt am Boden und wird mit ihm dunkel. Im Fallen gehört er zur neuen Haltung */
  function schatten(x, a, t) {
    const g = gestalt(a, a.pose), s = a.S, px = a.x + a.dx, b = a.sinkt && a.phase && a.bogen; if (a.a <= 0 || !b && !g.i) return; let i; if (b) { const h = b.naturalHeight, n = 'fall' + b.src.slice(-15) + a.phase; if (!farbig.has(n + '#000')) { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(b, (a.phase - 1) * h, 0, h, h, 0, 0, 256, 256); i = schablone({ i: c, n }, '#000'); } else i = farbig.get(n + '#000'); } else i = schablone(g, '#000');
    if (S.wurf && a.id == 'QUELLE' && a.hilft) { x.globalAlpha = a.a; x.beginPath(); x.ellipse(px + s * .05, a.y + a.dy - s * .055, s * .35, s * .085, 0, 0, 7); x.fillStyle = '#000'; x.fill(); x.globalAlpha = 1; return; }   /* flach und rund: Der Schatten liegt dicht um den Rand */
    if (!i) return; if (S.wurf) return wurfschatten(x, a, i, px, a.y + a.dy, s, gewendet(a, g), t, g.i ? oben(g) : 0);
    x.save(); x.globalAlpha = a.a * .8; x.translate(px, a.y + a.dy); x.transform(1, 0, S.licht_x < px ? -.9 : .9, -.17, 0, -2); if (gewendet(a, g)) x.scale(-1, 1); x.drawImage(i, -s / 2, -s * FUSS, s, s); x.restore();
  }
  const farbe = document.createElement('canvas').getContext('2d');
  /* Quer ist wenig Höhe: Reißt er die Fackel hoch, geht er so weit in die Knie, dass die Flamme im Bild bleibt */
  const knie = (a, g) => { const o = a.held != null && !g.steil && FACKEL[g.n]; return o ? Math.max(.84, Math.min(1, (a.y + a.dy) / ((FUSS - o[1] + .15) * a.S))) : 1; };
  function male(x, a, t) {
    const g = gestalt(a, a.pose);
    if (a.a <= 0) return;
    const s = a.S, px = a.x+a.dx, py = a.y+a.dy;
    const X = -s/2, Y = -s*FUSS, dreh = gewendet(a, g);
    const fall = a.sinkt && a.phase && a.bogen;
    if (!fall && !g.i) return;
    x.save(); x.translate(px,py);
    x.rotate(a.rot); x.scale(dreh ? -a.sx : a.sx,a.sy * knie(a, g));
    x.globalAlpha = a.a;
    if (fall) {
      // Eine Textur pro Typ, zwei quadratische Zellen mit gleichem Fußpunkt.
      const i = a.bogen, h = i.naturalHeight;
      x.drawImage(i,(a.phase-1)*h,0,h,h,X,Y,s,s);
      x.restore();
      return;
    }
    const at = atem(a, t), n = at ? 24 : 1, sch = at ? oben(g) : 0;
    const streif = (i, dx = 0, dy = 0) => { const W = i.naturalWidth || i.width, H = i.naturalHeight || i.height; for (let q = 0; q < n; ++q) { const [u, v, w] = at ? zug(a, s, at, Math.max(0, Math.min(1, (FUSS - (q + .5) / n) / (FUSS - sch)))) : [0, 0, 0]; x.drawImage(i, 0, H * q / n, W, H / n, X + dx + u - s * w / 2, Y + dy + s * q / n + v, s * (1 + w), s / n + (n > 1 ? .8 : 0)); } };
    const deck = (farbe,k,dx=0,dy=0) => {
      if (k <= .005) return;
      const i = schablone(g,farbe);
      if (i) { x.globalAlpha = a.a*k; streif(i,dx,dy); }
    };
    // Schmale, gerichtete Lichtkante, kein flächiger Leuchtrand.
    const rand = Math.min(1.55,Math.max(.7,s*.007));
    const links = S.licht_x < px != !!dreh;
    if (S.art !== 'ende') {
      deck('#060509', .84, links ? rand : -rand, rand);
      deck('#f6d29e', a.held != null ? .36 : .52, links ? -rand : rand,-rand*.55);
    }
    x.globalAlpha = a.a;
    /* Tönungen (Treffer, Gift, Wut) kommen vorher auf die ganze Figur, sonst sähe man die Streifen */
    const ton = [[a.held != null ? '#5f8a24' : '#ff6a1c', !a.sinkt && a.gift ? (.10+.06*Math.sin(t*3+a.takt))*Math.min(1,.5+a.gift/12) : 0], ['#c81c10', !a.sinkt && a.wut ? Math.min(.25,.06+a.wut*.012)*(.75+.25*Math.sin(t*5+a.takt)) : 0], [a.bf, a.blitz]].filter(q => q[1] > .005);
    if (ton.length) { const w = Math.max(8, Math.round(s * Math.min(3, devicePixelRatio || 1))), c = farbe.canvas; if (c.width != w) c.width = c.height = w; farbe.globalCompositeOperation = 'source-over'; farbe.globalAlpha = 1; farbe.clearRect(0, 0, w, w); farbe.drawImage(g.i, 0, 0, w, w); farbe.globalCompositeOperation = 'source-atop'; for (const [f, k] of ton) { farbe.globalAlpha = Math.min(1, k); farbe.fillStyle = f; farbe.fillRect(0, 0, w, w); } streif(c); } else streif(g.i);
    if (a.id == 'QUELLE' && !R.ruhig()) for (let i = 0; i < 2; ++i) { const k = (t * .32 + i * .5 + a.takt) % 1; x.globalAlpha = a.a * Math.sin(k * Math.PI) * .5; x.strokeStyle = '#d6fff6'; x.lineWidth = Math.max(.7, s * .005); x.beginPath(); x.ellipse(-.025 * s, (.755 - FUSS) * s, s * (.03 + .13 * k), s * (.008 + .033 * k), 0, 0, 7); x.stroke(); }   /* nur das Wasser bewegt sich */
    x.restore();
  }
  /* Hochformat: Im Kampf blickt man steiler hinab, die Bodenplatten reichen bis unten (Wand bis BODEN der Höhe, im Bild endet sie bei LINIE). Bilder von Orten sind nur im linken Teil gemalt; der füllt dann die Breite. */
  /* Wo der Boden beginnt (Anteil der Höhe), richtet sich nach den Füßen: Wer weiter oben steht, steht weiter hinten, nie an der Wand. Quer ab drei Gegnern, hoch bei zwei Reihen reicht er deshalb weiter zurück (PK, 29.12.2026). */
  const kante = (b, h) => S.hoch && h > b * .5 ? .5 : 1 - .145 * Math.max(h, 270) / h, boden = (b, h) => Math.min(kante(b, h), S.boden || 1);
  const LINIE = .765, kampfsteil = (b, h) => S.art == 'kampf' && S.hoch && h > b * .5, ortbreite = (b, h) => S.hoch ? Math.max(h * 2560 / 1229, b * 2.45) : Math.max(b, h * 2560 / 1229);
  function bild(x, b, h, t, dt) {
    if (R.ruhig()) t = 0;
    const z = S.zone; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#050203'; x.fillRect(0, 0, b, h); const wack = S.ruck * 5, wx = wack * Math.sin(t * 71), wy = wack * Math.cos(t * 83), nah = 1 + S.nah * .13; x.save(); x.translate(b * S.nx, h * .72); x.scale(nah, nah); x.translate(-b * S.nx + wx, -h * .72 + wy);
    const steil = kampfsteil(b, h), lag = S.art == 'lager', kampf = S.art == 'kampf', bo = kampf ? boden(b, h) : 0, H = steil ? h * .5 / LINIE : Math.max(h, 270) * (kampf ? 1 - .5 * (kante(b, h) - bo) : 1), y0 = kampf ? h * bo - H * LINIE : h - H, y1v = steil ? 0 : h - H * .91, ziehe = (i, k, vorn) => { if (!i) return; const W = H * i.naturalWidth / i.naturalHeight, c = S.cam * k; const m = S.tiefer ? 40 + b * .1 : 40; for (let n = Math.floor((c - m) / W); n * W - c < b + m; ++n) { x.save(); x.translate(n * W - c, vorn && kampf ? y1v : y0); if (n & 1) { x.translate(W, 0); x.scale(-1, 1); } if (kampf && vorn && !steil) { const iw = i.naturalWidth, ih = i.naturalHeight, auf = Math.min(0, -H * .17 - y1v); x.drawImage(i, 0, 0, iw, ih * .5, 0, auf, W + .8, H * .5); x.drawImage(i, 0, ih * .5, iw, ih * .5, 0, H * .5, W + .8, H * .5); }   /* Gewölbe und Wurzeln hängen über den Köpfen, auch wenn der Raum hoch ist */
      else if (kampf && k != 1 && (steil || !vorn)) { const iw = i.naturalWidth, ih = i.naturalHeight, o = vorn ? .5 : LINIE, u = vorn ? .88 : LINIE, y1 = vorn ? H * .88 + h - H : H * LINIE, da = vorn ? H * .12 : h * (1 - bo), q = Math.min(1 - u, da / H); x.drawImage(i, 0, 0, iw, ih * o, 0, 0, W + .8, H * o); x.drawImage(i, 0, ih * u, iw, ih * q, 0, y1 - .5, W + .8, da + 1); } else x.drawImage(i, 0, 0, W + .8, H); x.restore(); } };
    /* Hochkant ein eigener Boden, der am Fuß der Wand beginnt und nach vorn größer wird; waagerecht nahtlos. Ist unten weniger Platz, fehlt sein vorderer Teil */
    const gang = () => { ziehe(ort(z, 'hinten'), .8); const i = S.hoch && R.bild(`rot/orte/${ZN[z]}_boden`); if (i) { const y = kampf ? h * bo : h - H * (1 - LINIE), da = h - y + 2, W = Math.max(b * 1.12, da * 4 / 3), iw = i.naturalWidth, m = S.tiefer ? 40 + b * .1 : 40, c = S.cam + (W - b) / 2; for (let n = Math.floor((c - m) / W); n * W - c < b + m; ++n) x.drawImage(i, 0, 0, iw, Math.min(i.naturalHeight, da / W * iw), n * W - c, y, W + .8, da); } ziehe(ort(z, 'mitte'), 1); };
    const opfer = S.art == 'schrein'; let altar = null, herd = null, kalt = null; if (lag || opfer || S.art == 'ende') { const i = R.bild(`rot/orte/${S.art}`) || (lag ? R.eigen('rot-lager', lager) : ort(z, 'hinten')); if (i) { const W = ortbreite(b, h), Hh = W * i.naturalHeight / i.naturalWidth; x.drawImage(i, 0, h - Hh, W, Hh); if (lag && R.hat('rot/orte/lager')) herd = [.171 * W, h - Hh + .822 * Hh, Hh * .15]; if (S.art == 'ende') kalt = [.13 * W, h - Hh + .70 * Hh, .213 * W, h - Hh + .735 * Hh, Hh]; if (opfer) altar = [[.153, .60, 1], [.209, .726, .62], [.2485, .796, .5]].map(q => [q[0] * W, h - Hh + q[1] * Hh, q[2] * Hh * .085]); } } else if (S.tiefer) { const y = kampf ? h * bo : h - H * (1 - LINIE); x.save(); x.translate(b / 2, y); x.scale(S.tiefer, S.tiefer); x.translate(-b / 2, -y); gang(); x.restore(); } else gang();
    /* Lichtquelle */
    const ich = S.ich;
    let lx = b * .13, ly = h * .5, fs = 0, hand = false, am = null;
    if (altar) { [lx, ly] = altar[0]; ly -= h * .06; }
    else if (lag) { lx = herd ? herd[0] : S.feuer_x || b * .17; ly = herd ? herd[1] : h * .86; }
    else if (ich && ich.a && !kalt) {
      // Der Held hält die Fackel in jeder Haltung, ihr Licht kommt immer genau von dort.
      const g = gestalt(ich, ich.pose);
      const stab = g.steil ? !!FACKEL[g.n] : /_(stehen|gehen[1-4]|angriff|abwehr|getroffen|schwach)$/.test(g.n); hand = true;
      const stand = FACKEL[(g.steil ? 'hoch ' : '')+'held'+ich.held+'_stehen'] || [.815,.185];
      const o = stab && FACKEL[g.n] || stand;
      lx = ich.x + (stab ? ich.dx : 0) + (o[0]-.5)*ich.S*(ich.sx < 0 ? -1 : 1);
      ly = ich.y + (stab ? ich.dy : 0) + (o[1]-FUSS)*ich.S*knie(ich, g);
      am = o; if (stab) { fs = o[4] === 0 ? 0 : ich.S*.10; const at = atem(ich, t); if (g.i && at) { const [u, v, w] = zug(ich, ich.S, at, Math.max(0, Math.min(1, (FUSS-o[1])/(FUSS-oben(g))))); lx += (u + (o[0]-.5)*ich.S*w)*(ich.sx < 0 ? -1 : 1); ly += v; } }
    }
    /* die Flamme sitzt genau an der Fackel, ihr Licht gleitet beim Wechsel der Haltung nach, sonst sprängen alle Schatten */
    const fx = lx, fy = ly; if (am) { const v = S.schein, k = !v || R.ruhig() || S.wendet || Math.abs(v.b - b) > 1 ? 1 : 1 - Math.exp(-dt * 16), zu = (a, b) => a + (b - a) * k, n = { x: lx, y: ly, o: am[2] || .47, h: am[3] || .62 }; S.schein = v ? { x: zu(v.x, n.x), y: zu(v.y, n.y), o: zu(v.o, n.o), h: zu(v.h, n.h), b } : { ...n, b }; lx = S.schein.x; ly = S.schein.y; } else S.schein = null;
    S.licht_x = lx; S.linie = kampf ? h * bo : h - H * (1 - LINIE); S.lampe = ich ? { x: lx, y: Math.max(ich.y + (S.linie - ich.y) * .42, S.schein ? ich.y + (S.schein.o - FUSS) * ich.S : 0), h: ich.S * (S.schein ? S.schein.h : .62), hand } : null; S.wurf = !!S.lampe && (S.steil || hand);
    if (S.wurf && !S.steil) { S.lampe.y = ich.y + Math.max(46, ich.S * .5); S.lampe.h = Math.max(ich.S * .45, ich.y - ly); }   /* quer steht das Licht etwas vor den Figuren: Der Schatten geht über den Boden und die Wand hinauf */

    S.brennt = fs > 0 && [fx, fy];   /* für die Prüfung: Die Fackel darf nie weg sein */
    const raum = S.wurf ? [...S.weg, ...S.h].filter(a => a.id == 'QUELLE' && a.hilft) : [];   /* Der Brunnen neben dem Helden gehört zum Raum: Er bekommt das Licht der Fackel, und der Schatten des Helden fällt über ihn */
    const alle = S.art == 'ende' ? [] : [...S.weg, ...S.l, ...S.h, ...(ich ? [ich] : [])];
    if (S.wurf) { const B = Math.ceil(b / 2), HH = Math.ceil(h / 2); if (dunkel.width != B || dunkel.height != HH) { dunkel.width = B; dunkel.height = HH; } dx2.setTransform(1, 0, 0, 1, 0, 0); dx2.clearRect(0, 0, B, HH); dx2.scale(.5, .5); const selbst = ich && S.lampe.hand && gestalt(ich, ich.pose).steil; for (const a of alle) if (a != ich || !selbst) schatten(dx2, a, t); x.globalAlpha = .86; x.drawImage(dunkel, 0, 0, B * 2, HH * 2); x.globalAlpha = 1; for (const a of raum) male(x, a, t); if (selbst) eigenschatten(x, ich, gestalt(ich, ich.pose), ich.x + ich.dx, ich.y + ich.dy, t); } else for (const a of alle) schatten(x, a, t);
    /* Dunkelheit als Lichtkarte, dann mal genommen */
    const q = 5, kb = Math.ceil(b / q), kh = Math.ceil(h / q); if (karte.width != kb || karte.height != kh) { karte.width = kb; karte.height = kh; } const irr = S.irr, fl = 1 + R.flacker(t) * (.035 + irr * .06), an = (S.art == 'ende' ? .25 : 1) * S.licht; kx.globalCompositeOperation = 'source-over'; const gr = lag ? [62, 60, 92] : [[50, 40, 48], [40, 44, 62], [48, 32, 58]][z].map((v, i) => v - irr * [28, 26, 22][i]); kx.fillStyle = `rgb(${gr.map(v => Math.max(6, v + S.blitz * 120) | 0)})`; kx.fillRect(0, 0, kb, kh); kx.globalCompositeOperation = 'lighter';
    if (kalt) { schein(kx, kalt[0] / q, kalt[1] / q, kalt[4] * .62 / q, 'rgba(142,150,186,1)', 1); schein(kx, kalt[2] / q, kalt[3] / q, kalt[4] * .3 / q, 'rgba(255,120,50,1)', .75 + R.flacker(t) * .2); } const r = (lag ? h * 1.15 : Math.max(b * .62, h) * (1.12 - irr * .52)) * fl * (.55 + .45 * an); schein(kx, lx / q, ly / q, r / q, `rgba(255,${176 - irr * 22 | 0},${104 - irr * 30 | 0},1)`, an); schein(kx, lx / q, ly / q, r * .5 / q, 'rgba(255,190,120,.8)', an);
    if (!lag && !opfer && S.art != 'ende') schein(kx, b * (steil ? .5 : .62) / q, h * (steil ? .36 : .55) / q, (steil ? h * .5 : b * .5) / q, 'rgba(190,136,116,.95)', 1 - irr * .5); for (const a of S.l) { schein(kx, (a.x + a.dx) / q, (a.y - a.S * .4) / q, a.S * .62 / q, 'rgba(150,116,104,1)', a.a * (.12 + irr * .6)); if (a.gift) schein(kx, (a.x + a.dx) / q, (a.y - a.S * .25) / q, a.S * .55 / q, 'rgba(255,120,40,.7)', Math.min(1, .3 + a.gift / 14) * (1 + R.flacker(t, a.takt) * .15)); if (a.boss) schein(kx, a.x / q, (a.y - a.S * .5) / q, a.S * .7 / q, 'rgba(150,40,30,.55)'); }
    if (S.lampe && S.lampe.hand && S.steil) schein(kx, (lx + ich.S * .3) / q, (ich.y - ich.S * .05) / q, ich.S * 1.2 * fl / q, 'rgba(255,186,120,1)', an * (1 - irr * .4));   /* und beleuchtet den Boden um ihn, darin liegt sein Schatten */
    if (S.steil && kampf) schein(kx, (lx + (b * .5 - lx) * .7) / q, (S.linie - h * .06) / q, b * .8 * fl / q, 'rgba(255,180,112,.62)', an * (1 - irr * .55));   /* die Fackel reicht bis an die Wand, davor stehen die Schatten */
    for (const a of raum) schein(kx, (a.x + a.dx) / q, (a.y - a.S * .16) / q, a.S * .62 / q, 'rgba(150,205,190,1)', a.a * (S.steil ? .95 : .4));   /* das heilende Wasser leuchtet schwach */
    for (const p of staub.l) if (p.hell) schein(kx, p.x / q, p.y / q, p.hell / q, 'rgba(255,170,90,.8)', 1 - p.alter / p.ms);
    x.globalCompositeOperation = 'multiply'; x.imageSmoothingEnabled = true; x.drawImage(karte, -wx - 12, -wy - 12, b + 24, h + 24); x.globalCompositeOperation = 'source-over';
    // Lichtkarte betrifft Wand, Pfeiler und Boden. Spielfiguren bleiben lesbar.
    if (!lag && !opfer && !kalt) {
      x.save(); x.fillStyle=S.steil?'rgba(9,8,12,.18)':'rgba(9,8,12,.32)';
      x.fillRect(-20,-20,b+40,h+40); x.restore();
    }
    for (const a of S.weg) if (!raum.includes(a)) male(x, a, t); for (const a of S.steil ? S.l.slice().sort((p, q) => p.y + p.dy - q.y - q.dy) : S.l) male(x, a, t); for (const a of S.h) if (!raum.includes(a)) male(x, a, t); if (ich) male(x, ich, t);
    staub.geh(x, dt);
    if (!lag && !opfer && S.art != 'ende') ziehe(ort(z, 'vorn'), 1.55, true);
    /* was selbst leuchtet, kommt nach der Dunkelheit */
    if (altar) altar.forEach(([X, Y, s], i) => flamme(x, X, Y, s, t + i * 1.7, S.licht)); else if (lag) feuer(x, lx, ly, herd ? herd[2] * .80 : h * .125, t, 1, true); else if (fs && S.art != 'ende') { feuer(x, fx, fy, fs * (1.15 - irr * .42) * (.75 + .25 * an), t, Math.min(1, .6+.4*an), false); x.globalCompositeOperation = 'lighter'; schein(x, fx, fy, fs * 3.2, 'rgba(255,140,50,.30)', an * fl); x.globalCompositeOperation = 'source-over'; }
    for (const p of staub.l) if (p.glut) { x.globalAlpha = 1 - p.alter / p.ms; x.globalCompositeOperation = 'lighter'; p.art(x, p, p.alter / p.ms); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.restore();
    /* schwebender Staub im Fackelschein, Glut an Brennenden */
    if (!R.ruhig()) { if (Math.random() < dt * 7) staub.dazu({ x: lx + R.wurf(-r * .5, r * .7), y: R.wurf(h * .15, h * .85), vx: R.wurf(-5, 7), vy: R.wurf(-5, 2), ms: 2600, art: koernchen }); for (const a of S.l) if (a.gift && Math.random() < dt * Math.min(9, 2 + a.gift * .5)) staub.dazu({ x: a.x + R.wurf(-.17, .17) * a.S, y: a.y - R.wurf(.02, .4) * a.S, vx: R.wurf(-6, 6), vy: R.wurf(-34, -14), ms: 800, glut: 1, art: funke('#ff8a34', 1.5) }); if (lag && Math.random() < dt * 9) staub.dazu({ x: lx + R.wurf(-6, 6), y: ly - 8, vx: R.wurf(-8, 12), vy: R.wurf(-60, -28), ms: 1500, glut: 1, art: funke('#ffa24a', 1.1) }); }
    if (S.blitz > 0) S.blitz = Math.max(0, S.blitz - dt * 5);
  }
  const koernchen = (x, p, k) => { x.globalAlpha = Math.sin(k * Math.PI) * .35; x.fillStyle = '#ffd9a6'; x.fillRect(p.x, p.y, 1.3, 1.3); };
  const funke = (f, r) => (x, p, k) => { x.globalAlpha = 1 - k; x.strokeStyle = f; x.lineWidth = r; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .035, p.y - p.vy * .035 + .4); x.stroke(); };
  const brocken = (f, r) => (x, p, k) => { x.globalAlpha = 1 - k; x.fillStyle = f; x.save(); x.translate(p.x, p.y); x.rotate(p.x * .2); x.fillRect(-r / 2, -r / 2, r, r * .7); x.restore(); };
  const hieb = (f, d, s) => (x, p, k) => { x.globalAlpha = (1 - k) * .9; x.strokeStyle = f; x.lineCap = 'round'; x.lineWidth = s * .05 * (1 - k); x.beginPath(); x.arc(p.x - d * s * .32, p.y + s * .05, s * .46, d > 0 ? -1.15 : Math.PI + 1.15, d > 0 ? -1.15 + 2.1 * R.raus(Math.min(1, k * 2.2)) : Math.PI + 1.15 - 2.1 * R.raus(Math.min(1, k * 2.2)), d < 0); x.stroke(); };
  const spritzer = (a, d, n, f, tempo = 150) => { for (let i = 0; i < n; ++i) staub.dazu({ x: a.x + a.dx + R.wurf(-.05, .05) * a.S, y: a.y - a.S * R.wurf(.35, .55), vx: d * R.wurf(.1, 1) * tempo, vy: R.wurf(-1, .3) * tempo * .8, g: 420, ms: R.wurf(260, 560), glut: 1, hell: i ? 0 : a.S * .3, art: funke(f, 1.8) }); };

  /* ---------------- Ablauf der Ereignisse */
  // Nur die Darstellung besitzt die auslaufende Figur. Ereignisse benutzen
  // die Instanz aus der alten Liste, nie den neu belegten Index.
  function abgang(a, flucht) {
    if (a.sinkt || a.flieht) return;
    const z = Z();
    if (flucht) {
      a.flieht = true;
      z.neben(430, (k,aus) => {
        if (a.id == 'DIEB') a.pose = 'voll'; else if (!S.steil) a.sx = -1; a.dx = k*k*a.S*2; a.a = 1-k*k;
        if (aus) S.weg = S.weg.filter(q => q !== a);
      });
      return;
    }
    a.sinkt = true; a.phase = 0; a.pose = 'getroffen';
    a.sx = a.sy = 1; a.rot = a.dy = 0;
    a.bogen = fallbild(a);
    const dauer = a.id === 'WAECHTER' ? 900 : a.boss ? 640 : /^(KLEIN|TEIL$)/.test(a.id) ? 380 : 470;
    const weg = a.id === 'WAECHTER' ? 0 : Math.min(a.S*.047,Math.max(0,S.b-a.x-a.S*.49));
    z.neben(dauer,(k,aus) => {
      // Der Aufprall steht am Anfang der Sequenz, nicht am Ende des Ausfalls.
      a.blitz = .46*Math.max(0,1-k/.095);
      const w = weg*R.raus(Math.min(1,k/.22)); a.dx = S.steil ? w*.35 : w; a.dy = S.steil ? -w*.5 : 0;   /* hochkant fällt man nach hinten in den Gang */
      a.phase = k < .21 ? 0 : k < .48 ? 1 : 2;
      if (!a.phase && !a.bogen) a.bogen = fallbild(a);
      // Fehlt der Bogen, bleibt die Trefferpose unverzerrt.
      a.a = 1-R.weich(Math.max(0,(k-(a.bogen ? .70 : .28))/(a.bogen ? .30 : .72)));
      if (aus) { a.a = 0; a.bogen = null; S.weg = S.weg.filter(q => q !== a); }
    });
  }
  const treffer = (a, von, n, o = {}) => {                  /* a wird getroffen, Wucht nach Anteil am Höchstleben */
    if (a.sinkt || a.flieht) return;
    const w = Math.min(1, n / Math.max(12, a.max || 40)), d = a.held != null ? -1 : 1, z = Z(), dauer = 230 + w * 190; if (o.funken) spritzer(a, d, 9, '#ffd9a0'); else spritzer(a, d, 5 + w * 10 | 0, o.brand ? '#ff8a34' : '#d8402f', 110 + w * 120); if (o.hieb) staub.dazu({ x: a.x + a.dx, y: a.y - a.S * .45, ms: 240, glut: 1, hell: a.S * .5, art: hieb(o.brand ? '#ff9a4a' : '#fff2dc', o.hieb, a.S) });
    if (!o.brand) { S.blitz = Math.max(S.blitz, .25 + w * .6); } a.bf = o.brand ? '#ff9a4a' : '#fff'; if (o.final) abgang(a,false); else z.neben(dauer, (k, aus) => { if (a.sinkt || a.flieht) return; a.blitz = aus ? 0 : Math.max(0, .85 - k * 3); if (o.block) a.pose = aus ? ruhe(a) : 'abwehr'; else a.pose = aus ? ruhe(a) : 'getroffen'; const r = aus ? 0 : d * R.zurueck(Math.sqrt(k)) * a.S * (.04 + w * .10) * (o.block ? .4 : 1); a.dx = S.steil ? r * .4 : r; if (S.steil || a.dy) a.dy = -r * .5; });
    z.neben(220 + w * 160, (k, aus) => { S.ruck = aus ? 0 : (1 - k) * (.25 + w) * (o.block ? .4 : 1); });
  };
  const ruhe = a => a.held != null && S.art == 'ende' ? 'gefallen' : a.held != null && a.teil < .3 ? 'schwach' : 'stehen';
  const ausfall = (a, ziel, f) => {                         /* vorspringen, kurz stehen, zurück; f beim Aufprall. Quer zur Seite, hochkant geradewegs auf den anderen zu */
    const z = Z(), d = a.held != null || a.hilft ? 1 : -1, X = ziel ? ziel.x - a.x : d * 200, Y = ziel ? ziel.y - a.y : S.steil ? -d * 120 : 0; let vx, vy, ux = d, uy = 0;
    if (S.steil) { const l = Math.hypot(X, Y) || 1, w = Math.min(l * .42, a.S * .5); ux = X / l; uy = Y / l; vx = ux * w; vy = uy * w; } else { vx = d * Math.min(Math.abs(X) * .42, a.S * .62); vy = Y * .34; }
    z.dann(70, k => { a.dx = -ux * a.S * .05 * k; a.dy = -uy * a.S * .05 * k; a.sx = 1 - .03 * k; }); z.dann(75, k => { a.pose = 'angriff'; a.sx = 1; a.dx = vx * R.raus(k); a.dy = vy * R.raus(k); S.nah = Math.max(S.nah, k * .8); S.nx = ziel ? Math.min(.8, Math.max(.15, (ziel.x + a.x) / 2 / (S.b || 750))) : .5; });
    z.dann(0, f); z.dann(110, () => { }); z.dann(190, (k, aus) => { if (k > .35) a.pose = ruhe(a); a.dx = vx * (1 - R.weich(k)); a.dy = vy * (1 - R.weich(k)); S.nah = .8 * (1 - k); if (aus) { a.dx = a.dy = 0; S.nah = 0; } });
  };
  /* Lange Tiere sind von vorn viel schmaler als von der Seite; damit sie hochkant nicht schrumpfen, werden sie größer gezeichnet. Niedrige füllen nur ein gutes Drittel ihres Bilds: Bei ihnen zählt der Platz für den Körper, nicht für das Bild */
  const VORN = { KLEIN: 1.25, KLEIN_GIFT: 1.2, TEIL: 1.1, RAECHER: 1.25, GIFTER: 1.18, PLAGE: 1.18, STACHEL: 1.15, GHUL: 1.06, TEILER: 1.06 }, NIEDRIG = /^(KLEIN|TEIL$)/;
  /* Staffelung hochkant wie in Gelb (PK, 30.12.2026): 0 vorn, 1 hinten. Außen steht man vorn, zur Mitte hin weiter hinten. Zu viert steht von den Inneren der linke hinten, dort sind schon Fackel und Kopf des Helden; wer später hilft, wartet immer hinter den anderen. Fünf und sechs stehen in Dreierreihen */
  const HILFT = /^(SOELDNER|QUELLE)$/, hinten = (l, i) => {
    const w = l.length > 4 ? 3 : l.length, r = i - i % w, z = l.slice(r, r + w).map(g => HILFT.test(g.id)), n = z.length, j = i % w; if (n < 3) return z[j] ? .5 : 0; if (!j || j == n - 1) return 0;
    return n == 3 || (j == 1) == !(z[2] && !z[1]) ? 1 : .5;
  };
  /* Hochkant wird nach Köpfen gestellt (PK, 30.12.2026): Kopf, linker und rechter Rand der Figur als Anteil der Bildbreite. In einer Reihe haben alle denselben Abstand, gemessen am optischen Schwerpunkt: vor allem der Kopf, zu drei Zehnteln die Körpermitte. So rückt ein gespiegeltes Tier, dessen Körper außen liegt, von selbst nach innen, und die Lücke in der Mitte schließt sich; beim Oger, der auch vor dem Kopf viel Körper hat, ändert sich nichts */
  const MASS = { ANGREIFER: [.455, .25, .73], BRECHER: [.63, .2, .8], DIEB: [.405, .2, .8], GHUL: [.385, .2, .8], GIFTER: [.435, .24, .76], HELFER: [.465, .28, .72], KLEIN_GIFT: [.44, .31, .69], KLEIN: [.43, .35, .69], PANZER: [.405, .26, .74], RAECHER: [.32, .23, .77], SOELDNER: [.47, .21, .79], STACHEL: [.305, .19, .81], STRESSER: [.535, .23, .77], STURM: [.43, .12, .88], TEILER: [.48, .17, .83], TEIL: [.45, .27, .73], UHR: [.565, .11, .89], WACHSER: [.405, .11, .89], WAECHTER: [.457, .19, .81], ZAEHER: [.53, .1, .9], ZAEHLER: [.5, .24, .75], B_RUFER: [.43, .23, .77], B_SPIEGEL: [.445, .2, .8], B_STRESS: [.5, .24, .76], B_UHR: [.455, .22, .78], B_WACHS: [.47, .19, .82] }, mass = id => MASS[BILD[id] || id] || [.5, .2, .8];
  const nachKoepfen = (l, mitte, gr, links, b) => {
    const w = l.length > 4 ? 3 : l.length, k = [], schwer = i => { const [o, a, z] = mass(l[i].id); return ((a + z) / 2 - o) * .3 * gr[i] * (links[i] ? -1 : 1); }, rand = (i, seite) => { const [o, a, z] = mass(l[i].id); return (seite < 0 != links[i] ? o - a : z - o) * gr[i]; };   /* wie weit der Körper vom Kopf aus reicht */
    for (let r = 0; r < l.length; r += w) {
      const n = Math.min(w, l.length - r), e = r + n - 1, zu = n == 2 ? b * .03 : 0, im = (i, x) => Math.max(rand(i, -1) - b * .02, Math.min(b * 1.02 - rand(i, 1), x - schwer(i))) + schwer(i), ab = () => [im(r, mitte(r) + zu), im(e, mitte(e) - zu)]; let [x0, x1] = ab();
      for (let v = 0; v < 6 && n > 1 && x1 - x0 < (mitte(e) - mitte(r)) * .76; ++v) { for (let i = r; i <= e; ++i) gr[i] *= .96; [x0, x1] = ab(); }   /* breite Körper: lieber etwas kleiner als Kopf an Kopf */
      for (let i = 0; i < n; ++i) { (k.schwer ||= [])[r + i] = n > 1 ? x0 + (x1 - x0) * i / (n - 1) : x0; k[r + i] = k.schwer[r + i] - schwer(r + i); }
    }
    return k;
  };
  let REIHE = [], GUTES = [];
  function spiele(e, C) {
    const z = Z(), l = S.l.slice(), ich = S.ich; if (!ich || !e.length || R.ruhig()) return null; z.fertig(); l.splice(0, l.length, ...S.l); const letzter = new Map(); let brand = false, schlag = null, i = 0, bei = null; const nimm = f => z.dann(0, f);
    for (const x of e) { if (![C.E_TREFFER, C.E_TOT].includes(x.t)) bei = null; switch (x.t) {
      case C.E_GIFT_WIRKT: brand = true; break;
      case C.E_TREFFER: {
        const a = l[x.a]; if (!a) break;
        const n = x.b, b = brand; brand = false;
        const o = b ? {brand:1} : {funken:x.c>0 && n<=0,block:n<=0};
        if (b) { letzter.set(a,o); nimm(() => treffer(a,null,n,o)); z.warte(90); }
        else if (schlag) {
          if (++schlag.n < 7) { schlag.f.push([a,n,o]); letzter.set(a,o); }
        } else {
          const s = schlag = {n:1,f:[[a,n,o]]}, bei0 = bei; letzter.set(a,o);
          ausfall(bei || ich,a,() => s.f.forEach(([q,m,opt],j) => {
            opt.hieb = j%2 ? -1 : 1;
            // z.neben(1) kann auf hochfrequenten Displays mehrmals laufen.
            z.neben(0,() => treffer(q,bei0 || ich,m,opt),j*75);
          }));
        }
        break;
      }
      case C.E_TOT: case C.E_FLUCHT: {
        const a = l.splice(x.a,1)[0]; if (!a) break;
        a.geht = 1; S.weg.push(a);
        const flucht = x.t === C.E_FLUCHT, o = letzter.get(a);
        if (!flucht && o) o.final = true;
        else nimm(() => abgang(a,flucht));
        schlag = null;
        break;
      }
      case C.E_ANGRIFF: { schlag = null; const a = x.c ? l[x.c - 1] : null, n = x.a - x.b, bl = x.b; if (!a) { nimm(() => treffer(ich, null, n, { block: n <= 0, funken: n <= 0 })); break; } if (++i > 9) break; ausfall(a, ich, () => treffer(ich, a, n > 0 ? n : bl * .5, { hieb: -1, block: n <= 0, funken: n <= 0 })); break; }
      case C.E_RUE: nimm(() => { for (let j = 0; j < 7; ++j) staub.dazu({ x: ich.x + R.wurf(-.2, .25) * ich.S, y: ich.y - R.wurf(.1, .7) * ich.S, vx: 0, vy: -26, ms: 420, glut: 1, art: funke('#bcd8ee', 2) }); z.neben(320, (k, aus) => { ich.bf = '#a9cdea'; ich.blitz = aus ? 0 : R.zurueck(k) * .4; if (!ich.geht) ich.pose = aus ? ruhe(ich) : 'abwehr'; }); }); break;
      case C.E_GEGNER_RUE: { const a = l[x.a]; if (a) nimm(() => z.neben(320, (k, aus) => { a.bf = '#a9b9c6'; a.blitz = aus ? 0 : R.zurueck(k) * .4; })); break; }
      case C.E_GEGNER_GIFT: { const a = l[x.a]; if (a) nimm(() => { for (let j = 0; j < 9; ++j) staub.dazu({ x: a.x + R.wurf(-.2, .2) * a.S, y: a.y - R.wurf(0, .3) * a.S, vx: R.wurf(-16, 16), vy: R.wurf(-90, -30), ms: R.wurf(360, 800), glut: 1, hell: j ? 0 : a.S * .5, art: funke('#ff9a3c', 1.8) }); }); break; }
      case C.E_WUT: { const a = l[x.a]; if (a) nimm(() => z.neben(380, (k, aus) => { a.bf = '#d8261a'; a.blitz = aus ? 0 : R.zurueck(k) * .6; if (!a.sinkt) a.sy = 1; })); break; }
      case C.E_DU_GIFT: case C.E_GIFT_DU: nimm(() => z.neben(420, (k, aus) => { ich.bf = '#7aa82e'; ich.blitz = aus ? 0 : R.zurueck(k) * .55; })); break;
      case C.E_LEBEN_WEG: nimm(() => { spritzer(ich, -1, 6, '#c4261c', 70); z.neben(280, (k, aus) => { ich.bf = '#c4261c'; ich.blitz = aus ? 0 : (1 - k) * .5; }); }); break;
      case C.E_HEIL: nimm(() => { for (let j = 0; j < 12; ++j) staub.dazu({ x: ich.x + R.wurf(-.2, .2) * ich.S, y: ich.y - R.wurf(0, .4) * ich.S, vy: R.wurf(-50, -20), ms: 900, glut: 1, art: funke('#ffd98a', 1.4) }); }); break;
      case C.E_GEGNER_HEIL: { const a = l[x.a]; if (a) nimm(() => { for (let j = 0; j < 8; ++j) staub.dazu({ x: a.x + R.wurf(-.2, .2) * a.S, y: a.y - R.wurf(0, .5) * a.S, vy: R.wurf(-50, -20), ms: 800, glut: 1, art: funke('#9fd07a', 1.4) }); }); break; }
      case C.E_STRESS: if (x.a) { const v = x.a; nimm(() => z.neben(v > 0 ? 700 : 500, (k, aus) => { S.licht = aus ? 1 : 1 + (v > 0 ? -1 : .5) * R.zurueck(k) * Math.min(.75, .3 + Math.abs(v) * .12); })); } break;
      case C.E_KLAU: { const a = l[x.a]; if (a) nimm(() => { for (let j = 0; j < 8; ++j) staub.dazu({ x: ich.x, y: ich.y - ich.S * .3, vx: (a.x - ich.x) / .7 * R.wurf(.8, 1.1), vy: R.wurf(-190, -120), g: 420, ms: 700, glut: 1, art: funke('#f0c04a', 2.6) }); }); break; }
      case C.E_BRECH: nimm(() => { for (let j = 0; j < 14; ++j) staub.dazu({ x: ich.x + ich.S * .12, y: ich.y - ich.S * R.wurf(.2, .6), vx: R.wurf(-120, 60), vy: R.wurf(-150, 0), g: 520, ms: 700, glut: 1, art: brocken('#a8b6c0', 5) }); }); break;
      /* wer frei ist, wechselt auf deine Seite; wer hilft, schlägt selbst zu oder schenkt Leben */
      case C.E_HELFER: { const a = l.splice(x.a, 1)[0]; schlag = null; if (a) { a.hilft = 1; S.h.push(a); } break; }
      case C.E_HILFT: { const id = REIHE[x.a], a = S.h.find(q => q.id == id); schlag = null; if (!a) break; if (GUTES[x.a] == 1) bei = a; else nimm(() => { for (let j = 0; j < 12; ++j) staub.dazu({ x: a.x + R.wurf(-.2, .2) * a.S, y: a.y - a.S * .3, vx: (ich.x - a.x) / .9 * R.wurf(.7, 1.1), vy: R.wurf(-120, -50), g: 160, ms: 850, glut: 1, hell: j ? 0 : a.S * .4, art: funke('#7fe6d6', 2.2) }); }); break; }
      case C.E_WANDEL: { const a = l[x.a]; if (a) a.teil = 1; schlag = null; nimm(() => z.neben(420, (k, aus) => { S.ruck = aus ? 0 : (1 - k) * .8; })); break; }
      case C.E_BAU: { const a = l[x.a]; if (a) nimm(() => { for (let j = 0; j < 10; ++j) staub.dazu({ x: a.x + R.wurf(-.35, .35) * a.S, y: a.y - R.wurf(0, .4) * a.S, vx: R.wurf(-30, 30), vy: R.wurf(-70, -10), g: 200, ms: R.wurf(350, 700), art: brocken('#8a5a34', 4) }); z.neben(260, (k, aus) => { a.dy = aus ? 0 : -R.zurueck(k) * 4; }); }); break; }
      case C.E_WERT: { const a = l[x.a]; if (a) nimm(() => { for (let j = 0; j < 7; ++j) staub.dazu({ x: a.x + R.wurf(-.1, .3) * a.S, y: a.y - a.S * R.wurf(.75, 1), vy: R.wurf(10, 60), g: 260, ms: 520, glut: 1, art: funke('#f0c04a', 2.4) }); }); break; }
      case C.E_RUNDE: schlag = null; brand = false; break;
    } }
    /* nie länger als rund zwei Sekunden: lange Ketten laufen schneller */
    const rest = z.ende - z.jetzt; if (rest > 1900) { const f = 1900 / rest, j0 = z.jetzt; for (const q of z.l) { q.ab = j0 + (q.ab - j0) * f; q.ms *= f; } z.ende = j0 + 1900; }
    return l;
  }
  /* durch den Gang zum nächsten Ort; r = -1 auf dem Rückweg */
  /* hochkant geht es in die Tiefe: Der Gang kommt näher, wird in der Mitte dunkel, dahinter liegt das nächste Stück. Der Held bleibt am Boden stehen, wo er steht, und schreitet aus; auf dem Rückweg wendet er sich zur anderen Seite */
  function gehe(r, ms = 1250) {
    const ich = S.ich, z = Z(); if (!ich || R.ruhig()) return; z.fertig(); const von = S.cam, weit = 620 * r;
    if (S.steil) {
      ich.geht = 1; for (const a of S.l) a.a = 0;
      z.neben(ms, (k, aus) => {
        const zwei = k >= .5, q = zwei ? k * 2 - 1 : k * 2; S.tiefer = aus ? 0 : zwei ? .88 + .12 * R.raus(q) : 1 + .5 * q * q; S.cam = zwei ? von + weit : von; S.licht = aus ? 1 : zwei ? .2 + .8 * R.weich(q) : 1 - .8 * R.weich(q);
        ich.schritt = k * ms / 230; ich.pose = aus ? ruhe(ich) : 'gehen' + (1 + Math.floor(ich.schritt) % 4); ich.sx = aus ? 1 : r; for (const a of S.l) a.a = aus ? 1 : Math.max(0, q * 1.6 - .6) * zwei; if (aus) ich.geht = 0;
      }); return;
    } ich.geht = 1; for (const a of S.l) a.a = 0; z.neben(ms, (k, aus) => { const p = R.weich(k); S.cam = von + weit * p; ich.schritt = k * ms / 230; ich.pose = aus ? ruhe(ich) : 'gehen' + (1 + Math.floor(ich.schritt) % 4); ich.sx = r; for (const a of S.l) { a.a = Math.min(1, Math.max(0, k * 2 - .9)); a.dx = (1 - p) * weit * .9; } if (aus) { ich.geht = 0; ich.sx = 1; for (const a of S.l) { a.a = 1; a.dx = 0; } } });
  }
  /* m: { art: 'kampf'|'gang'|'lager'|'schrein'|'ende', held, teil, stress, tiefe, gift, max, gegner: [{ id, boss, teil, max, gift, wut }] }; el = Abschnitt, in dem .heldort und .fig die Plätze zeigen */
  function zeige(el, m, e, C) {
    if (m.reihe) { REIHE = m.reihe.map(g => g.id); GUTES = m.reihe.map(g => g.eigen.GUT); }
    if (R.ruhig()) Z().fertig();
    const basis = e && e.length && spiele(e, C) || S.l, z = Z(), R0 = el.getBoundingClientRect(), alt = S.art;
    if (alt && alt !== m.art) staub.l.length = 0;
    /* Wer gerade fällt, bleibt auf dem Boden stehen, auch wenn die Bühne durch andere Züge oder Hinweise höher oder flacher wird */
    if (alt === 'kampf' && m.art === 'kampf' && S.hh && S.hh != R0.height && S.b == R0.width) for (const a of S.weg) a.y = S.hoch && R0.height > R0.width * .5 ? a.y * R0.height / S.hh : a.y + R0.height - S.hh;
    S.hh = R0.height;
    const gedreht = S.b && S.hoch !== !!el.closest('.w-hoch'); if (gedreht) { S.weg.length = 0; staub.l.length = 0; }   /* anderer Zuschnitt: alle stehen sofort an ihrem Platz auf dem Boden, nur die Ansicht dreht sich */
    S.b = R0.width; S.hoch = !!el.closest('.w-hoch'); S.art = m.art; S.zone = zone(m.tiefe); S.irr = Math.min(1, m.stress / 45); const platz = q => { const r = q.getBoundingClientRect(); return { x: r.x - R0.x + r.width / 2, y: r.bottom - R0.y, h: r.height, b: r.width }; };
    const hin = (a, x, y, s, sofort) => { const nr = a.weg = (a.weg || 0) + 1; if (sofort || gedreht || a.S == null || R.ruhig()) { a.x = x; a.y = y; a.S = s; return; } if (Math.abs(a.x - x) + Math.abs(a.y - y) + Math.abs(a.S - s) < 1) return; const v = [a.x, a.y, a.S]; z.neben(260, k => { if (a.weg != nr) return; const p = R.weich(k); a.x = v[0] + (x - v[0]) * p; a.y = v[1] + (y - v[1]) * p; a.S = v[2] + (s - v[2]) * p; }); };
    if (S.sicht !== S.hoch) { const war = S.sicht, nr = S.wnr = (S.wnr || 0) + 1; S.sicht = S.hoch; if (war == null || R.ruhig()) { S.steil = S.hoch; S.wendet = false; } else z.neben(460, (k, aus) => { if (S.wnr != nr) return; S.steil = aus || k >= .5 ? S.sicht : war; S.wendet = !aus && k > .25 && k < .75; }); }
    const h = el.querySelector('.heldort'); if (h) { const p = platz(h), n = !S.ich; if (n) S.ich = figur({}); const i = S.ich; if (m.art == 'lager' && R.hat('rot/orte/lager')) { const W = ortbreite(R0.width, R0.height), Hh = W * 1229 / 2560; p.x = .082 * W; p.y = R0.height - Hh + .818 * Hh; p.h = Hh * .34; } if (m.art == 'ende' && R.hat('rot/orte/ende')) { const W = ortbreite(R0.width, R0.height), Hh = W * 1229 / 2560; p.x = .135 * W; p.y = R0.height - Hh + .75 * Hh; p.h = Hh * .47; } i.held = m.held; i.teil = m.teil; i.max = m.max; i.gift = m.gift; hin(i, p.x, p.y - 3 - (S.hoch && !['lager', 'ende', 'schrein'].includes(m.art) ? R0.height * .055 : 0), p.h / .87, n || alt != m.art);   /* neuer Schauplatz: gleich am Boden stehen, nicht hinübergleiten */  if (!z.voll || n || i.pose == 'rast' || i.pose == 'gefallen') i.pose = ruhe(i); if (m.art == 'lager') { i.pose = 'rast'; S.feuer_x = p.x + p.b * .5 + 12; } if (m.art == 'ende') i.pose = 'gefallen'; i.a = 1; } else S.ich = null; if (alt == 'kampf' && m.art == 'gang' && !R.ruhig()) z.neben(420, (k, aus) => { S.licht = aus ? 1 : .25 + .75 * R.weich(k); }); if (m.art == 'schrein' && alt != m.art && !R.ruhig()) z.neben(900, (k, aus) => { S.licht = aus ? 1 : R.weich(k); });
    const hp0 = el.querySelector('.heldort'), kopfx = hp0 ? platz(hp0).x + platz(hp0).h * .045 : 0, orte = [...el.querySelectorAll('.horde .fig')].map(platz), L = m.gegner || [], ort = i => orte[i] || { x: S.b * .7, y: R0.height, h: 100, b: 100 };
    const gr = L.map((g, i) => { const p = ort(i), kl = g.id.startsWith('KLEIN') ? 1.3 : 1, v = S.hoch && VORN[g.id] ? 1 + (VORN[g.id] - 1) * (L.length == 4 ? .2 : 1) : 1, k = S.hoch ? 1 - hinten(L, i) * .07 : 1; return (S.hoch && NIEDRIG.test(g.id) ? Math.min(p.h / .40, p.b * 1.9 * v, R0.height * .62) : Math.min(p.h * (g.boss ? 1.12 : 1.16) * kl, p.b * (g.boss ? 1.6 : 1.9)) * v) * k; });
    const links = L.map((g, i) => !!(S.hoch && S.ich && !OHNESEITE.test(g.id) && ort(i).x < kopfx - S.b * .04)), hebt = i => S.hoch ? hinten(L, i) * Math.min(ort(i).h * .1, 26) : i % 2 ? 3 : 0, koepfe = S.hoch ? nachKoepfen(L, i => ort(i).x, gr, links, S.b) : null;
    if (koepfe) el.querySelectorAll('.horde .gegner').forEach((x, i) => { if (koepfe[i] != null) x.style.setProperty('--zu', Math.max(-30, Math.min(30, koepfe[i] - ort(i).x)).toFixed(1) + 'px'); });
    const neu = L.map((g, i) => { const da = basis[i], p = ort(i), a = da && da.id == g.id && !da.geht ? da : figur({ id: g.id, boss: g.boss }); a.links = links[i]; a.kopf = koepfe && koepfe[i]; a.schwer = koepfe && koepfe.schwer[i]; hin(a, koepfe ? koepfe[i] - (mass(g.id)[0] - .5) * gr[i] * (links[i] ? -1 : 1) : p.x, p.y - 3 - hebt(i), gr[i], a != da); a.teil = g.teil; a.max = g.max; a.gift = g.gift; a.wut = g.wut; return a; });
    if (m.art == 'kampf' && neu.length) { const nr = S.bodennr = (S.bodennr || 0) + 1, soll = Math.max(.2, (Math.min(...orte.map((p, i) => p.y - (S.hoch && L[i] ? hebt(i) * .5 : 0))) - Math.max(14, R0.height * .09)) / R0.height), von = S.boden; if (!von || alt != 'kampf' || gedreht || R.ruhig()) S.boden = soll; else if (Math.abs(von - soll) > .005) z.neben(260, k => { if (S.bodennr == nr) S.boden = von + (soll - von) * R.weich(k); }); }
    /* Helfer stehen neben dir; wer eben noch gegenüber stand, geht hinüber */
    const hp = [...el.querySelectorAll('.hfig')].map(platz), hda = S.h.slice(); S.h = (m.helfer || []).map((h, i) => { const j = hda.findIndex(q => q.id == h.id), a = j < 0 ? figur({ id: h.id }) : hda.splice(j, 1)[0], p = hp[i] || { x: S.b * .3, y: R0.height, h: 90, b: 90 }; a.hilft = 1; a.dreh = h.id == 'SOELDNER'; a.pose = h.id == 'QUELLE' ? 'hilft' : 'stehen'; a.gift = a.wut = 0; const tief = S.hoch && h.id == 'QUELLE' ? p.h * .3 : 0; hin(a, p.x + tief * .25, p.y - 2 - tief, Math.min(p.h * 1.12, p.b * 1.7) * (tief ? .92 : 1), j < 0); return a; }); for (const a of hda) if (!S.weg.includes(a)) S.weg.push(a), z.neben(600, (k, aus) => { a.a = 1 - k; if (aus) S.weg = S.weg.filter(q => q != a); });
    // Vor dem ersten Schlag asynchron laden. Kein Warten in der Spielschleife.
    const o = S.hoch ? '_hoch' : ''; for (const a of neu) { R.bild(`rot/effekte${o}/${nenne(a)}`); for (const p of ['getroffen', 'angriff']) R.bild(`rot/figuren${o}/${nenne(a)}_${p}`); }
    for (const a of S.ich ? [S.ich, ...neu] : neu) { R.bild(`rot/figuren_hoch/${nenne(a)}_dreh`); R.bild(`rot/figuren${S.hoch ? '' : '_hoch'}/${nenne(a)}_stehen`); }   /* damit das Drehen des Geräts nicht erst laden muss */
    if (S.ich && S.hoch) for (const p of ['stehen', 'angriff', 'abwehr', 'getroffen', 'schwach', 'dreh', 'gehen1', 'gehen2', 'gehen3', 'gehen4']) for (const o of ['figuren', 'schatten']) R.bild(`rot/${o}_hoch/${nenne(S.ich)}_${p}`);
    if (S.ich) R.bild('rot/effekte/'+(m.art === 'lager' ? 'lager' : 'fackel'));
    if (R.ruhig()) { S.weg.length = 0; staub.l.length = 0; }
    else for (const a of S.l) if (!neu.includes(a) && !S.weg.includes(a)) { S.weg.push(a); z.neben(500, (k, aus) => { a.a = Math.min(a.a, 1 - k); if (aus) S.weg = S.weg.filter(q => q != a); }, 350); } S.l = neu;
    R.buehne('rot', el, bild, { takt: 30 });
  }
  /* Vorschau ohne Bühne: Bild oder Umriss für Tore, Listen */
  const schild = (id, boss) => { const q = R.quelle(`rot/figuren/${BILD[id] || id}_${id == 'BAU' ? 3 : 'stehen'}`); return `<img class="klein" alt="" src="${q || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(feind(id, boss))}">`; };
  return { zeige, gehe, schild, S, gestalt, atem, schatten, still: () => S.weg.every(a => a.a <= .03), boden: () => boden(S.b, S.hh) * S.hh };
})();
