"""Neue Sätze prüfen und übernehmen. python3 test/saetze.py <neue datei> [nimm]
   Vergleicht jede Zelle mit skins/saetze.txt: gleiche Schlüssel, fünf Spalten, nur bekannte Platzhalter, wichtige Zahlen noch drin, Klammern heil, keine fremden Wörter, nicht zu lang.
   Ohne „nimm“ nur Bericht; mit „nimm“ werden alle fehlerfreien Zellen übernommen (danach python3 test/alles.py)."""
import collections, os, re, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ALT = W + '/skins/saetze.txt'; SP = ('Kern', 'Rot', 'Grün', 'Gelb', 'Blau'); SK = ('transparent', 'rot', 'gruen', 'gelb', 'blau')
exec('\n'.join(l for l in open(W + '/test/worte.py', encoding='utf-8') if re.match('KERN|FREMD|ERLAUBT', l)), globals())
def lies(p): return collections.OrderedDict((f[0], f[1:]) for z in open(p, encoding='utf-8-sig').read().replace('\r', '').split('\n') if z.strip() and z[0] != '#' for f in [z.split('|')])
P = lambda t: {x.lower()[:-1] if len(x) > 1 and x.endswith('z') else x.lower() for x in re.findall(r'\{(\w+)\}', t)}; NAME = {'g', 'a', 'd', 'er', 'ihn', 'ihm', 'g1', 'a1', 'd1', 'g2', 'a2', 'd2', 'o', 'n', 'anz'}
def maengel(k, i, neu, alt):
    m = []; pa = P(alt); kampf = re.match(r'k_wer|k_boss|k_wieder|k_rache|b_|s_|h_', k)
    for f in neu.split('¦'):
        f = f.strip(); pn = P(f)
        if not f: m.append('leere Fassung')
        if fremd := pn - pa - (NAME if kampf else set()): m.append('unbekannt: ' + ', '.join(sorted(fremd)))
        if weg := {x for x in pa - pn if x in ('neu', 'n', 'alt', 't', 'v', 'b', 'l', 'h', 'x', 'ges', 'r')} - {'x'}: m.append('fehlt: ' + ', '.join(sorted(weg)))
        if '…' in f: m.append('Auslassungspunkte')
        for a, b in ('[]', '<>', '{}'):
            if f.count(a) != f.count(b) or re.search(re.escape(a) + r'[^' + re.escape(b) + r'/]*' + re.escape(b), f) and a != '{' and f != alt: m.append(f'Klammer {a}{b}')
        if len(f) > max(125, 1.9 * max(map(len, alt.split('¦')))): m.append(f'lang ({len(f)})')
        y = f
        for a in ERLAUBT[SK[i]]: y = y.replace(a, '')
        if t := re.search(r'(?<![\w-])(' + '|'.join(FREMD[SK[i]]) + r')(?![\w-])', y): m.append(f'fremdes Wort „{t[0]}“')
        if i == 4 and re.search(r'stirb|sterb|\btot\b|\bTod|starb|umbring|\b[Ss]chuld\b|versagt', f): m.append('Leitplanke Blau')
    return m
if __name__ == '__main__':
    neu, alt = lies(sys.argv[1]), lies(ALT); n = collections.Counter(); gut = {}
    for k in alt:
        if k not in neu: print(f'fehlt ganz: {k}'); n['fehlt'] += 1; continue
        if len(neu[k]) != 5: print(f'{k}: {len(neu[k])} Spalten'); n['spalten'] += 1; continue
        for i, (x, y) in enumerate(zip(neu[k], alt[k])):
            if x.strip() == y.strip(): n['gleich'] += 1; continue
            if y.strip() in '-=' or x.strip() in '-=': n['Strich'] += 1; continue
            m = maengel(k, i, x, y); n['mangelhaft' if m else 'neu und gut'] += 1
            if m: print(f'{k} · {SP[i]}: {"; ".join(dict.fromkeys(m))}\n    neu: {x}\n    alt: {y}')
            else: gut[k, i] = x.strip()
    for k in neu:
        if k not in alt: print(f'unbekannter Schlüssel: {k}')
    print(dict(n))
    if sys.argv[2:] == ['nimm']:
        z = open(ALT, encoding='utf-8').read().split('\n')
        for j, x in enumerate(z):
            f = x.split('|')
            if x.strip() and x[0] != '#' and len(f) == 6: z[j] = '|'.join([f[0]] + [gut.get((f[0], i), f[i + 1]) for i in range(5)])
        open(ALT, 'w', encoding='utf-8').write('\n'.join(z)); print(f'{len(gut)} Zellen übernommen')
