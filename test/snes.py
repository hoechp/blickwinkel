"""Spielt die SNES-Fassung im Emulator mit zufälligen Tasten und rechnet jede Handlung im nativen Kern nach: Zustand muss Zahl für Zahl gleich sein.
python3 test/snes.py <läufe> [bilder-ordner]   (ruht; braucht cc65 und einen Emulator, Orte in lokal.json)"""
import ctypes, os, random, subprocess, sys, time, multiprocessing as mp
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(W); sys.path.insert(0, W); import erzeuge, werkzeug; sys.path.insert(0, werkzeug.L.get('emu', W))
F, N = erzeuge.felder(); C = erzeuge.aufzaehlung()
def lauf(a):
    nr, ordner, handlungen = a; handlungen = handlungen if nr % 2 else 40 + nr * 3
    from emu import Emu
    L = ctypes.CDLL(W + '/bau/kern.so'); z = (ctypes.c_int16 * N).in_dll(L, 'pruefzustand'); r = random.Random(nr); e = Emu(W + '/bau/deckbau.sfc'); e.lauf(40 + nr * 7)
    zs = e.sym['Zs']; snes = lambda: [int.from_bytes(bytes(e.wram[zs + 2 * i:zs + 2 * i + 2]), 'little', signed=True) for i in range(N)]
    feld = lambda s, n, i=0: s[F[n][0] + i]
    while e.w('schritte') == 0 and e.nr < 900: e.taste('A', 3, 25)                              # Titel: neue Partie, erste Karte
    s = snes(); L.p_neu(feld(s, 'saat', 0) & 65535, feld(s, 'saat', 1) & 65535); 
    if nr % 2:                                                                                   # jeder zweite Lauf: viel Leben, damit viele Reisen, Regeln und Bosse drankommen
        for f in ('leben', 'lebenmax'):
            p = F[f][0]; z[p] = 6000; e.wram[zs + 2 * p] = 6000 & 255; e.wram[zs + 2 * p + 1] = 6000 >> 8
        for i in range(len(erzeuge.RL)):                                                         # und zufällige Dauerregeln
            if r.random() < .35: p = F['regel'][0] + i; z[p] = 1; e.wram[zs + 2 * p] = 1
    n = 0; laengst = 0; ph = set(); extra = set(); t = time.time()
    while n < handlungen and time.time() - t < 50:
        k = e.w('schritte')
        if k != n:
            if k != n + 1: return f'Lauf {nr}: Handlung verpasst'
            n = k
            if not L.p_tu(*[e.w('zuletzt', i) for i in range(3)]): return f'Lauf {nr}: Kern lehnt Handlung {n} ab'
            s = snes(); ab = [f for f, (p, l) in F.items() if s[p:p + l] != list(z[p:p + l])]
            if ab: return f'Lauf {nr}: Handlung {n} weicht ab in {ab}'
            p = feld(s, 'phase')
            if p not in ph and ordner: e.lauf(12); e.bild(f'{ordner}/phase{p}-lauf{nr}.png')
            if ordner and p == C['P_WEG'] and feld(s, 'rueck') > 0 and 'r' not in extra: extra.add('r'); e.lauf(12); e.bild(f'{ordner}/rueckweg-lauf{nr}.png')
            if ordner and p == C['P_WEG'] and feld(s, 'tiefe') > 2 and feld(s, 'w_art', 2) == C['W_UMKEHR'] and 'u' not in extra:     # Auswahl auf „Umkehren“ und zurück
                extra.add('u'); e.lauf(12); e.taste('RUNTER', 3, 12); e.taste('RUNTER', 3, 12); e.bild(f'{ordner}/umkehren-lauf{nr}.png'); e.taste('HOCH', 3, 12); e.taste('HOCH', 3, 12)
            ph.add(p)
            if p == C['P_ENDE']: break
        p = feld(s, 'phase'); q = r.random()
        if p == C['P_KAMPF']: tasten = ['A'] * (6 if q < .9 else 1) if feld(s, 'energie') > 0 and q < .8 else ['START']
        elif p == C['P_BASIS']: tasten = ['RUNTER'] * r.choice([0, 1, 2, 3, 4]) + [r.choice('AAAY')]
        else: tasten = ['RUNTER'] * r.choice([0, 0, 1, 1, 2, 3]) + ['A']
        if q > .97: tasten = [r.choice(['X', 'SELECT']), 'B']
        for x in tasten:
            e.taste(x, 3, 3); vor = e.nr
            while not e.w('horcht') and e.nr < vor + 300: e.lauf(1)                              # warten, bis das Spiel wieder auf Tasten horcht
            if e.nr >= vor + 300: return f'Lauf {nr}: hängt nach Handlung {n}'
            laengst = max(laengst, e.nr - vor)
            if e.w('schritte') != n: break
    s = snes(); aus = ''
    if feld(s, 'phase') != C['P_ENDE']:                                                          # aus- und einschalten: „weiterspielen“ muss denselben Stand bringen
        sram = bytes(e.sram); e = Emu(W + '/bau/deckbau.sfc'); ctypes.memmove(e.sram, sram, len(sram)); e.lauf(60); e.taste('A', 3, 40); neu = snes(); aus = ', Spielstand hält' if neu == s else None
        if aus is None: return f'Lauf {nr}: Spielstand nach dem Einschalten anders'
    return f"Lauf {nr}: gut, {n} Handlungen, {feld(s, 'begeg')} Begegnungen, Reise {feld(s, 'reise')}, Phasen {sorted(ph)}, längste Pause {laengst} Bilder, Regeln {sum(1 for i in range(32) if feld(s, 'regel', i))}, Bosse {feld(s, 'bosse')}{aus}"
if __name__ == '__main__':
    erzeuge.schreibe(); open('bau/kern_so.c', 'w').write('#include "../kern/kern.h"\nZustand pruefzustand;\nvoid p_neu(int a, int b) { ZP = &pruefzustand; neu(a, b); }\nint p_tu(int a, int b, int c) { ZP = &pruefzustand; return tu(a, b, c); }\n')
    subprocess.run([werkzeug.cc(), '-std=gnu11', '-O2', '-shared', '-fPIC', '-w', '-Ikern', '-Ibau/gen', 'bau/kern_so.c', 'kern/kern.c', '-o', 'bau/kern.so'], check=True)
    n = int(sys.argv[1]); o = sys.argv[2] if len(sys.argv) > 2 else None
    with mp.get_context('spawn').Pool(4, maxtasksperchild=1) as p: R = p.map(lauf, [(i, o if i < 4 else None, 700) for i in range(n)], 1)
    print('\n'.join(R)); sys.exit(any('gut' not in x for x in R))
