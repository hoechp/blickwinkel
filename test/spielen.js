/* Lage und Züge als Text für spielen.py: läuft in der echten Seite und zeigt nur, was auch ein Mensch dort erfährt (Reihenfolge des Stapels und kommender Zufall bleiben verborgen). */
window.SPIELEN = (() => {
  const S = api.s, C = api.C, K = api.K, D = api.D, PH = { [C.P_LOHN]: 'belohnung', [C.P_WEG]: 'weg', [C.P_KAMPF]: 'kampf', [C.P_KARTE]: 'kartenwahl', [C.P_TAUSCH]: 'tausch', [C.P_BASIS]: 'zuhause', [C.P_BEHALTEN]: 'behalten', [C.P_ENDE]: 'ende', [C.P_ZIEL]: 'ziel' };
  const glatt = t => t.replace(/\u00ad/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:)/%])/g, '$1').replace(/([(×]) /g, '$1').trim();
  const text = x => { let e = x; if (typeof x == 'string') { e = document.createElement('div'); e.innerHTML = x; } const l = [], g = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (g.nextNode()) if (!g.currentNode.parentElement.closest('kbd,style,title')) l.push(g.currentNode.data); return glatt(l.join(' ')); };
  /* Knöpfe mit mehreren Absätzen: dazwischen ein Punkt, sonst laufen Name, Preis und Wirkung ineinander */
  const absaetze = e => { const l = [], g = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let vor = null; while (g.nextNode()) { let x = g.currentNode.parentElement; if (!g.currentNode.data.trim() || x.closest('kbd,style,title')) continue; while (x != e && getComputedStyle(x).display.startsWith('inline')) x = x.parentElement; if (x == vor) l[l.length - 1] += ' ' + g.currentNode.data; else l.push(g.currentNode.data); vor = x; } return l.map(glatt).filter(Boolean).join(' · '); };
  const nr = () => FARBNR[aktiv.id], sp = {}, W = () => sp[nr()] = sp[nr()] || sprache(nr()), gross = x => x[0].toUpperCase() + x.slice(1);
  const kampfart = i => D.kaempfe[S.o_id[S.g_slot[i]] - 1], name = i => gross(glatt(W().name(D.gegner[S.g_art[i]].id, kampfart(i) && kampfart(i).g)));
  const kuerzel = i => { const d = S.hand[i]; return `${D.karten[S.deck_k[d]].id}.${S.deck_s[d]}`; }, mitZeichen = n => (n > 0 ? '+' : '') + n;
  const kartenname = (k, st) => glatt(W().karte(D.karten[k].id, st) || FAKT.zeilen(k, st).join(', '));
  function gegner(i) {
    const g = D.gegner[S.g_art[i]], n = g.muster.length, d = W().d, wert = (op, x) => op == 'ANG' ? K.angriff(i, x) : FAKT.starkBei(x, S.stress), weg = g.muster.map((_, j) => g.muster[(S.g_schritt[i] + j) % n]), stop = weg.findIndex(z => z.some(x => x[0] == 'FLUCHT')), folge = (stop < 0 ? weg : weg.slice(0, stop + 1)).map(z => text(FAKT.schritt(z, wert)));
    const o = { nr: i + 1, name: name(i), art: g.id }; if (g.eigen.GUT) o.friedlich = true; else if (g.eigen.BAUT != null) { o.bau = true; o.fehlt = S.g_leben[i]; } else Object.assign(o, { leben: S.g_leben[i], max: S.g_max[i], ruestung: S.g_rue[i], gift: S.g_gift[i] });
    if (!o.friedlich) { o.jetzt = folge[0]; o.danach = folge.slice(1); } o.eigenarten = W().eigenarten(g, x => FAKT.starkBei(x, S.stress)).map(text);
    const m = [FAKT.kipptIn(i), S.g_wut[i] && W().s('g_wut', { n: FAKT.starkBei(S.g_wut[i], S.stress) }), S.g_x[i] && W().s('g_haelt', { n: S.g_x[i] })].filter(Boolean).map(text); if (m.length) o.stand = m; if (d.g_leben === undefined) throw new Error('Wort fehlt'); return o;
  }
  /* Was ein Ausspielen sicher bewirkt, ohne zu verraten, was gezogen wird */
  function folge(h, z) {
    const r = FAKT.vorschau(h, z), d = W().d, l = []; if (!r) return ''; const q = K.versuche(C.T_SPIEL, h, z).danach;
    for (const g in r.g) { const x = r.g[g], t = []; if (x.l || x.r) t.push(`${d.g_leben} −${x.l}${x.r ? `, ${d.g_rue} −${x.r}` : ''}${x.l >= S.g_leben[g] ? ' = ' + d.fertig : ''}`); if (x.bau) t.push(`${d.bau_l} ${Math.max(0, S.g_leben[g] - x.bau)}`); if (x.gm) t.push(`${d.g_gift} = ${x.gm}`); if (x.gift) t.push(`${d.g_gift} +${x.gift}`); if (t.length) l.push(`${+g + 1} ${name(+g)}: ${t.join(', ')}`); }
    if (q.phase == C.P_ENDE) l.push(d.tod); else if (q.phase != C.P_KAMPF) l.push([d.sieg, ...[[d.leben, S.leben, q.leben], [d.stress, S.stress, q.stress]].filter(x => x[1] != x[2]).map(x => `${x[0]} ${x[2]}`)].join(', ')); else { const p = r.danach, t = [[d.rue, S.ruestung, p.rue], [d.leben, S.leben, p.leben], [d.stress, S.stress, p.stress], [d.ene, S.energie, p.ene]].filter(x => x[1] != x[2]).map(x => `${x[0]} ${x[2]}`); if (t.length) l.push('du: ' + t.join(', ')); }
    return glatt(l.join(' · '));
  }
  function zuege() {
    const l = [], d = W().d, dazu = (code, t, was, a = 0, b = 0, f) => l.push({ code, text: t, ...(f ? { folge: f } : {}), zug: [was, a, b] });
    if (S.phase == C.P_ENDE) return l;
    if (S.phase == C.P_KAMPF) {
      const da = new Set(); for (let i = 0; i < S.hand_n; ++i) {
        const k = S.deck_k[S.hand[i]], c = kuerzel(i); if (da.has(c) || !K.darf(i)) continue; da.add(c); const n = kartenname(k, S.deck_s[S.hand[i]]);
        if (!K.zielt(k)) dazu(c, n, C.T_SPIEL, i, 0, folge(i, 0)); else for (const g of FAKT.greifbare()) dazu(`${c}:${g + 1}`, `${n} → ${g + 1} ${name(g)}`, C.T_SPIEL, i, g, folge(i, g));
        const p = FAKT.bauPlatz(); if (p != null && K.baubar(k)) dazu(`${c}:${p + 1}`, `${n} → ${p + 1} ${name(p)}`, C.T_SPIEL, i, C.ZU_BAU + p, folge(i, C.ZU_BAU + p));
      }
      dazu('ende', text(d.ende), C.T_FERTIG, 0, 0, text(FAKT.endeText()));
    } else for (const b of api.ort.querySelectorAll('button,[data-t],[data-k]')) {
      const x = b.dataset; if (b.getAttribute('aria-disabled') == 'true' || b.disabled || b.closest('.kopf')) continue; const t = absaetze(b), neu = (c, ...z) => l.some(y => y.code == c) || dazu(c, t, ...z);
      if (x.t != null) neu(String(+x.t + 1), C.T_WAHL, +x.t); else if (x.k != null) neu('k' + x.k, C.T_KARTE, +x.k); else if (x.f != null) neu('fest' + (+x.f + 1), C.T_FEST, +x.f); else if (x.n != null) neu('nichts', C.T_NICHTS); else if (x.e != null) neu('fertig', C.T_FERTIG);
    }
    if (K.dazu()) dazu('dazu', text(S.heimweg ? d.dazu_r : d.dazu), C.T_DAZU); if (K.um()) dazu('um', text(K.um() == 2 ? d.frei : d.um), C.T_UMKEHR, 0, 0, text(FAKT.umFrage()));
    return l.filter(x => K.versuche(...x.zug));
  }
  function lage() {
    const d = W().d, o = { welt: aktiv.id, phase: PH[S.phase], begegnung: S.begeg, durchgang: S.reise + (S.reise ? 0 : 1), ort: S.rueck > 0 ? `${d.rueckweg}, noch ${S.rueck}` : S.heimweg || [C.P_BASIS, C.P_BEHALTEN].includes(S.phase) ? text(FAKT.wo(W())) : text(W().ort(FAKT.ortZahl())), leben: S.leben, lebenmax: S.lebenmax, stress: S.stress, sockel: S.sockel, gegnerfaktor: FAKT.fak(S.stress), beute: S.beute, vorhaben: S.vorhaben, vorhaben_soll: S.phase == C.P_ZIEL ? null : FAKT.zielSoll(), regeln: FAKT.eigene().map(FAKT.regelText).map(text), deck: S.deck_n };
    o.worte = Object.fromEntries(['leben', 'stress', 'beute', 'rue', 'ene', 'g_leben', 'g_rue', 'g_gift', 'gift', 'bau_l', 'deck'].map(k => [k, text(d[k])]));
    if (S.phase == C.P_KAMPF) {
      Object.assign(o, { runde: S.runde, energie: S.energie, ruestung: S.ruestung, gift: S.gift, stapel: S.zieh_n, ablage: S.abl_n + S.gesp_n, hinweise: [...[['b_STAERKE', S.staerke], ['b_DOPP', S.dopp > 1 && S.dopp], ['b_FESTER', S.fester], ['b_JEDE', S.jede], ['b_ENE_N', S.ene_n]].filter(x => x[1]).map(([k, n]) => W().s(k, { n })), ...FAKT.hilfen().map(x => x.text), FAKT.stressDanach(), FAKT.uhrText()].map(text).filter(Boolean), gegner: Array.from({ length: S.g_n }, (_, i) => gegner(i)), hand: [] });
      for (let i = 0; i < S.hand_n; ++i) { const c = kuerzel(i), da = o.hand.find(x => x.code == c); if (da) { ++da.mal; continue; } const k = S.deck_k[S.hand[i]], st = S.deck_s[S.hand[i]], q = D.karten[k]; o.hand.push({ code: c, name: kartenname(k, st), kosten: q.e[st] < 0 ? 'alle' : q.e[st], text: [...FAKT.jetztZeilen(i, k, st).map(text), q.leben[st] && `${d.leben} −${q.leben[st]}`, q.stress && `${d.stress} +${q.stress}`].filter(Boolean).map(glatt).join('; '), mal: 1, spielbar: K.darf(i) }); }
    } else { o.titel = [...api.ort.querySelectorAll('h2')].map(e => { const x = e.cloneNode(true); x.querySelectorAll('.wegkarte').forEach(y => y.remove()); return text(x); }).join(' / '); if (S.phase == C.P_ENDE) { o.sieg = !!S.sieg; o.schluss = text(erzaehler(nr()).epilog(api.buch)); } }
    if (api.ui.neu) o.erklaerung = text(api.ui.neu); o.zuege = zuege(); return o;
  }
  /* Züge der Reihe nach. Danach steht im Bericht, was geschah; hält an, sobald ein Zug nicht (mehr) geht. */
  function spiele(codes) {
    const g = []; for (const c of codes) { const z = zuege().find(x => x.code == c); if (!z) return { geschehen: g, halt: `„${c}“ geht hier nicht` }; const p = S.phase; if (!api.zug(...z.zug)) return { geschehen: g, halt: `„${c}“ wurde abgelehnt` }; let t = []; try { t = zuletztSaetze(nr()).map(text).filter(Boolean); } catch (e) { t = ['FEHLER im Satz: ' + e.message]; } g.push({ code: c, text: z.text, danach: letzter ? t : [], neue_phase: p == S.phase ? undefined : PH[S.phase] }); }
    return { geschehen: g };
  }
  const preis = (k, st) => { const c = D.karten[k], d = W().d; return [`${d.ene} ${c.e[st] < 0 ? 'alle' : c.e[st]}`, c.leben[st] && `${d.leben} −${c.leben[st]}`, c.stress && `${d.stress} +${c.stress}`].filter(Boolean).map(glatt).join(', '); };
  const deck = () => { const m = new Map(); for (let i = 0; i < S.deck_n; ++i) { const c = `${D.karten[S.deck_k[i]].id}.${S.deck_s[i]}`, x = m.get(c) || { code: c, name: kartenname(S.deck_k[i], S.deck_s[i]), text: FAKT.zeilen(S.deck_k[i], S.deck_s[i]).map(text).join('; '), preis: preis(S.deck_k[i], S.deck_s[i]), mal: 0 }; ++x.mal; m.set(c, x); } return [...m.values()]; };
  const enger = () => { const l = []; for (const e of api.ort.querySelectorAll('*')) { const r = e.getBoundingClientRect(), st = getComputedStyle(e); if (r.width && st.visibility != 'hidden' && text(e) && !e.closest('svg,canvas,img,[aria-hidden],.gestalt,.figur') && (r.right * GROSS > innerWidth + 1 || r.left < -1)) l.push(`ragt hinaus: ${e.tagName}.${e.className} „${text(e).slice(0, 40)}“`); } return l.slice(0, 5); };
  const geschichte = () => api.buch.k.map((_, i) => text(erzaehler(nr()).absatz(i in api.buch.k ? api.buch.k[i] : _, i)));
  const abBot = (art, a, b, n) => { const fertig = () => { const x = K.mit.sicht(0); return x.phase == C.P_ENDE || x.phase == C.P_WEG && !x.g_n; }, hol = () => { K.laden(K.mit.sichern(0)); merke(); };
    K.mit.start(0, art, a, b); api.verlauf = []; api.saat = [a, b]; hol(); for (let i = 1; i <= n; ++i) { K.mit.bis(0, i); hol(); } for (let i = 0; i < 9999 && !fertig(); ++i) K.mit.zug(0); hol(); /* hält vor einer Wegwahl: So hat jeder Kampf, den man sieht, auch einen erzählten Anfang */ api.buch = buchAusVerlauf(); sichern(); buchSichern(); api.ui = {}; aktiv.zeige(api, []); };
  return { lage, spiele, deck, enger, geschichte, abBot };
})();
