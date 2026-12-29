"""Stapel behalten ihren Platz: Wird eine Karte vom Stapel gespielt, bleibt die Reihenfolge der Sorten gleich, in allen Welten, auch nach Weltwechsel und Nachziehen. python3 test/platz.py"""
import json, os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + n, '' if ok else m)
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\').replace('9000', '110')
with browser.Seite(ordner=W + '/bau/web', breite=750, hoehe=360, handy=True) as s:
    for _ in range(40):
        if s.js("!!(window.FAKT&&document.querySelector('[data-neu]'))"): break
        s.warte(.25)
    s.js(HELFER + """0;R=5;api.erster=false;api.neu([7,7],[]);gestaerkt();for(let i=0;i<900&&!(api.s.phase==api.C.P_KAMPF&&api.s.g_n==2);++i){if(api.s.leben<50)gestaerkt();if(api.s.phase==api.C.P_ENDE)api.neu([i,7],[]);wild()}
      window.nr=n=>api.D.karten.findIndex(k=>k.id==n);window.lege=l=>{const z=api.K.sichern(),f=api.D.felder;l.forEach((n,i)=>{z[f.deck_k[0]+i]=nr(n);z[f.deck_s[0]+i]=0;z[f.hand[0]+i]=i});z[f.hand_n[0]]=z[f.deck_n[0]]=l.length;z[f.zieh_n[0]]=z[f.abl_n[0]]=0;z[f.energie[0]]=9;z[f.leben[0]]=60;for(let i=0;i<api.s.g_n;++i)z[f.g_leben[0]+i]=z[f.g_max[0]+i]=900;api.K.laden(z);api.platz=null;api.ui={};aktiv.zeige(api,[])};
      window.reihe=()=>[...api.ort.querySelectorAll('[data-h]')].map(x=>api.D.karten[api.s.deck_k[api.s.hand[+x.dataset.h]]].id).join()""")
    for k in s.js("SKINS.map(x=>x.id).join()").split(','):
        s.js(f"skinWechsel(SKINS.find(x=>x.id=='{k}'));lege(['S2','S1','R1','S1','K1','S2'])"); a = s.js('reihe()')
        s.js("api.zug(api.C.T_SPIEL,Array.from({length:api.s.hand_n},(_,i)=>i).find(i=>api.s.deck_k[api.s.hand[i]]==nr('S2')),0)"); b = s.js('reihe()'); soll(f'{k}: Stapel bleibt nach dem Spielen stehen', a == 'S2,S1,R1,K1' and b == a, (a, b))
        s.js("api.zug(api.C.T_SPIEL,Array.from({length:api.s.hand_n},(_,i)=>i).find(i=>api.s.deck_k[api.s.hand[i]]==nr('S1')),0)"); soll(f'{k}: auch der zweite', s.js('reihe()') == a, s.js('reihe()'))
        s.js("skinWechsel(SKINS.find(x=>x.id!=aktiv.id))"); soll(f'{k}: gleiche Reihenfolge in der nächsten Welt', s.js('reihe()') == a, s.js('reihe()'))
        s.js("(()=>{const z=api.K.sichern(),f=api.D.felder,n=api.s.hand_n;const l=Array.from(api.s.hand).slice(0,n).reverse();l.forEach((x,i)=>{z[f.hand[0]+i]=x});api.K.laden(z);api.ui={};aktiv.zeige(api,[])})()"); soll(f'{k}: Wiederkehrende stehen an alter Stelle', s.js('reihe()') == a, s.js('reihe()'))
    m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:3])
sys.exit(f > 0)
