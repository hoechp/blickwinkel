"""Spielen ohne Bildschirm (spielen.py): In jeder Welt lässt sich jeder angebotene Zug auch spielen, die angesagte Wirkung stimmt, jede Lage hat einen Ausweg, der gespeicherte Stand kommt unverändert zurück. python3 test/spielen.py [züge je welt]"""
import concurrent.futures as cf, os, random, re, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [W, W + '/test']; from spielen import FARBEN, ORT, Partie, als_text
N = int(sys.argv[1]) if len(sys.argv) > 1 else 150
def lauf(farbe):
    o = []; phasen = set(); w = random.Random(farbe); name = 'pruef-' + farbe; n = 0
    def soll(t, ok, m=''): o.append((ok, f'{farbe}: {t}', m))
    schlecht = []
    for runde, k in enumerate((dict(), dict(bot='MITTEL', ab=14))):
        with Partie(name, neu=True, farbe=farbe, saat=77 + runde, **k) as p:
            l = p.lage(); i = 0
            while l['zuege'] and i < N // 2 and len(schlecht) < 3:
                i += 1; phasen.add(l['phase']); als_text(l); z = w.choice([x for x in l['zuege'] if x['code'] not in ('um', 'ende')] or l['zuege']) if w.random() < .85 else w.choice(l['zuege']); r = p.zug(z['code']); q = r['lage']; n += 1
                if r.get('halt') or len(r['geschehen']) != 1: schlecht.append((z['code'], r.get('halt')))
                if q.get('spielfehler'): schlecht.append(q['spielfehler'][:2])
                if q['phase'] != 'ende' and not q['zuege']: schlecht.append(('kein Zug möglich', q['phase']))
                m = re.search(r'du: .*?' + re.escape(l['worte']['ene']) + r' (\d+)', z.get('folge', ''))
                if m and q['phase'] == 'kampf' and q['runde'] == l['runde'] and int(m[1]) != q['energie']: schlecht.append((z, q['energie']))
                if re.search(r'undefined|NaN|\[object|\{\w+\}', als_text(q)): schlecht.append(('Text', re.search(r'.{30}(undefined|NaN|\[object|\{\w+\}).{20}', als_text(q), re.S)))
                l = q
            vorher = p.lage(); bilder = p.bild('quer') if runde == 0 else None
        with Partie(name) as p: nachher = p.lage()
        soll('gespeichert und wieder geöffnet ist es dieselbe Lage' + (' ab der Mitte' if runde else ''), {**vorher, 'erklaerung': 0} == {**nachher, 'erklaerung': 0}, [k for k in vorher if vorher[k] != nachher.get(k)])
        if bilder: soll('ein Bild entsteht', os.path.getsize(bilder['bild']) > 20000 and not bilder.get('spielfehler'), bilder); os.remove(bilder['bild'])
    os.remove(f'{ORT}/{name}.json'); soll(f'{n} Züge wie angeboten', not schlecht and n > 20, schlecht[:3]); return o, phasen
f = 0; alle = set()
with cf.ThreadPoolExecutor(3) as pool:
    for o, ph in pool.map(lauf, FARBEN):
        alle |= ph
        for ok, t, m in o: f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Spielen: ' + t, '' if ok else m)
ok = {'ziel', 'belohnung', 'weg', 'kampf'} <= alle; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Spielen: Phasen gesehen: ' + ' '.join(sorted(alle)))
sys.exit(f > 0)
