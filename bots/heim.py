"""Zustand bei jeder Heimkehr: Tiefe, Rückweg, Leben, Stress, Beute und was gewählt wurde. python3 bots/heim.py roh [bot]"""
import json, sys, collections, statistics as st
sys.path.insert(0, '.'); import werte as w
R = list(w.REGELN); D = collections.defaultdict(list); K = collections.Counter()
for z in open(sys.argv[1]):
    x = json.loads(z)
    if len(sys.argv) > 2 and x['bot'] != sys.argv[2]: continue
    for k in x['kurve']: D[k[0]].append(k); K[R[k[6]] if k[6] >= 0 else '-'] += 1
print('Reise   n | Tiefe Rückweg | Leben Stress Beute | Leben danach | Regel, Stress, Heilen %')
for r in sorted(D)[:12]:
    l = D[r]; m = lambda i: st.mean(k[i] for k in l)
    print(f'{r:4} {len(l):4} | {m(1):5.1f} {m(2):6.1f}  | {m(3):5.1f} {m(4):5.1f} {m(5):6.1f} | {m(7):8.1f}     | {100*sum(k[6]>=0 for k in l)/len(l):4.0f} {100*sum(k[6]<0 and k[8]<k[4] for k in l)/len(l):4.0f} {100*sum(k[6]<0 and k[8]>=k[4] for k in l)/len(l):4.0f}')
print(', '.join(f'{a} {b}' for a, b in K.most_common()))
