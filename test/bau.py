"""Aufbauen (Schiff, Barrikade, Prachtkürbis, Urlaubsplan, Entstehendes): Rüstung, die man dorthin tippt oder zieht, kommt überall auf dem Gegenstand dort an und nirgends sonst; auf sich selbst getippt bleibt sie bei einem.
python3 test/bau.py [skin …]"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lagen import HILF, W, bereit, browser
f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Bau: ' + n, '' if ok else m)
LAGE = "neu('%s');rein(nr('BAU'));setz({leben:57,lebenmax:70,stress:23,ruestung:10,energie:3,g_leben:[29],g_max:[59],hand_n:3,hand:[0,1,2],deck_k:[%s]});api.ui.h=null;aktiv.zeige(api,[])"
PUNKTE = """(()=>{const o=[...document.querySelectorAll('[data-g]')].filter(x=>x.dataset.g=='0'),l=[];for(const e of o){const r=e.getBoundingClientRect();for(const a of [.15,.5,.85])for(const b of [.12,.35,.6,.88]){const x=(r.x+r.width*a)*GROSS,y=(r.y+r.height*b)*GROSS;const u=document.elementFromPoint(x,y);if(u&&u.closest('[data-g],button')==e)l.push([Math.round(x),Math.round(y),e.className])}}return l})()"""
ORT = "(()=>{const r=document.querySelector('%s').getBoundingClientRect();return [(r.x+r.width/2)*GROSS,(r.y+r.height/2)*GROSS]})()"
STAND = "[api.s.g_leben[0],api.s.ruestung,api.ui.h]"
def finger(s, x, y, x2=None, y2=None):
    s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
    if x2 is not None:
        for i in range(1, 7): s.ruf('Input.dispatchTouchEvent', type='touchMove', touchPoints=[{'x': x + (x2 - x) * i / 6, 'y': y + (y2 - y) * i / 6}]); s.warte(.02)
    s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
for skin in sys.argv[1:] or ('transparent', 'rot', 'gruen', 'gelb', 'blau'):
    for b, h in ((360, 780), (780, 360)):
        with browser.Seite(ordner=W + '/bau/web', breite=b, hoehe=h, handy=True) as s:
            bereit(s); s.js(HILF); k = s.js("(()=>{const l=[];for(let i=0;i<DATEN.karten.length;++i)if(KERN.baubar(i)&&!KERN.zielt(i))l.push(i);return l})()"); lage = LAGE % (skin, ','.join([str(k[0])] * 3)); s.js(lage + ';0'); s.warte(1)
            vorher = s.js(STAND); karte = s.js(ORT % '[data-h="0"]'); finger(s, *karte); s.warte(.5); soll(f'{skin} {b}×{h}: Karte ist gewählt', s.js("api.ui.h") == 0, s.js(STAND)); p = s.js(PUNKTE); tipp, zug = [], []
            for art, liste in (('tipp', tipp), ('zug', zug))[:1 if skin == 'transparent' else 2]:   # Transparent wird nur getippt
                for x, y, kl in p:
                    s.js(lage + ';0'); s.warte(.45); karte = s.js(ORT % '[data-h="0"]')
                    if art == 'tipp': finger(s, *karte); s.warte(.4); finger(s, x, y)
                    else: finger(s, *karte, x, y)
                    s.warte(.3); n = s.js(STAND)
                    if not (n[0] < 29 and n[1] == 10): liste.append((x, y, kl, n))
            soll(f'{skin} {b}×{h}: angetippt kommt es an ({len(p)} Stellen)', p and not tipp, tipp); soll(f'{skin} {b}×{h}: gezogen kommt es an', not zug, zug)
            # Karten mit Gegenüber, die auch Rüstung geben (Konter, PK 30.12.2026): ohne Gegner gleich beim ersten Tipp in den Bau, mit Gegner wählt man
            mit, ohne = s.js("(()=>{const l=[[],[]];for(let i=0;i<DATEN.karten.length;++i)if(KERN.zielt(i))l[+!KERN.baubar(i)].push(i);return l})()"); soll(f'{skin}: Karten mit Gegenüber und Rüstung gibt es', len(mit) > 1)
            for x in mit:
                s.js(LAGE % (skin, f'{x},{x},{ohne[0]}') + ';0'); s.warte(.45); grau = s.js("[0,1,2].map(i=>KERN.darf(i))"); finger(s, *s.js(ORT % '[data-h="0"]')); s.warte(.5); n = s.js(STAND); soll(f'{skin} {b}×{h}: Karte {x} baut ohne Gegner beim ersten Tipp, reiner Angriff bleibt gesperrt', grau == [True, True, False] and n[0] < 29 and n[1] == 10, (grau, n))
                s.js(LAGE % (skin, f'{x},{x},{x}') + ";setz({g_n:2,g_art:[api.s.g_art[0],nr('PANZER')],g_leben:[29,30],g_max:[59,30],g_slot:[0,0]});aktiv.zeige(api,[]);0"); s.warte(.45); finger(s, *s.js(ORT % '[data-h="0"]')); s.warte(.4); n = s.js("[api.ui.h,FAKT.ziele(0)]"); soll(f'{skin} {b}×{h}: Karte {x} fragt mit Gegner nach', n == [0, [1, 8]], n)
                finger(s, *s.js(ORT % '[data-g="0"]')); s.warte(.4); n = s.js("[api.s.g_leben[0]<29,api.s.g_leben[1],api.s.ruestung]"); soll(f'{skin} {b}×{h}: Karte {x} in den Bau trifft den Gegner nicht', n == [True, 30, 10], n)
            m = [x for x in s.meldungen if 'favicon' not in x]; soll(f'{skin} {b}×{h}: keine Fehlermeldungen', not m, m[:3])
sys.exit(f > 0)
