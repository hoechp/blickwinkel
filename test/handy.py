"""PKs Fälle vom 26.12.2026 am Handy: Auswahl durch Tippen daneben aufheben, verstärkte Karten zeigen den wirklichen Wert. python3 test/handy.py [bild-ordner]"""
import os, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + n, m)
with browser.Seite(ordner=W + '/bau/web', breite=390, hoehe=844, handy=True, dichte=2) as s:
    s.warte(.5)
    s.js("""api.erster=false; api.neu([7,7],[]); api.zug(api.C.T_WAHL,0); while(api.s.phase!=api.C.P_KAMPF) api.zug(api.C.T_WAHL,0);
      window.lege=(karten,mehr)=>{const z=api.K.sichern(),f=api.D.felder,id=n=>api.D.karten.findIndex(k=>k.id==n);karten.forEach(([n,st],i)=>{z[f.deck_k[0]+i]=id(n);z[f.deck_s[0]+i]=st;z[f.hand[0]+i]=i});z[f.hand_n[0]]=karten.length;z[f.zieh_n[0]]=0;z[f.abl_n[0]]=0;z[f.deck_n[0]]=karten.length;for(const k in mehr)z[f[k][0]]=mehr[k];api.K.laden(z);api.ui.h=null;aktiv.zeige(api,[])};
      lege([['R6',2],['S2',0],['R1',0],['R2',2],['R3',2],['S1',0]],{energie:9,ruestung:4})""")
    t = lambda i: s.js(f"document.querySelector('[data-h=\"{i}\"]').innerText")
    def tipp(q): x, y = s.js(f"(()=>{{const e=document.querySelector('{q}');e.scrollIntoView({{block:'center'}});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()"); stelle(x, y)
    def stelle(x, y):
        s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[dict(x=x, y=y)]); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[]); s.warte(.4)
    gew = lambda: s.js("api.ui.h")
    soll('vorher Aufdruck', 'Puffer +5' in t(1), t(1).replace('\n', ' | '))
    zwei = lambda n: s.js(f"(()=>{{const z=api.K.sichern(),f=api.D.felder;for(const k in f)if(k.startsWith('g_')&&k!='g_n')z[f[k][0]+1]=z[f[k][0]];z[f.g_n[0]]={n};api.K.laden(z);api.ui.h=null;aktiv.zeige(api,[])}})()"); zwei(2)   # Zielwahl gibt es nur bei mehreren Gegnern
    tipp('[data-h="3"]'); soll('ein Tipp wählt aus, wo ein Ziel fehlt', gew() == 3, s.js("document.querySelector('.hinweis').innerText"))
    if len(sys.argv) > 1: s.js("scrollTo(0,0)"); s.foto(sys.argv[1] + '/wahl.png')
    s.js("scrollTo(0,0)"); tipp('.hk .z:not(button)'); soll('Tipp auf die Kopfzeile hebt auf', gew() is None)
    tipp('[data-h="5"]'); tipp('.du'); soll('Tipp auf die Statuszeile hebt auf', gew() is None)
    zwei(1); tipp('[data-h="0"]'); soll('Karte ohne Ziel spielt beim ersten Tipp', s.js("api.s.fester") == 5)
    soll('Rüstungskarten zeigen den neuen Wert', 'Puffer +10' in t(0) and 'Puffer +13' in t(1), t(0).replace('\n', ' | ')); soll('Karte aus der Rüstung zeigt Schaden', '= 6' in t(2) and '= 8' in t(3), t(2).replace('\n', ' | '))
    if len(sys.argv) > 1: s.js("scrollTo(0,0)"); s.foto(sys.argv[1] + '/fester.png')
    v = s.js("api.s.ruestung"); tipp('[data-h="0"]'); soll('Ansage trifft ein', s.js("api.s.ruestung") == v + 10)
    # Runde endet von selbst, wenn nichts mehr spielbar ist
    runde = lambda: s.js("api.s.phase==api.C.P_KAMPF?api.s.runde:-1")
    s.js("lege([['S1',0],['S2',0]],{energie:0,ruestung:500,leben:60,k_weh:13,o_weh:13})"); r = runde(); soll('Ankündigung steht da', s.js("!!document.querySelector('.selbst')"), s.js("document.querySelector('.ende').innerText").replace('\n', ' | ')); soll('Stress nach Sieg steht da', '+2' in s.js("document.querySelector('.weh').innerText"), s.js("document.querySelector('.weh').innerText"))
    if len(sys.argv) > 1: s.js("scrollTo(0,0)"); s.warte(.4); s.foto(sys.argv[1] + '/selbst.png')
    s.warte(1.6); soll('Runde endet von selbst, genau einmal', runde() in (r + 1, -1), (r, runde()))
    s.js("lege([['S1',0],['S2',0]],{energie:0,ruestung:500,leben:60})"); r = runde(); s.warte(.5); s.js("scrollTo(0,0)"); tipp('.hk .z:not(button)'); s.warte(1.6); soll('Tippen hält an', runde() == r and not s.js("!!document.querySelector('.selbst')"))
    tipp('[data-e]'); soll('dann von Hand beenden', runde() in (r + 1, -1)); s.js("lege([['S1',0],['S2',0]],{energie:3,ruestung:500,leben:60})"); r = runde(); s.warte(1.6); soll('mit spielbarer Karte endet nichts', runde() == r)
    s.js("lege([['S1',0],['S2',0]],{energie:0,ruestung:0,leben:1,gift:50})"); r = runde(); s.warte(1.6); soll('nie von selbst in den Tod', runde() == r)
    s.js("lege([['S1',0],['S2',0]],{energie:3,ruestung:500,leben:60})")
    soll('nichts ragt heraus', s.js('document.documentElement.scrollWidth-innerWidth') == 0); m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:2])
sys.exit(f > 0)
