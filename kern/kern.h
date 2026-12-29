/* Regelkern. Schnittstelle für Skins und Bots: neu(), tu(), darf(), absicht(), schaetz... und der Zustand Z. */
#ifndef KERN_H
#define KERN_H
#include <stdint.h>
#if defined(__CC65__) || defined(__wasm__)
#define FADEN
#else
#define FADEN __thread
#endif
typedef int16_t i16; typedef uint16_t u16; typedef uint32_t u32; typedef int32_t i32;
#include "werte.h"
#define F(n, a) i16 n[a];
typedef struct {
#include "zustand.def"
} Zustand;
#undef F
#ifdef __CC65__
extern Zustand Zs;
#define ZP (&Zs)
#define V(n) (Zs.n[0])
#define A(n) (Zs.n)
#else
extern FADEN Zustand *ZP;
#define V(n) (ZP->n[0])
#define A(n) (ZP->n)
#endif
enum { P_LOHN = 1, P_WEG, P_KAMPF, P_KARTE, P_TAUSCH, P_BASIS, P_BEHALTEN, P_ENDE, P_ZIEL };
enum { W_KAMPF, W_TAUSCH, W_UMKEHR };                     /* w_art */
enum { B_KARTE, B_UPGRADE, B_ENTSORGEN };                 /* b_art */
enum { Z_UPGRADE = 1, Z_ENTSORGEN, Z_KOPIE };             /* zweck in P_KARTE */
enum { AN_START, AN_KAMPF, AN_TAUSCH };                   /* anlass in P_LOHN */
/* Handlungen: tu(was, a, b) liefert 1, wenn erlaubt */
enum { T_WAHL = 1,    /* a: Weg, Angebot, Tausch; Basis: 0 heilen, 1 Stress, 2+i Regel i */
       T_NICHTS,      /* Angebot oder Tausch ausschlagen, Kartenwahl abbrechen */
       T_KARTE,       /* a: Karte im Deck (P_KARTE wählt, P_BEHALTEN schaltet um) */
       T_FEST,        /* a: Regel i zurücklegen oder freigeben */
       T_SPIEL,       /* a: Handplatz, b: Ziel; ZU_BAU + g: Rüstung nicht für dich, sondern in den Bau g */
       T_FERTIG,      /* Runde beenden, Behalten bestätigen */
       T_DAZU,        /* im Kampf: zur nächsten Kreuzung, während noch etwas offen ist (einmal je Runde); dort T_WAHL oder mit T_NICHTS zurück */
       T_UMKEHR };    /* Rückweg antreten; vor der Haustür: Friedliches zurücklassen und heimgehen */
/* Ereignisse für die Skins, in der Reihenfolge des Geschehens */
enum { E_KARTE = 1, E_TREFFER, E_GEGNER_RUE, E_GEGNER_GIFT, E_GIFT_WIRKT, E_TOT, E_TEILT, E_RUE, E_ZIEH, E_ENERGIE, E_HEIL, E_LEBEN_WEG, E_STRESS,
       E_ANGRIFF, E_DU_GIFT, E_WUT, E_RUF, E_KLAU, E_FLUCHT, E_BRECH, E_RUNDE, E_SIEG, E_BEUTE, E_GIFT_DU, E_MISCH, E_DORNEN, E_GEGNER_HEIL,
       E_DAZU, E_HELFER, E_HILFT, E_WANDEL, E_BAU, E_WERT, E_UHR, E_VERPASST, E_UMKEHR, E_VORHABEN };
#define ZU_BAU 8
#define PLAETZE 4                                         /* so viele Gegenüber haben zugleich Platz; Teilen und Rufen dürfen darüber hinaus */
#define EMAX 128
extern u16 e_n; extern i16 e_typ[EMAX], e_a[EMAX], e_b[EMAX], e_c[EMAX];
void neu(u16 s1, u16 s2);
u16 tu(u16 was, u16 a, u16 b);
u16 darf(u16 h);                    /* Handkarte bezahlbar? */
u16 zielt(u16 k);                   /* braucht die Karte ein Ziel? */
u16 baubar(u16 k);                  /* lässt sich ihre Rüstung verbauen? */
u16 greifbar(u16 g);                /* kann man es treffen? (nicht: Gutes, Bau) */
u16 darf_dazu(void); u16 darf_um(void); u16 passt(u16 w);   /* Knöpfe: dazunehmen; umkehren 1, heimgehen 2; hat Weg w noch Platz? */
i16 wegbeute(u16 w);                /* Beute dieses Wegs, einschließlich des Zuschlags fürs Dazunehmen */
i16 heilbar(void); i16 kost_heil(void); i16 kost_ruhe(void);   /* zu Hause: was die nächste Portion bringt und kostet */
u16 stark(i16 n);                   /* Gegnerwert beim jetzigen Stress */
i16 kosten(u16 k, u16 s);           /* Energie, -1 = alle */
extern i16 jetzt_w[WJE], jetzt_z[4];
void jetzt(u16 h, u16 z);           /* wirkliche Werte der Handkarte h auf Gegner z: jetzt_w je Wirkung (Schaden je Treffer), jetzt_z durch Regeln dazu: Rüstung, Karten, Energie, Schaden an alle */
i16 angriff(u16 g, i16 n);          /* angekündigter Angriff je Treffer */
i16 kampfstress(void);              /* Stress durch die Art zu kämpfen, wenn der Kampf jetzt endete */
i16 abbaubar(void);                 /* so viel Stress ließe sich mit der Beute abbauen */
void kampf_los(u16 id);             /* für Bots und Übungskämpfe */
u16 zufall_w(u16 n); u16 zufall_k(u16 n);
#endif
