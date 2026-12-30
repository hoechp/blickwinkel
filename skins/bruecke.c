/* Brücke zum Browser (WebAssembly): eigener Zustand, Vorschau auf einer Kopie, Mitspieler auf je eigenem Zustand. */
#include "../kern/bot.h"
#define AUS __attribute__((visibility("default")))
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *a = d; const unsigned char *b = s; while (n--) *a++ = *b++; return d; }
void *memset(void *d, int c, unsigned long n) { unsigned char *a = d; while (n--) *a++ = c; return d; }
#define MITMAX 8
static Zustand haupt, probe, mz[MITMAX]; static Bot mb[MITMAX];
AUS i16 *b_zustand(void) { return (i16 *)&haupt; }
AUS i16 *b_probe(void) { return (i16 *)&probe; }
AUS i16 *b_mit(u16 i) { return (i16 *)&mz[i]; }
AUS i16 *b_ereignis(u16 i) { return i == 0 ? e_typ : i == 1 ? e_a : i == 2 ? e_b : e_c; }
AUS u16 b_ezahl(void) { return e_n; }
AUS void b_neu(u16 a, u16 b) { ZP = &haupt; neu(a, b); }
AUS u16 b_tu(u16 w, u16 a, u16 b) { ZP = &haupt; return tu(w, a, b); }
AUS u16 b_versuche(u16 w, u16 a, u16 b) { u16 r; probe = haupt; ZP = &probe; r = tu(w, a, b); ZP = &haupt; return r; }   /* wie tu, aber nur auf der Kopie */
AUS u16 b_darf(u16 h) { u16 g; ZP = &haupt; if (!darf(h)) return 0; if (!zielt(A(deck_k)[A(hand)[h]])) return 1; for (g = 0; g < (u16)V(g_n); ++g) if (greifbar(g) || G_BAUT[A(g_art)[g]] && baubar(A(deck_k)[A(hand)[h]])) return 1; return 0; }   /* bezahlbar, und es ist jemand da, den es treffen kann, oder ein Bau, in den ihre Rüstung passt */
AUS u16 b_zielt(u16 k) { return zielt(k); }
AUS u16 b_stark(u16 n) { ZP = &haupt; return stark(n); }
AUS void b_jetzt(u16 h, u16 z) { ZP = &haupt; jetzt(h, z); }
AUS i16 *b_jetzt_w(void) { return jetzt_w; }
AUS i16 *b_jetzt_z(void) { return jetzt_z; }
AUS i16 b_angriff(u16 g, u16 n) { ZP = &haupt; return angriff(g, n); }
AUS u16 b_dazu(void) { ZP = &haupt; return darf_dazu(); }
AUS u16 b_um(void) { ZP = &haupt; return darf_um(); }
AUS u16 b_passt(u16 w) { ZP = &haupt; return passt(w); }
AUS i16 b_wegbeute(u16 w) { ZP = &haupt; return wegbeute(w); }
AUS u16 b_baubar(u16 k) { return baubar(k); }
AUS u16 b_greifbar(u16 g) { ZP = &haupt; return greifbar(g); }
AUS i16 b_heim(u16 was) { ZP = &haupt; return was == 0 ? heilbar() : was == 1 ? kost_heil() : was == 2 ? abbaubar() : kost_ruhe(); }
AUS i16 b_kampfstress(void) { ZP = &haupt; return kampfstress(); }
extern u16 plaetze(void);
AUS u16 b_plaetze(void) { ZP = &haupt; return plaetze(); }
AUS void b_mit_start(u16 i, u16 art, u16 a, u16 b) { ZP = &mz[i]; bot_start(&mb[i], art, a, b); ZP = &haupt; }
AUS void b_mit_bis(u16 i, u16 n) { ZP = &mz[i]; bot_bis(&mb[i], n); ZP = &haupt; }
AUS void b_mit_zug(u16 i) { ZP = &mz[i]; bot_zug(&mb[i]); ZP = &haupt; }
