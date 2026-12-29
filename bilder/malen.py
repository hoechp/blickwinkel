"""Erzeugt Bilder über die Google-Schnittstelle (Guthaben von PK, freigegeben am 27.12.2026 nur für Gelb und Blau).
   python3 bilder/malen.py <auftragsdatei.json> [name …]   Aufträge: [{"name": "gelb/stube4_a", "text": "…", "vor": ["pfad", …], "groesse": "2560x1229", "durchsichtig": false, "maske": "pfad"}]
   Ergebnis: ~/arbeit/blickwinkel-bilder/roh/<name>.png · Kosten: kosten.jsonl daneben. Über der Obergrenze (Datei obergrenze, in $) wird nichts mehr bestellt. Vorhandene Bilder kosten nichts mehr: neuer Versuch = neuer Name."""
import concurrent.futures, json, os, shutil, subprocess, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import werkzeug                # unter Windows alles in UTF-8
Z = os.path.expanduser('~/arbeit/blickwinkel-bilder'); KOSTEN = Z + '/kosten.jsonl'; MODELL = 'gemini-nano-banana-3'; schloss = threading.Lock()
grenze = float(open(Z + '/obergrenze').read()); summe = lambda: sum(json.loads(l)['usd'] for l in open(KOSTEN, encoding='utf-8')) if os.path.exists(KOSTEN) else 0
offen = 0
def eins(a):
    global offen
    ziel = f"{Z}/roh/{a['name']}.png"; os.makedirs(os.path.dirname(ziel), exist_ok=True)
    if os.path.exists(ziel): return f"schon da  {a['name']}"
    with schloss:
        if summe() + offen + .12 > grenze: return f"OBERGRENZE {a['name']}"
        offen += .12
    try:
        b = [shutil.which('gemini-api') or 'gemini-api', 'image', a['text'], '-m', MODELL, '--no-interactive', '--output-mime-type', 'image/png', '--raw-response']
        for v in a.get('vor', []): b += ['-i', os.path.join(Z, v)]
        if a.get('groesse'): b += ['--image-size', a['groesse']]
        if a.get('seiten'): b += ['--aspect-ratio', a['seiten']]
        if a.get('durchsichtig'): b += ['--background', 'transparent']
        if a.get('maske'): b += ['--mask', os.path.join(Z, a['maske'])]
        t = time.time(); r = subprocess.run(b, capture_output=True, text=True, timeout=280)
        if r.returncode: return f"FEHLER    {a['name']}: {(r.stderr or r.stdout).strip()[-400:]}"
        import base64
        d = json.loads(r.stdout); bild = [c for s in d.get('steps', []) if s.get('type') == 'model_output' for c in s.get('content', []) if c.get('type') == 'image' and c.get('data')]
        u = d.get('usage', {}); usd = (u.get('total_input_tokens', 0) * 1.5 + u.get('total_thought_tokens', 0) * 7.5) / 1e6
        aus = {m.get('modality', '').lower(): m.get('tokens', 0) for m in u.get('output_tokens_by_modality', [])}; bt = aus.get('image', u.get('total_output_tokens', 0)); usd += bt * 30 / 1e6 + max(0, u.get('total_output_tokens', 0) - bt) * 7.5 / 1e6
        with schloss: open(KOSTEN, 'a', encoding='utf-8').write(json.dumps(dict(name=a['name'], usd=round(usd, 5), wann=time.strftime('%Y-%m-%d %H:%M:%S'), tokens=u)) + '\n')
        if not bild: return f"KEIN BILD {a['name']}: {json.dumps(d)[:300]}"
        open(ziel, 'wb').write(base64.b64decode(bild[-1]['data'])); return f"gemalt    {a['name']}  {usd:.3f} $  {time.time() - t:.0f} s"
    except subprocess.TimeoutExpired: return f"ZEIT      {a['name']}"
    finally:
        with schloss: offen -= .12
if __name__ == '__main__':
    l = json.load(open(sys.argv[1], encoding='utf-8')); nur = sys.argv[2:]
    with concurrent.futures.ThreadPoolExecutor(4) as p:
        for z in p.map(eins, [a for a in l if not nur or a['name'] in nur]): print(z, flush=True)
    print(f'zusammen {summe():.2f} $ von {grenze:.2f} $')
