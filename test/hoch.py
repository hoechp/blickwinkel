"""Hochformat am Handy: Passt alles in den Bildschirm, liegt nichts übereinander, wie oft muss in Bereichen gerollt werden? python3 test/hoch.py [höhe] [bild-ordner]"""
import os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
H = int(sys.argv[1]) if len(sys.argv) > 1 else 740; Z = sys.argv[2] if len(sys.argv) > 2 else None
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + n, m)
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\')
PRUEF = """
window.fehler = {}; window.rollen = {}; window.zahl = {}; window.schlimm = {};
window.pruefe = () => { const p = api.s.phase, o = api.ort, H = innerHeight, B = innerWidth, m = x => { fehler['p' + p + ' ' + x] = (fehler['p' + p + ' ' + x] || 0) + 1; }; zahl[p] = (zahl[p] || 0) + 1;
  if (document.documentElement.scrollHeight > H || document.documentElement.scrollWidth > B) m('Seite rollt');
  const l = [...o.children].filter(x => !x.classList.contains('feld') && !x.classList.contains('ueber')).concat([...o.querySelectorAll('.feld>*')]).map(x => [x, x.getBoundingClientRect()]).sort((a, b) => a[1].top - b[1].top);
  l.forEach(([x, r], i) => { const n = x.className || x.tagName; if (r.bottom > H + .5 || r.right > B + .5 || r.left < -.5) m(n + ' ragt heraus'); if (i && r.top < l[i - 1][1].bottom - .5) m(n + ' liegt über ' + l[i - 1][0].className); if (x.dataset.r && x.scrollHeight > 60 && r.height < Math.min(x.scrollHeight - 2, 84)) m(n + ' zu klein ' ); if (!x.dataset.r && x.scrollHeight > x.clientHeight + 3 && !x.classList.contains('zeile')) m(n + ' abgeschnitten: ' + x.innerText.slice(0, 160)); });
  o.querySelectorAll('.hk .z,.du .z,.karte,.gegner,.weg,.mit').forEach(x => { if (x.scrollWidth > x.clientWidth + 2) m(x.className + ' zu schmal' + (x.classList.contains('z') ? ': ' + x.innerText.replace('\\n', ' ') : '')); if (x.scrollHeight > x.clientHeight + 3) m(x.className + ' abgeschnitten'); });
  o.querySelectorAll('.hk,.du:not(.fakten)').forEach(x => { if (x.scrollWidth > x.clientWidth + 1) m(x.className + ' überfüllt'); });
  o.querySelectorAll('.feld [data-r]').forEach(x => { const u = x.scrollHeight - x.clientHeight, k = p + ' ' + x.dataset.r; if (u > 6) { rollen[k] = (rollen[k] || 0) + 1; if (u > (schlimm[k] || [0])[0]) schlimm[k] = [u, api.K.sichern()]; } }); };
"""
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=H, handy=True, dichte=2 if Z else 1) as s:
    s.warte(.5); s.js(HELFER.replace('9000', '150') + PRUEF + "0"); bild = lambda n: Z and s.foto(f'{Z}/{n}.png')
    if Z: os.makedirs(Z, exist_ok=True)
    bild('start'); soll('Startseite passt', s.js("document.documentElement.scrollHeight<=innerHeight"))
    n = sum(s.js("(()=>{let n=0;{const p=%d;R=p*77;api.erster=false;api.neu([p*321,99],[]);gestaerkt();for(let i=0;i<250&&api.s.phase!=api.C.P_ENDE;++i){if(api.s.leben<50&&api.s.phase!=api.C.P_KAMPF)gestaerkt();pruefe();if(api.s.phase==api.C.P_KAMPF){for(let h=0;h<api.s.hand_n;++h)if(api.K.darf(h)){api.ui.h=h;aktiv.zeige(api,[]);pruefe();api.ui.h=null;break}}wild();++n}}return n})()".replace("%d", str(p))) for p in range(1, 7))   # je Partie ein Aufruf, damit unter Last keiner in die Zeitgrenze läuft
    soll(f'{n} Zustände: alles im Bild, nichts übereinander', not s.js('Object.keys(fehler).length'), s.js('JSON.stringify(fehler)'))
    print('      Rollen nötig (Zustände je Bereich):', s.js('JSON.stringify(rollen)'), 'von', s.js('JSON.stringify(zahl)'))
    if Z:
        for k in s.js('Object.keys(schlimm)'): s.js(f"api.K.laden(schlimm['{k}'][1]);api.ui={{}};aktiv.zeige(api,[])"); bild('voll-' + k.replace(' ', '-'))
    # Rollstand bleibt beim Antippen erhalten
    k = s.js("Object.keys(schlimm).find(k=>k.startsWith('7')||k.startsWith('4'))")
    if k:
        s.js(f"api.K.laden(schlimm['{k}'][1]);api.ui={{}};aktiv.zeige(api,[]);document.querySelector('.feld [data-r]').scrollTop=30"); v = s.js("document.querySelector('.feld [data-r]').scrollTop"); s.js("aktiv.zeige(api,[])"); soll('Rollstand bleibt', s.js("(()=>{const x=document.querySelector('.feld [data-r]');return x.scrollTop==Math.min(%d,x.scrollHeight-x.clientHeight)})()" % v) and v > 0, v)
    for o in ('menue', 'hilfe', 'deck', 'mit'): s.js(f"api.ui={{o:'{o}'}};aktiv.zeige(api,[])"); bild(o); soll(f'Überlagerung {o} passt', s.js("(()=>{const b=document.querySelector('.ueber [data-zu]').getBoundingClientRect();return b.bottom<=innerHeight&&b.top>0&&document.documentElement.scrollHeight<=innerHeight})()"))
    m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:2])
sys.exit(f > 0)
