"""Namensliste der Karten als PDF: python3 entwurf/kartennamen.py <Ziel.pdf>"""
import html, os, shutil, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); o, n = '', 0
for z in open(H + '/../skins/karten.txt', encoding='utf-8'):
    z = z.strip()
    if not z or z[0] == '#' and z[:4] != '# = ': continue
    if z[0] == '#':
        o += ('</tbody></table></section>' if o else '') + f'<section><h2>{html.escape(z[4:])}</h2><table><thead><tr><th>Wirkung</th><th class="r">Rot</th><th class="gr">Grün</th><th class="ge">Gelb</th><th class="b">Blau</th></tr></thead><tbody>'; continue
    f = [html.escape(x) for x in z.split('|')]; assert len(f) == 6, z; n += 1; f = [x.replace('~', '&shy;').replace('Festungsbaumeister', 'Festungs&shy;baumeister').replace('Bewurzelungspulver', 'Bewurzelungs&shy;pulver') for x in f]
    o += f'<tr><td>{f[1]}</td><td><b>{f[2]}</b></td><td><b>{f[3]}</b></td><td><b>{f[4]}</b></td><td>{"<br>".join(f"<b>„{x}“</b>" for x in f[5].split(" / "))}</td></tr>'
css = '''@page{size:A4;margin:11mm 10mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.25 "DejaVu Sans Condensed","DejaVu Sans",sans-serif;color:#1c1c1c;-webkit-print-color-adjust:exact}h1{font-size:19pt;margin:0 0 3px}h2{font-size:13pt;margin:0 0 4px}p{margin:0 0 5px}section{break-inside:avoid;margin-top:5mm}table{width:100%;border-collapse:collapse;table-layout:fixed}th{color:#fff;background:#4a4a4a;text-align:left;padding:3px 6px}.r{background:#a3322b}.gr{background:#38752c}.ge{background:#8a6410}.b{background:#285f9e}td{border:1px solid #cfcfcf;padding:4px 6px;vertical-align:top;overflow-wrap:break-word;hyphens:auto}th:first-child{width:16%}td b{font-size:9.7pt}td:nth-child(1){background:#f3f3f3;font-size:9.5pt}td:nth-child(2){background:#fdf3f2}td:nth-child(3){background:#f2f9f0}td:nth-child(4){background:#fdf8ea}td:nth-child(5){background:#f0f6fc}'''
kopf = f'<h1>Blickwinkel: Namen der {n} Karten</h1><p>Vorschlag vom 27.12.2026. Links steht die Wirkung in den Worten von Rot, erste Stufe. Jede Zeile ist in allen Welten dieselbe Karte.</p><p><b>Rot:</b> was der Held tut. <b>Grün:</b> Werkzeug oder Hilfsmittel. <b>Gelb:</b> wer für dich arbeitet. <b>Blau:</b> was du sagst oder denkst. <b>Transparent</b> bleibt ohne Namen.</p>'
d = tempfile.mkdtemp(); open(d + '/a.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Blickwinkel: Kartennamen</title><style>{css}</style>{kopf}{o}</tbody></table></section></html>')
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import werkzeug; b = werkzeug.browser()
subprocess.run([b, '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf=' + os.path.abspath(sys.argv[1]), d + '/a.html'], check=True, stderr=subprocess.DEVNULL, timeout=90); shutil.rmtree(d)
print(n, 'Karten')
