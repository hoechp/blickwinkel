"""Transparent erklärt Schwere, Schwund und Nachwirkung genau einmal, sobald sie zum ersten Mal zählen; dazu die Zahl am Stapel in jeder Welt. python3 test/einmal.py [foto]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lagen import HILF, W, bereit, browser
f = 0; foto = 'foto' in sys.argv
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Einmal: ' + n, '' if ok else m)
SATZ = "(()=>{const e=document.querySelector('.einmal');if(!e)return '';const r=e.getBoundingClientRect(),p=e.closest('.info')||e,q=p.getBoundingClientRect();return e.textContent+(r.height>0&&r.top>=q.top-1&&r.bottom<=q.bottom+1&&r.bottom<=innerHeight?'':' [abgeschnitten]')})()"
GIFT = "{const id=n=>DATEN.karten.findIndex(k=>k.id==n);setz({deck_k:Array.from(api.s.deck_k).map((k,i)=>i<api.s.deck_n?id('G1'):k),energie:3});api.zug(api.C.T_SPIEL,0,0)}"
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=780, handy=True, dichte=2) as s:
    bereit(s); s.js(HILF)
    for b, h in ((360, 780), (780, 360)):
        s.groesse(b, h); s.warte(.3); s.js("neu('transparent');for(const k of ['x_schwere','x_schwund','x_nachwirkung'])delete wissen['transparent'+k];rein(nr('ANGREIFER','HELFER'));0"); s.warte(.4)
        if foto: s.foto(f'bau/foto/einmal-{b}.png')
        x = s.js(SATZ); soll(f'{b}×{h}, Schwere beim ersten Gegenüber', x.startswith('Schwere') and '4 %' in x and '[' not in x, x)
        s.js(GIFT + ';0'); s.warte(.4); x = s.js(SATZ); soll(f'{b}×{h}, Nachwirkung beim ersten Mal', x.startswith('Nachwirkung') and '[' not in x, x)
        s.js("setz({gift:3,leben:60});runde();0"); s.warte(.4); x = s.js(SATZ); soll(f'{b}×{h}, Schwund beim ersten Mal', x.startswith('Schwund') and ' 3 ' in x and '[' not in x, x)
        s.js("setz({leben:60});runde();0"); s.warte(.4); x = s.js(SATZ); soll(f'{b}×{h}, danach nie wieder', x == '', x)
    for w in ('transparent', 'rot', 'gruen', 'gelb', 'blau'):
        for b, h in ((360, 780), (780, 360)):
            s.groesse(b, h); s.warte(.3); s.js(f"neu('{w}');rein(nr('ANGREIFER'));0"); s.warte(1); s.js("{const id=n=>DATEN.karten.findIndex(k=>k.id==n);setz({deck_k:Array.from(api.s.deck_k).map((k,i)=>i<api.s.deck_n?id('S1'):k),deck_s:Array.from(api.s.deck_s).map(()=>0)});aktiv.zeige(api,[])};0"); s.warte(.6)
            if foto: s.foto(f'bau/foto/stapel-{w}-{b}.png')
            x = s.js("(()=>{const l=[...document.querySelectorAll('[data-hand] *,.hand *')].filter(e=>!e.children.length&&/^5×$/.test(e.textContent.trim())&&e.getBoundingClientRect().height>8);return l.length})()"); soll(f'{w} {b}×{h}: „5×“ am Stapel', x == 1, x)
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
