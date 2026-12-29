"""Prüft alles und stellt die App bereit; das Handy holt sie sich beim nächsten Öffnen selbst: python3 veroeffentliche.py
Wohin, steht in lokal.json als "ziel": ein Ordner oder rechner:ordner (über ssh, dort Linux). Ohne Angabe ~/apps/blickwinkel."""
import hashlib, io, json, os, shutil, subprocess, sys, tarfile
W = os.path.dirname(os.path.abspath(__file__)); os.chdir(W); import werkzeug
if subprocess.run([sys.executable, 'test/alles.py', *sys.argv[1:]], env=werkzeug.umgebung).returncode: sys.exit('nicht veröffentlicht')
Z = werkzeug.L.get('ziel', os.path.expanduser('~/apps/blickwinkel')); RECHNER, _, ORT = Z.partition(':') if not os.path.isabs(Z) else ('', '', Z)
def dort(befehl):
    """führt ein Shell-Skript am Ziel aus; ohne Eingabe, denn das ssh von Windows hängt an umgeleiteten Eingaben"""
    r = subprocess.run(['ssh', '-o', 'ConnectTimeout=15', RECHNER, befehl] if RECHNER else ['sh', '-c', befehl], stdin=subprocess.DEVNULL, capture_output=True)
    if r.returncode: sys.exit('nicht veröffentlicht: ' + r.stderr.decode(errors='replace')[-400:])
    return r.stdout.decode()
neu = json.load(open('bau/web/fassung.json', encoding='utf-8')); q = "'" + ORT + "'"
da = dort(f'mkdir -p {q}/b {q}/k && cd {q} && ls b k && echo @@ && cat fassung.json 2>/dev/null || true'); liste, _, alt = da.partition('@@')
if alt.strip() and json.loads(alt)['inhalt'] == neu['inhalt']: print('nichts Neues'); sys.exit()
da = set(liste.split()); medien = [p[8:] for o in 'bk' for p in werkzeug.dateien(f'bau/web/{o}/*')]; REST = [x for x in neu['dateien'] if x != './' and x[1] != '/'] + ['sw.js', 'index.html', 'fassung.json']
paket = io.BytesIO()
with tarfile.open(fileobj=paket, mode='w') as t:
    for n in [m for m in medien if m[2:] not in da] + REST: t.add('bau/web/' + n, n)
    i = tarfile.TarInfo('medien'); d = ('\n'.join(medien) + '\n').encode(); i.size = len(d); t.addfile(i, io.BytesIO(d))
paket = paket.getvalue(); summe = hashlib.sha256(paket).hexdigest(); open('bau/paket.tar', 'wb').write(paket); print(f'{len(paket) >> 10} KB zu übertragen', flush=True)
dort(f'cd {q} && rm -rf .neu && mkdir .neu')
if RECHNER: subprocess.run(['scp', '-O', '-q', '-o', 'ConnectTimeout=15', 'bau/paket.tar', f'{RECHNER}:{ORT}/.neu/paket.tar'], stdin=subprocess.DEVNULL, check=True)
else: shutil.copy('bau/paket.tar', ORT + '/.neu/paket.tar')
# erst prüfen, dann Bilder und Klänge, dann der Rest, fassung.json zuletzt: Erst daran bemerkt das Handy die neue Fassung. Nicht mehr Gebrauchtes verschwindet am Ende.
print(dort(f'''set -e; cd {q}; echo "{summe}  .neu/paket.tar" | sha256sum -c --quiet
tar -xf .neu/paket.tar -C .neu; rm .neu/paket.tar; for o in b k; do [ -d .neu/$o ] && find .neu/$o -type f -exec mv {{}} $o/ \\; ; done
while read -r m; do [ -s "$m" ] || {{ echo "es fehlt $m" >&2; exit 1; }}; done < .neu/medien
for d in {' '.join(REST)}; do mv ".neu/$d" "$d"; done
for m in b/* k/*; do grep -qxF "$m" .neu/medien || rm "$m"; done; rm -rf .neu; echo "veröffentlicht: $(cut -c1-60 fassung.json)"''').strip())
