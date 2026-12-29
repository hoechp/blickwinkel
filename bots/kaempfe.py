"""Verlust je Kampf (aus einer Rohdatei von bericht.py): Runden, verlorenes Leben, Tod, getrennt nach Stressbereich."""
import json, sys, collections, statistics as st
sys.path.insert(0, '.'); import werte as w
P = [json.loads(z) for z in open(sys.argv[1])]; D = collections.defaultdict(list)
for x in P:
    for i, (k, r, v, s) in enumerate(x['kd']): D[k].append((r, v, s, i == len(x['kd']) - 1 and x['begeg'] < 400))
B = [(0, 8), (8, 16), (16, 30), (30, 121)]
print(f"{'Kampf':34} Rang |" + '|'.join(f' Stress {a}-{b-1}: n Runden Verlust tot% ' for a, b in B))
for k in sorted(D, key=lambda k: (w.KAEMPFE[k][0], k)):
    z = f"{'+'.join(w.KAEMPFE[k][1])[:34]:34}  {w.KAEMPFE[k][0]}   |"
    for a, b in B:
        l = [x for x in D[k] if a <= x[2] < b]; z += f"       {len(l):5} {st.mean(x[0] for x in l):6.1f} {st.mean(x[1] for x in l):7.1f} {100*sum(x[3] for x in l)/len(l):4.0f}   |" if len(l) > 2 else ' ' * 36 + '|'
    print(z)
