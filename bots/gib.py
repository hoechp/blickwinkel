"""Was ist eine Karte oder Dauerregel im ganzen Spiel wert? Der Bot besitzt sie von Anfang an (Karten auf Stufe 1), gemessen wird, wie weit er kommt.
python3 bots/gib.py <partien> <was,…> [bot]   was: - (nichts), T6, RUE_STRESS, Verbindungen mit + (RUE_STRESS+RUE_BLEIBT), karten, regeln"""
import json, os, statistics as st, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path[:0] = ['.', 'bots']; import werte as w, bericht
K, R = list(w.KARTEN), list(w.REGELN); n, bot = int(sys.argv[1]), (sys.argv[3] if len(sys.argv) > 3 else 'gut').upper(); bericht.baue(); b = str(list(w.BOTS).index(bot)); L = []
for x in sys.argv[2].split(','): L += K[2:] if x == 'karten' else R if x == 'regeln' else [x]
for x in L:
    g = ','.join(f'k{K.index(y)}' if y in K else f'r{R.index(y)}' for y in x.split('+') if y != '-')
    p = [json.loads(z)['begeg'] for z in subprocess.run([os.path.abspath('bau/balance.exe'), str(n), '70000', b], capture_output=True, text=True, check=True, env=dict(os.environ, GIB=g)).stdout.splitlines()]
    print(f"{x:24} Mitte {st.median(p):5.1f}   Schnitt {st.mean(p):5.1f} ±{st.stdev(p) / len(p) ** .5:.1f}   bestes Zehntel ab {sorted(p)[int(len(p) * .9)]:3}   vor der 10. zu Ende {100 * sum(q < 10 for q in p) // len(p)} %", flush=True)
