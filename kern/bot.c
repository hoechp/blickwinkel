/* Spieler-KI: Suche über die Kartenfolgen einer Runde, Probekämpfe für Angebote, Probefahrten für die Umkehr. Nur ganze Zahlen (16tel). */
#include <string.h>
#define BOTTABELLE
#include "bot.h"
u16 bauart(void); u16 plaetze(void);
#ifndef PFAD
#define PFAD 14                  /* so viele Karten weit wird geplant */
#endif
#define TAB 1024
#define X16(n) ((i32)(n) * 16)
#define HAT(r) (A(regel)[r])
#define MIN(a, b) ((a) < (b) ? (a) : (b))
#define MAX(a, b) ((a) > (b) ? (a) : (b))
static FADEN Zustand kop[PFAD + 1], k_runde, k_probe, k_wahl, k_fahrt;
static FADEN u32 tab[TAB]; static FADEN u16 tabz[TAB], tabnr;
static FADEN i16 rest, tief, best_n; static FADEN i32 best; static FADEN unsigned char pfad[PFAD], bestpfad[PFAD];
static FADEN Bot *B;

static u32 wurf(void) { u32 x = B->r; x ^= x << 13; x ^= x >> 17; x ^= x << 5; return B->r = x; }
static u16 bis(u16 n) { return n ? (u16)((wurf() >> 8) % n) : 0; }
static u16 oft(i16 prozent) { return (i16)bis(100) < prozent; }

/* ---------------------------------------------- Bewertung einer Lage nach dem Zug der Gegner */
static i32 wert(void) {
    i32 v, druck = 0, summe = 0, l, gi, rd, an; u16 g, dpt = MAX(6, B->dpt); const BotArt *a = &B->a;
    if (V(phase) == P_ENDE) return -200000L;
    v = (i32)V(leben) * 16 * a->angst / 100 - (i32)a->stressw * V(stress) + 13L * V(beute);
    v += 5L * V(vorhaben);
    if (!V(g_n)) return v + X16(30);
    for (g = 0; g < PLAETZE; ++g) if (A(o_id)[g]) v -= X16(5);
    for (g = 0; g < (u16)V(h_n); ++g) v += 3L * A(h_wert)[g] * A(h_rest)[g];
    for (g = 0; g < (u16)V(g_n); ++g) {
        if (G_GUT[A(g_art)[g]]) continue;
        if (G_BAUT[A(g_art)[g]]) { v -= X16(12) + X16(A(g_leben)[g]) * 2 / 5; continue; }          /* unfertig: Was danach kommt, ist schon eingerechnet, sonst würde er nie fertig */
        l = X16(A(g_leben)[g]) + 8L * A(g_rue)[g]; gi = X16(A(g_gift)[g]) * (HAT(R_GIFT_ZWEI) ? 2 : 1);
        rd = 16 + l / dpt; if (rd > 64) rd = 64; l -= gi * rd / 16; if (l < 16) l = 16;
        if (V(phase) == P_KAMPF && G_MUSTER[G_MA[A(g_art)[g]] * 2].op == M_WERT) { v += 13L * (A(g_x)[g] + A(o_beute)[A(g_slot)[g]]) * (l <= X16(dpt) * (G_MN[A(g_art)[g]] - A(g_schritt)[g]) ? 13 : 3) / 16 - l / 40; continue; }   /* wird wertvoller: warten lohnt, solange er noch zu fassen ist */
        an = 16L * angriff(g, G_SCHNITT[A(g_art)[g]] / 8); summe += l; druck += an; v -= an * 35 / 100 + l / 20;
    }
    rd = summe / dpt;
    v -= druck * MIN(rd, 128) / 16 * 45 / 100 * a->angst / 100 + (i32)V(gift) * MIN(rd + 8, 128); rd = MIN(rd, 64);
    v += MIN(X16(20), (26L * V(staerke) + 16L * V(fester) + 48L * V(jede)) * rd / 16);   /* nie so viel wie ein Sieg (30), sonst lässt er den letzten Gegner stehen */
    if (V(dopp) > 1) v += MIN(128, dpt * 5);
    if (HAT(R_RUE_BLEIBT)) v += MIN(X16(V(ruestung)), druck * 3) * 6 / 10;
    if (V(energie) > 3) v += (HAT(R_ENERGIE_BLEIBT) ? 6L : 32L) * (V(energie) - 3);   /* Gespartes ist weniger wert als Getanes, sonst hortet er */
    return v;
}
static u32 schluessel(void) {
    u32 h = 0, m = 2166136261UL, x; u16 i;
    for (i = 0; i < (u16)V(hand_n); ++i) { x = (u32)(A(hand)[i] + 1) * 2654435761UL; h += x ^ (x >> 15); }
#define M_(n) m = (m ^ (u16)(n)) * 16777619UL;
    M_(V(energie)) M_(V(ruestung)) M_(V(dopp)) M_(V(staerke)) M_(V(leben)) M_(V(ene_n)) M_(V(karten)) M_(V(jede)) M_(V(fester)) M_(V(stress)) M_(V(beute))
    for (i = 0; i < (u16)V(g_n); ++i) { M_(A(g_leben)[i]) M_(A(g_rue)[i]) M_(A(g_gift)[i]) M_(A(g_art)[i]) } M_(V(q_n)) M_(V(h_n))
    return h ^ m;
}
static u16 neu_gesehen(void) {
    u32 s = schluessel(); u16 i = (u16)(s >> 7) & (TAB - 1), n = 0;
    while (tabz[i] == tabnr) { if (tab[i] == s) return 0; i = (i + 1) & (TAB - 1); if (++n > 40) return 1; }
    tabz[i] = tabnr; tab[i] = s; return 1;
}
static void suche(void) {
    Zustand *s = &kop[tief]; u16 h, g, i, k, d, e, zn; i32 v;
    if (rest-- <= 0) return;
    *s = *ZP;
    if (V(phase) == P_KAMPF && !B->blind) tu(T_FERTIG, 0, 0);
    v = wert(); if (B->a.rausch) v += (i32)bis(B->a.rausch * 16) - B->a.rausch * 8;
    if (v > best) { best = v; best_n = tief; memcpy(bestpfad, pfad, tief); }
    *ZP = *s; if (V(phase) != P_KAMPF || tief >= PFAD) return;
    for (h = 0; h < (u16)s->hand_n[0] && rest > 0; ++h) {
        if (!darf(h)) continue;
        d = s->hand[h]; k = s->deck_k[d];
        for (i = 0; i < h; ++i) { e = s->hand[i]; if (s->deck_k[e] == (i16)k && s->deck_s[e] == s->deck_s[d]) break; }
        if (i < h) continue;                                                 /* gleiche Karte schon versucht */
        zn = baubar(k) ? ZU_BAU + s->g_n[0] : zielt(k) ? s->g_n[0] : 1;
        for (g = 0; g < zn; ++g) {
            if (g >= ZU_BAU) { if (!G_BAUT[s->g_art[g - ZU_BAU]]) continue; }
            else if (!zielt(k)) { if (g) continue; }
            else if (g >= (u16)s->g_n[0] || !greifbar(g)) continue;
            else for (i = 0; i < g; ++i) if (s->g_art[i] == s->g_art[g] && s->g_leben[i] == s->g_leben[g] && s->g_gift[i] == s->g_gift[g] && s->g_rue[i] == s->g_rue[g] && s->g_schritt[i] == s->g_schritt[g]) break;
            if (zielt(k) && g < ZU_BAU && i < g) continue;
            if (tu(T_SPIEL, h, g) && (V(phase) != P_KAMPF || neu_gesehen())) { pfad[tief++] = (unsigned char)(h | g << 4); suche(); --tief; }
            *ZP = *s;
        }
    }
}
static void plane(i16 knoten) {
    k_runde = *ZP; A(rk)[0] = (i16)wurf(); A(rk)[1] = (i16)wurf();            /* der Bot kennt den kommenden Zufall nicht */
    if (!++tabnr) { memset(tabz, 0, sizeof tabz); tabnr = 1; }
    rest = knoten; tief = 0; best = -2000000L; best_n = 0; suche(); *ZP = k_runde;
    memcpy(B->plan, bestpfad, best_n); B->plan_n = best_n; B->plan_i = 0;
}
static u16 draussen(void);
/* eine Karte spielen oder die Runde beenden */
static void kampfzug(i16 knoten) {
    i16 hn; unsigned char p;
    if (B->plan_n < 0 && !V(karten) && !B->a.allein && draussen()) return;
    if (B->plan_n < 0) { B->blind = B->a.vergisst && oft(B->a.vergisst); plane(knoten); }
    if (B->plan_i >= B->plan_n) { B->dpt = (B->dpt * 4 + MAX(8, V(rundsch))) / 5; if (B->dpt > 2000) B->dpt = 2000; B->plan_n = -1; tu(T_FERTIG, 0, 0); return; }
    p = B->plan[B->plan_i++]; hn = V(hand_n);
    if (!tu(T_SPIEL, p & 15, p >> 4)) { B->plan_n = B->plan_i = 0; return; }
    if (V(phase) != P_KAMPF || V(hand_n) >= hn) B->plan_n = -1;               /* neue Karten: neu denken */
}
static void kampf_zu_ende(i16 knoten) {                                      /* bis nichts mehr offen ist, ohne Neues; Belohnungen zählen hier nicht */
    u16 n = 0; i16 a = B->a.allein; B->a.allein = 1; B->plan_n = -1;
    while (V(phase) != P_ENDE && V(g_n) && ++n < 1500) if (V(phase) == P_KAMPF) kampfzug(knoten); else tu(T_NICHTS, 0, 0);
    B->plan_n = -1; B->a.allein = a;
}

/* ---------------------------------------------- Probekämpfe: Wie gut ist dieses Deck? Gleiche Kämpfe und Würfel für jeden Vergleich */
static i32 probe(u32 saat, u16 laeufe) {
    u32 r0 = B->r; i16 d0 = B->dpt, l0, s0, st; i32 sum = 0, rl; u16 i, j, g, rang, id;
    k_probe = *ZP;
    for (i = 0; i < laeufe; ++i) {
        *ZP = k_probe; B->r = (saat ^ (i * 131071UL + 1)) | 1; for (j = 0; j < 4; ++j) wurf(); B->dpt = d0;
        rang = i % 3 == 0 ? 1 : i % 3 == 1 ? 2 : V(tiefe) > 2 || V(reise) > 1 ? 3 : 1;
        do id = bis(KAMPFZAHL); while (KA_RANG[id] != rang || KA_BES[id]);
        V(stress) = MIN(STRESSMAX, V(stress) + (i & 1 ? 9 : 3)); V(leben) = MAX(V(lebenmax) * 3 / 4, V(leben)); l0 = V(leben); s0 = V(stress);
        A(rk)[0] = (i16)wurf(); A(rk)[1] = (i16)wurf(); V(k_beute) = V(q_n) = V(h_n) = 0; kampf_los(id); kampf_zu_ende(B->a.probe); st = V(stress);
        if (V(phase) == P_ENDE) { rl = 0; for (g = 0; g < (u16)V(g_n); ++g) rl += 16L * A(g_leben)[g] / MAX(1, A(g_max)[g]); sum -= X16(l0) + 25 * MIN(rl, 32); }
        else sum += X16(V(leben) - l0) - 32L * (st - s0) - 6L * V(runde);
    }
    *ZP = k_probe; B->r = r0; B->dpt = d0; return sum / (i16)laeufe;
}
static i32 liebe(u16 k) { return B->a.familie && K_ART[k] == B->a.familie ? X16(B->a.famw) : 0; }
static u16 doppelt(const Zustand *e, u16 i) { u16 j; for (j = 0; j < i; ++j) if (e->deck_k[j] == e->deck_k[i] && e->deck_s[j] == e->deck_s[i]) return 1; return 0; }
static i16 wahl_karte(u16 zweck, u16 proben) {
    u16 i, n = V(deck_n), k; i16 b = -1; i32 bv = -2000000L, v; u32 s = wurf(); k_wahl = *ZP;
    for (i = 0; i < n; ++i) {
        k = k_wahl.deck_k[i]; if ((zweck == Z_UPGRADE && k_wahl.deck_s[i] >= 2) || doppelt(&k_wahl, i)) continue;
        if (proben) {
            if (zweck == Z_UPGRADE) ++A(deck_s)[i]; else if (zweck == Z_ENTSORGEN) { A(deck_k)[i] = A(deck_k)[n - 1]; A(deck_s)[i] = A(deck_s)[n - 1]; --V(deck_n); } else { A(deck_k)[n] = k; A(deck_s)[n] = A(deck_s)[i]; ++V(deck_n); }
            v = probe(s, B->a.laeufe) + (zweck == Z_ENTSORGEN ? -liebe(k) : liebe(k) / 2) + (zweck == Z_UPGRADE && k > 1 ? 16 : 0); *ZP = k_wahl;
        } else v = (zweck == Z_ENTSORGEN ? X16(k < 2 ? 5 - k_wahl.deck_s[i] : -3 * k_wahl.deck_s[i]) - liebe(k) : X16(k < 2 ? 0 : 2 + k_wahl.deck_s[i]) + liebe(k)) + bis(16);
        if (v > bv) bv = v, b = i;
    }
    return b;
}
static void nimm_karte(u16 proben) { i16 c = wahl_karte(V(zweck), proben); if (c < 0 || !tu(T_KARTE, c, 0)) tu(T_NICHTS, 0, 0); }
static void lohnwahl(void) {
    i16 i, b = -1; i32 bv = -2000000L, v; u32 s = wurf(); static FADEN Zustand e; u16 lieb = B->a.familie ? B->a.familie : bauart(); e = *ZP;
    for (i = -1; i < e.b_n[0]; ++i) {
        if (B->a.proben) {
            if (i >= 0) { tu(T_WAHL, i, 0); if (e.b_art[i] != B_KARTE) nimm_karte(0); }
            v = probe(s, B->a.laeufe) + (i >= 0 && e.b_art[i] == B_KARTE ? liebe(e.b_k[i]) + X16(B->a.sammelt) : 0) - (i < 0 ? 5 : 0); *ZP = e;
        } else if (i < 0) v = 0;
        else if (e.b_art[i] == B_KARTE) v = X16(1 + e.b_s[i] * 2 + (K_ART[e.b_k[i]] == lieb ? 2 : 0) + B->a.sammelt) + liebe(e.b_k[i]) + bis(32);
        else v = (e.b_art[i] == B_UPGRADE ? 40 : 24) + bis(32);
        if (v > bv) bv = v, b = i;
    }
    if (b < 0) tu(T_NICHTS, 0, 0); else tu(T_WAHL, b, 0);
}
/* ---------------------------------------------- Probefahrt: noch 'extra' Schritte hinaus, dann umkehren. Ergebnis: Tode in % */
static i16 fahrt(u16 extra, u16 n) {
    u32 r0 = B->r; i16 d0 = B->dpt; BotArt a0 = B->a; u16 i, j, ziel, um, tot = 0, schutz; k_fahrt = *ZP;
    B->a.proben = 0; B->a.knoten = a0.probe; B->a.umkehr = -1; B->a.tiefe = 999;
    for (i = 0; i < n; ++i) {
        *ZP = k_fahrt; B->r = (r0 * 31 + i * 1000003UL + 7) | 1; for (j = 0; j < 4; ++j) wurf(); B->dpt = d0; B->plan_n = -1;
        for (j = 0; j < 2; ++j) { A(rw)[j] = (i16)wurf(); A(rk)[j] = (i16)wurf(); }
        ziel = V(tiefe) + extra; um = 0;
        for (schutz = 0; V(phase) != P_ENDE && V(phase) != P_BASIS && schutz < 9000; ++schutz) {
            if (V(phase) == P_WEG && !um && (u16)V(tiefe) >= ziel) { um = 1; if (!V(heimweg)) tu(T_UMKEHR, 0, 0); }
            else bot_zug(B);
        }
        if (V(phase) == P_ENDE) ++tot;
    }
    *ZP = k_fahrt; B->r = r0; wurf(); B->dpt = d0; B->a = a0; B->plan_n = -1; return tot * 100 / n;
}
static void wegwahl(void) {
    static FADEN Zustand e; u16 i, j, rg; i16 b = 0, p0, p2, ant = (i32)V(leben) * 100 / V(lebenmax); i32 v, bv = -2000000L; u32 r0;
    if (V(w_n) == 1) { tu(T_WAHL, 0, 0); return; }
    if (V(tiefe) > 0 && B->a.umkehr >= 0) {
        if (V(tiefe) >= B->a.tiefe || (!B->a.proben && ant < B->a.umkehr)) { tu(T_UMKEHR, 0, 0); return; }
        if (B->a.proben && (V(tiefe) > 1 || ant < 60)) { p0 = fahrt(0, 10); p2 = fahrt(1, 10); if (p2 > B->a.mut && p2 >= p0) { tu(T_UMKEHR, 0, 0); return; } }
    }
    e = *ZP;
    for (i = 0; i < 3; ++i) {
        if (e.w_art[i] == W_TAUSCH) v = 32;
        else if (B->a.proben) {
            r0 = B->r; v = 0;
            for (j = 0; j < 3; ++j) { B->r = (r0 ^ (j * 7919UL + 1)) | 1; wurf(); wurf(); tu(T_WAHL, i, 0); A(rk)[0] = (i16)wurf(); A(rk)[1] = (i16)wurf(); kampf_zu_ende(B->a.probe); v += V(phase) == P_ENDE ? X16(-150) : X16(V(leben) - e.leben[0]) - 32L * (V(stress) - e.stress[0]) + (i32)B->a.gier * (V(beute) - e.beute[0]); *ZP = e; }
            B->r = r0; wurf(); v = v / 3 + 24 * KA_RANG[e.w_id[i]];
        } else { rg = KA_RANG[e.w_id[i]]; v = (i32)B->a.gier * e.w_beute[i] - X16((ant > 70 ? 5 : 10) * (i16)rg + (rg == 3 ? 12 : 0) + 2 * e.w_stress[i]) + bis(48); }
        if (v > bv) bv = v, b = i;
    }
    B->plan_n = -1; tu(T_WAHL, b, 0);
}
/* Was noch offen ist, in erwartetem Lebensverlust (16tel): Dauer mal Druck */
static i32 last(void) {
    i32 l = 0, d = 0; u16 g; for (g = 0; g < (u16)V(g_n); ++g) { if (G_GUT[A(g_art)[g]]) continue; if (!G_BAUT[A(g_art)[g]]) l += A(g_leben)[g] + A(g_rue)[g] / 2; d += angriff(g, G_SCHNITT[A(g_art)[g]] / 8); }
    return l * d * 8 / MAX(6, B->dpt);
}
/* Zu Beginn einer Runde: umkehren, heimgehen oder etwas dazunehmen? 1 = es ist etwas geschehen */
static u16 draussen(void) {
    static FADEN Zustand e; i16 ant = (i32)V(leben) * 100 / V(lebenmax), b = -1, um = darf_um(), x; u16 i, j; i32 v, w, bv, grenze = (i32)V(leben) * B->a.dazu / 100 * 16; u32 r0;
    if (B->a.umkehr >= 0 && um == 1 && ant < B->a.umkehr * 2 / 3) { tu(T_UMKEHR, 0, 0); return 1; }
    if (um == 2 && ant < 40) { tu(T_UMKEHR, 0, 0); return 1; }
    if (!B->a.dazu || !darf_dazu() || B->gefragt == V(uhr) + 1 || last() > grenze * 2 / 3) return 0;
    B->gefragt = V(uhr) + 1; tu(T_DAZU, 0, 0); if (V(phase) != P_WEG) return 1;
    if (V(tiefe) >= B->a.tiefe && !V(heimweg)) { tu(T_NICHTS, 0, 0); return 1; }
    e = *ZP; bv = grenze + 1;
    for (i = 0; i < (u16)e.w_n[0]; ++i) {
        if (!passt(i)) continue;
        if (e.w_art[i] == W_TAUSCH) v = grenze - 1; else { x = wegbeute(i); tu(T_WAHL, i, 0); v = last() - (i32)B->a.gier * x; if (last() > grenze) v = grenze + 2; *ZP = e; }
        if (v < bv) bv = v, b = i;
    }
    if (b >= 0 && B->a.proben && e.w_art[b] == W_KAMPF) {                     /* zusammen besser als nacheinander? */
        r0 = B->r; w = 0;
        for (j = 0; j < 9; ++j) {
            B->r = (r0 ^ (j / 3 * 7919UL + 1)) | 1; wurf(); wurf(); A(rk)[0] = (i16)wurf(); A(rk)[1] = (i16)wurf();
            if (j % 3 == 0) tu(T_WAHL, b, 0); else if (j % 3 == 1) tu(T_NICHTS, 0, 0); else { V(g_n) = V(q_n) = 0; memset(A(o_id), 0, sizeof A(o_id)); tu(T_WAHL, b, 0); }
            kampf_zu_ende(B->a.probe);
            v = V(phase) == P_ENDE ? X16(-150) : X16(V(leben) - e.leben[0]) - 32L * (V(stress) - e.stress[0]) + (i32)B->a.gier * (V(beute) - e.beute[0]);
            w += j % 3 ? -v : v; *ZP = e;
        }
        B->r = r0; wurf(); if (w < 0) b = -1;
    }
    B->plan_n = -1; if (b < 0) tu(T_NICHTS, 0, 0); else tu(T_WAHL, b, 0);
    return 1;
}
static void tauschwahl(void) {
    const Tausch *t = &TAUSCH[V(t_id) * 2]; u16 i; i16 b = -1; i32 k, g, bv = 0;
    for (i = 0; i < 2; ++i, ++t) {
        if (t->kost == X_LEBEN && V(leben) <= t->kn + 8) continue;
        k = t->kost == X_LEBEN ? t->kn * (V(leben) > 40 ? 13L : 22L) : t->kost == X_STRESS ? (i32)t->kn * B->a.stressw : t->kn * 13L;
        g = t->gew == X_LEBEN ? 16L * MIN(t->gn, V(lebenmax) - V(leben)) : t->gew == X_STRESS ? 29L * MIN(t->gn, V(stress) - V(sockel)) : t->gew == X_BEUTE ? t->gn * 13L : t->gew == X_UPGRADE ? 144 : t->gew == X_ENTSORGEN ? 64L * t->gn : t->gew == X_KARTE ? 80 + 48L * t->gn : 96;
        if (g - k > bv) bv = g - k, b = i;
    }
    if (b < 0 || !tu(T_WAHL, b, 0)) tu(T_NICHTS, 0, 0);
}
static void basiswahl(void) {                                                /* eins nach dem anderen kaufen, solange es mehr bringt als das Vorhaben */
    static FADEN Zustand e; i16 g, i, b = -1, x, l, m, rst = V(beute), ant = (i32)V(leben) * 100 / V(lebenmax); i32 v, bv = -20000000L; u32 s = wurf(); e = *ZP;
    for (i = -1; i < 2 + G_REGELN; ++i) {
        x = -1; if (i >= 2) x = e.ang_r[i - 2];
        if (!tu(i < 0 ? T_NICHTS : T_WAHL, i, 0)) { *ZP = e; continue; }
        g = V(sieg); m = V(vorhaben) - e.vorhaben[0]; if (i >= 0) m = V(beute); l = V(leben); 
        if (!B->a.proben) v = i < 0 ? 0 : i == 0 ? X16(ant < 50 ? 30 : ant < 75 ? 16 : 0) : i == 1 ? (i32)B->a.ruhew * (e.stress[0] - V(stress)) + 12L * (e.stress[0] - e.sockel[0]) : X16(14) + R_PREIS[x] * 3 / 2 + bis(64) - (ant < 35 ? 320 : 0);
        else v = probe(s, B->a.laeufe * 2) * 8 / 5 + 8L * l + (l < 30 ? 19L * (l - 30) : 0) + (i >= 0 ? (i32)B->a.ruhew * (e.stress[0] - V(stress)) : 0) + (i >= 2 ? X16(B->a.regelw) * MAX(1, 5 - e.reise[0]) / 4 : 0);
        *ZP = e; v += (i32)B->a.spart * m; if (g) v += 10000000L;
        if (x >= 0 && B->a.familie && (R_ART[x] >> B->a.familie & 1)) v += X16(B->a.famw) * 3 / 2;
        if (B->a.basis && (i == B->a.basis - 1 || (B->a.basis == 3 && i >= 2))) v += 100000L;
        if (v > bv) bv = v, b = i;
    }
    if (b < 0) for (i = 0; i < G_REGELN; ++i) if (e.ang_r[i] >= 0 && !e.ang_fest[i] && (R_PREIS[e.ang_r[i]] > rst || oft(50))) tu(T_FEST, i, 0);
    tu(b < 0 ? T_NICHTS : T_WAHL, b, 0);
}
static void behaltwahl(void) {
    static FADEN Zustand e; u16 q, i, j, m, p = plaetze(), n = V(deck_n); i16 b, w[8]; i32 v, bv; u32 s = wurf(); u16 k; e = *ZP; if (p > 8) p = 8;
    for (q = 0; q < p && q < n; ++q) {                                       /* Platz für Platz die Karte, die mit den schon gewählten am besten ist */
        b = -1; bv = -2000000L;
        for (i = 0; i < n; ++i) {
            for (j = 0; j < q; ++j) if (w[j] == (i16)i) break;
            if (j < q) continue;
            k = e.deck_k[i]; if (k < 2 && !e.deck_s[i]) continue;
            if (!B->a.proben) v = X16((k < 2 ? 0 : 6 - K_H[k]) + 2 * e.deck_s[i] + (K_ART[k] == (B->a.familie ? B->a.familie : bauart()) ? 2 : 0)) + liebe(k) + bis(16);
            else {
                w[q] = i; for (m = 0; m <= q; ++m) { A(deck_k)[m] = e.deck_k[w[m]]; A(deck_s)[m] = e.deck_s[w[m]]; }
                for (j = 0; m < G_DECK; ++j, ++m) { A(deck_k)[m] = j & 1; A(deck_s)[m] = 0; }
                V(deck_n) = m; v = probe(s, B->a.laeufe) + liebe(k); *ZP = e;
            }
            if (v > bv) bv = v, b = i;
        }
        if (b < 0) break;
        w[q] = b;
    }
    for (i = 0; i < q; ++i) tu(T_KARTE, w[i], 0);
    tu(T_FERTIG, 0, 0);
}
void bot_zug(Bot *b) {
    B = b;
    switch (V(phase)) {
    case P_ZIEL: tu(T_WAHL, b->a.ziel, 0); break;
    case P_KAMPF: kampfzug(b->a.knoten); break;
    case P_LOHN: lohnwahl(); break;
    case P_WEG: wegwahl(); break;
    case P_TAUSCH: tauschwahl(); break;
    case P_BASIS: basiswahl(); break;
    case P_BEHALTEN: behaltwahl(); break;
    case P_KARTE: nimm_karte(b->a.proben); break;
    }
}
void bot_runde(Bot *b) { i16 r = V(runde); do bot_zug(b); while (V(phase) == P_KAMPF && V(runde) == r); }
void bot_bis(Bot *b, u16 n) { u16 s = 0; while (V(phase) != P_ENDE && (u16)V(begeg) < n && ++s < 60000u) bot_zug(b); }
void bot_setze(Bot *b, const BotArt *a, u16 saat) { memset(b, 0, sizeof *b); b->a = *a; b->r = (u32)saat * 2654435761UL ^ 0x9E3779B9UL; if (!b->r) b->r = 1; B = b; wurf(); wurf(); b->dpt = 14; b->plan_n = -1; }
void bot_start(Bot *b, u16 art, u16 s1, u16 s2) { neu(s1, s2); bot_setze(b, &BOTS[art], s1 ^ s2 ^ (art * 257)); }
