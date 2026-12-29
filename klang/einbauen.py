"""Macht aus fertigen WAV-Dateien die kleinen Tondateien fürs Spiel. python3 klang/einbauen.py <ordner mit wav> <welt> [ziel]
   Alle .wav unter dem Ordner werden Opus-Dateien gleichen Namens in ziel/<welt>/ (ohne ziel: skins/<welt>/klang/). Was wann klingt, steht in skins/<welt>/klang.txt."""
import glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); q, welt = sys.argv[1:3]; ziel = f'{sys.argv[3]}/{welt}' if len(sys.argv) > 3 else f'{W}/skins/{welt}/klang'
os.makedirs(ziel, exist_ok=True); l = sorted(glob.glob(q + '/**/*.wav', recursive=True))
if len(sys.argv) < 4 and os.path.exists(f'{W}/skins/{welt}/klang.txt'):   # ins Spiel kommt nur, was die Tabelle nennt (keine fertigen Mischungen)
    import re; nennt = set(re.findall(r'\w+', '\n'.join(z for z in open(f'{W}/skins/{welt}/klang.txt', encoding='utf-8') if z[0] != '#'))); weg = [p for p in l if os.path.basename(p)[:-4] not in nennt]; l = [p for p in l if p not in weg]; print('nicht gebraucht:', ', '.join(os.path.basename(p)[:-4] for p in weg) or 'nichts')
def mach(p):
    n = os.path.basename(p)[:-4]; o = f'{ziel}/{n}.ogg'; lang = os.path.getsize(p) > 5e6
    # Einzelklänge: Stille am Ende weg. Schleifen und Musik bleiben auf den Abtastwert gleich lang.
    schleife = '/landschaft/' in p or '/spuren/' in p; f = [] if schleife else ['-af', 'areverse,silenceremove=start_periods=1:start_threshold=-62dB,areverse']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, *f, '-c:a', 'libopus', '-b:a', '96k' if lang else '72k', '-vbr', 'on', o], check=True); return n, os.path.getsize(o)
with ThreadPoolExecutor(4) as t: r = list(t.map(mach, l))
print(f'{welt}: {len(r)} Dateien, {sum(x[1] for x in r) >> 10} KB in {ziel}')
