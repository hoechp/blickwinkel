#!/usr/bin/env python3
"""Blickwinkel spielen ohne Bildschirm: Lage und erlaubte Züge als Text, Bilder nur auf Wunsch. Gedacht für Sprachmodelle, die das Spiel prüfen.
Dahinter läuft unsichtbar das echte Spiel, also dieselben Regeln, Worte und Bilder wie auf dem Handy. Vorher einmal: python bau.py

python spielen.py <partie> neu [farbe] [saat=7] [bot=GUT ab=12]   neue Partie; mit bot und ab spielt der Computer die ersten Begegnungen
python spielen.py <partie> lage                                   wie es steht und was jetzt geht
python spielen.py <partie> zug <code> [<code> …]                  ein Zug oder mehrere nacheinander; hält an, sobald einer nicht mehr geht
python spielen.py <partie> bild [hoch|quer] [farbe]               Bild der jetzigen Lage, gibt den Pfad aus
python spielen.py <partie> farbe <farbe>                          dieselbe Partie in einer anderen Welt
python spielen.py <partie> deck | geschichte                      alle eigenen Karten | die Partie als Erzählung
python spielen.py <partie> szene <name>                           besondere Lage zum Ansehen: bau vier hilfe dieb sturm tuer heim sieg tot …
python spielen.py <partie> notiz "<Text>"                         Fund festhalten, mit Stand und Zügen zum Nachspielen
python spielen.py <partie> kopie <neuer Name>                     Abzweig, um zwei Wege zu vergleichen
python spielen.py <partie> dialog                                 Befehle zeilenweise von der Eingabe, ohne Neustart dazwischen (schneller)
python spielen.py liste                                           alle Partien

farbe: transparent rot gruen gelb blau. Anhang --json gibt Daten statt Text.
<partie> ist ein frei gewählter Name; alles liegt in bau/spiel/. Verschiedene Partien dürfen gleichzeitig laufen, dieselbe nicht.
Zugcodes stehen in der Lage: S1.0:2 = Karte S1, Stufe 0, auf Gegenüber 2 · S2.0 = Karte ohne Ziel oder für dich · 1, 2, 3 = Auswahl · k5 = Karte im Deck
· nichts = ausschlagen, weiter · ende = Runde beenden · dazu = noch etwas dazunehmen · um = umkehren · fertig = Auswahl bestätigen.

In Python:  from spielen import Partie
            with Partie('test', neu=True, farbe='rot', saat=7) as p: l = p.lage(); p.zug(l['zuege'][0]['code']); p.bild('quer')"""
import json, os, re, shutil, sys, time
W = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [W, W + '/test']; import browser
ORT = W + '/bau/spiel'; FARBEN = ('transparent', 'rot', 'gruen', 'gelb', 'blau'); MASS = dict(hoch=(360, 780), quer=(780, 360))
class Fehler(Exception): pass
class Partie:
    def __init__(s, name, neu=False, farbe='rot', saat=None, bot=None, ab=0):
        if not re.fullmatch(r'[\w-]{1,40}', name): raise Fehler('Name der Partie: nur Buchstaben, Ziffern, - und _')
        if not os.path.exists(W + '/bau/web/index.html'): raise Fehler('Erst bauen: python bau.py')
        s.name, s.datei = name, f'{ORT}/{name}.json'; os.makedirs(ORT, exist_ok=True); s.fassung = json.load(open(W + '/bau/web/fassung.json', encoding='utf-8'))['inhalt']; s.seite = None
        if neu: s.d = dict(speicher={}, zuege=[], bilder=0, notizen=0)
        elif os.path.exists(s.datei): s.d = json.load(open(s.datei, encoding='utf-8'))
        else: raise Fehler(f'Partie „{name}“ gibt es nicht. Beginnen: python spielen.py {name} neu rot')
        s._oeffne()
        try:
            if neu: s._neu(farbe, saat, bot, ab)
            elif s.d['speicher'] and s.js('api.erster===true'): raise Fehler('Das Spiel wurde seither geändert, dieser Spielstand passt nicht mehr. Neue Partie beginnen.')
        except BaseException: s.zu(); raise
    def _oeffne(s):
        vorab = 'try{for(const [k,v] of Object.entries(' + json.dumps(s.d['speicher']) + '))localStorage.setItem(k,v)}catch(e){}'
        s.seite = browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=780, handy=True, ruhig=True, vorab=vorab)
        for _ in range(200):
            if s.js("typeof api!='undefined'&&typeof FAKT!='undefined'&&!!document.querySelector('#skin *')"): break
            time.sleep(.05)
        else: raise Fehler('Das Spiel startet nicht: ' + '; '.join(s.seite.meldungen[:3]))
        import lagen; s.szenen = lagen.LAGE; s.js(lagen.HILF); s.js(open(W + '/test/spielen.js', encoding='utf-8').read() + ';0')
        s.js("window.echt=api.zug;api.zug=(...z)=>window.frei?echt(...z):false;window.mit=f=>{window.frei=1;try{return f()}finally{window.frei=0}};0")   # das Spiel beendet Runden sonst nach kurzer Zeit von selbst
    def js(s, t): return s.seite.js(t)
    def _neu(s, farbe, saat, bot, ab):
        import random, werte
        if farbe not in FARBEN: raise Fehler('Farben: ' + ' '.join(FARBEN))
        saat = random.randrange(1, 60000) if saat is None else int(saat) % 65536; s.d['beginn'] = dict(farbe=farbe, saat=saat, bot=bot, ab=int(ab))
        s.js(f"mit(()=>{{skinWechsel(SKINS.find(x=>x.id=='{farbe}'));api.erster=false;api.neu([{saat},4660],[])}});0")
        if bot:
            if bot.upper() not in werte.BOTS: raise Fehler('Computerspieler: ' + ' '.join(werte.BOTS))
            s.js(f'mit(()=>SPIELEN.abBot({list(werte.BOTS).index(bot.upper())},{saat},4660,{int(ab)}));0')
        s.sichere()
    def sichere(s):
        s.d['speicher'] = s.js('(()=>{sichern();return Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))})()'); s.d['fassung'] = s.fassung
        json.dump(s.d, open(s.datei + '.neu', 'w', encoding='utf-8'), ensure_ascii=False); os.replace(s.datei + '.neu', s.datei)
    def lage(s): return dict(partie=s.name, **s.js('SPIELEN.lage()'), **s._fehler())
    def zug(s, *codes):
        r = s.js(f'mit(()=>SPIELEN.spiele({json.dumps(codes)}))'); s.d['zuege'] += [x['code'] for x in r['geschehen']]; s.sichere(); return dict(**r, lage=s.lage())
    def farbe(s, f):
        if f not in FARBEN: raise Fehler('Farben: ' + ' '.join(FARBEN))
        s.js(f"mit(()=>skinWechsel(SKINS.find(x=>x.id=='{f}')));0"); s.sichere(); return s.lage()
    def szene(s, n):
        if n not in s.szenen: raise Fehler('Szenen: ' + ' '.join(s.szenen))
        s.js(f"mit(()=>{{neu(aktiv.id);{s.szenen[n]}}});0"); s.d['zuege'] = ['szene:' + n]; s.sichere(); return s.lage()
    def bild(s, lage='hoch', farbe=None):
        if lage not in MASS or farbe and farbe not in FARBEN: raise Fehler('bild [hoch|quer] [' + '|'.join(FARBEN) + ']')
        alt = s.js('aktiv.id'); p = s.seite; p.ruf('Emulation.setEmulatedMedia', features=[dict(name='prefers-reduced-motion', value='no-preference'), dict(name='pointer', value='coarse')]); p.groesse(*MASS[lage], 2)
        if farbe and farbe != alt: s.js(f"skinWechsel(SKINS.find(x=>x.id=='{farbe}'));0")
        else: s.js('aktiv.zeige(api,[]);0')
        p.warte(1.6); s.d['bilder'] += 1; z = f"{ORT}/{s.name}-{s.d['bilder']:03}-{farbe or alt}-{lage}.png"; p.foto(z); r = dict(bild=os.path.normpath(z), auffaellig=s.js('SPIELEN.enger()'), **s._fehler())
        if farbe and farbe != alt: s.js(f"skinWechsel(SKINS.find(x=>x.id=='{alt}'));0")
        s.sichere(); return r
    def deck(s): return s.js('SPIELEN.deck()')
    def geschichte(s): return s.js('SPIELEN.geschichte()')
    def notiz(s, t):
        s.sichere(); s.d['notizen'] += 1; l = s.lage(); k = f"{s.name}-fund{s.d['notizen']}"; s.sichere(); shutil.copy(s.datei, f'{ORT}/{k}.json')
        with open(f'{ORT}/{s.name}.md', 'a', encoding='utf-8') as f: f.write(f"## Fund {s.d['notizen']}: {t}\n\nStand ansehen: `python spielen.py {k} lage` · Fassung {s.fassung} · Beginn {json.dumps(s.d['beginn'])} · nach {len(s.d['zuege'])} Zügen: `{' '.join(s.d['zuege'][-25:])}`\n\n```\n{als_text(l)}\n```\n\n")
        return dict(notiz=os.path.normpath(f'{ORT}/{s.name}.md'), stand=k)
    def kopie(s, n):
        if not re.fullmatch(r'[\w-]{1,40}', n) or os.path.exists(f'{ORT}/{n}.json'): raise Fehler('Name ungültig oder schon vergeben')
        shutil.copy(s.datei, f'{ORT}/{n}.json'); return dict(kopie=n)
    def _fehler(s): m = [x for x in s.seite.meldungen if 'favicon' not in x]; return dict(spielfehler=m[:5]) if m else {}
    def zu(s):
        if s.seite: s.seite.__exit__(None, None, None); s.seite = None
    def __enter__(s): return s
    def __exit__(s, *a): s.zu()
def als_text(l):
    w = l['worte']; o = [f"{l['welt']} · {l['phase']} · {l['begegnung']} Begegnungen geschafft · Durchgang {l['durchgang']} · {l['ort']}",
         f"Du: {w['leben']} {l['leben']}/{l['lebenmax']} · {w['stress']} {l['stress']} (Grund {l['sockel']}, Gegenüber ×{l['gegnerfaktor']}) · {w['beute']} {l['beute']}" + (f" · Vorhaben {l['vorhaben']}/{l['vorhaben_soll']}" if l['vorhaben_soll'] else '') + f" · {w['deck']} {l['deck']}"]
    if l['regeln']: o.append('Dauerregeln: ' + ' · '.join(l['regeln']))
    if l['phase'] == 'kampf':
        o += [f"Runde {l['runde']}: {w['ene']} {l['energie']} · {w['rue']} {l['ruestung']}" + (f" · auf dir liegt {w['gift']} {l['gift']}" if l['gift'] else '') + f" · Stapel {l['stapel']}, Ablage {l['ablage']}"] + ['  ' + x for x in l['hinweise']]
        for g in l['gegner']:
            z = '' if g.get('friedlich') else f"{w['bau_l']} {g['fehlt']}" if g.get('bau') else f"{w['g_leben']} {g['leben']}/{g['max']}" + ''.join(f' · {w[k]} {g[q]}' for k, q in (('g_rue', 'ruestung'), ('g_gift', 'gift')) if g[q])
            o.append(f"[{g['nr']}] {g['name']}" + (f': {z}' if z else '') + (f"\n    jetzt: {g['jetzt']}" if g.get('jetzt') else '') + (f"\n    danach: {' → '.join(g['danach'])}" if g.get('danach') else '') + ''.join('\n    ' + x for x in g.get('stand', []) + g['eigenarten']))
        o.append('Hand:'); o += [f"  {k['code']:7}{k['name']} ({w['ene']} {k['kosten']}): {k['text']}" + (f"  ×{k['mal']}" if k['mal'] > 1 else '') + ('' if k['spielbar'] else '  [geht gerade nicht]') for k in l['hand']]
    elif l.get('titel'): o.append(l['titel'])
    if l.get('erklaerung'): o.append('Erklärung: ' + l['erklaerung'])
    if l.get('schluss'): o.append(('GEWONNEN. ' if l['sieg'] else 'VORBEI. ') + l['schluss'])
    if l['zuege']: o.append('Züge:'); o += [f"  {z['code']:9}{z['text']}" + (f"  ⇒ {z['folge']}" if z.get('folge') else '') for z in l['zuege']]
    if l.get('spielfehler'): o.append('FEHLERMELDUNG DES SPIELS (bitte notieren): ' + ' | '.join(l['spielfehler']))
    return '\n'.join(o)
def zeige(r, roh):
    if roh: return json.dumps(r, ensure_ascii=False, indent=1)
    if isinstance(r, list): return '\n'.join(x if isinstance(x, str) else f"{x['mal']}× {x['code']:7}{x['name']} ({x['preis']}): {x['text']}" for x in r)
    if 'geschehen' in r: return '\n'.join([f"> {x['code']} ({x['text'][:60]})" + ''.join('\n    ' + y for y in x['danach']) for x in r['geschehen']] + ([f"ANGEHALTEN: {r['halt']}"] if r.get('halt') else []) + ['', als_text(r['lage'])])
    return als_text(r) if 'zuege' in r else '\n'.join(f'{k}: {" | ".join(v) if isinstance(v, list) else v}' for k, v in r.items() if v)
def tu(p, was, a):
    f = dict(lage=p.lage, zug=p.zug, farbe=p.farbe, szene=p.szene, bild=p.bild, deck=p.deck, geschichte=p.geschichte, kopie=p.kopie, notiz=lambda *t: p.notiz(' '.join(t))).get(was)
    if not f or was in ('zug', 'notiz', 'kopie', 'farbe', 'szene') and not a or was in ('lage', 'deck', 'geschichte') and a or was in ('farbe', 'szene', 'kopie') and len(a) > 1 or was == 'bild' and len(a) > 2: raise Fehler(f'Befehl „{was}“ unklar. Hilfe: python spielen.py')
    return f(*a)
def main(a):
    roh = '--json' in a; a = [x for x in a if x != '--json']
    if a[:1] == ['liste']: return print('\n'.join(sorted(x[:-5] for x in os.listdir(ORT) if x.endswith('.json'))) if os.path.isdir(ORT) else 'noch keine')
    if len(a) < 2: return print(__doc__)
    n, was, *r = a
    if was == 'neu':
        k = dict(x.split('=', 1) for x in r if '=' in x); f = [x for x in r if '=' not in x]
        if set(k) - {'saat', 'bot', 'ab'} or len(f) > 1: raise Fehler('neu [farbe] [saat=7] [bot=GUT ab=12]')
        with Partie(n, neu=True, farbe=(f or ['rot'])[0], **k) as p: print(zeige(p.lage(), roh))
    else:
        with Partie(n) as p:
            if was != 'dialog': return print(zeige(tu(p, was, r), roh))
            for z in sys.stdin:
                if z.strip() in ('', 'schluss'): continue
                b, *t = z.split()
                try: print(zeige(tu(p, b, t), roh), '\n---', flush=True)
                except Fehler as e: print('FEHLER:', e, '\n---', flush=True)
if __name__ == '__main__':
    for x in (sys.stdout, sys.stdin): x.reconfigure(encoding='utf-8')
    try: main(sys.argv[1:])
    except Fehler as e: sys.exit(f'FEHLER: {e}')
