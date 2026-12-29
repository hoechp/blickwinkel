"""Was sich öffnen lässt, geht beim ersten Tipp auf und bleibt offen: jede Klappe, jedes Fenster, jede Auswahl, in jeder Welt, auch nach dem Wechsel aus einer anderen Welt, bei kurzem und langem Tipp und bei träger Anzeige.
python3 test/klappen.py [skin …]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lagen import HILF, LAGE, W, bereit, browser
f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Klappen: ' + n, '' if ok else m)
SICHT = "(e=>{e.scrollIntoView({block:'center'});const r=(e.querySelector('summary b,summary span')||e).getBoundingClientRect(),x=(r.x+Math.min(r.width/2,60))*GROSS,y=(r.y+Math.min(r.height/2,14))*GROSS,t=document.elementFromPoint(x,y);return [x,y,!!t&&(e.contains(t)||t.contains(e))]})(%s)"
TRAEG = "window.traege||(window.traege=1,addEventListener('pointerup',()=>{if(window.lahm){const t=Date.now();while(Date.now()-t<window.lahm);}},true));0"
def tipp(s, x, y, halten=.03):
    s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}]); s.warte(halten); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
def druck(s, wahl, halten=.03, warten=.45):
    s.js(f"(e=>e&&e.scrollIntoView({{block:'center'}}))({wahl});0"); s.warte(.3); x, y, frei = s.js(SICHT % wahl); tipp(s, x, y, halten); s.warte(warten); return frei
VOR = {'transparent': 'gelb', 'rot': 'transparent', 'gruen': 'rot', 'gelb': 'gruen', 'blau': 'transparent'}
SEITEN = [('Ende', LAGE['tot'], None), ('Kampf, Geschichte', "rein(nr('GHUL','SOELDNER'));runde()", 'zuletzt'), ('zu Hause, Geschichte', LAGE['heim'], 'zuletzt'), ('Kampf, Stein', "rein(nr('GIFTER'));runde()", 'stein')]
ALLE = "[...api.ort.querySelectorAll('details')].filter(x=>x.offsetParent&&(!x.parentElement.closest('details')||x.parentElement.closest('details').open))"
for skin in sys.argv[1:] or ('transparent', 'rot', 'gruen', 'gelb', 'blau'):
    with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=780, handy=True) as s:
        bereit(s); s.js(HILF); s.js(TRAEG); zahl = 0
        for name, tat, o in SEITEN:                          # Klappen
            s.js(f"neu('{VOR[skin]}');{tat};skinWechsel(SKINS.find(x=>x.id=='{skin}'));api.ui.neu='';api.ui.o={repr(o) if o else 'null'};aktiv.zeige(api,[]);window.lahm=0"); s.warte(.6); n = s.js(ALLE + '.length'); m = []
            for i in range(min(n, 5)):
                for art, halten, lahm in (('kurz', .03, 0), ('lang', .35, 0), ('träge', .03, 220)):
                    w = f"{ALLE}[{i}]"; s.js(f"window.lahm={lahm};window.kl=0;({w}).addEventListener('toggle',()=>++window.kl);0"); a = s.js(f"({w}).open"); frei = druck(s, w, halten); b = s.js(f"({w}).open"); zahl += 1
                    if a == b: m.append((i, art, 'blieb ' + ('auf' if a else 'zu'), 'frei' if frei else 'verdeckt', s.js("window.kl")))
                    s.js("window.lahm=0"); 
                    if not s.js(f"({w}).open"): s.js(f"({w}).open=true"); s.warte(.1)
                s.js("aktiv.zeige(api,[])"); s.warte(.15)
                if not s.js(f"({ALLE}[{i}]||{{}}).open"): m.append((i, 'nach dem Neuzeichnen zu'))
            soll(f'{skin}, {name}: {n} Klappen', not m, m[:6])
        m = []                                              # Fenster und Knöpfe, die etwas zeigen
        for lage in ("rein(nr('GHUL','SOELDNER'))", LAGE['heim'], LAGE['weg'], LAGE['tot']):
            s.js(f"neu('{VOR[skin]}');{lage};skinWechsel(SKINS.find(x=>x.id=='{skin}'));api.ui.neu='';api.ui.o=null;aktiv.zeige(api,[])"); s.warte(.6)
            for ziel in s.js("[...new Set([...api.ort.querySelectorAll('[data-o]')].filter(x=>x.offsetParent).map(x=>x.dataset.o))]"):
                for lahm in (0, 220):
                    s.js(f"api.ui.o=null;aktiv.zeige(api,[]);window.lahm={lahm}"); s.warte(.15); druck(s, f"[...api.ort.querySelectorAll('[data-o=\"{ziel}\"]')].find(x=>x.offsetParent)"); zahl += 1
                    if s.js("api.ui.o") != ziel: m.append((lage[:20], ziel, lahm, 'ist nicht offen', s.js("api.ui.o"))); continue
                    for u in (s.js("[...api.ort.querySelectorAll('.tafel [data-o],.ueber [data-o]')].map(x=>x.dataset.o)") if ziel == 'menue' and not lahm else []):
                        s.js("api.ui.o='menue';aktiv.zeige(api,[])"); s.warte(.15); druck(s, f"api.ort.querySelector('.tafel [data-o=\"{u}\"],.ueber [data-o=\"{u}\"]')"); zahl += 1
                        if s.js("api.ui.o") != u: m.append(('Menü', u, s.js("api.ui.o")))
                    druck(s, "api.ort.querySelector('[data-zu]')")
                    if s.js("api.ui.o") is not None: m.append((lage[:20], ziel, 'geht nicht zu'))
        soll(f'{skin}: jedes Fenster öffnet, bleibt und schließt', not m, m[:8]); m = []
        s.js("window.lahm=0;api.ui.o='mit';aktiv.zeige(api,[])"); s.warte(.3)
        for i in range(s.js("api.ort.querySelectorAll('[name=mit]').length")):
            for lahm in (0, 220):
                s.js(f"window.lahm={lahm}"); a = s.js(f"[api.ort.querySelectorAll('[name=mit]')[{i}].type,api.ort.querySelectorAll('[name=mit]')[{i}].checked]"); druck(s, f"api.ort.querySelectorAll('[name=mit]')[{i}].closest('label')"); b = s.js(f"api.ort.querySelectorAll('[name=mit]')[{i}].checked"); zahl += 1
                if not b: m.append((i, lahm, a, b))
        soll(f'{skin}: Auswahl der Mitspieler hält', not m, m[:6])
        t = s.js("window.lahm=0;api.ui.o='menue';aktiv.zeige(api,[]);(document.querySelector('[data-ton]')||{}).textContent||''"); s.warte(.2)
        if t: druck(s, "document.querySelector('[data-ton]')"); u = s.js("document.querySelector('[data-ton]').textContent"); druck(s, "document.querySelector('[data-ton]')"); druck(s, "document.querySelector('[data-ton]')"); druck(s, "document.querySelector('[data-ton]')"); print('      Klangstufen:', t, '→', u, '→ nach vier Tipps', s.js("document.querySelector('[data-ton]').textContent"))
        x = [x for x in s.meldungen if 'favicon' not in x]; soll(f'{skin}: keine Fehlermeldungen, {zahl} Tipps', not x, x[:3])
sys.exit(f > 0)
