"""funde.txt -> PDF. python3 entwurf/funde.py <Ziel.pdf> <alles.json>
Bricht ab, wenn ein Zitat in Spalte 2 nicht wörtlich im Protokoll steht."""
import html, json, os, re, shutil, subprocess, sys, tempfile
ALT = '\n'.join(l for r in json.load(open(sys.argv[2], encoding='utf-8')) for w in r['z'][0] for l in w)
def zitat(a, b):
    for s in re.split(r'(?<=[.!])\s+(?=[A-ZÄÖÜ„0-9])', b):
        if s.rstrip('.') not in ALT: FEHLT.append(f'{a}: {s}')
FEHLT = []
H = os.path.dirname(os.path.abspath(__file__)); o = ''; f = lambda t: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(t)); n = 0; C = dict(Rot='#a3322b', Grün='#38752c', Gelb='#8a6410', Blau='#285f9e')
for z in open(H + '/funde.txt', encoding='utf-8'):
    z = z.strip()
    if z.startswith('## '):
        t, u = z[3:].split(' ~ '); o += ('</tbody></table></section>' if o else '') + f'<section><table><thead><tr class="t"><th colspan="4"><h2>{t}</h2><p>{u}</p></th></tr><tr class="k"><th>Stelle</th><th>So stand es im Protokoll</th><th>Was daran hakt</th><th>Vorschlag</th></tr></thead><tbody>'
        if t[0] == '5': o = o[:o.rindex('Was daran hakt')] + 'Warum es trägt' + o[o.rindex('Was daran hakt') + 14:]
    elif z: a, b, c, d = z.split('|'); n += 1; zitat(a, b); o += f'<tr><td style="border-left:6px solid {C.get(a.split(":")[0], "#777")}"><b>{f(a)}</b></td><td class="z">{f(b)}</td><td>{f(c)}</td><td>{f(d)}</td></tr>'
css = '''@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;font:11.5pt/1.35 "DejaVu Sans Condensed","DejaVu Sans",sans-serif;color:#1c1c1c;-webkit-print-color-adjust:exact}h1{font-size:21pt;margin:0 0 4px}h2{font-size:15pt;margin:0}p{margin:0 0 6px}.u{color:#555}
section{margin-top:7mm}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid}.t th{text-align:left;font-weight:400;padding:0 0 6px}.t p{color:#555;margin:2px 0 0}.k th{background:#3d3d3d;color:#fff;text-align:left;padding:5px 8px}.k th:first-child{width:19%}
td{border:1px solid #cfcfcf;padding:6px 8px;vertical-align:top;hyphens:auto}.z{background:#f6f6f6}td:last-child{background:#f1f8f2}'''
t = f'''<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Blickwinkel: Was die Protokolle zeigen</title><style>{css}</style><h1>Blickwinkel: Was die Protokolle zeigen</h1><p class="u">27.12.2026, nichts davon ist gebaut. 23 Läufe mit den Computerspielern, 3.349 Zeilen je Farbe. Die zweite Spalte ist wörtlich aus dem Protokoll, teils am Satzende gekürzt.</p>
<p>Der Farbstreifen links zeigt die Welt, Grau heißt alle Welten. Mit den Vorschlägen rechts habe ich dieselben Partien ein zweites Mal erzählen lassen und wieder gelesen. Ausgenommen sind die Tagesabschnitte in Blau und die Erklärsätze in Teil 4.</p>{o}</tbody></table></section></html>'''
assert not FEHLT, '\n'.join(['nicht im Protokoll:'] + FEHLT)
d = tempfile.mkdtemp(); open(d + '/a.html', 'w', encoding='utf-8').write(t); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import werkzeug; b = werkzeug.browser()
subprocess.run([b, '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf=' + os.path.abspath(sys.argv[1]), d + '/a.html'], check=True, stderr=subprocess.DEVNULL, timeout=60); print(n, 'Funde')
