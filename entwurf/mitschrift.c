/* Schreibt Partien und Übungskämpfe als JSON mit: Lage vorher, Handlung, Ereignisse samt Lage dabei, Lage nachher. Eingabe je Zeile:
   P bot saat1 saat2 begegnungen   |   K bot saat stress leben kampf-id deck(k/s,…) regeln(r,… oder -) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../kern/bot.h"
extern int laut; static Zustand z, s0, fin; static Bot b;
#define RING 16
static struct { Zustand v; u16 w, a, b; } ring[RING]; static unsigned rn; u16 tu_echt(u16, u16, u16); static int merke;
u16 tu(u16 w, u16 a, u16 bb) { if (merke) { int i = rn++ % RING; ring[i].v = *ZP; ring[i].w = w; ring[i].a = a; ring[i].b = bb; } return tu_echt(w, a, bb); }
static void f(const char *n, const i16 *p, int c) { printf("\"%s\":[", n); for (int i = 0; i < c; ++i) printf("%s%d", i ? "," : "", p[i]); printf("]"); }
void lage(void) { int n = 0; printf("{");
#define F(x, a) if (n++) printf(","); f(#x, ZP->x, a > 60 ? 60 : a);
#include "../kern/zustand.def"
#undef F
  printf("}"); }
static int en; void meld(i16 t, i16 a, i16 bb, i16 c) { if (!laut) return; printf("%s[%d,%d,%d,%d,", en++ ? "," : "", t, a, bb, c); lage(); printf("]"); }
static int gleich(const Zustand *x, const Zustand *y) { return !memcmp(x, y, sizeof *x); }
static void zug(void) {
  int i, n, k; s0 = z; rn = 0; merke = 1; bot_zug(&b); merke = 0; fin = z;
  for (n = 1; n <= RING && n <= (int)rn; ++n) if (gleich(&ring[(rn - n) % RING].v, &s0)) {   /* von hier an nachspielen */
    z = s0; for (k = n; k; --k) { i = (rn - k) % RING; tu_echt(ring[i].w, ring[i].a, ring[i].b); } if (gleich(&z, &fin)) break; }
  if (n > RING || n > (int)rn) { fprintf(stderr, "Zug nicht gefunden\n"); exit(1); }
  z = s0; for (k = n; k; --k) { i = (rn - k) % RING; printf("{\"zug\":[%d,%d,%d],\"vor\":", ring[i].w, ring[i].a, ring[i].b); lage(); printf(",\"e\":["); en = 0; laut = 1; tu_echt(ring[i].w, ring[i].a, ring[i].b); laut = 0; printf("],\"nach\":"); lage(); puts("}"); }
}
int main(void) { static char l[4000], d[2000], r[1000]; int bot, s1, s2, n, st, le, id; ZP = &z;
  while (fgets(l, sizeof l, stdin)) {
    if (l[0] == 'P') { sscanf(l + 1, "%d %d %d %d", &bot, &s1, &s2, &n); bot_start(&b, bot, s1, s2); printf("{\"start\":"); lage(); puts("}"); while (V(phase) != P_ENDE && V(begeg) < n) zug(); }
    else if (l[0] == 'K') { sscanf(l + 1, "%d %d %d %d %d %s %s", &bot, &s1, &st, &le, &id, d, r); bot_start(&b, bot, s1, 77); V(deck_n) = 0;
      for (char *p = strtok(d, ","); p; p = strtok(0, ",")) { int k, s; sscanf(p, "%d/%d", &k, &s); A(deck_k)[V(deck_n)] = k; A(deck_s)[V(deck_n)++] = s; }
      for (char *p = strtok(r, ","); p && *p != '-'; p = strtok(0, ",")) A(regel)[atoi(p)] = 1;
      V(stress) = V(sockel) = st; V(sockel) = 1; V(lebenmax) = 100; V(leben) = le; V(beute) = 20; V(tiefe) = 3; V(reise) = 1; V(k_beute) = 15;
      printf("{\"kampf\":%d,\"e\":[", id); en = 0; laut = 1; kampf_los(id); laut = 0; printf("],\"nach\":"); lage(); puts("}"); while (V(phase) == P_KAMPF) zug(); }
    else if (l[0] == 'T') { sscanf(l + 1, "%d %d", &id, &n); bot_start(&b, 5, 9, 77); V(tiefe) = 3; V(reise) = 1; V(stress) = 14; V(leben) = 40; V(beute) = 30; V(t_id) = id; V(phase) = P_TAUSCH;
      printf("{\"zug\":[1,%d,0],\"vor\":", n); lage(); printf(",\"e\":["); en = 0; laut = 1; tu_echt(T_WAHL, n, 0); laut = 0; printf("],\"nach\":"); lage(); puts("}"); while (V(phase) == P_KARTE || V(phase) == P_LOHN) zug(); if (id * 2 + n < 13) continue; }
    puts("{\"aus\":1}"); }
}
