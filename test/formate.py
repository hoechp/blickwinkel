"""Fenstergrößen: Ein Fenster ändert in allen Welten seine Größe, vom kleinen Kasten bis zum breiten Schirm. Nichts ragt heraus, die Bühne behält ein passendes Seitenverhältnis, in Rot bleiben Held und Gegner im Verhältnis, der Sieg hat seinen Text, und Tipps treffen. python3 test/formate.py [welt …]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lagen
G = [(400, 900), (600, 900), (750, 900), (1000, 900), (1020, 900), (1200, 900), (1500, 900), (1366, 650), (1920, 1080), (2560, 900), (800, 1280), (1024, 768), (700, 500), (520, 500), (420, 420)]; fehl = 0
def soll(n, ok, m=''):
    global fehl; fehl += not ok; print('ok   ' if ok else 'FEHLT', n, '' if ok else str(m)[:600])
MASS = """(()=>{const o=api.ort,m=[],B=innerWidth/GROSS,H=innerHeight/GROSS,d=document.documentElement,bn=o.querySelector('.buehne');
  if(d.scrollWidth>d.clientWidth+1)m.push('rollt seitlich');if(!bn)return m;
  if(d.scrollHeight>d.clientHeight+1)m.push('Seite rollt');const r=bn.getBoundingClientRect(),q=r.width/r.height;if(w0(q))m.push('Bühne '+q.toFixed(2));
  if(Math.abs(r.x+r.width/2-B/2)>1)m.push('Bühne nicht mittig');if(r.width*r.height<B*H*.5)m.push('Bühne zu klein '+Math.round(r.width)+'x'+Math.round(r.height));
  for(const x of o.querySelectorAll('.buehne button')){const k=x.getBoundingClientRect();if(k.width&&!x.closest('[data-r]')&&(k.left<r.left-2||k.right>r.right+2||k.top<r.top-2||k.bottom>r.bottom+3))m.push('Knopf ragt heraus: '+x.textContent.slice(0,20))}
  return [...new Set(m)]})()""".replace('w0(q)', "(o.querySelector('.w-hoch')?q>.77:(q<1.3&&B/H>1.4||q<1.1||q>2.65))")
VERH = "(()=>{const h=document.querySelector('.heldort').getBoundingClientRect().height/.87;return [...document.querySelectorAll('.horde .fig')].map(x=>{const r=x.getBoundingClientRect();return Math.min(r.height*1.16,r.width*1.9)/h})})()"
with lagen.browser.Seite(ordner=lagen.W + '/bau/web', breite=400, hoehe=900) as s:
    lagen.bereit(s); s.js(lagen.HILF + '0')
    for w in sys.argv[1:] or ('rot', 'gelb', 'gruen', 'blau', 'transparent'):
        boese = []; verh = []
        for l in ('ziel', 'weg', 'ghul', 'waechter', 'vier', 'sieg', 'tot'):
            s.groesse(400, 900); s.js(f"neu('{w}');{lagen.LAGE[l]};0"); s.warte(.3)
            for b, h in G:
                s.groesse(b, h); s.warte(.12); m = s.js(MASS)
                for _ in range(20):   # Knöpfe fahren teils erst herein: Es zählt, was danach noch falsch liegt
                    if not m: break
                    s.warte(.2); m = s.js(MASS)
                if l == 'sieg' and w != 'transparent': m += s.js("(()=>{const e=api.ort.querySelector('[data-r=ende]');if(!e)return ['kein Schlusstext'];const r=e.getBoundingClientRect(),b=document.querySelector('.buehne').getBoundingClientRect();return r.width<150||r.right>b.right+2||r.left<b.left-2?['Schlusstext nicht im Bild']:[]})()")
                if m: boese.append((l, b, h, m))
                if w == 'rot' and l in ('ghul', 'waechter') and b > h * 1.12: verh.append((round(min(s.js(VERH)), 2), l, b, h))
        soll(f'{w}: {len(G)} Fenstergrößen, alles im Bild', not boese, boese)
        if verh: soll('rot quer: Held und Gegner wachsen miteinander', all(.8 < v[0] < 1.35 for v in verh), verh)
        for b, h in (1920, 1080), (420, 420):   # Vergrößern und Verkleinern: der Tipp landet, wo er soll
            s.groesse(b, h); s.js(f"neu('{w}');{lagen.LAGE['ghul']};0"); s.warte(.8); x, y = s.js("(()=>{const r=api.ort.querySelector('[data-h]').getBoundingClientRect();return [(r.x+r.width/2)*GROSS,(r.y+r.height/2)*GROSS]})()")
            v = s.js("api.ui.h"); s.ruf('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1); s.ruf('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
            for _ in range(15):
                s.warte(.2)
                if s.js("api.ui.h") != v or s.js("api.s.energie") < 3: break
            soll(f'{w}: Klick trifft bei {b}×{h}', s.js("api.ui.h") != v or s.js("api.s.energie") < 3, (v, s.js("api.ui.h")))
    soll('keine Meldungen', not s.meldungen, s.meldungen[:4])
print('FEHLT' if fehl else 'ALLES GUT'); sys.exit(fehl > 0)
