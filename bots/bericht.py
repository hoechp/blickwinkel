"""Baut den Bot-Rechner, spielt Partien und fasst zusammen. python3 bots/bericht.py <partien> <bot...>  (saat=…  roh=datei)"""
import json, os, statistics as st, subprocess, sys, collections, time
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, '.')
import erzeuge, werkzeug, werte as w
def baue(ziel='bau/balance.exe', quelle='bots/balance.cpp'):
    erzeuge.schreibe(); q = ['kern/kern.c', 'kern/kern.h', 'kern/zustand.def', 'kern/bot.c', 'kern/bot.h', quelle, 'bau/gen/werte.h']
    if os.path.exists(ziel) and os.path.getmtime(ziel) > max(map(os.path.getmtime, q)): return
    f = ['-O3', '-march=native', '-DSTUMM', '-Ikern', '-Ibau/gen', '-w']
    subprocess.run([werkzeug.cc(), '-std=gnu11', *f, '-c', 'kern/kern.c', '-o', 'bau/kern.o'], check=True); subprocess.run([werkzeug.cc(), '-std=gnu11', *f, '-c', 'kern/bot.c', '-o', 'bau/bot.o'], check=True); subprocess.run([werkzeug.cxx(), '-std=c++17', *f, quelle, 'bau/kern.o', 'bau/bot.o', '-o', ziel, '-lpthread'], check=True)
def spiele(n, bots, saat=1000):
    baue(); L = list(w.BOTS); P = [json.loads(z) for z in subprocess.run([os.path.abspath('bau/balance.exe'), str(n), str(saat), *(str(L.index(b.upper())) for b in bots)], capture_output=True, text=True, check=True).stdout.splitlines()]
    for x in P: x['bot'] = L[x['bot']]
    return P
q = lambda l, p: sorted(l)[min(len(l) - 1, int(len(l) * p))]
def zeig(p):
    je = collections.OrderedDict()
    for x in p: je.setdefault(x['bot'], []).append(x)
    print(f"{'Bot':12} {'n':>4} | Sieg | Vorhaben | {'Reisen 10/50/90/max':20} | {'Begegnungen 10/50/90/max':24} | Bosse | Tiefe | Runden/K | Regeln | 1. Reise tot | auf Rückweg tot")
    for b, l in je.items():
        r, g = [x['reise'] for x in l], [x['begeg'] for x in l]; ku = [k for x in l for k in x['kurve']]
        print(f"{b:12} {len(l):4} | {100*st.mean(x['sieg'] for x in l):3.0f}% | {st.mean(x['vorhaben'] for x in l):8.0f} | {q(r,.1):3}{q(r,.5):4}{q(r,.9):4}{max(r):5}     | {q(g,.1):4}{q(g,.5):5}{q(g,.9):5}{max(g):6}     | {st.mean(x['bosse'] for x in l):5.1f} | {st.mean([k[1] for k in ku] or [0]):5.1f} | {sum(x['runden'] for x in l)/max(1,sum(x['kaempfe'] for x in l)):7.1f}  | {st.mean(len(x['regeln']) for x in l):5.1f}  | {100*sum(x['reise']==1 for x in l)/len(l):5.0f} %      | {100*sum(x['rueck']>0 for x in l)/len(l):4.0f} %")
    return je
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if '=' not in x]; o = dict(x.split('=') for x in sys.argv[1:] if '=' in x); t = time.time()
    p = spiele(int(a[0]), a[1:] or ['anfaenger', 'mittel', 'gut'], int(o.get('saat', 1000))); zeig(p); print(f'{time.time()-t:.0f} s')
    if 'roh' in o: open(o['roh'], 'w').write(''.join(json.dumps(x) + '\n' for x in p))
