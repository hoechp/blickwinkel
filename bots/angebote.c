/* Wie lange bleibt eine Bauart unsichtbar? Spielt Partien mit GUT und merkt sich alle Kartenangebote. */
#include "../kern/bot.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
int main(int c, char **v) {
    static Zustand z; static Bot b; int p, i, n10 = 0, u10 = 0, n18 = 0, u18 = 0, e10 = 0, e18 = 0, g = 0, own = 0, laengst = 0; ZP = &z;
    for (p = 0; p < 80; ++p) {
        int seit[8] = {0}, ges = 0, k = 0, m10 = 0, m18 = 0, alt = -1; bot_start(&b, 6, 30000 + p + 1000 * atoi(v[1]), 5);
        while (V(phase) != P_ENDE) {
            if (V(phase) == P_LOHN && alt != V(begeg)) {
                alt = V(begeg); for (i = 1; i < 7; ++i) ++seit[i];
                for (i = 0; i < V(b_n); ++i) if (A(b_art)[i] == B_KARTE) { int a = K_ART[A(b_k)[i]]; ges |= 1 << a; seit[a] = 0; if (k) { ++g; own += a == bauart(); } }
                ++k; for (i = 1; i < 7; ++i) if (seit[i] > laengst) laengst = seit[i];
                if (k == 11) { m10 = 6 - __builtin_popcount(ges & 126); ++n10; u10 += m10; e10 += m10 > 0; } if (k == 19) { m18 = 6 - __builtin_popcount(ges & 126); ++n18; u18 += m18; e18 += m18 > 0; }
            }
            bot_zug(&b);
        }
    }
    printf("Angebote aus der eigenen Bauart %d %% | nach 10 Angeboten fehlt mindestens eine Bauart: %d %% der Partien, eine bestimmte: %.1f %% | nach 18: %d %%, %.1f %% | längste Pause einer Bauart: %d Angebote\n", 100 * own / g, 100 * e10 / n10, 100. * u10 / n10 / 6, 100 * e18 / n18, 100. * u18 / n18 / 6, laengst); return 0;
}
