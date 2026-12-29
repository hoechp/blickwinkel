#!/usr/bin/env python3
"""Baut den Prototyp: Tabellen, Kern als WebAssembly, alle Skins, alles in eine Datei: bau/deckbau.html"""
import base64, glob, json, os, subprocess, sys
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); import erzeuge, werkzeug
erzeuge.schreibe()
subprocess.run([werkzeug.clang(), '--target=wasm32', '-O3', '-std=gnu11', '-nostdlib', '-ffreestanding', '-fvisibility=hidden', '-mbulk-memory', '-w', '-Ikern', '-Ibau/gen', '-I' + W + '/skins/frei', f'-fuse-ld={werkzeug.wasm_ld()}',
                '-Wl,--no-entry', '-Wl,--export-dynamic', '-Wl,--strip-all', '-Wl,-z,stack-size=262144', '-o', 'bau/kern.wasm', 'kern/kern.c', 'kern/bot.c', 'skins/bruecke.c'], check=True, env=werkzeug.umgebung)
lies = lambda p: open(p, encoding='utf-8').read()
WEB, PROBE = os.environ.get('WEB', 'bau/web'), bool(os.environ.get('PROBE'))   # PROBE: eigenständige Seite zum Ausprobieren, ohne Offline-Dienst und mit eigenem Speicher
skins = [d for d in sorted(glob.glob('skins/*/')) if os.path.exists(d + 'skin.js') and not d.startswith('skins/_')]
seite = lies('skins/seite.html')
def spalten(datei):
    """worte.txt, saetze.txt, namen.txt -> je Spalte ein Verzeichnis: Kern, Rot, Grün, Gelb, Blau"""
    l = lies('skins/' + datei).split('\n'); o = [{} for _ in range(5)]; i = 0
    while i < len(l):
        z = l[i]; i += 1
        if not z.strip() or z[0] == '#': continue
        f = z.split('|')
        if z[0] == '@': f = [z[1:]] + l[i:i + 5]; i += 5
        assert len(f) == 6 and all(f), f'skins/{datei}: ' + z; assert f[0] not in o[1], 'doppelt: ' + f[0]
        for d, w in zip(o, f[1:]):
            if w != '-' or datei != 'worte.txt': d[f[0]] = f[1] if w == '=' else w
    return o
def reden():
    """reden.txt -> { welt: { Kennung: [laufend, Überschrift, Meldung] } }, jeweils eine Liste gleichwertiger Fassungen"""
    o = {}; w = None
    for z in lies('skins/reden.txt').split('\n'):
        if not z.strip() or z[0] == '#': continue
        if z[0] == '@': w = o[z[1:].strip()] = {}; continue
        k, *r = z.split('|'); assert len(r) == 3 and k not in w, 'skins/reden.txt: ' + z; r[1] = w['='][1][0] if r[1] == '=' else r[1]; w[k] = [[] if x == '-' else [y.strip() for y in x.split('¦')] for x in r]
    for w, x in o.items(): fehlt = [g for g in erzeuge.w.GEGNER if g not in x]; assert not fehlt, f'skins/reden.txt @{w}: {fehlt}'
    return o
# fertige Bilder der Welten: skins/<welt>/bilder/….webp -> b/<inhalt>.webp; der Name nach Inhalt spart dem Handy das erneute Laden
import hashlib, shutil
BILDER = {}; os.makedirs(WEB + '/b', exist_ok=True)
for p in sorted(glob.glob('skins/*/bilder/**/*.webp', recursive=True)):
    n = p[6:-5].replace('/bilder/', '/'); z = 'b/' + hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10] + '.webp'; BILDER[n] = z
    if not os.path.exists(f'{WEB}/{z}'): shutil.copy(p, f'{WEB}/{z}')
for p in glob.glob(WEB + '/b/*'):
    if 'b/' + os.path.basename(p) not in BILDER.values(): os.remove(p)
# Klang: skins/<welt>/klang.txt sagt, was wann klingt; die Tondateien liegen in skins/<welt>/klang/ (oder zum Probehören in KLANG=<ordner>/<welt>/). Ohne Dateien bleibt alles still.
def klang():
    da, plan = {}, {}
    for d in sorted(glob.glob('skins/*/klang.txt')):
        w = d.split('/')[1]; ort = f"{os.environ['KLANG']}/{w}" if os.environ.get('KLANG') else f'skins/{w}/klang'; dat = {os.path.basename(p)[:-4]: p for p in glob.glob(ort + '/*.ogg')}; fehlt = set(); P = dict(auf={}, kulisse=[], zufall=[], musik=[], zeit={})
        if not dat: continue
        for nr, z in enumerate(lies(d).split('\n'), 1):
            if not z.strip() or z[0] == '#': continue
            f = [x.strip() for x in z.lstrip('~@♪!').split('|')]; hat = lambda x: [n for n in x.replace(',', ' ').split() if n in dat or fehlt.add(n)]
            try:
                if z[0] == '!': k = f[0].split(); P['zeit'].update(zip(k[::2], map(int, k[1::2]))); continue
                n = hat(f[0] if z[0] in '~@♪' else f[1])
                if not n: continue
                if z[0] == '~': P['kulisse'].append(dict(d=f'{w}/{n[0]}', db=float(f[1]), wann=f[2]))
                elif z[0] == '@': g = [int(x) for x in f[3].split('-')]; P['zufall'].append(dict(d=[f'{w}/{x}' for x in n], db=float(f[1]), wann=f[2], alle=[g[0], g[-1]], ab=float(f[4]) if len(f) > 4 else .02))
                elif z[0] == '♪': P['musik'].append(dict(d=f'{w}/{n[0]}', db=float(f[1]), wann=f[2], blende=float(f[3]) if len(f) > 3 else 3))
                else: g = f + ['', '', '', '', ''][len(f) - 2:]; P['auf'].setdefault(f[0], []).append(dict(d=[f'{w}/{x}' for x in n], db=float(g[2] or -10), ms=int(g[3] or 0), streu=float(g[4] or 4) / 100, kraft=float(g[5] or 0), hoehe=float(g[6] or 1)))
            except (ValueError, IndexError) as e: sys.exit(f'{d}:{nr}: {z} ({e})')
        plan[w] = P; print(f'Klang {w}: {len(dat)} Dateien' + (f', in der Tabelle, aber nicht da: {", ".join(sorted(fehlt))}' if fehlt else ''))
        for n, p in dat.items(): z = 'k/' + hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10] + '.ogg'; da[f'{w}/{n}'] = z; os.makedirs(WEB + '/k', exist_ok=True); os.path.exists(f'{WEB}/{z}') or shutil.copy(p, f'{WEB}/{z}')
    for p in glob.glob(WEB + '/k/*'):
        if 'k/' + os.path.basename(p) not in da.values(): os.remove(p)
    return da, plan
KLAENGE, KLANGPLAN = klang()
js = lambda n, d: f'const {n} = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
teile = {'KERNJS': lies('skins/kern.js'), 'RAHMEN': js('BILDER', BILDER) + js('KLAENGE', KLAENGE) + js('KLANGPLAN', KLANGPLAN) + lies('skins/rahmen.js') + lies('skins/klang.js') + js('WORTE', spalten('worte.txt')) + js('SAETZE', spalten('saetze.txt')) + js('NAMEN', spalten('namen.txt')) + js('KARTENNAMEN', [{}] + [{k: v.replace('~', '\u00ad') for k, v in x.items()} for x in spalten('karten.txt')[1:]]) + lies('skins/worte.js') + lies('skins/geschichte.js') + lies('skins/stein.js') + lies('skins/regie.js') + js('REDEN', reden()) + lies('skins/rede.js') + lies('skins/welt.js'), 'SKINS': '\n'.join(lies(p) for d in skins for p in sorted(glob.glob(d + '*.js'))), 'CSS': lies('skins/rahmen.css') + lies('skins/welt.css') + '\n'.join(lies(p) for d in skins for p in sorted(glob.glob(d + '*.css'))),
         'DATEN': json.dumps(erzeuge.daten(), ensure_ascii=False, separators=(',', ':')), 'WASM': base64.b64encode(open('bau/kern.wasm', 'rb').read()).decode()}
for k, v in teile.items(): assert '</script' not in v; seite = seite.replace('/*' + k + '*/', v)
import datetime, hashlib, shutil
NAME = 'Blickwinkel'; SYMBOLE = ['symbol-192.png', 'symbol-512.png', 'symbol-voll-192.png', 'symbol-voll-512.png']
app = lies('app/app.js'); sw = lies('app/sw.js'); inhalt = hashlib.sha1((seite + app + sw).encode()).hexdigest()[:6]
fassung = datetime.datetime.now().strftime('%d.%m. %H:%M'); seite = seite.replace('/*FASSUNG*/', fassung).replace('/*INHALT*/', inhalt); d = erzeuge.daten()
os.makedirs(WEB, exist_ok=True); schreib = lambda p, t: open(p, 'w', encoding='utf-8').write(t)
if PROBE:                                                    # eigener Speicher: die Probe rührt den Spielstand der App nicht an
    NAME += ' Vorschau'; eigen = "<script>{const l=localStorage,v='vorschau-';Object.defineProperty(window,'localStorage',{value:{getItem:k=>l.getItem(v+k),setItem:(k,w)=>l.setItem(v+k,w),removeItem:k=>l.removeItem(v+k)}})}</script>"
    schreib(WEB + '/index.html', seite.replace('<!--KOPF-->', '<link rel="manifest" href="manifest.json"><link rel="icon" href="symbol-192.png">' + eigen).replace('<!--APP-->', '').replace('<title>Blickwinkel<', f'<title>{NAME}<')); [shutil.copy('app/' + p, WEB) for p in SYMBOLE]
    schreib(WEB + '/manifest.json', json.dumps(dict(name=NAME, short_name='Vorschau', lang='de', id='./', start_url='./', scope='./', display='fullscreen', orientation='any', background_color='#15171c', theme_color='#15171c', icons=[dict(src='symbol-512.png', sizes='512x512', type='image/png'), dict(src='symbol-192.png', sizes='192x192', type='image/png')]), ensure_ascii=False)); print(f'{WEB}: {NAME}'); sys.exit()
schreib('bau/deckbau.html', seite.replace(js('BILDER', BILDER), 'const BILDER = {};\n').replace(js('KLAENGE', KLAENGE), 'const KLAENGE = {};\n'))   # eine einzelne Datei zum Verschicken
schreib(WEB + '/index.html', seite.replace('<!--KOPF-->', '<link rel="manifest" href="manifest.json"><link rel="icon" href="symbol-192.png"><link rel="apple-touch-icon" href="symbol-voll-192.png"><meta name="theme-color" content="#ffffff">').replace('<!--APP-->', '<script>' + app + '</script>'))
schreib(WEB + '/sw.js', sw); schreib(WEB + '/fassung.json', json.dumps(dict(fassung=fassung, inhalt=inhalt, stand=d['stand'], groesse=d['groesse'], dateien=['./', 'manifest.json'] + SYMBOLE + sorted({*BILDER.values(), *KLAENGE.values()}))))
schreib(WEB + '/manifest.json', json.dumps(dict(name=NAME, short_name=NAME, lang='de', id='./', start_url='./', scope='./', display='fullscreen', orientation='any', background_color='#15171c', theme_color='#ffffff',
        icons=[dict(src=f'symbol{v}-{n}.png', sizes=f'{n}x{n}', type='image/png', purpose=z) for n in (192, 512) for v, z in (('', 'any'), ('-voll', 'maskable'))])))
for p in SYMBOLE: shutil.copy('app/' + p, f'{WEB}/{p}')
print(f'bau/deckbau.html {len(seite) >> 10} KB · Kern {os.path.getsize("bau/kern.wasm") >> 10} KB · Skins: {", ".join(d.split("/")[1] for d in skins)}')
