"""Bilder und Bedienung im Browser. python3 test/schau.py <ziel-ordner>"""
import sys, os, time
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; Z = sys.argv[1]; os.makedirs(Z, exist_ok=True)
SPIEL = """(()=>{const s=api.s,C=api.C;return {p:s.phase,b:s.begeg,l:s.leben,h:s.hand_n,g:s.g_n}})()"""
def spiele(s, bis, bilder, max=400):
    """mit Klicks spielen: einfache Regeln, nur über die Oberfläche"""
    gesehen = set()
    for i in range(max):
        z = s.js(SPIEL)
        if z['p'] in bis or z['p'] == 8: break
        if z['p'] not in gesehen: gesehen.add(z['p']); s.foto(f"{Z}/{bilder}-phase{z['p']}.png")
        s.js("""(()=>{const q=x=>api.ort.querySelector(x),s=api.s,C=api.C;
          if(s.phase==C.P_KAMPF){const k=[...api.ort.querySelectorAll('[data-h]:not([aria-disabled=true])')];if(k.length){k[0].click();const z=q('.gegner.ziel');if(z)z.click();else{const g=q('.karte.gew');if(g)g.click()}}else q('[data-e]').click()}
          else if(s.phase==C.P_BEHALTEN){const k=[...api.ort.querySelectorAll('[data-k]')];if(s.beh_n<3&&k[s.beh_n])k[s.beh_n].click();else q('[data-e]').click()}
          else{const t=[...api.ort.querySelectorAll('[data-t]:not([aria-disabled=true])')],k=q('[data-k]:not([aria-disabled=true])');const ja=q('[data-ja]');if(ja)return ja.click();(t[0]||k).click()}})()""")
    return s.js(SPIEL)
if __name__ == '__main__':
    for name, w in (('gross', dict(breite=1280, hoehe=800)), ('handy', dict(breite=390, hoehe=844, handy=True, dichte=2))):
        with browser.Seite(ordner=W + '/bau/web', **w) as s:
            s.warte(.5); s.foto(f'{Z}/{name}-start.png'); s.js("document.querySelectorAll('input[name=mit]')[2].click(); document.querySelector('#saat').value='1000-4660'; document.querySelector('[data-neu]').click()")
            print(name, spiele(s, (), name)); s.warte(1.5); s.foto(f'{Z}/{name}-ende.png'); s.js("document.querySelector('[data-o=hilfe]').click()"); s.foto(f'{Z}/{name}-hilfe.png')
            print('  Breite über:', s.js('document.documentElement.scrollWidth-innerWidth'), 'Meldungen:', s.meldungen)
