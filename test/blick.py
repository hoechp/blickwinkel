"""Gelb, Blickrichtung: hochkant blicken alle zur Mitte, in der Mitte gemischt und beständig; quer die eigenen Leute nach rechts, die Gesandten nach links. python3 test/blick.py [bau-ordner]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lagen
ORT = sys.argv[1] if len(sys.argv) > 1 else lagen.W + '/bau/web'; fehl = 0
HAND = """window.hand=l=>{const o=[];for(const [k,n] of l)for(let j=0;j<n;++j)o.push(DATEN.karten.findIndex(c=>c.id==k));const z=KERN.sichern(),F=DATEN.felder;o.forEach((k,i)=>{z[F.hand[0]+i]=i;z[F.deck_k[0]+i]=k});z[F.hand_n[0]]=o.length;KERN.laden(z);aktiv.zeige(api,[])};
window.blicke=()=>({l:[...api.ort.querySelectorAll('.leute>.mensch')].map(m=>[...m.querySelectorAll('.figur')].map(x=>x.classList.contains('kehrt')?'L':'R').reverse().join('')),g:[...api.ort.querySelectorAll('.fahnen>.gegner')].map(x=>{const q=x.querySelector('.gesandter');return q.classList.contains('gemaelde')?'-':q.classList.contains('kehrt')?'R':'L'})});0"""
def soll(n, ok, m=''):
    global fehl; fehl += not ok; print('ok   ' if ok else 'FEHLT', n, '' if ok else str(m)[:300])
with lagen.browser.Seite(ordner=ORT, breite=360, hoehe=780, handy=True, ruhig=True) as s:
    lagen.bereit(s); s.js(lagen.HILF + HAND)
    def lage(l, h, b=360, ho=780): s.groesse(b, ho); s.warte(.2); s.js(f"neu('gelb');{l};setz({{leben:52}});hand({json.dumps(h)});0"); s.warte(.3); return s.js("blicke()")
    zwei, vier = "rein(nr('GHUL','SOELDNER'))", "rein(nr('GHUL','SOELDNER'));runde();rein(nr('DIEB'));runde();rein(nr('GIFTER'))"
    r = lage(zwei, [['S1', 3], ['K2', 1], ['R5', 1], ['S2', 2]]); soll('hoch: links nach rechts, rechts nach links, auch Ausrufer und Gutsverwalterin', r == dict(l=['RRR', 'RR', 'L', 'L'], g=['R', 'L']), r)
    r = lage(vier, [['S1', 1], ['S2', 1]]); soll('hoch: vier Gegenüber, Gemälde bleibt ungespiegelt', r['g'] == ['R', 'R', '-', 'L'], r)
    r = lage(zwei, [['S1', 1], ['S2', 3], ['L1', 1]]); soll('hoch: Stapel in der Mitte gemischt', r['l'][0] == 'R' and r['l'][2] == 'L' and set(r['l'][1]) == {'L', 'R'}, r)
    soll('hoch: beim Neuzeichnen dreht sich niemand um', all(s.js("aktiv.zeige(api,[]),blicke()") == r for _ in range(5)))
    w = {s.js(f"neu('gelb');rein(nr('ANGREIFER'));setz({{begeg:{i}}});aktiv.zeige(api,[]);blicke().g[0]") for i in range(12)}; soll('hoch: einer allein blickt mal so, mal so', w == {'L', 'R'}, w)
    r = lage(zwei, [['S1', 3], ['K2', 1], ['R5', 1]], 780, 360); soll('quer: Leute nach rechts, Gesandte nach links', r == dict(l=['RRR', 'R', 'R'], g=['L', 'L']), r)
    for b, ho in ((360, 780), (780, 360)):                  # Staffelung: hoch Mitte hinten, nach außen weiter vorn; quer abwechselnd von der Tischmitte aus, der Innerste hinten; Gemälde hinter allen
        for name, l, n0 in (('drei', "rein(nr('KLEIN','KLEIN','KLEIN'))", 3), ('vier mit Gemälde', vier, 4), ('sechs', lagen.LAGE['sechs'], 5)):
            lage(l, [['S1', 2], ['S2', 1], ['R5', 1], ['K2', 1], ['R2', 1]][:n0], b, ho); z = s.js("[...api.ort.querySelectorAll('.fahnen>.gegner')].map(x=>{const q=x.querySelector('.gesandter');return [+getComputedStyle(q).zIndex,q.classList.contains('gemaelde')]})"); n = len(z); mitte = lambda i: abs(2 * i + 1 - n) // 2
            vorn = mitte if ho > b else lambda i: i % 2
            soll(f'{b}×{ho}: {name}, Gegenüber gestaffelt', n > 2 and all((x[0] > y[0]) for i, x in enumerate(z) for j, y in enumerate(z) if not x[1] and (y[1] or vorn(i) > vorn(j))), z)
            z = s.js("[...api.ort.querySelectorAll('.leute .mensch')].map(x=>{const f=[...x.querySelectorAll('.figur')].map(q=>+getComputedStyle(q).zIndex);return [+getComputedStyle(x.querySelector('.f0')).zIndex,Math.max(...f)]})"); n = len(z); vorn = mitte if ho > b else lambda i: (n - 1 - i) % 2
            soll(f'{b}×{ho}: {n0} eigene Leute gestaffelt', n == n0 and all(x[0] == x[1] for x in z) and all(x[0] > y[0] for i, x in enumerate(z) for j, y in enumerate(z) if vorn(i) > vorn(j)), z)
    soll('keine Meldungen', not s.meldungen, s.meldungen[:4])
print('FEHLT' if fehl else 'ALLES GUT'); sys.exit(fehl > 0)
