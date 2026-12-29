// Prüfstand für feste Decks. Liest Zeilen: name;k/s,k/s,…;regel,regel,…  und kämpft bei mehreren Stressstufen. sandkasten <kämpfe>
extern "C" {
#include "../kern/bot.h"
}
#include <cstdio>
#include <memory>
#include <iostream>
#include <sstream>
#include <thread>
#include <string>
#include <vector>
struct Ein { std::string name; std::vector<std::pair<int,int>> d; std::vector<int> r; std::string aus; };
static std::vector<int> stufen = {15, 30, 45, 60};
static void rechne(Ein &e, int n) {
    auto b = std::make_unique<Bot>(); auto z = std::make_unique<Zustand>(); ZP = z.get(); char t[200]; e.aus = e.name; e.aus.resize(26, ' ');
    for (int st : stufen) for (int rang : {1, 3}) {
        int sieg = 0; double weg = 0, run = 0, mx = 0;
        for (int i = 0; i < n; ++i) {
            srand(i * 7 + rang); bot_start(b.get(), 6, 5000 + i, 77); V(deck_n) = 0; for (auto &x : e.d) { A(deck_k)[V(deck_n)] = x.first; A(deck_s)[V(deck_n)++] = x.second; }
            for (int j = 0; V(deck_n) < G_DECK; ++j) { A(deck_k)[V(deck_n)] = j & 1; A(deck_s)[V(deck_n)++] = 0; }
            for (int x : e.r) { A(regel)[x] = 1; if (x == R_LEBEN_PLUS) V(lebenmax) += R_WERT[x], V(leben) += R_WERT[x]; } V(stress) = V(sockel) = st; int id; do id = rand() % KAMPFZAHL; while (KA_RANG[id] != rang);
            b->dpt = 30; int l = V(leben); kampf_los(id); while (V(phase) == P_KAMPF) bot_zug(b.get()); if (V(phase) != P_ENDE) ++sieg, weg += l - V(leben); run += V(runde); mx += V(maxrunde);
        }
        snprintf(t, 200, " %3d%%%5.0f%4.1fR", 100 * sieg / n, sieg ? weg / sieg : 0., run / n); e.aus += t; if (rang == 3) { snprintf(t, 200, "%5.0f |", mx / n); e.aus += t; }
    }
}
int main(int c, char **v) {
    std::vector<Ein> l; std::string z; int n = atoi(v[1]); if (c > 2) { stufen.clear(); for (int i = 2; i < c; ++i) stufen.push_back(atoi(v[i])); }
    while (std::getline(std::cin, z)) { Ein e; std::stringstream s(z); std::string d, r, x; std::getline(s, e.name, ';'); std::getline(s, d, ';'); std::getline(s, r, ';'); std::stringstream a(d), b(r); while (std::getline(a, x, ',')) e.d.push_back({atoi(x.c_str()), atoi(x.c_str() + x.find('/') + 1)}); while (std::getline(b, x, ',')) e.r.push_back(atoi(x.c_str())); l.push_back(e); }
    std::vector<std::thread> t; for (int k = 0; k < 4; ++k) t.emplace_back([&, k] { for (size_t i = k; i < l.size(); i += 4) rechne(l[i], n); }); for (auto &x : t) x.join();
    for (auto &e : l) puts(e.aus.c_str());
}
