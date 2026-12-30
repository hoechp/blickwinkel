"""Härtetest des Kerns: Zufallsspieler mit unsinnigen Eingaben, Grenzen in jedem Zustand, Wiederholbarkeit, Bots ohne Einfluss."""
import subprocess, os, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path[:0] = ['.', 'bots']; import bericht, erzeuge, werkzeug
erzeuge.schreibe(); import werte; NN = 'static const char *KNAME[] = {%s}, *GNAME[] = {%s};' % (','.join(f'\"{k}\"' for k in werte.KARTEN), ','.join(f'\"{k}\"' for k in werte.GEGNER))
open('bau/pruef.c', 'w', encoding='utf-8').write(r'''
#include "../kern/bot.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static unsigned long n_zug, n_kampf; static Zustand a, b, m[3];
#define P(x) do { if (!(x)) { printf("FEHLER %s · Phase %d Leben %d Stress %d Reise %d Begegnung %d Zeile %d\n", #x, V(phase), V(leben), V(stress), V(reise), V(begeg), __LINE__); exit(1); } } while (0)
static void pruefe(void) {
    int i, z[60] = {0}; P(V(phase) >= P_LOHN && V(phase) <= P_ZIEL); P(V(leben) >= 0 && V(leben) <= V(lebenmax)); P((V(leben) == 0) == (V(phase) == P_ENDE && !V(sieg))); P(V(stress) >= 0 && V(stress) <= STRESSMAX); P(V(beute) >= 0); P(V(deck_n) >= 1 && V(deck_n) <= DECKMAX);
    for (i = 0; i < V(deck_n); ++i) P(A(deck_k)[i] >= 0 && A(deck_k)[i] < KARTENZAHL && A(deck_s)[i] >= 0 && A(deck_s)[i] <= 2);
    if (V(phase) == P_KAMPF) { ++n_kampf; P(V(g_n) >= 1 && V(g_n) <= GMAX); P(V(energie) >= 0 && V(ruestung) >= 0 && V(gift) >= 0 && V(dopp) >= 1); P(V(hand_n) <= G_HANDMAX);
        for (i = 0; i < V(g_n); ++i) P(A(g_leben)[i] > 0 && A(g_leben)[i] <= A(g_max)[i] && A(g_rue)[i] >= 0 && A(g_gift)[i] >= 0 && A(g_schritt)[i] < G_MN[A(g_art)[i]]);
        for (i = 0; i < V(hand_n); ++i) ++z[A(hand)[i]]; for (i = 0; i < V(zieh_n); ++i) ++z[A(zieh)[i]]; for (i = 0; i < V(abl_n); ++i) ++z[A(abl)[i]]; for (i = 0; i < V(gesp_n); ++i) ++z[A(gesp)[i]];
        for (i = 0; i < 60; ++i) P(z[i] <= (i < V(deck_n))); }                                     /* keine Karte doppelt */
    if (V(phase) == P_WEG) for (i = 0; i < V(w_n); ++i) P(A(w_art)[i] != W_KAMPF || (A(w_id)[i] >= 0 && A(w_id)[i] < KAMPFZAHL));
    if (V(phase) == P_BASIS) P(V(heimweg) && V(rueck) == 0 && !V(g_n));
    P(V(vorhaben) >= 0 && (!V(sieg) || V(vorhaben) >= (i16)G_ZIEL[V(ziel)])); P(V(rueck) >= 0 && V(rueck) <= V(rueck_n) && V(rueck_n) <= V(tiefe) + 1);
    P(V(h_n) >= 0 && V(h_n) <= PLAETZE); for (i = 0; i < V(h_n); ++i) P(A(h_rest)[i] > 0 && A(h_rest)[i] <= G_HILFE_RUNDEN); P(V(q_n) >= 0 && V(q_n) <= 8);
    { int o[PLAETZE] = {0}, s; for (i = 0; i < V(g_n); ++i) { s = A(g_slot)[i]; P(s >= 0 && s < PLAETZE && A(o_id)[s]); o[s] += !G_GUT[A(g_art)[i]]; } if (V(phase) == P_KAMPF) for (s = 0; s < PLAETZE; ++s) P(!A(o_id)[s] == !o[s]); }
    if (V(rueck) > 0) { int d = V(r_tiefe); P(d >= V(rueck) && d <= V(tiefe) + 2); if (V(phase) == P_WEG && A(w_art)[0] == W_KAMPF) P(RANG_HIN[(d > RANGZAHL ? RANGZAHL - 1 : d - 1) * 4 + KA_RANG[A(w_id)[0]]] > 0 || KA_BES[A(w_id)[0]] && KA_BES[A(w_id)[0]] <= d); }
}
static unsigned long n_an;
static void ansage(int h, int z) {                                   /* jetzt() muss genau das ankündigen, was das Ausspielen dann tut */
    int i, j, k = A(deck_k)[A(hand)[h]], s = A(deck_s)[A(hand)[h]], e = 0; i16 w[WJE], zu[4]; static Zustand alt; const Wirkung *q = &K_W[k * WJE];
    if (!K_ZIEL[k]) z = 0; alt = a; jetzt(h, z); P(!memcmp(&a, &alt, sizeof a)); memcpy(w, jetzt_w, sizeof w); memcpy(zu, jetzt_z, sizeof zu);
    if (!tu(T_SPIEL, h, z)) return; ++n_an;
    if (zu[0]) { while (e < e_n && e_typ[e] != E_RUE) ++e; P(e < e_n && e_a[e] == zu[0]); ++e; }
    for (i = 0; i < WJE && q[i].op; ++i) {
        if (q[i].op <= W_SCH_DECK) { for (j = e; j < e_n && e_typ[j] != E_TREFFER; ++j); if (j < e_n && !G_LIMIT[alt.g_art[e_a[j]]]) { P(e_b[j] + e_c[j] == w[i]); e = j + 1; } }
        else if (q[i].op <= W_RUE_MAL) { for (j = e; j < e_n && e_typ[j] != E_RUE; ++j); P(j < e_n && e_a[j] == w[i]); e = j + 1; }
    }
    a = alt;
}
static unsigned long n_weh, n_sieg; static int weh;
static void wehe(int vorher) {                                       /* k_weh = genau das Leben, das Gegner genommen haben; was geschafft ist, bringt genau den angesagten Stress */
    int i, s, w, treffer = 0; if (vorher == P_WEG && !b.g_n[0]) weh = 0; for (i = 0; i < e_n; ++i) if (e_typ[i] == E_ANGRIFF) weh += e_a[i] > e_b[i] ? e_a[i] - e_b[i] : 0, treffer = 1; else if (e_typ[i] == E_GIFT_DU) weh += e_a[i], treffer = 1;
    if (vorher != P_KAMPF) return; P(V(k_weh) == weh); ++n_weh; if (treffer) return;
    for (i = 0; i < e_n; ++i) if (e_typ[i] == E_SIEG) { s = e_b[i]; w = b.o_weh[s]; w = w ? w / G_STRESS_WEH : KA_RANG[b.o_id[s] - 1] ? -G_STRESS_HEIL : 0; ++n_sieg; P(e_a[i] == b.o_beute[s] && e_c[i] == b.o_id[s] - 1); if (w > 0 && V(stress) < STRESSMAX) P(e_typ[i + 1] == E_STRESS && e_a[i + 1] == w); }
}
static unsigned long n_rueck; static int off[LINKSMAX][3], letzte;
static void liegt(int w, int x) {                                    /* Rückweg bringt nur, was in dieser Tiefe angeboten und nicht gewählt war, und jede Tiefe höchstens einmal */
    int i, d, war, zur; ZP = &b; war = V(phase) == P_WEG && w == T_WAHL; zur = V(heimweg);
    if (war && !zur && V(tiefe) < LINKSMAX) for (i = 0; i < 3; ++i) off[V(tiefe)][i] = i == x || i >= V(w_n) ? -1 : A(w_id)[i] + (A(w_art)[i] == W_TAUSCH ? 100 : 0);
    ZP = &a; if (w == T_UMKEHR) letzte = 999; if (V(phase) != P_WEG || !V(heimweg) || w == T_NICHTS && b.phase[0] == P_WEG) return; d = V(r_tiefe); P(!zur || d < letzte || d == letzte && b.w_da[0]); letzte = d; if (d > LINKSMAX) return;
    i = A(w_id)[0] + (A(w_art)[0] == W_TAUSCH ? 100 : 0); P(i == off[d - 1][0] || i == off[d - 1][1] || i == off[d - 1][2]); ++n_rueck;
}
@NAMEN@
static unsigned long n_gez;
static int kart(const char *n) { int k; for (k = 0; k < KARTENZAHL; ++k) if (!strcmp(KNAME[k], n)) return k; P(!"Karte fehlt"); return 0; }
static int gegn(const char *n) { int k; for (k = 0; k < GEGNERZAHL; ++k) if (!strcmp(GNAME[k], n)) return k; P(!"Gegner fehlt"); return 0; }
static void stelle(const char *k, int s, const char *g, int gl) {     /* Kampf mit genau dieser Handkarte gegen genau diesen Gegner */
    int i; ZP = &a; neu(1, 2); tu(T_WAHL, 0, 0); tu(T_NICHTS, 0, 0); P(V(phase) == P_WEG); V(phase) = P_KAMPF; kampf_los(0); A(deck_k)[A(hand)[0]] = kart(k); A(deck_s)[A(hand)[0]] = s; V(energie) = 3;
    V(g_n) = 1; A(g_art)[0] = gegn(g); A(g_leben)[0] = A(g_max)[0] = gl; A(g_schritt)[0] = 0; ++n_gez;
}
static int zahl(int t) { int i, n = 0; for (i = 0; i < e_n; ++i) n += e_typ[i] == t; return n; }
static void gezielt(void) {                                          /* Fälle, die der Zufall kaum trifft (Fehlersuche 28.12.2026) */
    int i, x;
    stelle("L6", 0, "STACHEL", 200); V(leben) = 1; tu(T_SPIEL, 0, 0); P(V(phase) == P_ENDE && V(leben) == 0); P(!zahl(E_HEIL));                                  /* wer an Dornen stirbt, heilt nicht mehr */
    stelle("L4", 0, "STACHEL", 3); V(leben) = 1; tu(T_SPIEL, 0, 0); P(V(phase) == P_ENDE && V(leben) == 0);
    stelle("A2", 2, "STACHEL", 200); V(leben) = 1; tu(T_SPIEL, 0, 0); P(V(phase) == P_ENDE && zahl(E_DORNEN) == 1);                                             /* und schlägt nicht weiter zu */
    stelle("T2", 0, "STACHEL", 200); V(stress) = 0; tu(T_SPIEL, 0, 0); P(zahl(E_DORNEN) == 1);                                                                  /* ein Treffer ohne Schaden weckt keine Dornen */
    stelle("G3", 2, "PANZER", 200); A(g_gift)[0] = 30000; tu(T_SPIEL, 0, 0); P(A(g_gift)[0] == 30000);
    stelle("G1", 2, "PANZER", 30000); A(g_gift)[0] = 30000; for (i = 0; i < 5; ++i) { A(deck_k)[A(hand)[0]] = kart("G1"); V(energie) = 3; tu(T_SPIEL, 0, 0); P(A(g_gift)[0] == 30000); }     /* Zahlen laufen nicht über */
    stelle("S1", 0, "PANZER", 1); A(regel)[R_GIFT_ERBE] = 1; A(g_gift)[0] = 30000; V(g_n) = 2; A(g_art)[1] = gegn("PANZER"); A(g_leben)[1] = A(g_max)[1] = 30000; A(g_gift)[1] = 30000; tu(T_SPIEL, 0, 0); P(V(g_n) == 1 && A(g_gift)[0] == 30000);
    stelle("S1", 0, "PANZER", 30000); A(g_rue)[0] = 0; V(stress) = STRESSMAX; V(leben) = V(lebenmax) = 30000; for (i = 0; i < 40; ++i) { tu(T_FERTIG, 0, 0); if (V(phase) != P_KAMPF) break; P(A(g_wut)[0] >= 0 && A(g_rue)[0] >= 0); }
    /* Doppelpack: das Gute lässt sich nicht treffen; ist das Schlechte weg, hilft es genau G_HILFE_RUNDEN Runden */
    stelle("S1", 0, "GHUL", 1); V(g_n) = 1; A(g_slot)[1] = 0; A(g_art)[1] = gegn("SOELDNER"); A(g_leben)[1] = A(g_max)[1] = 1; A(g_rue)[1] = A(g_gift)[1] = A(g_x)[1] = 0; A(g_schritt)[1] = 0;
    A(g_slot)[2] = 1; A(g_art)[2] = gegn("PANZER"); A(g_leben)[2] = A(g_max)[2] = 30000; A(g_rue)[2] = 0; A(g_gift)[2] = 0; A(g_schritt)[2] = 0; A(o_id)[1] = 1; A(o_beute)[1] = 0; V(g_n) = 3; V(lebenmax) = V(leben) = 30000;
    b = a; P(!tu(T_SPIEL, 0, 1)); P(!memcmp(&a, &b, sizeof a)); P(tu(T_SPIEL, 0, 0)); P(V(g_n) == 1 && V(h_n) == 1 && V(q_n) == 1 && zahl(E_HELFER) == 1 && zahl(E_SIEG) == 1 && V(phase) == P_KAMPF);
    tu(T_FERTIG, 0, 0); P(zahl(E_HILFT) == 1 && V(phase) == P_LOHN); tu(T_NICHTS, 0, 0); P(V(phase) == P_KAMPF && V(hand_n) == G_HAND && V(runde) == 2); for (i = 1; i < 5; ++i) { x = V(h_n); tu(T_FERTIG, 0, 0); P(zahl(E_HILFT) == (i < G_HILFE_RUNDEN)); } P(!V(h_n));
    /* Aufbauen: Rüstung geht hinein statt auf den Spieler; fertig wird daraus, was es zu überstehen gilt */
    stelle("S2", 0, "BAU", 5); V(leben) = V(lebenmax) = 30000; b = a; P(!tu(T_SPIEL, 0, ZU_BAU + 1)); P(!memcmp(&a, &b, sizeof a)); P(tu(T_SPIEL, 0, ZU_BAU)); P(!V(ruestung) && zahl(E_WANDEL) == 1 && A(g_art)[0] == gegn("STURM") && A(g_leben)[0] == A(g_max)[0] && V(phase) == P_KAMPF);
    { static const char *mit[] = { "R4", "G5" };                     /* Karten mit Gegenüber (PK, 30.12.2026): Ihre Rüstung geht auch ohne Gegner in den Bau, Schaden und Gift entfallen; ohne Rüstung geht dort nichts */
      for (i = 0; i < 2; ++i) { stelle(mit[i], 0, "BAU", 100); V(dopp) = 2; b = a; P(!tu(T_SPIEL, 0, 0)); P(!memcmp(&a, &b, sizeof a)); P(tu(T_SPIEL, 0, ZU_BAU)); P(A(g_leben)[0] == 95 && !V(ruestung) && !A(g_gift)[0] && V(dopp) == 2 && zahl(E_BAU) == 1 && !zahl(E_TREFFER) && !zahl(E_GEGNER_GIFT)); }
      stelle("S1", 0, "BAU", 100); P(!tu(T_SPIEL, 0, ZU_BAU)); stelle("G6", 0, "BAU", 100); P(!tu(T_SPIEL, 0, ZU_BAU)); }
    /* Was wertvoller wird: jede Runde mehr, dann ist es zu spät */
    stelle("S1", 0, "DIEB", 200); V(beute) = 0; for (i = 0; i < G_MN[gegn("DIEB")]; ++i) { P(V(phase) == P_KAMPF && A(g_schritt)[0] == i); tu(T_FERTIG, 0, 0); } P(zahl(E_VERPASST) == 1 && V(phase) == P_WEG && !V(beute));
    stelle("S1", 0, "DIEB", 200); V(beute) = 0; tu(T_FERTIG, 0, 0); tu(T_FERTIG, 0, 0); x = A(g_x)[0]; P(x > 0); A(g_leben)[0] = 1; A(deck_k)[A(hand)[0]] = kart("S1"); tu(T_SPIEL, 0, 0); P(V(beute) == x + A(o_beute)[0]);
    n_gez += 5;
    for (x = 0; x < TAUSCHZAHL * 2; ++x) {                           /* ein Tausch, der nichts bringen kann, wird nicht angenommen und kostet nichts */
        const Tausch *t = &TAUSCH[x]; if (t->gew != X_UPGRADE && t->gew != X_ENTSORGEN && t->gew != X_KOPIE && t->gew != X_KARTE) continue;
        ZP = &a; neu(1, 2); tu(T_WAHL, 0, 0); tu(T_NICHTS, 0, 0); V(phase) = P_TAUSCH; V(t_id) = x / 2; V(beute) = 50; ++n_gez;
        if (t->gew == X_UPGRADE) for (i = 0; i < V(deck_n); ++i) A(deck_s)[i] = 2; else if (t->gew == X_ENTSORGEN) V(deck_n) = 1; else while (V(deck_n) < DECKMAX) { A(deck_k)[V(deck_n)] = 0; A(deck_s)[V(deck_n)++] = 0; }
        b = a; P(!tu(T_WAHL, x % 2, 0)); P(!memcmp(&a, &b, sizeof a));
    }
    ZP = &a; neu(1, 2); for (i = 0; i < 40; ++i) { V(phase) = P_BEHALTEN; memset(A(behalten), 0, sizeof A(behalten)); tu(T_FERTIG, 0, 0); P(V(sockel) <= STRESSMAX && (i16)abbaubar() >= 0); V(beute) = 100; P((i16)abbaubar() >= 0); ++n_gez; }
}
int main(int c, char **v) {
    int p, i, zuege; static Bot bo[3], bz; srand(7); gezielt();
    for (p = 0; p < 6000; ++p) {                                     /* wildes Tippen, auch Unsinn; abgelehnte Eingaben dürfen nichts ändern */
        ZP = &a; neu(p, p * 31); pruefe(); zuege = 0; if (p % 3 == 0) { V(leben) = V(lebenmax) = 3000; for (i = 0; i < REGELZAHL; ++i) A(regel)[i] = rand() % 3 == 0; }
        while (V(phase) != P_ENDE && ++zuege < 6000) { int w = 1 + rand() % 8, x = rand() % 14, y = rand() % 13; if (w == T_UMKEHR && rand() % 4) w = T_SPIEL; b = a; if (V(phase) == P_KAMPF && w == T_SPIEL && x < V(hand_n) && y < V(g_n)) ansage(x, y); i = V(phase); if (!tu(w, x, y)) P(!memcmp(&a, &b, sizeof a)); else { wehe(i); pruefe(); liegt(w, x); } ++n_zug; }
    }
    for (p = 0; p < 40; ++p) {                                       /* gleiche Saat und gleiche Züge = gleiche Partie, auch wenn nebenher Bots spielen */
        ZP = &a; bot_start(&bz, 5, p, 9); { Bot k = bz; ZP = &b; neu(p, 9); for (i = 0; i < 3; ++i) { ZP = &m[i]; bot_start(&bo[i], 2 + i * 2, p, 9); }
        for (;;) { ZP = &a; if (V(phase) == P_ENDE) break; bot_zug(&bz); pruefe(); ZP = &m[p % 3]; if (V(phase) != P_ENDE) bot_zug(&bo[p % 3]); ZP = &b; bot_zug(&k); P(!memcmp(&a, &b, sizeof a)); } }
        ZP = &m[0]; bot_bis(&bo[0], 9999); b = m[0]; bot_start(&bo[0], 2, p, 9); while (V(phase) != P_ENDE) bot_bis(&bo[0], V(begeg) + 1); P(!memcmp(&b, &m[0], sizeof b));    /* in Häppchen = am Stück */
    }
    printf("Kern: %lu Eingaben, %lu Kampfzustände geprüft, %lu Ansagen genau eingetroffen, Lebensverlust in %lu Schritten und %lu Siegen richtig gezählt, %lu Rückwegbegegnungen wie liegen gelassen, %lu gezielte Fälle, alles in Ordnung\n", n_zug, n_kampf, n_an, n_weh, n_sieg, n_rueck, n_gez); return 0;
}'''.replace('@NAMEN@', NN))
f = ['-std=gnu11', '-O2', '-g', '-fsanitize=address,undefined', '-fno-sanitize-recover', '-Ikern', '-Ibau/gen', '-w']
subprocess.run([werkzeug.cc(), *f, 'bau/pruef.c', 'kern/kern.c', 'kern/bot.c', '-o', 'bau/pruef.exe'], check=True); r = subprocess.run([os.path.abspath('bau/pruef.exe')], capture_output=True, text=True); print(r.stdout[-600:], r.stderr[-1500:]); sys.exit(r.returncode)
