"""Bedient die Seite in Chromium ohne Fenster (Entwicklerprotokoll, nur Standardbibliothek).
from browser import Seite;  with Seite(breite=1280, hoehe=800, dunkel=True) as s: s.warte(3); s.foto('x.png'); s.js('…')"""
import sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))); import werkzeug
import base64, functools, http.server, json, os, shutil, socket, struct, subprocess, tempfile, threading, time, urllib.request
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Leise(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.webp': 'image/webp', '.mp3': 'audio/mpeg'}
    def log_message(self, *a): pass
class Lieferant(http.server.ThreadingHTTPServer):
    request_queue_size = 256   # Vorrat an wartenden Verbindungen; mit den üblichen fünf wies der Server unter Last Bilder ab (ERR_CONNECTION_REFUSED)
    def handle_error(self, *a): pass                                 # der Browser bricht beim Schließen Übertragungen ab
class Seite:
    def __init__(s, breite=1280, hoehe=800, dunkel=False, handy=False, dichte=1, thema=None, ordner=W + '/bau/web', ruhig=False, vorab=''):
        s.server = Lieferant(('127.0.0.1', 0), functools.partial(Leise, directory=ordner)); threading.Thread(target=s.server.serve_forever, daemon=True).start()
        s.dir = tempfile.mkdtemp(prefix='chr_', dir=W + '/bau'); s.p = subprocess.Popen([werkzeug.browser(), '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=user-gesture-required', '--remote-debugging-port=0', f'--user-data-dir={s.dir}', 'about:blank'], stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
        for _ in range(100):
            try: port = open(s.dir + '/DevToolsActivePort').read().split()[0]; break
            except (OSError, IndexError): time.sleep(.1)                # Windows: Datei noch gesperrt
        ziel = next(t for t in json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')) if t['type'] == 'page'); pfad = ziel['webSocketDebuggerUrl'].split(port, 1)[1]
        s.k = socket.create_connection(('127.0.0.1', int(port)), 60); s.k.sendall(f'GET {pfad} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        b = b''
        while b'\r\n\r\n' not in b: b += s.k.recv(1)
        s.nr = 0; s.meldungen = []; s.handy = handy
        for m in ('Page', 'Runtime', 'Log', 'Network'): s.ruf(m + '.enable')
        s.groesse(breite, hoehe, dichte); s.ruf('Emulation.setTouchEmulationEnabled', enabled=handy, maxTouchPoints=5) if handy else None
        s.ruf('Emulation.setEmulatedMedia', features=[dict(name='prefers-color-scheme', value='dark' if dunkel else 'light'), dict(name='prefers-reduced-motion', value='reduce' if ruhig else 'no-preference')] + ([dict(name='pointer', value='coarse')] if handy else []))
        if thema: s.ruf('Page.addScriptToEvaluateOnNewDocument', source=f"new MutationObserver((_,o)=>{{if(document.documentElement){{document.documentElement.setAttribute('data-theme','{thema}');o.disconnect()}}}}).observe(document,{{childList:true}})")
        if vorab: s.ruf('Page.addScriptToEvaluateOnNewDocument', source=vorab)
        s.ruf('Page.navigate', url=f'http://127.0.0.1:{s.server.server_port}/index.html'); s.warte(.5)
    def neu(s): s.ruf('Page.reload'); s.warte(.5)
    def groesse(s, b, h, d=1): s.b, s.h = b, h; s.ruf('Emulation.setDeviceMetricsOverride', width=b, height=h, deviceScaleFactor=d, mobile=s.handy)
    def senden(s, t):
        d = t.encode(); m = os.urandom(4); n = len(d); k = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0xFE]) + struct.pack('>H', n) if n < 65536 else bytes([0xFF]) + struct.pack('>Q', n))
        s.k.sendall(k + m + bytes(c ^ m[i & 3] for i, c in enumerate(d)))
    def genau(s, n):
        b = bytearray()
        while len(b) < n:
            c = s.k.recv(min(1 << 20, n - len(b)))
            if not c: raise EOFError
            b += c
        return bytes(b)
    def lesen(s):
        t = b''
        while True:
            a, b = s.genau(2); n = b & 127; n = struct.unpack('>H', s.genau(2))[0] if n == 126 else struct.unpack('>Q', s.genau(8))[0] if n == 127 else n; t += s.genau(n)
            if a & 0x80: return json.loads(t)
    def merken(s, m):
        v, p = m.get('method'), m.get('params', {})
        if v == 'Runtime.exceptionThrown': s.meldungen.append('FEHLER ' + str(p['exceptionDetails'].get('exception', {}).get('description', p['exceptionDetails'].get('text')))[:300])
        elif v == 'Runtime.consoleAPICalled': s.meldungen.append(p['type'] + ' ' + ' '.join(str(a.get('value', a.get('description'))) for a in p['args'])[:300])
        elif v == 'Log.entryAdded': s.meldungen.append('LOG ' + p['entry']['text'][:200] + ' ' + p['entry'].get('url', '')[-60:])
        elif v == 'Network.loadingFailed' and not p.get('canceled'): s.meldungen.append('NETZ ' + p.get('errorText', ''))
    def ruf(s, methode, **p):
        s.nr += 1; n = s.nr; s.senden(json.dumps(dict(id=n, method=methode, params=p)))
        while True:
            m = s.lesen()
            if m.get('id') == n:
                if 'error' in m: raise RuntimeError(f"{methode}: {m['error']}")
                return m['result']
            s.merken(m)
    def js(s, t):
        r = s.ruf('Runtime.evaluate', expression=t, awaitPromise=True, returnByValue=True, userGesture=False)
        if 'exceptionDetails' in r: raise RuntimeError(r['exceptionDetails'].get('exception', {}).get('description', 'JS'))
        return r['result'].get('value')
    def warte(s, t):
        e = time.time() + t
        while time.time() < e: s.js('1'); time.sleep(min(.1, max(0, e - time.time())))
    def bis(s, bedingung, t=20):
        e = time.time() + t
        while time.time() < e:
            if s.js(f'!!({bedingung})'): return True
            time.sleep(.1)
        return False
    def ort(s, wahl): return s.js(f"(()=>{{const e=document.querySelector({json.dumps(wahl)});e.scrollIntoView({{block:'center',behavior:'instant'}});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}})()")
    def klick(s, wahl, dauer=.05, hin=True):
        x, y, *_ = s.ort(wahl) if hin else s.js(f"(()=>{{const r=document.querySelector({json.dumps(wahl)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
        if s.handy: s.ruf('Input.dispatchTouchEvent', type='touchStart', touchPoints=[dict(x=x, y=y)]); time.sleep(dauer); s.ruf('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
        else:
            for t in ('mousePressed', 'mouseReleased'): s.ruf('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', buttons=1, clickCount=1); time.sleep(dauer)
    def taste(s, k, dauer=.08):
        c = {'ArrowUp': 38, 'ArrowDown': 40, 'ArrowLeft': 37, 'ArrowRight': 39, 'Enter': 13, 'Escape': 27, 'Tab': 9}.get(k, ord(k.upper()[0])); a = dict(key=k, code=k if len(k) > 1 else 'Key' + k.upper(), windowsVirtualKeyCode=c)
        s.ruf('Input.dispatchKeyEvent', type='keyDown', **a, **({'text': k} if len(k) == 1 else {})); time.sleep(dauer); s.ruf('Input.dispatchKeyEvent', type='keyUp', **a)
    def foto(s, ziel, ganz=False, wahl=None):
        p = {}
        if ganz: h = s.js('document.documentElement.scrollHeight'); p = dict(captureBeyondViewport=True, clip=dict(x=0, y=0, width=s.b, height=h, scale=1))
        if wahl: r = s.js(f"(()=>{{const r=document.querySelector({json.dumps(wahl)}).getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width,r.height]}})()"); p = dict(captureBeyondViewport=True, clip=dict(x=r[0], y=r[1], width=r[2], height=r[3], scale=1))
        open(ziel, 'wb').write(base64.b64decode(s.ruf('Page.captureScreenshot', format='png', **p)['data']))
    def __enter__(s): return s
    def __exit__(s, *a):
        try: s.ruf('Browser.close')
        except Exception: pass
        try: s.p.wait(5)
        except subprocess.TimeoutExpired: s.p.kill()
        s.server.shutdown(); [time.sleep(.3) for _ in range(10) if os.path.exists(s.dir) and not shutil.rmtree(s.dir, ignore_errors=True) and os.path.exists(s.dir)]   # Windows gibt die Dateien verzögert frei
