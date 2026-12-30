/* Geschichte der Partie. Mitgeschrieben werden nur Tatsachen (api.buch), nie Sätze: Beim Farbwechsel erzählt jede Welt dieselbe Partie in ihren Worten (saetze.txt, namen.txt).
   Eigener Speicher, getrennt vom Kern; er kann die Partie nicht berühren. Ein Eintrag je Station: { t: k Kampf, t Tausch, u Umkehr, h Heimkehr, s Start, a alt (vor dem Mitschreiben) },
   r Reise, o Ort, w Rückweg, f Farbe (Nummer der Welt, in der er gespielt wurde), s jeder Schritt als Zahlenreihe. Mehrere Kämpfe können zugleich offen sein: sl = Platz im Kern, solange x.z fehlt.
   Am Buch selbst hängen, was gerade offen ist: w = Gegner in der Reihenfolge des Kerns [Art * 10 + Nummer, Leben, Gift, Rüstung, Höchstleben, Station], q = Stationen, deren Belohnung noch aussteht. */
const BUCHORT = 'blickwinkel-geschichte-1', STEINORT = 'blickwinkel-steine-1';
/* Nummern der Schritte stehen im Speicher: nur hinten anfügen */
const SCHRITT = 'karte treffer giftwirkt tot teilt f_rue gift f_heil wut dornen angriff giftdu f_gift stress rue ziehen ene_ heil k_leben runde_ brech ruf klau flucht beutezu sieg_ misch l_karte l_upgrade l_entsorgen l_kopie l_nichts helfer hilft wandel bau wert uhr'.split(' '), SN = Object.fromEntries(SCHRITT.map((x, i) => [x, i]));
const FARBNR = { transparent: 0, rot: 1, gruen: 2, gelb: 3, blau: 4 };
const buchLeer = p => ({ p, k: [], w: [], q: [] }), partieNr = () => api.saat.join('-');
api.buch = buchLeer('');
let letzter = null;                                        /* [[Station, Schritt], …] des letzten Zuges */
function buchSichern() { const t = () => JSON.stringify(api.buch); try { localStorage.setItem(BUCHORT, t()); } catch (e) { for (const x of api.buch.k.slice(0, -6)) delete x.s; try { localStorage.setItem(BUCHORT, t()); } catch (f) { } } }   /* Speicher voll: alte Einzelschritte fallen weg, die Geschichte bleibt */
/* Partie aus der Zeit vor dem Mitschreiben: aus dem Verlauf bleibt je Begegnung das Nötigste */
function buchAusVerlauf() { const b = buchLeer(partieNr()), v = api.verlauf; for (let i = 1; i < v.length; ++i) if (v[i].begeg > v[i - 1].begeg) b.k.push({ t: 'a', r: v[i].reise, o: v[i].tiefe + 1, w: v[i].rueck > 0 ? 1 : 0, f: 0, m: v[i].max, z: [v[i].leben, v[i].stress], h: [v[i - 1].spitze || 0] }); return b; }
function buchLaden() { let b = null; try { b = JSON.parse(localStorage.getItem(BUCHORT)); } catch (e) { } api.buch = b && b.p == partieNr() && Array.isArray(b.k) && b.w ? b : buchAusVerlauf(); }
const facetten = b => b.k.filter(x => x.t == 'a' || (x.t == 'k' || x.t == 't') && x.z);   /* jede überstandene Begegnung schleift eine Fläche */
/* Fertige Steine: die Geschichte ohne die Einzelschritte bleibt erhalten */
const steine = () => { try { const l = JSON.parse(localStorage.getItem(STEINORT)); return Array.isArray(l) ? l.filter(x => x && Array.isArray(x.k)) : []; } catch (e) { return []; } };
function steinAblegen() {
  const s = api.s, b = api.buch, n = facetten(b).length, tot = s.phase == api.C.P_ENDE; if (!n || !tot && n < 5) return; const l = steine().filter(x => x.p != b.p || x.d != b.d);
  l.push({ p: b.p, d: b.d = b.d || Date.now(), n: s.begeg, r: s.reise, b: s.bosse, fertig: tot ? 1 : 0, k: b.k.map(({ s, wer, ...x }) => x) }); while (l.length) try { localStorage.setItem(STEINORT, JSON.stringify(l)); break; } catch (e) { l.shift(); }
}
function buchNeu() { api.buch = buchLeer(partieNr()); letzter = null; }
const buchAufgeben = () => { if (api.buch.k.length && !api.buch.d) steinAblegen(); };   /* vor einer neuen Partie: Angefangenes kommt unfertig in die Sammlung */
const buchVor = () => { const s = api.s, C = api.C, k = s.g_n > 0; return { phase: s.phase, heimweg: s.heimweg, zu: s.zurueck_zu, reise: s.reise, tiefe: s.tiefe, rt: s.r_tiefe, rueck: s.rueck, leben: s.leben, max: s.lebenmax, stress: s.stress, rue: k ? s.ruestung : 0, gift: k ? s.gift : 0, ene: s.energie, beute: s.beute, anlass: s.anlass, zweck: s.zweck, begeg: s.begeg, tid: s.t_id, deck: Array.from({ length: s.deck_n }, (_, i) => [s.deck_k[i], s.deck_s[i]]), b: [0, 1, 2, 3, 4].map(i => [s.b_art[i], s.b_k[i], s.b_s[i]]), w: [0, 1, 2].map(i => [s.w_art[i], s.w_id[i], s.w_stress[i]]), beh: Array.from(s.behalten), ang: Array.from(s.ang_r) }; };
const offene = b => b.k.filter(x => x.t == 'k' && !x.z && !x.ende && !x.auf);
/* Welche Fläche gerade geschliffen wurde: bei einer Belohnung die, um die es geht */
const neueFacette = () => { const b = api.buch, i = b.q && b.q.length && api.s.anlass == api.C.AN_KAMPF ? b.q[0] : b.k.map(x => facetten({ k: [x] }).length).lastIndexOf(1); return b.k[i] && facetten({ k: [b.k[i]] }).length ? [b.k[i], i] : null; };
/* Ein Zug: was = Handlung, v = Stand davor, e = Ereignisse des Kerns */
function buchZug(v, was, a, z, e) {
  const s = api.s, C = api.C, D = api.D, b = api.buch, B = b.k, f = FARBNR[aktiv.id] || 0, neu = x => { B.push(x); return x; }, wahl = v.phase == C.P_WEG && was == C.T_WAHL; letzter = [];
  const log = (x, y) => { if (!x) return; (x.s = x.s || []).push(y); letzter.push([x, y]); }, lauf = { leben: v.leben, stress: v.stress, rue: v.rue, gift: v.gift };
  if (wahl) {
    const [art, id, st] = v.w[a], r = !!v.heimweg, ort = { r: v.reise, o: r ? v.rt : v.tiefe + 1, w: r ? 1 : 0, f };
    if (art == C.W_TAUSCH) neu({ t: 't', ...ort, id, a: [v.leben, v.stress], s: [] });
    else { const x = neu({ t: 'k', ...ort, id, sl: (e.find(y => y.t == C.E_DAZU) || {}).a, a: [v.leben, v.stress], m: v.max, n: 0, x: 0, h: 0, hz: null, l: v.leben, v: 0, b: 0, g: 0, gs: 0, tot: 0, s: [], zahl: {} }); if (st) { lauf.stress += st; log(x, [SN.stress, st, lauf.stress, 3]); } for (const g of D.kaempfe[id].g) buchDazu(B.length - 1, g, 0); if (v.rue || b.w.length > D.kaempfe[id].g.length) x.n = 1; }
  }
  if (b.w.length) buchKampf(v, was, a, z, e, lauf, log, wahl);
  if (s.heimweg && !v.heimweg) neu({ t: 'u', r: v.reise, n: s.rueck_n, f });
  if (was == C.T_UMKEHR && v.heimweg) { for (const x of offene(b)) x.auf = 1; b.w = []; }
  let x = B[B.length - 1];
  if (v.phase == C.P_TAUSCH) { x = B.filter(y => y.t == 't').pop(); if (x) { x.j = was == C.T_NICHTS ? -1 : a; x.m = s.lebenmax; x.z = [s.leben, s.stress]; } }
  if (v.phase == C.P_LOHN || v.phase == C.P_KARTE) {
    const ka = v.anlass == C.AN_KAMPF && v.zu != C.P_TAUSCH || v.phase == C.P_LOHN && v.anlass == C.AN_KAMPF; x = ka && b.q.length ? B[b.q[0]] : B[B.length - 1];
    if (v.phase == C.P_LOHN) { if (x && x.s) { if (was == C.T_NICHTS) log(x, [SN.l_nichts]); else if (v.b[a][0] == C.B_KARTE) log(x, [SN.l_karte, v.b[a][1], v.b[a][2]]); } if (ka && (was == C.T_NICHTS || v.b[a][0] == C.B_KARTE)) b.q.shift(); }
    else if (was == C.T_KARTE) { if (x && x.s) log(x, [SN[['', 'l_upgrade', 'l_entsorgen', 'l_kopie'][v.zweck]], ...v.deck[a]]); if (ka) b.q.shift(); }
  }
  if (v.phase == C.P_LOHN && v.anlass == C.AN_START) neu({ t: 's', r: v.reise, f, c: was == C.T_WAHL ? v.b[a].slice(1) : null });
  if (s.phase == C.P_BASIS && v.phase != C.P_BASIS) neu({ t: 'h', r: s.reise, f, b: s.beute, a: [s.leben, s.stress], kauf: [] });
  x = B[B.length - 1];
  if (v.phase == C.P_BASIS && x && x.t == 'h') {
    if (was == C.T_WAHL) { const l = x.kauf[x.kauf.length - 1]; if (a > 1) x.kauf.push([2, v.ang[a - 2]]); else if (l && l[0] == a) l[2] = [s.leben, s.stress][a]; else x.kauf.push([a, [v.leben, v.stress][a], [s.leben, s.stress][a]]); }
    if (was == C.T_NICHTS) { x.ein = s.zuletzt_ein; x.vor = s.vorhaben; x.ziel = D.grund.ZIELE[s.ziel]; }
  }
  if (v.phase == C.P_BEHALTEN && was == C.T_FERTIG && x && x.t == 'h') { x.d = v.deck.filter((_, i) => v.beh[i]); x.n = [v.stress, s.stress]; }
  if (s.phase == C.P_ENDE && v.phase != C.P_ENDE) { b.sieg = s.sieg; b.ziel = s.ziel; steinAblegen(); } if (!letzter.length) letzter = null;
  buchSichern();
}
/* Gegner behalten ihre Nummer: Art * 10 + Nummer innerhalb ihrer Station */
function buchDazu(st, art, leben) { const b = api.buch, x = b.k[st], n = x.zahl[art] = (x.zahl[art] || 0) + 1; b.w.push([art * 10 + Math.min(9, n), leben, 0, 0, leben, st]); return b.w[b.w.length - 1]; }
function buchKampf(v, was, a, z, e, L, log, wahl) {
  const s = api.s, C = api.C, D = api.D, b = api.buch, B = b.k, W = b.w, spiel = v.phase == C.P_KAMPF && was == C.T_SPIEL; let quelle = null, nr = 0, zu = [];
  if (W.some(g => !g[1])) W.forEach((g, i) => { if (!g[1]) g[1] = g[4] = i < s.g_n ? s.g_max[i] : 1; });   /* Beginn: volle Werte */
  if (was == C.T_FERTIG) for (const g of W) g[3] = 0;         /* zu Beginn ihres Zuges verlieren Gegner ihre Rüstung */
  const ziel = spiel ? W[z >= 8 ? z - 8 : z] : null, akt = () => (ziel && !B[ziel[5]].z ? B[ziel[5]] : offene(b).pop()) || B.filter(x => x.t == 'k').pop(), ab = n => { L.leben -= n; for (const x of offene(b)) x.l = Math.min(x.l, Math.max(0, L.leben)); };
  for (let i = 0; i < e.length; ++i) {
    const { t, a: p, b: q, c: r } = e[i], g = W[p], w = g && g[0], von = n => W[n - 1] ? W[n - 1][0] : 0, st = n => W[n] ? B[W[n][5]] : akt();
    if (t != C.E_STRESS && quelle) quelle = null;
    if (t == C.E_KARTE) { const x = akt(); log(x, [SN.karte, ...v.deck[p], v.ene]); b.ka = v.deck[p]; x.kr = (x.kr || 0) + 1; x.x = Math.max(x.x, x.kr); }
    else if (t == C.E_TREFFER) {
      const x = st(p), nach = i && e[i - 1].t == C.E_GIFT_WIRKT, ganz = g[1] == g[4]; log(x, [nach ? SN.giftwirkt : SN.treffer, w, q, r, g[1]]); g[1] -= q; g[3] = Math.max(0, g[3] - r); x.gs += q; if (nach) x.g += q;
      x.rs = (x.rs || 0) + q; if (x.rs > x.h) { x.h = x.rs; x.hz = w; } if (!nach && ganz && g[1] <= 0 && g[4] >= 20 && (!x.e || g[4] > x.e[1])) x.e = [w, g[4], ...(spiel && b.ka || [])];
    } else if (t == C.E_TOT) { const x = st(p); log(x, [SN.tot, w]); W.splice(p, 1); ++x.tot; }
    else if (t == C.E_TEILT) { const x = st(p), rest = g[1]; log(x, [SN.teilt, w, rest]); const teil = D.gegner.findIndex(k => k.id == 'TEIL'); x.zahl[teil] = (x.zahl[teil] || 0) + 1; g[0] = teil * 10 + Math.min(9, x.zahl[teil]); g[4] = rest; if (W.length < 6) { const h = buchDazu(g[5], teil, rest); h[2] = g[2]; } }
    else if (t == C.E_WANDEL) { const x = st(p); log(x, [SN.wandel, w, q * 10 + 1]); g[0] = q * 10 + 1; g[1] = g[4] = KERN.stark(D.gegner[q].leben); }
    else if (t == C.E_BAU) { g[1] -= q; log(st(p), [SN.bau, w, q, Math.max(0, g[1])]); }
    else if (t == C.E_WERT) log(st(p), [SN.wert, w, q, r]);
    else if (t == C.E_HELFER) { log(st(p), [SN.helfer, w, q, r]); W.splice(p, 1); }
    else if (t == C.E_HILFT) log(akt(), [SN.hilft, p * 10 + 1, q, r]);
    else if (t == C.E_UHR) { quelle = 'uhr'; }
    else if (t == C.E_GEGNER_RUE) { g[3] += q; log(st(p), [SN.f_rue, w, q, g[3]]); }
    else if (t == C.E_GEGNER_GIFT) { g[2] = r ? q : g[2] + q; log(st(p), [SN.gift, w, q, g[2], r]); }
    else if (t == C.E_GEGNER_HEIL) { g[1] += q; log(st(p), [SN.f_heil, w, q, g[1]]); }
    else if (t == C.E_WUT) log(st(p), [SN.wut, w, FAKT.starkBei(q, L.stress)]);
    else if (t == C.E_DORNEN) log(st(p), [SN.dornen, w]);
    else if (t == C.E_ANGRIFF) { const x = st(r - 1); log(x, [SN.angriff, von(r), p, q, L.leben]); L.rue -= q; x.b += q; x.v += p - q; b.tat = B.indexOf(x); ab(p - q); const o = x.nimmt = x.nimmt || {}; o[von(r)] = (o[von(r)] || 0) + p - q; }
    else if (t == C.E_GIFT_DU) { const x = st(0); log(x, [SN.giftdu, p, L.leben]); x.v += p; b.tat = B.indexOf(x); ab(p); }
    else if (t == C.E_DU_GIFT) { L.gift += p; log(st(q - 1), [SN.f_gift, von(q), p, L.gift]); }
    else if (t == C.E_STRESS) { if (wahl && !nr++) continue; if (!p) { quelle = null; continue; } L.stress += p; if (quelle == 'uhr') log(akt(), [SN.uhr, p, L.stress]); else if (quelle) { quelle.st = p; log(quelle, [SN.stress, p, L.stress, 2, quelle.v]); } else log(q ? st(q - 1) : akt(), [SN.stress, p, L.stress, q ? 1 : p > 0 ? 0 : 4, q ? von(q) : 0]); quelle = null; }
    else if (t == C.E_RUE) { L.rue = q ? p : L.rue + p; log(akt(), [SN.rue, p, L.rue, q]); }
    else if (t == C.E_ZIEH) { if (!spiel) continue; const x = akt(), l = x.s, y = l[l.length - 1]; if (y && y[0] == SN.ziehen && !y[2]) ++y[1]; else log(x, [SN.ziehen, 1]); }
    else if (t == C.E_ENERGIE) log(akt(), [SN.ene_, p]);
    else if (t == C.E_HEIL) { L.leben += p; log(akt(), [SN.heil, p, L.leben]); }
    else if (t == C.E_LEBEN_WEG) { const x = akt(); ab(p); x.sv = (x.sv || 0) + p; log(x, [SN.k_leben, p, L.leben]); }
    else if (t == C.E_RUNDE) { L.rue = p > 1 && !s.regel[D.regeln.findIndex(k => k.id == 'RUE_BLEIBT')] ? 0 : L.rue; for (const x of offene(b)) { ++x.n; x.kr = x.rs = 0; } log(akt(), [SN.runde_, p]); }
    else if (t == C.E_BRECH) { if (L.rue > 0) log(st(p), [SN.brech, w, L.rue]); L.rue = 0; }
    else if (t == C.E_RUF) { const art = D.gegner.findIndex(k => k.id == 'KLEIN'), h = buchDazu(W[q - 1][5], art, KERN.stark(D.gegner[art].leben)); log(st(q - 1), [SN.ruf, h[0]]); }
    else if (t == C.E_KLAU) { if (q) log(st(p), [SN.klau, w, q]); }
    else if (t == C.E_FLUCHT) { const x = st(p); log(x, [SN.flucht, w, q]); x.fl = [w, q]; W.splice(p, 1); }
    else if (t == C.E_BEUTE) log(akt(), [SN.beutezu, p]);
    else if (t == C.E_MISCH) { if (spiel) log(akt(), [SN.misch]); }
    else if (t == C.E_SIEG || t == C.E_VERPASST) { const x = offene(b).find(y => y.sl == (t == C.E_SIEG ? q : p)); if (!x) continue; x.z = [0, 0]; zu.push(x); if (t == C.E_SIEG) { x.q = p; log(x, [SN.sieg_, p, x.tot ? 0 : 1]); b.q.push(B.indexOf(x)); quelle = x; } }
  }
  if (s.g_n) W.forEach((g, i) => { g[1] = s.g_leben[i]; g[2] = s.g_gift[i]; g[3] = s.g_rue[i]; });   /* Was Regeln still verändern (Gift zu Beginn), kommt aus dem Kern */
  for (const x of zu) { x.z = [s.leben, s.stress]; x.f = FARBNR[aktiv.id] || 0; for (const k of ['zahl', 'kr', 'rs']) delete x[k]; }
  if (s.phase == C.P_ENDE && !s.sieg) { offene(b).forEach((x, _, l) => { x.f = FARBNR[aktiv.id] || 0; if (x == B[b.tat] || l.length == 1 || !l.includes(B[b.tat]) && x == l[0]) x.ende = 1; else x.auf = 2; }); b.w = []; }
}
/* ---------------- Erzählen */
const ERZAEHLER = [];
const erzaehler = nr => ERZAEHLER[nr] = ERZAEHLER[nr] || (() => {
  const T = sprache(nr), Q = SAETZE[nr], N = NAMEN[nr], G = DATEN.gegner, id = a => G[a].id, zahlen = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'], zw = n => zahlen[n] || String(n), gross = t => t && t[0].toUpperCase() + t.slice(1);
  const ART = { m: ['der', 'den', 'dem', 'er', 'ihn', 'ihm'], f: ['die', 'die', 'der', 'sie', 'sie', 'ihr'], n: ['das', 'das', 'dem', 'es', 'es', 'ihm'], p: ['die', 'die', 'den', 'sie', 'sie', 'ihnen'] }, cache = {};
  const name = key => cache[key] = cache[key] || (() => {
    const [ein, mehr] = N[key].split('/'), [k, ...rest] = ein.split(' '), a = k == 'a', g = a ? 'n' : k[0], schwach = k[1] == '!', adj = rest.length > 1 && rest[0][0] == rest[0][0].toLowerCase() ? rest[0] : '', nomen = rest.slice(adj ? 1 : 0).join(' '), f = [];
    for (let c = 0; c < 3; ++c) { const en = c == 2 || c == 1 && g == 'm' ? 'en' : 'e'; f.push(`${ART[g][c]} ${adj ? adj + en + ' ' : ''}${a ? nomen + en : nomen + (schwach && c ? /[er]$/.test(nomen) ? 'n' : 'en' : '')}`); }
    return { g: f[0], a: f[1], d: f[2], er: ART[g][3], ihn: ART[g][4], ihm: ART[g][5], mehr, bloss: a ? (adj ? adj + 'es ' : '') + nomen + 'es' : (adj ? adj + { m: 'er', f: 'e', n: 'es' }[g] + ' ' : '') + nomen };
  })();
  const ruf = x => x && x.t == 'k' && DATEN.kaempfe[x.id].g.some(a => id(a) == 'B_RUFER');
  /* ein bestimmter Gegner (Art * 10 + Nummer), mit Nummer nur, wenn es im Kampf mehrere davon gab */
  const sache = a => Q.sachen.split(',').includes(id(a));   /* Sachen, Tiere, Wetter: Wo sie nicht reifen oder unterschreiben können, gilt der Satz mit +SACHE */
  const wer = (w, x) => { if (!w) return { g: '…', a: '…', d: '…', er: 'es', G: '…' }; const art = Math.floor(w / 10), n = name(id(art) == 'KLEIN' && ruf(x) ? 'KLEIN_RUF' : id(art)), viele = x && x.t == 'k' && ((DATEN.kaempfe[x.id].g.filter(g => g == art).length > 1) || ruf(x) && id(art) == 'KLEIN' || id(art) == 'TEIL'), nr = viele ? ' ' + w % 10 : ''; return { ...n, g: n.g + nr, a: n.a + nr, d: n.d + nr, G: gross(n.g) + nr, sache: sache(art) }; };
  /* alle Gegner eines Kampfs als Aufzählung; eins = Tätigkeitswort in der Einzahl */
  const alle = x => { const l = DATEN.kaempfe[x.id].g, m = new Map(); for (const a of l) m.set(a, (m.get(a) || 0) + 1); const t = [...m].map(([a, n]) => { const q = name(id(a)); return n == 1 ? q.g : q.mehr == '×' ? `${{ 2: 'zweimal', 3: 'dreimal' }[n]} ${q.bloss}` : `${zw(n)} ${q.mehr}`; }), einzeln = {}; [...m].forEach(([a, n], j) => { const q = name(id(a)), p = n > 1 && q.mehr != '×'; for (const c of 'gad') einzeln[c + (j + 1)] = p ? `${zw(n)} ${q.mehr}` : q[c]; }); const eins = m.size == 1 && (l.length == 1 || t[0].includes('mal ')); return { g: t.length > 1 ? t.slice(0, -1).join(', ') + ' und ' + t[t.length - 1] : t[0], eins, sache: sache(l[0]), ...einzeln, ...(l.length == 1 ? { er: name(id(l[0])).er, ihn: name(id(l[0])).ihn, ihm: name(id(l[0])).ihm, a: name(id(l[0])).a, d: name(id(l[0])).d } : { er: eins ? 'es' : 'sie', ihn: eins ? 'es' : 'sie', ihm: eins ? 'ihm' : 'ihnen' }) }; };
  const karte = (k, st) => { const n = T.karte(DATEN.karten[k].id, st), z = zeilen(k, st); return !n ? '„' + z + '“' : (nr == 2 || nr == 3 ? n : '„' + n + '“') + (z ? ` (${z.replace(/ \(([^)]*)\)/g, ', $1')})` : ''); }, zeilen = (k, st) => DATEN.karten[k].w.map(([op, n, m]) => T.wirkung(op, n[st], m[st])).filter(Boolean).join(', ');
  const kurzname = (k, st) => { const n = T.karte(DATEN.karten[k].id, st); return !n ? '„' + zeilen(k, st) + '“' : nr == 2 || nr == 3 ? n : '„' + n + '“'; };
  const NULL = '-';
  /* Satz bauen: Fassung wählen, [Gegnerzahl] und <Zahl> auflösen, einsetzen, Artikel verschmelzen */
  let dreh = 0, zahl = null; const quer = t => { let n = 0; for (const c of String(t)) n = (n * 31 + c.charCodeAt(0)) % 9973; return n; }, partie = b => { dreh = quer(b.p); };   /* jede Partie und jeder Satz beginnt bei einer anderen Fassung; innerhalb einer Partie kommt eine Fassung erst wieder, wenn alle anderen dran waren (zahl) */
  const satz = (k, x = {}, wahl) => {
    if (x.sache && Q[k + '+SACHE'] && Q[k + '+SACHE'] != NULL) k += '+SACHE'; let t = Q[k]; if (t === undefined) throw new Error('Satz fehlt: ' + k); if (t == NULL) return ''; const l = t.split(' ¦ '); t = l[wahl == null ? 0 : ((zahl ? zahl[k] = (zahl[k] || 0) + 1 : wahl) + dreh + quer(k)) % l.length];
    t = t.replace(/\[([^\]/]*)\/([^\]]*)\]/g, (_, a, b) => x.eins === false ? b : a).replace(/<([^/>]*)\/([^>]*)>/g, (_, a, b) => (x.anz ?? x.n) == 1 ? a : b).replace(/\{(\w+)\}/g, (_, q) => { if (x[q] !== undefined) return x[q]; if (q[0] != q[0].toLowerCase() && x[q.toLowerCase()] !== undefined) return gross(String(x[q.toLowerCase()])); if (q[q.length - 1] == 'z' && x[q.slice(0, -1)] !== undefined) return zw(x[q.slice(0, -1)]); throw new Error(`Satz ${k}: ${q} fehlt`); });
    return gross(t).replace(/\b([Bb]ei|[Vv]on|[Ii]n|[Zz]u) dem\b/g, (_, p) => ({ bei: 'beim', von: 'vom', in: 'im', zu: 'zum' })[p.toLowerCase()].replace(/^./, c => p[0] == p[0].toUpperCase() ? c.toUpperCase() : c));
  };
  const ort = (x, i) => x.w ? satz('o_rueck', { k: x.o }, i) : satz('o_hin', { k: x.o, Z: nr == 4 ? gross(T.ort(x.o)).replace(/ \(.*/, '') : '' });
  /* Was an einem Kampf erzählenswert ist, das Auffälligste zuerst */
  const auffaellig = (x, i, b) => {
    const A = alle(x), viele = DATEN.kaempfe[x.id].g.length, l = [], sag = (w, k, o = {}) => l.push([w, k, { ...A, ...o }]), anteil = x.l / Math.max(1, x.m), fertig = !!x.z;
    if (x.v && (anteil <= .15 || x.l <= 6)) sag(100 - anteil * 100, DATEN.kaempfe[x.id].rang ? 's_knapp' : 's_klein', { l: x.l, anz: x.l });
    if (x.e) { const w = wer(x.e[0], x); sag(viele > 1 ? 55 : 80, x.e.length > 2 ? 's_hieb_mit' : 's_hieb', { h: w.g, sache: w.sache, t: x.e.length > 2 ? kurzname(x.e[2], x.e[3]) : '' }); } else if (fertig && x.n == 1 && x.tot) sag(78, 's_eins', { er: A.er });
    if (x.fl) sag(75, x.fl[1] ? 's_flucht' : 's_flucht0', { f: wer(x.fl[0], x).g, n: x.fl[1] });
    const selbst = x.sv >= 8 && x.sv > x.v; if (selbst) sag(46 + x.sv, 's_selbst', { v: x.sv });
    if (fertig && !x.v && x.tot && !selbst) { let n = 1; for (let j = i - 1; j >= 0; --j) { const y = b.k[j]; if (y.t != 'k') continue; if (y.v || !y.z) break; ++n; } if (n >= 3 && (n % 3 == 0 || n == 5)) sag(60 + n, 's_serie', { n }); else if (x.n > 1) sag(48, 's_heil'); } if (x.v >= x.m * .22) sag(40 + 60 * x.v / x.m, 's_viel', { v: x.v }); if (x.b >= 25 && x.b >= x.v) sag(38 + Math.min(20, x.b / 6), 's_schild', { b: x.b });
    if (fertig && x.g >= x.gs * .55 && x.g >= 12) sag(52, 's_brand'); if (x.n >= 8) sag(44 + x.n, 's_lang', { n: x.n }); if (x.h >= 45) sag(36 + Math.min(20, x.h / 10), 's_gross', { h: x.h }); if (x.x >= 8) sag(34 + x.x, 's_viele', { x: x.x });
    return l.sort((a, b) => b[0] - a[0]);
  };
  /* Wie ein Kampf beginnt: beim ersten Mal mit eigenem Auftritt, später mit Gedächtnis */
  const auftritt = (x, i, o, b) => {
    const k = DATEN.kaempfe[x.id], A = { ...alle(x), o }, frueher = b.k.slice(0, i).filter(y => y.t == 'k' && y.id == x.id), n = frueher.length, teuer = frueher.slice(-1).some(y => y.v && (y.l <= y.m * .15 || y.v >= y.m * .3)), klein = k.rang < 3;
    return (teuer && satz('k_rache', A, i) || !n && satz('b_' + k.g.map(id).join('+'), A, i) || x.w && klein && i % 2 && satz('k_liegen', A, i) || n % 2 && satz('k_wieder', A, i)) || satz(klein ? 'k_wer' : 'k_boss', A, i);
  };
  /* Alle Stationen der Reihe nach; Fertiges bleibt gemerkt, nur die letzte Station kann sich noch ändern */
  let merk = { b: null, t: [], z: {} };
  const absatz = (x, i, b = api.buch) => {
    if (merk.b !== b || merk.t.length >= b.k.length) merk = { b, t: [], z: {} }; if (merk.t[i] != null) return merk.t[i]; partie(b);
    let roh = 0; try { for (let j = merk.t.length; j <= i; ++j) { zahl = { ...merk.z }; const t = station(b.k[j], j, b); if (j == b.k.length - 1 || b.k.slice(0, j + 1).some(y => y.t == 'k' && !y.z && !y.ende && !y.auf)) { if (j == i) return t; roh = roh || merk.t.length; merk.t.push(t); continue; } merk.t.push(t); merk.z = zahl; } const t = merk.t[i]; return t; } finally { if (roh) merk.t.length = roh; zahl = null; }
  };
  const station = (x, i, b) => {                                /* eine Station als ein bis drei Sätze */
    const o = x.o != null ? ort(x, i) : '';
    if (x.t == 's') return x.c ? satz('k_start', { t: karte(...x.c) }, i) : satz('k_start0', {}, i);
    if (x.t == 'a') return satz('k_alt', { o, l: x.z[0] }, i);
    if (x.t == 'u') return x.n ? satz('k_umkehr', { n: `${x.n == 1 ? ['eine', 'ein', 'ein', 'eine', 'eine'][nr] : zw(x.n)} ${Q.stellen.split('/')[x.n == 1 ? 0 : 1]}`, anz: x.n }, i) : satz('k_umkehr0', {}, i);
    if (x.t == 'h') { const l = [satz('k_heim', { b: x.b }, i)]; for (const [j, p, q] of x.kauf || []) l.push(j == 2 ? satz('k_h2', { t: '„' + T.regel(DATEN.regeln[p].id, DATEN.regeln[p].n).replace(/„([^“]*)“/g, '‚$1‘') + '“' }, i) : satz('k_h' + j, { alt: p, neu: q }, i)); if (x.vor != null) l.push(satz(x.vor >= x.ziel ? 'k_vorfertig' : x.ein ? 'k_vor' : 'k_vor0', { n: x.ein, v: x.vor, z: x.ziel }, i)); return l.join(' '); }
    if (x.t == 't') { const l = [satz('k_tausch', { o }, i)]; if (x.j != null) { if (x.j < 0) l.push(satz('k_nichts', {}, i)); else { const [g, n, b, m] = DATEN.tausch[x.id][x.j]; l.push(satz('k_g' + g, { n }, i), satz('k_dafuer', { t: T.bekomme[b](m).replace(/^([^:]*): (.*)$/, '$1 ($2)') }, i)); } } return l.join(' '); }
    const A = alle(x), l = [auftritt(x, i, o, b)], q = auffaellig(x, i, b);
    if (x.auf) { l.push(satz(x.auf == 1 ? 's_auf' : 's_offen', A, i)); return l.join(' '); }
    if (x.ende) { const k = q.find(y => y[1] == 's_flucht' || y[1] == 's_viel' || y[1] == 's_lang'); if (k) l.push(satz(k[1], k[2], i)); l.push(satz('s_ende', {}, i)); return l.join(' '); }
    if (!x.z) return l.concat(satz('s_jetzt')).join(' ');
    if (!q.length) q.push([0, 's_normal', { ...A, n: x.n }]); l.push(satz(q[0][1], q[0][2], i)); if (x.st >= 2) l.push(satz('s_mehr', { n: x.st }, i)); else if (q[1] && q[1][0] >= 48) l.push(satz(q[1][1], q[1][2], i)); return l.join(' ');
  };
  /* Schluss einer zu Ende gespielten Partie: wie weit, was Großes gelang, was am meisten gekostet hat */
  const epilog = (b, nurVerlust) => {
    const l = b.k.filter(x => x.t == 'k'), aus = l.find(x => x.ende); if (!aus && !b.sieg) return ''; partie(b); const fertig = l.filter(x => x.z), m = {}, o = [], bosse = fertig.filter(x => DATEN.kaempfe[x.id].rang > 2 && x.tot).length;
    for (const x of l) for (const w in x.nimmt || {}) { const a = Math.floor(w / 10); if (DATEN.gegner[a]) m[a] = (m[a] || 0) + x.nimmt[w]; } const [a, n] = Object.entries(m).sort((p, q) => q[1] - p[1])[0] || [];
    if (b.sieg && !nurVerlust) o.push(satz('e_ziel' + (b.ziel + 1), {}, 0)); if (fertig.length > 1 && !nurVerlust) o.push(satz('e_weg', { n: fertig.length + b.k.filter(x => x.t == 'a').length, k: Math.max(...b.k.map(x => x.w ? 0 : x.o || 0)) }, 0)); if (bosse && !nurVerlust) o.push(satz('e_boss', { n: bosse }, 0)); if (a && n >= 10 && l.length > 2) o.push(satz('e_feind', { ...name(id(a)), n }, 0)); return o.join(' ');
  };
  const fehlt = n => n > 0 ? Q.fehlt_.replace('{n}', n) : T.d.fertig;
  const noch = n => n > 0 ? 'noch ' + n : T.d.geschafft_;
  const schritt = (y, x) => {                               /* ein einzelner Schritt als Satz */
    const k = SCHRITT[y[0]], [, a, b, c, e] = y, w = () => wer(a, x);
    switch (k) {
    case 'karte': { const p = DATEN.karten[a].e[b]; return satz(k, { ene: T.d.ene, e: p < 0 ? c : p, t: karte(a, b) }); }
    case 'treffer': case 'giftwirkt': { const neu = Math.max(0, e - b); return satz(k == 'treffer' && c ? b ? 'treffer_teil' : 'treffer_null' : k, { ...w(), n: b, r: c, ges: b + c, alt: Math.max(0, e), neu, fehlt: fehlt(neu), noch: noch(neu) }); }
    case 'tot': case 'dornen': return satz(k, w());
    case 'teilt': case 'wut': case 'brech': case 'klau': case 'flucht': return satz(k == 'flucht' && !b ? 's_flucht0' : k, { ...w(), f: w().g, n: b });
    case 'ruf': return satz(k, w());
    case 'helfer': return satz(k, w());
    case 'hilft': return satz(DATEN.gegner[Math.floor(a / 10)].eigen.GUT == 1 ? 'hilft1' : 'hilft2', { ...w(), n: b, r: c, anz: c });
    case 'wandel': { const q = wer(b, x); return satz(k, { ...w(), h: q.g }); }
    case 'bau': case 'wert': return satz(k, { ...w(), n: b, neu: c });
    case 'uhr': return satz(k, { n: a, neu: b });
    case 'f_rue': case 'f_heil': case 'f_gift': return satz(k, { ...w(), n: b, neu: c, fehlt: fehlt(c), noch: noch(c) });
    case 'gift': return satz(e ? 'gift_mal' : k, { ...w(), n: b, neu: c });
    case 'angriff': return satz(!c ? k : b - c ? 'angriff_teil' : 'angriff_null', { ...w(), ges: b, r: c, n: b - c, alt: e, neu: Math.max(0, e - b + c) });
    case 'giftdu': return satz(k, { n: a, alt: b, neu: Math.max(0, b - a) });
    case 'stress': { const n = Math.abs(a); return satz(c == 1 ? 'f_stress' : c == 2 ? a > 0 ? 'v_mehr' : 'v_weniger' : c == 3 ? 'w_stress' : a > 0 ? 'k_stress' : 'stress_ab', { ...(c == 1 ? wer(e, x) : {}), n, neu: b, x: e }); }
    case 'rue': return satz(c ? 'rue_mal' : k, { n: a, neu: b });
    case 'heil': case 'k_leben': return satz(k, { n: a, neu: b });
    case 'runde_': return satz(k, { k: a });
    case 'sieg_': return satz(b ? 'sieg_leer' : k, { n: a });
    case 'l_karte': case 'l_entsorgen': case 'l_kopie': return satz(k, { t: karte(a, b) });
    case 'l_upgrade': { const p = DATEN.karten[a].e, q = Math.min(2, b + 1); return satz(k, { t0: karte(a, b), t: karte(a, q), e: p[q] != p[b] ? `, ${T.d.ene} ${p[b]} → ${p[q]}` : '' }); }
    default: return satz(k, { n: a });
    }
  };
  const nachher = x => x.t == 'h' ? [x.d && satz('behalten_', { t: x.d.map(k => karte(...k)).join(', ') || 'nichts' }), x.n && satz('aufbruch_', { alt: x.n[0], neu: x.n[1] })].filter(Boolean) : [];
  /* Heimkehr: engste Stelle, beste Stelle, was davon bleibt. Liefert die Teile einzeln, jede Welt setzt sie in ihre eigene Form. */
  const kurz = (b, reise) => { partie(b);
    const l = b.k.filter(x => x.r == reise && x.t == 'k' && x.z), i = reise, o = { eng: '', best: [], mehr: [], bleibt: '' }, haupt = x => x.nimmt ? +Object.entries(x.nimmt).sort((p, q) => q[1] - p[1])[0][0] || DATEN.kaempfe[x.id].g[0] * 10 + 1 : DATEN.kaempfe[x.id].g[0] * 10 + 1, ohne = w => Math.floor(w / 10) * 10 + 1;
    const nm = (w, x) => { const q = name(id(Math.floor(w / 10)) == 'KLEIN' && ruf(x) ? 'KLEIN_RUF' : id(Math.floor(w / 10))); return { ...q, eins: true, sache: sache(Math.floor(w / 10)) }; };
    if (!l.length && b.k.some(x => x.r == reise && x.t == 'a')) return null;   /* vor dem Mitschreiben gespielt */
    if (!l.length) { o.eng = satz('h_eng3', {}, i); return o; }
    const weh = l.filter(x => x.v), eng = (weh.length ? weh : l).reduce((p, q) => q.l / q.m < p.l / p.m ? q : p), an = eng.l / eng.m; o.anteil = l[l.length - 1].z[0] / l[l.length - 1].m; o.engx = eng;
    o.eng = an <= .5 && eng.v ? satz(an <= .15 || eng.l <= 8 ? 'h_eng0' : 'h_eng1', { ...nm(haupt(eng), eng), l: eng.l, anz: eng.l }, i) : satz('h_eng2', {}, i);
    const artEng = an <= .5 && eng.v ? Math.floor(haupt(eng) / 10) : -1;   /* wer eben noch fast gewonnen hätte, war nicht zugleich ein Kinderspiel */
    const hieb = l.filter(x => x.e && Math.floor(x.e[0] / 10) != artEng).sort((p, q) => (DATEN.kaempfe[q.id].rang - DATEN.kaempfe[p.id].rang) || q.e[1] - p.e[1])[0], boss = l.filter(x => DATEN.kaempfe[x.id].rang > 2 && x.tot).pop(), eins = l.filter(x => x.n == 1 && x.tot && DATEN.kaempfe[x.id].g.length == 1 && x != hieb && DATEN.kaempfe[x.id].g[0] != artEng).pop(), gr = l.reduce((p, q) => q.h > p.h ? q : p);
    if (hieb && (!boss || boss == hieb)) { o.best.push(satz('h_hieb', nm(hieb.e[0], hieb), i)); o.bestx = hieb; } else if (boss) { o.best.push(satz('h_boss', nm(DATEN.kaempfe[boss.id].g[0] * 10 + 1, boss), i)); o.bestx = boss; } else if (eins) { o.best.push(satz('h_eins', nm(DATEN.kaempfe[eins.id].g[0] * 10 + 1, eins), i)); o.bestx = eins; } else if (gr.h) { o.best.push(satz('h_gross', { ...nm(gr.hz, gr), h: gr.h }, i)); o.bestx = gr; }
    if (nr == 4 && !(an <= .5 && eng.v)) o.best = o.best.map(t => gross(t.replace(/^Aber /, '')));
    const fl = l.filter(x => x.fl && x.fl[1]).sort((p, q) => q.fl[1] - p.fl[1])[0]; if (fl) o.dieb = satz('h_dieb', { f: nm(fl.fl[0], fl).g, n: fl.fl[1] }, i);
    const tief = r => Math.max(0, ...b.k.filter(x => x.r == r && x.o && !x.w).map(x => x.o)), t = tief(reise); if (reise > 1 && t > Math.max(...Array.from({ length: reise - 1 }, (_, j) => tief(j + 1)))) o.weit = satz('h_weit', { n: t }, i);
    const st = l.reduce((p, x) => p + (x.st || 0), 0); o.st = st; o.bleibt = satz(st >= 4 ? 'h_viel' : st > 0 ? 'h_wenig' : st < 0 ? 'h_gut' : 'h_null', { n: Math.abs(st) }, i); return o;
  };
  const kurzListe = o => !o ? [] : [o.eng, ...o.best, o.dieb, o.weit, o.bleibt].filter(Boolean).slice(0, 5);
  return { T, name, wer, alle, satz, absatz, epilog, schritt, nachher, kurz, kurzListe, karte };
})();
/* ---------------- Anzeige für alle Ansichten: ein Abschnitt je Reise, darunter die Stationen; Antippen klappt die Einzelschritte auf (sie werden erst dann gebaut) */
const htm = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function chronik(nr, b = api.buch, o = {}) {
  const E = erzaehler(nr), T = E.T; if (!b.k.length) return `<p>${htm(E.satz('g_leer'))}</p>`;
  const reisen = [...new Set(b.k.map(x => x.r))], alt = b.k.some(x => x.t == 'a');
  return `<div class="chronik" data-welt="${nr}">${alt ? `<p class="cl">${htm(E.satz('k_luecke'))}</p>` : ''}${reisen.map(r => { const l = b.k.map((x, i) => [x, i]).filter(([x]) => x.r == r), n = l.filter(([x]) => x.o != null && (x.z || x.t == 'a')).length; return `<details class="kapitel"${r == reisen[reisen.length - 1] && !o.zu ? ' open' : ''}><summary><b>${htm(T.s('reise', { n: r }))}</b> <small>${n} ${htm(n == 1 ? T.d.begeg.replace(' {n}', '') : T.d.en_begeg)}</small></summary>${l.map(([x, i]) => { const t = `<span>${htm(E.absatz(x, i, b))}</span>`, auf = x.s && x.s.length || E.nachher(x).length; return auf ? `<details class="station f${x.f || 0}${x.ende ? ' schluss' : ''}" data-st="${i}"><summary>${t}</summary></details>` : `<p class="station f${x.f || 0}">${t}</p>`; }).join('')}</details>`; }).join('')}${!o.schluss && E.epilog(b) ? `<p class="epilog">${htm(E.epilog(b))}</p>` : ''}</div>`;
}
/* was der letzte Zug bewirkt hat; nach dem Neuladen die laufende Runde */
const zuletztSaetze = nr => { let q = letzter; if (!q) { const x = api.buch.k.filter(y => y.s && y.s.length).pop(); if (!x) return []; q = x.s.slice(Math.max(0, x.s.map(y => y[0]).lastIndexOf(SN.runde_))).map(y => [x, y]); } return q.map(([x, y]) => erzaehler(nr).schritt(y, x)); };
const chronikSeite = nr => { const E = erzaehler(nr), l = zuletztSaetze(nr); return `<h2>${htm(E.satz('g_titel'))}</h2>${l.length ? `<h3>${htm(E.satz('g_zuletzt'))}</h3><ul class="zul">${l.map(x => `<li>${htm(x)}</li>`).join('')}</ul>` : ''}${api.buch.k.length ? `<p>${htm(E.satz('g_tipp'))}</p>` : ''}${chronik(nr)}`; };
function chronikSchritte(nr, x) { const E = erzaehler(nr); return `<ol>${[...(x.s || []).map(y => [y[0] == SN.runde_ ? 'rd' : y[0] == SN.karte ? 'kt' : '', E.schritt(y, x)]), ...E.nachher(x).map(t => ['', t])].map(([k, t]) => `<li${k ? ` class="${k}"` : ''}>${htm(t)}</li>`).join('')}</ol>`; }
document.addEventListener('toggle', e => { const d = e.target, c = d.closest && d.closest('.chronik'); if (!c || d.dataset.st == null || !d.open || d.querySelector('ol')) return; const x = (c.buch || api.buch).k[d.dataset.st]; if (x) d.insertAdjacentHTML('beforeend', chronikSchritte(+c.dataset.welt, x)); }, true);
