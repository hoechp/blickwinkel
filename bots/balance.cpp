// Viele Partien je Bot, vier Threads. balance <partien> <saat> <Botnummer...>; Ausgabe: eine JSON-Zeile je Partie
// GIB='k31,r2': von Anfang an Karte 31 (Stufe 1) und Regel 2 besitzen (bots/gib.py)
extern "C" {
#include "../kern/bot.h"
}
#include <thread>
#include <mutex>
#include <atomic>
#include <vector>
#include <memory>
#include <string>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
static void gib(void) {
    for (const char *g = getenv("GIB"); g && *g; g = strchr(g, ',') ? strchr(g, ',') + 1 : nullptr) {
        int x = atoi(g + 1); if (*g == 'k') { A(deck_k)[V(deck_n)] = x; A(deck_s)[V(deck_n)++] = 1; } else { A(regel)[x] = 1; if (x == R_LEBEN_PLUS) V(lebenmax) += R_WERT[x], V(leben) += R_WERT[x]; }
    }
}
int main(int c, char **v) {
    int n = atoi(v[1]), saat = atoi(v[2]); std::mutex mx;
    for (int b = 3; b < c; ++b) {
        std::atomic<int> i{0}; std::vector<std::thread> t; int art = atoi(v[b]);
        for (int k = 0; k < 4; ++k) t.emplace_back([&] {
            auto z = std::make_unique<Zustand>(); auto bot = std::make_unique<Bot>(); ZP = z.get(); char bf[300];
            for (int p; (p = i++) < n;) {
                bot_start(bot.get(), art, (saat + p) & 0xffff, (saat + p) >> 16 ^ 0x1234); gib(); std::string kd, kurve, d, rg; int tt = 0, kl = 0, runden = 0, kn = 0, drin = 0;
                while (V(phase) != P_ENDE && V(begeg) < 600) {
                    int ph = V(phase), be = V(beute), rd = V(runde), id = V(k_id); if (ph == P_WEG) tt = std::max<int>(tt, V(tiefe)); if (ph == P_KAMPF && rd == 1 && !V(karten)) kl = V(k_leben);
                    if (ph == P_BASIS && !drin) { drin = 1; snprintf(bf, 300, "%s[%d,%d,%d,%d,%d,%d", kurve.empty() ? "" : ",", V(reise), tt, V(rueck_n), V(leben), V(stress), be); kurve += bf; tt = 0; }
                    bot_zug(bot.get());
                    if (ph == P_BASIS && V(phase) != P_BASIS) { drin = 0; { snprintf(bf, 300, ",%d,%d,%d]", V(kauf), V(leben), V(stress)); } kurve += bf; }
                    if (ph == P_KAMPF && V(phase) != P_KAMPF) { runden += rd; ++kn; snprintf(bf, 300, "%s[%d,%d,%d,%d]", kd.empty() ? "" : ",", id, rd, kl - V(leben), V(k_stress)); kd += bf; }
                }
                for (int q = 0; q < V(deck_n); ++q) d += (q ? ",[" : "[") + std::to_string(A(deck_k)[q]) + "," + std::to_string(A(deck_s)[q]) + "]";
                for (int q = 0; q < REGELZAHL; ++q) if (A(regel)[q]) rg += (rg.empty() ? "" : ",") + std::to_string(q);
                std::lock_guard<std::mutex> g(mx);
                printf("{\"bot\":%d,\"saat\":%d,\"reise\":%d,\"begeg\":%d,\"bosse\":%d,\"stress\":%d,\"tod\":%d,\"rueck\":%d,\"tiefe\":%d,\"maxrunde\":%d,\"runden\":%d,\"kaempfe\":%d,\"sieg\":%d,\"vorhaben\":%d,\"deck\":[%s],\"regeln\":[%s],\"kurve\":[%s],\"kd\":[%s]}\n", art, saat + p, V(reise), V(begeg), V(bosse), V(stress), V(k_id), V(rueck), V(tiefe), V(maxrunde), runden, V(kaempfe), V(sieg), V(vorhaben), d.c_str(), rg.c_str(), kurve.c_str(), kd.c_str());
            }
        });
        for (auto &x : t) x.join();
    }
}
