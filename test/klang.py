"""Klangschicht: schläft ohne Tondateien, spielt mit ihnen das Richtige zur richtigen Zeit. python3 test/klang.py [ordner mit <welt>/*.ogg]   ohne Ordner mit den Klängen des Spiels, fehlen sie, mit erzeugten Prüftönen"""
import json, os, re, shutil, subprocess, sys, tempfile
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Klang: ' + n, m if not ok or len(str(m)) < 160 else '')
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\')
# alle Anlässe, die der Rahmen kennt; steht in einer Tabelle ein anderer, klingt er nie
KENNT = set('karte ziehen ziehen:nach treffer treffer:schwer prallt zehrt schutz gegner:schutz abwehr wunde wunde:schwer gift gift:du heil besiegt besiegt:boss sieg flucht wut ruf klau bricht stress weg weg:kampf weg:tausch weg:boss umkehr dazu helfer hilft bau sturm wert wert:1 wert:2 wert:3 wert:4 kippt vorhaben gewonnen heim lohn lohn:karte lohn:nichts verbessern entsorgen kopie tausch rast abbau regel behalten aufbruch ende'.split())
WANN = set('immer anfang kampf boss heim ende weg rueckweg stress licht gefahr tief fruehling sommer herbst winter kueche bahn buero laden sofa bett'.split())
import glob; tab = {p.split('/')[-2]: open(p, encoding='utf-8').read().split('\n') for p in browser.werkzeug.dateien(W + '/skins/*/klang.txt')}; fremd = []; namen = {}
for w, l in tab.items():
    for z in l:
        if not z.strip() or z[0] in '#!': continue
        t = [x.strip() for x in z.lstrip('~@♪').split('|')]
        if z[0] in '~@♪': fremd += [f'{w}: {q}' for q in re.split(r'[ *]', t[2]) if q.lstrip('!') not in WANN]; namen.setdefault(w, {}).setdefault('lang' if z[0] != '@' else 'kurz', set()).update(re.split(r'[ ,]+', t[0]))
        else: fremd += [f'{w}: {t[0]}'] * (t[0] not in KENNT and not re.fullmatch(r'karte:([A-Z]\d?|angriff|schutz|gift|sonst)|ort:(kueche|bahn|buero|laden|sofa|bett)(spaet)?', t[0])); namen.setdefault(w, {}).setdefault('kurz', set()).update(re.split(r'[ ,]+', t[1]))
soll(f'Tabellen ({", ".join(sorted(tab))}) nennen nur bekannte Anlässe und Lagen', not fremd, fremd)
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(1.5); still = not s.js('KLANG.da')
    if still:
        s.js(HELFER + "R=4;api.erster=false;api.neu([4,4],[]);for(let i=0;i<80;++i)wild();0"); soll('ohne Tondateien: kein Knopf, kein Ton', s.js("SKINS.every(k=>{skinWechsel(k);api.ui.o='menue';aktiv.zeige(api,[]);return !document.querySelector('[data-ton]')})&&!KLANG.stand().ctx&&!KLANG.stand().spur.length"))
O = tempfile.mkdtemp(prefix='klang_', dir=W + '/bau'); Q = sys.argv[1] if len(sys.argv) > 1 else O + '/ton'
try:
    echt = all(glob.glob(f'{W}/skins/{w}/klang/*.ogg') for w in tab)
    if Q == O + '/ton' and echt:                              # die Klänge des Spiels selbst
        os.makedirs(Q); [shutil.copytree(f'{W}/skins/{w}/klang', f'{Q}/{w}') for w in tab]
    elif Q == O + '/ton':
        p = []
        for w, n in namen.items():
            os.makedirs(f'{Q}/{w}')
            for i, x in enumerate(sorted(n.get('kurz', set()) | n.get('lang', set()))): p.append(subprocess.Popen(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', f'sine=frequency={200 + 37 * i}:duration={8 if x in n.get("lang", ()) else .4}:sample_rate=48000', '-c:a', 'libopus', f'{Q}/{w}/{x}.ogg']))
        for x in p: x.wait()
    r = subprocess.run([sys.executable, W + '/bau.py'], env=dict(os.environ, KLANG=Q, WEB=O + '/web', PROBE='1'), capture_output=True, text=True); soll('Probe baut', r.returncode == 0, r.stderr[-400:]); fehlt = re.findall(r'Klang.*nicht da: .*', r.stdout); soll('jede Datei der Tabellen ist da', not fehlt, fehlt)
    with browser.Seite(ordner=O + '/web', breite=740, hoehe=360, handy=True) as s:
        s.warte(1.5); s.js(HELFER + "for(const k of SKINS)if(k.texte)for(const x in k.texte.d)if(x.startsWith('x_'))kennt(k.id+x);0"); soll('vor der ersten Berührung still', s.js('KLANG.stand().ctx') is None)
        for w in sorted(tab):
            s.js(f"skinWechsel(SKINS.find(x=>x.id=='{w}'));R=9;api.erster=false;api.neu([9,9],[]);gestaerkt();0"); s.groesse(*((740, 360) if w in ('rot', 'gelb') else (360, 740)))
            s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[dict(x=200, y=3)]); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[]); s.warte(.3); soll(f'{w}: nach der ersten Berührung wach', s.js('KLANG.stand().ctx') == 'running', s.js('KLANG.stand().ctx'))
            for _ in range(100):
                d = s.js("(()=>{const l=KLANG.stand().lager,p=KLANGPLAN[KLANG.stand().welt],n=new Set([...Object.values(p.auf).flat().flatMap(z=>z.d),...p.kulisse.map(z=>z.d),...p.zufall.flatMap(z=>z.d),...p.musik.map(z=>z.d)]);return [n.size,[...n].filter(x=>l[x]).length]})()")
                if d[0] == d[1]: break
                s.warte(.2)
            soll(f'{w}: alle Dateien geladen', d[0] == d[1] and d[0] > 0, d)
            z = s.js("(async()=>{const l={};for(let i=0;i<420;++i){if(api.s.phase==api.C.P_ENDE)api.neu([i,3],[]);if(api.s.leben<900||api.s.stress>40){gestaerkt();const z=api.K.sichern();z[api.D.felder.stress[0]]=9;api.K.laden(z)}wild();for(const x of KLANG.stand().spur){l[x[0]]=(l[x[0]]||0)+1}KLANG.stand().spur.length=0;if(i%20==0)await new Promise(f=>setTimeout(f,30))}return l})()")
            soll(f'{w}: 420 Züge ohne Fehler, {len(z)} verschiedene Anlässe', not [x for x in z if x.startswith('fehler')] and len(z) > 25, [x for x in z if x.startswith('fehler')][:3]); stumm = s.js(f"Object.keys({json.dumps(z)}).filter(x=>!KLANG.zeilen(x).length)"); print(f'      {w}: ohne eigenen Klang: {", ".join(stumm) or "nichts"}')
            s.warte(1); t = s.js('KLANG.stand()'); soll(f'{w}: Kulisse und Musik laufen, Stimmen begrenzt', t['betten'] > 0 and t['stueck'] and t['stimmen'] <= 24, (t['betten'], t['stueck'], t['stimmen']))
        r = s.js("(()=>{skinWechsel(SKINS.find(x=>x.id=='blau'));R=5;api.erster=false;api.neu([5,5],[]);gestaerkt();const O=['kueche','bahn','buero','laden','sofa','bett'],n=new Set(),f=[];for(let i=0;i<300;++i){if(api.s.phase==api.C.P_ENDE)break;const w=KLANG.werte(),d=O.filter(o=>w[o]),daheim=[api.C.P_BASIS,api.C.P_BEHALTEN,api.C.P_ENDE].includes(api.s.phase);if(d.length!=(daheim?0:1))f.push([api.s.phase,d]);d.forEach(x=>n.add(x));wild()}return [n.size,f.slice(0,3)]})()"); soll('blau: unterwegs klingt genau ein Ort, daheim keiner', r[0] >= 3 and not r[1], r)
        r = s.js("(()=>{const l=['a','b','c'],z=[];for(let i=0;i<300;++i)z.push(KLANG.ziehe(l));return [z.filter((x,i)=>i&&x==z[i-1]).length,Math.min(...l.map(x=>z.filter(y=>y==x).length))]})()"); soll('keine Aufnahme zweimal hintereinander, alle gleich oft', r == [0, 100], r)
        l = s.js("Object.fromEntries(SKINS.filter(k=>k.id!='vorlage').map(k=>{skinWechsel(k);api.ui={o:'menue'};aktiv.zeige(api,[]);return [k.id,!!document.querySelector('[data-ton]')]}))"); soll('Ton-Knopf genau in den Welten, die klingen', all(v == (k in tab) for k, v in l.items()), l); s.js(f"skinWechsel(SKINS.find(x=>x.id=='{w}'));0")
        s.js("api.ui.o='menue';aktiv.zeige(api,[])"); s.warte(.3); s.js("document.querySelector('[data-ton]').click()"); a = s.js("document.querySelector('[data-ton]').textContent"); s.js("document.querySelector('[data-ton]').click()"); s.warte(.4); soll('Knopf: an, leise, aus', a == 'Ton: leise' and s.js("document.querySelector('[data-ton]').textContent+KLANG.stand().ctx") == 'Ton: aussuspended', (a, s.js("document.querySelector('[data-ton]').textContent+KLANG.stand().ctx")))
        s.neu(); s.warte(1.5); soll('Einstellung überlebt das Neuladen', s.js("KLANG.stand().stufe") == 'aus'); m = [x for x in s.meldungen if x.startswith(('FEHLER', 'error'))]; soll('keine Skriptfehler', not m, m[:3])
finally: shutil.rmtree(O)
sys.exit(f > 0)
