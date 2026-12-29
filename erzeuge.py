"""werte.py -> C-Tabellen (bau/gen/werte.h) und ein Verzeichnis für Skins (daten())."""
import re, os
import werte as w
OPS = ['SCH','SCHA','SCH_RUE','SCH_KART','SCH_FEHL','SCH_STR','SCH_ENE','SCH_DECK','RUE','RUE_ENE','RUE_STR','RUE_GIFT','RUE_MAL','GIFT','GIFTA','GIFT_MAL','GIFT_JETZT','ZIEH','ENE','ENE_N','LEB','STRESS_AB','DOPP','STAERKE','FESTER','JEDE','TOT_LEB','TOT_BEUTE']
ZIEL = {'SCH','SCH_RUE','SCH_KART','SCH_FEHL','SCH_STR','SCH_ENE','SCH_DECK','RUE_GIFT','GIFT','GIFT_MAL','GIFT_JETZT'}
MOPS = ['ANG','RUE','RUEA','HEIL','WUT','GIFT','STRESS','RUF','BEUTE','BRECH','FLUCHT','WARTE','WERT','BAU']
XOPS = ['LEBEN','STRESS','BEUTE','UPGRADE','ENTSORGEN','KOPIE','KARTE']
ARTEN = '-RGKWLSA'
_E = __import__('json').loads(os.environ.get('BOT', '{}'))
BF = ['knoten','probe','laeufe','rausch','proben','familie','mut','umkehr','tiefe','stressw','famw','angst','gier','vergisst','sammelt','basis','regelw', 'allein', 'dazu', 'spart', 'ziel', 'ruhew']
drei = lambda n: tuple(n) if isinstance(n, (tuple, list)) else (n,) * 3
KL, RL, GL, BL = list(w.KARTEN), list(w.REGELN), list(w.GEGNER), list(w.BOTS)
def karte(k):
    d = w.KARTEN[k]
    return dict(id=k, art=ARTEN.index(d['art']), h=d['h'], e=[-1] * 3 if d['e'] == 'X' else list(drei(d['e'])), stress=d['stress'], leben=list(drei(d['leben'])), einmal=d['einmal'], bleibt=d['bleibt'],
                w=[(x[0], drei(x[1]), drei(x[2]) if len(x) > 2 else (0, 0, 0)) for x in d['w']], ziel=int(any(x[0] in ZIEL for x in d['w'])))
def schritt(x):
    n = x[1]; return (x[0], GL.index(n) if isinstance(n, str) else n, x[2] if len(x) > 2 else 1)
def kopf():
    g = w.GRUND; o = ['/* erzeugt aus werte.py, nicht ändern */', '#ifndef WERTE_H', '#define WERTE_H']
    feld = lambda typ, name, werte: o.append(f'KONST {typ} {name}[] = {{{",".join(map(str, werte))}}};')
    o.append('#define KONST static const')
    feld('unsigned short', 'G_ZIEL', g['ZIELE'])
    for k, v in g.items():
        if k != 'ZIELE': o.append(f'#define G_{"LEBEN_START" if k == "LEBEN" else k} {v}')
    o += [f'#define STRESSMAX 220', '#define DECKMAX 58', '#define GMAX 6', '#define WJE 3', '#define LINKSMAX 24', '#define L_TAUSCH 100', f'#define KARTENZAHL {len(KL)}', f'#define REGELZAHL {len(RL)}', f'#define GEGNERZAHL {len(GL)}', f'#define KAMPFZAHL {len(w.KAEMPFE)}', f'#define TAUSCHZAHL {len(w.TAUSCH)}', f'#define RANGZAHL {len(w.RANG_HIN)}']
    for p, l in (('W', OPS), ('M', MOPS), ('X', XOPS)): o.append(f'enum {{ {p}_NULL_, ' + ', '.join(f'{p}_{x}' if p != 'M' else f'M_{x}' for x in l) + ' };')
    o.append('enum { ' + ', '.join('R_' + r for r in RL) + ' };'); o.append('enum { ' + ', '.join('GG_' + r for r in GL) + ' };')
    o += ['typedef struct { unsigned char op; short n[3]; signed char m[3]; } Wirkung;', 'typedef struct { unsigned char op; short n; signed char m; } Schritt;', 'typedef struct { unsigned char kost; signed char kn; unsigned char gew; signed char gn; } Tausch;']
    K = [karte(k) for k in KL]
    feld('signed char', 'K_E', [x for k in K for x in k['e']]); feld('signed char', 'K_L', [x for k in K for x in k['leben']])
    for n, f in (('K_STRESS', 'stress'), ('K_ZIEL', 'ziel'), ('K_EINMAL', 'einmal'), ('K_BLEIBT', 'bleibt'), ('K_ART', 'art'), ('K_H', 'h')): feld('unsigned char', n, [k[f] for k in K])
    leer = '{0,{0,0,0},{0,0,0}}'
    o.append('KONST Wirkung K_W[] = {' + ',\n'.join(','.join([f'{{W_{a},{{{",".join(map(str, n))}}},{{{",".join(map(str, m))}}}}}' for a, n, m in k['w']] + [leer] * (3 - len(k['w']))) for k in K) + '};')
    feld('unsigned short', 'MULT', [min(65000, round(g['GEGNER_PROZENT'] * (1 + g['STRESS_PRO'] / 100) ** i)) for i in range(221)])
    feld('unsigned char', 'R_PREIS', [round(w.REGELN[r][0] * g['PREIS'] / 100) for r in RL]); feld('unsigned char', 'R_WERT', [w.REGELN[r][1] for r in RL])
    G = [w.GEGNER[x] for x in GL]
    feld('unsigned char', 'G_LEBEN', [x['leben'] for x in G]); feld('unsigned char', 'G_MN', [len(x['muster']) for x in G])
    ma, s = [], 0
    for x in G: ma.append(s); s += len(x['muster'])
    feld('unsigned char', 'G_MA', ma)
    for n in ('DORNEN', 'LIMIT', 'KARTEN', 'RACHE', 'GUT', 'HILFT', 'FREI', 'ENTSPANNT'): feld('unsigned char', 'G_' + n, [x['eigen'].get(n, 0) for x in G])
    for n in ('TEILT', 'BAUT'): feld('unsigned char', 'G_' + n, [GL.index(x['eigen'][n]) + 1 if n in x['eigen'] else 0 for x in G])
    o.append('KONST Schritt G_MUSTER[] = {' + ',\n'.join(','.join([f'{{M_{a},{n},{m}}}' for a, n, m in map(schritt, z)] + ['{0,0,0}'] * (2 - len(z))) for x in G for z in x['muster']) + '};')
    feld('unsigned char', 'KA_RANG', [k[0] for k in w.KAEMPFE]); feld('signed char', 'KA_G', [x for k in w.KAEMPFE for x in ([GL.index(n) for n in k[1]] + [-1] * 4)[:4]])
    feld('unsigned char', 'KA_BEUTE', [k[2] for k in w.KAEMPFE]); feld('unsigned char', 'KA_STRESS', [k[3] for k in w.KAEMPFE]); feld('unsigned char', 'KA_BES', [k[4] + 1 if len(k) > 4 else 0 for k in w.KAEMPFE])
    feld('unsigned char', 'RANG_HIN', [x for r in w.RANG_HIN for x in r])
    feld('unsigned char', 'R_ART', [sum(1 << ARTEN.index(c) for c in w.REGELN[r][2]) for r in RL])
    feld('short', 'G_SCHNITT', [round(8 * sum({'ANG': n * m, 'GIFT': 5 * n, 'STRESS': 2, 'RUEA': 4, 'HEIL': 4, 'WUT': 4}.get(a, 0) for z in x['muster'] for a, n, m in map(schritt, z)) / len(x['muster'])) for x in G])
    o.append('typedef struct { short ' + ', '.join(BF) + '; } BotArt;'); o.append('#ifdef BOTTABELLE'); o.append('const BotArt BOTS[] = {' + ',\n'.join('{' + ','.join(str(_E.get(f, w.BOTS[b][f]) if w.BOTS[b]['proben'] else w.BOTS[b][f]) for f in BF) + '}' for b in BL) + '};'); o.append('#endif')
    o.append('KONST Tausch TAUSCH[] = {' + ','.join(f'{{X_{a},{n},X_{b},{m}}}' for t in w.TAUSCH for a, n, b, m in t) + '};'); o.append('#endif')
    return '\n'.join(o) + '\n'
def felder():
    p, r = 0, {}
    for n, a in re.findall(r'F\((\w+),(\d+)\)', open('kern/zustand.def').read()): r[n] = [p, int(a)]; p += int(a)
    return r, p
def aufzaehlung():
    t = open('kern/kern.h').read(); r = {}
    for b in re.findall(r'enum \{(.*?)\};', re.sub(r'/\*.*?\*/', '', t, flags=re.S), re.S):
        i = 0
        for x in b.replace('\n', ' ').split(','):
            x = x.strip()
            if '=' in x: x, i = x.split('='); x = x.strip(); i = int(i)
            r[x] = i; i += 1
    return r
def daten():
    f, n = felder()
    import hashlib; stand = hashlib.sha1(kopf().encode()).hexdigest()[:8]
    return dict(stand=stand, grund=w.GRUND, mult=[min(65000, round(w.GRUND['GEGNER_PROZENT'] * (1 + w.GRUND['STRESS_PRO'] / 100) ** i)) for i in range(221)], felder=f, groesse=n, c=dict(aufzaehlung(), **{n: int(z) for n, z in re.findall(r'#define (\w+) (\d+)\b', open('kern/kern.h', encoding='utf-8').read())}), karten=[karte(k) for k in KL], arten=ARTEN,
        regeln=[dict(id=r, preis=round(w.REGELN[r][0] * w.GRUND['PREIS'] / 100), n=w.REGELN[r][1], art=w.REGELN[r][2]) for r in RL],
        gegner=[dict(id=g, leben=x['leben'], muster=[[schritt(a) for a in z] for z in x['muster']], eigen={k: (GL.index(v) if isinstance(v, str) else v) for k, v in x['eigen'].items()}) for g, x in w.GEGNER.items()],
        kaempfe=[dict(rang=k[0], g=[GL.index(x) for x in k[1]], beute=k[2], stress=k[3], bes=len(k) > 4) for k in w.KAEMPFE], tausch=w.TAUSCH, bots=[dict(id=b, koennen=x['koennen'], stil=x['stil'], test=x['test'], familie=x['familie']) for b, x in w.BOTS.items()], rang_hin=w.RANG_HIN)
def pruefe():
    f = []
    for k, d in w.KARTEN.items():
        for x in d['w']:
            if x[0] not in OPS: f.append(f'Karte {k}: {x[0]} unbekannt')
        if len(d['w']) > 3: f.append(f'Karte {k}: mehr als drei Wirkungen')
    for g, d in w.GEGNER.items():
        for z in d['muster']:
            if len(z) > 2: f.append(f'Gegner {g}: mehr als zwei Schritte')
            for x in z:
                if x[0] not in MOPS: f.append(f'Gegner {g}: {x[0]} unbekannt')
    if f: raise SystemExit('\n'.join(f))
def schreibe():
    pruefe(); os.makedirs('bau/gen', exist_ok=True); t = kopf()
    if not os.path.exists('bau/gen/werte.h') or open('bau/gen/werte.h').read() != t: open('bau/gen/werte.h', 'w', encoding='utf-8', newline='\n').write(t)
if __name__ == '__main__': schreibe(); print('werte.h geschrieben')
