"""Findet Compiler, Browser und ffmpeg auf Linux und Windows. Liegt etwas an einem ungewöhnlichen Ort: lokal.json (nicht im Repo), z. B. {"clang": "...", "browser": "...", "umgebung": {"LD_LIBRARY_PATH": "..."}}"""
import glob, json, os, shutil, subprocess, sys
if os.name == 'nt' and not sys.flags.utf8_mode and sys.argv[0].endswith('.py'):        # Windows liest Dateien sonst nicht als UTF-8
    sys.exit(subprocess.run([sys.executable, '-X', 'utf8', *sys.argv], env=dict(os.environ, PYTHONUTF8='1')).returncode)
W = os.path.dirname(os.path.abspath(__file__)); L = {}
if os.path.exists(W + '/lokal.json'): L = json.load(open(W + '/lokal.json', encoding='utf-8'))
P = [os.environ.get(x, '') for x in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA')]
MINGW = P[2] + '/Microsoft/WinGet/Packages/MartinStorsjo.LLVM-MinGW*/*/bin/x86_64-w64-mingw32-' if P[2] else ''
if MINGW: os.environ['PATH'] += ''.join(f';{d};{os.path.dirname(d)}/x86_64-w64-mingw32/bin' for d in map(os.path.dirname, glob.glob(MINGW + 'gcc.exe')))   # Laufzeitbibliotheken der selbst gebauten Programme
umgebung = dict(os.environ, PYTHONUTF8='1', **L.get('umgebung', {}))
def finde(was, *namen, pflicht=True):
    for n in (os.environ.get(was.upper()), L.get(was), *namen):
        if n and (p := shutil.which(n) or (n if os.path.isfile(n) else None)): return p
    if pflicht: sys.exit(f'{was} nicht gefunden: installieren oder in lokal.json eintragen (siehe LIESMICH.md)')
def clang(): return finde('clang', P[0] + '/LLVM/bin/clang.exe', 'clang')
def wasm_ld():
    c = os.path.realpath(clang()); n = os.path.dirname(c) + '/wasm-ld' + ('.exe' if os.name == 'nt' else ''); return finde('wasm_ld', n, 'wasm-ld', *(f'wasm-ld-{i}' for i in range(24, 12, -1)))
def cc(): return finde('cc', *(sorted(glob.glob(MINGW + 'gcc.exe'))[-1:] if MINGW else ()), 'gcc', 'cc')
def cxx(): return finde('cxx', *(sorted(glob.glob(MINGW + 'g++.exe'))[-1:] if MINGW else ()), 'g++', 'c++')
def browser(): return finde('browser', 'chromium', 'chromium-browser', 'google-chrome', '/opt/pw-browsers/chromium', *(p + o for p in P if p for o in ('/Google/Chrome/Application/chrome.exe', '/Microsoft/Edge/Application/msedge.exe')))
def ssh(n='ssh'): return finde(n, P[0] + f'/Git/usr/bin/{n}.exe', n)   # das ssh von Windows hängt, wenn seine Ausgabe umgeleitet ist
def dateien(muster): return sorted(p.replace(os.sep, '/') for p in glob.glob(muster, recursive=True))
