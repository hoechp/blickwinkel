#!/usr/bin/env python3
"""Baut bau/deckbau.sfc: derselbe Regelkern wie im Browser, reine Textansicht. python3 snes/bau.py"""
import gzip, json, os, re, subprocess, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(W); sys.path.insert(0, W); import erzeuge, werkzeug
WZ = werkzeug.L.get('cc65', '/usr/'); B = WZ + 'bin/'; Z = 'bau/snes/'; os.makedirs(Z, exist_ok=True); os.environ['CC65_HOME'] = WZ + 'share/cc65'
ruf = lambda *a: subprocess.run(a, check=True)
erzeuge.schreibe(); D = erzeuge.daten()
T = json.loads(subprocess.run(['node', 'snes/texte.js'], input=json.dumps(D), capture_output=True, text=True, check=True).stdout)
SONDER = {'→': 0x10, '☑': 0x11, '☐': 0x12, '−': 0x2D, '×': 0x78, '·': 0xB7}
def kod(s): return bytes(SONDER.get(c) or c.encode('latin-1')[0] for c in s) + b'\0'
alle, kopf = [], []
for n, l in T.items():
    if n == 'X':
        for k, s in l.items(): kopf.append(f'#define TX_{k} {len(alle)}'); alle.append(kod(s))
    else: kopf.append(f'#define TX_{n}0 {len(alle)}'); alle += [kod(s) for s in l]
for s in alle: assert len(s) <= 256, (len(s), s)
for s in T['GS']: assert len(re.sub('[\x02\x03].', '999', s)) <= 28, ('Absicht zu lang', s)
kopf.append(f'#define STAND 0x{D["stand"][:4]}'); open(Z + 'texte.h', 'w').write('\n'.join(kopf) + '\n')
adr = 2 * len(alle); tab = b''; rest = b''
for s in alle: tab += (adr + len(rest)).to_bytes(2, 'little'); rest += s
bank1 = (tab + rest).ljust(0x10000, b'\0'); assert len(tab + rest) < 0xF800
psf = gzip.open('/usr/share/consolefonts/Lat15-VGA8.psf.gz').read(); n = 256; zei = psf[4:4 + n * 8]; uni = {}; p = 4 + n * 8; i = 0      # PSF1 mit Verzeichnis
while p < len(psf) and i < n:
    c = int.from_bytes(psf[p:p + 2], 'little'); p += 2
    if c == 0xFFFF: i += 1
    else: uni.setdefault(c, i)
schrift = bytearray(2048)
for c in list(range(32, 127)) + list(range(161, 256)):
    if c in uni: schrift[c * 8:c * 8 + 8] = zei[uni[c] * 8:uni[c] * 8 + 8]
schrift[0x10 * 8:0x11 * 8] = bytes([0, 0x08, 0x0C, 0x7E, 0x0C, 0x08, 0, 0]); schrift[0x11 * 8:0x12 * 8] = bytes([0x7E, 0x42, 0x5A, 0x7E, 0x5A, 0x42, 0x7E, 0]); schrift[0x12 * 8:0x13 * 8] = bytes([0x7E, 0x42, 0x42, 0x42, 0x42, 0x42, 0x7E, 0]); schrift[8:16] = bytes([0xF0] * 4 + [0x0F] * 4); schrift[0x13 * 8:0x14 * 8] = bytes([0, 0, 0, 0xFF, 0, 0, 0, 0])
bank1 = bank1[:0xF800] + bytes(schrift)
open(Z + 'rom.cfg', 'w').write('''MEMORY { ZP: start=$0000, size=$0100, type=rw; RAM: start=$0200, size=$1C00, type=rw;
 UNTEN: start=$0000, size=$8000, bank=$C0, fill=yes, file=%O; OBEN: start=$8000, size=$7FC0, bank=$C0, fill=yes, file=%O; KOPF: start=$FFC0, size=$0040, bank=$C0, fill=yes, file=%O; }
SEGMENTS { ZEROPAGE: load=ZP, type=zp; CODE: load=UNTEN, type=ro; TECHNIK: load=OBEN, type=ro; RODATA: load=OBEN, type=ro; CODE2: load=OBEN, type=ro, optional=yes; BSS: load=RAM, type=bss, define=yes; KOPF: load=KOPF, type=ro; }
''')
o = []
for q, seg in (('kern/kern.c', 'CODE'), ('snes/ansicht.c', 'CODE2')):
    n = Z + os.path.basename(q)[:-2]; r = subprocess.run([B + 'cc65', '-t', 'none', '--cpu', '65c02', '-Oirs', '-Cl' if 'ansicht' in q else '-Oi', '--code-name', seg, '-Ikern', '-Ibau/gen', '-I' + Z[:-1], '-o', n + '.s', q], capture_output=True, text=True)
    m = [x for x in r.stderr.splitlines() if 'Constant is long' not in x and 'never used' not in x]; print('\n'.join(m)) if m else 0
    if r.returncode: sys.exit(1)
    ruf(B + 'ca65', '-o', n + '.o', n + '.s'); o.append(n + '.o')
ruf(B + 'ca65', '-o', Z + 'technik.o', 'snes/technik.s')
ruf(B + 'ld65', '-C', Z + 'rom.cfg', '-o', Z + 'code.bin', '-m', Z + 'rom.map', '-Ln', 'bau/deckbau.lbl', Z + 'technik.o', *o, WZ + 'share/cc65/lib/none.lib')
rom = bytearray(open(Z + 'code.bin', 'rb').read()); assert len(rom) == 0x10000, len(rom)
rom += bank1; rom = rom.ljust(0x40000, b'\xff'); rom[0xFFDC:0xFFE0] = b'\xff\xff\0\0'; s = sum(rom) & 0xffff; rom[0xFFDC:0xFFE0] = (s ^ 0xffff).to_bytes(2, 'little') + s.to_bytes(2, 'little')
open('bau/deckbau.sfc', 'wb').write(rom); seg = {m[1]: int(m[2], 16) for m in re.finditer(r'^(\w+)\s+[0-9A-F]{6}\s+[0-9A-F]{6}\s+([0-9A-F]{6})', open(Z + 'rom.map').read(), re.M)}
print('bau/deckbau.sfc 256 KB ·', len(alle), 'Texte,', len(tab + rest) >> 10, 'KB ·', ' '.join(f'{k}:{v}' for k, v in seg.items() if v))
