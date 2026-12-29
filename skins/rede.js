/* Rede: was Gelb, Grün und Blau statt Schadenszahlen zeigen. Nichts davon hält die Bedienung auf.
   REDE.merke(ort, S, D)        nach jedem Zeichnen: wer gerade da ist und wie voll die Balken sind
   REDE.nach(o)                 nach einem Zug: Balken gleiten, einer antwortet, was es dich kostet steht ruhig neben deinem Balken; gibt die Abschlüsse zurück
   REDE.meldung(def, l, plus)   die kurze Meldung „geschafft“, eine Zeile je Abschluss
   REDE.szene(ort, def, bild, l, male)   war es das letzte Gegenüber: Das alte Bild bleibt für den Abschied stehen; ein Tipp überspringt ihn
   Die Sätze stehen in reden.txt. */
const REDE = (() => {
  const zuletzt = {}, ruhig = () => REGIE.ruhig(); let vor = { l: [] }, tafel = null, halt = null;
  const satz = (l, k) => { if (!l || !l.length) return ''; let i = Math.random() * l.length | 0; if (l.length > 1 && zuletzt[k] === i) i = (i + 1) % l.length; zuletzt[k] = i; return l[i]; }, wahl = (t, k) => satz(t ? t.split('¦').map(x => x.trim()) : [], k);
  const breit = el => { const i = el && el.querySelector('.gl>i,:scope>i'); return i ? i.style.width : null; }, ich = ort => ort.querySelector('.konto[data-ich],.akku[data-ich],.boden[data-ich]') || ort.querySelector('[data-ich]');
  function merke(ort, S, D) { vor = { l: Array.from({ length: S.g_n }, (_, i) => { const el = ort.querySelector(`[data-g="${i}"]`); return { id: D.gegner[S.g_art[i]].id, teil: S.g_leben[i] / S.g_max[i], r: el && el.getBoundingClientRect(), breit: breit(el) }; }), ich: breit(ich(ort)) }; }
  const gleite = (el, von) => { const i = el && el.querySelector('.gl>i,:scope>i'); if (i && von && i.style.width != von) i.animate([{ width: von }, { width: i.style.width }], { duration: 750, easing: 'cubic-bezier(.3,.1,.3,1)' }); };
  /* Zettel im Raum: über dem, den er betrifft, immer ganz im Bild */
  function zettel(lage, r, html, k, ab = 0) {
    const o = lage.getBoundingClientRect(), d = document.createElement('div'); d.className = 'rede ' + k; d.innerHTML = html; lage.append(d); const b = d.offsetWidth, h = d.offsetHeight, x = Math.max(4, Math.min(o.width - b - 4, r.x - o.x + r.width / 2 - b / 2)), y = Math.max(4, Math.min(o.height - h - 4, r.y - o.y));
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--zeig', Math.max(12, Math.min(b - 12, r.x - o.x + r.width / 2 - x)) + 'px'); if (ruhig()) { d.remove(); return null; }
    d.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none', offset: .08 }, { opacity: 1, transform: 'none', offset: .86 }, { opacity: 0, transform: 'none' }], { duration: k.includes('sagt') ? 2300 : 1700, delay: ab, easing: 'ease-out', fill: 'both' }).onfinish = () => d.remove(); return d;
  }
  /* Ereignisse eines Zugs in Ruhe gelesen: je Gegenüber eine Summe, dazu alles, was fertig wurde */
  function lies(e, C) {
    const l = vor.l.map((q, i) => ({ ...q, alt: i })), alle = l.slice(), fertig = [], du = { weh: 0, rue: 0, heil: 0 }; let plus = 0, fordert = null;
    for (const x of e) { const q = l[x.a];
      if (x.t == C.E_TREFFER && q) { q.ab = (q.ab || 0) + x.b; q.dran = 1; } else if (x.t == C.E_TOT || x.t == C.E_FLUCHT || x.t == C.E_HELFER) { l.splice(x.a, 1); if (q) fertig.push({ ...q, art: x.t == C.E_TOT ? 'fertig' : x.t == C.E_FLUCHT ? 'weg' : 'hilft' }); }
      else if (x.t == C.E_WANDEL && q) { fertig.push({ ...q, art: 'gebaut' }); q.wandel = 1; } else if (x.t == C.E_BAU && q) q.bau = (q.bau || 0) + x.b; else if (x.t == C.E_WERT && q) q.wert = (q.wert || 0) + (x.b || 0); else if (x.t == C.E_TEILT || x.t == C.E_RUF) l.push({});
      else if (x.t == C.E_ANGRIFF) { du.weh += x.a - x.b; du.rue += x.b; const w = x.c && l[x.c - 1]; if (w && w.id) { w.will = (w.will || 0) + x.a; if (!fordert || w.will > fordert.will) fordert = w; } } else if (x.t == C.E_GIFT_DU || x.t == C.E_LEBEN_WEG) du.weh += x.a; else if (x.t == C.E_HEIL) du.heil += x.a; else if (x.t == C.E_SIEG || x.t == C.E_BEUTE) plus += x.a; }
    return { l, alle, fertig, du, plus, fordert };
  }
  function nach({ def, w, e, gesagt, lage }) {
    const C = w.C, d = w.d, s = w.s, ort = w.api.ort, R = REDEN[def.id], z = lies(e, C), t = (k, n) => w.T.s(k, { n }); if (ruhig()) return z; const kampf = s.phase == C.P_KAMPF, zeilen = ort.querySelectorAll('[data-g]').length;
    if (kampf) z.l.forEach((q, i) => { if (q.id && !q.wandel && i < zeilen) gleite(ort.querySelector(`[data-g="${i}"]`), q.breit); }); gleite(ich(ort), vor.ich);
    /* Es redet immer nur einer: wer gerade am meisten fordert, sonst der, zu dem du jemanden geschickt hast. Die anderen zeigen nur, was sich tat. */
    const da = z.l.map((q, i) => ({ ...q, i })).filter(q => q.id && q.r), mensch = q => def.redet && def.redet(q.id), stelle = q => { const el = kampf && ort.querySelector(`[data-g="${q.i}"]`), b = el && el.querySelector('.gesandter,.bild'); return (b || el) ? (b || el).getBoundingClientRect() : q.r; }; let sprach = false;
    if (kampf) for (const q of da) {
      const tat = q.wandel ? '' : [q.ab > 0 && t('t_ab', q.ab), q.dran && !q.ab && !mensch(q) && d.t_ab0, q.bau > 0 && t('t_bau', q.bau), q.wert > 0 && t('t_wert', q.wert)].filter(Boolean).join(' · '); let wort = '';
      if (z.fordert && z.fordert.alt === q.alt) wort = satz(R[q.id][0], def.id + q.id); else if (!z.fordert && q.dran && !sprach && mensch(q)) wort = q.ab ? wahl(d['nachgeben' + (s.g_leben[q.i] > s.g_max[q.i] * .6 ? 1 : s.g_leben[q.i] > s.g_max[q.i] * .28 ? 2 : 3)], 'nach') : d.t_ab0;
      if (wort) sprach = true; const r = stelle(q); if (wort || tat) zettel(lage, def.redehoehe ? { x: r.x, y: r.y + r.height * def.redehoehe, width: r.width } : r, `${wort ? `<b>${wort}</b>` : ''}${tat ? `<small>${tat}</small>` : ''}`, (wort ? 'sagt' : 'tat') + (z.fordert && wort ? ' will' : ''), wort && z.fordert ? 260 : 0);
    }
    if (gesagt && def.sagt && kampf && da.length) { const q = da.find(x => x.dran) || null; def.sagt(w, gesagt, q && ort.querySelector(`[data-g="${q.i}"]`), lage); }
    const mir = ich(ort), u = [z.du.weh > 0 && t('t_weh', z.du.weh), z.du.rue > 0 && t('t_rue', z.du.rue), z.du.heil > 0 && t('t_heil', z.du.heil)].filter(Boolean); if (kampf && mir && u.length) { const r = mir.getBoundingClientRect(); zettel(lage, { x: r.x, y: r.bottom + 3, width: r.width, height: 0 }, `<small>${u.join(' · ')}</small>`, 'mir', z.fordert ? 420 : 0); }
    return z;
  }
  /* „Geschafft“: kurz, oben im Bild, fängt nie einen Tipp ab */
  const weg = () => { if (tafel) tafel.remove(); tafel = null; if (halt) halt.remove(); halt = null; };
  function meldung(def, w, z, allein) {
    const R = REDEN[def.id]; if (!z.fertig.length) return null; if (tafel) tafel.remove(); const l = []; for (const q of z.fertig) { const da = l.find(x => x.id == q.id && x.art == q.art); if (da) ++da.n; else l.push({ ...q, n: 1 }); }
    const r = w.api.ort.getBoundingClientRect(), d = tafel = document.createElement('div'), viel = l.length > 1; d.className = `geschafft skin-${def.id}${viel ? ' viele' : ''}${w.quer ? ' g-quer' : ''}${allein ? '' : ' nebenbei'}`; d.setAttribute('role', 'status'); const [oben, unten] = def.meldeort ? def.meldeort(w, allein) : [.1, null]; d.style.cssText = `left:${r.x}px;width:${r.width}px;${unten == null ? `top:${r.y + r.height * oben}px` : `bottom:${innerHeight / GROSS - r.y - r.height * (1 - unten)}px`}`;
    d.innerHTML = `<div class="gm">${l.slice(0, 3).map(q => { const x = R[q.art == 'weg' && R[q.id + '_WEG'] ? q.id + '_WEG' : q.id], name = w.name(q.id, q.n); return `<div class="gz1 a-${q.art}"><span class="gb" data-b="${q.id}"></span><span class="gt"><small>${x[1][0]}</small><b>${name}</b>${viel && l.length > 2 ? '' : `<span>${satz(x[2], def.id + 'f' + q.id)}</span>`}</span></div>`; }).join('')}${z.plus > 0 ? `<em class="gp">${w.d.beute} +${z.plus}</em>` : ''}<i class="gs"></i></div>`;
    document.body.append(d); d.querySelectorAll('.gb').forEach(x => def.sinnbild && def.sinnbild(x, x.dataset.b, !!x.closest('.a-weg'))); const ms = (allein ? 2700 : 2300) + 500 * Math.min(2, l.length - 1), m = d.firstChild;
    if (ruhig()) setTimeout(() => { d.remove(); if (tafel == d) tafel = null; }, ms); else { m.animate(def.meldeweg || [{ transform: 'translateY(18px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'both' }); d.animate([{ opacity: 1 }, { opacity: 1, offset: .88 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => { d.remove(); if (tafel == d) tafel = null; }; }
    return d;
  }
  /* Abbild des letzten Bildes samt Leinwänden, ohne alles, was sich bedienen lässt */
  function abbild(bild) { const k = bild.cloneNode(true), a = bild.querySelectorAll('canvas'), b = k.querySelectorAll('canvas'); a.forEach((c, i) => { const n = b[i]; if (c.width && c.height) { n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); } }); k.querySelectorAll('.schweb,.tafel,.erklaert,.geist,.unterwegs').forEach(x => x.remove()); k.querySelectorAll('.wirkung').forEach(x => { x.textContent = ''; }); k.querySelectorAll('.gew,.ziel').forEach(x => x.classList.remove('gew', 'ziel')); return k; }
  function szene(def, w, k, z) {
    if (halt) halt.remove(); const r = w.api.ort.getBoundingClientRect(), d = halt = document.createElement('div'); d.className = `abschied skin-${def.id}`; d.setAttribute('aria-hidden', 'true'); d.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`; d.append(k); document.body.append(d);
    const l = [...k.querySelectorAll('[data-g]')], letzte = z.fertig.map(q => ({ ...q, el: l[q.alt] })).filter(q => q.el); for (const q of letzte) { const b = q.el.querySelector('.gl>i'), t = q.el.querySelector('.gl>em'); if (b && q.art != 'weg') b.animate([{ width: b.style.width }, { width: q.art == 'gebaut' ? '100%' : '0%' }], { duration: 600, easing: 'ease-out', fill: 'forwards' }); if (t) t.textContent = (REDEN[def.id][q.art == 'weg' ? q.id + '_WEG' : q.id] || REDEN[def.id][q.id])[1][0]; q.el.querySelectorAll('.gj,.gd,.gw').forEach(x => { x.style.visibility = 'hidden'; }); }
    def.abschied(d, letzte, w); k.querySelectorAll('[data-g],[data-h],[data-o],[data-e],[data-ich],[data-hand]').forEach(x => { for (const a of ['data-g', 'data-h', 'data-o', 'data-e', 'data-ich', 'data-hand', 'data-r', 'tabindex', 'role']) x.removeAttribute(a); });
    const ende = ms => { if (d.aus) return; d.aus = 1; d.style.pointerEvents = 'none'; d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => { d.remove(); if (halt == d) halt = null; }; }; d.addEventListener('click', () => ende(140)); setTimeout(() => ende(420), 2200);
  }
  return { merke, nach, zettel, meldung, szene, abbild, weg };
})();
