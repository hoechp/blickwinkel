/* Regie: Bewegung für alle Welten. Zeichnet auf Leinwände, die das Neuzeichnen der Oberfläche überleben, und rechnet nie mit: Alles hier ist Beiwerk und hält die Bedienung nie auf.
   REGIE.bild(name)                    fertiges Bild aus skins/<welt>/bilder oder null (dann zeichnet die Welt selbst)
   REGIE.buehne(name, el, male, o)     Leinwand name in el hängen; male(x, b, h, t, dt) läuft, solange sie zu sehen ist; o: { takt: Bilder je Sekunde, vorn: true }
   REGIE.zeit(name)                    Zeitlauf einer Bühne: .dann(ms, fn(k)) reiht an, .neben(ms, fn(k), ab) läuft gleichzeitig, .fertig() springt ans Ende
   REGIE.ruhig()                       Gerät wünscht wenig Bewegung: nur ein stehendes Bild */
const REGIE = (() => {
  const LAGER = new Map(), B = new Map(), Z = new Map(), wenig = matchMedia('(prefers-reduced-motion:reduce)'); let laeuft = 0, zuletzt = 0;
  const ruhig = () => wenig.matches, quelle = n => typeof BILDER == 'object' && BILDER[n];
  const bild = n => { let i = LAGER.get(n); if (i) return i.da ? i : null; const q = quelle(n); if (!q) return null; i = new Image(); LAGER.set(n, i); i.decoding = 'async'; i.onload = () => { i.da = true; for (const b of B.values()) b.neu = true; wecke(); }; i.src = q; return null; };
  /* ganze Bilder, die im Quelltext der Welt stehen (SVG) */
  const eigen = (n, svg) => { let i = LAGER.get(n); if (!i) { i = new Image(); LAGER.set(n, i); i.onload = () => { i.da = true; for (const b of B.values()) b.neu = true; wecke(); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); } return i.da ? i : null; };
  const lade = p => { if (typeof BILDER == 'object') for (const n in BILDER) if (n.startsWith(p)) bild(n); };
  const zeit = n => { let z = Z.get(n); if (!z) Z.set(n, z = { l: [], ende: 0, jetzt: 0, dann(ms, f) { const ab = Math.max(z.jetzt, z.ende); z.l.push({ ab, ms, f }); z.ende = ab + ms; wecke(); return z; }, neben(ms, f, ab = 0) { z.l.push({ ab: z.jetzt + ab, ms, f }); wecke(); return z; }, warte(ms) { z.ende = Math.max(z.jetzt, z.ende) + ms; return z; },
    fertig() { for (let n = 0; z.l.length && n < 6; ++n) { const l = z.l; z.l = []; z.ende = z.jetzt; for (const x of l.sort((a, b) => a.ab - b.ab)) if (!x.aus) { x.aus = 1; x.f(1, 1); } } }, geh(dt) { z.jetzt += dt; for (const x of z.l.slice()) { if (x.aus || z.jetzt < x.ab) continue; const k = x.ms ? Math.min(1, (z.jetzt - x.ab) / x.ms) : 1; if (k >= 1) x.aus = 1; x.f(k, k >= 1); } z.l = z.l.filter(x => !x.aus); }, get voll() { return z.l.length > 0; } }); return z; };
  function buehne(n, el, male, o = {}) {
    let b = B.get(n); if (!b) { const c = document.createElement('canvas'); c.className = 'regie'; c.setAttribute('aria-hidden', 'true'); B.set(n, b = { n, c, x: c.getContext('2d'), t: 0, seit: 0 }); }
    b.male = male; b.takt = o.takt || 60; b.wunsch = o.dichte || 2; b.dichte = Math.min(b.wunsch, (devicePixelRatio || 1) * GROSS); if (b.c.parentNode != el) { if (o.vorn) el.append(b.c); else el.prepend(b.c); } b.neu = true; b.groesse = 0; wecke(); return b;
  }
  function eins(b, dt) {
    if (!b.groesse) { const w = b.c.clientWidth, h = b.c.clientHeight; if (!w || !h) return; const W = Math.round(w * b.dichte), H = Math.round(h * b.dichte); if (b.c.width != W || b.c.height != H) { b.c.width = W; b.c.height = H; } b.w = w; b.h = h; b.groesse = 1; }
    b.t += dt; b.neu = false; b.x.setTransform(b.dichte, 0, 0, b.dichte, 0, 0); b.male(b.x, b.w, b.h, b.t / 1000, dt / 1000);
  }
  function lauf(jetzt) {
    laeuft = 0; const dt = Math.min(60, jetzt - zuletzt || 16); zuletzt = jetzt; let da = false;
    for (const b of B.values()) { if (!b.c.isConnected) { const z = Z.get(b.n); if (z && z.voll) z.fertig(); continue; } da = true; const z = Z.get(b.n), eilig = z && z.voll; if (z) z.geh(dt); b.seit += dt; if (b.neu || eilig || !ruhig() && b.seit >= 1000 / b.takt - 4) { const d = b.seit; b.seit = 0; eins(b, d); } }
    if (da && (!ruhig() || [...B.values()].some(b => b.neu && b.c.isConnected && b.groesse) || [...Z.values()].some(z => z.voll))) wecke();
  }
  const wecke = () => { if (!laeuft) laeuft = requestAnimationFrame(lauf); };
  const neu = () => { for (const b of B.values()) { b.groesse = 0; b.neu = true; b.dichte = Math.min(b.wunsch, (devicePixelRatio || 1) * GROSS); } wecke(); }; addEventListener('resize', neu);
  /* Teilchen: gemeinsame, sparsame Wolke. art(x, p, k) zeichnet eins, k = Alter 0 bis 1 */
  const wolke = (max = 160) => { const l = []; return { l, dazu(p) { if (l.length < max) l.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, alter: 0, ms: 900, ...p }); }, geh(x, dt) { for (let i = l.length - 1; i >= 0; --i) { const p = l[i]; p.alter += dt * 1000; if (p.alter >= p.ms) { l.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.art(x, p, p.alter / p.ms); } x.globalAlpha = 1; } }; };
  const weich = k => k * k * (3 - 2 * k), raus = k => 1 - (1 - k) ** 3, zurueck = k => Math.sin(k * Math.PI), wurf = (a, b) => a + Math.random() * (b - a);
  /* gleichmäßiges, stetiges Rauschen für Flammen und Schwanken */
  const flacker = (t, s = 0) => (Math.sin(t * 7.3 + s) + Math.sin(t * 12.7 + s * 2.1) * .6 + Math.sin(t * 23.1 + s * .7) * .35) / 1.95;
  return { bild, eigen, lade, hat: n => !!quelle(n), quelle, buehne, zeit, wolke, ruhig, weich, raus, zurueck, wurf, flacker, wecke, neu };
})();
