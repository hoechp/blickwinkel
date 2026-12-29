"""Installierbare Fassung: läuft ohne Netz, holt neue Fassungen, verliert dabei nie eine laufende Partie. python3 test/app.py"""
import json, os, re, shutil, sys, tempfile
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + n, '' if ok else m)
O = tempfile.mkdtemp(prefix='app_', dir=W + '/bau'); shutil.copytree(W + '/bau/web', O, dirs_exist_ok=True)
def liefere(name, werte):
    """neue Fassung ausliefern; werte=True: auch Regeln oder Werte geändert"""
    alt = json.load(open(W + '/bau/web/fassung.json')); t = open(W + '/bau/web/index.html', encoding='utf-8').read().replace(f'INHALT = "{alt["inhalt"]}"', f'INHALT = "{name}"')
    t = re.sub(r'const FASSUNG = "[^"]*"', f'const FASSUNG = "{name}"', t); n = dict(alt, inhalt=name)
    if werte: assert alt['stand'] in t; t = t.replace(alt['stand'], 'neuwerte'); n['stand'] = 'neuwerte'
    open(O + '/index.html', 'w', encoding='utf-8').write(t); json.dump(n, open(O + '/fassung.json', 'w'))
try:
    with browser.Seite(ordner=O, breite=390, hoehe=844, handy=True) as s:
        F = lambda: s.js('FASSUNG'); begeg = lambda: s.js('[api.s.begeg,api.s.phase].join()'); s.warte(2)
        def bis(n):
            for _ in range(40):
                try:
                    if F() == n and s.js('!!(api.app&&api.s)'): return True          # erst wenn die Seite ganz geladen ist
                except RuntimeError: pass
                s.warte(.25)
            print('      gewartet auf', n, s.js('JSON.stringify([api.app.stand(),api.s.phase])')); return False
        def geladen(n):                                     # bis die neue Fassung ganz im Lager liegt, unter Last dauert das
            for _ in range(120):
                if s.js(f"api.app.stand().neu?.inhalt=='{n}'"): return
                s.warte(.25)
        soll('Dienst bereit', s.js("navigator.serviceWorker.ready.then(r=>!!r.active)")); m = s.ruf('Page.getAppManifest'); soll('Manifest ohne Fehler', not m['errors'] and m['url'], m['errors'])
        i = s.ruf('Page.getInstallabilityErrors')['installabilityErrors']; soll('installierbar', not [x for x in i if x['errorId'] != 'in-incognito'], i)
        s.neu(); s.warte(.5); s.js("api.erster=false; api.neu([7,7],[]); api.zug(api.C.T_WAHL,0); while(api.s.phase!=api.C.P_KAMPF) api.zug(api.C.T_WAHL,0)"); b = begeg()
        tipp = lambda: s.js("dispatchEvent(new PointerEvent('pointerdown'))"); tipp()
        s.js('api.app.bereit.then(()=>1)'); liefere('B', False)   # erst wenn die Suche vom Start durch ist, sonst arbeiten zwei am selben Lager
        # mitten im Laden unterbrochen: Beim nächsten Mal wird nur geholt, was noch fehlt
        r = s.js("(async()=>{await caches.delete('blickwinkel-B');const c=await caches.open('blickwinkel-B'),a=await caches.open('blickwinkel-'+INHALT),f=Object.values(KLAENGE).slice(0,9);for(const d of f)await c.put(d,await a.match(d));const put=Cache.prototype.put,l=[];Cache.prototype.put=function(d,x){l.push(d);return put.call(this,d,x)};const t=Date.now();await api.app.pruefe();Cache.prototype.put=put;return [f.filter(d=>l.includes(d)).length,l.length,Date.now()-t]})()"); soll(f'unterbrochenes Laden geht weiter ({r[1]} Dateien übernommen in {r[2]} ms)', r[0] == 0 and r[1] > 500, r)
        s.js('api.app.pruefe()'); geladen('B'); s.warte(.3); st = s.js('JSON.stringify(api.app.stand())'); soll('gleiche Werte: Knopf statt Unterbrechung', F() != 'B' and s.js("document.querySelector('#rahmen .neu')?.innerText") == 'neue Fassung laden', st)
        s.neu(); soll('beim nächsten Öffnen neue Fassung', bis('B'), F()); s.warte(.5); soll('Partie geht weiter', begeg() == b, (b, begeg()))
        liefere('C', True); s.js('api.app.pruefe()'); geladen('C'); s.neu(); bis('B'); s.warte(.5); soll('andere Werte: Partie bleibt auf alter Fassung', F() == 'B' and begeg() == b, (F(), begeg()))
        for _ in range(40):                                 # der Hinweis kommt nach einer Abfrage im Netz, unter Last später
            if 'nach dieser Partie' in s.js("document.querySelector('#rahmen .rest')?.innerText||''"): break
            s.warte(.25)
        soll('Hinweis steht da', 'nach dieser Partie' in s.js("document.querySelector('#rahmen .rest').innerText"))
        s.js("(()=>{const z=api.K.sichern();z[api.D.felder.phase[0]]=api.C.P_ENDE;api.K.laden(z);sichern()})()")
        s.neu(); ok = bis('C')
        if not ok: geladen('C'); s.js("document.querySelector('#rahmen .neu')?.click()"); ok = bis('C')   # dauert die Suche über acht Sekunden, stellt die App nicht mehr mitten im Lesen um, sondern bietet den Knopf an
        soll('nach dem Ende neue Fassung', ok, (F(), s.js('JSON.stringify(api.app.stand())')))
        for _ in range(25):                                 # alte Lager räumt die App nach dem Umstellen auf, unter Last etwas später
            if s.js("caches.keys().then(k=>k.length)") == 2: break
            s.warte(.2)
        soll('nur eine Fassung im Lager', s.js("caches.keys().then(k=>k.sort().join())") == 'blickwinkel-C,blickwinkel-zeiger', s.js("caches.keys().then(k=>k.sort().join())"))
        s.meldungen.clear(); s.js("api.neu([9,9],[])"); s.server.shutdown(); s.server.server_close(); s.neu(); s.warte(1.5); soll('ohne Netz: startet und spielt', F() == 'C' and s.js("api.zug(api.C.T_WAHL,0)"), F())
        soll('keine Skriptfehler', not [x for x in s.meldungen if x.startswith('FEHLER')], s.meldungen[:2])
finally: shutil.rmtree(O)
sys.exit(f > 0)
