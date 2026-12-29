"""Vergleicht Grundwerte: python3 bots/raster.py <partien> <bot,bot,…> '{"A":1}' '{"A":2}' … Zeile je Variante, je Bot: Median Begegnungen (90 %)."""
import json, os, subprocess, sys, statistics as st
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); n, bots = sys.argv[1], sys.argv[2].split(',')
print(' ' * 62 + ''.join(f'{b[:12]:>14}' for b in bots))
for v in sys.argv[3:]:
    subprocess.run([sys.executable, 'bots/bericht.py', n, *bots, 'roh=bau/raster.jsonl'], env=dict(os.environ, GRUND=v), capture_output=True, check=True); D = {b.upper(): [] for b in bots}; W = [0, 0, 0]
    for z in open('bau/raster.jsonl'):
        x = json.loads(z); D[x['bot']].append(x['begeg'])
        if x['bot'] in ('GUT', 'MEISTER'):
            for k in x['kurve']: W[0 if k[6] >= 0 else 1 if k[8] < k[4] else 2] += 1
    print(f'{v[:60]:62}' + ''.join(f"{st.median(l):7.0f} ({sorted(l)[int(len(l)*.9)]:3})" for l in D.values()) + (f"   GUT wählt Regel/Stress/Heilen {[round(100*w/sum(W)) for w in W]}" if sum(W) else ''))
