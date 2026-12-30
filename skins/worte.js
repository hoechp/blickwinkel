/* Sprache einer Ansicht aus worte.txt: s(Schlüssel, Werte) füllt ein, der Rest übersetzt Kürzel des Kerns. Jede Funktion muss jedes Kürzel kennen (test/skins.py prüft das). 0 Kern (Transparent), 1 Rot, 2 Grün, 3 Gelb, 4 Blau */
const sprache = nr => {
  const d = WORTE[nr], s = (k, x = {}) => { if (d[k] === undefined) throw new Error('Wort fehlt: ' + k); return d[k].replace(/\{(\w+)\}/g, (_, q) => x[q]); };
  const zeiten = d.tageszeit && d.tageszeit.split(',');
  const T = { d, s, st: [0, 1, 2].map(i => d['st' + i]),
    /* Ort auf dem Weg; Blau nennt statt der Tiefe die Tageszeit */
    ort: n => zeiten ? zeiten[Math.max(n, 1) - 1] || `${d.nachts} (${n}.)` : s('ort', { n }),
    name: (id, kampf) => T.gegner[id == 'KLEIN' && kampf && kampf.some(g => DATEN.gegner[g].id == 'B_RUFER') ? 'KLEIN_RUF' : id] };
  /* Name einer Karte in dieser Welt; Blau wird mit jeder Stufe sicherer. Transparent hat keine Namen. */
  T.karte = (id, st) => { const n = KARTENNAMEN[nr][id]; if (!n) return ''; const l = n.split(' / '); return l[Math.min(st, l.length - 1)]; };
  T.bauart = d.bauarten.split(','); T.rang = d.rang.split(',');
  T.gegner = Object.fromEntries([...DATEN.gegner.map(g => g.id), 'KLEIN_RUF'].map(k => [k, d[k]]));
  T.wirkung = (op, n, m) => op == 'ZIEH' ? n ? s(n == 1 ? 'ZIEH1' : op, { n }) : '' : s(op == 'SCH' && m > 1 ? 'SCH_M' : d[op + '%'] && n != 100 || !d[op] ? op + '%' : op, { n, m });
  T.regel = (id, n) => s('r_' + id, { n });
  T.schritt = (op, n, m, w) => s(op == 'ANG' && m > 1 ? 's_ANG_M' : 's_' + op, { n, m, w, g: op == 'RUF' ? d.KLEIN_RUF : '' });
  T.eigen = (k, n, w, e = 1) => s('e_' + k, { n, w, e, k: n + 1 });
  /* alle Eigenarten eines Gegenübers als Sätze; f rechnet Werte auf die jetzige Schwere um */
  T.eigenarten = (x, f) => Object.entries(x.eigen).map(([k, n]) => k == 'GUT' ? '' : k == 'HILFT' ? s('e_HILFT' + x.eigen.GUT, { n, w: f(n), r: DATEN.grund.HILFE_RUNDEN }) : k == 'BAUT' ? s('e_BAUT', { g: T.gegner[DATEN.gegner[n].id], n: DATEN.gegner[n].eigen.ENTSPANNT }) : T.eigen(k, n, f(n), f(1))).filter(Boolean);
  T.gib = Object.fromEntries(['LEBEN', 'STRESS', 'BEUTE'].map(k => [k, n => s('gib_' + k, { n })]));
  T.bekomme = Object.fromEntries(['LEBEN', 'STRESS', 'BEUTE', 'UPGRADE', 'ENTSORGEN', 'KOPIE', 'KARTE'].map(k => [k, n => s('bek_' + (k == 'ENTSORGEN' && n == 1 ? 'ENTSORGEN1' : k), { n, st: T.st[n] })]));
  /* Wirkung mit dem wirklichen Wert w; ziel: false, wenn der Wert vom noch offenen Ziel abhängt */
  T.jetzt = (op, n, m, w, ziel) => {
    const t = T.wirkung(op, n, m);
    if (['SCH', 'SCHA', 'RUE'].includes(op)) return w == n ? { t } : { t: T.wirkung(op, w, m), statt: n };
    if (['GIFT_MAL', 'GIFT_JETZT', 'RUE_GIFT'].includes(op) && !ziel) return { t };
    return /^SCH_|^RUE_|^GIFT_MAL/.test(op) ? { t, ist: w } : op == 'GIFT_JETZT' ? { t, ist: s('g_ab', { n: w }) } : { t };
  };
  return T;
};
