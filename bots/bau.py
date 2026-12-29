"""Wie gut tragen Karten und Regeln? Aus Rohdaten: Anteil im Enddeck und mittlere Begegnungen mit/ohne. python3 bots/bau.py roh"""
import json, sys, collections, statistics as st
sys.path.insert(0, '.'); import werte as w
P = [json.loads(z) for z in open(sys.argv[1])]; K, R = list(w.KARTEN), list(w.REGELN); alle = st.mean(x['begeg'] for x in P)
print(f'{len(P)} Partien, im Mittel {alle:.1f} Begegnungen'); C = collections.Counter(); S = collections.Counter(); M = collections.defaultdict(list)
for x in P:
    for k, s in x['deck']: C[K[k]] += 1; S[K[k]] += s
    for k in set(k for k, s in x['deck']): M[K[k]].append(x['begeg'])
for a in 'RGKWLSA': print(a, '  '.join(f'{k}:{C[k]*100//len(P)}% Ø{S[k]/max(1,C[k]):.1f} {st.mean(M[k]) if M[k] else 0:.0f}' for k in K if w.KARTEN[k]['art'] == a))
m = collections.defaultdict(list)
for x in P:
    for r in x['regeln']: m[R[r]].append(x['begeg'])
print('Regeln (n, Begegnungen):', '  '.join(f'{r} {len(m[r])} {st.mean(m[r]) if m[r] else 0:.0f}' for r in sorted(R, key=lambda r: -len(m[r]))))
