/* Der Kern im Browser. Skins bekommen ein Spiel-Objekt: lesen (s.leben, s.g_leben[i] …), handeln (tu), versuchen (versuche), Ereignisse. */
function kernLaden(bytes, D) {
  const w = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports, C = D.c;
  const sicht = (zeiger) => {                              /* Zustand als Objekt: Felder der Länge 1 als Zahl, sonst als Reihe */
    const o = {}, m = () => new Int16Array(w.memory.buffer, zeiger, D.groesse);
    for (const n in D.felder) { const [p, a] = D.felder[n]; Object.defineProperty(o, n, { enumerable: true, get: a == 1 ? () => m()[p] : () => m().subarray(p, p + a) }); }
    return o;
  };
  const ereignisse = () => { const n = w.b_ezahl(), a = [0, 1, 2, 3].map(i => new Int16Array(w.memory.buffer, w.b_ereignis(i), n)); return Array.from({ length: n }, (_, i) => ({ t: a[0][i], a: a[1][i], b: a[2][i], c: a[3][i] })); };
  const ganz = (...x) => { if (!x.every(Number.isInteger)) throw new Error('Zug mit ungültigem Wert: ' + x); };   /* der Kern läse NaN still als 0 */
  const roh = z => new Int16Array(w.memory.buffer, z, D.groesse);
  const s = sicht(w.b_zustand()), p = sicht(w.b_probe());
  return {
    D, C, s, p,
    neu(a, b) { w.b_neu(a, b); },
    tu(was, a = 0, b = 0) { ganz(was, a, b); return w.b_tu(was, a, b) ? ereignisse() : null; },
    versuche(was, a = 0, b = 0) { ganz(was, a, b); return w.b_versuche(was, a, b) ? { danach: p, e: ereignisse() } : null; },
    darf: h => !!w.b_darf(h), zielt: k => !!w.b_zielt(k), stark: n => w.b_stark(n), 
    /* wirkliche Werte einer Handkarte samt aller Regeln und Boni: w[i] je Wirkung aus D.karten[k].w, dazu, was Regeln beim Ausspielen noch drauflegen */
    jetzt(h, z = 0) { w.b_jetzt(h, z); const a = new Int16Array(w.memory.buffer, w.b_jetzt_w(), 3), b = new Int16Array(w.memory.buffer, w.b_jetzt_z(), 4); return { w: Array.from(a), rue: b[0], zieh: b[1], ene: b[2], alle: b[3] }; },
    dazu: () => !!w.b_dazu(), um: () => w.b_um(), passt: i => !!w.b_passt(i), wegbeute: i => w.b_wegbeute(i),   /* um: 1 = umkehren geht, 2 = Friedliches zurücklassen und heimgehen */
    baubar: k => !!w.b_baubar(k), greifbar: g => !!w.b_greifbar(g), portion: () => [0, 1, 2, 3].map(i => w.b_heim(i)),   /* portion: Leben, Preis, Stress, Preis der nächsten Portion zu Hause */
    angriff: (g, n) => w.b_angriff(g, n), plaetze: () => w.b_plaetze(),
    kampfstress: () => w.b_kampfstress(),                  /* Stress durch die Art zu kämpfen, wenn der Kampf jetzt gewonnen wäre; s.k_weh = Leben, das Gegner bisher genommen haben */
    sichern: () => Array.from(roh(w.b_zustand())), laden(a) { roh(w.b_zustand()).set(a); },
    mit: { start: w.b_mit_start, bis: w.b_mit_bis, zug: w.b_mit_zug, sicht: i => sicht(w.b_mit(i)), sichern: i => Array.from(roh(w.b_mit(i))) },
  };
}
