"""Entfernt eine einfarbige Fläche (Magenta oder Grün) und setzt auf Größe: python freistellen.py roh.png fertig.png breite hoehe [magenta|gruen]"""
import sys
from PIL import Image, ImageChops
a, z, b, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); gruen = len(sys.argv) > 5 and sys.argv[5] == 'gruen'
i = Image.open(a).convert('RGB'); f = max(b / i.width, h / i.height); i = i.resize((round(i.width * f), round(i.height * f)), Image.LANCZOS); x, y = (i.width - b) // 2, (i.height - h) // 2; i = i.crop((x, y, x + b, y + h)); R, G, B = i.split()
# Überschuss der Schlüsselfarbe: Magenta = min(R, B) - G, Grün = G - max(R, B)
u = ImageChops.subtract(G, ImageChops.lighter(R, B)) if gruen else ImageChops.subtract(ImageChops.darker(R, B), G)
alpha = u.point([255 if v < 24 else 0 if v > 200 else round(255 * (200 - v) / 176) for v in range(256)])
if gruen: G = ImageChops.subtract(G, u)
else: R = ImageChops.subtract(R, u); B = ImageChops.subtract(B, u)
Image.merge('RGBA', (R, G, B, alpha)).save(z)
