"""Transparent am quer gehaltenen Handy: zwei Spalten, im Kampf alles zugleich zu sehen, nichts übereinander. python3 test/quer.py"""
import os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Quer: ' + n, '' if ok else m)
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\').replace('9000', '150')
with browser.Seite(ordner=W + '/bau/web', breite=740, hoehe=360, handy=True) as s:
    s.warte(.5); s.js(HELFER + ";0")
    for b, h in ((740, 360), (640, 330), (915, 412)):
        s.groesse(b, h); s.warte(.3)
        n, m = 0, {}
        for p in range(1, 5):                                    # einzeln, damit kein Aufruf in die Zeitgrenze läuft
            n1, m1 = s.js("""(()=>{const m={},z=x=>m[x]=(m[x]||0)+1;let n=0;const p=PARTIE;R=77*p;api.erster=false;api.ui={};
          {api.neu([p*321,p],[]);gestaerkt();for(let i=0;i<130&&api.s.phase!=api.C.P_ENDE;++i){if(api.s.leben<50&&api.s.phase!=api.C.P_KAMPF)gestaerkt();wild();aktiv.zeige(api,[]);++n;const o=api.ort,H=innerHeight,B=innerWidth,k=api.s.phase==api.C.P_KAMPF;
            if(!o.classList.contains('quer'))z('keine Queransicht');if(document.documentElement.scrollHeight>H||document.documentElement.scrollWidth>B)z('Seite rollt');
            const F=o.querySelector('.feld');if(F.scrollWidth>F.clientWidth+1)z('zu breit in Lage '+api.s.phase);
            const l=[...o.querySelectorAll('.hk,.zeilen'),...(k?F.children:[])].map(x=>[x.className,x.getBoundingClientRect()]).filter(x=>x[1].height);
            for(const [c,r] of l)if(r.left<-.5||r.right>B+.5||r.bottom>H+.5)z(c+' ragt hinaus');
            for(let a=0;a<l.length;++a)for(let c=a+1;c<l.length;++c){const x=l[a][1],y=l[c][1];if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)z(l[a][0]+' liegt auf '+l[c][0])}
            if(k){const q=o.querySelector('.hand').getBoundingClientRect();if(q.height<56)z('Züge zu niedrig: '+Math.round(q.height));o.querySelectorAll('.gegner').forEach(x=>{if(x.scrollHeight>x.clientHeight+3||x.scrollWidth>x.clientWidth+2)z('Gegenüber abgeschnitten')});const g=o.querySelector('.gegnerreihe');if(api.s.g_n<3&&g.scrollHeight>g.clientHeight+(innerHeight<345?999:8))/* unter 345 px Höhe darf der Bereich rollen */z('zwei Gegenüber passen nicht')}}}
          return [n,m]})()""".replace('PARTIE', str(p))); n += n1; m.update(m1)
        soll(f'{b}×{h}: {n} Zustände in zwei Spalten, nichts übereinander', not m, m)
    s.groesse(360, 740); s.warte(.4); soll('gedreht: wieder Hochformat', s.js("api.ort.classList.contains('hoch')&&!api.ort.classList.contains('quer')"))
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
