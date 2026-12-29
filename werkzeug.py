"""Findet Compiler, Browser und ffmpeg auf Linux und Windows. Liegt etwas an einem ungewöhnlichen Ort: lokal.json (nicht im Repo), z. B. {"clang": "...", "browser": "...", "cc65": "...", "umgebung": {"LD_LIBRARY_PATH": "..."}}"""
import json, os, shutil, sys
W = os.path.dirname(os.path.abspath(__file__)); L = {}
if os.path.exists(W + '/lokal.json'): L = json.load(open(W + '/lokal.json', encoding='utf-8'))
umgebung = dict(os.environ, PYTHONUTF8='1', **L.get('umgebung', {}))
P = [os.environ.get(x, '') for x in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA')]
def finde(was, *namen, pflicht=True):
    for n in (os.environ.get(was.upper()), L.get(was), *namen):
        if n and (p := shutil.which(n) or (n if os.path.isfile(n) else None)): return p
    if pflicht: sys.exit(f'{was} nicht gefunden: installieren oder in lokal.json eintragen (siehe LIESMICH.md)')
clang = lambda: finde('clang', 'clang', P[0] + '/LLVM/bin/clang.exe')
def wasm_ld():
    c = os.path.realpath(clang()); n = os.path.dirname(c) + '/wasm-ld' + ('.exe' if os.name == 'nt' else ''); return finde('wasm_ld', n, 'wasm-ld', *(f'wasm-ld-{i}' for i in range(22, 12, -1)))
cc = lambda: finde('cc', 'gcc', 'cc') if os.name != 'nt' else clang()
browser = lambda: finde('browser', 'chromium', 'chromium-browser', 'google-chrome', '/opt/pw-browsers/chromium', *(p + o for p in P if p for o in ('/Google/Chrome/Application/chrome.exe', '/Microsoft/Edge/Application/msedge.exe')))
