"""Startseite: In jeder Welt und auf jeder üblichen Bildschirmgröße sind Titel, Text und Knopf ganz zu sehen, gut lesbar, und der Knopf beginnt die Partie. python3 test/start.py [ordner für Bilder]"""
import os, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Start: ' + n, '' if ok else m)
MASS = ((740, 360), (640, 330), (915, 412), (360, 740), (360, 640), (412, 915), (800, 1280), (1280, 800))
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(.4)
    for w in ('transparent', 'rot', 'gruen', 'gelb', 'blau'):
        m = []; s.js(f"skinWechsel(SKINS.find(x=>x.id=='{w}'))")
        for b, h in MASS:
            s.groesse(b, h); s.warte(.25); s.js("api.erster=true;api.ui={};aktiv.zeige(api,[])"); s.warte(.35)
            r = s.js("""(()=>{const k=document.querySelector('[data-neu]'),m=[],hell=c=>{const [r,g,b]=c.match(/[\\d.]+/g).map(Number);return .3*r+.59*g+.11*b};if(!k)return ['kein Knopf'];
              for(const e of [k,...document.querySelectorAll('.anfang h1,.anfang p')]){const q=e.getBoundingClientRect(),r={left:q.left*GROSS,top:q.top*GROSS,right:q.right*GROSS,bottom:q.bottom*GROSS},n=e.tagName+' '+e.textContent.slice(0,20);if(r.top<-1||r.left<-1||r.bottom>innerHeight+1||r.right>innerWidth+1)m.push('ragt hinaus: '+n+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));if(e!=k&&hell(getComputedStyle(e).color)<150)m.push('zu dunkel: '+n)}
              const r=k.getBoundingClientRect(),o=document.elementFromPoint((r.x+r.width/2)*GROSS,(r.y+r.height/2)*GROSS);if(!k.contains(o))m.push('Knopf verdeckt');if(r.height<44)m.push('Knopf zu klein');return m})()""")
            if len(sys.argv) > 1: os.makedirs(sys.argv[1], exist_ok=True); s.foto(f'{sys.argv[1]}/{w}-{b}x{h}.png')
            m += [f'{b}×{h}: {x}' for x in r]
        x, y = s.js("(()=>{const r=document.querySelector('[data-neu]').getBoundingClientRect();return [(r.x+r.width/2)*GROSS,(r.y+r.height/2)*GROSS]})()"); s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[dict(x=x, y=y)]); s.warte(.05); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[]); s.warte(.4)
        if s.js("!!document.querySelector('.anfang')||api.erster"): m.append('Knopf beginnt nichts')
        soll(f'{w}: acht Größen, alles zu sehen, Knopf beginnt die Partie', not m, m)
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
