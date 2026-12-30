"""Baut und prüft alles: python3 test/alles.py [so viele zugleich]. Ergebnis je Prüfung in bau/t<nr>; was unter Last durchfiel, bekommt allein eine zweite Gelegenheit, ein echter Fehler fällt wieder durch.
Die langen zuerst; farbige Welten voll in Handygröße in beiden Lagen, dann nur Maße auf kleinerem Schirm und Tablet. Die ruhende SNES-Fassung prüft test/snes.py."""
import concurrent.futures as cf, glob, os, subprocess, sys, time
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(W); sys.path.insert(0, W); import werkzeug
sys.stdout.reconfigure(line_buffering=True)
if subprocess.run([sys.executable, 'bau.py'], env=werkzeug.umgebung).returncode: sys.exit(1)
LISTE = '''kern.py
geschichte.py
zaeh.py finger 1
zaeh.py lang
klang.py
skins.py
spielen.py
worte.py gelb
worte.py transparent
worte.py rot
worte.py gruen erklaerung
worte.py blau
welten.py gruen
bildlage.py
formate.py
blick.py
bau.py transparent rot gruen
bau.py gelb blau
fallen.py
figuren.py
einmal.py
klappen.py transparent gelb
klappen.py rot blau
klappen.py gruen
welten.py rot
welten.py blau
welten.py gelb
welten.py rot 360 740
welten.py gelb 360 740
welten.py gruen 740 360
welten.py blau 740 360
hoch.py 740
hoch.py 640
handy.py
app.py
start.py
anzeige.py
warnung.py
probespiel.py
quer.py
platz.py
zaeh.py speicher
welten.py gruen 360 640 mass
welten.py gelb 720 330 mass
welten.py blau 360 640 mass
welten.py rot 720 330 mass
welten.py rot 360 640 mass
welten.py gelb 360 640 mass
welten.py gruen 640 330 mass
welten.py blau 640 330 mass
welten.py rot 800 1280 mass
welten.py gelb 800 1280 mass
welten.py blau 1280 800'''.split('\n')
for p in glob.glob('bau/t[0-9]*'): os.remove(p)
LEISE = dict(creationflags=subprocess.BELOW_NORMAL_PRIORITY_CLASS) if os.name == 'nt' else {}   # der Rechner bleibt nebenher benutzbar
def lauf(nr):
    t = time.time()
    with open(f'bau/t{nr + 1:02}', 'w', encoding='utf-8') as aus:
        try: gut = subprocess.run([sys.executable, 'test/' + LISTE[nr].split()[0], *LISTE[nr].split()[1:]], stdin=subprocess.DEVNULL, stdout=aus, stderr=subprocess.STDOUT, env=werkzeug.umgebung, timeout=1500, **LEISE).returncode == 0
        except subprocess.TimeoutExpired: gut = False
    print(f'{"gut  " if gut else "FEHLT"} {nr + 1:02} {LISTE[nr]} ({time.time() - t:.0f} s)'); return gut
n = int(sys.argv[1]) if len(sys.argv) > 1 else L if (L := werkzeug.L.get('zugleich')) else max(2, (os.cpu_count() or 4) // 2)
with cf.ThreadPoolExecutor(n) as becken: gut = list(becken.map(lauf, range(len(LISTE))))
for nr, g in enumerate(gut):
    if not g: print('erster Versuch:', ' / '.join(z for z in open(f'bau/t{nr + 1:02}', encoding='utf-8', errors='replace').read().split('\n') if z.strip() and not z.startswith('ok'))[-900:]); print('zweiter Versuch:'); gut[nr] = lauf(nr)   # der Grund bleibt stehen, sonst wäre ein Wackler nicht aufzuklären
for nr, g in enumerate(gut):
    if not g: print(f'--- {nr + 1:02} {LISTE[nr]}'); print('\n'.join(z for z in open(f'bau/t{nr + 1:02}', encoding='utf-8', errors='replace').read().split('\n') if not z.startswith('ok'))[-2500:])
print('ALLES GUT' if all(gut) else 'FEHLER in ' + ', '.join(LISTE[i] for i, g in enumerate(gut) if not g)); sys.exit(not all(gut))
