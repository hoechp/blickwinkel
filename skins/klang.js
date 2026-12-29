/* Klang für alle Welten. Schläft, solange keine Welt Klänge mitbringt (skins/<welt>/klang.txt und Tondateien, siehe LIESMICH „Klang“): dann gibt es weder Ton noch Knopf.
   Der Rahmen meldet jeden wirklichen Zug (KLANG.zug) und jede neue Lage (KLANG.lage). Hier entstehen daraus Anlässe mit Zeitpunkt; welche Datei wann erklingt, steht allein in der Tabelle der Welt.
   Rechnet nie mit, wartet nie, und jeder Fehler endet in Stille.
   Anlässe suchen sich die genaueste Zeile: karte:K1 → karte:K → karte:angriff → karte. Eine Zeile „treffer:schwer“ geht also „treffer“ vor. */
const KLANG = (() => {
  const PLAN = typeof KLANGPLAN == 'object' ? KLANGPLAN : {}, DATEI = typeof KLAENGE == 'object' ? KLAENGE : {}, da = Object.keys(DATEI).length > 0, STUFEN = [['an', .8], ['leise', .3], ['aus', 0]];
  let ctx = null, haupt = null, grenze = null, bus = {}, welt = '', lager = {}, betten = {}, stueck = null, uhr = null, naechst = {}, stimmen = 0, stufe = 0, laeuft = 0; const spur = [];
  try { stufe = Math.max(0, STUFEN.findIndex(x => x[0] == localStorage.getItem('blickwinkel-ton'))); } catch (e) { }
  const db = x => 10 ** (x / 20), zufall = (a, b) => a + Math.random() * (b - a), plan = () => PLAN[welt], laut = () => STUFEN[stufe][1];
  /* ---- Anlässe: aus einem Zug wird eine Reihe [Name, Stärke 0 bis 1, Zeitpunkt in ms] */
  const ART = { SCH: 'angriff', RUE: 'schutz', FES: 'schutz', GIF: 'gift' };
  function anlaesse(vor, e) {
    const s = api.s, C = api.C, D = api.D, l = [], z = { treffer: 145, angriff: 300, gift: 90, ...(plan() || {}).zeit }; let t = 0, hieb = false, brand = false, n = 0, sieg = false, zieht = false; const dazu = (x, w = .5, ab = 0) => l.push([x, Math.min(1, w), t + ab]);
    if (vor.phase == C.P_KAMPF && vor.was == C.T_SPIEL) { const [k, st] = vor.hand[vor.a] || [], c = D.karten[k]; if (c) dazu(`karte:${c.id}:${c.art}:${ART[c.w[0][0].slice(0, 3)] || 'sonst'}`, .4 + st * .25); }
    for (const x of e) switch (x.t) {
      case C.E_TREFFER: if (brand) { t += z.gift; if (x.b) dazu('zehrt', x.b / 30); brand = false; break; } if (!hieb) { t += z.treffer; hieb = true; n = 0; } if (++n < 5) dazu(!x.b && x.c ? 'prallt' : x.b >= 12 ? 'treffer:schwer' : 'treffer', x.b / 30, (n - 1) * 45); break;
      case C.E_GIFT_WIRKT: brand = true; break;
      case C.E_TOT: dazu(D.gegner[x.b].id.startsWith('B_') ? 'besiegt:boss' : 'besiegt', .7, 90); break;
      case C.E_FLUCHT: dazu('kippt'); break;
      case C.E_RUE: if (x.a > 0) dazu('schutz', x.a / 25, 60); break;
      case C.E_GEGNER_RUE: if (x.b > 0) dazu('gegner:schutz', x.b / 25); break;
      case C.E_GEGNER_GIFT: if (x.b > 0) dazu('gift', x.b / 15, 80); break;
      case C.E_DU_GIFT: case C.E_GIFT_DU: if (x.a > 0) dazu('gift:du', x.a / 12); break;
      case C.E_ANGRIFF: t += z.treffer; dazu(x.a - x.b > 0 ? x.a - x.b >= 12 ? 'wunde:schwer' : 'wunde' : 'abwehr', (x.a - x.b || x.b) / 25); t += z.angriff; hieb = false; break;
      case C.E_HEIL: if (x.a > 0) dazu('heil', x.a / 25, 80); break;
      case C.E_WUT: dazu('wut'); break; case C.E_RUF: dazu('ruf'); break; case C.E_KLAU: dazu('klau'); break; case C.E_BRECH: dazu('bricht'); break;
      case C.E_STRESS: if (x.a > 0) dazu('stress', x.a / 5, sieg ? 500 : 0); break;
      case C.E_SIEG: sieg = true; dazu('sieg', .7, 260); break;
      case C.E_HELFER: dazu('helfer', .6, 120); break; case C.E_HILFT: dazu('hilft', .4); t += 90; break; case C.E_BAU: dazu('bau', x.b / 20, 90); break; case C.E_WANDEL: dazu('sturm', .8, 260); break;
      case C.E_WERT: dazu('wert:' + Math.min(4, api.s.g_schritt[x.a] || 1), .4 + .1 * (api.s.g_schritt[x.a] || 1), 60); break; case C.E_DAZU: if (vor.phase == C.P_WEG && vor.g.length) dazu('dazu', .6); break;
      case C.E_VORHABEN: dazu('vorhaben', Math.max(.4, x.a / 80), 200); break;
      case C.E_ZIEH: zieht = true; break; case C.E_RUNDE: hieb = false; break; }
    if (zieht) dazu(vor.phase == C.P_KAMPF && vor.was == C.T_SPIEL ? 'ziehen:nach' : 'ziehen', .5, vor.phase == C.P_WEG ? 900 : 120);
    const w = vor.was == C.T_WAHL, a = vor.a;
    if (s.phase == C.P_ENDE && vor.phase != C.P_ENDE) { t += 300; dazu(s.sieg ? 'gewonnen' : 'ende', 1); return l.filter(x => !(s.sieg ? /^(ziehen|sieg|stress|vorhaben)/ : /^(ziehen|sieg|stress)/).test(x[0])); }
    if (vor.phase == C.P_WEG && w) { const art = vor.w_art[a]; dazu(art == C.W_TAUSCH ? 'weg:tausch' : D.kaempfe[s.k_id] && D.kaempfe[s.k_id].g.some(g => D.gegner[g].id.startsWith('B_')) ? 'weg:boss' : 'weg:kampf', .6); }
    if (vor.was == C.T_UMKEHR) dazu('umkehr', .6);
    if (vor.phase == C.P_ZIEL && w) dazu('ziel', .6);
    if (vor.phase == C.P_LOHN) dazu(vor.was == C.T_NICHTS ? 'lohn:nichts' : vor.b_art[a] == C.B_KARTE ? 'lohn:karte' : 'lohn', .5);
    if (vor.phase == C.P_KARTE && vor.was == C.T_KARTE) dazu(['lohn', 'verbessern', 'entsorgen', 'kopie'][vor.zweck] || 'lohn', .6);
    if (vor.phase == C.P_TAUSCH) dazu(vor.was == C.T_NICHTS ? 'lohn:nichts' : 'tausch', .6);
    if (vor.phase == C.P_BASIS && w) dazu(a == 0 ? 'rast' : a == 1 ? 'abbau' : 'regel', .6);
    if (vor.phase == C.P_BEHALTEN) dazu(vor.was == C.T_FERTIG ? 'aufbruch' : 'behalten', .5);
    if (s.phase == C.P_BASIS && vor.phase != C.P_BASIS) dazu('heim', .8, 200);
    return l;
  }
  /* ---- genaueste Zeile: a:b:c → a:b, a:c …, a */
  /* Hat eine Welt für etwas Neues noch keinen eigenen Klang, springt der verwandteste vorhandene ein */
  const STATT = { helfer: 'behalten', hilft: '', bau: 'schutz', sturm: 'wut', wert: '', kippt: 'flucht', dazu: 'weg:kampf', vorhaben: 'regel', gewonnen: 'besiegt:boss', ziel: 'aufbruch' };
  const zeilen = x => { const p = plan(); if (!p) return []; const [k, ...f] = x.split(':'); if (!p.auf[k] && k in STATT) return STATT[k] ? zeilen(STATT[k]) : []; for (const q of f) if (p.auf[k + ':' + q]) return p.auf[k + ':' + q]; return p.auf[k] || []; };
  /* ---- Lage: Zahlen 0 bis 1, nach denen sich Kulisse und Musik richten */
  function werte() {
    const s = api.s, C = api.C, anfang = !!api.erster, k = !anfang && s.phase == C.P_KAMPF, boss = k && s.k_id >= 0 && api.D.kaempfe[s.k_id].g.some(g => api.D.gegner[g].id.startsWith('B_')), heim = !anfang && [C.P_BASIS, C.P_BEHALTEN].includes(s.phase), ende = !anfang && s.phase == C.P_ENDE, st = anfang ? 0 : Math.min(1, s.stress / 40);
    return { immer: 1, anfang: +anfang, kampf: +(k && !boss), boss: +boss, heim: +heim, ende: +ende, weg: +(!anfang && !k && !heim && !ende), rueckweg: +(!anfang && s.rueck > 0), stress: st, licht: 1 - .8 * st, gefahr: k ? Math.min(1, Math.max(0, 1 - s.leben / Math.max(1, s.lebenmax) * 1.4)) : 0, tief: anfang ? 0 : Math.min(1, s.tiefe / 12), ...jahr[((s.reise || 1) - 1) % 4], ...(ort() ? { [ort().id]: 1 } : {}) };
  }
  /* Welten mit Orten (klangort) melden, wo man ist: Schleifen hören auf seinen Namen, beim Ankommen erklingt einmal „ort:<name>“, spät in der Nacht „ort:<name>spaet“ */
  const ort = () => { const s = api.s, C = api.C; return aktiv && aktiv.klangort && !api.erster && ![C.P_BASIS, C.P_BEHALTEN, C.P_ENDE].includes(s.phase) ? aktiv.klangort(api) : null; };
  let wo = '';
  const jahr = [{ fruehling: 1 }, { sommer: 1 }, { herbst: 1 }, { winter: 1 }];   /* wechselt mit jeder Reise */
  /* „kampf boss“ = eins davon, „kampf*stress“ = beides, „!stress“ = umgekehrt */
  const menge = (f, w) => Math.max(...f.split(' ').map(x => x.split('*').reduce((a, q) => a * (q[0] == '!' ? 1 - (w[q.slice(1)] || 0) : w[q] || 0), 1)));
  /* ---- Ausgabe */
  function wach() {
    if (!da || !laut() || document.hidden) return; if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A({ latencyHint: 'interactive' }); grenze = ctx.createDynamicsCompressor(); grenze.threshold.value = -8; grenze.knee.value = 6; grenze.ratio.value = 12; grenze.attack.value = .003; grenze.release.value = .2; haupt = ctx.createGain(); haupt.gain.value = laut(); haupt.connect(grenze); grenze.connect(ctx.destination); for (const n of ['spiel', 'kulisse', 'musik']) { bus[n] = ctx.createGain(); bus[n].connect(haupt); } }
    if (ctx.state != 'running') ctx.resume().catch(() => { }); if (!uhr) uhr = setInterval(takt, 500); lade();
  }
  const quelle = (n, ziel, v, o = {}) => { const b = lager[n]; if (!b || !b.length || !ctx) return null; const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = b; q.playbackRate.value = o.tempo || 1; q.loop = !!o.schleife; g.gain.value = v; q.connect(g); if (o.seite && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.seite; g.connect(p); p.connect(ziel); } else g.connect(ziel); return { q, g, b }; };
  /* Dateien der gezeigten Welt laden: erst die Einzelklänge, dann Kulisse, dann Musik; die der alten Welt fallen weg */
  function lade() {
    const w = welt, p = plan(); if (!p || !ctx || laeuft) return; const l = [...new Set([...Object.values(p.auf).flat().flatMap(z => z.d), ...p.kulisse.map(z => z.d), ...p.zufall.flatMap(z => z.d), ...p.musik.map(z => z.d)])].filter(n => DATEI[n] && !(n in lager)); if (!l.length) return;
    laeuft = 1; (async () => { for (const n of l) { if (w != welt || !ctx) break; lager[n] = null; try { const b = await ctx.decodeAudioData(await (await fetch(DATEI[n])).arrayBuffer()); if (w == welt) { lager[n] = b; stelle(); } } catch (e) { } } laeuft = 0; if (w != welt) lade(); })();
  }
  /* Mehrere Aufnahmen für einen Anlass kommen gemischt wie ein Kartenstapel: erst alle, und nie zweimal hintereinander dieselbe */
  const beutel = new Map(), ziehe = l => { if (l.length < 2) return l[0]; const k = l.join(); let b = beutel.get(k); if (!b) beutel.set(k, b = { l: [], letzte: '' }); if (!b.l.length) { b.l = l.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); if (b.l[b.l.length - 1] == b.letzte) b.l.unshift(b.l.pop()); } return b.letzte = b.l.pop(); };
  const eben = {};                                           /* Gleiches fast zur selben Zeit: das zweite, dritte … leiser */
  const dicht = (k, t) => { const e = eben[k]; if (e && Math.abs(t - e.t) < .2) { e.t = t; return Math.min(9, ++e.n * 3); } eben[k] = { t, n: 0 }; return 0; };
  let schluss = null;                                        /* Schlussmusik: läuft aus, solange das Schlussbild steht; eine neue Partie blendet sie weg */
  function spiel(name, staerke = .5, ab = 0) {
    if (!da) return; spur.push([name, +staerke.toFixed(2), Math.round(ab), welt]); if (spur.length > 200) spur.shift(); if (!ctx || ctx.state != 'running' || !laut()) return;
    const leiser = dicht(name, ctx.currentTime + ab / 1000);
    for (const z of zeilen(name)) { if (stimmen > 22 && name != 'gewonnen') return; const n = ziehe(z.d), x = quelle(n, bus.spiel, db(z.db - leiser + (z.kraft ? (staerke - .5) * z.kraft : 0) + zufall(-1, 1)), { tempo: z.hoehe * (1 + zufall(-z.streu, z.streu)), seite: zufall(-.25, .25) }); if (!x) continue; ++stimmen; if (name == 'gewonnen') schluss = x; x.q.onended = () => { --stimmen; x.g.disconnect(); }; x.q.start(ctx.currentTime + Math.max(0, ab + z.ms) / 1000); }
  }
  const sanft = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), t); g.gain.linearRampToValueAtTime(Math.max(.0001, v), t + s); };
  const halt = (x, s) => { sanft(x.g, 0, s); try { x.q.stop(ctx.currentTime + s + .05); } catch (e) { } x.q.onended = () => x.g.disconnect(); };
  /* Musikschichten sind genau so lang wie das Stück und laufen im selben Takt mit; ein Stück mit Blende 0 läuft ohne Naht im Kreis */
  const imTakt = b => stueck && stueck.z.blende == 0 && Math.abs(b.duration - stueck.b.duration) < .02;
  function stelle() {                                        /* Kulisse und Musik der Lage anpassen, immer weich */
    if (!ctx || !plan()) return; const w = werte(), p = plan(); if (schluss && !w.ende) { sanft(schluss.g, 0, 1.2); try { schluss.q.stop(ctx.currentTime + 1.3); } catch (e) { } schluss = null; }
    p.kulisse.forEach((z, i) => { const m = menge(z.wann, w), v = m > .02 ? db(z.db) * m : 0; let b = betten[i]; if (!v) { if (b) { halt(b, 2.5); delete betten[i]; } return; } if (!b) { b = quelle(z.d, bus.kulisse, .0001, { schleife: true }); if (!b) return; b.q.start(0, imTakt(b.b) ? (ctx.currentTime - stueck.von) % b.b.duration : Math.random() * b.b.duration); betten[i] = b; } if (b.v !== v) { b.v = v; sanft(b.g, v, 1.8); } });
    const m = p.musik.find(z => menge(z.wann, w) > 0); if (stueck && (!m || stueck.z.d != m.d)) { halt(stueck, m ? 2 : 3); stueck = null; } if (m && !stueck && lager[m.d]) { const x = quelle(m.d, bus.musik, .0001, { schleife: m.blende == 0 }); x.z = m; x.q.start(); x.von = ctx.currentTime; x.bis = m.blende == 0 ? Infinity : x.von + x.b.duration; sanft(x.g, db(m.db), 1.2); stueck = x; for (const i in betten) if (imTakt(betten[i].b)) { halt(betten[i], .3); delete betten[i]; } if (m.blende == 0) return stelle(); }
  }
  function takt() {
    if (!ctx || ctx.state != 'running' || !plan()) return; const jetzt = ctx.currentTime, w = werte();
    if (stueck && stueck.z.blende >= 0 && stueck.bis - jetzt < stueck.z.blende + .6) { const alt = stueck, x = quelle(alt.z.d, bus.musik, .0001); if (x) { x.z = alt.z; const t = Math.max(jetzt, alt.bis - alt.z.blende); x.q.start(t); x.g.gain.setValueAtTime(.0001, t); x.g.gain.linearRampToValueAtTime(db(alt.z.db), t + Math.max(.02, alt.z.blende)); x.bis = t + x.b.duration; stueck = x; alt.q.onended = () => alt.g.disconnect(); } }
    plan().zufall.forEach((z, i) => { const m = menge(z.wann, w); if (m <= z.ab) { naechst[i] = 0; return; } if (!naechst[i]) naechst[i] = jetzt + zufall(...z.alle) / 1000 * (z.alle[0] == z.alle[1] ? .1 : Math.random()); if (jetzt >= naechst[i] - .5) { const x = quelle(ziehe(z.d), bus.kulisse, db(z.db) * m, { tempo: 1 + zufall(-.04, .04), seite: z.alle[0] == z.alle[1] ? 0 : zufall(-.7, .7) }); if (x) { x.q.start(Math.max(jetzt, naechst[i])); x.q.onended = () => x.g.disconnect(); } naechst[i] = Math.max(jetzt, naechst[i]) + zufall(...z.alle) / 1000; } });
  }
  function lage() {
    const w = aktiv ? aktiv.id : ''; if (!da) return; if (w != welt) { if (ctx) { for (const i in betten) halt(betten[i], .8); if (stueck) halt(stueck, .8); } betten = {}; stueck = null; naechst = {}; welt = w; lager = {}; wo = null; if (ctx) lade(); }
    const o = ort(), hier = o ? o.id + api.s.reise + o.spaet : ''; if (wo != null && hier && hier != wo) spiel(o.spaet ? 'ort:' + o.id + 'spaet' : 'ort:' + o.id, .5, 900); wo = hier; stelle();
  }
  const still = () => { clearInterval(uhr); uhr = null; if (ctx && ctx.state == 'running') ctx.suspend().catch(() => { }); };
  function stelleTon(n) { stufe = (n + 3) % 3; try { localStorage.setItem('blickwinkel-ton', STUFEN[stufe][0]); } catch (e) { } if (laut()) { wach(); if (haupt) haupt.gain.value = laut(); lage(); } else still(); }
  if (da) {
    addEventListener('pointerup', wach); addEventListener('keydown', wach); document.addEventListener('visibilitychange', () => document.hidden ? still() : ctx && wach());
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ton]'); if (!b) return; stelleTon(stufe + 1); document.querySelectorAll('[data-ton]').forEach(x => { x.textContent = knopftext(); }); });
  }
  const knopftext = () => `Ton: ${STUFEN[stufe][0]}`, sicher = f => (...a) => { try { return f(...a); } catch (e) { spur.push(['fehler ' + e.message, 0, 0, welt]); } };
  /* nur zum Prüfen: was gerade erklingt, als Datenstrom */
  const strom = () => { const m = ctx.createMediaStreamDestination(); grenze.connect(m); return m.stream; };
  return { da, strom, zug: sicher((vor, e) => { if (!da) return; for (const x of anlaesse(vor, e)) spiel(...x); lage(); }), lage: sicher(lage), spiel: sicher(spiel), anlaesse, werte, menge, zeilen, knopf: (art = 'knopf') => da && PLAN[aktiv ? aktiv.id : ''] ? `<button class="${art}" data-ton>${knopftext()}</button>` : '', stelle: stelleTon, ziehe, stand: () => ({ spur, welt, ctx: ctx && ctx.state, lager: Object.fromEntries(Object.entries(lager).map(([n, b]) => [n, b && b.duration])), betten: Object.keys(betten).length, stueck: stueck && stueck.z.d, stimmen, stufe: STUFEN[stufe][0] }) };
})();
