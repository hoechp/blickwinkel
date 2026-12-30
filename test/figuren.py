"""Rot aus zwei Perspektiven: quer Seitenansicht, hochkant der Held von schräg hinten und die Gegner von vorn. Jede Haltung gibt es zweimal; beim Drehen des Geräts wendet sich jede Figur über ein Zwischenbild;
bei Angriff, Treffer, Gang und Drehen bleiben alle Füße auf dem Boden, nie vor der Wand; wer links vom Helden steht, wendet sich ihm zu. python3 test/figuren.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lagen import HILF, LAGE, W, bereit, browser
f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Figuren: ' + n, '' if ok else m)
O = W + '/skins/rot/bilder/'; da = {o: {x[:-5] for x in os.listdir(O + o)} for o in ('figuren', 'figuren_hoch', 'effekte', 'effekte_hoch', 'schatten_hoch', 'orte')}
NUR = {x for x in da['figuren'] if x.endswith(('_rast', '_gefallen')) or x.startswith('QUELLE') or x == 'fackel'}; x = sorted(da['figuren'] - NUR - da['figuren_hoch']); soll('jede Haltung gibt es auch hochkant', not x, x)
x = sorted(da['effekte'] - {'fackel', 'lager'} - da['effekte_hoch']); soll('jede Niederlage gibt es auch hochkant', not x, x); x = sorted({n.rsplit('_', 1)[0] for n in da['figuren'] - NUR if not n.startswith('BAU')} - {n[:-5] for n in da['figuren_hoch'] if n.endswith('_dreh')}); soll('jede Figur hat ein Zwischenbild fürs Drehen', not x, x)
x = sorted({n for n in da['figuren_hoch'] if n.startswith('held')} - da['schatten_hoch']); soll('jede Haltung des Helden hat hochkant ihren gemalten Schatten', not x, x); x = sorted({'gewoelbe_boden', 'krypta_boden', 'abgrund_boden'} - da['orte']); soll('jede Tiefe hat ihren Boden fürs Hochformat', not x, x)
MIT = """window.mit=[];window.auf=ms=>{mit=[];const t0=performance.now(),g=()=>{const S=GRUFT.S,wer=[...S.l,...S.h,...(S.ich?[S.ich]:[])].filter(a=>a.a>.03);if(S.art=='kampf'&&api.ort.querySelector('.gruft'))mit.push({t:performance.now()-t0|0,b:GRUFT.boden(),hoch:S.hoch,l:wer.map(a=>[a.id||'Held',a.y+a.dy,GRUFT.gestalt(a,a.pose).n])});if(performance.now()-t0<ms)requestAnimationFrame(g)};g()};0"""
HIEB = "{const i=[0,1,2,3,4,5,6].find(i=>KERN.zielt(api.s.deck_k[api.s.hand[i]])&&KERN.darf(i));api.zug(api.C.T_SPIEL,i,0)}"
def boden(m): return [f"{q['t']} ms: {i} bei {y:.0f}, Boden ab {q['b']:.0f}" for q in m for i, y, _ in q['l'] if y < q['b']][:3]
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=780, handy=True) as s:
    bereit(s); s.js(HILF); s.js(MIT); ALLE = s.js("DATEN.gegner.map(g=>g.id)")
    for b, h in ((360, 780), (780, 360)):
        s.groesse(b, h); s.warte(.3); s.js("neu('rot');rein(nr('WACHSER'));0"); s.warte(1.6); hoch = b < h
        s.js("window.pruef=()=>DATEN.gegner.map(g=>g.id).map(id=>['stehen','angriff','getroffen'].map(p=>GRUFT.gestalt({id,teil:.5},p).n)).concat([0,1,2].map(held=>['stehen','angriff','abwehr','getroffen','schwach','gehen1','gehen2','gehen3','gehen4'].map(p=>GRUFT.gestalt({held},p).n))).flat();pruef();0")
        s.warte(1.5); n = s.js('pruef()'); x = [q for q in n if q.startswith('hoch ') != hoch and 'QUELLE' not in q]; soll(f'{b}×{h}, alle {len(ALLE)} Gegner und drei Helden in der richtigen Ansicht', not x, x[:6])
        for held in (0, 1, 2):   # die Fackel ist nie einfach weg; nur hinter dem Umhang des Zweiten (schwach, hochkant) sieht man sie nicht
            x = [p for p in ('stehen', 'angriff', 'abwehr', 'getroffen', 'schwach', 'gehen1', 'gehen2', 'gehen3', 'gehen4') if not s.js(f"new Promise(f=>{{const i=GRUFT.S.ich;i.held={held};i.pose='{p}';let n=0;const g=()=>GRUFT.S.brennt||++n>40?f(!!GRUFT.S.brennt):requestAnimationFrame(g);GRUFT.S.brennt=null;requestAnimationFrame(()=>requestAnimationFrame(g))}})") and not (hoch and held == 1 and p == 'schwach')]; soll(f'{b}×{h}, Held {held}: die Fackel brennt in jeder Haltung', not x, x)
        for name, lage, tat in (('Schlag', "rein(nr('GHUL','SOELDNER'))", HIEB), ('Gegenschlag', "rein(nr('KLEIN','KLEIN','KLEIN'))", 'runde()'), ('Gegenschlag von sechs', LAGE['sechs'], 'setz({leben:60});runde()'), ('Helfer schlägt', LAGE['hilfe'], 'runde()'), ('Wächter', "rein(nr('B_WACHS'))", 'runde()'), ('Gang zur nächsten Begegnung', "kreuz(nr('ANGREIFER','HELFER'),nr('WACHSER'),nr('PANZER'))", 'api.zug(api.C.T_WAHL,0)')):
            s.js(f"neu('rot');{lage};0"); s.warte(1.6); s.js(f"{tat};auf(2300);0"); s.warte(2.5); m = s.js('mit'); x = boden(m) or ([] if len(m) > 20 else ['zu wenig gesehen']); soll(f'{b}×{h}, {name}: alle Füße auf dem Boden', not x, x)
    for b, h in ((360, 780), (780, 360)):
        s.groesse(b, h); s.warte(.3); s.js("neu('rot');rein(nr('KLEIN','KLEIN','KLEIN'));0"); s.warte(1); x = s.js('GRUFT.S.l.map(a=>!!a.links)'); soll(f'{b}×{h}: ' + ('wer links vom Helden steht, schaut nach rechts zu ihm' if b < h else 'alle schauen nach links zum Helden'), x == [b < h, False, False], x)
    s.groesse(360, 780); s.warte(.3); s.js("window.grp=(...g)=>{rein(nr('GIFTER'));setz({g_n:g.length,g_art:g.map(x=>DATEN.gegner.findIndex(q=>q.id==x)),g_leben:g.map(_=>20),g_max:g.map(_=>30),g_slot:g.map(_=>0),leben:52});aktiv.zeige(api,[])};0")
    for g in (['RAECHER'] * 2, ['RAECHER'] * 3, ['RAECHER', 'RAECHER', 'BRECHER', 'HELFER'], ['STACHEL', 'GIFTER', 'TEILER', 'DIEB'], ['UHR', 'WACHSER', 'BRECHER'], ['PANZER', 'GHUL'], ['KLEIN'] * 6):   # optische Schwerpunkte in gleichem Abstand, Köpfe nie übereinander
        s.js(f"neu('rot');grp(...{g});0"); s.warte(1); k, m = s.js('[GRUFT.S.l.map(a=>a.kopf),GRUFT.S.l.map(a=>a.schwer)]'); w = 3 if len(g) > 4 else len(g); ab, am = ([q[i + 1] - q[i] for i in range(len(q) - 1) if (i + 1) % w] for q in (k, m)); soll(f"360×780, {'+'.join(g)}: Schwerpunkte in gleichem Abstand, Köpfe weit genug auseinander", len(k) == len(g) and max(am) - min(am) < 2 and min(ab) > 360 / w * .52, [[round(q) for q in v] for v in (k, m)])
    s.js(LAGE['vier'].join(["neu('rot');", ';0'])); s.warte(1.2); y = s.js('GRUFT.S.l.map(a=>a.y)'); soll('360×780, vier Gegner: außen vorn, innen hinten, der Söldner am weitesten', y[1] < y[2] < min(y[0], y[3]), y)
    for b, h in ((360, 780), (780, 360)):
        s.groesse(h, b); s.warte(.3); s.js("neu('rot');rein(nr('GHUL','SOELDNER'));0"); s.warte(1.8); s.js("auf(1500);0"); s.groesse(b, h); s.warte(1.8); m = [q for q in s.js('mit') if q['hoch'] == (b < h)]; n = [{z for *_, z in q['l']} for q in m]
        x = boden(m) + ([] if any(any(z.endswith('_dreh') for z in q) for q in n) else ['kein Zwischenbild']) + ([] if n and all(z.startswith('hoch ') == (b < h) and not z.endswith('_dreh') for z in n[-1]) else ['endet falsch: ' + str(n[-1:])]); soll(f'auf {b}×{h} gedreht: Zwischenbild, dann richtige Ansicht, Füße auf dem Boden', not x, x)
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
