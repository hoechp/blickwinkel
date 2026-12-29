
/* Welten: gemeinsames Gerüst der farbigen Skins. Es rechnet aus dem Zustand ein Bild aus reinen Angaben, in den Wörtern der Welt (worte.txt, Spalte nr),
   übernimmt Tippen und Ziehen, Menü und Rundenende. Wie etwas aussieht, wo es liegt und was es an Beiwerk gibt, bestimmt jede Welt selbst:
   WELT({ id, nr, farbe, name, leer(), kampf(w, f), wahl(w, f, m), ende(w, f, m), nachher?(w, f, e, alt), ausklang?(w, f, e, weiter), zug?(f, b, api, vor), anfang?(f, api), tipp?(w, f, was, wert, el), zieh?(w, f, was, el), menue?(w, f), tafel?: { name: (w, f) => html } })
   Entscheidungen im Beiwerk (Grundsatz PK, 27.12.2026: handgemachtes Standardverhalten statt Zufall): Was der Spieler entschieden hat, bleibt immer. Alles Offene entscheidet die Welt selbst:
     zug mit b.da == false   die Welt ist gerade nicht zu sehen: gleich passend entscheiden, nichts fragen
     verlassen?(f, api)      der Spieler wechselt weg und ließ etwas offen
     nachholen?(f, api, n)   n Begegnungen dieser Partie hat die Welt nie miterlebt: aus Zustand und Verlauf stimmig ergänzen
   w.quer = Das Fenster ist breiter als hoch. Jede Welt hat beide Aufteilungen: Klasse w-hoch oder w-quer, beim Drehen wird neu gezeichnet.
   f = Beiwerk der Welt (Flavor), liegt außerhalb des Kerns. Für Bedienelemente: data-h Handkarte, data-g Gegner, data-t/k/n/f Wahl, data-e Rundenende, data-o Tafel, data-fl="was:wert" Beiwerk antippen, data-zieh="was" Beiwerk ziehen, data-r rollender Bereich, data-hand Bereich der Handkarten, data-ich du. */
/* Was schon einmal erklärt wurde, für alle Welten gemeinsam */
let wissen = {}; try { wissen = JSON.parse(localStorage.getItem('blickwinkel-erklaert')) || {}; } catch (e) { }
const kennt = k => { wissen[k] = 1; try { localStorage.setItem('blickwinkel-erklaert', JSON.stringify(wissen)); } catch (e) { } };
const WELT = def => {
  const T = erzaehler(def.nr).T, d = T.d, s = T.s;             /* Wörter dieser Welt */
  let A, K, S, C, D, F, gesagt = null, uhr = null, halt = false, seit = 0, eben = 0, gezogen = 0, tippOrt = null;
  const setze = api => { A = api; K = api.K; S = api.s; C = api.C; D = api.D; F = window.FAKT; F.setze(api, T); };
  const flavor = api => { const f = api.flavor(def.id), l = def.leer(); for (const k in l) if (f[k] === undefined || l[k] !== null && (typeof f[k] != typeof l[k] || f[k] === null || Array.isArray(f[k]) != Array.isArray(l[k]))) f[k] = l[k]; return f; };
  const partie = s => s.saat[0] + '-' + s.saat[1], gleich = (api, f, begeg) => { const p = partie(api.s); if (f.partie != p || f.stand > begeg) { if (def.anfang) def.anfang(f, api); f.partie = p; f.stand = 0; } if (f.stand < begeg && def.nachholen) def.nachholen(f, api, begeg - f.stand); f.stand = begeg; };
  const STEIN = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 34 9 28 16H12L6 9z" fill="#e0a92b"/><path d="M34 9 38 22 28 26V16z" fill="#b3262e"/><path d="M38 22 20 38 2 22 12 26H28z" fill="#2b5fb8"/><path d="M6 9 2 22 12 26V16z" fill="#3f8f4a"/><path d="M12 16H28V26H12z" fill="#fff" opacity=".75"/></svg>';
  /* ---------------- Angaben */
  const preis = (k, st) => { const c = D.karten[k]; return { e: c.e[st] < 0 ? d.alle : c.e[st], p: [c.leben[st] && `${d.leben} −${c.leben[st]}`, c.stress && `${d.stress} +${c.stress}`].filter(Boolean) }; };
  const hand = () => Array.from({ length: S.hand_n }, (_, i) => { const x = S.hand[i], k = S.deck_k[x], st = S.deck_s[x], darf = K.darf(i), zeilen = F.jetztZeilen(i, k, st); return { i, k, st, kid: D.karten[k].id, name: T.karte(D.karten[k].id, st), eng: Math.max(...T.karte(D.karten[k].id, st).split(/[\u00ad -]/).map(x => x.length), 1), art: D.karten[k].art, tat: D.karten[k].w[0][0].startsWith('SCH'), ...preis(k, st), zeilen, darf, zielt: K.zielt(k), gew: A.ui.h === i, lang: zeilen.join(' ').replace(/<[^>]*>/g, '').length, attr: `data-h="${i}" ${darf ? '' : 'aria-disabled="true"'}` }; });
  /* Gleiches zusammengefasst: ein Eintrag je Art und Stufe, mal = wie oft es noch da ist. Karten im Sinne von Einzelstücken gibt es nur in Rot (PK, 27.12.2026). */
  const gruppen = () => F.ordne(hand().reduce((l, k) => { const g = l.find(x => x.k == k.k && x.st == k.st && x.darf == k.darf); if (g) { ++g.mal; if (k.gew) g.gew = true; } else l.push({ ...k, mal: 1 }); return l; }, []));
  const boss = a => D.gegner[a].id.startsWith('B_');
  const gegner = () => Array.from({ length: S.g_n }, (_, i) => {
    const g = D.gegner[S.g_art[i]], n = g.muster.length, wert = (op, x) => op == 'ANG' ? K.angriff(i, x) : F.starkBei(x, S.stress), weg = g.muster.map((_, j) => g.muster[(S.g_schritt[i] + j) % n]), stop = weg.findIndex(z => z.some(x => x[0] == 'FLUCHT')), folge = (stop < 0 ? weg : weg.slice(0, stop + 1)).map(z => F.schritt(z, wert)), h = A.ui.h, ziel = h != null && F.trifft(h, i) != null, gut = !!g.eigen.GUT, bau = g.eigen.BAUT != null, kippt = F.kipptIn(i), kampf = D.kaempfe[S.o_id[S.g_slot[i]] - 1];
    return { i, art: S.g_art[i], id: g.id, boss: boss(S.g_art[i]), slot: S.g_slot[i], gut, bau, kippt, lang: g.id == 'WAECHTER', stand: gut ? d.gut_l : bau ? `${d.bau_l} ${S.g_leben[i]}` : `${d.g_leben} ${S.g_leben[i]}/${S.g_max[i]}`, name: gross(T.name(g.id, kampf && kampf.g)), leben: S.g_leben[i], max: S.g_max[i], teil: Math.max(0, bau ? 1 - S.g_leben[i] / S.g_max[i] : S.g_leben[i] / S.g_max[i]), rue: S.g_rue[i], gift: S.g_gift[i], jetzt: folge[0], danach: folge.slice(1), ziel,
      werte: [kippt && `<b>${kippt}</b>`, S.g_rue[i] && `${d.g_rue} ${S.g_rue[i]}`, S.g_gift[i] && `${d.g_gift} ${S.g_gift[i]}`, S.g_wut[i] && s('g_wut', { n: F.starkBei(S.g_wut[i], S.stress) }), S.g_x[i] && s('g_haelt', { n: S.g_x[i] })].filter(Boolean), eig: T.eigenarten(g, x => F.starkBei(x, S.stress)), attr: `data-g="${i}"`, klasse: `gegner${boss(S.g_art[i]) ? ' boss' : ''}${gut ? ' gut' : ''}${bau ? ' bau' : ''}${ziel ? ' ziel' : ''}` };
  });
  const gross = x => x[0].toUpperCase() + x.slice(1);
  const boni = () => [['b_STAERKE', S.staerke], ['b_DOPP', S.dopp > 1 && S.dopp], ['b_FESTER', S.fester], ['b_JEDE', S.jede], ['b_ENE_N', S.ene_n]].filter(x => x[1]).map(([k, n]) => s(k, { n }));
  const gegnerListe = (id, st) => D.kaempfe[id].g.map((a, nr) => { const x = D.gegner[a]; return { boss: boss(a), id: x.id, text: `<b>${gross(d[x.id])}</b>${F.steckbrief(x, st, nr)}` }; });
  const kartenzeilen = (k, st, alt) => alt == null ? F.zeilen(k, st).map(F.h) : F.stufenzeilen(k, st, alt);
  const kartenwahl = (k, st, o) => ({ art: 'karte', k, kid: D.karten[k].id, name: T.karte(D.karten[k].id, st), bau: D.karten[k].art, st, ...preis(k, st), alte: o.alt == null || preis(k, o.alt).e == preis(k, st).e ? null : preis(k, o.alt).e, zeilen: kartenzeilen(k, st, o.alt), fuss: `${T.st[st]} · ${T.bauart[D.karten[k].art]}`, ...o });
  /* alles, was außerhalb des Kampfs zu wählen ist: { art, titel, hinweis, opt: [...], fuss: [{ attr, text }] } */
  function modell() {
    const g = D.grund, m = { titel: '', hinweis: '', opt: [], fuss: [] }, p = S.phase;
    if (p == C.P_WEG) {
      const r = S.rueck > 0; m.art = 'weg'; m.dazu = S.g_n > 0; m.titel = r ? s('w_rueck', { a: S.rueck, b: S.rueck_n }) : m.dazu ? d.w_dazu : d.w_titel; m.hinweis = r ? s('w_rueckh', { t: T.ort(S.r_tiefe) }) : '';
      for (let i = 0; i < S.w_n; ++i) {
        const a = S.w_art[i], x = { attr: `data-t="${i}"`, zeilen: [], gegner: [], aus: !K.passt(i) }, b = K.wegbeute(i);
        if (a == C.W_KAMPF) Object.assign(x, { art: 'kampf', rang: D.kaempfe[S.w_id[i]].rang, bes: D.kaempfe[S.w_id[i]].bes, titel: gross(d['w_' + D.gegner[D.kaempfe[S.w_id[i]].g[0]].id] || s('w_kampf', { r: T.rang[D.kaempfe[S.w_id[i]].rang] })), zeilen: [x.aus && `<b>${d.w_voll}</b>`, `${d.beute} +${b} · ${d.stress} +${S.w_stress[i]}`, !x.aus && b > S.w_beute[i] && s('w_mehr', { n: b - S.w_beute[i] })].filter(Boolean), gegner: gegnerListe(S.w_id[i], S.stress + S.w_stress[i]) });
        else Object.assign(x, { art: 'tausch', titel: d.w_tausch, zeilen: [`${d.stress} +${S.w_stress[i]}`, ...D.tausch[S.w_id[i]].map(([a, n, b, q]) => `${T.gib[a](n)} → ${T.bekomme[b](q)}`), d.w_ab] });
        m.opt.push(x);
      }
      if (m.dazu) m.fuss.push({ attr: 'data-n', text: d.w_doch }); else F.neben().forEach(x => m.fuss.push(x)); if (!r) m.fuss.push({ attr: 'data-o="weg"', text: d.w_wissen });
    } else if (p == C.P_ZIEL) {
      m.art = 'ziel'; m.titel = d.ziel_titel; m.hinweis = d.ziel_text; const gr = d.zielgroessen.split(',');
      g.ZIELE.forEach((n, i) => m.opt.push({ art: 'ziel', nr: i + 1, attr: `data-t="${i}"`, titel: d['ziel' + (i + 1)], zeilen: [`<b>${gross(gr[i])}: ${s('ziel_n', { n })}</b>`, d[`ziel${i + 1}t`]] }));
    } else if (p == C.P_LOHN) {
      m.art = 'lohn'; m.start = S.anlass == C.AN_START; m.titel = m.start ? d.lohn0 : d.lohn;
      for (let i = 0; i < S.b_n; ++i) m.opt.push(S.b_art[i] == C.B_KARTE ? kartenwahl(S.b_k[i], S.b_s[i], { attr: `data-t="${i}"` }) : { art: S.b_art[i] == C.B_UPGRADE ? 'besser' : 'fort', attr: `data-t="${i}"`, titel: S.b_art[i] == C.B_UPGRADE ? d.besser : d.fort, zeilen: [S.b_art[i] == C.B_UPGRADE ? d.besserz : d.fortz] });
      m.fuss.push({ attr: 'data-n', text: d.nichts }, { attr: 'data-o="deck"', text: `${d.deck} (${S.deck_n})` });
    } else if (p == C.P_KARTE) {
      const z = S.zweck; m.art = 'deck'; m.titel = (z == C.Z_UPGRADE ? d.q_besser : z == C.Z_ENTSORGEN ? d.q_fort : d.q_doppelt) + (S.noch > 1 ? ` (noch ${S.noch})` : '');
      F.auswahl().forEach(x => { const zu = z == C.Z_UPGRADE && x.st >= 2, auf = z == C.Z_UPGRADE && !zu; m.opt.push(kartenwahl(x.k, auf ? x.st + 1 : x.st, { alt: auf ? x.st : null, attr: `data-k="${x.i[0]}"`, gew: A.ui.weg === x.i[0], aus: zu, merk: zu ? d.hoechste : x.i.length > 1 ? s('malda1', { n: x.i.length }) : '' })); });
      m.fuss.push({ attr: 'data-n', text: S.zurueck_zu == C.P_LOHN ? 'zurück' : d.verzicht }); if (A.ui.weg != null) m.fuss.push({ attr: 'data-ja', text: d.fortja, haupt: 1 });
    } else if (p == C.P_BEHALTEN) {
      const n = K.plaetze(); m.art = 'deck'; m.behalten = true; m.titel = s('beh_titel', { a: S.beh_n, n }); m.hinweis = A.ui.sicher ? `<b>${F.nachfrage()}.</b>` : d.beh_text;
      F.auswahl().forEach(x => x.i.forEach(i => m.opt.push(kartenwahl(x.k, x.st, { attr: `data-k="${i}"`, gew: !!S.behalten[i], merk: S.behalten[i] ? d.beh_ja : d.beh_nein })))); m.fuss.push({ attr: 'data-e', text: A.ui.sicher ? d['aufbruch!'] : d.aufbruch, haupt: 1 });
    } else if (p == C.P_TAUSCH) {
      m.art = 'tausch'; m.titel = d.w_tausch; D.tausch[S.t_id].forEach(([a, n, b, q], i) => m.opt.push({ art: 'tausch', attr: `data-t="${i}"`, aus: !K.versuche(C.T_WAHL, i), titel: T.gib[a](n), zeilen: ['→ ' + T.bekomme[b](q)] })); m.fuss.push({ attr: 'data-n', text: d.ablehnen }, { attr: 'data-o="deck"', text: `${d.deck} (${S.deck_n})` });
    } else if (p == C.P_BASIS) {
      const x = F.angebote(), eins = (art, titel, q) => ({ art, attr: `data-t="${q.i}"`, titel, aus: q.aus, zeilen: [q.text, q.nach && `<b>${q.nach}</b>`].filter(Boolean) });
      m.art = 'basis'; m.heim = erzaehler(def.nr).kurz(A.buch, S.reise); m.titel = `${d.ba_titel}: ${s('ba_habe', { b: S.beute })}`; m.hinweis = s('ba_text', { x: S.sockel, y: S.sockel + g.SOCKEL_PLUS }); m.vorhaben = F.vorhaben(S.vorhaben, S.beute); m.ziel = S.ziel + 1; m.teil = Math.min(1, S.vorhaben / F.zielSoll()); m.teilneu = Math.min(1, (S.vorhaben + S.beute) / F.zielSoll());
      m.opt.push(eins('heilen', d.heilen, x.heilen), eins('ruhe', d.abbau, x.ruhe));
      for (const q of x.regeln) m.opt.push({ art: 'regel', attr: `data-t="${q.i}"`, aus: q.aus, titel: q.text, zeilen: [`<b>${q.regel}</b>`, q.nach].filter(Boolean), fest: { attr: `data-f="${q.platz}" aria-pressed="${q.fest}"`, text: q.fest ? d.fest1 : d.fest0 } });
      m.fuss.push({ attr: 'data-n', text: x.weiter, haupt: 1 }, { attr: 'data-o="deck"', text: `${d.deck} (${S.deck_n})` });
    } else if (p == C.P_ENDE) {
      let b = 0; try { b = +localStorage.getItem('deckbau-neu-rekord') || 0; if (S.begeg > b) localStorage.setItem('deckbau-neu-rekord', S.begeg); } catch (e) { }
      m.art = 'ende'; m.sieg = !!S.sieg; m.ziel = S.ziel + 1; m.titel = m.sieg ? d.en_sieg : d.en_titel; m.epilog = `<p class="epilog">${erzaehler(def.nr).epilog(A.buch)}</p>`; m.fakten = [s('en_ziel', { z: gross(F.zielName()), v: S.vorhaben, n: F.zielSoll() }), `${d.en_begeg} <b>${S.begeg}</b>${S.begeg > b ? ' = neuer Höchstwert' : ` (Höchstwert ${b})`}`, `${d.en_reisen} <b>${S.reise}</b>`, `${d.en_bosse} <b>${S.bosse}</b>`, `${d.en_max} <b>${S.maxrunde}</b>`, !m.sieg && s('en_zuletzt', { g: D.kaempfe[S.k_id].g.map(x => d[D.gegner[x].id]).join(' + '), n: S.stress })].filter(Boolean);
      m.kurven = `<h3 class="gh">${erzaehler(def.nr).satz('g_titel')}</h3><p>${erzaehler(def.nr).satz('g_tipp')}</p>${chronik(def.nr, A.buch, { schluss: 1 })}` + F.kurve(d.leben, 'leben', S.lebenmax) + F.kurve(d.stress, 'stress', 1) + F.kurve(d.en_kurve, 'spitze', 1) + F.mitTafel(); m.fuss.push({ attr: 'data-neu="1"', text: 'neue Partie', haupt: 1 }, { attr: 'data-neu="2"', text: 'gleiche Startzahl' }, { attr: 'data-o="deck"', text: d.en_deck });
    }
    return m;
  }
  /* ---------------- Bausteine */
  const E = erzaehler(def.nr);
  const w = {
    T, d, E, get s() { return S; }, get C() { return C; }, get D() { return D; }, get ui() { return A.ui; }, get api() { return A; }, hand, gruppen, gegner, modell, boni, boss, quer: false, neu: () => zeige(A, []), tu: (was, a, b) => A.zug(was, a, b), beende: () => beende(),
    stein: `<button class="stein" data-o="menue" aria-label="Menü und Farben">${STEIN}</button>`, teil: () => Math.max(0, S.leben / S.lebenmax), fak: () => '×' + F.fak(S.stress),
    /* Wichtigstes zuerst; kurz = für schmale Zeilen, der Rest steht unter „Alle Werte“ */
    lauf: kurz => [s('begeg', { n: S.begeg }), S.phase == C.P_KAMPF ? s('runde', { n: S.runde }) : s('reise', { n: S.reise }), S.rueck > 0 ? s('zurueck', { n: S.rueck }) : s('tiefe', { n: F.ortZahl() }), kurz || S.phase == C.P_KAMPF ? '' : `${d.beute} ${S.beute}`].filter(Boolean).join(' · '),
    info: () => { const u = A.ui, z = u.h != null && F.waehlt(u.h); return u.h != null ? (z ? u.tz != null : F.toedlich(u.h)) ? `<span><b>${d.letztes}</b> Trotzdem: noch einmal antippen</span>` : `<span>${z ? K.zielt(S.deck_k[S.hand[u.h]]) ? d.ziel : d.bau_wo : d.los}${F.dich(u.h)}</span>` : vonSelbst() ? `<span class="selbst">${d.vonselbst}</span>` : (boni().length ? `<span><b>${boni().join(' · ')}</b> · </span>` : '') + F.stressDanach() + (F.uhrGleich() ? ` · <b>${d.uhr1}</b>` : ''); },
    ende: () => `<button class="runde${vonSelbst() ? ' laeuft' : ''}" data-e><b>${A.ui.sicher ? d.endefrage : d.ende}</b><span>${A.ui.sicher ? F.nachfrage() : `dann: ${F.endeText()}`}</span></button>`,
    /* Dazunehmen, Umkehren, Friedliches zurücklassen; kurze Knöpfe für den Rand */
    neben: () => F.neben().map(x => `<button class="nb n-${x.art}" ${x.attr} ${x.aus ? 'aria-disabled="true"' : ''}><b>${x.text}</b>${x.klein ? `<small>${x.klein}</small>` : ''}</button>`).join(''),
    hilfen: () => F.hilfen(), vorhaben: () => F.vorhaben(), ichziel: () => A.ui.h != null && F.baut(A.ui.h) ? ' ziel' : '',
    knoepfe: m => m.fuss.map(x => `<button class="knopf${x.haupt ? ' haupt' : ''}" ${x.attr}>${x.text}</button>`).join(''),
    /* eine Wahlmöglichkeit; bild(o) liefert den Schmuck der Welt */
    opt: (o, bild = () => '') => { const t = `<button class="opt o-${o.art}${o.gew ? ' gew' : ''}" ${o.attr} ${o.aus ? 'aria-disabled="true"' : ''}>${bild(o)}<span class="ot">${o.name ? `<b class="kn">${o.name}</b>` : ''}${o.titel ? `<b class="tt">${o.titel}</b>` : `<b class="tt">${d.ene} ${o.alte != null ? `<s>${o.alte}</s> ` : ''}${o.e}${o.p.length ? ', ' + o.p.join(', ') : ''}</b>`}${o.zeilen.map(z => `<span>${z}</span>`).join('')}${(o.gegner || []).map(g => `<span class="gz">${g.text}</span>`).join('')}${o.merk ? `<span class="merk">${o.merk}</span>` : ''}${o.fuss ? `<span class="of">${o.fuss}</span>` : ''}</span></button>`; return o.fest ? `<div class="wpaar">${t}<button class="fest" ${o.fest.attr}>${o.fest.text}</button></div>` : t; },
    kurztext: g => `<b class="gn">${w.rangname(g)}${g.name}</b><span class="gl"><i style="width:${100 * g.teil}%"></i><em>${g.gut || g.bau ? g.stand : `<span class="glw">${d.g_leben} </span>${g.leben}/${g.max}`}</em></span>${g.werte.length ? `<span class="gw">${g.werte.join(' · ')}</span>` : ''}${g.gut ? '' : `<span class="gj">${d.jetzt}<b>${g.jetzt}</b></span>`}`, rangname: g => g.boss ? d.boss : '',
    langtext: g => (g.danach.length && !g.gut ? `<span class="gd">${d.danach}${g.danach.join(' → ')}</span>` : '') + g.eig.map(x => `<span class="gd">${x}</span>`).join(''),
    name: (id, n = 1) => { const v = (NAMEN[def.nr][id] || '').split('/')[1]; return n < 2 ? gross(d[id]) : v && v != '×' ? `${n} ${v}` : `${n}× ${gross(d[id])}`; },
    wirkt: g => `<span class="wirkung" data-w="${g.i}"></span>`,
  };
  const deckListe = () => `<div class="dl">${F.deckreihe().map(x => { const p = preis(x.k, x.st); return `<div><b class="kn">${T.karte(D.karten[x.k].id, x.st)}</b><br><b>${d.ene} ${p.e}${p.p.length ? ', ' + p.p.join(', ') : ''}</b>${x.i.length > 1 ? ` <b>${x.i.length}-mal</b>` : ''}<br>${F.zeilen(x.k, x.st).map(F.h).join('<br>')}<br><small>${T.st[x.st]} · ${T.bauart[D.karten[x.k].art]}</small></div>`; }).join('')}</div>`;
  const TAFEL = {
    um: () => F.umSeite(),
    menue: f => `<h2>Menü</h2>${S.phase == C.P_ZIEL ? '' : F.vorhaben()}<div class="ml">${[['hilfe', 'Regeln und Listen'], ['stand', 'Alle Werte'], ['deck', `${d.deck} (${S.deck_n})`], ['mit', 'Mitspieler, neue Partie'], ['zuletzt', erzaehler(def.nr).satz('g_titel')], ['stein', 'Dein Stein'], ...(def.menue ? def.menue(w, f) : [])].map(([o, t]) => `<button class="knopf" data-o="${o}">${t}</button>`).join('')}${KLANG.knopf()}${lageKnopf()}</div><p>Oben wechselst du jederzeit die Welt. Die Partie läuft dabei weiter.</p>`,
    hilfe: () => F.hilfe(), deck: () => `<h2>${s('deckn', { n: S.deck_n })}</h2>${deckListe()}`, mit: () => F.mitSeite(), stein: () => F.steinSeite(def.nr), zuletzt: () => chronikSeite(def.nr), weg: () => `<h2>${d.w_hilfet}</h2>${F.wegHilfe()}`,
    stand: () => `<h2>Alle Werte</h2>${S.phase == C.P_ZIEL ? '' : F.vorhaben()}<ul>${[`${d.leben} <b>${S.leben}/${S.lebenmax}</b>`, `${d.stress} <b>${S.stress}</b>, ${d.grund} ${S.sockel}: ${d.gegner} ${w.fak()}`, `${d.beute} <b>${S.beute}</b>`, `${s('reise', { n: S.reise })}, ${S.rueck > 0 ? s('w_rueck', { a: S.rueck, b: S.rueck_n }) : s('tiefe', { n: F.ortZahl() })}, ${s('begeg', { n: S.begeg })}`, ...(S.phase == C.P_KAMPF ? [`${d.ene} ${S.energie}, ${d.rue} ${S.ruestung}, ${d.giftdu} ${S.gift}`, `${s('runde', { n: S.runde })}, ${s('gespielt', { n: S.karten })}`, `${s('stapel', { n: S.zieh_n })}, ${s('ablage', { n: S.abl_n + S.gesp_n })}`, F.uhrText(), ...boni(), ...F.hilfen().map(x => x.text)] : [])].map(x => `<li>${x}</li>`).join('')}</ul><h3>${d.regeln}</h3><ul>${F.eigene().map(r => `<li>${F.regelText(r)}</li>`).join('') || `<li>${d.keineregel}</li>`}</ul>`,
    gegner: () => { const g = gegner()[A.ui.og]; return g ? `<h2>${w.rangname(g)}${g.name}</h2><ul><li>${gross(g.stand)}</li>${g.werte.map(x => `<li>${x}</li>`).join('')}${g.gut ? '' : `<li>${d.jetzt}<b>${g.jetzt}</b></li>`}${g.gut ? '' : g.danach.length ? `<li>${d.danach}${g.danach.join(' → ')}${g.kippt ? '' : ' → von vorn'}</li>` : `<li>${d.immergleich}</li>`}${g.eig.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; },
  };
  /* ---------------- Was sich nicht von selbst versteht, erklärt die Welt einmal je Gerät, sobald es zum ersten Mal vorkommt (Texte x_… in worte.txt) */
  function erklaere(e) {
    const summe = (t, f) => e.reduce((a, x) => a + (x.t == t ? x[f] : 0), 0), n = summe(C.E_ANGRIFF, 'a'), r = summe(C.E_ANGRIFF, 'b'), nach = e.slice(e.findIndex(x => x.t == C.E_SIEG) + 1).filter((x, i, l) => !(i && l[i - 1].t == C.E_UHR)), gl = S.phase == C.P_KAMPF ? gegner() : [], gut = gl.find(g => g.gut), st = nach.length < e.length && S.k_weh >= D.grund.STRESS_WEH ? nach.reduce((a, x) => a + (x.t == C.E_STRESS ? x.a : 0), 0) : 0;
    const da = { x_rue: r > 0 && n > r && { n, r, l: n - r }, x_gift: e.some(x => x.t == C.E_GEGNER_GIFT) && {}, x_treffer: summe(C.E_TREFFER, 'b') > 0 && {}, x_weh: st > 0 && { n: '+' + st }, x_gut: gut && { G: gut.name }, x_bau: gl.some(g => g.bau) && {}, x_wert: gl.some(g => g.kippt) && {}, x_uhr: e.some(x => x.t == C.E_UHR) && { n: D.grund.UHR }, x_dazu: S.phase == C.P_KAMPF && S.begeg > 0 && S.runde > 1 && K.dazu() && S.g_n < 3 && {}, x_heim: S.phase == C.P_WEG && !S.heimweg && S.tiefe > 1 && { n: K.plaetze() } };
    for (const k in da) if (da[k] && d[k] && !wissen[def.id + k]) { kennt(def.id + k); return s(k, da[k]); }
    return '';
  }
  /* ---------------- Zeichnen */
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  function schweben(e, orte) {                              /* Zahlen steigen dort auf, wo etwas geschah; die Orte stammen aus dem Bild vor dem Zug */
    const l = A.ort.querySelector('.schweb'), ich = A.ort.querySelector('[data-ich]'), z = new Map(), da = orte.slice(); if (!l || ruhig.matches) return;
    const dazu = (r, t, k) => { if (!r) return; const x = z.get(r) || {}; x[k] = (x[k] || 0) + t; z.set(r, x); }, mir = ich && ich.getBoundingClientRect();
    for (const x of e) { if (x.t == C.E_TREFFER) dazu(da[x.a], x.b, 'g'); else if (x.t == C.E_TOT || x.t == C.E_FLUCHT || x.t == C.E_HELFER) da.splice(x.a, 1); else if (x.t == C.E_ANGRIFF) dazu(mir, x.a - x.b, 'weh'); else if (x.t == C.E_GIFT_DU || x.t == C.E_LEBEN_WEG) dazu(mir, x.a, 'weh'); else if (x.t == C.E_HEIL) dazu(mir, x.a, 'gut'); }
    const o = l.getBoundingClientRect(); l.innerHTML = [...z].flatMap(([r, x]) => Object.entries(x).filter(q => q[1] > 0).map(([k, n]) => `<b class="${k == 'g' ? d.g_minus == '+' ? 'gut' : 'weh' : k}${r.y - o.y < 60 && r.height < 60 ? ' ab' : ''}" style="left:${r.x + r.width / 2 - o.x}px;top:${r.y + r.height * .4 - o.y}px">${k == 'gut' ? '+' : k == 'g' ? d.g_minus : '−'}${n}</b>`)).join('');
  }
  /* Ausklang: Fällt der Letzte, bleibt der Schauplatz stehen, bis er liegt (def.ausklang spielt es, meldet sich dann). Erst danach kommt die nächste Seite; ein Tipp überspringt den Rest. */
  let klang = null;
  function zeige(api, e, nach) {
    if (klang) { if (!(e && e.length) && api.ui.phase == api.C.P_KAMPF) { e = klang; nach = true; } klang = null; }
    const orte = e && e.length ? Array.from({ length: api.ort.querySelectorAll('[data-g]').length }, (_, i) => api.ort.querySelector(`[data-g="${i}"]`)).filter(Boolean).map(x => x.getBoundingClientRect()) : []; setze(api); uhrAus(); w.quer = istQuer(); const u = A.ui, f = flavor(api); if (!A.erster) gleich(api, f, S.begeg);
    if (!nach && def.ausklang && !ruhig.matches && e && u.phase == C.P_KAMPF && ![C.P_KAMPF, C.P_ENDE].includes(S.phase) && e.some(x => x.t == C.E_TOT || x.t == C.E_FLUCHT)) {
      klang = e; u.h = null; schweben(e, orte); def.ausklang(w, f, e, () => { if (klang == e) { if (aktiv === ding) zeige(A, e, true); klang = null; } }); return;
    }
    if (e && e.length) { u.h = null; halt = false; u.neu = erklaere(e); } if (u.h != null && u.h >= S.hand_n) u.h = null;
    const auf = klappen(`${def.id} ${S.phase} ${u.o}`), alt = { nach, phase: u.phase, tipp: tippOrt, bild: A.ort.querySelector('.welt') }, zahm = REDEN[def.id], abschied = zahm && def.abschied && alt.bild && alt.phase == C.P_KAMPF && S.phase != C.P_KAMPF && S.phase != C.P_ENDE && e && e.some(x => x.t == C.E_SIEG || x.t == C.E_FLUCHT) && !ruhig.matches ? REDE.abbild(alt.bild) : null, neuePhase = u.phase != S.phase, rollt = {}; if (neuePhase && !A.erster) { if (!(e && e.length)) u.neu = ''; if (!u.neu && S.phase == C.P_WEG) u.neu = erklaere([]); } tippOrt = null; if (!neuePhase) A.ort.querySelectorAll('[data-r]').forEach(x => { rollt[x.dataset.r] = [x.scrollTop, x.scrollLeft]; }); if (neuePhase || e && e.length) { u.sicher = 0; u.weg = null; if (alt.phase !== undefined) u.o = null; } u.phase = S.phase;
    document.body.classList.add('fest'); document.body.classList.toggle('ohnerahmen', !A.erster && u.o != 'menue');
    const t = u.o && ((def.tafel && def.tafel[u.o]) ? def.tafel[u.o](w, f) : TAFEL[u.o] ? TAFEL[u.o](f) : '');
    const bild = A.erster ? `<section class="titelseite"><div class="tb" aria-hidden="true">${def.titelbild ? def.titelbild(w, f) : ''}</div><div class="anfang"><h1>Blickwinkel<small>${def.name}</small></h1><p>${d.anfang}</p><button class="knopf haupt" data-neu="1">${d.beginne}</button><p>Oben wechselst du jederzeit die Welt.</p></div></section>` : S.phase == C.P_KAMPF ? def.kampf(w, f) : S.phase == C.P_ENDE ? def.ende(w, f, modell()) : def.wahl(w, f, modell());
    A.ort.innerHTML = `<div class="welt ${w.quer ? 'w-quer' : 'w-hoch'} p${S.phase}"><div class="buehne">${bild}</div><div class="schweb" aria-hidden="true"></div>${t ? `<div class="tafel" role="dialog" aria-modal="true"><div data-r="tafel">${t}</div><button class="knopf haupt" data-zu>${u.o == 'um' ? d.um_nein : 'schließen'}</button></div>` : u.neu ? `<button class="erklaert" data-weiter>${u.neu}<small>verstanden</small></button>` : ''}</div>`;
    auf();
    /* Viel Text auf kleinem Platz: erst weicht das „danach“ (Antippen zeigt es), dann wird die Schrift kleiner */
    A.ort.querySelectorAll('.o-diele .ot,.inhalte .gegner').forEach(x => { const zuviel = () => x.matches('.ot') ? x.scrollHeight > x.clientHeight + 1 : x.querySelector('.schild').offsetHeight > x.clientHeight; if (zuviel()) { x.classList.add('knapp'); if (zuviel()) x.classList.add('sehrknapp'); } });
    A.ort.querySelectorAll('[data-r]').forEach(x => { const r = rollt[x.dataset.r]; if (r) { x.scrollTop = r[0]; x.scrollLeft = r[1]; } mehr(x); x.addEventListener('scroll', () => mehr(x), { passive: true }); });
    A.ort.querySelectorAll('[data-hand]').forEach(x => x.classList.toggle('rollt', x.dataset.r != null && (x.scrollHeight > x.clientHeight + 4 || x.classList.contains('seitlich') && x.scrollWidth > x.clientWidth + 4))); if (neuePhase) window.scrollTo(0, 0);
    binde(); if (e && e.length && !zahm && !nach) schweben(e, orte); if (S.phase == C.P_KAMPF && !A.erster) zeigWirkung(u.h); if (def.nachher && (!A.erster || def.titelbild)) def.nachher(w, f, e || [], alt); if (zahm) { if (e && e.length && alt.phase != null) { const z = REDE.nach({ def, w, e, gesagt, lage: A.ort.querySelector('.schweb') }); if (abschied) REDE.szene(def, w, abschied, z); if (S.phase != C.P_ENDE) REDE.meldung(def, w, z, S.phase != C.P_KAMPF); } gesagt = null; REDE.merke(A.ort, S, D); } if (u.o == 'stein') F.belebe(); if (!A.erster) stelleUhr();
  }
  const mehr = x => { x.classList.toggle('wmehr', x.scrollHeight - x.clientHeight - x.scrollTop > 6); x.classList.toggle('wmehrquer', x.scrollWidth - x.clientWidth - x.scrollLeft > 6); };
  function zeigWirkung(h) {                                 /* was die gewählte Karte bei jedem Gegner anrichten würde */
    A.ort.querySelectorAll('.wirkung').forEach(x => { x.textContent = ''; }); if (h == null) return; const zi = K.zielt(S.deck_k[S.hand[h]]), bp = !zi && F.baut(h) ? F.bauPlatz() : null, eins = zi ? null : F.vorschau(h, bp == null ? 0 : C.ZU_BAU + bp);
    for (let g = 0; g < S.g_n; ++g) { const r = zi ? K.greifbar(g) ? F.vorschau(h, g) : null : eins, x = r && r.g[g], el = A.ort.querySelector(`[data-w="${g}"]`), t = []; if (!x || !el) continue; if (x.bau) t.push(`${d.dudanach}: ${d.bau_l} ${Math.max(0, S.g_leben[g] - x.bau)}`); if (x.l || x.r) t.push(x.l >= S.g_leben[g] ? d.fertig : s('g_ab', { n: x.l }) + (x.r ? `, ${d.g_rue} −${x.r}` : '')); if (x.gm) t.push(`${d.g_gift} = ${x.gm}`); if (x.gift) t.push(`${d.g_gift} +${x.gift}`); el.textContent = t.join(', '); }
  }
  /* ---------------- Rundenende von selbst: wie in Transparent, nie in den Tod */
  const vonSelbst = () => { if (S.phase != C.P_KAMPF || halt || A.ui.o) return false; for (let i = 0; i < S.hand_n; ++i) if (K.darf(i)) return false; const r = K.versuche(C.T_FERTIG); return !!r && r.danach.phase != C.P_ENDE; };
  const uhrAus = () => { clearTimeout(uhr); uhr = null; }, stelleUhr = () => { uhrAus(); if (vonSelbst()) { seit = Date.now(); uhr = setTimeout(() => { uhr = null; eben = Date.now(); A.zug(C.T_FERTIG); }, 1200); } };
  const beende = () => { if (S.phase == C.P_KAMPF && Date.now() - eben < 600) return; const u = A.ui; if (u.sicher ? Date.now() - u.sicher < 400 : F.nachfrage()) { u.sicher = u.sicher || Date.now(); return zeige(A, []); } u.sicher = 0; A.zug(C.T_FERTIG); };
  /* ---------------- Bedienung: antippen oder ziehen */
  let gespielt = 0; const spiele = (i, z) => { gesagt = i < S.hand_n ? { k: S.deck_k[S.hand[i]], st: S.deck_s[S.hand[i]] } : null; A.ui.h = A.ui.tz = null; A.ui.sicher = 0; gespielt = Date.now(); if (!A.zug(C.T_SPIEL, i, z)) zeige(A, []); };
  const brauchtZiel = i => F.waehlt(i);
  const aufZiel = (i, z) => { if (!brauchtZiel(i) || A.ui.tz === z || !F.toedlich(i, z)) return spiele(i, z); A.ui.tz = z; zeige(A, []); };   /* dieses Ziel wäre dein Ende: erst beim zweiten Tipp */
  function waehle(i) { if (!K.darf(i)) return; A.ui.tz = null; if (!brauchtZiel(i) && (A.ui.h === i || !F.toedlich(i))) return spiele(i, F.ziel1(i)); if (A.ui.h === i) { if (F.baut(i)) return aufZiel(i, 0); A.ui.h = null; } else A.ui.h = i; zeige(A, []); }
  function zeiger(e) {
    if (klang || e.button || A.ui.o || A.erster) return; const h = e.target.closest('[data-h]'), z = !h && e.target.closest('[data-zieh]'), el = h || z; if (!el || h && h.getAttribute('aria-disabled') == 'true') return;
    const x0 = e.clientX / GROSS, y0 = e.clientY / GROSS, id = e.pointerId, feld = h && h.closest('[data-hand]'), voll = feld && feld.classList.contains('rollt'), seitlich = voll && feld.classList.contains('seitlich'), rollt = voll && !seitlich; let laeuft = null;
    const fort = () => { removeEventListener('pointermove', bewegt); removeEventListener('pointerup', los); removeEventListener('pointercancel', ab); }, ziel = (x, y) => { const t = document.elementsFromPoint(x * GROSS, y * GROSS).map(q => q.closest && q.closest('[data-g]')).find(Boolean); return t ? +t.dataset.g : null; };
    const karte = () => { const r = h.getBoundingClientRect(), g = h.cloneNode(true), i = +h.dataset.h; g.classList.add('geist'); g.removeAttribute('data-h'); Object.assign(g.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' }); A.ort.querySelector('.welt').append(g); h.classList.add('fort'); zeigWirkung(i);
      const markiere = n => A.ort.querySelectorAll('[data-g]').forEach(q => q.classList.toggle('drueber', n != null && +q.dataset.g == n)), raus = () => { g.remove(); h.classList.remove('fort'); markiere(null); zeigWirkung(A.ui.h); };
      return { bewegt(dx, dy, x, y) { g.style.transform = `translate(${dx}px,${dy}px) scale(.92)`; const n = ziel(x, y); markiere(n != null && F.trifft(i, n) != null ? n : null); }, los(x, y) { if (!h.isConnected) return g.remove(); const nah = ziel(x, y), b = feld.getBoundingClientRect(), n = nah != null && F.trifft(i, nah) != null ? F.trifft(i, nah) : F.baut(i) && y < b.top - 8 ? 0 : null; raus(); if (brauchtZiel(i) ? n != null : y < b.top - 8 || nah != null) { if (brauchtZiel(i)) { if (A.ui.h !== i) A.ui.tz = null; A.ui.h = i; aufZiel(i, n); } else if (A.ui.h === i || !F.toedlich(i)) spiele(i, F.ziel1(i)); else { A.ui.h = i; A.ui.tz = null; zeige(A, []); } } else zeige(A, []); }, ab: raus }; };
    const bewegt = q => { if (q.pointerId != id) return; if (aktiv !== ding || !laeuft && !el.isConnected) return fort(); const X = q.clientX / GROSS, Y = q.clientY / GROSS, dx = X - x0, dy = Y - y0; if (!laeuft) { if (Math.hypot(dx, dy) < 9) return; if (seitlich && Math.abs(dx) > Math.abs(dy) && q.pointerType != 'mouse' || rollt && Math.abs(dy) > Math.abs(dx) && q.pointerType != 'mouse') return fort(); uhrAus(); laeuft = h ? karte() : def.zieh(w, flavor(A), z.dataset.zieh, z); if (!laeuft) return fort(); } laeuft.bewegt(dx, dy, X, Y); };
    const los = q => { if (q.pointerId != id) return; fort(); if (!laeuft || aktiv !== ding) return; gezogen = Date.now(); laeuft.los(q.clientX / GROSS, q.clientY / GROSS); if (z) { A.flavorSichern(); if (A.ort.contains(z)) zeige(A, []); } }, ab = () => { fort(); if (laeuft) { laeuft.ab && laeuft.ab(); zeige(A, []); } };
    addEventListener('pointermove', bewegt); addEventListener('pointerup', los); addEventListener('pointercancel', ab);
  }
  function binde() {
    A.ort.onpointerdown = zeiger; A.ort.onmouseover = A.ort.onfocusin = null;
    A.ort.onclick = e => {
      if (klang) { e.preventDefault(); return zeige(A, []); } if (Date.now() - gezogen < 250) return; const u = A.ui, ichz = u.h != null && S.phase == C.P_KAMPF && F.baut(u.h) && !e.target.closest('button,[data-g]') && e.target.closest('[data-ich]'), b = ichz || e.target.closest('button,[data-g],[data-fl]'), d = b ? b.dataset : {}; if (e.isTrusted && d.h != null && Date.now() - gespielt < 300) return;   /* Doppeltipp spielt nicht die nachgerückte Karte */
      if (!b && e.target.closest('details,label,input,.tafel')) return;                /* Lesen und Aufklappen zeichnet nichts neu */
      if (d.e == null && u.sicher) { u.sicher = 0; if (!b) return zeige(A, []); }
      if (uhr && Date.now() - seit > 300 && !(b && d.e != null)) { halt = true; if (!b || d.fl == null && d.o == null) return zeige(A, []); }
      if (!b || b.getAttribute('aria-disabled') == 'true') { if (u.h != null) { u.h = null; zeige(A, []); } return; }
      { const r = b.getBoundingClientRect(); tippOrt = { x: r.x, y: r.y, b: r.width, h: r.height }; }                                        /* von hier aus darf eine Welt hineinzoomen */
      if (ichz) return aufZiel(u.h, 0); if (d.dazu != null) return A.zug(C.T_DAZU); if (d.umja != null) { u.o = null; return A.zug(C.T_UMKEHR); }
      if (d.weiter != null) { u.neu = ''; zeige(A, []); } else if (d.zu != null) { u.o = null; u.sn = null; zeige(A, []); } else if (d.sn != null) { u.sn = +d.sn < 0 ? null : +d.sn; zeige(A, []); const x = A.ort.querySelector('.tafel>[data-r]'); if (x) x.scrollTop = 0; } else if (d.o) { u.o = d.o; zeige(A, []); }
      else if (d.fl != null) { const [was, wert] = d.fl.split(':'); if (def.tipp(w, flavor(A), was, wert, b, e) !== false) zeige(A, []); A.flavorSichern(); }
      else if (d.neu) { A.erster = false; u.o = null; u.h = null; A.neu(d.neu == 2 ? A.saat : null, A.mitwahl); }
      else if (d.h != null) waehle(+d.h); else if (d.g != null) { if (u.h != null && F.trifft(u.h, +d.g) != null) aufZiel(u.h, F.trifft(u.h, +d.g)); else if (u.h != null) { u.h = null; zeige(A, []); } else { u.o = 'gegner'; u.og = +d.g; zeige(A, []); } }
      else if (d.t != null) A.zug(C.T_WAHL, +d.t); else if (d.ja != null) { const k = u.weg; u.weg = null; A.zug(C.T_KARTE, k); } else if (d.k != null) { if (S.phase == C.P_KARTE && S.zweck == C.Z_ENTSORGEN) { u.weg = u.weg === +d.k ? null : +d.k; zeige(A, []); } else A.zug(C.T_KARTE, +d.k); } else if (d.n != null) A.zug(C.T_NICHTS); else if (d.f != null) A.zug(C.T_FEST, +d.f); else if (d.e != null) beende();
    };
    A.ort.onchange = e => { if (e.target.name == 'mit') { A.mitwahl = e.target.value ? e.target.value.split(',').map(Number) : []; mitStart(); zeige(A, []); } };
  }
  function taste(api, e) {
    const u = A.ui, t = e.key; if (A.erster) return; if (klang) return zeige(A, []); if (t == 'Escape') { if (u.o) u.o = null; else if (uhr) halt = true; else u.h = null; return zeige(A, []); } if (u.o) return;
    if (t == 'e' || t == 'E') { if ([C.P_KAMPF, C.P_BEHALTEN].includes(S.phase)) beende(); return; } if ((t == 'd' || t == 'D') && K.dazu()) return A.zug(C.T_DAZU); if ((t == 'u' || t == 'U') && K.um()) { u.o = 'um'; return zeige(A, []); } if (!/^\d$/.test(t)) return; const n = +t;
    if (S.phase == C.P_KAMPF) { if (u.h != null && brauchtZiel(u.h) && n >= 1 && n <= S.g_n) { const z = F.trifft(u.h, n - 1); if (z != null) aufZiel(u.h, z); return; } const x = A.ort.querySelectorAll('[data-h]')[(n + 9) % 10]; if (x) waehle(+x.dataset.h); } else if (n == 0) A.zug(C.T_NICHTS); else if ([C.P_ZIEL, C.P_WEG, C.P_LOHN, C.P_TAUSCH, C.P_BASIS].includes(S.phase)) A.zug(C.T_WAHL, n - 1);
  }
  /* ---------------- Beiwerk: läuft bei jedem Zug mit, auch unsichtbar. Rührt FAKT und Bildschirm nicht an. */
  const nebenher = (api, e, vor) => {
    if (!def.zug) return; const s = api.s, c = api.C, f = flavor(api); gleich(api, f, vor.begeg); const b = { da: aktiv === ding, schaden: 0, tot: [], sieg: false, siege: [], dazu: [], helfer: [], hilft: [], bau: [], wandel: [], verpasst: [], gewonnen: s.phase == c.P_ENDE && !!s.sieg, umkehr: vor.was == c.T_UMKEHR, e, gespielt: vor.was == c.T_SPIEL && vor.phase == c.P_KAMPF ? vor.hand[vor.a] : null, ziel: null, beginn: s.phase == c.P_KAMPF && !vor.g.length, heim: s.phase == c.P_BASIS && vor.phase != c.P_BASIS, aufbruch: s.reise != vor.reise, ende: s.phase == c.P_ENDE && vor.phase != c.P_ENDE, weh: Math.max(0, vor.leben - s.leben) };
    if (b.da && b.gespielt && api.K.zielt(b.gespielt[0])) { const g = api.ort.querySelector(`[data-g="${vor.b || 0}"]`); if (g) b.ziel = g.getBoundingClientRect(); }   /* wo der Getroffene stand, bevor neu gezeichnet wird: vielleicht ist er danach weg */
    for (const x of e) { if (x.t == c.E_TREFFER) b.schaden += x.b; else if (x.t == c.E_TOT) b.tot.push({ platz: x.a, art: x.b, boss: api.D.gegner[x.b].id.startsWith('B_') }); else if (x.t == c.E_SIEG) { b.sieg = true; b.siege.push({ beute: x.a, slot: x.b, id: x.c }); } else if (x.t == c.E_DAZU) b.dazu.push({ slot: x.a, id: x.b, platz: x.c }); else if (x.t == c.E_HELFER) b.helfer.push({ platz: x.a, art: x.b, wert: x.c }); else if (x.t == c.E_HILFT) b.hilft.push({ art: x.a, wert: x.b, rest: x.c }); else if (x.t == c.E_BAU) b.bau.push({ platz: x.a, n: x.b }); else if (x.t == c.E_WANDEL) b.wandel.push({ platz: x.a, art: x.b }); else if (x.t == c.E_VERPASST) b.verpasst.push({ slot: x.a, id: x.b }); }
    def.zug(f, b, api, vor); f.stand = s.begeg;
  };
  addEventListener('resize', () => { if (A && aktiv === ding) zeige(A, []); });
  const ding = { id: def.id, farbe: def.farbe, name: def.name, gross: true, zeige, taste, nebenher, anfang: api => { const f = flavor(api); if (def.anfang) def.anfang(f, api); f.partie = partie(api.s); f.stand = api.s.begeg; }, weg: api => { uhrAus(); if (def.verlassen && !api.erster) { def.verlassen(flavor(api), api); api.flavorSichern(); } document.body.classList.remove('fest', 'ohnerahmen'); }, texte: T, klangort: def.klangort && (api => def.klangort(flavor(api), api)), mitspieler: () => { if (A && A.ui.o == 'mit') zeige(A, []); } };
  skin(ding);
};
