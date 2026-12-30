/* Regelkern: reines C, 16-Bit-Zahlen, keine Ausgabe, keine Darstellung, keine Zahlen (die stehen in werte.py). */
#include <string.h>
#include "kern.h"
#ifdef __CC65__
Zustand Zs;
#else
FADEN Zustand *ZP;
#endif
#ifdef STUMM
#define ereignis(t, a, b, c)
#else
u16 e_n; i16 e_typ[EMAX], e_a[EMAX], e_b[EMAX], e_c[EMAX];
static void ereignis(i16 t, i16 a, i16 b, i16 c) { if (e_n < EMAX) { e_typ[e_n] = t; e_a[e_n] = a; e_b[e_n] = b; e_c[e_n] = c; ++e_n; } }
#endif
static FADEN i16 wer;                                    /* Platz + 1 des Gegners, der gerade handelt oder zurückschlägt, 0 = keiner; nur für die Ereignisse */
#define HAT(r) (A(regel)[r])
#define WERT(r) (R_WERT[r])

/* ---------------------------------------------- Zufall: zwei Ströme, damit Kampfzüge die Welt nicht verändern */
static u16 wuerfel(i16 *z, u16 n) {
    u32 x = ((u32)(u16)z[1] << 16) | (u16)z[0];
    x = x * 1664525UL + 1013904223UL; z[0] = (i16)(u16)x; z[1] = (i16)(u16)(x >> 16);
    return (u16)(((u32)(u16)(x >> 16) * n) >> 16);
}
u16 zufall_w(u16 n) { return wuerfel(A(rw), n); }
u16 zufall_k(u16 n) { return wuerfel(A(rk), n); }

/* ---------------------------------------------- kleine Auskünfte */
static i16 grenze(i32 n) { return n > 30000 ? 30000 : (i16)n; }
static void plus(i16 *z, i16 n) { *z = grenze((i32)*z + n); }                              /* zählt hoch, ohne überzulaufen */
u16 stark(i16 n) { i16 s = V(stress); if (s > STRESSMAX) s = STRESSMAX; return (u16)grenze(((i32)n * MULT[s] + 50) / 100); }
i16 kosten(u16 k, u16 s) { return K_E[k * 3 + s]; }
u16 zielt(u16 k) { return K_ZIEL[k]; }
u16 baubar(u16 k) { const Wirkung *w = &K_W[k * WJE]; u16 i; for (i = 0; i < WJE; ++i) if (w[i].op == W_RUE || w[i].op == W_RUE_ENE || w[i].op == W_RUE_STR) return 1; return 0; }
u16 greifbar(u16 g) { return g < (u16)V(g_n) && !G_GUT[A(g_art)[g]] && !G_BAUT[A(g_art)[g]]; }
static i16 lkost(u16 k, u16 s) { return K_L[k * 3 + s]; }
u16 darf(u16 h) {
    u16 d, k, s; if (h >= (u16)V(hand_n)) return 0;
    d = A(hand)[h]; k = A(deck_k)[d]; s = A(deck_s)[d];
    if (kosten(k, s) > V(energie)) return 0;
    if (kosten(k, s) < 0 && V(energie) < 1) return 0;
    return V(leben) > lkost(k, s);
}
static i16 bonus(i16 kn) {
    i16 b = V(staerke);
    if (HAT(R_STRESS_SCH)) b += V(stress) / WERT(R_STRESS_SCH);
    if (HAT(R_KETTE_SCH)) b += (kn - 1) * WERT(R_KETTE_SCH);
    if (HAT(R_WUNDE)) b += (V(lebenmax) - V(leben)) / WERT(R_WUNDE);
    return b;
}
static i16 proz(i16 n, i16 p) { return grenze(((i32)n * p) / 100); }
/* Grundschaden einer Wirkung oder -1, wenn sie keinen macht. x: verbrauchte Energie, kn: Karten dieser Runde samt dieser */
static i16 grund(u16 op, i16 n, i16 x, i16 kn) {
    switch (op) {
    case W_SCH: case W_SCHA: return n;
    case W_SCH_RUE: return proz(V(ruestung), n);
    case W_SCH_KART: return n * kn;
    case W_SCH_FEHL: return proz(V(lebenmax) - V(leben), n);
    case W_SCH_STR: return proz(V(stress), n);
    case W_SCH_ENE: return n * x;
    case W_SCH_DECK: return n > V(deck_n) ? n - V(deck_n) : 0;
    }
    return -1;
}
static i16 mal(void) { return HAT(R_ERSTER) && !V(erster) ? V(dopp) * 2 : V(dopp); }
/* Was eine Wirkung jetzt wirklich bringt, mit allen Regeln und Boni. Einzige Stelle dafür: spiele() rechnet damit, Skins zeigen es über jetzt(). */
static i16 wirkwert(u16 op, i16 n, i16 x, i16 m, u16 z) {
    i16 g = grund(op, n, x, V(karten));
    if (g >= 0) return grenze((i32)(g + bonus(V(karten))) * m);
    switch (op) {
    case W_RUE: return n + V(fester);
    case W_RUE_ENE: return n * x + V(fester);
    case W_RUE_STR: return proz(V(stress), n) + V(fester);
    case W_RUE_GIFT: return proz(A(g_gift)[z], n) + V(fester);
    case W_RUE_MAL: return grenze((i32)V(ruestung) * n);
    case W_GIFT_MAL: return grenze((i32)A(g_gift)[z] * n);
    case W_GIFT_JETZT: return grenze((i32)A(g_gift)[z] * n);
    }
    return n;
}
i16 jetzt_w[WJE], jetzt_z[4];
void jetzt(u16 h, u16 z) {
    u16 k = A(deck_k)[A(hand)[h]], s = A(deck_s)[A(hand)[h]], i; const Wirkung *w = &K_W[k * WJE]; i16 l = lkost(k, s), vl = V(leben), vs = V(stress), vr = V(ruestung), m = mal();
    for (i = 0; i < 4; ++i) jetzt_z[i] = 0;
    ++V(karten); V(leben) -= l; if (V(leben) < 0) V(leben) = 0; V(stress) += K_STRESS[k]; if (V(stress) > STRESSMAX) V(stress) = STRESSMAX;   /* erst zahlen, dann wirken */
    if (l && HAT(R_BLUT_RUE)) { jetzt_z[0] = l * WERT(R_BLUT_RUE) + V(fester); V(ruestung) += jetzt_z[0]; }
    if (K_STRESS[k] && HAT(R_STRESS_ZIEH)) jetzt_z[1] = WERT(R_STRESS_ZIEH);
    if (HAT(R_KETTE) && V(karten) % WERT(R_KETTE) == 0) { ++jetzt_z[1]; ++jetzt_z[2]; }
    if (V(jede) && w->op != W_JEDE) jetzt_z[3] = V(jede);
    for (i = 0; i < WJE; ++i, ++w) jetzt_w[i] = w->op ? wirkwert(w->op, w->n[s], V(energie), m, z) : 0;
    --V(karten); V(leben) = vl; V(stress) = vs; V(ruestung) = vr;
}
i16 angriff(u16 g, i16 n) {
    i16 a = (i16)stark(grenze((i32)n + A(g_wut)[g])), m;
    if (HAT(R_GIFT_LAEHMT) && A(g_gift)[g]) { m = proz(a, WERT(R_GIFT_LAEHMT)); a -= A(g_gift)[g] < m ? A(g_gift)[g] : m; }
    return a;
}
i16 heilbar(void) { i16 f = V(lebenmax) - V(leben); return f < G_HEIL ? f : G_HEIL; }                       /* eine Portion; die letzte kostet nur, was sie bringt */
i16 kost_heil(void) { return (i16)(((i32)heilbar() * G_HEIL_PREIS + G_HEIL - 1) / G_HEIL); }
i16 abbaubar(void) { i16 f = V(stress) - V(sockel); return f <= 0 ? 0 : f < G_RUHE ? f : G_RUHE; }
i16 kost_ruhe(void) { return (i16)(((i32)abbaubar() * G_RUHE_PREIS + G_RUHE - 1) / G_RUHE); }

/* ---------------------------------------------- Leben, Stress */
static void heile(i16 n) { i16 f = V(lebenmax) - V(leben); if (n > f) n = f; if (n > 0) { V(leben) += n; ereignis(E_HEIL, n, 0, 0); } }
static void stresse(i16 n) { i16 alt = V(stress); V(stress) += n; if (V(stress) < V(sockel)) V(stress) = V(sockel); if (V(stress) > STRESSMAX) V(stress) = STRESSMAX; ereignis(E_STRESS, V(stress) - alt, wer, 0); }
static void leben_weg(i16 n) { V(leben) -= n; if (V(leben) <= 0) { V(leben) = 0; V(phase) = P_ENDE; } }
static void treffer_du(i16 n) {                         /* durch die Rüstung */
    i16 r = V(ruestung); if (r > n) r = n;
    V(ruestung) -= r; ereignis(E_ANGRIFF, n, r, wer); if (n > r) { plus(&V(k_weh), n - r); if (wer) plus(&A(o_weh)[A(g_slot)[wer - 1]], n - r); leben_weg(n - r); }
}
static void ruesten(i16 n) { V(ruestung) = grenze((i32)V(ruestung) + n); ereignis(E_RUE, n, 0, 0); }

/* ---------------------------------------------- Karten ziehen */
static void ziehe(i16 n) {
    u16 j; i16 t;
    while (n-- > 0 && V(hand_n) < G_HANDMAX) {
        if (!V(zieh_n)) {
            if (!V(abl_n)) return;
            memcpy(A(zieh), A(abl), V(abl_n) * 2); V(zieh_n) = V(abl_n); V(abl_n) = 0; ereignis(E_MISCH, V(zieh_n), 0, 0);
        }
        j = zufall_k(V(zieh_n)); t = A(zieh)[j]; --V(zieh_n); A(zieh)[j] = A(zieh)[V(zieh_n)];
        A(hand)[V(hand_n)++] = t; ereignis(E_ZIEH, t, 0, 0);
    }
}

/* ---------------------------------------------- Gegner */
static void gegner_weg(u16 g) {
    u16 i, n = --V(g_n);
    for (i = g; i < n; ++i) {
        A(g_art)[i] = A(g_art)[i + 1]; A(g_leben)[i] = A(g_leben)[i + 1]; A(g_max)[i] = A(g_max)[i + 1]; A(g_rue)[i] = A(g_rue)[i + 1]; A(g_gift)[i] = A(g_gift)[i + 1];
        A(g_schritt)[i] = A(g_schritt)[i + 1]; A(g_wut)[i] = A(g_wut)[i + 1]; A(g_x)[i] = A(g_x)[i + 1]; A(g_lim)[i] = A(g_lim)[i + 1]; A(g_slot)[i] = A(g_slot)[i + 1];
    }
}
static u16 gegner_neu(u16 art, i16 leben, i16 slot) {
    u16 g = V(g_n); if (g >= GMAX) return 0;
    A(g_art)[g] = art; A(g_leben)[g] = A(g_max)[g] = leben; A(g_rue)[g] = A(g_gift)[g] = A(g_wut)[g] = A(g_x)[g] = A(g_lim)[g] = 0;
    A(g_schritt)[g] = 0; A(g_slot)[g] = slot; ++V(g_n); return 1;
}
/* Tote räumen erst nach der ganzen Wirkung: Plätze bleiben dabei stabil */
static void raeume(void) {
    u16 g, i; i16 gift, art, l;
    for (g = 0; g < (u16)V(g_n);) {
        art = A(g_art)[g]; l = A(g_leben)[g];
        if (l <= 0 && G_BAUT[art]) {                      /* fertig gebaut: jetzt muss es sich bewähren */
            art = A(g_art)[g] = G_BAUT[art] - 1; A(g_leben)[g] = A(g_max)[g] = stark(G_LEBEN[art]); A(g_schritt)[g] = 0; ereignis(E_WANDEL, g, art, 0); ++g; continue;
        }
        if (l <= 0) {
            gift = A(g_gift)[g]; if (A(g_x)[g] > 0) { V(beute) += A(g_x)[g]; ereignis(E_BEUTE, A(g_x)[g], 0, 0); }
            ereignis(E_TOT, g, art, 0); gegner_weg(g); if (G_ENTSPANNT[art]) stresse(-G_ENTSPANNT[art]);
            for (i = 0; i < (u16)V(g_n); ++i) {
                if (HAT(R_GIFT_ERBE) && gift && greifbar(i)) { i16 m = grenze((i32)gift * WERT(R_GIFT_ERBE)); plus(&A(g_gift)[i], m); ereignis(E_GEGNER_GIFT, i, m, 0); }
                if (G_RACHE[A(g_art)[i]] && A(g_leben)[i] > 0) { plus(&A(g_wut)[i], G_RACHE[A(g_art)[i]]); ereignis(E_WUT, i, G_RACHE[A(g_art)[i]], 0); }
            }
            continue;
        }
        if (G_TEILT[art] && l <= A(g_max)[g] / 2) {
            ereignis(E_TEILT, g, 0, 0); gift = A(g_gift)[g];
            A(g_art)[g] = G_TEILT[art] - 1; A(g_max)[g] = l; A(g_schritt)[g] = 0;
            if (gegner_neu(G_TEILT[art] - 1, l, A(g_slot)[g])) { A(g_gift)[V(g_n) - 1] = gift; A(g_schritt)[V(g_n) - 1] = 1; }
        }
        ++g;
    }
}
static void verliere(u16 g, i16 n, i16 rue) { A(g_leben)[g] -= n; V(rundsch) = grenze((i32)V(rundsch) + n); if (V(rundsch) > V(maxrunde)) V(maxrunde) = V(rundsch); ereignis(E_TREFFER, g, n, rue); }
static void gegner_leben(u16 g, i16 n, i16 rue) {       /* n geht durch; Grenze je Runde beachten (Gift kennt sie nicht) */
    i16 l = G_LIMIT[A(g_art)[g]];
    if (l) { l = stark(l) - A(g_lim)[g]; if (n > l) n = l; A(g_lim)[g] += n; }
    verliere(g, n, rue);
}
static void triff(u16 g, i16 n) {
    i16 r;
    if (A(g_leben)[g] <= 0 || !greifbar(g)) return;
    r = A(g_rue)[g]; if (r > n) r = n; A(g_rue)[g] -= r; gegner_leben(g, n - r, r);
}
static void dornen(u16 g) { i16 d = G_DORNEN[A(g_art)[g]]; if (d) { d = stark(d); ereignis(E_DORNEN, g, d, 0); wer = g + 1; treffer_du(d); wer = 0; } }
static void giftwirkung(u16 g) { if (A(g_leben)[g] > 0 && A(g_gift)[g]) { ereignis(E_GIFT_WIRKT, g, A(g_gift)[g], 0); verliere(g, A(g_gift)[g], 0); } }
static void alle(i16 n) { u16 g; for (g = 0; g < (u16)V(g_n); ++g) triff(g, n); }

/* ---------------------------------------------- Welt: Wege, Angebote */
static u16 im_angebot(u16 k) { u16 i; for (i = 0; i < (u16)V(b_n); ++i) if (A(b_art)[i] == B_KARTE && A(b_k)[i] == (i16)k) return 1; return 0; }
u16 bauart(void) {                                        /* stärkste Bauart im Deck, 0 = keine */
    u16 p[8], i, b = 0; memset(p, 0, sizeof p);
    for (i = 0; i < (u16)V(deck_n); ++i) p[K_ART[A(deck_k)[i]]] += 1 + A(deck_s)[i];
    for (i = 1; i <= 6; ++i) if (p[i] > p[b] || (!b && p[i])) b = i;
    return b;
}
/* Mit G_PASSEND % aus der stärksten Bauart im Deck, sonst reihum aus allen anderen: Jede kommt einmal dran, bevor sich eine wiederholt. */
static u16 karte_los(void) {
    u16 k, s, r, a, eigen = bauart(), art = eigen, v = 0;
    if (!eigen || zufall_w(100) >= G_PASSEND) {
        for (;;) { s = 0; for (a = 1; a <= 7; ++a) if (a != eigen && !(V(beutel) >> a & 1)) ++s; if (s) break; V(beutel) = 0; }
        r = zufall_w(s); for (art = 1; ; ++art) if (art != eigen && !(V(beutel) >> art & 1) && !r--) break;
        V(beutel) |= 1 << art;
    }
    for (;;) {
        s = 0; for (k = 2; k < KARTENZAHL; ++k) if ((!art || K_ART[k] == art) && !im_angebot(k)) s += K_H[k];
        if (s) break; art = 0;
    }
    r = zufall_w(s);
    for (k = 2; k < KARTENZAHL; ++k) if ((!art || K_ART[k] == art) && !im_angebot(k)) { v += K_H[k]; if (r < v) return k; }
    return 2;
}
static void lohn_karte(u16 s) { u16 k = karte_los(), n = V(b_n); A(b_art)[n] = B_KARTE; A(b_k)[n] = k; A(b_s)[n] = s; ++V(b_n); }
static void baue(u16 g, i16 n) { if (A(g_leben)[g] <= 0) return; if (n > A(g_leben)[g]) n = A(g_leben)[g]; if (n > 0) { A(g_leben)[g] -= n; ereignis(E_BAU, g, n, 0); } }
static u16 aufwertbar(void) { u16 i; for (i = 0; i < (u16)V(deck_n); ++i) if (A(deck_s)[i] < 2) return 1; return 0; }
static void lohn(u16 anlass, u16 stufe, u16 id) {
    u16 n = G_ANGEBOTE + (HAT(R_WAHL) ? WERT(R_WAHL) : 0), i, rang;
    V(b_n) = 0; V(anlass) = anlass; V(phase) = P_LOHN;
    if (anlass != AN_KAMPF) { for (i = 0; i < G_ANGEBOTE; ++i) lohn_karte(stufe); return; }
    rang = KA_RANG[id];
    for (i = 1; i < n; ++i) lohn_karte(i >= G_ANGEBOTE || rang == 3 || zufall_w(100) < rang * 15 + V(tiefe) * G_FUND_TIEFE ? 1 : 0);
    i = V(b_n)++; A(b_k)[i] = A(b_s)[i] = 0;
    A(b_art)[i] = aufwertbar() && (rang >= 2 || zufall_w(100) < 60) ? B_UPGRADE : B_ENTSORGEN;
}
static u16 kampf_los_welt(u16 rang) {
    u16 i, n = 0; for (i = 0; i < KAMPFZAHL; ++i) if (KA_RANG[i] == rang && !KA_BES[i]) ++n;
    n = zufall_w(n); for (i = 0; i < KAMPFZAHL; ++i) if (KA_RANG[i] == rang && !KA_BES[i] && !n--) return i;
    return 0;
}
static u16 rang_los(const unsigned char *g) { u16 r = zufall_w(100), i, s = 0; for (i = 0; i < 3; ++i) { s += g[i]; if (r < s) return i; } return 3; }
/* Was man dazunimmt, während anderes offen ist, bringt mehr Beute: je offener Begegnung G_DAZU_BEUTE % */
i16 wegbeute(u16 j) { u16 i, n = 0; for (i = 0; i < PLAETZE; ++i) if (V(g_n) && A(o_id)[i]) ++n; return A(w_beute)[j] + (i16)(((i32)A(w_beute)[j] * n * G_DAZU_BEUTE + 50) / 100); }
static void weg_setze(u16 j, u16 id, u16 hin) {
    A(w_art)[j] = W_KAMPF; A(w_id)[j] = id; A(w_beute)[j] = KA_BEUTE[id] + (hin ? V(tiefe) * G_BEUTE_TIEFE / 2 + (V(tiefe) > G_TIEF_AB ? (V(tiefe) - G_TIEF_AB) * G_TIEF_BEUTE : 0) : 0); A(w_stress)[j] = KA_STRESS[id] + (hin ? V(tiefe) / G_STRESS_TIEFE : 0);
}
static void weg_kampf(u16 j, const unsigned char *g, u16 hin) {
    u16 id, i, v = 0;
    do { id = kampf_los_welt(rang_los(g)); for (i = 0; i < j; ++i) if (A(w_art)[i] == W_KAMPF && A(w_id)[i] == (i16)id) break; } while (i < j && ++v < 20);
    weg_setze(j, id, hin);
}
static u16 offen(u16 id) { u16 i; for (i = 0; i < PLAETZE; ++i) if (A(o_id)[i] == (i16)id + 1) return 1; return 0; }
/* Besonderes: Doppelpack, Langes, Bau, Wertvolles. KA_BES = 1 + Tiefe, ab der es vorkommt */
static i16 besonderes(void) {
    u16 i, n = 0; for (i = 0; i < KAMPFZAHL; ++i) if (KA_BES[i] && KA_BES[i] <= V(tiefe) + 1 && !offen(i)) ++n;
    if (!n) return -1; n = zufall_w(n);
    for (i = 0; i < KAMPFZAHL; ++i) if (KA_BES[i] && KA_BES[i] <= V(tiefe) + 1 && !offen(i) && !n--) return i;
    return -1;
}
static void wege(void) {
    const unsigned char *g; u16 j, t = V(tiefe); i16 b; V(phase) = P_WEG; V(w_da) = 1;
    if (V(heimweg)) {                                    /* zurück: von tief nach flach, einigermaßen gleichmäßig verteilt, was auf dem Hinweg liegen blieb */
        t = V(r_tiefe) - 1; t -= zufall_w((t + V(rueck) - 1) / V(rueck)); V(r_tiefe) = t; --t; V(w_n) = 1;
        if (t >= LINKSMAX) weg_kampf(0, &RANG_HIN[(RANGZAHL - 1) * 4], 0);
        else if (A(links)[t] < L_TAUSCH) weg_setze(0, A(links)[t], 0);
        else { A(w_art)[0] = W_TAUSCH; A(w_id)[0] = A(links)[t] - L_TAUSCH; A(w_beute)[0] = A(w_stress)[0] = 0; }
        return;
    }
    if (t >= RANGZAHL) t = RANGZAHL - 1;
    g = &RANG_HIN[t * 4]; V(w_n) = 3;
    for (j = 0; j < 3; ++j) weg_kampf(j, g, 1);
    if (V(tiefe) > 0 && zufall_w(100) < G_TAUSCH_CHANCE) { A(w_art)[1] = W_TAUSCH; A(w_id)[1] = zufall_w(TAUSCHZAHL); A(w_beute)[1] = 0; A(w_stress)[1] = 0; }
    if (zufall_w(100) < G_BESONDERS && (b = besonderes()) >= 0) weg_setze(zufall_w(2) * 2, b, 1);
}
/* Weg a gewählt: eine der anderen Möglichkeiten bleibt liegen und kann auf dem Rückweg kommen */
static void lasse_liegen(u16 a) {
    u16 i, n = 0, w[3]; if (V(heimweg) || V(tiefe) >= LINKSMAX) return;
    for (i = 0; i < (u16)V(w_n); ++i) if (i != a) w[n++] = i;
    if (!n) return; i = w[zufall_w(n)]; A(links)[V(tiefe)] = A(w_id)[i] + (A(w_art)[i] == W_TAUSCH ? L_TAUSCH : 0);
}
static void deck_dazu(u16 k, u16 s) { if (V(deck_n) < DECKMAX) { A(deck_k)[V(deck_n)] = k; A(deck_s)[V(deck_n)] = s; if (V(g_n)) A(abl)[V(abl_n)++] = V(deck_n); ++V(deck_n); } }   /* ist noch etwas offen, kommt sie auf die Ablage */
static void ohne(i16 *z, i16 *n, i16 d) { i16 i, j = 0; for (i = 0; i < *n; ++i) if (z[i] != d) z[j++] = z[i] > d ? z[i] - 1 : z[i]; *n = j; }
static void deck_weg(u16 i) {
    if (V(g_n)) { ohne(A(zieh), &V(zieh_n), i); ohne(A(hand), &V(hand_n), i); ohne(A(abl), &V(abl_n), i); ohne(A(gesp), &V(gesp_n), i); }
    --V(deck_n); for (; i < (u16)V(deck_n); ++i) { A(deck_k)[i] = A(deck_k)[i + 1]; A(deck_s)[i] = A(deck_s)[i + 1]; } }
static void aufbruch(void) {
    u16 i = 0; ++V(reise); V(tiefe) = V(r_tiefe) = V(rueck) = V(rueck_n) = V(beute) = V(heimweg) = V(w_da) = V(uhr) = V(h_n) = V(g_n) = V(q_n) = V(rundenende) = 0; memset(A(o_id), 0, sizeof A(o_id));
    V(sockel) += G_SOCKEL_PLUS; if (V(sockel) > STRESSMAX) V(sockel) = STRESSMAX; stresse(G_SOCKEL_PLUS);
    while (V(deck_n) < G_DECK) { deck_dazu(i & 1, 0); ++i; }
}
static void regeln_nachlegen(void) {
    u16 j, i, n, r;
    for (j = 0; j < G_REGELN; ++j) {
        if (A(ang_fest)[j] && A(ang_r)[j] >= 0) continue;
        A(ang_fest)[j] = 0; A(ang_r)[j] = -1;
    }
    for (j = 0; j < G_REGELN; ++j) if (A(ang_r)[j] < 0) {
        n = 0; for (r = 0; r < REGELZAHL; ++r) { if (HAT(r)) continue; for (i = 0; i < G_REGELN; ++i) if (A(ang_r)[i] == (i16)r) break; if (i == G_REGELN) ++n; }
        if (!n) return; n = zufall_w(n);
        for (r = 0; r < REGELZAHL; ++r) { if (HAT(r)) continue; for (i = 0; i < G_REGELN; ++i) if (A(ang_r)[i] == (i16)r) break; if (i == G_REGELN && !n--) { A(ang_r)[j] = r; break; } }
    }
}
static void heim(void) { V(rueck) = V(g_n) = V(w_da) = 0; regeln_nachlegen(); V(kauf) = -1; V(phase) = P_BASIS; }
static void runde_neu(void);
/* Wie es weitergeht, wenn etwas erledigt ist: erst wartende Belohnungen, dann was noch offen ist, sonst die nächste Kreuzung oder nach Hause */
static void kreuzung(void) {
    if (V(w_da)) { V(phase) = P_WEG; return; }
    if (!V(heimweg)) ++V(tiefe); else if (V(rueck) <= 0) { heim(); return; }
    wege();
}
static void weiter(void) {
    u16 i, id;
    if (V(phase) == P_ENDE) return;
    if (V(q_n)) { id = A(q_id)[0]; --V(q_n); for (i = 0; i < (u16)V(q_n); ++i) A(q_id)[i] = A(q_id)[i + 1]; lohn(AN_KAMPF, 0, id); return; }
    if (V(g_n)) { V(phase) = P_KAMPF; if (V(rundenende)) { V(rundenende) = 0; runde_neu(); } return; }
    V(rundenende) = 0; kreuzung();
}

/* ---------------------------------------------- Kampf */
static void runde_neu(void) {
    i16 e = G_ENERGIE + V(ene_n), z = G_HAND; u16 i, j;
    if (HAT(R_ENERGIE_PLUS)) e += WERT(R_ENERGIE_PLUS);
    if (HAT(R_DUENN) && V(deck_n) <= WERT(R_DUENN)) ++e;
    if (HAT(R_HALB_ENE) && V(leben) * 2 <= V(lebenmax)) e += WERT(R_HALB_ENE);
    if (HAT(R_KARTE_PLUS)) z += WERT(R_KARTE_PLUS);
    if (HAT(R_ENERGIE_BLEIBT)) e += V(energie);
    V(energie) = e; V(ene_n) = V(karten) = V(erster) = V(rundsch) = V(dazu) = 0; ++V(runde);
    if (!HAT(R_RUE_BLEIBT) || V(runde) == 1) V(ruestung) = 0;
    for (i = j = 0; i < (u16)V(g_n); ++i) A(g_lim)[i] = 0;
    ereignis(E_RUNDE, V(runde), 0, 0); ziehe(z);
}
static u16 groesse(u16 id) { u16 n = 0; while (n < 4 && KA_G[id * 4 + n] >= 0) ++n; return n; }
/* eine Begegnung kommt an den Tisch, ob er leer ist oder nicht */
static void hinzu(u16 id) {
    u16 i, slot, g0 = V(g_n); const signed char *g = &KA_G[id * 4];
    for (slot = 0; slot < PLAETZE - 1 && A(o_id)[slot]; ++slot) ;
    V(k_id) = id; A(o_id)[slot] = id + 1; A(o_beute)[slot] = V(k_beute); A(o_weh)[slot] = A(o_weg)[slot] = 0;
    for (i = 0; i < 4 && g[i] >= 0; ++i) if (gegner_neu(g[i], stark(G_LEBEN[g[i]]), slot)) { A(g_schritt)[g0 + i] = i % G_MN[g[i]]; if (HAT(R_GIFT_START) && greifbar(g0 + i)) A(g_gift)[g0 + i] = WERT(R_GIFT_START); }
    ereignis(E_DAZU, slot, id, g0);
}
void kampf_los(u16 id) {
    u16 i;
    V(g_n) = 0; V(phase) = P_KAMPF; V(k_leben) = V(leben); V(k_stress) = V(stress); V(k_weh) = 0; memset(A(o_id), 0, sizeof A(o_id));
    V(energie) = V(ruestung) = V(gift) = V(runde) = V(staerke) = V(fester) = V(jede) = V(ene_n) = V(hand_n) = V(abl_n) = V(gesp_n) = V(rundenende) = 0; V(dopp) = 1;
    hinzu(id);
    V(zieh_n) = V(deck_n); for (i = 0; i < (u16)V(deck_n); ++i) A(zieh)[i] = i;
    runde_neu(); if (HAT(R_RUE_STRESS)) ruesten(V(stress));
}
/* Stress, den eine offene Begegnung brächte, wenn sie jetzt geschafft wäre */
static i16 weh_stress(u16 s) { return A(o_weh)[s] ? A(o_weh)[s] / G_STRESS_WEH : KA_RANG[A(o_id)[s] - 1] ? -G_STRESS_HEIL : 0; }
i16 kampfstress(void) { u16 s; i16 n = 0; for (s = 0; s < PLAETZE; ++s) if (A(o_id)[s]) n += weh_stress(s); return n; }
/* Gutes hilft eine Weile und geht dann seiner Wege */
static void hilfe(u16 g) {
    u16 art = A(g_art)[g], n = V(h_n); i16 w = G_GUT[art] == 1 ? stark(G_HILFT[art]) : G_HILFT[art];
    ereignis(E_HELFER, g, art, w); gegner_weg(g); if (n >= PLAETZE) return;
    A(h_art)[n] = art; A(h_wert)[n] = w; A(h_rest)[n] = G_HILFE_RUNDEN; ++V(h_n);
}
/* Begegnungen, in denen nichts mehr zu tun ist, abschließen */
static void begegnungen(void) {
    u16 s, g, da, id;
    for (s = 0; s < PLAETZE && V(phase) != P_ENDE; ++s) {
        if (!A(o_id)[s]) continue;
        for (g = da = 0; g < (u16)V(g_n); ++g) if (A(g_slot)[g] == (i16)s && !G_GUT[A(g_art)[g]]) ++da;
        if (da) continue;
        for (g = 0; g < (u16)V(g_n);) if (A(g_slot)[g] == (i16)s) hilfe(g); else ++g;
        id = A(o_id)[s] - 1; ++V(begeg); ++V(kaempfe);
        if (A(o_weg)[s]) { A(o_id)[s] = 0; ereignis(E_VERPASST, s, id, 0); continue; }
        if (KA_RANG[id] == 3) ++V(bosse);
        V(beute) += A(o_beute)[s]; ereignis(E_SIEG, A(o_beute)[s], s, id);
        if (weh_stress(s)) stresse(weh_stress(s));
        A(o_id)[s] = 0; if (HAT(R_NACH_KAMPF)) heile(WERT(R_NACH_KAMPF));
        A(q_id)[V(q_n)++] = id;
    }
}
static u16 sieg(void) {
    if (V(phase) == P_ENDE) return 1;
    if (V(phase) != P_KAMPF) return 1;
    begegnungen(); if (V(g_n)) return 0;
    weiter(); return 1;
}
static u16 braucht(u16 op) { return op <= W_SCH_DECK || op == W_RUE_GIFT || op == W_GIFT || op == W_GIFTA || op == W_GIFT_MAL || op == W_GIFT_JETZT || op == W_TOT_LEB || op == W_TOT_BEUTE; }   /* wirkt nur an einem Gegner */
static u16 spiele(u16 h, u16 z) {
    u16 d, k, s, i, j, hieb = 0, nur; i16 e, n, x, l, m, vorher, bau = -1; const Wirkung *w;
    if (!darf(h)) return 0;
    d = A(hand)[h]; k = A(deck_k)[d]; s = A(deck_s)[d]; w = &K_W[k * WJE];
    if (z >= ZU_BAU) { bau = z - ZU_BAU; if (bau >= V(g_n) || !G_BAUT[A(g_art)[bau]] || !baubar(k)) return 0; z = 0; }
    else if (!zielt(k)) z = 0; else if (!greifbar(z)) return 0;
    nur = bau >= 0 && zielt(k);                                                              /* Schaden und Gift haben dann kein Gegenüber und entfallen */
    e = kosten(k, s); x = V(energie); if (e < 0) V(energie) = 0; else V(energie) -= e;
    for (i = h, --V(hand_n); i < (u16)V(hand_n); ++i) A(hand)[i] = A(hand)[i + 1];
    ++V(karten); ereignis(E_KARTE, d, bau >= 0 ? bau : z, bau >= 0);
    if (!K_EINMAL[k]) A(gesp)[V(gesp_n)++] = d;
    l = lkost(k, s); if (l) { V(leben) -= l; ereignis(E_LEBEN_WEG, l, 0, 0); if (HAT(R_BLUT_RUE)) ruesten(l * WERT(R_BLUT_RUE) + V(fester)); }
    if (K_STRESS[k]) { stresse(K_STRESS[k]); if (HAT(R_STRESS_ZIEH)) ziehe(WERT(R_STRESS_ZIEH)); }
    vorher = V(g_n) ? A(g_leben)[z] : 0; m = mal();
    for (i = 0; i < WJE && w->op && V(phase) != P_ENDE; ++i, ++w) {                          /* wer an Dornen stirbt, für den wirkt der Rest der Karte nicht mehr */
        if (nur && braucht(w->op)) continue;
        n = wirkwert(w->op, w->n[s], x, m, z);
        if (w->op <= W_SCH_DECK) {
            hieb = 1;
            if (w->op == W_SCHA) { for (j = 0; j < (u16)V(g_n); ++j) if (greifbar(j)) { triff(j, n); if (n > 0 && V(phase) != P_ENDE) dornen(j); } }
            else for (j = 0; j < (u16)(w->m[s] ? w->m[s] : 1); ++j) if (A(g_leben)[z] > 0 && V(phase) != P_ENDE) { triff(z, n); if (n > 0) dornen(z); }
            continue;
        }
        switch (w->op) {
        case W_RUE: case W_RUE_ENE: case W_RUE_STR: case W_RUE_GIFT: if (bau >= 0) baue(bau, n); else ruesten(n); break;
        case W_RUE_MAL: V(ruestung) = n; ereignis(E_RUE, n, 1, 0); break;
        case W_GIFT: plus(&A(g_gift)[z], n); ereignis(E_GEGNER_GIFT, z, n, 0); break;
        case W_GIFTA: for (j = 0; j < (u16)V(g_n); ++j) if (greifbar(j)) { plus(&A(g_gift)[j], n); ereignis(E_GEGNER_GIFT, j, n, 0); } break;
        case W_GIFT_MAL: A(g_gift)[z] = n; ereignis(E_GEGNER_GIFT, z, n, 1); break;
        case W_GIFT_JETZT: for (j = 0; j < (u16)w->n[s]; ++j) giftwirkung(z); break;
        case W_ZIEH: ziehe(n); break;
        case W_ENE: V(energie) += n; ereignis(E_ENERGIE, n, 0, 0); break;
        case W_ENE_N: V(ene_n) += n; break;
        case W_LEB: heile(n); break;
        case W_STRESS_AB: stresse(-n); break;
        case W_DOPP: V(dopp) *= n; if (V(dopp) > 64) V(dopp) = 64; break;
        case W_STAERKE: V(staerke) += n; break;
        case W_FESTER: V(fester) += n; break;
        case W_JEDE: V(jede) += n; break;
        case W_TOT_LEB: if (vorher > 0 && A(g_leben)[z] <= 0) heile(n); break;
        case W_TOT_BEUTE: if (vorher > 0 && A(g_leben)[z] <= 0) { V(beute) += n; ereignis(E_BEUTE, n, 0, 0); } break;
        }
    }
    if (V(phase) == P_ENDE) return 1;
    if (hieb) { V(dopp) = 1; V(erster) = 1; }
    if (V(jede) && !(K_W[k * WJE].op == W_JEDE)) alle(V(jede));
    for (i = 0; i < (u16)V(g_n); ++i) if (G_KARTEN[A(g_art)[i]] && A(g_leben)[i] > 0 && V(karten) > G_KARTEN[A(g_art)[i]]) { plus(&A(g_wut)[i], 1); ereignis(E_WUT, i, 1, 0); }
    if (HAT(R_KETTE) && V(karten) % WERT(R_KETTE) == 0) { ++V(energie); ereignis(E_ENERGIE, 1, 0, 0); ziehe(1); }
    raeume(); sieg(); return 1;
}
static void gegnerzug(void) {
    u16 g, i, j, n0 = V(g_n); i16 n, m; const Schritt *a;
    for (g = 0; g < n0; ++g) A(g_rue)[g] = 0;
    for (g = 0; g < (u16)V(g_n) && g < n0; ++g) {
        a = &G_MUSTER[(G_MA[A(g_art)[g]] + A(g_schritt)[g]) * 2];
        for (i = 0; i < 2 && a[i].op; ++i) {
            wer = g + 1; n = a[i].n; m = a[i].m;
            switch (a[i].op) {
            case M_ANG: for (j = 0; j < (u16)m; ++j) { treffer_du(angriff(g, n)); if (V(phase) == P_ENDE) { wer = 0; return; } } break;
            case M_RUE: plus(&A(g_rue)[g], stark(n)); ereignis(E_GEGNER_RUE, g, stark(n), 0); break;
            case M_RUEA: for (j = 0; j < (u16)V(g_n); ++j) if (greifbar(j)) { plus(&A(g_rue)[j], stark(n)); ereignis(E_GEGNER_RUE, j, stark(n), 0); } break;
            case M_HEIL: for (j = 0; j < (u16)V(g_n); ++j) if (greifbar(j)) { m = A(g_max)[j] - A(g_leben)[j]; if (m > (i16)stark(n)) m = stark(n); if (m > 0) { A(g_leben)[j] += m; ereignis(E_GEGNER_HEIL, j, m, g + 1); } } break;
            case M_WUT: plus(&A(g_wut)[g], n); ereignis(E_WUT, g, n, 0); break;
            case M_GIFT: plus(&V(gift), stark(n)); ereignis(E_DU_GIFT, stark(n), wer, 0); break;
            case M_STRESS: stresse(n); break;
            case M_RUF: for (j = 0; j < (u16)m; ++j) if (V(g_n) < 4) { gegner_neu(n, stark(G_LEBEN[n]), A(g_slot)[g]); A(g_schritt)[V(g_n) - 1] = j % G_MN[n]; ereignis(E_RUF, V(g_n) - 1, wer, 0); } break;
            case M_BEUTE: if (n > V(beute)) n = V(beute); V(beute) -= n; A(g_x)[g] += n; ereignis(E_KLAU, g, n, 0); break;
            case M_BRECH: V(ruestung) = 0; ereignis(E_BRECH, g, 0, 0); break;
            case M_WERT: plus(&A(g_x)[g], n); ereignis(E_WERT, g, n, A(g_x)[g]); break;
            case M_BAU: baue(g, stark(n)); break;
            case M_FLUCHT: ereignis(E_FLUCHT, g, A(g_x)[g], 0); m = A(g_slot)[g]; A(o_weg)[m] = 1; for (j = 0; j < (u16)V(g_n); ++j) if (j != g && A(g_slot)[j] == m) A(o_weg)[m] = 0; A(o_beute)[m] /= 2; gegner_weg(g); --g; --n0; goto naechster;
            }
        }
        A(g_schritt)[g] = (A(g_schritt)[g] + 1) % G_MN[A(g_art)[g]];
naechster:;
    }
}
static void runde_ende(void) {
    u16 i, j, g, t; const u16 mal2 = HAT(R_GIFT_ZWEI) ? 2 : 1; i16 d;
    for (i = j = 0; i < (u16)V(hand_n); ++i) { d = A(hand)[i]; if (K_BLEIBT[A(deck_k)[d]]) A(hand)[j++] = d; else A(abl)[V(abl_n)++] = d; }
    V(hand_n) = j;
    for (i = 0; i < (u16)V(gesp_n); ++i) A(abl)[V(abl_n)++] = A(gesp)[i];
    V(gesp_n) = 0;
    for (t = 0; t < mal2; ++t) for (g = 0; g < (u16)V(g_n); ++g) giftwirkung(g);
    for (i = j = 0; i < (u16)V(h_n); ++i) {
        t = A(h_art)[i]; d = A(h_wert)[i]; --A(h_rest)[i]; ereignis(E_HILFT, t, d, A(h_rest)[i]); if (G_GUT[t] == 1) alle(d); else heile(d);
        if (A(h_rest)[i] > 0) { A(h_art)[j] = t; A(h_wert)[j] = d; A(h_rest)[j++] = A(h_rest)[i]; }
    }
    V(h_n) = j;
    raeume(); if (sieg()) return;
    gegnerzug(); wer = 0; if (V(phase) == P_ENDE) return; raeume(); if (sieg()) return;
    if (HAT(R_RUE_TRIFFT) && V(ruestung)) { alle(V(ruestung)); raeume(); if (sieg()) return; }
    if (V(gift)) { ereignis(E_GIFT_DU, V(gift), 0, 0); plus(&V(k_weh), V(gift)); plus(&A(o_weh)[A(g_slot)[0]], V(gift)); leben_weg(V(gift)); if (V(phase) == P_ENDE) return; }
    if (++V(uhr) % G_UHR == 0) { ereignis(E_UHR, V(uhr), 0, 0); stresse(1); }                 /* Zeit kostet: der Durchgang wird schwerer, je länger er dauert */
    if (V(q_n)) { V(rundenende) = 1; weiter(); return; }
    runde_neu();
}

/* ---------------------------------------------- Handlungen */
static u16 tausch(u16 a) {
    const Tausch *t; i16 n;
    if (a > 1) return 0;
    t = &TAUSCH[V(t_id) * 2 + a]; n = t->kn;
    if (t->gew == X_UPGRADE && !aufwertbar() || t->gew == X_ENTSORGEN && V(deck_n) < 2 || t->gew >= X_KOPIE && V(deck_n) >= DECKMAX) return 0;   /* bringt nichts: nicht erst bezahlen lassen */
    if (t->kost == X_LEBEN) { if (V(leben) <= n) return 0; V(leben) -= n; }
    else if (t->kost == X_BEUTE) { if (V(beute) < n) return 0; V(beute) -= n; }
    else stresse(n);
    n = t->gn; ++V(begeg);
    switch (t->gew) {
    case X_LEBEN: heile(n); break;
    case X_STRESS: stresse(-n); break;
    case X_BEUTE: V(beute) += n; break;
    case X_KARTE: lohn(AN_TAUSCH, n, 0); return 1;
    default: V(zweck) = t->gew == X_UPGRADE ? Z_UPGRADE : t->gew == X_ENTSORGEN ? Z_ENTSORGEN : Z_KOPIE; V(noch) = n; V(zurueck_zu) = P_TAUSCH; V(phase) = P_KARTE; return 1;
    }
    weiter(); return 1;
}
/* Zu Hause: kaufen, was man braucht, eins nach dem anderen. Was beim Aufbruch übrig ist, fließt ins Vorhaben. */
static u16 basis(u16 a) {
    i16 n;
    if (a >= 2) {
        a -= 2; if (a >= G_REGELN || A(ang_r)[a] < 0) return 0;
        n = A(ang_r)[a]; if (R_PREIS[n] > V(beute)) return 0;
        A(regel)[n] = 1; V(kauf) = n; A(ang_r)[a] = -1; A(ang_fest)[a] = 0; V(beute) -= R_PREIS[n];
        if (n == R_LEBEN_PLUS) { V(lebenmax) += WERT(R_LEBEN_PLUS); heile(WERT(R_LEBEN_PLUS)); }
        return 1;
    }
    n = a ? kost_ruhe() : kost_heil(); if (n <= 0 || n > V(beute)) return 0;
    V(beute) -= n; if (a) stresse(-abbaubar()); else heile(heilbar());
    return 1;
}
static void ins_vorhaben(void) {
    i16 n = V(beute); plus(&V(vorhaben), n); V(zuletzt_ein) = n; V(beute) = 0; ereignis(E_VORHABEN, n, V(vorhaben), 0);
    if (V(vorhaben) >= (i16)G_ZIEL[V(ziel)]) { V(sieg) = 1; V(phase) = P_ENDE; return; }
    V(phase) = P_BEHALTEN; V(beh_n) = 0; memset(A(behalten), 0, sizeof A(behalten));
}
static u16 platz(void) { return G_BEHALTEN + (HAT(R_PLATZ) ? WERT(R_PLATZ) : 0); }
u16 plaetze(void) { return platz(); }
void neu(u16 s1, u16 s2) {
    u16 i; memset(ZP, 0, sizeof(Zustand));
    A(saat)[0] = s1; A(saat)[1] = s2; A(rw)[0] = s1; A(rw)[1] = s2; A(rk)[0] = s2 ^ 0x5A5A; A(rk)[1] = s1 ^ 0x3C3C;
    for (i = 0; i < 4; ++i) { zufall_w(2); zufall_k(2); }
    V(leben) = V(lebenmax) = G_LEBEN_START; for (i = 0; i < 5; ++i) A(ang_r)[i] = -1;
    aufbruch(); V(phase) = P_ZIEL;
}
u16 darf_dazu(void) { return V(phase) == P_KAMPF && !V(dazu) && V(g_n) < PLAETZE && (!V(heimweg) || V(rueck) > 0 || V(w_da)); }
u16 darf_um(void) {
    u16 g; if (V(phase) != P_KAMPF && V(phase) != P_WEG) return 0;
    if (!V(heimweg)) return V(phase) == P_KAMPF || V(tiefe) > 0;
    if (V(phase) != P_KAMPF || V(rueck) > 0 || V(w_da)) return 0;
    for (g = 0; g < (u16)V(g_n); ++g) if (!G_FREI[A(g_art)[g]]) return 0;
    return 2;
}
u16 passt(u16 w) { return A(w_art)[w] != W_KAMPF || V(g_n) + groesse(A(w_id)[w]) <= PLAETZE; }
static void umkehren(void) {
    u16 i, j, n = V(tiefe) + (V(w_da) ? 0 : 1);
    for (i = j = 0; i < n; ++i) if (zufall_w(100) < G_RUECK) ++j;
    V(heimweg) = 1; V(rueck) = V(rueck_n) = j; V(r_tiefe) = n + 1; V(w_da) = 0; ereignis(E_UMKEHR, j, 0, 0);
    if (V(g_n)) V(phase) = P_KAMPF; else kreuzung();
}
u16 tu(u16 was, u16 a, u16 b) {
    u16 i, j;
#ifndef STUMM
    e_n = 0;
#endif
    if (was == T_UMKEHR) {
        i = darf_um(); if (!i) return 0; if (i == 1) { umkehren(); return 1; }
        V(g_n) = 0; memset(A(o_id), 0, sizeof A(o_id)); weiter(); return 1;                 /* Friedliches bleibt zurück */
    }
    switch (V(phase)) {
    case P_ZIEL: if (was != T_WAHL || a > 2) return 0; V(ziel) = a; lohn(AN_START, G_START_STUFE, 0); return 1;
    case P_KAMPF:
        if (was == T_DAZU) { if (!darf_dazu()) return 0; kreuzung(); return 1; }
        if (was == T_SPIEL) return spiele(a, b);
        if (was == T_FERTIG) { runde_ende(); return 1; }
        return 0;
    case P_WEG:
        if (was == T_NICHTS && V(g_n)) { V(phase) = P_KAMPF; return 1; }
        if (was != T_WAHL || a >= (u16)V(w_n) || !passt(a)) return 0;
        lasse_liegen(a); V(w_da) = 0; if (V(heimweg)) --V(rueck);
        if (V(g_n)) V(dazu) = 1;
        stresse(A(w_stress)[a]);
        if (A(w_art)[a] == W_TAUSCH) { V(t_id) = A(w_id)[a]; V(phase) = P_TAUSCH; return 1; }
        V(k_beute) = wegbeute(a); if (V(g_n)) { V(phase) = P_KAMPF; hinzu(A(w_id)[a]); } else kampf_los(A(w_id)[a]);
        return 1;
    case P_LOHN:
        if (was == T_NICHTS) { if (V(anlass) == AN_START) wege(); else weiter(); return 1; }
        if (was != T_WAHL || a >= (u16)V(b_n)) return 0;
        if (A(b_art)[a] == B_KARTE) { deck_dazu(A(b_k)[a], A(b_s)[a]); if (V(anlass) == AN_START) wege(); else weiter(); return 1; }
        V(zweck) = A(b_art)[a] == B_UPGRADE ? Z_UPGRADE : Z_ENTSORGEN; V(noch) = 1; V(zurueck_zu) = P_LOHN; V(phase) = P_KARTE; return 1;
    case P_KARTE:
        if (was == T_NICHTS) { if (V(zurueck_zu) == P_LOHN) V(phase) = P_LOHN; else weiter(); return 1; }
        if (was != T_KARTE || a >= (u16)V(deck_n)) return 0;
        if (V(zweck) == Z_UPGRADE) { if (A(deck_s)[a] >= 2) return 0; ++A(deck_s)[a]; }
        else if (V(zweck) == Z_ENTSORGEN) { if (V(deck_n) < 2) return 0; deck_weg(a); }
        else deck_dazu(A(deck_k)[a], A(deck_s)[a]);
        if (--V(noch) > 0) return 1;
        weiter(); return 1;
    case P_TAUSCH:
        if (was == T_NICHTS) { ++V(begeg); weiter(); return 1; }
        return was == T_WAHL ? tausch(a) : 0;
    case P_BASIS:
        if (was == T_FEST) { if (a >= G_REGELN || A(ang_r)[a] < 0) return 0; A(ang_fest)[a] ^= 1; return 1; }
        if (was == T_NICHTS) { ins_vorhaben(); return 1; }
        return was == T_WAHL ? basis(a) : 0;
    case P_BEHALTEN:
        if (was == T_KARTE) {
            if (a >= (u16)V(deck_n)) return 0;
            if (A(behalten)[a]) { A(behalten)[a] = 0; --V(beh_n); return 1; }
            if ((u16)V(beh_n) >= platz()) return 0;
            A(behalten)[a] = 1; ++V(beh_n); return 1;
        }
        if (was != T_FERTIG) return 0;
        for (i = j = 0; i < (u16)V(deck_n); ++i) if (A(behalten)[i]) { A(deck_k)[j] = A(deck_k)[i]; A(deck_s)[j] = A(deck_s)[i]; ++j; }
        V(deck_n) = j; memset(A(behalten), 0, sizeof A(behalten)); aufbruch(); wege(); return 1;
    }
    return 0;
}
