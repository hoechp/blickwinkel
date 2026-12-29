"""Was ist jede Dauerregel wert? Der Bot besitzt sie von Anfang an; gemessen wird, wie oft er sein Ziel erreicht.
python3 bots/regeln.py <partien> <bot> [regel,regel|alle] [ziel 0 bis 2]   ± ist der Zufallsfehler; GRUND='{…}' und REGEL='{"WAHL":2}' probieren Werte aus, ohne werte.py zu ändern"""
import concurrent.futures as cf, json, os, statistics as st, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.environ['ZIEL'] = sys.argv[4] if len(sys.argv) > 4 else '1'; sys.path[:0] = ['.', 'bots']; import werte as w, bericht
def eins(n, bot, r):
    p = [json.loads(z) for z in subprocess.run([os.path.abspath('bau/balance.exe'), str(n), '70000', str(list(w.BOTS).index(bot.upper()))], capture_output=True, text=True, check=True, env=dict(os.environ, GIB=f'r{list(w.REGELN).index(r)}' if r else '')).stdout.splitlines()]
    s = st.mean(x['sieg'] for x in p); return 100 * s, 100 * (s * (1 - s) / len(p)) ** .5, st.mean(min(500, x['vorhaben']) for x in p)
if __name__ == '__main__':
    n, bot = int(sys.argv[1]), sys.argv[2]; bericht.baue(); L = list(w.REGELN) if len(sys.argv) < 4 or sys.argv[3] == 'alle' else sys.argv[3].split(',')
    with cf.ThreadPoolExecutor(3) as pool: E = dict(zip([None] + L, pool.map(lambda r: eins(n, bot, r), [None] + L)))
    print(f'{bot}: ohne Regel {E[None][0]:.1f} % ±{E[None][1]:.1f}, Vorhaben im Mittel {E[None][2]:.0f}')
    for r in sorted(L, key=lambda r: E[r][0]): print(f'   {r:15} {E[r][0] - E[None][0]:+5.1f} Punkte ±{E[r][1] * 1.4:.1f}   Vorhaben {E[r][2] - E[None][2]:+4.0f}   Preis {w.REGELN[r][0]}')
