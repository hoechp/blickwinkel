"""Rot: Alle stehen auf dem Boden, nie vor der Wand. Wer fällt oder flieht, tut das dort, wo er stand, und auf dem Boden: Solange jemand geht, bleibt der Kampfplatz stehen, und niemand hebt ab. Danach kommt die nächste Seite von selbst, ein Tipp überspringt den Rest.
python3 test/fallen.py [ordner für Bilder]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lagen import HILF, LAGE, W, bereit, browser
f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Fallen: ' + n, '' if ok else m)
HIEB = "{const i=[0,1,2,3,4,5,6].find(i=>KERN.zielt(api.s.deck_k[api.s.hand[i]])&&KERN.darf(i));api.zug(api.C.T_SPIEL,i,%d)}"
FALL = {'der Letzte, erschlagen': ("rein(nr('WACHSER'));setz({g_leben:[1],energie:3})", HIEB % 0, 1), 'einer von dreien': ("rein(nr('KLEIN','KLEIN','KLEIN'));setz({g_leben:[1],energie:3})", HIEB % 0, 0), 'der Letzte, verbrannt': ("rein(nr('GIFTER'));setz({g_leben:[1],g_gift:[9]})", "runde()", 1),
        'alle drei verbrannt': ("rein(nr('KLEIN','KLEIN','KLEIN'));setz({g_leben:[1,1,1],g_gift:[9,9,9]})", "runde()", 1), 'Dieb flieht': ("rein(nr('DIEB'));for(let k=0;k<9&&KERN.versuche(api.C.T_FERTIG).danach.phase==api.C.P_KAMPF;++k){setz({leben:60});runde()}setz({leben:60})", "runde()", 1), 'einer geht, andere Begegnung bleibt': ("rein(nr('DIEB'));runde();rein(nr('GIFTER'));setz({leben:60,g_leben:[1],energie:3})", HIEB % 0, 0)}
MIT = """window.mit=[];window.auf=()=>{const t0=performance.now(),g=()=>{const S=GRUFT.S,el=api.ort.querySelector('.gruft'),r=el&&el.getBoundingClientRect();mit.push({t:performance.now()-t0|0,art:S.art,h:r?r.height|0:0,weg:S.weg.filter(a=>a.a>.03).map(a=>[a.id,a.x+a.dx,a.y+a.dy,a.S,!!a.flieht]),da:S.l.map(a=>a.y),tafel:!!api.ort.querySelector('.tafel3')});if(performance.now()-t0<3400)requestAnimationFrame(g)};g()};0"""
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=780, handy=True) as s:
    bereit(s); s.js(HILF); s.js(MIT)
    AUF = {'einer': "rein(nr('WACHSER'))", 'zwei': "rein(nr('GHUL','SOELDNER'))", 'drei': "rein(nr('KLEIN','KLEIN','KLEIN'))", 'vier': LAGE['vier'], 'sechs': LAGE['sechs'], 'Helfer': LAGE['hilfe']}
    for b, h in ((360, 780), (780, 360), (640, 330)):
        s.groesse(b, h); s.warte(.3); x = []
        for name, lage in AUF.items():
            s.js(f"neu('rot');{lage};0"); s.warte(1.7); kante, wer = s.js("[GRUFT.boden(),[...GRUFT.S.l,...GRUFT.S.h].map(a=>[a.id,a.y|0])]"); x += [f'{name}: {i} steht bei {y}, Boden ab {kante:.0f}' for i, y in wer if y < kante + 4] + ([] if wer else [name + ': niemand da'])
        soll(f'{b}×{h}, alle stehen auf dem Boden', not x, x)
    for b, h in ((360, 780), (780, 360)):
        s.groesse(b, h); s.warte(.3)
        for name, (lage, tat, letzter) in FALL.items():
            s.js(f"neu('rot');{lage};0"); s.warte(1.8); s.js("mit=[];window.vorh=GRUFT.S.l.map(a=>[a.id,a.x,a.y,a.S]);0"); s.js(f"auf();{tat};0"); s.warte(4.2); m, v, ph = s.js("[mit,vorh,api.s.phase]"); K = s.js("api.C.P_KAMPF"); x = []; h0 = m[0]['h']
            g = [q for q in m if q['weg']]
            if not g: x.append('niemand zu sehen, der geht')
            if (ph != K) != bool(letzter): x.append(f'Lage stimmt nicht: Phase {ph}')
            for q in g:
                if q['art'] != 'kampf': x.append(f"{q['t']} ms: Schauplatz schon {q['art']}"); break
                for i, X, Y, G, fl in q['weg']:
                    d = min(((Y - w[2]) - (q['h'] - h0) * (Y / max(1, h0) if b < h else 1) for w in v if w[0] == i), key=abs, default=999)
                    if abs(d) > 14: x.append(f"{q['t']} ms: {i} {d:.0f} Punkte neben dem Boden"); break
                if len(x) > 3: break
            if letzter and not m[-1]['tafel']: x.append('nächste Seite kam nicht')
            if letzter and (z := next((q['t'] for q in m if q['tafel']), 9999)) > 2700: x.append(f'nächste Seite erst nach {z} ms')
            soll(f'{b}×{h}, {name}', not x, x)
        s.js("neu('rot');rein(nr('WACHSER'));setz({g_leben:[1],energie:3})"); s.warte(1.2); s.js((HIEB % 0) + ';0'); s.warte(.2); v = s.js("!!api.ort.querySelector('.tafel3')")
        s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': b / 2, 'y': h / 2}]); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[]); s.warte(.25); n = s.js("[!!api.ort.querySelector('.tafel3'),api.s.phase==api.C.P_LOHN]"); soll(f'{b}×{h}, ein Tipp überspringt den Rest und wählt nichts', not v and n == [True, True], (v, n))
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
