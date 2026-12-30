/* Skin „Transparent“: alles, was in jeder Welt gilt, ohne ihre Bilder. Klares Glas (glas.js), neutrale Wörter (worte.txt, Spalte Kern), dein Stein (../stein.js). Hier müssen alle Zahlen lesbar bleiben. Zeichnet nach jeder Handlung alles neu. */
(() => {
  const TT = erzaehler(0).T; let W = TT, z0 = (k, x) => W.s(k, x);   /* W: Sprache der Welt, die gerade fragt */
  let A, K, S, C, D;                                       /* api, Kern, Zustand, Konstanten, Daten */
  /* Hochformat am Handy: fester Rahmen in Bildschirmhöhe, gescrollt wird nur in Bereichen mit data-r (Maß: 360 × 700 bis 780 Punkte) */
  const HOCH = matchMedia('(max-width:560px) and (orientation:portrait), (max-height:500px) and (orientation:landscape)'), QUER = matchMedia('(max-height:500px) and (orientation:landscape)'); let hoch = false, quer = false;   /* hoch: Handyansicht, alles in einem Bildschirm; quer: dieselbe in zwei Spalten */
  const zelle = (n, w, k = '') => `<span class="z${k}"><small>${n}</small><b>${w}</b></span>`;
  const h = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), v = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
  const starkBei = (n, st) => Math.min(30000, Math.floor((n * D.mult[Math.min(D.mult.length - 1, st)] + 50) / 100)), fak = (st, x = (1 + D.grund.STRESS_PRO / 100) ** Math.min(D.mult.length - 1, st)) => x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0).replace('.', ',');
  const kosten = (k, st) => { const c = D.karten[k]; return `${W.d.ene} ` + (c.e[st] < 0 ? W.d.alle : c.e[st]) + (c.leben[st] ? `, ${W.d.leben} −${c.leben[st]}` : '') + (c.stress ? `, ${W.d.stress} +${c.stress}` : ''); };
  const zeilen = (k, st) => { const c = D.karten[k], z = c.w.map(([op, n, m]) => W.wirkung(op, n[st], m[st])).filter(Boolean); if (c.einmal) z.push(W.d.einmal); if (c.bleibt) z.push(W.d.bleibt); return z; };
  /* Vergleich zweier Stufen: Zeile gehört zu Zeile nach der Wirkung, nicht nach der Stelle (eine Wirkung kann auf einer Stufe fehlen) */
  const stufenzeilen = (k, st, alt) => { const c = D.karten[k], l = [], z = (op, n, m, s) => W.wirkung(op, n[s], m[s]) || ''; for (const [op, n, m] of c.w) { const neu = z(op, n, m, st), war = z(op, n, m, alt); if (neu || war) l.push([neu, war]); } for (const x of ['einmal', 'bleibt']) if (c[x]) l.push([W.d[x], W.d[x]]); return l.map(([n, a]) => n == a ? h(n) : [a && `<s>${h(a)}</s>`, n && `<b>${h(n)}</b>`].filter(Boolean).join(' ')); };
  const karte = (k, st, o = {}) => {                       /* o: jetzt, taste, knopf, aus, gew, neu (Vergleichsstufe) */
    const ko = kosten(k, st), t = o.knopf ? 'button' : 'div';
    return `<${t} class="karte${o.aus ? ' aus' : ''}${o.gew ? ' gew' : ''}" ${o.knopf || ''} ${o.aus ? 'aria-disabled="true"' : ''}><span class="kk">${o.alt != null && kosten(k, o.alt) != ko ? `<s>${kosten(k, o.alt)}</s> <b>${ko}</b>` : ko}${o.mal > 1 ? ` <b class="mal">${o.mal}×</b>` : ''}</span>` +
      (o.html || (o.alt != null ? stufenzeilen(k, st, o.alt) : zeilen(k, st).map(h))).map(z => `<span>${z}</span>`).join('') + (o.jetzt ? `<span class="jetzt">${o.jetzt}</span>` : '') + `<span class="fuss">${W.st[st]}${o.kurz ? '' : ` · ${W.bauart[D.karten[k].art]}`}${o.taste ? ` <kbd> · [${o.taste}]</kbd>` : ''}</span></${t}>`;
  };
  const schritt = (z, wert) => z.map(([op, n, m]) => W.schritt(op, n, m, wert(op, n))).join(', ');
  const standard = x => D.karten[x.k].art == 0;
  const deckreihe = () => { const m = new Map(); for (let i = 0; i < S.deck_n; ++i) { const s = S.deck_k[i] + '/' + S.deck_s[i]; m.has(s) ? m.get(s).push(i) : m.set(s, [i]); } return [...m.entries()].map(([s, i]) => ({ k: +s.split('/')[0], st: +s.split('/')[1], i })).sort((a, b) => D.karten[a.k].art - D.karten[b.k].art || a.k - b.k || b.st - a.st); };
  /* Reihenfolge nach Zweck: Entsorgen zeigt Standardkarten zuerst, alles andere zuletzt; Karten auf höchster Stufe ans Ende. Behalten lässt unverbesserte Standardkarten weg: Die füllt der Aufbruch ohnehin auf. */
  const auswahl = () => { const l = deckreihe(), z = S.zweck; if (S.phase == C.P_BEHALTEN) return l.filter(x => !standard(x) || x.st > 0).sort((a, b) => standard(a) - standard(b)); return z == C.Z_ENTSORGEN ? l : l.sort((a, b) => (z == C.Z_UPGRADE) * ((a.st > 1) - (b.st > 1)) || standard(a) - standard(b)); };
  /* Wann wird nachgefragt? Nur, wo ein Tipp etwas Unwiederbringliches vergibt. Karten ohne Zielwahl spielen sofort. Leerer Text = keine Frage. */
  /* Worauf ein Zug geht: die Greifbaren; Puffer darf auch in etwas Entstehendes (Ziel 8 + Platz). ziel1 = wenn es nichts zu wählen gibt */
  const greifbare = () => Array.from({ length: S.g_n }, (_, i) => i).filter(K.greifbar), handk = i => S.deck_k[S.hand[i]], bauPlatz = () => Array.from({ length: S.g_n }, (_, i) => i).find(i => D.gegner[S.g_art[i]].eigen.BAUT != null), hinein = i => bauPlatz() != null && K.baubar(handk(i)), baut = i => hinein(i) && !K.zielt(handk(i));
  /* hinein = ihr Puffer passt in das Entstehende; baut = und die Wahl ist: dorthin oder für dich. Karten mit Gegenüber wählen zwischen Gegenüber und Entstehendem, dort zählt nur ihr Puffer */
  const ziele = i => [...greifbare(), ...(hinein(i) ? [C.ZU_BAU + bauPlatz()] : [])], ziel1 = i => K.zielt(handk(i)) ? ziele(i)[0] || 0 : 0, waehlt = i => K.zielt(handk(i)) ? ziele(i).length > 1 : baut(i), trifft = (i, g) => K.zielt(handk(i)) && K.greifbar(g) ? g : hinein(i) && g == bauPlatz() ? C.ZU_BAU + g : null;
  const zielwort = i => !K.zielt(handk(i)) ? W.d.bau_wo : hinein(i) ? W.d.bau_ziel : W.d.ziel;
  const toedlich = (i, z = ziel1(i)) => { const r = K.versuche(C.T_SPIEL, i, z); return !!r && r.danach.phase == C.P_ENDE; };
  const nachfrage = () => {
    if (S.phase == C.P_BEHALTEN) { const n = Math.min(K.plaetze(), auswahl().reduce((a, x) => a + x.i.length, 0)); return S.beh_n < n ? z0('f_behalten', { a: S.beh_n, n }) : ''; }
    if (S.phase != C.P_KAMPF || !Array.from({ length: S.hand_n }, (_, i) => K.darf(i)).includes(true)) return ''; const r = K.versuche(C.T_FERTIG);
    return r && r.danach.phase == C.P_ENDE ? W.d.f_ende : S.karten ? '' : z0('f_nichts', { n: S.energie });
  };
  const knopf = (t, d, o = '', k = '') => `<button class="knopf${k}" ${d} ${o}>${t}</button>`;
  const regelText = r => W.regel(D.regeln[r].id, D.regeln[r].n);

  /* ---------------- Kopf */
  const gross = x => x[0].toUpperCase() + x.slice(1);
  const steinknopf = () => `<button class="z steinchen" data-o="stein" aria-label="Dein Stein: ${S.begeg} Facetten"><canvas data-stein="klein"></canvas><b>${S.begeg}</b></button>`;
  function kopfHoch() {
    const r = eigene(), neu = S.phase == C.P_LOHN && S.anlass != C.AN_START;
    return `<section class="kopf hk">${steinknopf()}${S.phase == C.P_KAMPF ? '' : zelle(W.d.leben, `${S.leben}<i>/${S.lebenmax}</i>`)}${zelle(W.d.stress, `${S.stress}<i>/${S.sockel}</i>`)}${zelle(W.d.gegner, '×' + fak(S.stress))}${zelle(W.d.beute, S.beute)}${zelle('Durchg.', S.reise)}${S.heimweg && !daheim() ? zelle('zurück', S.rueck) : zelle('Entf.', ortZahl())}<button class="z" data-o="deck"><small>${W.d.deck}</small><b>${S.deck_n}</b></button><button class="z menue" data-o="menue" aria-label="Menü">≡</button></section>` +
      (r.length ? `<button class="zeile" data-o="regeln"><b>${r.length} ${r.length > 1 ? W.d.regeln : 'Dauerregel'}:</b> ${r.map(regelText).join(' · ')}</button>` : '') + (S.phase != C.P_ENDE && !neu && S.phase != C.P_BASIS && letzte() ? `<button class="zeile" data-o="zuletzt" aria-live="polite">${letzte()}</button>` : '');
  }
  function kopf() {
    if (hoch) return quer ? kopfHoch().replace('</section>', '</section><div class="zeilen">') + '</div>' : kopfHoch();
    return `<section class="kopf">${steinknopf()}<span>${W.d.leben} <b>${S.leben}/${S.lebenmax}</b></span><span>${W.d.stress} <b>${S.stress}</b> (${W.d.grund} ${S.sockel}) → ${W.d.gegner} ×<b>${fak(S.stress)}</b></span><span>${W.d.beute} <b>${S.beute}</b></span><span>${z0('reise', { n: S.reise })}, ${S.rueck > 0 ? `${W.d.rueckweg}: ${z0('tiefe', { n: S.r_tiefe })}, noch <b>${S.rueck}</b>` : wo()}</span>` +
      `<span class="kn">${knopf(`${W.d.deck} ${S.deck_n}`, 'data-o="deck"')}${knopf(h(erzaehler(0).satz('g_titel')), 'data-o="zuletzt"')}${knopf('Regeln und Listen', 'data-o="hilfe"')}${knopf('Mitspieler', 'data-o="mit"')}</span></section>` + (eigene().length ? `<section class="eigen">${W.d.regeln}: ${eigene().map(regelText).join(' · ')}</section>` : '');
  }
  const eigene = () => Array.from(S.regel).map((x, i) => x ? i : -1).filter(i => i >= 0);

  /* ---------------- Kampf */
  function summe(e, vor) {                                 /* Ereignisse zu Fakten je Gegner und für dich */
    const g = {}, d = { leben: 0, rue: 0, zieh: 0, ene: 0, stress: 0, beute: 0, gift: 0 };
    const G = i => g[i] = g[i] || { l: 0, r: 0, gift: 0 };
    for (const x of e) {
      if (x.t == C.E_TREFFER) { G(x.a).l += x.b; G(x.a).r += x.c; } else if (x.t == C.E_GEGNER_GIFT) { if (x.c) G(x.a).gm = x.b; else G(x.a).gift += x.b; } else if (x.t == C.E_BAU) G(x.a).bau = (G(x.a).bau || 0) + x.b; else if (x.t == C.E_TOT || x.t == C.E_WANDEL) break;
    }
    return g;
  }
  function vorschau(i, z = ziel1(i)) { const r = K.versuche(C.T_SPIEL, i, z); return r ? { g: summe(r.e), danach: { leben: r.danach.leben, rue: r.danach.ruestung, ene: r.danach.energie, stress: r.danach.stress } } : null; }
  function gegner(i) {
    const g = D.gegner[S.g_art[i]], n = g.muster.length, wert = (op, w) => op == 'ANG' ? K.angriff(i, w) : starkBei(w, S.stress), folge = []; for (let j = 0; j < n; ++j) { folge.push(g.muster[(S.g_schritt[i] + j) % n]); if (folge[j].some(x => x[0] == 'FLUCHT')) break; }
    const eig = TT.eigenarten(g, n => starkBei(n, S.stress)), u = A.ui, zi = u.h != null && trifft(u.h, i) != null, boss = g.id.startsWith('B_'), gut = !!g.eigen.GUT, bau = g.eigen.BAUT != null, kippt = kipptIn(i);
    const bild = GLAS.gestalt(g.id, { teil: S.g_leben[i] / S.g_max[i], rue: S.g_rue[i], gift: S.g_gift[i], wut: S.g_wut[i], stand: n > 1 ? (S.g_schritt[i] % n) / (n - 1) : 1, zahl: S.karten });
    return `<button class="gegner${zi ? ' ziel' : ''}${boss ? ' pruefung' : ''}" data-g="${i}" ${zi ? '' : 'tabindex="-1"'}>${bild}<span class="kk">${S.g_n > 1 ? i + 1 + '.\u00a0' : ''}${boss ? W.d.boss : ''}${TT.name(g.id)}</span>${gut ? '' : `<span class="balken${bau ? ' bau' : ''}"><i style="width:${100 * (bau ? 1 - S.g_leben[i] / S.g_max[i] : S.g_leben[i] / S.g_max[i])}%"></i><em>${bau ? `${W.d.bau_l} ${S.g_leben[i]}` : `${W.d.g_leben} ${S.g_leben[i]}/${S.g_max[i]}`}</em></span>`}` +
      (gut ? eig.map(x => `<span class="absicht">${x}</span>`).join('') + '</button>' :
      `<span class="werte">${[...(bau ? [] : [`${W.d.g_rue} <b>${S.g_rue[i]}</b>`, `${W.d.g_gift} <b>${S.g_gift[i]}</b>`]), kippt && `<b>${kippt}</b>`, S.g_wut[i] && z0('g_wut', { n: starkBei(S.g_wut[i], S.stress) }), S.g_x[i] && z0('g_haelt', { n: S.g_x[i] })].filter(Boolean).join(' · ')}</span><span class="absicht">${W.d.jetzt}<b>${schritt(folge[0], wert)}</b></span>` +
      (n > 1 ? folge.length < 2 ? '' : `<span class="spaeter">${W.d.danach}${folge.slice(1).map(z => schritt(z, wert)).join(' → ')}${kippt ? '' : ' → von vorn'}</span>` : `<span class="spaeter">${W.d.immergleich}</span>`) + eig.map(x => `<span class="eig">${x}</span>`).join('') + `<span class="wirkt" data-w="${i}"></span></button>`);
  }
  /* Wertvolles wartet nicht ewig: so viele Runden noch, diese mitgezählt */
  const kipptIn = i => { const m = D.gegner[S.g_art[i]].muster, n = m.length; for (let j = 0; j < n; ++j) if (m[(S.g_schritt[i] + j) % n].some(x => x[0] == 'FLUCHT')) return m.some(z => z.some(x => x[0] == 'WERT')) ? j ? W.s('kippt', { n: j + 1 }) : W.d.kippt1 : ''; return ''; };
  /* Hilfe auf Zeit */
  const hilfen = () => Array.from({ length: S.h_n }, (_, i) => { const g = D.gegner[S.h_art[i]], n = S.h_rest[i], w = S.h_wert[i]; return { id: g.id, n, w, heilt: g.eigen.GUT == 2, text: W.s(n > 1 ? 'hilft' : 'hilft1', { g: gross(W.name(g.id)), n, t: g.eigen.GUT == 1 ? W.wirkung('SCHA', w, 0) : `${W.d.leben} +${w}` }) }; });
  const uhrText = () => { const g = D.grund.UHR, n = g - S.uhr % g; return n > 1 ? W.s('uhr', { n }) : W.d.uhr1; }, uhrGleich = () => S.uhr % D.grund.UHR == D.grund.UHR - 1;
  /* Was man neben den Zügen tun kann: noch etwas dazunehmen, umkehren oder Friedliches zurücklassen */
  const neben = () => {
    const l = [], um = K.um(), wegig = S.phase == C.P_WEG; if (!wegig && (!S.heimweg || S.rueck > 0 || S.w_da)) l.push({ attr: 'data-dazu', art: 'dazu', aus: !K.dazu(), text: S.heimweg ? W.d.dazu_r : W.d.dazu, klein: S.dazu ? W.d.dazu_erst : S.g_n >= C.PLAETZE ? W.d.dazu_voll : W.s('offen', { n: S.g_n }) });
    if (um) l.push({ attr: 'data-o="um"', art: um == 2 ? 'frei' : 'um', text: um == 2 ? W.d.frei : W.d.um, klein: '' }); return l;
  };
  const umFrage = () => K.um() == 2 ? W.d.frei_frage : W.s('um_frage', { n: String(Math.round((S.tiefe + (S.w_da ? 0 : 1)) * D.grund.RUECK / 10) / 10).replace('.', ',') }) + (S.g_n ? W.d.um_mit : '');
  const umSeite = () => { const um = K.um(), da = liegenListe(); return um == 2 ? `<h2>${W.d.frei}</h2><p>${umFrage()}</p><p><button class="knopf haupt" data-umja>${W.d.um_ja2}</button></p>` : `<h2>${W.d.um}</h2><p>${umFrage()}</p><p><button class="knopf haupt" data-umja>${W.d.um_ja}</button></p>${da ? `<h3>${W.d.w_bisher}</h3><ul>${da}</ul>` : ''}`; };
  /* Vorhaben: wie weit es ist */
  const zielName = () => W.d['ziel' + (S.ziel + 1)], zielSoll = () => D.grund.ZIELE[S.ziel], vorhaben = (n = S.vorhaben, plus = 0) => { const z = zielSoll(); return `<div class="vorhaben" role="img" aria-label="${zielName()}: ${W.s('vor_stand', { v: n, n: z })}"><i style="width:${Math.min(100, 100 * n / z)}%"></i>${plus ? `<i class="plus" style="width:${Math.min(100 - Math.min(100, 100 * n / z), 100 * plus / z)}%"></i>` : ''}<em>${W.d.vorhaben.replace('{z}', zielName())}: <b>${W.s('vor_stand', { v: n, n: z })}</b></em></div>`; };
  /* zu Hause: was man für die Beute bekommt, Stück für Stück */
  const angebote = () => { const [l, lp, r, rp] = K.portion(), b = S.beute, nach = i => { const q = K.versuche(C.T_WAHL, i); return q ? `${W.d.danach}${W.d.leben} ${q.danach.leben}/${q.danach.lebenmax}, ${W.d.stress} ${q.danach.stress}${W.s('ba_los', { n: nachAufbruch(q.danach.stress) })}` : ''; }, z = (i, n, p, text, voll) => ({ i, aus: n <= 0 || p > b, text: n > 0 ? text : voll, nach: n <= 0 ? '' : p > b ? W.s('ba_fehlt', { n: p - b }) : nach(i) });
    return { heilen: z(0, l, lp, W.s('heilenz', { n: l, p: lp }), W.d.heil_voll), ruhe: z(1, r, rp, W.s('abbauz', { n: r, p: rp }), W.d.ruhe_voll), regeln: Array.from({ length: D.grund.REGELN }, (_, i) => i).filter(i => S.ang_r[i] >= 0).map(i => { const x = D.regeln[S.ang_r[i]]; return { i: i + 2, platz: i, aus: x.preis > b, text: W.s('ba_regel', { n: x.preis }), regel: regelText(S.ang_r[i]), nach: x.preis > b ? W.s('ba_fehlt', { n: x.preis - b }) : '', fest: !!S.ang_fest[i] }; }), weiter: S.vorhaben + b >= zielSoll() ? W.d.ba_ziel : b ? W.s('ba_rest', { n: b }) : W.d.ba_rest0 }; };
  function endeText() {
    const r = K.versuche(C.T_FERTIG); if (!r) return ''; const p = r.danach, dl = p.leben - S.leben, ds = p.stress - S.stress; let bleibt = 0; const g = summe(r.e.filter((x, i) => x.t == C.E_TREFFER && i && r.e[i - 1].t == C.E_GIFT_WIRKT));
    const gi = Object.entries(g).filter(([, x]) => x.l).map(([i, x]) => `${z0('gegner1', { i: +i + 1 })} ${W.d.g_minus}${x.l}`);
    return p.phase == C.P_ENDE ? `<b>${W.d.tod}</b>` : !p.g_n ? `<b>${r.e.some(x => x.t == C.E_FLUCHT) && !r.e.some(x => x.t == C.E_SIEG) ? W.d.weg : W.d.sieg}</b>` + (dl ? `, ${W.d.leben} ${v(dl)}` : '') + (ds ? `, ${W.d.stress} ${v(ds)}` : '') : `${W.d.leben} <b>${v(dl)}</b>` + (ds ? `, ${W.d.stress} ${v(ds)}` : '') + (gi.length ? W.d.durchgift + (hoch && gi.length > 1 ? gi[0].split(' ')[0] + ' ' + gi.map(x => x.slice(x.indexOf(' ') + 1)).join(', ') : gi.join(', ')) : '');
  }
  /* Handkarte mit den Werten, die sie jetzt wirklich hat (rechnet der Kern); Abweichungen vom Aufdruck fett */
  function jetztZeilen(i, k, st) {
    const c = D.karten[k], j = K.jetzt(i, greifbare()[0] || 0), z = [];
    c.w.forEach(([op, n, m], x) => { const r = W.jetzt(op, n[st], m[st], j.w[x], greifbare().length == 1); if (r.t) z.push(r.statt != null ? `<b>${h(r.t)}</b> <s>${r.statt}</s>` : h(r.t) + (r.ist != null ? ` <b>= ${r.ist}</b>` : '')); });
    const dazu = (op, n, wo) => { if (n) z.push(`<b>${h(W.wirkung(op, n, 1))}</b> ${wo}`); }; dazu('RUE', j.rue, W.d.regelwort); dazu('SCHA', j.alle, W.d.kampfwort); dazu('ENE', j.ene, W.d.regelwort); dazu('ZIEH', j.zieh, W.d.regelwort);
    if (c.einmal) z.push(W.d.einmal); if (c.bleibt) z.push(W.d.bleibt); return z;
  }
  const dich = i => { if (hinein(i) && waehlt(i)) return ''; /* noch offen, wohin; die Vorschau steht am Ziel */ const r = K.versuche(C.T_SPIEL, i, ziel1(i)); if (!r || r.danach.phase == C.P_ENDE) return ''; const p = r.danach; if (p.phase != C.P_KAMPF) return ` · danach: ${W.d.sieg}${p.stress != S.stress ? `, ${W.d.stress} ${v(p.stress - S.stress)}` : ''}`; const t = [[W.d.rue, S.ruestung, p.ruestung], [W.d.ene, S.energie, p.energie], [W.d.leben, S.leben, p.leben], [W.d.stress, S.stress, p.stress]].filter(x => x[1] != x[2]).map(x => `${x[0]} ${x[2]}`); return t.length ? ` · ${W.d.dudanach}: ${t.join(', ')}` : ''; };
  /* Ist keine Karte mehr spielbar, endet die Runde nach kurzer Zeit von selbst: Zeit genug, die letzte Wirkung zu sehen oder anzuhalten. Nie, wenn das der Tod wäre. */
  const WARTE = 1200; let uhr = null, halt = false, seit = 0, eben = 0;
  const vonSelbst = () => { if (S.phase != C.P_KAMPF || halt || A.ui.o) return false; for (let i = 0; i < S.hand_n; ++i) if (K.darf(i)) return false; const r = K.versuche(C.T_FERTIG); return !!r && r.danach.phase != C.P_ENDE; };
  const uhrAus = () => { clearTimeout(uhr); uhr = null; }, stelleUhr = () => { uhrAus(); if (vonSelbst()) { seit = Date.now(); uhr = setTimeout(() => { uhr = null; eben = Date.now(); A.zug(C.T_FERTIG); }, WARTE); } };
  const beende = () => { if (S.phase == C.P_KAMPF && Date.now() - eben < 600) return; const u = A.ui; if (u.sicher ? Date.now() - u.sicher < 400 : nachfrage()) { u.sicher = u.sicher || Date.now(); return neuzeichnen(); } u.sicher = 0; A.zug(C.T_FERTIG); };   /* ein Tipp, der knapp zu spät kommt, beendet nicht gleich die nächste Runde */
  function kampf() {
    const u = A.ui; if (u.h != null && u.h >= S.hand_n) u.h = null; let o = `<section class="gegnerreihe${S.g_n > 3 ? ' eng' : ''}" data-r="gegner">`; for (let i = 0; i < S.g_n; ++i) o += gegner(i); o += '</section>';
    const m = [['b_STAERKE', S.staerke], ['b_DOPP', S.dopp > 1 && S.dopp], ['b_FESTER', S.fester], ['b_JEDE', S.jede], ['b_ENE_N', S.ene_n]].filter(x => x[1]).map(([k, n]) => z0(k, { n })).concat(hilfen().map(x => x.text)), leiste = `<section class="neben">${neben().map(x => `<button class="knopf" ${x.attr} ${x.aus ? 'aria-disabled="true"' : ''}>${x.text}${x.klein ? ` <small>${x.klein}</small>` : ''}</button>`).join('')}</section>`;
    const fertig = `${knopf(A.ui.sicher ? W.d.endefrage : W.d.ende + (hoch ? '' : '<kbd> [E]</kbd>'), 'data-e', '', vonSelbst() ? ' laeuft' : '')}<span>${A.ui.sicher ? nachfrage() : `dann: ${endeText()}`}</span>`;
    if (hoch) return o + duHoch(m) + hand(u) + `<div class="unten doppelt">${leiste}<section class="ende">${fertig}</section></div>`;
    o += `<section class="du">${leib()}<span>${W.d.ene} <b>${S.energie}</b></span>${nebenbei().map(x => `<span>${x}</span>`).join('')}${m.map(x => `<span><b>${x}</b></span>`).join('')}${stressDanach()}</section>`;
    o += `<section class="ende">${fertig}${vonSelbst() ? `<span class="selbst">${W.d.vonselbst}</span>` : ''}</section>${leiste}`; return o + hand(u) + (u.h != null ? hinweis(u) : u.neu ? `<p class="hinweis einmal">${u.neu}</p>` : '');
  }
  /* du: deine Substanz als Glaskörper; Puffer liegt als zweite Schicht außen herum, je mehr, desto dicker */
  const leib = () => `<div class="leib${S.ruestung ? ' umhuellt' : ''}${A.ui.h != null && baut(A.ui.h) ? ' ziel' : ''}" data-ich style="--schicht:${S.ruestung ? Math.min(9, 2 + Math.sqrt(S.ruestung) * .9).toFixed(1) : 0}px"><div class="kern"><i style="width:${100 * Math.max(0, S.leben) / S.lebenmax}%"></i><em>${W.d.leben} <b>${S.leben}<small>/${S.lebenmax}</small></b></em></div><span>${W.d.rue} <b>${S.ruestung}</b></span></div>`;
  const nebenbei = () => [z0('runde', { n: `<b>${S.runde}</b>` }), z0('gespielt', { n: `<b>${S.karten}</b>` }), z0('stapel', { n: S.zieh_n }), z0('ablage', { n: S.abl_n + S.gesp_n }), `${W.d.giftdu} <b>${S.gift}</b>`, ...(hoch ? [] : [uhrText()])];
  const wehOffen = () => Array.from(S.o_weh).reduce((a, x, i) => a + (S.o_id[i] ? x : 0), 0);   /* nur, was noch offen ist: Gelöstes ist schon abgerechnet */
  const stressDanach = () => `<span class="weh">${wehOffen() ? z0('weh', { n: wehOffen() }) : W.d.wehlos}${W.d.beisieg}<b>${v(Math.max(K.kampfstress(), S.sockel - S.stress))}</b></span>`;
  /* Jede Sorte behält ihren Platz, solange die Begegnung dauert (PK, 27.12.2026): Wird eine vom Stapel gespielt, bleibt der Stapel stehen; neue Sorten kommen hinten dazu, wiederkehrende an ihre alte Stelle. Gilt in allen Welten, auch nach einem Wechsel. */
  const ordne = l => { const wo = A.saat.join() + '/' + S.begeg, p = A.platz && A.platz.wo == wo ? A.platz : A.platz = { wo, l: [] }, name = x => x.k + '.' + x.st, stelle = x => p.l.indexOf(name(x)); for (const x of l) if (stelle(x) < 0) p.l.push(name(x)); return l.sort((a, b) => stelle(a) - stelle(b)); };
  function hand(u) {
    let o = '<section class="hand" data-r="hand">'; const l = [];
    for (let i = 0; i < S.hand_n; ++i) { const d = S.hand[i], k = S.deck_k[d], st = S.deck_s[d], darf = K.darf(i), g = l.find(x => x.k == k && x.st == st && x.darf == darf); if (g) { ++g.mal; g.gew = g.gew || u.h === i; } else l.push({ i, k, st, darf, mal: 1, gew: u.h === i }); }      /* Gleiches zusammengefasst: ein Zug, dahinter wie oft */
    ordne(l).forEach((x, j) => { o += karte(x.k, x.st, { knopf: `data-h="${x.i}"`, aus: !x.darf, gew: x.gew, mal: x.mal, taste: (j + 1) % 10, kurz: hoch, html: jetztZeilen(x.i, x.k, x.st) }); });
    return o + '</section>';
  }
  const hinweis = u => { const zi = waehlt(u.h), z = zi && u.tz == null ? zielwort(u.h) : zi || toedlich(u.h) ? `${W.d.letztes} Trotzdem: noch einmal antippen` : W.d.los; return `<p class="hinweis">${z}${dich(u.h)}${hoch ? '' : '. Daneben tippen hebt die Auswahl auf<kbd> (oder Esc)</kbd>.'}</p>`; };
  /* Hochformat: deine Werte und eine Zeile fester Höhe, damit beim Antippen nichts springt */
  const duHoch = m => `<section class="du"><div class="reihe1">${leib()}${zelle(W.d.ene, S.energie, ' gross')}</div><div class="reihe2">${nebenbei().map(x => `<span>${x.replace('Züge gemacht', 'gemacht')}</span>`).join('')}</div></section>${m.length ? `<section class="boni">${m.join(' · ')}</section>` : ''}<section class="info"><div>${A.ui.h != null ? hinweis(A.ui) : A.ui.neu ? `<p class="einmal">${A.ui.neu}</p>` : stressDanach() + (vonSelbst() ? `<br><span class="selbst">${W.d.vonselbst}</span>` : `<br>${uhrGleich() ? `<b>${W.d.uhr1}</b>` : uhrText()}`)}</div></section>`;
  function zeigVorschau(i, z) {
    A.ort.querySelectorAll('.wirkt').forEach(e => { e.textContent = ''; }); if (i == null) return; const r = vorschau(i, z == null && !K.zielt(handk(i)) && baut(i) ? C.ZU_BAU + bauPlatz() : z); if (!r) return;
    for (const g in r.g) { const x = r.g[g], e = A.ort.querySelector(`[data-w="${g}"]`), t = []; if (x.l || x.r) t.push(`${z0('g_ab', { n: x.l })}${x.r ? ` (${W.d.g_rue} −${x.r})` : ''}${x.l >= S.g_leben[g] ? ' = ' + W.d.fertig : ''}`); if (x.bau) t.push(`${W.d.bau_l} ${Math.max(0, S.g_leben[g] - x.bau)}`); if (x.gm) t.push(`${W.d.g_gift} = ${x.gm}`); if (x.gift) t.push(`${W.d.g_gift} +${x.gift}`); if (e) e.textContent = '⇒ ' + t.join(', '); }
  }

  /* ---------------- Wege */
  const abSchritt = (m, nr) => m.map((_, j) => m[(nr + j) % m.length]);   /* wie im Kern: Der zweite in der Reihe beginnt mit seinem zweiten Schritt */
  /* Wo man gerade steht: unterwegs zählt der Ort, an dem etwas geschieht, erst danach die Kreuzung (w_da: Die nächste ist schon erreicht). Zu Hause 0. */
  const daheim = () => S.phase == C.P_BASIS || S.phase == C.P_BEHALTEN;
  const ortZahl = () => daheim() ? 0 : S.tiefe + (!S.heimweg && !S.w_da && (S.phase == C.P_KAMPF || S.phase == C.P_TAUSCH || S.phase == C.P_ENDE && !S.sieg || (S.phase == C.P_LOHN || S.phase == C.P_KARTE) && S.anlass != C.AN_START) ? 1 : 0);
  /* derselbe Ort in Worten: hinaus die Entfernung, zurück, wie viel noch kommt */
  const wo = (w = W) => daheim() ? w.d.ba_titel : S.rueck > 0 ? w.s('zurueck', { n: S.rueck }) : S.heimweg ? w.d.fast : w.s('tiefe', { n: ortZahl() });
  const nachAufbruch = st => Math.min(220, st + D.grund.SOCKEL_PLUS);
  /* was ein Gegenüber der Reihe nach tut, als ein Satz; Wertvolles zusammengefasst, sonst stünde fünfmal fast dasselbe da */
  const ablauf = (x, st, nr = 0) => { const w = (op, n) => starkBei(n, st), m = abSchritt(x.muster, nr), wert = m.filter(z => z[0][0] == 'WERT'); return wert.length > 1 ? W.s('s_WERTE', { k: wert.length, n: wert.reduce((a, z) => a + z[0][1], 0) }) + schritt(m[m.length - 1], w) : m.map(z => schritt(z, w)).join(' → '); };
  const steckbrief = (x, st, nr) => `${x.eigen.GUT ? '' : `, ${x.eigen.BAUT != null ? W.d.bau_l : W.d.g_leben} ${starkBei(x.leben, st)}: ${ablauf(x, st, nr)}`}${W.eigenarten(x, n => starkBei(n, st)).map(t => '; ' + t).join('')}`;
  function gegnerKurz(id, st) { return D.kaempfe[id].g.map((g, nr) => { const x = D.gegner[g]; return `<li><b>${TT.gegner[x.id]}</b>${steckbrief(x, st, nr)}</li>`; }).join(''); }
  const liegen = t => { const x = S.links[t - 1]; if (x === undefined) return ''; const k = D.kaempfe[x]; return x >= 100 ? W.d.w_lnenn : `${W.rang[k.rang]}: ${k.g.map(g => W.name(D.gegner[g].id)).join(' + ')}`; };
  const liegenListe = () => Array.from({ length: Math.min(S.tiefe, S.links.length) }, (_, i) => S.tiefe - i).map(t => `<li>${W.ort(t)}: ${liegen(t)}</li>`).join('');
  function weg() {
    const r = S.rueck > 0; let o = `<h2>${r ? `${z0('w_rueck', { a: S.rueck, b: S.rueck_n })}. ${z0('w_rueckh', { t: W.ort(S.r_tiefe) })}` : S.g_n ? W.d.w_dazu : W.d.w_titel}</h2><section class="wege" data-r="wege">`;
    for (let i = 0; i < S.w_n; ++i) {
      const a = S.w_art[i], st = S.stress + S.w_stress[i], geht = K.passt(i), voll = geht ? '' : `<span><b>${W.d.w_voll}</b></span>`, b = K.wegbeute(i); o += `<button class="weg${geht ? '' : ' aus'}" data-t="${i}" ${geht ? '' : 'aria-disabled="true"'}>`;
      if (a == C.W_KAMPF) o += `<span class="kk">${z0('w_kampf', { r: TT.rang[D.kaempfe[S.w_id[i]].rang] })}<kbd> [${i + 1}]</kbd></span><span class="schar">${D.kaempfe[S.w_id[i]].g.map(g => GLAS.gestalt(D.gegner[g].id)).join('')}</span>${voll}<span>${W.d.beute} +${b} · ${W.d.stress} +${S.w_stress[i]}</span>${b > S.w_beute[i] ? `<span>${W.s('w_mehr', { n: b - S.w_beute[i] })}</span>` : ''}<ul>${gegnerKurz(S.w_id[i], st)}</ul>`;
      else if (a == C.W_TAUSCH) o += `<span class="kk">${W.d.w_tausch}<kbd> [${i + 1}]</kbd></span><span>${W.d.stress} +${S.w_stress[i]}</span><ul>${D.tausch[S.w_id[i]].map(([a, n, b, m]) => `<li>${TT.gib[a](n)} → ${TT.bekomme[b](m)}</li>`).join('')}<li>${W.d.w_ab}</li></ul>`;
      o += '</button>';
    }
    const um = neben().map(x => `<button class="knopf" ${x.attr}>${x.text}</button>`).join(''), unt = `${S.g_n ? knopf(`${W.d.w_doch}<kbd> [0]</kbd>`, 'data-n') : um}${hoch && !r ? knopf(W.d.w_wissen, 'data-o="weg"') : ''}`;
    if (hoch) return o + '</section>' + (unt ? `<div class="unten">${unt}</div>` : '');
    return o + `</section><p>${unt}</p>` + wegHilfe();
  }
  const wegHilfe = () => { const da = liegenListe(); return S.rueck > 0 ? '' : `<p>${W.d.w_hilfe1}</p>${da ? `<h3>${W.d.w_bisher}</h3><ul>${da}</ul>` : ''}<p>${z0('w_hilfe2', { p: D.grund.RUECK })}</p><p>${z0('w_hilfe3', { w: D.grund.STRESS_WEH, h: D.grund.STRESS_HEIL })}</p>`; };
  /* ---------------- Angebote, Kartenwahl, Tausch */
  function lohn() {
    const neu = S.anlass != C.AN_START && letzteFacette(); let o = `${neu ? `<section class="neu"><canvas data-stein="neu"></canvas><p><b>Neue Facette.</b> ${h(erzaehler(0).absatz(neu[0], neu[1]))}</p></section>` : ''}<h2>${S.anlass == C.AN_START ? W.d.lohn0 : W.d.lohn}</h2><section class="hand angebot">`;
    for (let i = 0; i < S.b_n; ++i) o += S.b_art[i] == C.B_KARTE ? karte(S.b_k[i], S.b_s[i], { knopf: `data-t="${i}"`, taste: i + 1 }) : `<button class="karte" data-t="${i}"><span class="kk">${S.b_art[i] == C.B_UPGRADE ? W.d.besser : W.d.fort}</span><span>${S.b_art[i] == C.B_UPGRADE ? W.d.besserz : W.d.fortz}</span><span class="fuss"><kbd>[${i + 1}]</kbd></span></button>`;
    return o + `</section>${unten(knopf(`${W.d.nichts}<kbd> [0]</kbd>`, 'data-n'))}<h3>${z0('deckn', { n: S.deck_n })}</h3>${deckHtml()}`;
  }
  const letzteFacette = () => neueFacette();
  const unten = t => hoch ? `<div class="unten">${t}</div>` : t;
  const deckHtml = (f) => `<section class="hand klein" data-r="deck">${deckreihe().map(x => { const o = f ? f(x) : {}; return karte(x.k, x.st, Object.assign({ jetzt: x.i.length > 1 ? z0('malda', { n: x.i.length }) : '' }, o)); }).join('')}</section>`;
  function kartenwahl() {
    const z = S.zweck, t = z == C.Z_UPGRADE ? W.d.q_besser : z == C.Z_ENTSORGEN ? W.d.q_fort : W.d.q_doppelt;
    return `<h2>${t}${S.noch > 1 ? ` (noch ${S.noch})` : ''}</h2>${unten(knopf(S.zurueck_zu == C.P_LOHN ? 'zurück<kbd> [0]</kbd>' : W.d.verzicht + '<kbd> [0]</kbd>', 'data-n') + (A.ui.weg != null ? knopf(W.d.fortja, 'data-ja') : ''))}<section class="hand klein" data-r="deck">${auswahl().map(x => { const zu = z == C.Z_UPGRADE && x.st >= 2; return karte(x.k, z == C.Z_UPGRADE && !zu ? x.st + 1 : x.st, { alt: z == C.Z_UPGRADE && !zu ? x.st : null, knopf: `data-k="${x.i[0]}"`, gew: A.ui.weg === x.i[0], aus: zu, jetzt: zu ? W.d.hoechste : x.i.length > 1 ? z0('malda1', { n: x.i.length }) : '' }); }).join('')}</section>`;
  }
  function tausch() {
    return `<h2>${W.d.w_tausch}</h2><section class="wege">${D.tausch[S.t_id].map(([a, n, b, m], i) => { const geht = !!K.versuche(C.T_WAHL, i); return `<button class="weg${geht ? '' : ' aus'}" data-t="${i}" ${geht ? '' : 'aria-disabled="true"'}><span class="kk">${TT.gib[a](n)}<kbd> [${i + 1}]</kbd></span><span>→ ${TT.bekomme[b](m)}</span></button>`; }).join('')}</section>${unten(knopf(W.d.ablehnen + '<kbd> [0]</kbd>', 'data-n'))}`;
  }
  /* ---------------- Basis */
  function basis() {
    const E = erzaehler(0), r = E.kurz(A.buch, S.reise), g = D.grund, x = angebote(), feld = (t, q, k) => `<button class="weg${q.aus ? ' aus' : ''}" data-t="${q.i}" ${q.aus ? 'aria-disabled="true"' : ''}><span class="kk">${t}<kbd> [${k}]</kbd></span><span>${q.text}</span>${q.nach ? `<b>${q.nach}</b>` : ''}</button>`;
    let o = (r ? `<section class="heim"><canvas data-stein="heim"></canvas><div><b>${h(E.satz('h_titel', { n: S.reise }))}</b>${E.kurzListe(r).map(x => `<span>${h(x)}</span>`).join('')}</div></section>` : '') + `<h2>${W.d.ba_titel}: ${z0('ba_habe', { b: S.beute })}</h2><p>${z0('ba_text', { x: S.sockel, y: S.sockel + g.SOCKEL_PLUS })}</p>${vorhaben(S.vorhaben, S.beute)}<section class="wege zwei">${feld(W.d.heilen, x.heilen, 1)}${feld(W.d.abbau, x.ruhe, 2)}</section><section class="wege" data-r="regeln">`;
    for (const q of x.regeln) o += `<div class="paar"><button class="weg${q.aus ? ' aus' : ''}" data-t="${q.i}" ${q.aus ? 'aria-disabled="true"' : ''}><span class="kk">${q.text}<kbd> [${q.i + 1}]</kbd></span><span><b>${q.regel}</b></span>${q.nach ? `<span>${q.nach}</span>` : ''}</button>${knopf(q.fest ? W.d.fest1 : W.d.fest0, `data-f="${q.platz}"`, `aria-pressed="${q.fest}"`)}</div>`;
    const liegt = `<p>Zurückgelegtes liegt bei der nächsten Rückkehr noch da, alles andere wird ersetzt.</p>`, los = unten(knopf(`${x.weiter}<kbd> [0]</kbd>`, 'data-n'));
    if (hoch) return o + liegt + '</section>' + los; return o + `</section>${liegt}${los}<h3>${z0('deckn', { n: S.deck_n })}</h3>${deckHtml()}`;
  }
  /* ---------------- Das Vorhaben der Partie: klein, mittel oder groß */
  const zielwahl = () => `<h2>${W.d.ziel_titel}</h2><p>${W.d.ziel_text}</p><section class="wege">${D.grund.ZIELE.map((n, i) => `<button class="weg" data-t="${i}"><span class="kk">${W.d['ziel' + (i + 1)]}<kbd> [${i + 1}]</kbd></span><span><b>${z0('ziel_n', { n })}</b></span><span>${W.d[`ziel${i + 1}t`]}</span></button>`).join('')}</section>`;
  function behalten() {
    const n = K.plaetze();
    return `<h2>${z0('beh_titel', { n, a: S.beh_n })}</h2><p>${W.d.beh_text}</p>${A.ui.sicher ? `<p><b>${nachfrage()}.</b></p>` : ''}${unten(knopf((A.ui.sicher ? W.d['aufbruch!'] : W.d.aufbruch) + '<kbd> [E]</kbd>', 'data-e'))}<section class="hand klein" data-r="deck">${auswahl().flatMap(x => x.i.map(i => karte(x.k, x.st, { knopf: `data-k="${i}"`, gew: !!S.behalten[i], jetzt: S.behalten[i] ? W.d.beh_ja : W.d.beh_nein }))).join('')}</section>`;
  }
  /* ---------------- Dein Stein: drehen, Facette antippen. Ihre Geschichte erzählt sie mit den Worten der Welt, in der sie geschliffen wurde; die Einzelschritte bleiben neutral. */
  const welt = f => (SKINS.find(x => FARBNR[x.id] == f) || {}).name, ecke = f => `<i class="ecke" style="background:${f ? `rgb(${STEIN.FARBE[f].join()})` : 'linear-gradient(135deg,#fff,#cfd5d9)'}"></i>`;
  const zaehl = b => { const F = facetten(b), p = F.filter(x => x.t == 'k' && D.kaempfe[x.id].rang > 2 && x.z).length; return `${F.length} ${F.length == 1 ? 'Facette' : 'Facetten'}${p ? `, ${p} ${p == 1 ? 'Prüfung' : 'Prüfungen'}` : ''}`; };
  const farben = b => { const m = [0, 0, 0, 0, 0]; facetten(b).forEach(x => ++m[x.f || 0]); return m.map((n, f) => n ? `<span>${ecke(f)}${welt(f)} ${n}</span>` : '').join(''); };
  const steinbild = (b, art) => `<div class="steinfeld"><canvas data-stein="${art}"></canvas><div class="farben">${farben(b)}</div><div class="sk" data-sk aria-live="polite">${facetten(b).length ? 'Ziehen dreht den Stein. Eine Facette antippen zeigt, was dort war.' : 'Noch roh. Jede Begegnung schleift eine Facette hinein, in der Farbe der Welt, in der du sie spielst.'}</div></div>`;
  const facettentext = (b, k) => { if (k == null) return 'Hier ist der Stein noch roh.'; const x = b.k[k]; return `<div>${ecke(x.f)}<small>${welt(x.f || 0)}, ${z0('reise', { n: x.r })}</small></div><p>${h(erzaehler(x.f || 0).absatz(x, k, b))}</p>${x.s && x.s.length ? `<details class="schritte"><summary>jeder einzelne Schritt</summary>${chronikSchritte(0, x)}</details>` : ''}`; };
  const buchDa = () => A.ui.sn != null && steine()[A.ui.sn] || A.buch;
  const sammlung = () => { const l = steine(); return l.length ? `<h3>Deine Steine</h3><div class="sammlung">${l.map((x, i) => `<button data-sn="${i}"${A.ui.sn === i ? ' class="gew"' : ''}><canvas data-stein="alt" data-nr="${i}"></canvas><small>${zaehl(x)}${x.fertig ? '' : ', abgebrochen'}</small></button>`).reverse().join('')}</div>` : ''; };
  const steinSeite = (nr = 0) => { const b = buchDa(), alt = b != A.buch; return `<h2>${alt ? 'Ein Stein von früher' : 'Dein Stein'}: ${zaehl(b)}</h2>${steinbild(b, 'gross')}${alt ? knopf('zurück zum jetzigen Stein', 'data-sn="-1"') + `<h3>${h(erzaehler(nr).satz('g_titel'))}</h3>${chronik(nr, b)}` : ''}${sammlung()}`; };
  function belebe() {
    const letzt = letzteFacette();
    A.ort.querySelectorAll('canvas[data-stein]').forEach(c => { const a = c.dataset.stein, b = a == 'alt' ? steine()[c.dataset.nr] : a == 'gross' ? buchDa() : A.buch, sk = c.parentNode.querySelector('[data-sk]');
      STEIN.zeige(c, b, a == 'gross' || a == 'ende' ? { dreht: true, tipp: k => { sk.innerHTML = facettentext(b, k); } } : a == 'heim' ? { dreht: true, folge: b.k.map((x, i) => x.r == S.reise && facetten({ k: [x] }).length ? i : -1).filter(i => i >= 0) } : a == 'neu' && letzt ? { vorn: letzt[1], folge: geschliffen === letzt[0] ? [letzt[1]] : null, schliff: geschliffen === letzt[0] ? null : letzt[1] } : a == 'anfang' ? { dreht: true } : a == 'klein' && letzt ? { vorn: null } : {}); });
    A.ort.querySelectorAll(':is(.ueber,.tafel) .chronik').forEach(c => { if (A.ui.o == 'stein') c.buch = buchDa(); });
  }
  /* ---------------- Ende */
  function kurve(titel, feld, hoch, o = {}) {
    const V = A.verlauf, schmal = innerWidth < 560, W = schmal ? 340 : 640, H = 90, n = V.length, max = Math.max(1, hoch, ...V.map(x => x[feld])), x = i => 34 + (W - 44) * i / Math.max(1, n - 1), y = w => 8 + (H - 22) * (1 - w / max); let g = '', alt = 0;
    V.forEach((p, i) => { if (p.reise != alt) { alt = p.reise; g += `<line x1="${x(i)}" x2="${x(i)}" y1="4" y2="${H - 12}" stroke="#999" stroke-dasharray="2 3"/><text x="${x(i) > W - 40 ? W - 4 : x(i) + 2}" y="${H - 2}"${x(i) > W - 40 ? ' text-anchor="end"' : ''}>${z0('achse', { n: p.reise })}</text>`; } });
    const sp = V.reduce((b, p, i) => p[feld] > V[b][feld] ? i : b, 0), e = V[n - 1];
    return `<figure><figcaption>${titel}: höchstens ${V[sp][feld]}, zuletzt ${e[feld]}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel} über die Partie">${g}<line x1="34" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" stroke="#000"/><text x="2" y="${y(max) + 4}">${max}</text><text x="2" y="${y(0)}">0</text><polyline fill="none" stroke="#000" stroke-width="2" points="${V.map((p, i) => x(i) + ',' + y(p[feld])).join(' ')}"/>${V.map((p, i) => `<circle cx="${x(i)}" cy="${y(p[feld])}" r="6" fill="transparent"><title>${z0('begeg', { n: p.begeg })}, ${z0('reise', { n: p.reise })}: ${titel} ${p[feld]}</title></circle>`).join('')}</svg></figure>`;
  }
  function ende() {
    let b = 0; try { b = +localStorage.getItem('deckbau-neu-rekord') || 0; if (S.begeg > b) localStorage.setItem('deckbau-neu-rekord', S.begeg); } catch (e) { }
    const knoepfe = `<section class="ende unten">${knopf('neue Partie', 'data-neu="1"')}${knopf('gleiche Startzahl', 'data-neu="2"')}<span>Startzahl ${A.saat.join('-')}</span></section>`, E = erzaehler(0);
    return `<h2>${S.sieg ? W.d.en_sieg : W.d.en_titel} Dein Stein ist fertig: ${zaehl(A.buch)}.</h2>${hoch ? '<div class="rolle" data-r="ende">' : ''}${steinbild(A.buch, 'ende')}<section class="du fakten"><span>${z0('en_ziel', { z: gross(zielName()), v: S.vorhaben, n: zielSoll() })}</span><span>${W.d.en_begeg} <b>${S.begeg}</b>${S.begeg > b ? ' = neuer Höchstwert' : ` (Höchstwert ${b})`}</span><span>${W.d.en_reisen} <b>${S.reise}</b></span><span>${W.d.en_bosse} <b>${S.bosse}</b></span><span>${W.d.en_max} <b>${S.maxrunde}</b></span><span>${S.sieg ? '' : z0('en_zuletzt', { g: D.kaempfe[S.k_id].g.map(g => TT.gegner[D.gegner[g].id]).join(' + '), n: S.stress })}</span>${(x => x ? `<span>${h(x)}</span>` : '')(E.epilog(A.buch, true).replace(/\.$/, ''))}</section>` +
      `${hoch ? '' : knoepfe}<section class="buchseite"><h3>${h(E.satz('g_titel'))}</h3><p>${h(E.satz('g_tipp'))}</p>${chronik(0, A.buch, { schluss: 1 })}</section>` + kurve(W.d.leben, 'leben', S.lebenmax) + kurve(W.d.stress, 'stress', 1) + kurve(W.d.en_kurve, 'spitze', 1) + `${mitTafel()}<h3>${gross(W.d.en_deck)}</h3>${deckHtml()}${hoch ? '</div>' + knoepfe : ''}`;
  }
  /* ---------------- Mitspieler */
  const GRUPPEN = [['keine', []], ['einer, schwächer', ['ANFAENGER']], ['drei, gemischt', ['ANFAENGER', 'MITTEL', 'GUT']], ['fünf, alle stark', ['GUT', 'GIERIG', 'BAU_W', 'BAU_S', 'MEISTER']], ['sechs Eigenarten', ['ZUFALL', 'DRAUFGAENGER', 'AENGSTLICH', 'SAMMLER', 'BAU_G', 'MEISTER']]];
  const botNr = n => D.bots.findIndex(b => b.id == n);
  const mitTafel = () => !A.mitwahl.length ? '' : `<section class="mit"><table><caption>Mitspieler: gleiche Startzahl, eigene Partie, kein Einfluss auf deine</caption><tr><th>Wer</th><th>Stand</th><th>${hoch ? W.d.en_kurz : W.d.en_begeg}</th><th>${W.d.leben}</th><th>${W.d.stress}</th></tr>` +
    [{ ich: 1, begeg: S.begeg, reise: S.reise, leben: S.leben, lebenmax: S.lebenmax, stress: S.stress, tiefe: S.tiefe, rueck: S.rueck, phase: S.phase }, ...A.mitwahl.map((a, i) => A.mit[i] || { art: a, wartet: 1 })].sort((a, b) => (b.begeg || 0) - (a.begeg || 0) || (b.leben || 0) - (a.leben || 0)).map(m => `<tr${m.ich ? ' class="ich"' : ''}><td>${m.ich ? 'du' : `Können ${D.bots[m.art].koennen}/4, ${D.bots[m.art].stil}`}</td>` + (m.wartet ? '<td colspan="4">rechnet …</td>' : `<td>${m.phase == C.P_ENDE ? z0('en_mit', { n: m.reise }) : `${z0('reise', { n: m.reise })}, ${m.rueck > 0 ? W.d.rueckweg : z0('tiefe', { n: m.tiefe })}`}</td><td>${m.begeg}</td><td>${m.leben}/${m.lebenmax}</td><td>${m.stress}</td>`) + '</tr>').join('') + '</table></section>';
  const mitWahl = (l) => GRUPPEN.map(([n, g]) => `<label><input type="radio" name="mit" value="${g.map(botNr).join(',')}" ${g.map(botNr).join() == l.join() ? 'checked' : ''}> ${n}</label>`).join('');

  /* ---------------- Überlagerungen */
  function hilfe() {
    const g = D.grund, st = S.stress;
    const rang = D.rang_hin.map((r, i) => `<b>${i == D.rang_hin.length - 1 ? z0('h_tiefer', { n: i + 1 }) : i + 1}:</b> ${r.map((x, j) => x ? `${W.rang[j]} ${x} %` : '').filter(Boolean).join(', ')}`).join('; '), x = { ...g, TA: g.TIEF_AB + 2, RANG: rang };
    return `<h2>${W.d.h_regeln}</h2><ol>
${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<li>${z0('h' + i, x)}</li>`).join('\n')}</ol>
<h2>${W.d.h_karten}</h2><p>${W.d.h_stufe}</p>${[1, 2, 3, 4, 5, 6, 7, 0].map(a => `<h3>${W.bauart[a]}</h3><table class="liste"><tr>${W.st.map(q => `<th>${q}</th>`).join('')}<th></th></tr>${D.karten.map((c, k) => c.art != a ? '' : `<tr>${[0, 1, 2].map(s => `<td><i>${kosten(k, s)}</i><br>${zeilen(k, s).map(h).join('<br>')}</td>`).join('')}<td>${c.h ? ['', 'selten', 'mittel', 'häufig'][c.h] : ''}</td></tr>`).join('')}</table>`).join('')}
<h2>${W.d.h_dauer}</h2><table class="liste">${D.regeln.map((r, i) => `<tr><td>${S.regel[i] ? '<b>hast du</b>' : r.preis}</td><td>${regelText(i)}</td></tr>`).join('')}</table>
<h2>${z0('h_gegner', { n: st })}</h2><table class="liste">${D.gegner.map(x => `<tr><td>${W.name(x.id)}</td><td>${x.eigen.GUT ? '' : `${W.d.g_leben} ${starkBei(x.leben, st)}`}</td><td>${x.eigen.GUT ? '' : ablauf(x, st)}${W.eigenarten(x, n => starkBei(n, st)).map((t, i) => (i || !x.eigen.GUT ? '; ' : '') + t).join('')}</td></tr>`).join('')}</table>`;
  }
  function start() {
    return `<section class="start"><h1>Blickwinkel</h1><canvas data-stein="anfang"></canvas><p>${W.d.anfang}</p><p class="los">${knopf(W.d.beginne, 'data-neu="1"')} <label>oder mit Startzahl <input id="saat" size="9" placeholder="123-456" inputmode="numeric"></label></p><ol><li>Du machst Züge. Dein Gegenüber zeigt vorher, was es tut.</li><li>Nach jeder gelösten Begegnung wählst du eins aus drei. Manche Züge und Dauerregeln verstärken einander stark.</li><li>Je weiter du gehst, desto mehr Gewinn, desto zäher das Gegenüber und desto länger der Rückweg.</li><li>Du kannst mehrere Begegnungen zugleich offen haben und jederzeit umkehren.</li><li>Am Ausgangspunkt kaufst du mit dem Gewinn Substanz, Leichtigkeit und Dauerregeln. Der Rest fließt in dein Vorhaben. Ist es vollendet, hast du gewonnen. Ist deine Substanz vorher aufgebraucht, ist die Partie vorbei.</li><li>Jede Begegnung schleift eine Facette in deinen Stein, in der Farbe der Welt, in der du sie spielst.</li></ol><fieldset><legend>Mitspieler (Computer, ohne Einfluss)</legend>${mitWahl(A.mitwahl)}</fieldset>${sammlung()}</section>`;
  }
  const letzte = () => { const t = zuletztSaetze(0).map(h).join(' '); return t == 'Runde 1' ? 'Das Gegenüber zeigt, was es gleich tut. Du bist dran.' : t; };
  /* Drei Begriffe erklären sich einmal je Gerät mit einem Satz, sobald sie zum ersten Mal zählen; er steht dort, wo sonst die Hinweise stehen, bis zum nächsten Zug */
  function erklaere(e) {
    if (S.phase != C.P_KAMPF) return ''; const da = { x_schwund: S.gift > 0 && { n: S.gift }, x_nachwirkung: e.some(x => x.t == C.E_GEGNER_GIFT) && {}, x_schwere: S.stress > 0 && { n: D.grund.STRESS_PRO } };
    for (const k in da) if (da[k] && !wissen['transparent' + k]) { kennt('transparent' + k); return TT.s(k, da[k]); } return '';
  }
  function zeige(api, e) {
    const vorher = e && e.length ? merkeKoerper() : []; W = TT; licht(true);
    A = api; K = api.K; S = api.s; C = api.C; D = api.D; const u = A.ui; uhrAus(); hoch = HOCH.matches; quer = QUER.matches; A.ort.classList.toggle('hoch', hoch); A.ort.classList.toggle('quer', quer); document.body.classList.toggle('fest', hoch); document.body.classList.toggle('ohnerahmen', hoch && !A.erster && u.o != 'menue'); if (e && e.length) { u.h = null; halt = false; u.neu = erklaere(e); }
    const st = GLAS.stufe(A.erster ? 0 : S.stress); A.ort.style.setProperty('--karo', GLAS.karo(st)); A.ort.style.setProperty('--dick', (1 + st * .45).toFixed(1) + 'px');
    if (A.erster) { A.ort.innerHTML = start() + (u.o == 'stein' ? `<div class="ueber" role="dialog" aria-modal="true"><div>${steinSeite()}</div>${knopf('schließen', 'data-zu')}</div>` : ''); belebe(); return binde(); }
    const f = { [C.P_ZIEL]: zielwahl, [C.P_KAMPF]: kampf, [C.P_WEG]: weg, [C.P_LOHN]: lohn, [C.P_KARTE]: kartenwahl, [C.P_TAUSCH]: tausch, [C.P_BASIS]: basis, [C.P_BEHALTEN]: behalten, [C.P_ENDE]: ende }[S.phase], neuePhase = u.phase != S.phase; u.phase = S.phase;
    const merk = document.activeElement && document.activeElement.dataset ? ['h', 't', 'k', 'g'].map(x => document.activeElement.dataset[x] != null ? `[data-${x}="${document.activeElement.dataset[x]}"]` : '').join('') : '';
    const z = hoch ? '' : letzte(), rollt = {}, auf = klappen(`transparent ${S.phase} ${u.o}`); if (!neuePhase) A.ort.querySelectorAll('[data-r]').forEach(x => { rollt[x.dataset.r] = x.scrollTop; });
    if (hoch) A.ort.innerHTML = kopf() + `<div class="feld p${S.phase}">${f()}</div>` + (u.o ? `<div class="ueber" role="dialog" aria-modal="true"><div>${ueberHoch(u.o)}</div>${knopf(u.o == 'um' ? W.d.um_nein : 'schließen', 'data-zu')}</div>` : '');
    else A.ort.innerHTML = kopf() + (S.phase == C.P_KAMPF || S.phase == C.P_LOHN || S.phase == C.P_ENDE ? '' : '') + `<div class="feld">${f()}</div>` + (z ? `<section class="zuletzt" aria-live="polite">${z}</section>` : '') + (S.phase == C.P_ENDE ? '' : mitTafel()) + (u.o ? `<div class="ueber" role="dialog" aria-modal="true"><div>${knopf('schließen<kbd> [Esc]</kbd>', 'data-zu')}${ueberHoch(u.o)}</div></div>` : ''); auf();
    belebe();
    A.ort.querySelectorAll('[data-r]').forEach(x => { x.scrollTop = rollt[x.dataset.r] || 0; mehr(x); x.onscroll = () => mehr(x); });
    if (neuePhase) window.scrollTo(0, 0); if (merk) { const x = A.ort.querySelector(merk); if (x) x.focus({ preventScroll: true }); } if (u.o) A.ort.querySelector('[data-zu]').focus({ preventScroll: true }); binde();
    if (S.phase == C.P_KAMPF && u.h != null) zeigVorschau(u.h); stelleUhr(); schwinge(e, vorher); if (A.ort.querySelector('[data-stein=neu]')) geschliffen = letzteFacette()[0];
  }
  /* zeigt an, dass ein Bereich unten weitergeht */
  const mehr = x => x.classList.toggle('mehr', x.scrollHeight - x.clientHeight - x.scrollTop > 6);
  const ueberHoch = o => o == 'hilfe' ? hilfe() : o == 'stein' ? steinSeite() : o == 'deck' ? `<h2>${z0('deckn', { n: S.deck_n })}</h2>${deckHtml()}` : o == 'regeln' ? `<h2>${W.d.regeln}</h2><ul>${eigene().map(r => `<li>${regelText(r)}</li>`).join('')}</ul>` : o == 'zuletzt' ? chronikSeite(0) : o == 'um' ? umSeite() : o == 'weg' ? `<h2>${W.d.w_hilfet}</h2>${wegHilfe()}`
    : o == 'mit' ? mitSeite() : `<h2>Menü</h2>${S.phase == C.P_ZIEL ? '' : vorhaben()}<div class="menueliste">${knopf('Regeln und Listen', 'data-o="hilfe"')}${knopf('Mitspieler, neue Partie', 'data-o="mit"')}${knopf(`${W.d.deck} (${S.deck_n})`, 'data-o="deck"')}${knopf(h(erzaehler(0).satz('g_titel')), 'data-o="zuletzt"')}${knopf('Dein Stein und deine Sammlung', 'data-o="stein"')}${KLANG.knopf()}${lageKnopf()}</div><p>Oben wechselst du jederzeit die Welt. Die Partie läuft dabei weiter.</p>`;
  const mitSeite = () => `<h2>Mitspieler</h2><p>Computerspieler mit derselben Startzahl. Sie spielen je eine eigene Partie und halten mit deiner Zahl an Begegnungen Schritt. Einfluss haben sie keinen. Eine Änderung gilt sofort.</p><fieldset>${mitWahl(A.mitwahl)}</fieldset>${mitTafel()}<p>${knopf('Partie aufgeben und neu beginnen', 'data-neu="1"')} Startzahl ${A.saat.join('-')}</p>`;
  for (const m of [HOCH, QUER]) m.addEventListener('change', () => { if (A && A.ort.classList.contains('skin-transparent')) neuzeichnen(); });
  const neuzeichnen = () => zeige(A, []);
  let gespielt = 0; function spiele(i, z) { A.ui.h = A.ui.tz = null; gespielt = Date.now(); A.zug(C.T_SPIEL, i, z); }
  const aufZiel = (i, z) => { if (A.ui.tz === z || !toedlich(i, z)) return spiele(i, z); A.ui.tz = z; neuzeichnen(); };   /* dieses Ziel wäre dein Ende: erst beim zweiten Tipp */
  function waehle(i) {                                      /* Handkarte: ohne Zielwahl gleich spielen, nachgefragt wird nur vor dem eigenen Ende */
    if (!K.darf(i)) return; A.ui.tz = null; const zi = waehlt(i);
    if (!zi && (A.ui.h === i || !toedlich(i))) return spiele(i, ziel1(i)); if (zi && A.ui.h === i) { if (baut(i)) return aufZiel(i, 0); A.ui.h = null; } else A.ui.h = i; neuzeichnen();
  }
  /* Bewegung, sparsam (PK, 27.12.2026: dezent): Beim Neigen verschiebt sich das Karo hinter dem Glas um wenige Punkte, und ein weicher Schimmer hellt Glas und Karo auf, nie die Schrift. Ohne Neigung steht alles still.
     Gemessen wird die Schwerkraft quer zum Gerät, nicht der Winkel gamma: Der springt, sobald man das Handy fast aufrecht hält. Getroffene Körper klingen kurz nach, gelöste zerspringen. */
  let geschliffen = null, streif = null, karoteppich = null; const RUHIG = matchMedia('(prefers-reduced-motion:reduce)');
  const licht = an => { if (!an || RUHIG.matches) { if (streif) { streif.remove(); karoteppich.remove(); } return; } if (!streif) { streif = document.createElement('div'); streif.className = 'glaslicht'; streif.setAttribute('aria-hidden', 'true'); streif.innerHTML = '<i></i>'; karoteppich = document.createElement('div'); karoteppich.className = 'glaskaro'; karoteppich.setAttribute('aria-hidden', 'true'); const schimmer = streif.firstChild.style, teppich = karoteppich.style, soll = [0, 0], ist = [0, 0]; let ruhe = null, wach = 0;
    const geh = zeit => { const dt = Math.min(.05, (zeit - wach) / 1000 || .016), k = 1 - Math.exp(-dt * 5); wach = zeit; let rest = 0; for (const i of [0, 1]) { ist[i] += (soll[i] - ist[i]) * k; rest = Math.max(rest, Math.abs(soll[i] - ist[i])); } schimmer.transform = `translate(${(ist[0] * 26).toFixed(2)}vw,${(-ist[1] * 6).toFixed(2)}vh)`; teppich.transform = `translate(${(-ist[0] * 7).toFixed(2)}px,${(ist[1] * 7).toFixed(2)}px)`; if (rest > .004 && streif.isConnected) requestAnimationFrame(geh); else wach = 0; };
    addEventListener('deviceorientation', e => { if (e.gamma == null || e.beta == null || !streif.isConnected) return; const g = Math.PI / 180, l = [Math.cos(e.beta * g) * Math.sin(e.gamma * g), Math.sin(e.beta * g)]; if (!ruhe) ruhe = l.slice(); l.forEach((x, i) => { ruhe[i] += (x - ruhe[i]) * .004; const d = (x - ruhe[i]) / .42, still = .05; soll[i] = Math.max(-1, Math.min(1, Math.sign(d) * Math.max(0, Math.abs(d) - still))); }); if (!wach && Math.max(Math.abs(soll[0] - ist[0]), Math.abs(soll[1] - ist[1])) > .02) { wach = performance.now(); requestAnimationFrame(geh); } }); }
    if (!streif.isConnected) document.body.append(karoteppich, streif); };
  const schwinge = (e, alt) => { if (RUHIG.matches || !e || !e.length || !alt.length) return; const l = alt.slice(), neu = [...A.ort.querySelectorAll('.gegner')]; for (const x of e) { const q = l[x.a]; if (x.t == C.E_TREFFER && q) q.n = (q.n || 0) + x.b; else if ((x.t == C.E_TOT || x.t == C.E_FLUCHT || x.t == C.E_HELFER) && q) { l.splice(x.a, 1); if (x.t != C.E_HELFER) splitter(q, x.t == C.E_TOT); } else if (x.t == C.E_TEILT || x.t == C.E_RUF) l.push({}); else if (x.t == C.E_ANGRIFF && x.a > x.b) l.weh = 1; }
    l.forEach((q, i) => { const b = neu[i] && neu[i].querySelector('svg'); if (b && q.n > 0) b.animate([{ transform: 'none', filter: 'brightness(1.5)' }, ...[5, -4, 2.5, -1].map(r => ({ transform: `rotate(${r}deg)` })), { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' }); }); if (l.weh) { const d = A.ort.querySelector('.du'); if (d) d.animate([0, -3, 3, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), 260); } };
  const splitter = (q, ganz) => { if (!q.r || !q.r.width) return; const d = document.createElement('div'); d.className = 'splitter'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = `left:${q.r.x}px;top:${q.r.y}px;width:${q.r.width}px;height:${q.r.height}px`; document.body.append(d); for (let i = 0; i < (ganz ? 11 : 4); ++i) { const s = document.createElement('i'), w = i / 11 * 6.3 + Math.random() * .4, v = 22 + Math.random() * 34; s.style.clipPath = `polygon(${Math.random() * 40}% 0,100% ${20 + Math.random() * 60}%,${Math.random() * 60}% 100%)`; d.append(s); s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(w) * v - 7}px,${Math.sin(w) * v + 14}px) rotate(${Math.random() * 320 - 160}deg)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.1,.6,.5,1)', fill: 'forwards' }); } setTimeout(() => d.remove(), 820); };
  const merkeKoerper = () => A && A.ort.querySelector('.gegner') ? [...A.ort.querySelectorAll('.gegner')].map(x => { const b = x.querySelector('svg'); return { r: b && b.getBoundingClientRect() }; }) : [];
  function binde() {
    A.ort.onclick = e => {
      const u = A.ui, b = e.target.closest('button,[data-g],[data-ich]'); if (e.isTrusted && b && b.dataset.h != null && Date.now() - gespielt < 300) return;   /* Doppeltipp spielt nicht die nachgerückte Karte */
      if (!b && e.target.closest('details,label,input,.ueber')) return;                /* Lesen und Aufklappen zeichnet nichts neu */
      if (!b || b.dataset.e == null) { if (u.sicher) { u.sicher = 0; if (!b) return neuzeichnen(); } } if (uhr && Date.now() - seit > 300 && !(b && b.dataset.e != null)) { halt = true; neuzeichnen(); } if (!b || b.getAttribute('aria-disabled') == 'true' || b.dataset.g != null && !b.classList.contains('ziel') || b.dataset.ich != null && !b.classList.contains('ziel')) { if (u.h != null) { u.h = null; neuzeichnen(); } return; } const d = b.dataset;
      if (d.dazu != null) A.zug(C.T_DAZU); else if (d.umja != null) { u.o = null; A.zug(C.T_UMKEHR); } else if (d.ich != null) aufZiel(u.h, 0); else if (d.zu != null) { u.o = null; u.sn = null; neuzeichnen(); } else if (d.sn != null) { u.o = 'stein'; u.sn = +d.sn < 0 ? null : +d.sn; neuzeichnen(); const x = A.ort.querySelector('.ueber>div'); if (x) x.scrollTop = 0; } else if (d.o) { u.o = d.o; neuzeichnen(); } else if (d.neu) { const x = A.ort.querySelector('#saat'), m = x && x.value.match(/^(\d+)-(\d+)$/); A.erster = false; u.o = null; A.neu(d.neu == 2 ? A.saat : m ? [m[1] & 65535, m[2] & 65535] : null, A.mitwahl); }
      else if (d.h != null) waehle(+d.h); else if (d.g != null) { const z = u.h != null ? trifft(u.h, +d.g) : null; if (z != null) aufZiel(u.h, z); } else if (d.t != null) A.zug(C.T_WAHL, +d.t); else if (d.ja != null) { const k = u.weg; u.weg = null; A.zug(C.T_KARTE, k); } else if (d.k != null) { if (S.phase == C.P_KARTE && S.zweck == C.Z_ENTSORGEN) { u.weg = u.weg === +d.k ? null : +d.k; neuzeichnen(); } else A.zug(C.T_KARTE, +d.k); } else if (d.n != null) A.zug(C.T_NICHTS); else if (d.f != null) A.zug(C.T_FEST, +d.f); else if (d.e != null) beende();
    };
    A.ort.onchange = e => { if (e.target.name == 'mit') { const l = e.target.value ? e.target.value.split(',').map(Number) : []; A.mitwahl = l; if (!A.erster) { mitStart(); neuzeichnen(); } } };
    A.ort.onmouseover = e => { if (S.phase != C.P_KAMPF || A.ui.o) return; const k = e.target.closest('[data-h]'), g = e.target.closest('[data-g]'), u = A.ui; if (k && u.h == null) zeigVorschau(+k.dataset.h); else if (g && u.h != null) { const z = trifft(u.h, +g.dataset.g); if (z != null) zeigVorschau(u.h, z); } else if (!k && u.h == null) zeigVorschau(null); };
    A.ort.onfocusin = A.ort.onmouseover;
  }
  function taste(api, e) {
    const u = A.ui, t = e.key; if (A.erster) return; if (t == 'Escape') { if (u.o) u.o = null; else if (uhr) halt = true; else u.h = null; return neuzeichnen(); } if (u.o) return;
    if (t == 'e' || t == 'E') { if ([C.P_KAMPF, C.P_BEHALTEN].includes(S.phase)) beende(); return; } if ((t == 'd' || t == 'D') && K.dazu()) return A.zug(C.T_DAZU); if ((t == 'u' || t == 'U') && K.um()) { u.o = 'um'; return neuzeichnen(); } if (!/^\d$/.test(t)) return; const n = +t;
    if (S.phase == C.P_KAMPF) { if (u.h != null && waehlt(u.h) && n >= 1 && n <= S.g_n) { const z = trifft(u.h, n - 1); if (z != null) aufZiel(u.h, z); return; } const x = A.ort.querySelectorAll('[data-h]')[(n + 9) % 10]; if (x) waehle(+x.dataset.h); }
    else if (n == 0) A.zug(C.T_NICHTS); else if ([C.P_ZIEL, C.P_WEG, C.P_LOHN, C.P_TAUSCH, C.P_BASIS].includes(S.phase)) A.zug(C.T_WAHL, n - 1);
  }
  /* Dieselben Fakten für die farbigen Welten: jede reicht ihre Sprache mit (worte.js) */
  window.FAKT = { umFrage, abSchritt, ortZahl: () => ortZahl(), wo: w => wo(w), nachAufbruch, setze(api, worte) { W = worte; A = api; K = api.K; S = api.s; C = api.C; D = api.D; hoch = true; }, h, v, fak, starkBei, kosten, zeilen, stufenzeilen, jetztZeilen, schritt, deckreihe, regelText, eigene, summe, vorschau, endeText, auswahl, nachfrage, toedlich, dich, stressDanach, gegnerKurz, steckbrief, liegen, liegenListe, greifbare, baut, bauPlatz, ziele, zielwort, ziel1, waehlt, trifft, kipptIn, hilfen, uhrText, uhrGleich, neben, umSeite, zielName, zielSoll, vorhaben, angebote, ordne, wegHilfe, kurve, hilfe, mitSeite, mitTafel, mitWahl, steinSeite, belebe };
  skin({ id: 'transparent', farbe: 'transparent', name: 'Transparent', gross: 'tafel', zeige, taste, weg: () => { licht(false); uhrAus(); document.body.classList.remove('fest', 'ohnerahmen'); }, mitspieler: () => { W = TT; const a = A.ort.querySelectorAll('.mit'); a.forEach(x => { x.outerHTML = mitTafel(); }); }, texte: TT });
})();
