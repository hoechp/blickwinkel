"""Hält das Spiel aus, was am Handy passiert? python3 test/zaeh.py <teil> [saat]
   finger   wildes Tippen, Wischen, Doppeltippen, Drehen, Weltwechsel, Neuladen mit echten Berührungen, in allen Welten
   speicher Speicher gesperrt, voll oder mit Unsinn gefüllt: das Spiel startet und läuft trotzdem
   lang     sehr lange Partie: Zeit je Zug, Speicherbedarf, Zahl der Elemente"""
import json, os, random, re, sys, time
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0; TEIL = sys.argv[1]; SAAT = int(sys.argv[2]) if len(sys.argv) > 2 else 1
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'zäh: ' + n, m if not ok or len(str(m)) < 200 else '')
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\')
def fertig(s):
    for _ in range(60):
        try:
            if s.js("!!(typeof api=='object'&&api.ort&&api.ort.firstChild)"): return True
        except RuntimeError: pass
        s.warte(.15)
    return False
schlimm = lambda s: [x for x in s.meldungen if x.startswith(('FEHLER', 'error')) and 'favicon' not in x]
GANZ = """(()=>{const s=api.s,l=[];if(s.leben>s.lebenmax)l.push('Leben über Maximum');if(s.hand_n>10||s.hand_n<0)l.push('Hand '+s.hand_n);if(!api.ort.querySelector('button'))l.push('nichts zu tippen');if(document.documentElement.scrollWidth>innerWidth+1)l.push('Seite breiter als der Schirm');const t=faul();if(t)l.push(t);return l.join('; ')})()"""
if TEIL == 'finger':
    Z = random.Random(SAAT); GR = [(360, 740), (740, 360), (320, 568), (568, 320), (412, 915), (915, 412), (768, 1024), (1024, 768)]; b, h = GR[0]; tipps = wechsel = neu = 0; orte = set(); maengel = {}; letzte = []
    with browser.Seite(ordner=W + '/bau/web', breite=b, hoehe=h, handy=True) as s:
        def punkt(x, y): return [dict(x=min(b - 2, max(1, x)), y=min(h - 2, max(1, y)))]
        def finger(x, y, u=None, v=None, dauer=.03, schritte=5):
            s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=punkt(x, y))
            if u is not None:
                for i in range(1, schritte + 1): s.ruf('Input.dispatchTouchEvent', type='touchMove', touchPoints=punkt(x + (u - x) * i / schritte, y + (v - y) * i / schritte))
            time.sleep(dauer); s.ruf('Input.dispatchTouchEvent', type='touchEnd' if Z.random() < .96 else 'touchCancel', touchPoints=[])
        fertig(s); s.js(HELFER + '0'); ende = time.time() + 55
        while time.time() < ende:
            tipps += 1; w = Z.random()
            if w < .58:                                       # auf etwas Tippbares
                p = s.js("(()=>{const l=[...document.querySelectorAll('button,[data-g],[data-fl],[data-zieh],summary,a')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.top<innerHeight&&r.left<innerWidth&&r.bottom>0&&r.right>0);const r=l[Math.random()*l.length|0];return r?[r.x+r.width/2,r.y+Math.min(r.height/2,60)]:[9,9]})()")
                finger(*p)
                if Z.random() < .15: finger(*p)
            elif w < .78: finger(Z.randrange(b), Z.randrange(h), Z.randrange(b), Z.randrange(h), schritte=Z.randrange(1, 9))
            elif w < .82: finger(Z.randrange(b), Z.randrange(h))
            elif w < .87: s.js("skinWechsel(SKINS[Math.random()*SKINS.length|0])"); wechsel += 1
            elif w < .91: b, h = Z.choice(GR); s.groesse(b, h)
            elif w < .92: s.js("document.dispatchEvent(new Event('visibilitychange'))")
            elif w < .93:
                v = s.js("clearTimeout(0),api.erster?'':api.K.sichern().join()"); s.neu(); fertig(s); s.js(HELFER + '0'); neu += 1
                n = s.js("api.erster?'':api.K.sichern().join()")
                if v != n: maengel['Spielstand nach dem Neuladen anders'] = 1
            else:
                s.js("(()=>{if(api.s.phase==api.C.P_ENDE||api.erster){api.erster=false;api.neu(null,[])}if(api.s.leben<30&&api.s.phase!=api.C.P_ENDE)gestaerkt();for(let i=0;i<25;++i)wild()})()")
            letzte = (letzte + [(round(w, 3), s.nr)])[-6:]
            try: s.js('api.s.phase')
            except RuntimeError: print('weg nach', letzte, s.js("location.href+' '+document.title+' '+document.readyState+' '+document.body?.innerHTML.length"), s.meldungen[-5:]); raise
            m = s.js(GANZ); orte.add(tuple(s.js("[aktiv.id,api.s.phase]")))
            if m: maengel.setdefault(m[:160], s.js("aktiv.id+' p'+api.s.phase+' '+innerWidth+'×'+innerHeight+' '+(api.ui.o||'')"))
        x = schlimm(s); soll(f'Saat {SAAT}: {tipps} Berührungen, {wechsel} Weltwechsel, {neu}-mal neu geladen, {len(orte)} Lagen: kein Skriptfehler', not x, list(dict.fromkeys(x))[:6]); soll(f'Saat {SAAT}: Zustand und Bild bleiben heil', not maengel, maengel)
elif TEIL == 'speicher':
    SPERRE = "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('gesperrt','SecurityError')}});"
    VOLL = "Storage.prototype.setItem=function(){throw new DOMException('voll','QuotaExceededError')};"
    MUELL = "if(!sessionStorage.da){sessionStorage.da=1;for(const k of ['deckbau-neu-1','blickwinkel-flavor-2','blickwinkel-geschichte-1','blickwinkel-steine-1','blickwinkel-erklaert'])localStorage.setItem(k,WERT)}"
    faelle = [('gesperrt', SPERRE), ('voll', VOLL)] + [(f'Unsinn {w}', MUELL.replace('WERT', json.dumps(w))) for w in ('{kaputt', 'null', '[]', '{}', '7', '"x"', '{"rot":5,"gruen":null,"gelb":[],"blau":{"partie":"1-1"},"p":"1-1","k":7}')]
    for n, vorab in faelle:
        with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True, vorab=vorab) as s:
            da = fertig(s); z = ''
            if da:
                s.js(HELFER + '0')
                z = s.js("(()=>{try{R=3;api.erster=false;api.neu([5,5],[]);gestaerkt();for(let i=0;i<150;++i){wild();if(i%6==0)skinWechsel(SKINS[i/6%SKINS.length])}for(const o of ['menue','zuletzt','stand','deck','hilfe','mit'])for(const k of SKINS){skinWechsel(k);api.ui.o=o;aktiv.zeige(api,[])}return faul()}catch(e){return e.stack.slice(0,300)}})()")
            soll(f'Speicher {n}: startet und spielt', da and not z and not schlimm(s), (da, z, schlimm(s)[:2]))
    with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
        fertig(s); s.js(HELFER + "R=3;api.erster=false;api.neu([5,5],[]);0"); da = lambda: s.js("location.pathname+' '+(typeof api=='object'?api.ui.o:'')"); tipp = lambda: (s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[dict(x=180, y=3)]), s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[]), s.warte(.3))
        tipp(); s.js("api.ui.o='menue';aktiv.zeige(api,[]);history.back()"); s.warte(.4); soll('Zurück-Geste schließt das Menü', da() == '/index.html null', da())
        tipp(); s.js("history.back()"); s.warte(.4); soll('eine einzelne Zurück-Geste verlässt das Spiel nicht', da() == '/index.html null', da())
else:
    with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
        fertig(s); s.js(HELFER + "R=11;api.erster=false;api.neu([3,3],[]);gestaerkt();window.lauf=n=>{const t=performance.now(),l=[];for(let i=0;i<n;++i){if(api.s.phase==api.C.P_ENDE)return 'Ende';if(api.s.leben<5000||api.s.stress>40||api.s.vorhaben>0||api.s.beute>150){gestaerkt();const z=api.K.sichern();z[api.D.felder.vorhaben[0]]=0;z[api.D.felder.beute[0]]=Math.min(150,api.s.beute);/* nie gewonnen: so lang wird keine echte Partie */z[api.D.felder.stress[0]]=Math.min(z[api.D.felder.stress[0]],30);api.K.laden(z)}const a=performance.now();wild();l.push(performance.now()-a)}l.sort((a,b)=>a-b);return [Math.round(performance.now()-t),+l[l.length>>1].toFixed(1),+l[l.length*.98|0].toFixed(1)]};0")
        stand = "[api.s.begeg,api.s.reise,JSON.stringify(api.buch).length>>10,JSON.stringify(beiwerk).length>>10,JSON.stringify(api.verlauf).length>>10,document.querySelectorAll('*').length]"; erst = None
        for k in range(8):
            s.js(f"skinWechsel(SKINS[{k}%SKINS.length])"); z = s.js("lauf(350)"); s.ruf('HeapProfiler.collectGarbage'); m = s.js('Math.round(performance.memory.usedJSHeapSize/1e5)/10'); st = s.js(stand); erst = erst or m
            print(f"      {s.js('aktiv.id'):12} Zeit gesamt/Mitte/98 % ms {z}  Begegnung, Reise, Geschichte KB, Beiwerk KB, Verlauf KB, Elemente {st}  Speicher {m} MB", flush=True)
        soll('lange Partie: Züge bleiben flott', z != 'Ende' and z[2] < 250, z); soll('lange Partie: Speicher wächst kaum', m < erst + 25, (erst, m)); soll('lange Partie: Geschichte passt in den Browser', sum(st[2:5]) < 3500, st)
        z = s.js("(()=>{const l={};for(const k of SKINS){skinWechsel(k);for(const o of ['zuletzt','stand','deck']){const a=performance.now();api.ui.o=o;aktiv.zeige(api,[]);l[k.id+' '+o]=Math.round(performance.now()-a)}}return l})()"); soll('Listen einer langen Partie öffnen schnell', max(z.values()) < 400, z); soll('keine Skriptfehler', not schlimm(s), schlimm(s)[:3])
sys.exit(f > 0)
