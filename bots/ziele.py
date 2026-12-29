"""Wie weit kommt das Vorhaben? Ohne Ziel gespielt; zeigt je Größe den Anteil, der es erreicht hätte. python3 bots/ziele.py <n> <bot…>"""
import os, sys, json, statistics as st
g = json.loads(os.environ.get('GRUND', '{}')); g['ZIELE'] = [30000] * 3; os.environ['GRUND'] = json.dumps(g)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bericht
if __name__ == '__main__':
    p = bericht.spiele(int(sys.argv[1]), sys.argv[2:]); je = bericht.zeig(p); q = bericht.q
    for b, l in je.items():
        v = [x['vorhaben'] for x in l]; print(f'{b:12} Vorhaben 10/50/90 %: {q(v,.1)} {q(v,.5)} {q(v,.9)} · über', ' '.join(f'{z}:{100*sum(x >= z for x in v)/len(v):.0f}%' for z in range(100, 1300, 100)))
        for r in range(1, 9):
            k = [x['kurve'][r-1] for x in l if len(x['kurve']) >= r]
            if len(k) > 5: print(f'   Heimkehr {r}: {100*len(k)/len(l):3.0f} % · Beute {st.mean(x[5] for x in k):4.0f} · Leben {st.mean(x[3] for x in k):3.0f} · Stress {st.mean(x[4] for x in k):4.1f} · Tiefe {st.mean(x[1] for x in k):.1f}')
