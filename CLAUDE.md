# Blickwinkel: Arbeitsregeln

Zuerst lesen: `ARBEITSKONZEPT.md` (Ideenstand, Verworfenes), dann nach Bedarf `KONZEPT.md` (Regeln, Entscheidungen, offene Fragen unter „Zur Besprechung“) und `LIESMICH.md` (Technik). Nach jeder Klärung sofort nachführen, kurz halten. Falls vorhanden, gilt zusätzlich `CLAUDE.local.md` (nicht im Repo).

## Leitplanken
- Ein Regelkern, in fünf Welten verschieden erzählt. Keine eigenen Regeln je Welt, keine festen Drehbücher. Jede Regel zuerst neutral (Transparent) formulieren, dann in allen Farben prüfen.
- Karten gibt es nur in Rot. Gelb, Grün und Blau wirken nirgends wie Kampf; Abschlüsse werden kurz gefeiert.
- Nichts schwebt, Dinge behalten ihren Platz. Lieber von Hand gemacht als pauschale Sonderregeln.
- Grenzen: keine Kinder als Opfer, nichts Sexuelles, Suizid nie als Handlung oder Ausweg. In Blau heißt leer nur „für heute ist Schluss“: keine Schuldzuweisung, kein Lob der Überarbeitung, in Bildern keine Gleise, Messer, Tabletten, Alkohol oder Höhen. Keine echten Wappen, keine Ähnlichkeit mit wirklichen Personen, nichts aus anderen Spielen übernommen.

## Arbeiten
- Es gibt nur eine Version: Zweig `main`. Keine Vorschau- oder Nebenversionen.
- `python3 bau.py`, einzelne Prüfung `python3 test/<name>.py`, alles `python3 test/alles.py`, ausrollen `python3 veroeffentliche.py`. Während der Prüfungen nicht neu bauen und nichts anderes im Browser aufnehmen, sonst fallen sie wegen Last durch.
- Neue Bedienwege immer mit echten Fingertipps im Browser prüfen (`test/bau.py`, `klappen.py`), Bilder in hoch und quer ansehen. Reine Regelprüfungen haben schon Fehler übersehen.
- Konstanten des Kerns kommen aus `kern/kern.h` von selbst in die Oberfläche. Ausrollen mit geänderten Regeln oder Werten kann eine laufende Partie betreffen: vorher sagen.
- Dieses Repo ist öffentlich: keine Zugangsdaten, Rechnernamen, privaten Pfade oder Angaben über Personen; Privates gehört in `lokal.json` und `CLAUDE.local.md`.
