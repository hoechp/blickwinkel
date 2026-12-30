"""Holt fertige Bilder aus dem Ordner bilder_fertig in lokal.json (Rot) oder nimmt die hier gemalten (Gelb, Blau: malen.py, Auswahl in auftraege/wahl.json), prüft sie und legt sie verkleinert in die Welt: python3 bilder/einbauen.py <rot|gelb|blau> [stufe]
   Urbilder liegen unter ~/arbeit/blickwinkel-bilder (nicht im Git). Grüne Flächen werden durchsichtig; ihre Lage steht danach in skins/<welt>/lagen.js.
   Ein Bild, das nur in der Größe abweicht, wird trotzdem genommen; Fehlendes zeichnet das Spiel weiter selbst."""
import glob, hashlib, json, os, shutil, subprocess, sys
from PIL import Image, ImageChops
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(H); Z = os.path.expanduser('~/arbeit/blickwinkel-bilder'); sys.path.insert(0, W); import werkzeug; FERN = werkzeug.L.get('bilder_fertig'); w = sys.argv[1]; st = int(sys.argv[2]) if len(sys.argv) > 2 else 9
Image.MAX_IMAGE_PIXELS = 60_000_000
def hochkant(p):                                                                  # ein Bild aus der zweiten Perspektive von Rot; im Spiel so groß wie sein Gegenstück in Seitenansicht
    o = f'{W}/skins/rot/bilder/' + '/'.join(p.replace(os.sep, '/').split('/')[-2:])[:-4] + '.webp'; i = Image.open(p).convert('RGBA'); g = 900 if os.path.basename(p).startswith(('B_', 'DIEB')) else 720
    if 'figuren' in o and i.width > g: i = i.resize((g, g), Image.LANCZOS)
    os.makedirs(os.path.dirname(o), exist_ok=True); i.save(o, quality=80, method=6); return os.path.getsize(o)
def licht(p):                                                                    # Held im Fackellicht, sein Schatten, Böden fürs Hochformat
    n = os.path.basename(p)[:-4]; i = Image.open(p); art, g, q = ('orte', (1536, 1152), 80) if n.endswith('_boden') else ('schatten_hoch', (1080, 720), 60) if n.endswith('_schatten') else ('figuren_hoch', (720, 720), 82)
    o = f'{W}/skins/rot/bilder/{art}/{n.removesuffix("_schatten")}.webp'; os.makedirs(os.path.dirname(o), exist_ok=True); (i if i.size == g else i.resize(g, Image.LANCZOS)).save(o, quality=q, method=6); return os.path.getsize(o)
if w == 'rot-licht':  # python3 bilder/einbauen.py rot-licht: Ordner rot_licht in lokal.json mit fertig/ und platzierung.json
    import concurrent.futures; Q = werkzeug.L.get('rot_licht') or sys.exit('In lokal.json fehlt rot_licht'); l = sorted(glob.glob(Q + '/fertig/*.png'))
    with concurrent.futures.ThreadPoolExecutor(6) as pool: m = sum(pool.map(licht, l))
    f = {k: [*v['fackel']['kopf'], v['fackel']['boden_y'], v['fackel']['hoehe'], int(v['fackel']['sichtbar'])] for k, v in json.load(open(Q + '/platzierung.json', encoding='utf-8'))['haltungen'].items()}
    open(f'{W}/skins/rot/fackel_hoch.js', 'w', encoding='utf-8', newline='\n').write('/* Rot hochkant, je Haltung (aus bilder/einbauen.py rot-licht): Kopf der Fackel als Anteil am Figurenbild, wo ihr Licht auf dem Boden steht, wie hoch es für die Schatten der Gegner ist, ob die Flamme zu sehen ist */\nconst ROTFACKEL_HOCH = ' + json.dumps(f) + ';\n')
    print(f'{len(l)} Bilder eingebaut, {m // 1024} KB'); sys.exit()
if w == 'rot-licht-quer':  # python3 bilder/einbauen.py rot-licht-quer: Ordner rot_licht_quer in lokal.json mit fertig/ und platzierung.json: der Held in Seitenansicht, die Fackel schon in der Hand
    import concurrent.futures; Q = werkzeug.L.get('rot_licht_quer') or sys.exit('In lokal.json fehlt rot_licht_quer'); d = json.load(open(Q + '/platzierung.json', encoding='utf-8'))['haltungen']
    def quer(n): i = Image.open(f'{Q}/fertig/{n}.png').convert('RGBA'); o = f'{W}/skins/rot/bilder/figuren/{n}.webp'; i.save(o, quality=82, method=6); return os.path.getsize(o)
    with concurrent.futures.ThreadPoolExecutor(6) as pool: m = sum(pool.map(quer, d))
    open(f'{W}/skins/rot/fackel.js', 'w', encoding='utf-8', newline='\n').write('/* Rot quer, je Haltung (aus bilder/einbauen.py rot-licht-quer): Kopf der Fackel als Anteil am quadratischen Figurenbild; dort sitzen Flamme und Licht */\nconst ROTFACKEL = ' + json.dumps({k: v['fackel']['kopf'] for k, v in d.items()}) + ';\n')
    print(f'{len(d)} Bilder eingebaut, {m // 1024} KB'); sys.exit()
if w == 'rot-hoch':   # python3 bilder/einbauen.py rot-hoch: eigener Ordner (rot_hoch in lokal.json) mit figuren_hoch, effekte_hoch und fackel.json
    import concurrent.futures; Q = werkzeug.L.get('rot_hoch') or sys.exit('In lokal.json fehlt rot_hoch: der Ordner mit figuren_hoch und effekte_hoch'); l = [p for p in sorted(glob.glob(Q + '/*_hoch/*.png')) if not os.path.basename(p).startswith('held')]   # der Held kommt aus rot-licht
    with concurrent.futures.ThreadPoolExecutor(6) as pool: m = sum(pool.map(hochkant, l))
    print(f'{len(l)} Bilder eingebaut, {m // 1024} KB'); sys.exit()
os.makedirs(Z + '/roh', exist_ok=True); subprocess.run([sys.executable, H + '/auftrag.py', Z], check=True, stdout=subprocess.DEVNULL); liste = {x['datei']: x for x in json.load(open(Z + '/liste.json', encoding='utf-8')) if x['datei'].startswith(w + '/') and x['stufe'] <= st}
if w == 'rot': liste = {n: x for n, x in liste.items() if not ('/figuren/held' in n and not n.endswith(('_rast.png', '_gefallen.png')))}   # der Held kommt aus rot-licht-quer
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
HIER = w in ('gelb', 'blau'); da = {}; fremd = []
if HIER:
    for n, q in json.load(open(Z + '/auftraege/wahl.json', encoding='utf-8')).items():
        if n.startswith(w + '/'): da[n + '.png'] = q; liste.setdefault(n + '.png', dict(stufe=1, alpha=True))
else:
    fertig = glob.glob(f'{FERN}/{w}/**/*.png', recursive=True) if FERN else sys.exit('In lokal.json fehlt bilder_fertig: der Ordner mit den fertigen Bildern')
    da = {os.path.relpath(p, FERN).replace(os.sep, '/'): sha(p) for p in fertig}; fremd = [n for n in da if n not in liste]
    for n, h in da.items():
        if n not in liste: continue
        p = f'{Z}/fertig/{n}'; os.makedirs(os.path.dirname(p), exist_ok=True)
        if not (os.path.exists(p) and sha(p) == h): shutil.copyfile(f'{FERN}/{n}', p)
def kern(u):                                                                     # Lage der grünen Fläche ohne verirrte Punkte: Zeilen und Spalten, die zu mindestens einem Viertel grün sind
    m = u.point(lambda v: 255 if v > 120 else 0); t = lambda q, g: [k for k, v in enumerate(q) if v > g]; X = t(m.resize((u.width, 1), Image.BOX).getdata(), 40); Y = t(m.resize((1, u.height), Image.BOX).getdata(), 40); return (X[0], Y[0], X[-1] + 1, Y[-1] + 1) if X and Y else None
def ziel(n, x):                                                                  # längste Seite im Spiel, für 1080 × 2340 Punkte
    t = n.split('/'); return 1920 if '_quer' in n and '/szenen/' in n else dict(figuren=900 if 'B_' in t[-1] else 720, ziele=1000, orte=1600, karten=420, gesandte=640, szenen=1700, daheim=1200, sachen=460, dinge=360, leute=760).get(t[1], 1000)
def eins(nx):                                                                   # ein Bild; schon Eingebautes bleibt, wenn das Urbild nicht neuer ist und keine freie Fläche zu messen ist
    n, x = nx; lagen = {}
    p = f'{Z}/roh/{da[n]}.png' if HIER and n in da else f'{Z}/fertig/{n}'
    if n not in da or not os.path.exists(p): return None
    o = f'{W}/skins/{w}/bilder/{n[len(w) + 1:-4]}.webp'; gr = x.get('gruen') or n.endswith(('bahn_raum.png', '_quer.png', 'bahn_quer_raum.png', '_quer_geraet.png')) or '/stube' in n or '/tisch' in n
    if not gr and os.path.exists(o) and os.path.getmtime(o) > max(os.path.getmtime(p), WAHLZEIT): return lagen, os.path.getsize(o)
    i = Image.open(p); i.load(); i = i.convert('RGBA')
    if '/dinge/' in n and w == 'gelb' or '/leute/' in n: i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    if gr:
        R, G, B, A = i.split(); u = ImageChops.subtract(G, ImageChops.lighter(R, B)); a = u.point([255 if v < 24 else 0 if v > 170 else round(255 * (170 - v) / 146) for v in range(256)]); k = kern(u)
        if k and '/tisch' not in n: lagen[n[:-4]] = [round(100 * q, 2) for q in (k[0] / i.width, k[1] / i.height, (k[2] - k[0]) / i.width, (k[3] - k[1]) / i.height)]
        i = Image.merge('RGBA', (R, ImageChops.subtract(G, u), B, ImageChops.darker(A, a)))
    if '/tisch' in n: i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())   # nur die Platte, Hinterkante oben
    f = min(1, ziel(n, x) / max(i.size)); i = i.resize((round(i.width * f), round(i.height * f)), Image.LANCZOS)
    if i.getchannel('A').getextrema()[0] == 255: i = i.convert('RGB')
    os.makedirs(os.path.dirname(o), exist_ok=True); i.save(o, quality=80, method=6); return lagen, os.path.getsize(o)
import concurrent.futures
WAHLZEIT = os.path.getmtime(Z + '/auftraege/wahl.json') if HIER else 0; lagen = {}; menge = 0; n0 = 0
with concurrent.futures.ThreadPoolExecutor(3) as pool:
    for r in pool.map(eins, sorted(liste.items())):
        if r: lagen.update(r[0]); menge += r[1]; n0 += 1
if lagen: open(f'{W}/skins/{w}/lagen.js', 'w', encoding='utf-8').write(f'/* Lage der freien Flächen in den Bildern, in % (aus bilder/einbauen.py) */\nconst LAGEN_{w.upper()} = {json.dumps(lagen)};\n')
print(f'{n0} von {len(liste)} Bildern eingebaut, {menge // 1024} KB' + (f'; nicht bestellt: {", ".join(fremd[:8])}' if fremd else ''))
