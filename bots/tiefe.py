"""Lohnt sich Mut? Derselbe gute Spieler geht verschieden tief. python3 bots/tiefe.py <partien>   (ZIEL=0 bis 2, GRUND='{"BEUTE_TIEFE":6}')"""
import os, sys, statistics as st
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.environ.setdefault('ZIEL', '1'); sys.path[:0] = ['.', 'bots']; import werte as w, bericht
N = dict(NURHEIL=(2, 12), NURSTRESS=(3, 12), NURREGEL=(4, 12), KURZ=(5, 12), GUT=(7, 12), GIERIG=(9, 20))   # höchste Tiefe, Risiko in %
for b, (t, m) in N.items(): w.BOTS[b] = dict(w.BOTS['GUT'], tiefe=t, mut=m)
p = bericht.spiele(int(sys.argv[1]), list(N)); print('Tiefe höchstens | Sieg | Vorhaben je Begegnung | Begegnungen | Tiefe im Mittel')
for b, (t, m) in N.items():
    l = [x for x in p if x['bot'] == b]; g = sum(x['begeg'] for x in l); s = st.mean(x['sieg'] for x in l)
    print(f"{t} (Risiko {m} %)    {100 * s:4.0f} % ±{100 * (s * (1 - s) / len(l)) ** .5:.0f}   {sum(x['vorhaben'] for x in l) / g:5.2f}   {st.median(x['begeg'] for x in l):5.0f}   {st.mean([k[1] for x in l for k in x['kurve']] or [0]):.1f}")
