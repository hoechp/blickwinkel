"""Übersetzungstabelle aller Kernbegriffe je Welt als PDF. python3 entwurf/woerter.py <Ziel.pdf>   Bricht ab, wenn ein Begriff des Kerns fehlt."""
import html, os, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/..'); import werte as W
RI = {'du': 'bei dir', 'gegner': 'beim Gegner', 'hin': 'du → Gegner', 'her': 'Gegner → du', '': ''}
teile = []
for z in open(H + '/woerter.txt', encoding='utf-8'):
    z = z.rstrip('\n')
    if not z or z.startswith('# '): continue
    if z.startswith('## '): t, u = z[3:].split(' ~ '); teile.append((t, u, [])); continue
    f = z.split('|'); assert len(f) == 7 and f[1] in RI and all(f[2:]), z; teile[-1][2].append(f)
hat = lambda t: {f[0] for x in teile if x[0].startswith(t) for f in x[2]}
soll = {'Kartenwirkungen': {w[0] for k in W.KARTEN.values() for w in k['w']}, 'Dauerregeln': set(W.REGELN), 'Gegnerarten': set(W.GEGNER), 'Bauarten': {'B' + k['art'] for k in W.KARTEN.values()},
    'Was Gegner': {{'RUE': 'RUE_G', 'GIFT': 'GIFT_D'}.get(a[0], a[0]) for g in W.GEGNER.values() for s in g['muster'] for a in s} | {e for g in W.GEGNER.values() for e in g['eigen']},
    'Tausch': {'g_' + x[0] for t in W.TAUSCH for x in t} | {'b_' + x[2] for t in W.TAUSCH for x in t}}
for t, s in soll.items(): assert s <= hat(t), (t, s - hat(t))
n = sum(len(x[2]) for x in teile)
def zelle(t): w, _, e = t.partition('~'); return f'<b>{html.escape(w)}</b>' + (f'<i>{html.escape(e)}</i>' if e else '')
o = ''
for i, (t, u, zz) in enumerate(teile):
    o += f'<section class="{"ganz" if len(zz) < 12 else ""}{" neu" if not i else ""}"><table><thead><tr class="t"><th colspan="5"><h2>{i + 1}. {t}</h2><p>{u}</p></th></tr><tr class="k"><th>Kern</th><th class="rot">Rot</th><th class="gruen">Grün</th><th class="gelb">Gelb</th><th class="blau">Blau</th></tr></thead><tbody>'
    for f in zz: o += f'<tr class="{f[1]}"><td class="kern">' + (f'<span>{RI[f[1]]}</span>' if f[1] else '') + zelle(f[2]) + '</td>' + ''.join(f'<td>{zelle(x)}</td>' for x in f[3:]) + '</tr>'
    o += '</tbody></table></section>'
kopf = f'''<header><h1>Blickwinkel: Übersetzungstabelle</h1><p class="u">Stand 27.12.2026, so ins Spiel eingebaut. {n} Zeilen.</p>
<div class="zwei"><div><h3>So liest du sie</h3><p>Links steht der Begriff aus dem Kern, daneben das Wort je Welt. Fett ist das Wort, darunter steht, warum oder wie es aussieht. Die kleine Marke zeigt, wen es trifft:</p>
<p class="leg"><span class="hin">du → Gegner</span> du tust ihm etwas<br><span class="her">Gegner → du</span> er tut dir etwas<br><span class="du">bei dir</span> liegt oder wirkt bei dir<br><span class="gegner">beim Gegner</span> liegt oder wirkt bei ihm</p></div>
<div><h3>Neu gegenüber der letzten Fassung</h3><ul><li><b>Blau:</b> Plan statt Routine, Abstand statt Ruhe.</li><li><b>Rot:</b> Abwehr statt Panzer. „Runde“ bleibt „Runde“.</li><li><b>Gelb:</b> Abgabe statt Wucher. Beim Tausch gibst du „dein gutes Wort“, weil „dein Name“ schon der Grundstress ist.</li><li><b>Stärke der Kämpfe</b> (schwach, mittel, stark) heißt nicht mehr wie einzelne Gegner.</li><li><b>Gegner und Dauerregeln:</b> mehrere neue Namen, siehe Teile 9 bis 11.</li></ul></div></div></header>'''
css = '''@page{size:A4 landscape;margin:9mm 9mm 11mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.25 "DejaVu Sans Condensed","DejaVu Sans",sans-serif;color:#1c1c1c;-webkit-print-color-adjust:exact}
h1{font-size:22pt;margin:0}h2{font-size:14pt;margin:0}h3{font-size:11.5pt;margin:0 0 3px}p{margin:0 0 5px}.u{color:#555}.zwei{display:grid;grid-template-columns:1fr 1.25fr;gap:10mm;margin-top:4mm}ul{margin:0;padding-left:16px}li{margin-bottom:3px}.leg{line-height:1.75}
header{margin-bottom:6mm}section+section{margin-top:6mm}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid}
.t th{text-align:left;font-weight:400;padding:0 0 5px}.t p{color:#555;margin:1px 0 0;font-size:9.5pt}.k th{color:#fff;background:#4a4a4a;text-align:left;padding:4px 7px;font-size:11.5pt}
.k .rot{background:#a3322b}.k .gruen{background:#38752c}.k .gelb{background:#8a6410}.k .blau{background:#285f9e}
td{border:1px solid #cfcfcf;padding:4px 7px;vertical-align:top;overflow-wrap:break-word;hyphens:auto}td b{display:block;font-weight:700}td i{display:block;font-style:normal;color:#555;font-size:9pt}
td:nth-child(2){background:#fdf3f2}td:nth-child(3){background:#f2f9f0}td:nth-child(4){background:#fdf8ea}td:nth-child(5){background:#f0f6fc}.kern{background:#f3f3f3}.vgl td{background:#fff!important}.vgl td:first-child{background:#f3f3f3!important;font-weight:700}.vgl td:nth-child(2){background:#fdf8ea!important;font-weight:700}section.ganz{break-inside:avoid}section.neu{break-before:page;margin-top:0}
.kern span,.leg span{display:inline-block;font-size:8pt;border-radius:3px;padding:0 5px;color:#fff;background:#666;margin-bottom:2px}tr.hin span,.leg .hin{background:#1f6f63}tr.her span,.leg .her{background:#b04a10}tr.gegner span,.leg .gegner{background:#fff;color:#8a3a0c;border:1px solid #b04a10}tr.du span,.leg .du{background:#fff;color:#1f6f63;border:1px solid #1f6f63}'''
d = tempfile.mkdtemp(); open(d + '/a.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Blickwinkel: Übersetzungstabelle</title><style>{css}</style>{kopf}{o}</html>')
import shutil
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import werkzeug; b = werkzeug.browser()
subprocess.run([b, '--headless', '--no-sandbox', '--disable-gpu', '--generate-pdf-document-outline', '--no-pdf-header-footer', '--print-to-pdf=' + os.path.abspath(sys.argv[1]), d + '/a.html'], check=True, stderr=subprocess.DEVNULL, timeout=90)
print(n, 'Zeilen, alle Begriffe des Kerns enthalten')
