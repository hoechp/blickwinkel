"""Was bringt eine einzelne Karte oder Dauerregel im Kampf? Legt sie gezielt in ein festes Deck und misst, wie viel Leben am Kampfende übrig ist (Tod = 0).
python3 bots/wert.py <kämpfe> <karten|regeln> [stufe]   Zwei Umgebungen: Standarddeck und Kern der eigenen Bauart."""
import subprocess, sys, os, re, statistics as st
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path[:0] = ['.', 'bots']; import werte as w, bericht
K, R = list(w.KARTEN), list(w.REGELN); STRESS = [10, 25]
KERN = dict(R='R2/1 R1/1', G='G1/1 G5/1', K='K3/1 K1/1', W='W3/1 W2/1', L='L1/1 L5/1', S='T2/1 T5/1', A='A1/1 S1/1')
def laufe(n, L):
    e = '\n'.join(f"{a};{','.join(str(K.index(x.split('/')[0])) + '/' + x.split('/')[1] for x in d.split())};{','.join(str(R.index(x)) for x in r.split())}" for a, d, r in L)
    o = {}
    for z in subprocess.run([os.path.abspath('bau/sandkasten.exe'), str(n), *map(str, STRESS)], input=e + '\n', capture_output=True, text=True, check=True).stdout.splitlines():
        p = re.findall(r'(\d+)%(.{5}).{4}R', z[26:]); o[z[:26].strip()] = st.mean(int(a) / 100 * (70 - int(b)) for a, b in p)      # übriges Leben, Tod = 0
    return o
if __name__ == '__main__':
    n, was, stufe = int(sys.argv[1]), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '1'; bericht.baue('bau/sandkasten.exe', 'bots/sandkasten.cpp')
    N = K[2:] if was == 'karten' else R; art = lambda x: w.KARTEN[x]['art'] if was == 'karten' else w.REGELN[x][2][0]
    L = [('0 allein', '', '')] + [('0 ' + a, d, '') for a, d in KERN.items()]
    for x in N: k, r = (f'{x}/{stufe} {x}/{stufe}', '') if was == 'karten' else ('', x); L += [(x + ' a', k, r), (x + ' b', KERN[art(x)] + ' ' + k, r)]
    o = laufe(n, L); print(f"{'':14}{'im Standarddeck':>16}{'in eigener Bauart':>19}")
    for a in KERN:
        print(f"-- {a}: Kern lässt {o['0 ' + a]:.0f} Leben übrig, Standarddeck {o['0 allein']:.0f}")
        for x in N:
            if art(x) == a: print(f"{x:14}{o[x + ' a'] - o['0 allein']:+16.1f}{o[x + ' b'] - o['0 ' + a]:+19.1f}")
