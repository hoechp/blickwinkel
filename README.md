# Blickwinkel

Ein Roguelike-Kartenspiel fürs Handy: ein Regelkern, fünf Welten. Dieselbe Partie lässt sich jederzeit umschalten und sieht dann ganz anders aus:

- **Transparent:** die nackten Regeln, schlicht und neutral
- **Rot:** Abstieg in ein dunkles Gewölbe
- **Grün:** eine kleine Farm in Pixelgrafik
- **Gelb:** ein Handelshaus der Fuggerzeit, Verhandlung statt Kampf
- **Blau:** der ganz normale Alltag

Läuft im Browser, hoch und quer, installierbar und ohne Netz. Alles auf Deutsch.

## Bauen
```
python3 bau.py          # ergibt bau/deckbau.html (eine Datei) und bau/web (installierbar)
python3 test/alles.py   # alle Prüfungen
```
Gebraucht werden Python und clang mit wasm-ld, für die Prüfungen ein Chromium-Browser. Mehr in [LIESMICH.md](LIESMICH.md).

## Doku
- [KONZEPT.md](KONZEPT.md): Regeln, Welten, Entscheidungen
- [ARBEITSKONZEPT.md](ARBEITSKONZEPT.md): Ideenstand und Verworfenes
- [LIESMICH.md](LIESMICH.md): Technik, Aufbau, Erweitern

Just for fun entstanden, zusammen mit mehreren KIs: Code, Texte, Bilder und Klänge stammen größtenteils von ihnen.

## Lizenz
[0BSD](LICENSE): Mach damit, was du willst.
