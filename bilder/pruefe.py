"""Prüft fertige Bilder gegen liste.json und legt eine Übersicht an: python pruefe.py <rot|gelb|blau> <stufe>"""
import json, os, sys
from PIL import Image, ImageDraw
O = os.path.dirname(os.path.abspath(__file__)); w, st = sys.argv[1], int(sys.argv[2]); l = [x for x in json.load(open(O + '/liste.json', encoding='utf-8')) if x['datei'].startswith(w + '/') and x['stufe'] == st]; f = 0; da = []
def fehler(d, t):
    global f; f += 1; print('FEHLT ', d, '·', t)
for x in l:
    p = f"{O}/fertig/{x['datei']}"
    if not os.path.exists(p): fehler(x['datei'], 'noch nicht da'); continue
    i = Image.open(p); i.load(); da.append((x, i))
    if i.size != (x['b'], x['h']): fehler(x['datei'], f"Größe {i.size}, soll {x['b']}×{x['h']}"); continue
    g = i.convert('RGBA'); a = g.getchannel('A'); n = i.width * i.height
    if x['alpha']:
        voll = sum(a.histogram()[250:]) / n; leer = sum(a.histogram()[:6]) / n; halb = 1 - voll - leer
        if leer < .08: fehler(x['datei'], 'Hintergrund ist nicht durchsichtig')
        if voll < .01: fehler(x['datei'], 'Bild ist leer')
        if halb > .25: fehler(x['datei'], f'{halb:.0%} halb durchsichtig, Freistellung prüfen')
        k = a.point(lambda v: 255 if v > 60 else 0).getbbox()
        if x.get('fuss') and k:
            if k[0] < 4 or k[1] < 4 or k[2] > i.width - 4: fehler(x['datei'], 'am Rand abgeschnitten')
            if abs(k[3] / i.height - .94) > .03: fehler(x['datei'], f'Füße bei {k[3] / i.height:.0%}, sollen bei 94 % sein')
        kl = g.resize((256, 256)); r = sum(1 for q in kl.getdata() if q[3] > 120 and min(q[0], q[2]) - q[1] > 110) / 65536
        if r > .002: fehler(x['datei'], 'Reste von Magenta')
    elif a.getextrema()[0] < 255: fehler(x['datei'], 'soll deckend sein')
    kl = g.resize((200, 200)); r = sum(1 for q in kl.getdata() if q[3] > 200 and q[1] > 200 and q[0] < 70 and q[2] < 70) / 40000
    if x.get('gruen') and r < .02: fehler(x['datei'], 'grüne Fläche fehlt')
    if not x.get('gruen') and r > .02: fehler(x['datei'], 'unerwartetes Grün')
if da:
    s = 6; z = 230; u = Image.new('RGB', (s * z, -(-len(da) // s) * (z + 16)), '#777'); d = ImageDraw.Draw(u)
    for n, (x, i) in enumerate(da):
        k = i.convert('RGBA'); k.thumbnail((z - 8, z - 8)); px, py = n % s * z + 4, n // s * (z + 16) + 4; u.paste(k, (px, py), k); d.text((px, py + z - 8), x['datei'].split('/', 1)[1][:-4], fill='white')
    u.save(f'{O}/uebersicht_{w}_{st}.png')
print(f'{len(da)} von {len(l)} Bildern da, {f} Meldungen' + ('' if f else ' · ALLES GUT')); sys.exit(f > 0)
