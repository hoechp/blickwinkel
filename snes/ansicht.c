/* Textansicht des Prototyps für den SNES: dieselben Fakten wie der Skin „Transparent“, 32 x 28 Zeichen, eine Liste und ein Textfeld. */
#include "../kern/kern.h"
#include "texte.h"
typedef unsigned char u8;
extern u16 bildnr, tasten, k_von, k_vb, k_nach, k_nb, k_len; extern u16 schirm[896]; extern u8 txt[256];
#pragma zpsym("bildnr")
#pragma zpsym("tasten")
#pragma zpsym("k_von")
#pragma zpsym("k_vb")
#pragma zpsym("k_nach")
#pragma zpsym("k_nb")
#pragma zpsym("k_len")
void __fastcall__ t_warte(u8 neu); void __fastcall__ t_hole(u16 nr); void t_kopie(void); extern u16 plaetze(void);
#define J_B 0x8000u
#define J_Y 0x4000u
#define J_SEL 0x2000u
#define J_START 0x1000u
#define J_HOCH 0x0800u
#define J_RUNTER 0x0400u
#define J_A 0x0080u
#define J_X 0x0040u
#define NORMAL 0x0000u
#define GEWAEHLT 0x0100u
#define BLASS 0x0800u
#define KARO 0x0C01u
#define ZLMAX 730
u8 zl[ZLMAX + 8]; u16 zn; i16 wert[8]; u8 wi; u8 weg_sicht, g_sicht;
u16 farbe, taste, cur, oben, n_it; u8 it_was[62], it_a[62], it_aus[62], ziel_modus, merk_phase, schau; u8 it_zahl[62];
u16 zuletzt[3], schritte, horcht;                                  /* für den Test: letzte Handlung und Zähler */
u8 v_art, v_da; i16 v_leben, v_stress;                     /* Vorschau „Runde beenden“: 1 geht weiter, 2 Sieg, 3 Tod */

/* ---- Text: alles entsteht in zl und wird dann umbrochen gezeichnet */
static void neu_(void) { zn = 0; wi = 0; }
static void c_(u8 c) { if (zn < ZLMAX) zl[zn++] = c; }
static void zahl_(i16 n) { u8 z[6], i = 0; u16 u; if (n < 0) { c_('-'); u = -n; } else u = n; do { z[i++] = '0' + u % 10; u /= 10; } while (u); while (i) c_(z[--i]); }
static void t_(u16 nr) {
    u8 i, c; t_hole(nr);
    for (i = 0; (c = txt[i]) != 0; ++i) {
        if (c == 1) zahl_(wert[wi++]);
        else if (c == 2) { c = txt[++i]; zahl_(weg_sicht ? (i16)stark(c) : angriff(g_sicht, c)); }
        else if (c == 3) { c = txt[++i]; zahl_(stark(c)); }
        else c_(c);
    }
}
static u16 druck(u8 x, u8 y, u8 breite, u8 zeilen) {       /* umbrochen; liefert die nächste freie Zeile */
    u16 p = 0, e, l; u16 *z; zl[zn] = 0;
    while (p < zn && zeilen) {
        l = 0; e = 0;
        while (p + l < zn && zl[p + l] != '\n' && l <= breite) { if (zl[p + l] == ' ') e = l; ++l; }
        if (l > breite) l = e ? e : breite;
        z = schirm + ((u16)y << 5) + x; for (e = 0; e < l; ++e) z[e] = farbe | zl[p + e];
        p += l; if (zl[p] == ' ' || zl[p] == '\n') ++p; ++y; --zeilen;
    }
    return y;
}
static void zeile1(u8 x, u8 y, u8 breite) {                /* eine Zeile, abgeschnitten */
    u16 *z = schirm + ((u16)y << 5) + x; u8 i; for (i = 0; i < breite; ++i) z[i] = farbe | (i < zn ? (i == breite - 1 && zn > breite ? '.' : zl[i]) : ' ');
}
static void strich(u8 y) { u16 *z = schirm + ((u16)y << 5) + 1; u8 i; for (i = 0; i < 30; ++i) z[i] = NORMAL | 0x13; }
static void leer(void) {
    u16 *z = schirm; u8 x, y; for (y = 0; y < 28; ++y) for (x = 0; x < 32; ++x) *z++ = y == 0 || y == 27 || x == 0 || x == 31 ? KARO : NORMAL | ' ';
}
/* ---- Kopie des Zustands: für Vorschau (WRAM $7E:4000) und Spielstand ($30:6000) */
static void kopie(u16 von, u16 vb, u16 nach, u16 nb, u16 n) { k_von = von; k_vb = vb; k_nach = nach; k_nb = nb; k_len = n; t_kopie(); }
#define ZG ((sizeof(Zustand) + 1) & ~1)
static void sichern(void) { kopie((u16)&Zs, 0x7E, 0x4000, 0x7E, ZG); }
static void holen(void) { kopie(0x4000, 0x7E, (u16)&Zs, 0x7E, ZG); }
u16 sk[4];
static u16 pruefsumme(void) { u16 *p = (u16 *)&Zs, i, s = 0x1234; for (i = 0; i < sizeof(Zustand) / 2; ++i) s = s * 3 + p[i]; return s; }
static void speichern(void) { sk[0] = 0x5444; sk[1] = STAND; sk[2] = pruefsumme(); kopie((u16)&Zs, 0x7E, 0x6010, 0x30, ZG); kopie((u16)sk, 0x7E, 0x6000, 0x30, 8); }
static u16 laden(void) { kopie(0x6000, 0x30, (u16)sk, 0x7E, 8); if (sk[0] != 0x5444 || sk[1] != STAND) return 0; kopie(0x6010, 0x30, (u16)&Zs, 0x7E, ZG); return sk[2] == pruefsumme() && V(phase) >= P_LOHN && V(phase) < P_ENDE; }

static void kartenzeile(u16 d) { t_(TX_KL0 + A(deck_k)[d] * 3 + A(deck_s)[d]); }
static void it(u8 was, u8 a, u8 aus) { it_was[n_it] = was; it_a[n_it] = a; it_aus[n_it] = aus; it_zahl[n_it] = 1; ++n_it; }
static void deckliste(u8 was) {                            /* gleiche Karten nur einmal */
    u16 i; u8 j;
    for (i = 0; i < V(deck_n); ++i) {
        for (j = 0; j < n_it; ++j) if (it_was[j] == was && A(deck_k)[it_a[j]] == A(deck_k)[i] && A(deck_s)[it_a[j]] == A(deck_s)[i]) break;
        if (j < n_it) ++it_zahl[j]; else it(was, i, V(phase) == P_KARTE && V(zweck) == Z_UPGRADE && A(deck_s)[i] >= 2);
    }
}
static void eintraege(void) {
    u16 i; n_it = 0;
    switch (V(phase)) {
    case P_KAMPF: for (i = 0; i < V(hand_n); ++i) it(T_SPIEL, i, !darf(i)); it(T_FERTIG, 0, 0); break;
    case P_WEG: for (i = 0; i < V(w_n); ++i) it(T_WAHL, i, 0); break;
    case P_LOHN: for (i = 0; i < V(b_n); ++i) it(T_WAHL, i, 0); it(T_NICHTS, 0, 0); break;
    case P_KARTE: deckliste(T_KARTE); it(T_NICHTS, 0, 0); break;
    case P_TAUSCH: it(T_WAHL, 0, 0); it(T_WAHL, 1, 0); it(T_NICHTS, 0, 0); break;
    case P_BASIS: it(T_WAHL, 0, 0); it(T_WAHL, 1, 0); for (i = 0; i < G_REGELN; ++i) if (A(ang_r)[i] >= 0) it(T_WAHL, i + 2, R_PREIS[A(ang_r)[i]] > V(beute)); break;
    case P_BEHALTEN: for (i = 0; i < V(deck_n); ++i) it(T_KARTE, i, 0); it(T_FERTIG, 0, 0); break;
    default: it(0, 0, 0);
    }
    if (cur >= n_it) cur = n_it - 1;
}
static void eintrag(u8 i) {                                /* kurzer Text eines Eintrags nach zl */
    u8 was = it_was[i], a = it_a[i]; neu_();
    switch (V(phase)) {
    case P_KAMPF: if (was == T_SPIEL) kartenzeile(A(hand)[a]); else { t_(TX_ENDE); c_(','); c_(' '); wi = 0; wert[0] = v_leben; wert[1] = v_stress; t_(v_art == 3 ? TX_TOT : v_art == 2 ? TX_SIEG : TX_EDANN); if (v_stress > 0 && v_art == 1) { wi = 1; t_(TX_ESTR); } } break;
    case P_WEG: if (A(w_art)[a] == W_KAMPF) { t_(TX_KAMPF); t_(TX_RA0 + KA_RANG[A(w_id)[a]]); wert[0] = A(w_beute)[a]; t_(TX_WBEUTE); } else t_(A(w_art)[a] == W_TAUSCH ? TX_TAUSCH : TX_UMK); break;
    case P_LOHN: if (was == T_NICHTS) t_(TX_NICHTS); else if (A(b_art)[a] == B_KARTE) t_(TX_KL0 + A(b_k)[a] * 3 + A(b_s)[a]); else t_(A(b_art)[a] == B_UPGRADE ? TX_VERB : TX_ENTS); break;
    case P_KARTE: if (was == T_NICHTS) t_(TX_ZURUECK); else { if (it_zahl[i] > 1) { zahl_(it_zahl[i]); c_('x'); c_(' '); } kartenzeile(a); } break;
    case P_TAUSCH: t_(was == T_NICHTS ? TX_ABLEHNEN : TX_TA0 + V(t_id) * 2 + a); break;
    case P_BASIS: if (a < 2) t_(a ? TX_ABBAU : TX_HEILEN); else { a = a - 2; if (A(ang_fest)[a]) c_(0x11); wert[0] = R_PREIS[A(ang_r)[a]]; t_(TX_PREIS); t_(TX_RG0 + A(ang_r)[a]); } break;
    case P_BEHALTEN: if (was == T_FERTIG) t_(TX_AUF); else { c_(A(behalten)[a] ? 0x11 : 0x12); c_(' '); kartenzeile(a); } break;
    default: t_(TX_NEU);
    }
}
static void gegnertext(u8 art) {                           /* Name, Leben, ganzes Muster, Eigenheiten (Werte beim gesetzten Stress) */
    u8 j; t_(TX_GN0 + art); wi = 0; wert[0] = stark(G_LEBEN[art]); t_(TX_LEBENP);
    for (j = 0; j < G_MN[art]; ++j) { if (j) t_(TX_PFEIL); t_(TX_GS0 + G_MA[art] + j); }
    j = zn; c_(';'); c_(' '); t_(TX_GE0 + art); if (zl[zn - 1] == ' ') zn -= 2;
}
static void jetzt_text(u8 h_, u8 k, u8 s) {                 /* wirkliche Werte, wo sie vom Aufdruck abweichen oder erst jetzt feststehen */
    u8 j, da = 0; u16 op; const Wirkung *w = &K_W[k * WJE]; jetzt(h_, 0);
    for (j = 0; j < WJE + 4; ++j) {
        u16 tx = 0; i16 v;
        if (j < WJE) {
            op = w[j].op; v = jetzt_w[j]; if (!op) continue;
            if (op == W_SCH || op == W_SCHA || op == W_RUE) { if (v != w[j].n[s] || (!j && (w[1].op == W_SCH_STR || w[1].op == W_RUE_STR))) tx = op == W_RUE ? TX_JRUE : TX_JSCH; }
            else if (op <= W_SCH_DECK) tx = TX_JSCH; else if (op == W_RUE_GIFT) { if (V(g_n) == 1) tx = TX_JRUE; } else if (op <= W_RUE_GIFT) tx = TX_JRUE; else if (op == W_RUE_MAL) tx = TX_JRUM;
        } else { v = jetzt_z[j - WJE]; if (v) tx = TX_JZ0 + j - WJE; }
        if (tx) { if (da) { c_(','); c_(' '); } else t_(TX_JETZT); da = 1; wi = 0; wert[0] = v; t_(tx); }
    }
    if (da) c_('\n');
}
static void einzelheiten(u8 y, u8 zeilen) {                /* Textfeld unter der Liste */
    u8 a = it_a[cur], was = it_was[cur], j; i16 alt; neu_(); farbe = NORMAL;
    switch (V(phase)) {
    case P_KAMPF: if (was == T_SPIEL) { u8 k = A(deck_k)[A(hand)[a]], s = A(deck_s)[A(hand)[a]]; jetzt_text(a, k, s); t_(TX_KD0 + k * 3 + s); } else { if (V(runde) >= G_GEDULD) { t_(TX_GEDULD); c_('\n'); } wi = 0; wert[0] = V(k_weh); t_(TX_WEH); alt = kampfstress(); if (alt < V(sockel) - V(stress)) alt = V(sockel) - V(stress); if (alt >= 0) c_('+'); zahl_(alt); c_('\n'); t_(TX_TASTEN); } break;
    case P_WEG:
        alt = V(stress); if (A(w_art)[a] != W_UMKEHR) { wert[0] = A(w_stress)[a]; t_(TX_STRESSP); }
        if (A(w_art)[a] == W_KAMPF) {
            c_('\n'); V(stress) += A(w_stress)[a]; weg_sicht = 1;
            for (j = 0; j < 4 && KA_G[A(w_id)[a] * 4 + j] >= 0; ++j) { gegnertext(KA_G[A(w_id)[a] * 4 + j]); y = druck(1, y, 30, 26 - y); neu_(); }
            weg_sicht = 0; V(stress) = alt;
        } else if (A(w_art)[a] == W_TAUSCH) { c_('\n'); t_(TX_TA0 + A(w_id)[a] * 2); c_('\n'); t_(TX_TA0 + A(w_id)[a] * 2 + 1); }
        else { t_(TX_BIS); if (V(tiefe) < 13) t_(TX_RV0 + V(tiefe)); else { wert[0] = V(tiefe); wi = 0; t_(TX_ETWA); } c_('\n'); t_(TX_RR0); for (j = V(tiefe) > LINKSMAX ? LINKSMAX : V(tiefe); j; --j) { zahl_(j); c_(' '); t_(A(links)[j - 1] >= L_TAUSCH ? TX_TAUSCHK : TX_RA0 + KA_RANG[A(links)[j - 1]]); if (j > 1) { c_(','); c_(' '); } } }
        break;
    case P_LOHN: if (was == T_WAHL && A(b_art)[a] == B_KARTE) t_(TX_KD0 + A(b_k)[a] * 3 + A(b_s)[a]); else t_(TX_TASTEN2); break;
    case P_KARTE: if (was == T_KARTE) { j = A(deck_s)[a]; if (V(zweck) == Z_UPGRADE) { if (j >= 2) t_(TX_HOECHST); else { t_(TX_DANN); ++j; } } if (j < 3) t_(TX_KD0 + A(deck_k)[a] * 3 + j); } break;
    case P_TAUSCH: if (was == T_WAHL) { t_(TX_TA0 + V(t_id) * 2 + a); c_('\n'); } t_(TX_TASTEN2); break;
    case P_BASIS:
        if (a >= 2) { t_(TX_RG0 + A(ang_r)[a - 2]); c_('\n'); }
        if (it_aus[cur]) { wert[0] = R_PREIS[A(ang_r)[a - 2]] - V(beute); wi = 0; t_(TX_FEHLT); } else { sichern(); tu(T_WAHL, a, 0); wert[0] = V(leben); wert[1] = V(lebenmax); wert[2] = V(stress); holen(); wi = 0; t_(TX_DANACH); }
        t_(TX_BHINW); if (a >= 2) t_(TX_YLEG); else t_(TX_TASTENB); break;
    case P_BEHALTEN: if (was == T_KARTE) t_(TX_KD0 + A(deck_k)[a] * 3 + A(deck_s)[a]); break;
    }
    druck(1, y, 30, zeilen);
}
static void kopf(void) {
    farbe = NORMAL; neu_(); wert[0] = V(leben); wert[1] = V(lebenmax); wert[2] = V(stress); wert[3] = V(sockel); t_(TX_KOPF1); zeile1(1, 1, 30); neu_(); wert[0] = V(begeg); t_(TX_KOPF0); zeile1(1, 3, 30);
    neu_(); wert[0] = V(reise); wert[1] = V(rueck) > 0 ? V(rueck) : V(tiefe); wert[2] = V(beute); t_(V(rueck) > 0 ? TX_KOPF3 : TX_KOPF2); zeile1(1, 2, 30); strich(4);
}
static void liste(u8 y, u8 hoehe) {
    u8 i, k; if (cur < oben) oben = cur; if (cur >= oben + hoehe) oben = cur - hoehe + 1; if (oben + hoehe > n_it) oben = n_it > hoehe ? n_it - hoehe : 0;
    for (i = 0; i < hoehe && oben + i < n_it; ++i) {
        k = oben + i; eintrag(k); farbe = k == cur && !ziel_modus ? GEWAEHLT : it_aus[k] ? BLASS : NORMAL; zeile1(1, y + i, 30);
        if (farbe == GEWAEHLT) schirm[(u16)(y + i) << 5] = GEWAEHLT | ' ';
        if ((i == 0 && oben) || (i == hoehe - 1 && oben + hoehe < n_it)) schirm[((u16)(y + i) << 5) + 31] = NORMAL | (i ? 'v' : '^');
    }
    farbe = NORMAL;
}
static u8 ziel;
static void kampfbild(void) {
    u8 i, y = 5, h;
    for (i = 0; i < V(g_n); ++i) {
        g_sicht = i; farbe = ziel_modus && i == ziel ? GEWAEHLT : NORMAL; neu_(); wert[0] = i + 1; wert[1] = A(g_leben)[i]; wert[2] = A(g_max)[i]; wert[3] = A(g_rue)[i]; wert[4] = A(g_gift)[i]; t_(TX_GZ); t_(TX_GN0 + A(g_art)[i]); zeile1(1, y++, 30);
        neu_(); c_(0x10); c_(' '); t_(TX_GS0 + G_MA[A(g_art)[i]] + A(g_schritt)[i]); zeile1(1, y++, 30); if (V(g_n) <= 2) ++y;
    }
    farbe = NORMAL; strich(y++); neu_(); wert[0] = V(energie); wert[1] = V(ruestung); wert[2] = V(gift); t_(TX_DU); zeile1(1, y++, 30);
    neu_(); wert[0] = V(runde); wert[1] = V(zieh_n); wert[2] = V(abl_n) + V(gesp_n); t_(TX_RUNDE); zeile1(1, y++, 30);
    neu_(); if (V(staerke)) { wi = 0; wert[0] = V(staerke); t_(TX_BONUS1); } if (V(dopp) > 1) { wi = 0; wert[0] = V(dopp); t_(TX_BONUS2); } if (V(fester)) { wi = 0; wert[0] = V(fester); t_(TX_BONUS3); } if (V(jede)) { wi = 0; wert[0] = V(jede); t_(TX_BONUS4); }
    if (zn) zeile1(1, y++, 30); strich(y++);
    h = 22 - y; if (h > n_it) h = n_it; if (h < 3) h = 3; liste(y, h); y += h; strich(y++);
    if (ziel_modus) {
        neu_(); t_(TX_ZIEL); c_('\n'); wi = 0; h = V(g_n); sichern(); tu(T_SPIEL, it_a[cur], ziel);     /* Vorschau auf der Kopie */
        if (V(phase) != P_KAMPF || V(g_n) < h) t_(TX_BESIEGT); else { wert[0] = A(g_leben)[ziel]; wert[1] = A(g_rue)[ziel]; wert[2] = A(g_gift)[ziel]; t_(TX_TREFF); }
        holen(); druck(1, y, 30, 27 - y);
    } else einzelheiten(y, 27 - y);
}
static void vorschau(void) {                               /* was brächte „Runde beenden“ */
    i16 l = V(leben), s = V(stress); sichern(); tu(T_FERTIG, 0, 0); v_leben = V(leben) - l; v_stress = V(stress) - s; v_art = V(phase) == P_ENDE ? 3 : V(phase) != P_KAMPF ? 2 : 1; holen();
}
static u16 titel(u8 p) {
    switch (p) { case P_LOHN: return V(anlass) == AN_START ? TX_START : TX_LOHN; case P_WEG: return V(rueck) > 0 ? TX_RWEG : TX_WEG; case P_KARTE: return V(zweck) == Z_UPGRADE ? TX_WVERB : V(zweck) == Z_ENTSORGEN ? TX_WENTS : TX_WKOP; case P_TAUSCH: return TX_TAUSCH; case P_BASIS: return TX_BASIS; case P_BEHALTEN: return TX_BEH; }
    return TX_ENDET;
}
static void zeige(void) {
    u8 p = V(phase), h, y; leer(); kopf();
    if (p == P_KAMPF) { kampfbild(); return; }
    neu_(); if (p == P_BEHALTEN) { wert[0] = plaetze(); wert[1] = V(beh_n); } else { wert[0] = V(rueck); wert[1] = V(rueck_n); wert[2] = V(r_tiefe); } t_(titel(p)); zeile1(1, 5, 30); strich(6);
    if (p == P_ENDE) {
        neu_(); wert[0] = V(begeg); wert[1] = V(reise); wert[2] = V(bosse); wert[3] = V(maxrunde); wert[4] = V(stress); wert[5] = A(saat)[0]; wert[6] = A(saat)[1]; t_(TX_E1);
        for (h = 0; h < 4 && KA_G[V(k_id) * 4 + h] >= 0; ++h) { if (h) { c_(','); c_(' '); } t_(TX_GN0 + KA_G[V(k_id) * 4 + h]); } y = druck(1, 7, 30, 12); strich(y); liste(y + 1, 1); return;
    }
    h = p == P_KARTE || p == P_BEHALTEN ? 14 : 6; if (h > n_it) h = n_it; liste(7, h); y = 7 + h; strich(y++); einzelheiten(y, 27 - y);
}
/* ---- Eingabe */
static u16 lies(void) {                                    /* wartet auf eine neue Taste; hoch und runter wiederholen sich */
    static u16 alt; static u8 halt; u16 t, n;
    horcht = 1;
    for (;;) { t_warte(0); t = tasten; n = t & ~alt; if (t && t == alt) { if (++halt > 18) { halt = 14; n = t & (J_HOCH | J_RUNTER); } } else halt = 0; alt = t; if (n) { horcht = 0; return n; } }
}
static void bild(void) { t_warte(1); }
static void blaettern(u8 art) {                            /* 1 Deck und Dauerregeln, 2 Gegner, 3 Regeln */
    u8 s = 0, y, i, n; u16 z;
    for (;;) {
        leer(); farbe = NORMAL; y = 1;
        if (art == 3) { neu_(); for (i = 0; i < 3; ++i) t_(TX_AL0 + s * 3 + i); druck(1, 1, 30, 25); n = 2; }
        else if (art == 2) { for (i = 0; i < V(g_n) && y < 25; ++i) { neu_(); gegnertext(A(g_art)[i]); y = druck(1, y, 30, 26 - y) + 1; } n = 1; }
        else {
            z = n_it; n_it = 0; i = V(phase); deckliste(T_KARTE); n = 1 + (n_it + 21) / 22;
            if (s < n - 1) { neu_(); wert[0] = V(deck_n); t_(TX_DECK); y = druck(1, y, 30, 1); strich(y++); for (i = s * 22; i < n_it && i < s * 22 + 22; ++i) { neu_(); zahl_(it_zahl[i]); c_('x'); c_(' '); kartenzeile(it_a[i]); zeile1(1, y++, 30); } }
            else { neu_(); t_(TX_EIGEN); y = druck(1, y, 30, 1); strich(y++); neu_(); for (i = 0; i < REGELZAHL; ++i) if (A(regel)[i]) { c_(0xB7); c_(' '); t_(TX_RG0 + i); c_('\n'); y = druck(1, y, 30, 26 - y); neu_(); } }
            n_it = z;
        }
        neu_(); zahl_(s + 1); c_('/'); zahl_(n); c_(' '); c_(' '); t_(TX_ZU); farbe = BLASS; zeile1(1, 26, 30); bild();
        z = lies(); if (z & (J_B | J_START | J_SEL | J_X | J_Y)) break; if (z & J_HOCH) { if (s) --s; } else if (++s >= n) { if (z & J_A) break; s = n - 1; }
    }
    eintraege();
}
static u16 handle(u16 was, u16 a, u16 b) {
    if (!tu(was, a, b)) return 0; zuletzt[0] = was; zuletzt[1] = a; zuletzt[2] = b; ++schritte;
    if (V(phase) != merk_phase) { cur = 0; oben = 0; merk_phase = V(phase); }
    if (was == T_FERTIG) cur = 0; eintraege(); ziel_modus = 0;
    if (V(phase) == P_KAMPF) { for (a = 0; a < n_it && it_aus[a]; ++a); if (a == n_it - 1) cur = a; vorschau(); }   /* nichts mehr spielbar: gleich auf „Runde beenden“ */
    speichern(); return 1;
}
static void beginn(void) {
    u8 da = laden(), n, w = 0;
    for (;;) {
        leer(); farbe = NORMAL; neu_(); t_(TX_TITEL); druck(1, 3, 30, 1); strich(4); neu_(); t_(TX_TITEL2); druck(1, 5, 30, 3); n = 0; it_was[0] = 0;
        if (da) it_a[n++] = 0; it_a[n++] = 1; it_a[n++] = 2;
        { u8 i; for (i = 0; i < n; ++i) { neu_(); t_(it_a[i] == 0 ? TX_WEITER : it_a[i] == 1 ? TX_NEU : TX_ANL); farbe = i == w ? GEWAEHLT : NORMAL; zeile1(1, 10 + i, 30); } }
        farbe = NORMAL; neu_(); t_(TX_TASTEN); druck(1, 22, 30, 4); bild(); taste = lies();
        if (taste & J_HOCH) { if (w) --w; } else if (taste & J_RUNTER) { if (w + 1 < n) ++w; }
        else if (taste & (J_A | J_START)) { u8 x = it_a[w]; if (x == 2) { blaettern(3); continue; } if (x == 1) neu(bildnr, bildnr * 31 + 7); break; }
    }
    merk_phase = V(phase); cur = oben = 0; ziel_modus = 0; eintraege(); if (V(phase) == P_KAMPF) vorschau(); speichern();
}
void haupt(void) {
    beginn();
    for (;;) {
        zeige(); bild(); taste = lies();
        if (V(phase) == P_ENDE) { if (taste & (J_A | J_START)) beginn(); else if (taste & J_Y) blaettern(1); continue; }
        if (taste & J_SEL) { blaettern(3); continue; }
        if (ziel_modus) {
            if (taste & J_HOCH) { if (ziel) --ziel; } else if (taste & J_RUNTER) { if (ziel + 1 < V(g_n)) ++ziel; } else if (taste & J_B) ziel_modus = 0; else if (taste & J_A) handle(T_SPIEL, it_a[cur], ziel);
            continue;
        }
        if (taste & J_HOCH) cur = cur ? cur - 1 : n_it - 1;
        else if (taste & J_RUNTER) cur = cur + 1 < n_it ? cur + 1 : 0;
        else if (taste & J_START) { if (V(phase) == P_KAMPF || V(phase) == P_BEHALTEN) handle(T_FERTIG, 0, 0); }
        else if (taste & J_X) { if (V(phase) == P_KAMPF) blaettern(2); else blaettern(1); }
        else if (taste & J_Y) { if (V(phase) == P_BASIS && it_a[cur] >= 2) handle(T_FEST, it_a[cur] - 2, 0); else blaettern(1); }
        else if (taste & J_A) {
            if (it_aus[cur]) continue;
            if (it_was[cur] == T_SPIEL && V(g_n) > 1 && zielt(A(deck_k)[A(hand)[it_a[cur]]])) { ziel_modus = 1; ziel = 0; } else handle(it_was[cur], it_a[cur], 0);
        }
    }
}
