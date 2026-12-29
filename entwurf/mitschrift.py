"""Baut den Kern mit Mitschreiber (eigene Kopie in bau/, der Kern selbst bleibt unberührt) und liefert Läufe als Python-Daten."""
import json, os, subprocess, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [W]; import erzeuge, werkzeug
MARKEN = dict(GEGNERTUT=100, WIRKUNG=101, JEDE=102, RUE_TRIFFT=103, BLUT=104, STRESS_ZIEH=105, KETTE=106, NACH_KAMPF=107, RUE_STRESS=108, ERBE=109, RACHE=110, KARTEN=111, GEDULD=112, HEILT=113, ANGRIFF_VON=114, LIMIT=115, KAMPFSTRESS=116)
def baue():
    alt = os.getcwd(); os.chdir(W); erzeuge.schreibe(); t = open('kern/kern.c', encoding='utf-8').read()
    def e(a, b):
        nonlocal t; assert t.count(a) == 1, (t.count(a), a); t = t.replace(a, b)
    e('++e_n; } }', '++e_n; } meld(t, a, b, c); }'); e('static void ereignis(', 'int laut; void meld(i16, i16, i16, i16);\nstatic void ereignis('); e('u16 tu(u16 was', 'u16 tu_echt(u16 was')
    e('        if (w->op <= W_SCH_DECK) {', '        ereignis(101, w->op, n, w->n[s]);\n        if (w->op <= W_SCH_DECK) {')
    e('alle(V(jede));', '{ ereignis(102, V(jede), 0, 0); alle(V(jede)); }'); e('{ alle(V(ruestung));', '{ ereignis(103, V(ruestung), 0, 0); alle(V(ruestung));')
    e('ruesten(l * WERT(R_BLUT_RUE) + V(fester));', '{ ereignis(104, l, 0, 0); ruesten(l * WERT(R_BLUT_RUE) + V(fester)); }'); e('if (HAT(R_STRESS_ZIEH)) ziehe(', 'if (HAT(R_STRESS_ZIEH)) ereignis(105, 0, 0, 0), ziehe(')
    e('{ ++V(energie); ereignis(E_ENERGIE, 1, 0, 0);', '{ ereignis(106, V(karten), 0, 0); ++V(energie); ereignis(E_ENERGIE, 1, 0, 0);'); e('heile(WERT(R_NACH_KAMPF));', 'ereignis(107, 0, 0, 0), heile(WERT(R_NACH_KAMPF));')
    e('if (HAT(R_RUE_STRESS)) ruesten', 'if (HAT(R_RUE_STRESS)) ereignis(108, 0, 0, 0), ruesten'); e('{ A(g_gift)[i] += gift; ereignis(', '{ ereignis(109, i, gift, 0); A(g_gift)[i] += gift; ereignis(')
    e('{ A(g_wut)[i] += G_RACHE[A(g_art)[i]];', '{ ereignis(110, i, 0, 0); A(g_wut)[i] += G_RACHE[A(g_art)[i]];'); e('{ ++A(g_wut)[i]; ereignis', '{ ereignis(111, i, 0, 0); ++A(g_wut)[i]; ereignis')
    e('{ A(g_wut)[g] += V(runde) - G_GEDULD + 1;', '{ ereignis(112, g, 0, 0); A(g_wut)[g] += V(runde) - G_GEDULD + 1;'); e('            switch (a[i].op) {', '            ereignis(100, g, a[i].op, n);\n            switch (a[i].op) {')
    e('if (m > 0) { A(g_leben)[j] += m;', '{ A(g_leben)[j] += m > 0 ? m : 0; ereignis(113, j, m > 0 ? m : 0, stark(n)); } if (m > 0) {')
    e('{ treffer_du(angriff(g, n));', '{ ereignis(114, g, angriff(g, n), (i16)stark(n + A(g_wut)[g])); treffer_du(angriff(g, n));'); e('A(g_lim)[g]; if (n > l) n = l;', 'A(g_lim)[g]; if (n > l) { ereignis(115, g, n, l); n = l; }')
    e('if (kampfstress()) stresse(', 'if (kampfstress()) ereignis(116, V(k_weh), 0, 0), stresse(')
    open('bau/mit_kern.c', 'w').write(t); subprocess.run([werkzeug.cc(), '-std=gnu11', '-O2', '-w', '-Ikern', '-Ibau/gen', 'bau/mit_kern.c', 'kern/bot.c', 'entwurf/mitschrift.c', '-o', 'bau/mitschrift.exe'], check=True); os.chdir(alt)
def laufe(zeilen):
    r = subprocess.run([W + '/bau/mitschrift.exe'], input='\n'.join(zeilen) + '\n', capture_output=True, text=True, timeout=110); assert r.returncode == 0, r.stderr
    l, akt = [], []
    for z in r.stdout.splitlines():
        d = json.loads(z)
        if 'aus' in d: l.append(akt); akt = []
        else: akt.append(d)
    return l
if __name__ == '__main__':
    baue(); import time; t = time.time()
    for a in laufe([f'P {b} {s} 9 14' for b in (5, 7) for s in (1, 2, 3)]): e = a[-1]['nach']; print(len(a), {k: e[k][0] for k in ('reise', 'begeg', 'leben', 'stress', 'bosse', 'phase')})
    print(round(time.time() - t, 1), 's')
