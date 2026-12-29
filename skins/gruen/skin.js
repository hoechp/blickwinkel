/* Grün, Farm. Gezeichnet wird in hof.js (Szene, Wetter, Tiere) und formen.js (Pflanzen, Dinge); hier liegen Regeln der Aufstellung und die Oberfläche. Markenzeichen: ein kleines Stück Farm in Pixeloptik mit festen quadratischen Feldern, fünf je Reihe. Gepflanzt und hingestellt wird von selbst (PK: selbst platzieren nervt); umstellen geht jederzeit durch Ziehen.
   Gegner = Pflanzen, die mit jedem Schaden wachsen; Reifes bleibt bis zur Heimkehr stehen. Ist zu wenig frei, wandert der Blick ein Stück weiter hinaus. */
(() => {
  const saat = o => {
    const id = o.gegner?.[0]?.id;
    if (!id) return sym.tuete;
    const c = PIXEL.pflanze(id, ['GHUL','PLAGE','SOELDNER','WAECHTER'].includes(id) ? 0 : 3);
    return '<img class="px saat' + (c.width === 30 ? (['GHUL', 'PLAGE', 'KLEIN', 'TEILER', 'WACHSER', 'GIFTER', 'TEIL'].includes(id) ? ' klein halb' : ' klein') : '') + '" alt="" src="' + PIXEL.url(c) + '">';
  };
  const SP = 5, HOFT = HOF.TIEF, sym = new Proxy({}, { get: (l, n) => l[n] || (l[n] = `<img class="px" alt="" src="${PIXEL.url(PIXEL.ding(n))}">`) });
  /* ---- Felder: Schlüssel = Reihe * 5 + Spalte, Reihe 0 liegt am Haus, höhere Reihen weiter draußen; sichtbar und nutzbar sind drei Reihen ab f.kam */
  const frei = f => { const l = []; for (let i = f.kam * SP; i < (f.kam + 3) * SP; ++i) if (!f.z[i] && !f.pos.includes(i)) l.push(i); return l; }, schau = (f, n) => { while (frei(f).length < n) ++f.kam; };
  const nah = (a, b) => Math.abs((a / SP | 0) - (b / SP | 0)) + Math.abs(a % SP - b % SP), pflanzen = f => Object.keys(f.z).filter(i => ['reif', 'riesig'].includes(f.z[i].a)).map(Number);
  /* Wohin die Farm selbst etwas stellt: Samen in die Mitte, Sprenger zwischen Pflanzen, Kompost an den linken Rand, alles andere an die Ränder */
  const vorschlag = (f, a) => { schau(f, 1); const p = pflanzen(f), wert = i => { const s = i % SP, r = i / SP | 0; return r * 3 + (a == 'riese' ? Math.abs(s - 2) * 4 : a == 'saat' ? (s % 4 ? 0 : 1) : a == 'sprenger' ? -2 * p.filter(q => nah(q, i) == 1).length : a == 'kompost' ? s * 2 : s % 4 ? 2 : 0); }; return frei(f).sort((x, y) => wert(x) - wert(y) || x - y)[0]; };
  const nachbar = (f, i) => { const l = frei(f); if (l.length) return l.sort((a, b) => nah(a, i) - nah(b, i) || a - b)[0]; const p = pflanzen(f).filter(q => q >= f.kam * SP && q < (f.kam + 3) * SP); if (p.length) { delete f.z[p[0]]; ++f.korb; return p[0]; } ++f.kam; return frei(f)[0]; };
  /* Ist das Feld niedrig (vier Pflanzen und ein Helfer, kleiner Schirm), stehen alle in einer Reihe; was dort lag, tauscht den Platz */
  const inReihe = f => { const r = f.pos.map(i => i / SP | 0), m = r.slice().sort((a, b) => r.filter(x => x == b).length - r.filter(x => x == a).length || a - b)[0]; f.pos.forEach((alt, i) => { if ((alt / SP | 0) == m) return; const s = [0, 1, 2, 3, 4].map(q => m * SP + q).filter(q => !f.pos.includes(q)).sort((a, b) => Math.abs(a % SP - alt % SP) - Math.abs(b % SP - alt % SP))[0]; if (f.z[s]) { f.z[alt] = f.z[s]; delete f.z[s]; } f.pos[i] = s; }); f.kam = m; };
  const ernte = f => { for (const i of pflanzen(f)) { delete f.z[i]; ++f.korb; } };
  const hud = (w, kampf) => { const s = w.s, d = w.d; return `<header class="hud${kampf && s.gift ? ' eng' : ''}" data-ich><div class="holz lb${w.teil() < .35 ? ' matt' : ''}"><i style="width:${100 * w.teil()}%"></i><span>${d.leben} <b>${s.leben}/${s.lebenmax}</b></span></div>${kampf ? `<span class="holz">${d.rue} <b>${s.ruestung}</b></span>${s.gift ? `<span class="holz">${d.gift} <b>${s.gift}</b></span>` : ''}` : `<span class="holz">${d.beute} <b>${s.beute}</b></span>`}<span class="holz">${d.stress} <b>${s.stress}</b></span>${w.stein}</header><button class="lauf" data-o="stand">${w.lauf(true)} · ${d.gegner} ${w.fak()}</button>`; };
  const ort = (i, k) => `left:calc(var(--rand0) + ${i % SP} * var(--t));bottom:calc(${(i / SP | 0) - k} * var(--t) + 2px)`, ab = k => Math.max(0, Math.floor(k) - 1) * SP;
  const acker = (w, f, o = {}) => {
    const k = o.heim ? -HOFT : f.kam, z = []; w.ui.kam1 = k;
    for (let i = ab(k); i < (Math.floor(k) + 9) * SP; ++i) {
      const c = f.z[i], g = o.gegner && o.gegner.find(x => f.pos[x.i] == i), offen = o.offen && f.pos.includes(i), reif = c && ['reif', 'riesig'].includes(c.a);
      z.push(`<div class="slot" style="${ort(i, k)}">${c ? `<i class="ding d-${c.a}${reif ? ' frucht' : ''}" data-i="${i}" ${!o.gegner && !reif && !offen ? `data-zieh="${i}"` : ''}></i>` : ''}</div>`);
      if (g) z.push(`<div role="button" class="pflanze${g.boss ? ' riese' : ''}${g.ziel ? ' ziel' : ''}" data-g="${g.i}" style="${ort(i, k)}">${o.gegner.length > 1 ? `<b class="pflock">${g.i + 1}</b>` : ''}</div>`);
    }
    return `<section class="acker" data-lage="${o.heim ? o.morgen ? 'morgen' : 'heim' : 'feld'}"><div class="welle">${z.join('')}</div></section>`;
  };
  const zielbild = (z, n) => `<img class="zielbild" alt="" src="${PIXEL.zielBild(z, n)}">`;
  /* Holzschilder: eins je Pflanze, mit der Nummer ihres Pflocks */
  const schilder = (w, g) => `<section class="schilder s${g.length}">${g.map(x => `<div role="button" tabindex="0" class="schild ${x.klasse}" ${x.attr}><b class="gn">${g.length > 1 ? `<i class="pflock">${x.i + 1}</i>` : ''}${w.rangname(x)}${x.name}</b>${x.gut ? g.length > 1 ? `<span class="gj">${x.stand}</span>` : '' : `<span class="gj">${w.d.jetzt}<b>${x.jetzt}</b></span>`}${x.werte.length ? `<span class="gw">${x.werte.join(' · ')}</span>` : ''}${g.length == 1 ? w.langtext(x) : ''}${x.gut ? '' : `<span class="gl"><i style="width:${100 * (x.bau ? x.teil : 1 - x.teil)}%"></i><em>${w.d.g_leben} ${x.leben}</em></span>`}${w.wirkt(x)}</div>`).join('')}</section>`;
  const vorn = (a, b) => (b / SP | 0) - (a / SP | 0) || a - b, zahl = t => +(/\d+/.exec(t) || [1])[0];
  /* Neues kommt neben das, was schon offen ist; was da ist, bleibt an seinem Platz */
  const stelle = (f, g, D) => { const n = f.pos.length; while (f.pos.length > g.length) f.pos.pop(); if (!f.pos.length && g.length) f.pos.push(vorschlag(f, PIXEL.gross(D.gegner[g[0]].id) ? 'riese' : 'saat')); while (f.pos.length < g.length) f.pos.push(nachbar(f, f.pos[f.pos.length - 1])); if (f.pos.length > n) f.pos = [...f.pos.slice(0, n), ...f.pos.slice(n).sort(vorn)]; };
  WELT({
    id: 'gruen', nr: 2, farbe: 'grün', name: 'Farm',
    meldeort: w => [w.quer ? .13 : .095], sinnbild(x, id, weg) { const p = PIXEL.pflanze(id, weg ? 2 : 3), c = document.createElement('canvas'); c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); x.append(c); },
    leer: () => ({ z: {}, pos: [], kam: 0, korb: 0, vorl: null, krank: false }),
    anfang(f) { f.z = {}; f.pos = []; f.kam = f.korb = 0; f.vorl = null; f.krank = false; },
    zug(f, b, api, vor) {
      const c = api.C, s = api.s, wahl = vor.was == c.T_WAHL ? vor.phase : 0; let a = null;
      if (wahl == c.P_WEG && vor.w_art[vor.a] == c.W_TAUSCH) a = 'kiste'; else if (wahl == c.P_LOHN) a = { [c.B_KARTE]: 'blume', [c.B_UPGRADE]: 'sprenger', [c.B_ENTSORGEN]: 'kompost' }[vor.b_art[vor.a]]; else if (wahl == c.P_BASIS) a = ['brunnen', 'bank'][vor.a] || 'huette';
      if (wahl == c.P_BASIS || b.heim && !b.da) ernte(f);
      if (a) { const i = vorschlag(f, a); f.z[i] = { a }; f.vorl = s.phase == c.P_KARTE ? i : null; }
      else if (vor.phase == c.P_KARTE && s.phase != c.P_KARTE) { if (s.phase == c.P_LOHN && f.vorl != null) delete f.z[f.vorl]; f.vorl = null; }
      if (vor.phase == c.P_KAMPF) for (const x of b.e) { const p = f.pos[x.a]; if (x.t == c.E_TOT) { f.pos.splice(x.a, 1); if (p != null) f.z[p] = { a: api.D.gegner[x.b].id.startsWith('B_') ? 'riesig' : 'reif', g: api.D.gegner[x.b].id }; } else if (x.t == c.E_FLUCHT) f.pos.splice(x.a, 1); else if (x.t == c.E_HELFER) { f.pos.splice(x.a, 1); if (p != null) f.z[p] = { a: api.D.gegner[x.b].id == 'QUELLE' ? 'kompostauf' : 'huehner' }; } else if (x.t == c.E_TEILT || x.t == c.E_RUF) f.pos.push(nachbar(f, f.pos[0] ?? f.kam * SP + 1)); }
      if (s.phase == c.P_KAMPF) stelle(f, Array.from({ length: s.g_n }, (_, i) => s.g_art[i]), api.D); else if (!s.g_n || s.phase != c.P_WEG) f.pos = [];
      if (b.aufbruch) { ernte(f); f.korb = 0; f.kam = 0; } if (s.phase == c.P_WEG) schau(f, 3); else if (s.phase == c.P_LOHN || s.phase == c.P_BASIS) schau(f, 1); if (b.ende) f.krank = true;
    },
    nachholen(f, api, n) {
      const s = api.s, c = api.C, hier = Math.min(n, api.verlauf.filter(x => x.reise == s.reise).length), daheim = [c.P_BASIS, c.P_BEHALTEN].includes(s.phase);
      for (let i = 0; i < n; ++i) { const a = ['blume', 'sprenger', 'blume', 'kompost', 'kiste'][i % 5]; f.z[vorschlag(f, a)] = { a }; if (n - i <= hier) for (let j = 0; j < 1 + i % 2; ++j) if (daheim) ++f.korb; else f.z[vorschlag(f, 'saat')] = { a: 'reif', g: ['ANGREIFER', 'UHR', 'KLEIN', 'TEILER', 'GIFTER'][(i + j) % 5] }; }
      schau(f, 3); f.krank = s.phase == c.P_ENDE;
    },
    kampf(w, f) {
      const g = w.gegner(), h = w.gruppen(); if (f.pos.length != g.length) { f.pos = []; schau(f, Math.min(3, g.length)); stelle(f, g.map(x => x.art), w.D); } const nb = w.neben(), hf = w.hilfen(), n = w.s.energie, m = Math.max(3, n); if (!w.quer && (g.length == 4 || g.length == 5) && (hf.length || innerHeight < 700)) inReihe(f);
      return hud(w, true) + `<div class="mitte">${acker(w, f, { gegner: g })}<div class="kraft" aria-label="${w.d.ene}"><b>${n}</b>${Array.from({ length: Math.min(8, m) }, (_, i) => `<i class="${i < Math.min(8, m) - Math.min(8, n) ? 'leer' : ''}"></i>`).join('')}<small>${w.d.ene}</small></div></div>${schilder(w, g)}${hf.length ? `<div class="hilfe">${hf.map(x => `<span>${x.text}</span>`).join('')}</div>` : ''}` +

        `<div class="info${w.ichziel()}" data-ich><div>${w.info()}</div></div>${nb && !w.quer ? `<div class="nebenher">${nb}</div>` : ''}<section class="gurt n${Math.min(10, h.length)}" data-hand data-r="hand">${h.map(k => `<button class="fach${k.gew ? ' gew' : ''}" ${k.attr}><span class="wk"><b>${k.e}</b>${PIXEL.werkzeugBild(k.kid, k.st)}${k.mal > 1 ? `<i class="mal">${k.mal}×</i>` : ''}</span><b class="kn">${k.name}</b>${[...k.p.map(p => `<em>${p}</em>`), ...k.zeilen].map(z => `<span>${z}</span>`).join('')}</button>`).join('')}</section><footer>${w.quer ? nb : ''}${w.ende()}</footer>`;
    },
    wahl(w, f, m) {
      const daheim = m.art == 'basis' || m.behalten, was = o => ({ kampf: 'saat', tausch: 'kiste', karte: 'blume', besser: 'sprenger', fort: 'kompost', heilen: 'brunnen', ruhe: 'bank', regel: 'huette' })[o.art], bild = o => o.art == 'ziel' ? zielbild(o.nr, 3) : `<span class="obj${o.kid ? ' wz' : ''}">${o.kid ? PIXEL.werkzeugBild(o.kid, o.st) : m.art == 'deck' ? sym.kanne : o.art == 'kampf' ? saat(o) : sym[was(o) || 'kiste']}</span>`;
      return hud(w) + acker(w, f, { heim: daheim || m.start || m.art == 'ziel', morgen: m.start || m.art == 'ziel', offen: m.dazu && w.gegner() }) + (m.heim ? `<div class="hofbuch"><b>${w.E.satz('h_titel', { n: w.s.reise })}</b> ${w.E.kurzListe(m.heim).join(' ')}</div>` : '') + `<h2>${m.titel}</h2>${m.hinweis ? `<p class="hin">${m.hinweis}</p>` : ''}<section class="liste l-${m.art}" data-r="${m.art}">${m.vorhaben ? `<div class="zielkarte">${zielbild(m.ziel, m.teil < .4 ? 1 : 2)}${m.vorhaben}</div>` : ''}${m.opt.map(o => w.opt(o, bild)).join('')}</section><footer>${w.knoepfe(m)}</footer>`;
    },
    titelbild: (w, f) => acker(w, f, { heim: true, morgen: true }),
    ende(w, f, m) { return hud(w) + (m.sieg ? `<div class="sieg">${zielbild(m.ziel, 3)}</div>` : acker(w, f)) + `<h2>${m.titel}</h2><section class="liste l-ende" data-r="ende">${m.epilog}<ul>${m.fakten.map(x => `<li>${x}</li>`).join('')}</ul>${m.kurven}</section><footer>${w.knoepfe(m)}</footer>`; },
    zieh(w, f, i, el) {                                      /* Hingestelltes lässt sich außerhalb des Pflegens jederzeit umsetzen */
      el.classList.add('zieht'); el.closest('.acker').classList.add('umbau'); const bild = PIXEL.ding(f.z[i].a), c = document.createElement('canvas'); c.width = bild.width; c.height = bild.height; c.getContext('2d').drawImage(bild, 0, 0); el.append(c); HOF.ohne(+i); let x1 = 0, y1 = 0; return { bewegt(dx, dy, x, y) { el.style.transform = `translate(${dx}px,${dy}px) scale(1)`; x1 = x; y1 = y; }, los() { const a = [...w.api.ort.querySelectorAll('.slot')], n = a.findIndex(s => { const r = s.getBoundingClientRect(); return x1 >= r.x && x1 < r.right && y1 >= r.y && y1 < r.bottom; }); if (n < 0) return; const k = ab(w.ui.kam1) + n; if (!f.z[k]) { f.z[k] = f.z[i]; delete f.z[i]; } } };
    },
    nachher(w, f, e) {
      const a = w.api.ort.querySelector('.acker'); if (!a) { w.ui.kam0 = null; return; } const s = w.s, C = w.C, l = a.dataset.lage, heim = l != 'feld', von = f.kam, kampf = s.phase == C.P_KAMPF || s.phase == C.P_WEG && s.g_n > 0 && f.pos.length == s.g_n, reif = l == 'heim' ? pflanzen(f).map(i => ({ i, ...f.z[i] })) : [];
      if (reif.length) { ernte(f); w.api.flavorSichern(); a.querySelectorAll('.frucht').forEach(x => x.remove()); }      /* die Ernte kommt von selbst herein */
      const wl = getComputedStyle(a.querySelector('.welle')); HOF.zeige(a, { t: a.querySelector('.slot').offsetWidth, rand: parseFloat(wl.getPropertyValue('--rand0')), kam: w.ui.kam1, von, z: f.z, heim, morgen: l == 'morgen', ernte: reif, koerbe: f.korb, krank: s.phase == C.P_ENDE, markt: s.phase == C.P_TAUSCH, saison: (s.reise - 1) % 4, stress: s.stress, spaet: s.phase == C.P_KAMPF ? Math.min(.5, (s.runde - 1) * .11) : 0,
        gegner: kampf ? w.gegner().map(g => ({ i: f.pos[g.i], id: g.id, boss: g.boss, teil: g.teil, max: g.max, gift: g.gift, rue: g.rue, wert: s.g_x[g.i], kippt: g.kippt ? zahl(g.kippt) : 0 })) : null, helfer: kampf ? w.hilfen().map(h => h.id) : [] }, e, C);
      if (w.ui.kam0 != null && w.ui.kam0 != w.ui.kam1 && !REGIE.ruhig()) a.querySelectorAll('.pflock').forEach(x => x.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], 900)); w.ui.kam0 = w.ui.kam1;
    },
  });
})();

