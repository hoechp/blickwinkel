"""Erzählt echte Partien Schritt für Schritt in allen vier Welten, mit den Wörtern aus woerter.txt und den Sätzen aus saetze.txt.
python3 entwurf/erzaehler.py <Ordner>   schreibt je Lauf und Welt einen Text und meldet, welche Sätze nie vorkamen."""
import collections, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H]; import mitschrift as M, erzeuge, werte as W
WELT = ['Rot', 'Grün', 'Gelb', 'Blau']; lies = lambda n: [z.rstrip('\n').split('|') for z in open(H + '/' + n, encoding='utf-8') if z.strip() and z[0] != '#']
SATZ = {f[0]: f[1:] for f in lies('saetze.txt')}; WORT = {}
teil = ''
for z in open(H + '/woerter.txt', encoding='utf-8'):
    if z.startswith('## '): teil = z[3:9]; continue
    f = z.rstrip('\n').split('|')
    if len(f) == 7 and f[0]: WORT[teil, f[0]] = [x.split('~')[0] for x in f[2:]]
KT, GT, RT = 'Karten', 'Was Ge', 'Dauerr'; KW = lambda k: WORT[('Karten' if (('Karten', k) in WORT) else KT), k]
K, R, G, OP, MO = erzeuge.KL, erzeuge.RL, erzeuge.GL, erzeuge.OPS, erzeuge.MOPS
NAMEN = dict(ANGREIFER='m Plünderer|f Tomate|m Gläubiger|f Frist', WACHSER='m Berserker|f Zucchini|m! Kriegsherr|f offen Rechnung', PANZER='m Schildträger|m Kaktus|m Bedenkenträger|» Ausreden', GIFTER='f Spinne|m Kohl|m Geldverleiher|» zu viel Kaffee',
 STRESSER='m Fackellöscher|f Pusteblume|n Klatschmaul|» ständig am Handy', KLEIN='f Ratte|n Radieschen|m Krämer|m Kleinkram', KLEIN_GIFT='m Skorpion|f Kapuzinerkresse|m Pfandleiher|» nur eine Zigarette', TEILER='m Schleim|f Erdbeere|f Erbengemeinschaft|f Unordnung', TEIL='m klein Schleim|m Ableger|m! Miterbe|m Haufen',
 STACHEL='f Stachelbestie|f Brombeere|m Feilscher|n Grübeln', UHR='m Oger|m Mais|m Unterhändler|n aufgeschoben Ding', HELFER='m! Schamane|f Sonnenblume|m Berater|f alt Gewohnheit', ZAEHER='n Steinwesen|m Spargel|m! bevollmächtigt Bote|f Faulheit', ZAEHLER='m blind Jäger|f Mimose|m misstrauisch Rat|» zu viel auf einmal',
 BRECHER='m Axtkämpfer|m Reis|m Rechnungsprüfer|m schlecht Schlaf', DIEB='m Dieb|f Kirsche|m Hochstapler|n endlos Scrollen', RAECHER='m Wolf|f Kletterrose|m treu Vetter|n schlecht Gewissen', B_WACHS='m Dämon|m Riesenkürbis|m! Kriegsfürst|» Schulden', B_RUFER='m Totenbeschwörer|f wuchernd Minze|m Reichstag|» alles kommt zusammen',
 B_UHR='m! Riese|f Königin der Nacht|m Kardinal|» jahrelang aufgeschoben', B_STRESS='f Schattenkönigin|f Titanwurz|n Konkurrenzhaus|» völlig überarbeitet', B_SPIEGEL='m Doppelgänger|f Riesen-Venusfalle|m Kaiser|» Selbstzweifel')
ART = dict(m=('der', 'den', 'dem'), f=('die', 'die', 'der'), n=('das', 'das', 'dem'), p=('die', 'die', 'den')); benutzt = collections.Counter(); alle_saetze = [collections.OrderedDict() for _ in range(4)]
NEU = {(f[0], WELT.index(f[1])): f[2] for f in lies('saetze_neu.txt')}; neu_an = [False]; ruf_an = [False]
NAMEN_NEU = {('ZAEHER', 0): 'n Baumwesen', ('B_RUFER', 0): 'm Rattenkönig', ('STACHEL', 1): 'm Rhabarber', ('HELFER', 1): 'f Winde', ('ANGREIFER', 2): 'm Steuereintreiber', ('GIFTER', 2): 'm Zöllner', ('KLEIN_GIFT', 2): 'm Torwächter', ('B_RUFER', 2): 'm Zunftmeister',
 ('PANZER', 3): 'm inner Schweinehund', ('GIFTER', 3): 'm Kaffee', ('STRESSER', 3): 'f Handysucht', ('KLEIN_GIFT', 3): 'f Zigarette', ('ZAEHLER', 3): 'm voll Terminkalender', ('B_WACHS', 3): 'm Schuldenberg', ('B_RUFER', 3): 'f Pechsträhne', ('B_UHR', 3): 'f Altlast', ('B_STRESS', 3): 'f Überlastung', ('B_SPIEGEL', 3): 'm Selbstzweifel'}
TAUSCHE = [[('Panzer', 'Abwehr')], [('fehlender Boden', 'erschöpfter Boden'), ('Schatten: allen fehlt', 'umschlingt alles: allen fehlt')], [('Wucher', 'Abgabe')], [('deiner Ruhe', 'deinem Abstand'), ('deine Ruhe', 'dein Abstand'), ('jede Ruhe', 'jeder Abstand'), ('raubt dir die Ruhe', 'rückt dir auf die Pelle'), ('Ruhe strahlt aus', 'Distanz'), ('innere Ruhe', 'innere Gelassenheit'), ('Ruhe', 'Abstand'), ('Routine', 'Plan')]]
def anders(x, i):
    if neu_an[0] and isinstance(x, str):
        for q, r in TAUSCHE[i]: x = x.replace(q, r)
    return x
def name(art, w, nr=''):
    s = NAMEN[G[art]].split('|')[w]
    if neu_an[0]: s = NAMEN_NEU.get((G[art], w), s); s = 'f klein Minze' if ruf_an[0] and w == 1 and G[art] == 'KLEIN' else s
    g, _, rest = s.partition(' ')
    if g == '»': q = f'„{rest}“' + nr; return q, q, q, 'es', rest
    schwach = g.endswith('!'); g = g[0]; t = rest.split(' '); adj = t[0] if t[0][0].islower() else ''; nomen = ' '.join(t[1:] if adj else t); o = []
    for c in range(3):
        e = 'en' if c == 2 or g == 'p' or (c == 1 and g == 'm') else 'e'; n = nomen + (('n' if nomen.endswith(('e', 'r')) else 'en') if schwach and c else '')
        if g == 'p' and c == 2 and not n.endswith('n'): n += 'n'
        o.append(f'{ART[g][c]} ' + (adj + e + ' ' if adj else '') + n + nr)
    return (*o, dict(m='er', f='sie', n='es', p='sie')[g], (adj + (dict(m='er', f='e', n='es', p='e')[g]) + ' ' if adj else '') + nomen + nr)
def setze(muster, zahlen):
    """Zahlen des Beispiels der Reihe nach durch die wirklichen ersetzen"""
    kern, texte = muster[0], muster[1:]; bsp = re.findall(r'\d+', kern); o = []
    for t in texte:
        p = 0; a = ''
        for b, n in zip(bsp, zahlen):
            m = re.compile(r'(?<!\d)' + b + r'(?!\d)').search(t, p)
            if m: a += t[p:m.start()] + str(n); p = m.end()
        o.append(a + t[p:])
    return o
def kartentext(k, st):
    c = W.KARTEN[K[k]]; v = lambda x: x[st] if isinstance(x, (tuple, list)) else x; l = [[] for _ in range(4)]
    for w in c['w']:
        n, m = v(w[1]), v(w[2]) if len(w) > 2 else 1
        if not n and w[0] == 'ZIEH': continue
        t = setze(WORT[KT, 'SCH_M'], [n, m]) if m > 1 else setze(WORT[KT, w[0]], [n])
        for i in range(4): l[i].append(t[i])
    return ['„' + ', '.join(x) + '“' for x in l]
def zahl(n, w, was): return f'{n} ' + {'karte': (['Karte', 'Werkzeug', 'Person', 'Antwort'], ['Karten', 'Werkzeuge', 'Leute', 'Antworten']), 'stelle': (['Gegner', 'Beet', 'Gesandtschaft', 'Problem'], ['Kämpfe', 'Beete', 'Gesandtschaften', 'Probleme'])}[was][0 if n == 1 else 1][w]
class Lauf:
    kette = 0
    def __init__(s): s.k = []; s.lb = None; s.z = [[] for _ in range(4)]; s.ids = []; s.zaehl = collections.Counter()
    def sag(s, key, ein=1, pro=None, **w):
        benutzt[key] += 1; s.k.append(key)
        if key in ('k_leben', 'angriff', 'angriff_teil', 'giftdu', 'heil', 'b_LEBEN'):      # Lebenskette muss lückenlos aufgehen
            assert s.lb is None or s.lb == w['alt'], (key, s.lb, w); s.lb = w['neu']; Lauf.kette += 1
        for i in range(4):
            x = dict(w); x.update(pro(i) if pro else {}); satz = NEU.get((key, i), SATZ[key][i]) if neu_an[0] else SATZ[key][i]; t = satz.format(**{k: (v[i] if key == 'warum' and isinstance(v, list) else anders(v[i], i) if isinstance(v, list) else v) for k, v in x.items()}); t = re.sub(r'(^|[.:!] )([a-zäöü])', lambda m: m[1] + m[2].upper(), t) if key not in ('absicht', 'karte', 'l_upgrade') else t[0].upper() + t[1:]
            for q, r in (('Bei dem ', 'Beim '), ('bei dem ', 'beim '), ('Von dem ', 'Vom '), ('von dem ', 'vom '), ('dir fallen 1 Antworten ein', 'dir fällt 1 Antwort ein'), ('hole 1 Werkzeuge', 'hole 1 Werkzeug'), ('lass 1 Leute', 'lass 1 Person'), (' vom wollen', ' von dem wollen'), (' sind 1 geschafft', ' ist 1 geschafft'), ('nur 1 gehen', 'nur 1 geht'), (' 1 kommen durch', ' 1 kommt durch'), ('nur 1 aus dem', 'nur 1 aus dem'), ('. 1 davon kommen', '. 1 davon kommt')): t = t.replace(q, r)
            s.z[i].append('  ' * ein + t); alle_saetze[i].setdefault((key, re.sub(r'\d+', '#', t)), t)
    def reihe(s, snap):
        while len(s.ids) < snap['g_n'][0]: s.ids.append(None)
        for j in range(snap['g_n'][0]):
            art = snap['g_art'][j]
            if s.ids[j] is None or s.ids[j][0] != art: s.zaehl[art] += 1; s.ids[j] = (art, s.zaehl[art])
    def geg(s, snap, g):
        s.reihe(snap); art, nummer = s.ids[g]; nr = f' {nummer}' if s.zaehl[art] > 1 else ''
        def f(i):
            a = name(art, i, nr); return dict(g=a[0], G=a[0][0].upper() + a[0][1:], a=a[1], d=a[2], er=a[3])
        return f
    def absichten(s, z):
        mult = lambda n: int(0)
        for g in range(z['g_n'][0]):
            art = W.GEGNER[G[z['g_art'][g]]]; m = art['muster'][z['g_schritt'][g]]; l = [[] for _ in range(4)]
            for x in m:
                n = x[1] if not isinstance(x[1], str) else x[2]; st = s.stark(z, (n + z['g_wut'][g]) if x[0] == 'ANG' else n) if x[0] in ('ANG', 'RUE', 'RUEA', 'HEIL', 'GIFT') else n
                k = {'RUE': 'RUE_G', 'GIFT': 'GIFT_D'}.get(x[0], x[0]); mm = x[2] if len(x) > 2 and x[0] == 'ANG' else 1
                t = setze(WORT[GT, 'ANG_M'], [st, mm]) if mm > 1 else setze(WORT[GT, k], [st])
                for i in range(4): l[i].append(t[i])
            s.sag('absicht', 1, s.geg(z, g), t=[', '.join(x) for x in l])
    def stark(s, z, n): return int((n * M_MULT[min(z['stress'][0], 220)] + 50) // 100)
    def beginn(s, z):
        liste = []; s.ids = []; s.zaehl = collections.Counter(); s.reihe(z); ruf_an[0] = G.index('B_RUFER') in z['g_art'][:z['g_n'][0]]
        for i in range(4): liste.append(', '.join(SATZ['listeneintrag'][i].format(x=s.geg(z, g)(i)['g'], n=z['g_leben'][g]) for g in range(z['g_n'][0])))
        benutzt['listeneintrag'] += 1; s.sag('kampf', 0, liste=liste)
        if z['regel'][R.index('GIFT_START')]: s.sag('GIFT_START', 1, n=W.REGELN['GIFT_START'][1])
    def fehlt(s, n): return 'reif' if n <= 0 else f'fehlen noch {n} bis zur Reife'
    def ereignisse(s, d, vor):
        E = d['e']; op = tut = None; quelle = ''; gz = 0; i = 0; karte = None; letzte = vor; neu_runde = None; wut = 'wut'; ziehn = 0; hatte_def = 0; gifthier = 0
        def ziehraus():
            nonlocal ziehn
            if ziehn: s.sag('ziehen', 2, n=[zahl(ziehn, w, 'karte') for w in range(4)]); ziehn = 0
        for i, (t, a, b, c, z) in enumerate(E):
            if t != 9 and t != 25: ziehraus()
            if t == 1:
                k, st = z['deck_k'][a], z['deck_s'][a]; karte = (k, st, z); e = vor['energie'][0] - z['energie'][0]; s.sag('karte', 1, t=kartentext(k, st), e=e); quelle = 'karte'
            elif t == 12: s.sag('k_leben', 2, n=a, alt=z['leben'][0] + a, neu=z['leben'][0])
            elif t == 13 and a:
                if quelle == 'karte' and op is None: s.sag('k_stress', 2, n=a, alt=z['stress'][0] - a, neu=z['stress'][0])
                elif quelle == 'weg': s.sag('w_stress', 1, n=a)
                elif quelle == 'sieg': s.sag('s_mehr' if a > 0 else 's_weniger', 1, n=a if a > 0 else f'−{-a}', x=E[i - 1][1])
                elif quelle == 'gegner': s.sag('f_stress', 2, s.geg(z, tut), n=a)
                elif a < 0: s.sag('stress_ab', 2, alt=z['stress'][0] - a, neu=z['stress'][0])
                else: s.sag('k_stress', 2, n=a, alt=z['stress'][0] - a, neu=z['stress'][0])
            elif t == 101:
                op = OP[a - 1]; n, n0 = b, c; s.warum(op, n, n0, z, karte, E, i)
                if op == 'GIFT_JETZT': s.sag(op, 2)
                elif op in ('DOPP', 'STAERKE', 'FESTER', 'JEDE', 'ENE_N'): s.sag(op, 2, n=n)
            elif t == 102: s.sag('jede', 2, n=a)
            elif t == 103: s.sag('RUE_TRIFFT', 1, n=a)
            elif t == 104: s.sag('BLUT', 2)
            elif t == 105: s.sag('STRESS_ZIEH', 2)
            elif t == 106: s.sag('KETTE', 2, n=a)
            elif t == 107: s.sag('NACH_KAMPF', 1)
            elif t == 108: s.sag('RUE_STRESS', 1)
            elif t == 109: gifthier = 1; s.sag('erbe', 2, s.geg(z, a), n=b)
            elif t in (110, 111, 112): wut = {110: 'wut_RACHE', 111: 'wut_KARTEN', 112: 'wut_GEDULD'}[t]
            elif t == 115: s.sag('limit', 3, s.geg(z, a), x=b, n=max(0, c))
            elif t == 116: quelle = 'sieg'
            elif t == 2:
                gift = i and E[i - 1][0] == 5; neu = max(0, z['g_leben'][a]); alt = z['g_leben'][a] + b
                if gift: s.sag('giftwirkt', 1 if quelle != 'karte' else 3, s.geg(z, a), n=b, alt=alt, neu=neu, fehlt=s.fehlt(neu), trotz=[NEU.get(('trotz', w), SATZ['trotz'][w]) if neu_an[0] else SATZ['trotz'][w] for w in range(4)] if z['g_rue'][a] else ''); benutzt['trotz'] += bool(z['g_rue'][a])
                else: s.sag('treffer' if not c else 'treffer_teil' if b else 'treffer_null', 3 if quelle == 'karte' else 2, s.geg(z, a), n=b, r=c, ges=b + c, alt=alt, neu=neu, fehlt=s.fehlt(neu))
            elif t == 26: tut = a; quelle0 = quelle; s.sag('dornen', 3, s.geg(z, a)); tut = a
            elif t == 114: tut = a; (c > b) and s.sag('laehmt', 2, s.geg(z, a), x=c - b)
            elif t == 14:
                n = a - b; alt = E[i][4]['leben'][0]; s.sag('angriff' if not b else 'angriff_teil' if n else 'angriff_null', 3 if quelle == 'karte' else 2, s.geg(z, tut), ges=a, r=b, n=n, alt=alt, neu=max(0, alt - n), rest=z['ruestung'][0])
            elif t == 100:
                quelle = 'gegner'; tut = a; op = MO[b - 1]
                if op in ('RUEA', 'HEIL', 'WARTE'): s.sag(op, 2, s.geg(z, a))
                if op == 'BRECH': bz = z['ruestung'][0]
                if op == 'RUF': s.sag('RUF', 2, s.geg(z, a), t=[' und '.join([name(G.index('KLEIN'), w)[4]] * min(2, 4 - z['g_n'][0])) or 'niemand passt mehr hinein' for w in range(4)])
            elif t == 113: b and s.sag('f_heil', 3, s.geg(z, a), n=b, alt=z['g_leben'][a] - b, neu=z['g_leben'][a], fehlt=s.fehlt(z['g_leben'][a]))
            elif t == 3: s.sag('f_rue', 2, s.geg(z, a), n=b, neu=z['g_rue'][a])
            elif t == 4:
                if gifthier: gifthier = 0
                elif c: s.sag('GIFT_MAL', 2, s.geg(z, a), alt=E[i - 1][4]['g_gift'][a], neu=b)
                else: s.sag('gift', 2, s.geg(z, a), n=b, neu=z['g_gift'][a])
            elif t == 6:
                s.sag('tot', 1 if quelle != 'karte' else 2, s.geg(z, a)); s.ids.pop(a)
            elif t == 7: s.sag('teilt', 2, s.geg(z, a), n=z['g_leben'][a])
            elif t == 8:
                if b: s.sag('RUE_MAL', 2, alt=E[i - 1][4]['ruestung'][0], neu=a)
                else: s.sag('rue', 2, n=a, neu=z['ruestung'][0])
            elif t == 9: ziehn += not any(x[0] == 21 for x in E[:i]) and 'kampf' not in d and d['zug'][0] == 5
            elif t == 25: ziehraus(); s.sag('misch', 1)
            elif t == 10: s.sag('ene', 2, n=a, neu=z['energie'][0])
            elif t == 11: s.sag('heil', 2, n=a, alt=z['leben'][0] - a, neu=z['leben'][0])
            elif t == 15: s.sag('f_gift', 2, s.geg(z, tut), n=a, neu=z['gift'][0])
            elif t == 24: s.sag('giftdu', 1, n=a, alt=z['leben'][0], neu=max(0, z['leben'][0] - a))
            elif t == 16: s.sag(wut, 2, s.geg(z, a), n=b); wut = 'wut'
            elif t == 18: b and s.sag('klau', 2, s.geg(z, a), n=b)
            elif t == 19: s.sag('flucht', 2, s.geg(z, a), n=b); s.ids.pop(a); s.floh = z['g_n'][0] == 1
            elif t == 20: bz and s.sag('brech', 2, s.geg(z, a), n=bz)
            elif t == 23:
                if op == 'TOT_BEUTE' and quelle == 'karte' and E[i - 1][0] == 101: s.sag('TOT_BEUTE', 2, n=a)
                else: s.sag('beutezurueck', 2, n=a)
            elif t == 21:
                r0 = E[i - 1][4]['ruestung'][0] if i else 0
                if t == 21 and i:
                    if z['regel'][R.index('RUE_BLEIBT')]: r0 and s.sag('RUE_BLEIBT', 1, n=r0)
                    else:
                        r0 = s.rest_ruestung(E[:i], vor); r0 and s.sag('verfall', 1, n=r0)
                quelle = 'runde'; neu_runde = z
            elif t == 22: s.sag('sieg_flucht' if getattr(s, 'floh', 0) else 'sieg', 0, n=a); s.floh = 0; quelle = 'sieg'
        ende = d['nach']
        if neu_runde: ziehn = 0; s.sag('runde', 0, k=ende['runde'][0], n=ende['energie'][0], h=ende['hand_n'][0]); s.absichten(ende)
        ziehraus()
        if ende['phase'][0] == 8: s.sag('ende', 0)
    def rest_ruestung(s, E, vor):
        r = E[-1][4]['ruestung'][0] if E else vor['ruestung'][0]; return r
    def warum(s, op, n, n0, z, karte, E, i):
        x = {'SCH_RUE': z['ruestung'][0], 'SCH_KART': z['karten'][0], 'SCH_FEHL': z['lebenmax'][0] - z['leben'][0], 'SCH_STR': z['stress'][0], 'RUE_STR': z['stress'][0], 'SCH_DECK': z['deck_n'][0]}; v = s.vor
        ene = v['energie'][0]; gr = [[] for _ in range(4)]; roh = n0
        if op.startswith('SCH'):
            m = {'SCH': n0, 'SCHA': n0, 'SCH_RUE': z['ruestung'][0] * n0 // 100, 'SCH_KART': n0 * z['karten'][0], 'SCH_FEHL': (z['lebenmax'][0] - z['leben'][0]) * n0 // 100, 'SCH_STR': z['stress'][0] * n0 // 100, 'SCH_ENE': n0 * ene, 'SCH_DECK': max(0, n0 - z['deck_n'][0])}[op]; roh = m
            hat = lambda r: z['regel'][R.index(r)]; wert = lambda r: W.REGELN[r][1]
            for key, w in (('w_staerke', z['staerke'][0]), ('w_WUNDE', hat('WUNDE') and (z['lebenmax'][0] - z['leben'][0]) // wert('WUNDE')), ('w_STRESS_SCH', hat('STRESS_SCH') and z['stress'][0] // wert('STRESS_SCH')), ('w_KETTE_SCH', hat('KETTE_SCH') and (z['karten'][0] - 1) * wert('KETTE_SCH')), ('w_dopp', z['dopp'][0] if z['dopp'][0] > 1 else 0), ('w_ERSTER', hat('ERSTER') and not z['erster'][0])):
                if w: benutzt[key] += 1; [gr[j].append((NEU.get((key, j), SATZ[key][j]) if neu_an[0] else SATZ[key][j]).format(x=w)) for j in range(4)]
            if op not in ('SCH', 'SCHA'): s.sag(op, 2, n=roh, x=x.get(op, ene))
        elif op in ('RUE', 'RUE_ENE', 'RUE_STR', 'RUE_GIFT'):
            f = z['fester'][0]; roh = n - f
            if op != 'RUE': s.sag(op, 2, s.geg(z, s.ziel) if op == 'RUE_GIFT' else None, n=roh, x=x.get(op, z['g_gift'][s.ziel] if op == 'RUE_GIFT' else ene))
            if f: benutzt['w_fester'] += 1; [gr[j].append(SATZ['w_fester'][j].format(x=f)) for j in range(4)]
        if gr[0]: s.sag('warum', 2, n0=roh, n=n, t=[' und '.join(q) for q in gr])
    def wegtext(s, z, j):
        if z['w_art'][j] == 1: benutzt['w_tausch'] += 1; return list(SATZ['w_tausch'])
        return [' und '.join(name(G.index(x), w)[4] for x in W.KAEMPFE[z['w_id'][j]][1]) for w in range(4)]
    def schritt(s, d):
        if 'start' in d: return
        if 'kampf' in d: s.vor = d['nach']; z = d['nach']; s.beginn(z); s.ereignisse(d, z); return
        v, n = d['vor'], d['nach']; w, a, b = d['zug']; ph = v['phase'][0]; s.vor = v; s.lb = None if ph == 5 or (ph == 6 and a >= 2) else s.lb; s.ziel = b if ph == 3 else 0
        if ph == 3:
            if w == 6: s.sag('rundenende', 0)
            if w == 5 and not W.KARTEN[K[v['deck_k'][v['hand'][a]]]].get('ziel') and b >= v['g_n'][0]: s.ziel = 0
            s.ereignisse(d, v)
        elif ph == 2:
            if v['w_art'][a] == 2: s.sag('umkehren', 0, n=[zahl(n['rueck'][0], q, 'stelle') for q in range(4)] if n['rueck'][0] else ['keine Kämpfe', 'keine Beete', 'keine Gesandtschaften', 'keine Probleme'])
            else:
                r = v['rueck'][0] > 0; s.sag('rueckweg' if r else 'weg', 0, k=[v['r_tiefe'][0]] * 3 + [v['r_tiefe'][0] + 7] if r else [v['tiefe'][0] + 1] * 3 + [v['tiefe'][0] + 7], t=s.wegtext(v, a))
                st = v['w_stress'][a]
                if st: s.sag('w_stress', 1, n=st)
                d = dict(d, e=[x for x in d['e'] if x[0] != 13])
                if n['phase'][0] == 3: s.beginn(n); s.ereignisse(d, n)
        elif ph == 1:
            if w == 2: s.sag('nichts', 0)
            elif v['b_art'][a] == 0: s.sag('start' if v['anlass'][0] == 0 else 'l_karte', 0, t=kartentext(v['b_k'][a], v['b_s'][a]))
        elif ph == 4:
            if w == 2: s.sag('nichts', 0)
            else:
                k, st = v['deck_k'][a], v['deck_s'][a]; key = ['', 'l_upgrade', 'l_entsorgen', 'l_kopie'][v['zweck'][0]]; s.sag(key, 0, t0=kartentext(k, st), t=kartentext(k, min(2, st + (key == 'l_upgrade'))))
        elif ph == 5:
            if w == 2: s.sag('nichts', 0)
            else:
                g, m, be, q = W.TAUSCH[v['t_id'][0]][a]; s.sag('t_' + g, 0, n=m)
                if be == 'LEBEN': s.sag('heil', 1, n=n['leben'][0] - v['leben'][0], alt=v['leben'][0], neu=n['leben'][0])
                elif be == 'STRESS': s.sag('stress_ab', 1, alt=v['stress'][0], neu=n['stress'][0])
                elif be == 'BEUTE': s.sag('tb_BEUTE', 1, n=q)
        elif ph == 6 and w == 1:
            be = v['beute'][0]
            if a == 0: s.sag('b_LEBEN', 0, b=be, n=n['leben'][0] - v['leben'][0], alt=v['leben'][0], neu=n['leben'][0])
            elif a == 1: s.sag('b_STRESS', 0, b=be, alt=v['stress'][0], neu=n['stress'][0])
            else: r = n['kauf'][0]; pr = W.REGELN[R[r]][0] * W.GRUND['PREIS'] // 100; s.sag('b_REGEL', 0, n=pr, t=['„' + x + '“' for x in WORT[RT, R[r]][1:]]); be - pr > 0 and s.sag('rest_beute', 1, n=be - pr)
        elif ph == 7 and w == 6:
            t = [kartentext(v['deck_k'][i], v['deck_s'][i]) for i in range(v['deck_n'][0]) if v['behalten'][i]]; s.sag('behalten', 0, t=[', '.join(x[q] for x in t) or 'nichts' for q in range(4)]); s.sag('aufbruch', 0, alt=v['stress'][0], neu=n['stress'][0])
        if n['phase'][0] == 6 and ph != 6: s.sag('heimkehr', 0)
h = open(H + '/../bau/gen/werte.h').read(); M_MULT = [int(x) for x in re.search(r'MULT\[[^\]]*\]\s*=\s*\{([^}]*)\}', h)[1].split(',')]
def deck(t): return ','.join(f'{K.index(x.split("/")[0])}/{x.split("/")[1] if "/" in x else 0}' for x in t.split())
def regeln(t): return ','.join(str(R.index(x)) for x in t.split()) or '-'
def kampf(*g): return next(i for i, x in enumerate(W.KAEMPFE) if x[1] == list(g))
STD = ' S1 S1 S1 S2 S2 S2'
LAEUFE = [('Partie A, ganze Reise mit Heimkehr', 'P 5 1 9 14'), ('Partie B', 'P 7 1 9 14'), ('Partie C bis zum Ende', 'P 5 3 9 14'), ('Partie D, kauft Dauerregeln', 'P 17 2 9 13'), ('Partie E, zufällige Entscheidungen', 'P 0 2 9 12'), ('Partie F', 'P 5 24 9 12'), ('Alle Tauschgeschäfte', '\n'.join(f'T {i} {j}' for i in range(7) for j in range(2)))]
def uebung(titel, d, r, g, stress=10, leben=70, saat=3, bot=6): LAEUFE.append((titel, f'K {bot} {saat} {stress} {leben} {kampf(*g)} {deck(d)} {regeln(r)}'))
uebung('Rüstung gegen Boss wächst', 'R1/1 R2/1 R3 R4/1 R5/1 R6 S1 S2 S2 S1', 'RUE_BLEIBT RUE_TRIFFT RUE_STRESS', ['B_WACHS'])
uebung('Rüstung gegen Brecher und Helfer', 'R1/1 R2/1 R3 R4/1 R5/1 R6 S1 S2 S2 S1', '', ['BRECHER', 'HELFER'])
uebung('Gift gegen Teiler und Helfer', 'G1/1 G2 G3 G4 G5/1 G6 S1 S2 S2 G1', 'GIFT_ZWEI GIFT_ERBE GIFT_START GIFT_LAEHMT', ['TEILER', 'HELFER'])
uebung('Gift gegen Schadensgrenze und Stachel', 'G1/1 G2 G3 G4 G5/1 G6 S1 S2 S2 W1/1', '', ['STACHEL', 'ZAEHER'])
uebung('Viele Karten gegen Boss, der Karten zählt', 'K1/1 K2 K3 K4 K5 K6 K1 S1 S2 K3', 'KETTE KETTE_SCH KARTE_PLUS', ['B_SPIEGEL'])
uebung('Viele Karten gegen Vergeltung', 'K1/1 K2 K3 K4 K5 K6 K1 S1 S2 K3', '', ['RAECHER', 'RAECHER'])
uebung('Großer Treffer gegen Boss, der ansammelt', 'W1 W2 W3 W4 W5 W6 W3 S1 S2 S2', 'ERSTER ENERGIE_BLEIBT', ['B_UHR'])
uebung('Leben als Preis gegen Boss, der ruft', 'L1 L2 L3 L4 L5 L6 A1 S1 S2 L1', 'WUNDE BLUT_RUE NACH_KAMPF HALB_ENE', ['B_RUFER'], leben=55)
uebung('Stress als Preis gegen Boss Stress und Gift', 'T1 T2 T3 T4 T5 T6 T2 S1 S2 S2', 'STRESS_SCH STRESS_ZIEH', ['B_STRESS'], stress=20)
uebung('Allgemein gegen Dieb und Angreifer', 'A1 A2 A3 A4 A5 S1 S1 S2 S2 A2', '', ['DIEB', 'ANGREIFER'])
uebung('Schwaches Deck gegen Dieb, der entkommt', 'S2 S2 S2 S2 S2 S2 S1 S2 S2 S2', '', ['DIEB'])
uebung('Kleine mit Gift', 'S1 S1 S1 S1 S2 S2 S2 S2 A1 S2', '', ['WACHSER', 'KLEIN_GIFT', 'KLEIN_GIFT'])
uebung('Langer Kampf', 'S2 S2 S2 S2 S2 S1 R5 S2 S2 S2', '', ['PANZER'])
uebung('Zählt Karten', 'K1 K3 K5 K1 S1 S1 S2 S2 S1 S2', '', ['ZAEHLER', 'KLEIN'])
uebung('Gift sofort wirken lassen', 'G4 G4 G4 G1 G1 S1 S2', '', ['PANZER'])
uebung('Kleines Deck', 'A4 A4 A4 A4 S2 S2 S2', '', ['ANGREIFER', 'HELFER'])
if __name__ == '__main__':
    import json; Z = sys.argv[1]; os.makedirs(Z, exist_ok=True); M.baue(); erg = M.laufe([x[1] for x in LAEUFE]); alles = []
    for fassung in (0, 1):
        neu_an[0] = bool(fassung); [a.clear() for a in alle_saetze]; benutzt.clear()
        for i, ((titel, _), daten) in enumerate(zip(LAEUFE, erg)):
            l = Lauf(); [l.schritt(d) for d in daten]; assert len({len(x) for x in l.z}) == 1
            if not fassung: alles.append(dict(titel=titel, z=[], k=l.k))
            alles[i]['z'].append(l.z)
        for w in range(4): open(f'{Z}/{"neu" if fassung else "alt"}-{WELT[w]}.txt', 'w', encoding='utf-8').write('\n'.join(f'{k[0]:14} {t.strip()}' for k, t in sorted(alle_saetze[w].items(), key=lambda x: list(SATZ).index(x[0][0]))))
        print('nie vorgekommen:', [k for k in SATZ if not benutzt[k]])
    print(Lauf.kette, 'Lebensänderungen, alle schließen lückenlos an'); json.dump(alles, open(f'{Z}/alles.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(alles), 'Läufe,', sum(len(x['z'][0][0]) for x in alles), 'Zeilen je Welt')
