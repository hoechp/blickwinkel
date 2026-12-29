"""Prüft alle Skins im Browser: kennt jeder alle Kürzel, bleibt nichts undefiniert, ändert Umschalten im laufenden Spiel nichts, berühren Mitspieler die Partie nicht, hält der Spielstand?"""
import os, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; fehler = 0
def soll(name, ok, mehr=''):
    global fehler; fehler += not ok; print(('ok    ' if ok else 'FEHLT ') + name, mehr)
HELFER = """
window.R = 1; window.zuf = n => { R = (R * 48271) % 2147483647; return R % n; };
window.wild = () => { const s = api.s, C = api.C, K = api.K;                /* zufällig, aber zielstrebig genug, um alles zu sehen */
  if (s.phase == C.P_KAMPF) { if (!zuf(25) && api.zug(C.T_DAZU)) return true; if (!zuf(140) && api.zug(C.T_UMKEHR)) return true; if (!zuf(8)) schwach(); for (let v = 0; v < 6 && s.hand_n; ++v) { const i = zuf(s.hand_n); if (K.darf(i)) return api.zug(C.T_SPIEL, i, zuf(s.g_n)); } return api.zug(C.T_FERTIG); }
  if (s.phase == C.P_BEHALTEN) { if (s.beh_n < K.plaetze() && zuf(4)) return api.zug(C.T_KARTE, zuf(s.deck_n)); return api.zug(C.T_FERTIG); }
  if (s.phase == C.P_KARTE) return api.zug(C.T_KARTE, zuf(s.deck_n)) || api.zug(C.T_NICHTS);
  return api.zug(C.T_WAHL, zuf(5)) || (zuf(3) ? api.zug(C.T_WAHL, zuf(3)) : api.zug(C.T_NICHTS)) || api.zug(C.T_WAHL, 0) || api.zug(C.T_NICHTS); };
window.schwach = () => { const z = api.K.sichern(), p = api.D.felder.g_leben[0]; for (let i = 0; i < api.s.g_n; ++i) z[p + i] = 1; api.K.laden(z); };
window.faul = () => { const t = api.ort.innerText + api.ort.innerHTML.replace(/data:[^"')]+/g, '');   /* in Bilddaten steht zufällig auch einmal NaN */
  const m = t.match(/.{0,60}(undefined|NaN|\\[object|Infinity).{0,40}/); return m ? m[0] : ''; };
window.gestaerkt = () => { const z = api.K.sichern(), f = api.D.felder; z[f.leben[0]] = z[f.lebenmax[0]] = 9000; api.K.laden(z); };
"""
with browser.Seite(ordner=W + '/bau/web') as s:
    s.warte(.5); s.js(HELFER + "0"); s.js(open(W + '/skins/_vorlage/skin.js', encoding='utf-8').read() + ";rahmenZeichnen()")
    print('Skins:', s.js("SKINS.map(x=>x.id).join(', ')"))
    # 0 jeder Kernwert, den die Oberfläche benutzt, kommt auch bei ihr an (ZU_BAU fehlte bis 29.12.2026: Deckung fürs Schiff ging still an den Spieler)
    import re, glob; kennt = set(s.js("Object.keys(api.C)")); soll('Oberfläche kennt jeden Kernwert', not (l := sorted({f'{os.path.basename(d)}: {n}' for d in glob.glob(W + '/skins/**/*.js', recursive=True) for n in re.findall(r'\b[Cc]\.([A-Z][A-Z0-9_]+)\b', open(d, encoding='utf-8').read()) if n not in kennt})), l)
    # 1 Texte: jedes Kürzel aus werte.py
    soll('jedes Kürzel hat Text', not (l := s.js("""(()=>{const l=[],D=api.D,p=(n,x)=>{if(typeof x!='string'||/undefined|NaN/.test(x))l.push(n)};
      for(const k of SKINS)if(k.texte){const T=k.texte;D.karten.forEach(c=>{p(k.id+' Bauart '+c.art,T.bauart[c.art]);c.w.forEach(([o,n,m])=>[0,1,2].forEach(i=>p(k.id+' Wirkung '+o,T.wirkung(o,n[i],m[i]))))});D.regeln.forEach(r=>p(k.id+' Regel '+r.id,T.regel(r.id,r.n)));
      D.gegner.forEach(g=>{p(k.id+' Gegner '+g.id,T.gegner[g.id]);g.muster.forEach(z=>z.forEach(([o,n,m])=>p(k.id+' Absicht '+o,T.schritt(o,n,m,1))));T.eigenarten(g,x=>x).forEach((x,i)=>p(k.id+' Eigenheit '+g.id+i,x))});
      D.kaempfe.forEach(x=>p(k.id+' Rang',T.rang[x.rang]));D.tausch.forEach(t=>t.forEach(([a,n,b,m])=>{p(k.id+' gib '+a,T.gib[a]&&T.gib[a](n));p(k.id+' bekomme '+b,T.bekomme[b]&&T.bekomme[b](m))}))}return [...new Set(l)].join(', ')})()""")), l)
    # 2 zwei gleiche Partien, eine mit ständigem Umschalten und fünf Mitspielern
    LAUF = """(mitbots, wechseln, n) => { R = 4711; api.erster = false; api.neu([321, 99], mitbots); gestaerkt(); const spur = [], ph = new Set(), sk = new Set(), ge = new Set(); let faules = '', anders = 0;
      for (let i = 0; i < n && api.s.phase != api.C.P_ENDE; ++i) { wild(); ph.add(api.s.phase); if (api.s.phase == api.C.P_KAMPF) ge.add(api.s.k_id);
        if (wechseln && i % 3 == 0) { const v = api.K.sichern().join(); skinWechsel(SKINS[(SKINS.indexOf(aktiv) + 1) % SKINS.length]); sk.add(aktiv.id); if (api.K.sichern().join() != v) ++anders; }
        faules = faules || faul(); if (i % 50 == 0) spur.push(api.K.sichern().join()); }
      spur.push(api.K.sichern().join()); return { spur: spur.join('|'), ph: ph.size, sk: sk.size, ge: ge.size, faules, anders, b: api.s.begeg, r: api.s.reise }; }"""
    a = s.js(f"({LAUF})([], false, 4000)"); b = s.js(f"({LAUF})([6, 6, 1, 2, 5], true, 4000)")
    soll('nichts undefiniert zu sehen', not a['faules'] and not b['faules'], a['faules'] or b['faules'])
    soll('Umschalten ändert den Zustand nie', b['anders'] == 0 and b['sk'] > 1, f"{b['sk']} Skins, {b['b']} Begegnungen, {b['r']} Reisen, {b['ge']} verschiedene Kämpfe, {b['ph']} Phasen")
    soll('Partie mit Mitspielern und Umschalten = Partie ohne', a['spur'] == b['spur'])
    soll('größter Schaden: Endstand = Spitze der Kurve', s.js("api.s.maxrunde>0&&api.s.maxrunde==Math.max(...api.verlauf.map(x=>x.spitze||0))"), s.js("[api.s.maxrunde,Math.max(...api.verlauf.map(x=>x.spitze||0))].join(' = ')"))
    # 3 Mitspieler kommen an
    s.js("api.neu([5, 6], [1, 5, 6]); for(let i=0;i<60;++i) wild()"); s.warte(4); m1 = s.js("JSON.stringify(api.mit.map(x=>[x.begeg,x.leben,x.stress,x.reise]))+api.s.begeg")
    s.js("R=1;api.neu([5, 6], [1, 5, 6]);const zz=api.s.begeg;0"); s.warte(1); soll('Mitspieler rechnen mit', s.js("api.mit.length") == 3 and 'null' not in m1, m1)
    # 4 Spielstand überlebt das Neuladen
    s.js("skinWechsel(SKINS[0]); for(let i=0;i<40;++i) wild(); sichern()"); v = s.js("api.K.sichern().join()"); s.neu(); s.warte(1); soll('Spielstand nach dem Neuladen gleich', s.js("api.K.sichern().join()") == v)
    m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:3])
sys.exit(fehler > 0)
