"""Vollendete Baue auf dem Prüfstand: Siege %, verlorenes Leben, Runden je Stress, für mittlere Kämpfe und Bosse, dazu größter Schaden einer Runde."""
import subprocess, sys, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path[:0] = ['.', 'bots']; import werte as w, bericht
K, R = list(w.KARTEN), list(w.REGELN)
B = {
 'nur Standard': ('', ''), 'ohne Plan, 3 Regeln': ('W1/1 G1/1 K1/1', 'LEBEN_PLUS WAHL PLATZ'),
 'R Festung': ('R2/2 R5/2 R3/2', 'RUE_BLEIBT RUE_STRESS RUE_TRIFFT'), 'R alles': ('R2/2 R5/2 R3/2 R5/2 R2/2 R3/2', 'RUE_BLEIBT RUE_STRESS RUE_TRIFFT ERSTER WUNDE STRESS_SCH ENERGIE_PLUS KARTE_PLUS LEBEN_PLUS'), 'W alles, viele Regeln': ('W3/2 W3/2 W2/2 W2/2 W3/2 W4/2', 'RUE_BLEIBT RUE_STRESS RUE_TRIFFT ERSTER WUNDE STRESS_SCH ENERGIE_PLUS KARTE_PLUS ENERGIE_BLEIBT'),
 'R halb': ('R2/1 R5/1', 'RUE_BLEIBT'),
 'G Gift': ('G1/2 G3/2 G2/2', 'GIFT_ZWEI GIFT_LAEHMT GIFT_START'), 'G Gift+Rüstung': ('G5/2 G6/2 G3/2', 'GIFT_ZWEI GIFT_LAEHMT RUE_BLEIBT'), 'G halb': ('G1/1 G2/1', 'GIFT_ZWEI'),
 'K Kette': ('K1/2 K3/2 K4/2', 'KETTE KETTE_SCH KARTE_PLUS'), 'K Kette jede': ('K6/2 K3/2 K5/2', 'KETTE KARTE_PLUS KETTE_SCH'), 'K halb': ('K2/1 K3/1', 'KETTE'),
 'W Wucht': ('W3/2 W3/2 W2/2', 'ERSTER ENERGIE_PLUS ENERGIE_BLEIBT'), 'W alles': ('W3/2 W4/2 W6/2', 'ERSTER ENERGIE_PLUS ENERGIE_BLEIBT'), 'W halb': ('W3/1 W2/1', 'ERSTER'),
 'L Leben': ('L1/2 L5/2 L2/2', 'BLUT_RUE WUNDE HALB_ENE'), 'L halb': ('L1/1 L5/1', 'BLUT_RUE'),
 'S Stress': ('T2/2 T5/2 T3/2', 'STRESS_SCH STRESS_ZIEH RUE_STRESS'), 'S halb': ('T2/1 T5/1', 'STRESS_SCH'),
 'Mix Stärke+Treffer': ('A3/2 A2/2 K1/2', 'KETTE_SCH STRESS_SCH WUNDE'),
}
if __name__ == '__main__':
    bericht.baue('bau/sandkasten.exe', 'bots/sandkasten.cpp')
    ST = [int(x) for x in sys.argv[2:]] or [15, 30, 45, 60]
    e = '\n'.join(f"{n};{','.join(str(K.index(x.split('/')[0])) + '/' + x.split('/')[1] for x in d.split())};{','.join(str(R.index(x)) for x in r.split())}" for n, (d, r) in B.items())
    print(' ' * 26 + ' | '.join(f'Stress {s}: mittel / Boss / Spitze'.ljust(33) for s in ST))
    print(subprocess.run([os.path.abspath('bau/sandkasten.exe'), sys.argv[1] if len(sys.argv) > 1 else '40', *map(str, ST)], input=e + '\n', capture_output=True, text=True, check=True).stdout)
