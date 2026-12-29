"""Bildlage: Nur der Menüknopf darf sie ändern. Tippt in jeder Welt und Lage auf alles, was zu sehen ist, und zählt, ob das Spiel die Ausrichtung anfasst. python3 test/bildlage.py [welt …]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lagen
VORAB = """window.SPERRE=[];try{Object.defineProperty(ScreenOrientation.prototype,'lock',{value:x=>{SPERRE.push(x);return Promise.resolve()}});Object.defineProperty(ScreenOrientation.prototype,'unlock',{value:()=>{SPERRE.push('frei')}})}catch(e){}
{const m=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode')?{matches:true,addEventListener(){}}:m(q)}"""
fehl = 0
def soll(n, ok, m=''):
    global fehl; fehl += not ok; print('ok   ' if ok else 'FEHLT', n, '' if ok else str(m)[:300])
with lagen.browser.Seite(ordner=lagen.W + '/bau/web', breite=360, hoehe=780, handy=True, vorab=VORAB) as s:
    lagen.bereit(s); s.js(lagen.HILF + '0')
    for w in sys.argv[1:] or ('gruen', 'gelb', 'blau', 'rot', 'transparent'):
        boese = []
        for l in ('ziel', 'weg', 'vier', 'sturm', 'hilfe', 'heim', 'sieg', 'tot'):
            r = s.js(f"""(()=>{{const los=()=>{{neu('{w}');{lagen.LAGE[l]};SPERRE.length=0}};los();const n=api.ort.querySelectorAll('*').length,b=[];
              for(let i=0;i<n;i+=1){{const x=api.ort.querySelectorAll('*')[i];if(!x)break;if(x.closest('button,[data-g],[data-h],[data-ich],[data-zieh],a,summary'))continue;x.dispatchEvent(new MouseEvent('click',{{bubbles:true}}));if(SPERRE.length||bildlage!='frei'){{b.push(x.tagName+'.'+(x.getAttribute('class')||''));bildlage='frei';los()}}}}return [...new Set(b)]}})()""")
            if r: boese.append((l, r[:4]))
        soll(f'{w}: kein Tipp ins Bild ändert die Bildlage', not boese, boese)
        s.js(f"neu('{w}');api.ui.o='menue';aktiv.zeige(api,[]);SPERRE.length=0"); t = s.js("[1,2,3].map(()=>{const b=[...api.ort.querySelectorAll('button')].find(x=>x.textContent.startsWith('Bildlage'));b.click();return b.textContent+'>'+SPERRE.at(-1)})")
        soll(f'{w}: Menüknopf wechselt hoch, quer, wie das Handy', t == ['Bildlage: immer hoch>portrait', 'Bildlage: immer quer>landscape', 'Bildlage: wie das Handy>frei'], t)
    s.js("localStorage.setItem('blickwinkel-lage','quer')"); s.neu(); lagen.bereit(s); soll('alte, versehentlich gespeicherte Bildlage zählt nicht mehr', s.js("bildlage") == 'frei')
    soll('keine Meldungen', not s.meldungen, s.meldungen[:4])
print('FEHLT' if fehl else 'ALLES GUT'); sys.exit(fehl > 0)
