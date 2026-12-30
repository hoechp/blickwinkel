# Blickwinkel: Technik

Was das Spiel sein soll, steht in `KONZEPT.md`, der aktuelle Ideenstand in `ARBEITSKONZEPT.md`. PK ist der Product Owner. Hier: wie es gebaut ist und wie man es erweitert.

| Ort | Inhalt |
|---|---|
| `werte.py` | **alle Zahlen**: Grundwerte, Karten, Regeln, Gegner, Kämpfe, Tausch, Computerspieler |
| `kern/kern.c` | die Regeln, portables C mit 16-Bit-Zahlen; derselbe Quelltext läuft nativ, im Browser und auf dem SNES |
| `kern/bot.c` | die Computerspieler, ebenso portabel |
| `skins/` | Ansichten im Browser, je Ordner einer: `transparent`, `gruen` (Farm), `gelb` (Fugger-Bildschirme), `blau` (Bildschirme des Alltags), `rot` (Verlies); `_vorlage` zum Kopieren. `welt.js`/`welt.css`: gemeinsames Gerüst der farbigen Welten |
| `skins/worte.txt` | **alle Wörter und Sätze aller Ansichten**, fünf Spalten; die Kern-Spalte ist zugleich Transparent und enthält nur Wörter, die in jeder Welt stimmen. `worte.js` macht daraus die Sprache einer Welt |
| `skins/karten.txt` | **Namen aller Karten** je Welt; „~“ erlaubt eine Trennung, „ / “ trennt die drei Stufen in Blau. PDF daraus: `entwurf/kartennamen.py` |
| `skins/geschichte.js` | die Geschichte der Partie: hält je Begegnung fest, was geschah (nur Tatsachen, keine Sätze), und erzählt es in jeder Welt neu. Sätze in `saetze.txt`, Namen mit Geschlecht in `namen.txt` |
| `skins/stein.js` | der Stein: baut aus der Geschichte einen Körper mit einer Facette je Begegnung und zeichnet ihn drehbar |
| `skins/transparent/glas.js` | Glas: Gestalt der Gegenüber nach ihrem Verhalten, verzerrtes Karo je nach Schwere |
| `skins/rede.js` · `reden.txt` | was Gelb, Grün und Blau statt Schadenszahlen zeigen: kurze Antworten, die Meldung zum Abschluss und die Schlussszene; die Sätze je Gegner in `reden.txt` (der Bau prüft, dass keiner fehlt) |
| `skins/regie.js` | Bewegung für alle Welten: Leinwände, die das Neuzeichnen der Oberfläche überleben, Zeitläufe, Teilchen, fertige Bilder. Rechnet nie mit |
| `skins/rot/gruft.js` · `skins/gruen/hof.js`, `formen.js`, `werkzeug.js` · `skins/gelb/prunk.js` · `skins/blau/blick.js` | die lebenden Szenen: Gewölbe im Fackelschein · Farm und handgesetzte Pixelbilder · Kerzenlicht und Wetter · Räume, Fenster, Kamerafahrten |
| `bilder/` | Bildaufträge an andere KIs und der Weg der Bilder ins Spiel (unten) |
| `app/` | installierbare Fassung: Offline-Dienst, Aktualisierung, Symbol (`symbol.svg`) |
| `snes/` | ruht (PK, 27.12.2026): reine Textansicht für den SNES; Wörter in `snes/woerter.js` |
| `bots/` | Messen und Balancieren |
| `test/` | Prüfungen |

## Bauen und prüfen
- `python3 bau.py` → `bau/deckbau.html` (eine Datei, läuft ohne Netz) · `python3 snes/bau.py` → `bau/deckbau.sfc`
- `python3 test/saetze.py <datei> [nimm]` prüft neue Sätze (Platzhalter, fremde Wörter, Länge) und übernimmt die fehlerfreien; `test/zaeh.py finger|speicher|lang` spielt mit wilden Fingern, kaputtem Speicher und sehr langen Partien
- `python3 test/anzeige.py` vergleicht, was die Anzeige verspricht, mit dem, was der Kern danach tut; `python3 test/start.py [ordner]` prüft (und fotografiert) alle Titelseiten
- `python3 test/alles.py [so viele zugleich]` prüft Kern, Skins, Handybedienung, alle Welten in Hoch- und Querformat, Tablet und App; währenddessen nicht neu bauen. `test/snes.py` prüft die ruhende SNES-Fassung
- `python3 veroeffentliche.py` prüft alles und stellt die App in das Ziel aus `lokal.json` (Ordner oder `rechner:ordner` über ssh); ausgeliefert wird sie von dort über HTTPS, bisher nur im privaten Netz. Installierte Apps holen sie beim nächsten Öffnen; ändert sie Regeln oder Werte, erst nach der laufenden Partie
- `python3 test/welten.py <welt> [breite höhe [mass]]` eine Welt in beliebiger Größe: 1178 Zustände auf Abgeschnittenes, dazu echte Berührungen (`mass`: nur Maße)
- `python3 test/hoch.py [höhe] [bild-ordner]` Hochformat 360 Punkte breit (übliche Handybreite)
- `python3 test/figuren.py` Rot aus beiden Perspektiven: Ansicht, Blickrichtung, Füße auf dem Boden · `python3 test/einmal.py` einmalige Erklärungen in Transparent, Zahl am Stapel in allen Welten
- `sh bots/runde.sh` ein ganzer Messdurchgang (rund 20 s)

## Spielen ohne Bildschirm (für Sprachmodelle)
`python3 spielen.py` zeigt alle Befehle. Eine Partie hat einen Namen; jeder Befehl nennt Lage, Vorschau und alle erlaubten Züge mit kurzem Code, `bild hoch|quer` fotografiert nur auf Wunsch. Dahinter läuft unsichtbar die echte Seite (`test/spielen.js`), deshalb gibt es keine zweite Fassung von Regeln oder Texten. Zu sehen ist nur, was auch ein Mensch sieht. `notiz` legt Funde mit Stand und Zügen zum Nachspielen ab. `--json` und die Klasse `Partie` sind für eigene Skripte da, `dialog` spart den Neustart je Befehl. Geprüft von `test/spielen.py`. Auftrag für Probespieler: `entwurf/prompts/antigravity_spielen.txt`.

## Was man braucht
Python 3.11 oder neuer, clang mit wasm-ld (LLVM ab 14), einen Browser (Chromium, Chrome oder Edge), einen C-Compiler für die Kernprüfung, ffmpeg nur für neue Klänge, Pillow nur für neue Bilder. `werkzeug.py` findet sie unter Linux und Windows selbst; Abweichendes steht in `lokal.json` (nicht im Repo). Unter Windows: `winget install Git.Git LLVM.LLVM MartinStorsjo.LLVM-MinGW.UCRT`. Alles, was entsteht, landet in `bau/`.

## Erweitern
**Karte, Regel, Gegner, Kampf:** Zeile in `werte.py`. Ein neuer Gegner braucht außerdem je eine Zeile in `skins/reden.txt`. Neue Wirkungen: Kürzel in `erzeuge.py` (`OPS`), Verhalten in `kern.c` (`spiele`), Text in `skins/worte.txt`, Name eines Gegners in `skins/namen.txt`, seine Glasgestalt in `skins/transparent/glas.js`. `test/worte.py` sucht in allen Ansichten nach fremden Wörtern, `test/skins.py` meldet jedes Kürzel ohne Text.

**Skin:** `skins/_vorlage` kopieren, freie Farbe wählen, `python3 bau.py`. Der Skin liest `api.s`, handelt nur über `api.zug(…)` und erfährt über Ereignisse, was geschah. Regeln kann er nicht ändern. Umschalten geht jederzeit im laufenden Spiel.

**Farbige Welt:** `WELT({...})` in `skins/<farbe>/skin.js`, Schnittstelle oben in `skins/welt.js`. Das Gerüst liefert fertige Angaben (`w.hand()`, `w.gegner()`, Wahlmodell `m`), Tippen und Ziehen, Menü und Rundenende; Aussehen, Aufteilung und Beiwerk gehören der Welt. Alle Wörter kommen aus `skins/worte.txt` (`nr` = Spalte; `w.d.wort`, `w.T.s('satz', { n })`), ein fehlendes Wort bricht den Bau der Welt ab; Listen und Regeln baut `FAKT` in der Sprache der Welt. Beiwerk (Flavor) liegt in eigenem Speicher (`blickwinkel-flavor-2`) und wächst in `zug(f, …)` bei jedem Zug mit, auch wenn die Welt gerade nicht zu sehen ist. Eigene Entscheidungen bleiben beim Wechsel, offene trifft die Welt selbst nach festen Regeln (`b.da`, `verlassen`, `nachholen`), nie per Zufall. Bilder aller Phasen: `python3 test/bilder.py gruen <ordner>`, Prüfung einer Welt: `python3 test/welten.py gruen`.

**Bewegung:** Nach jedem Zeichnen ruft das Gerüst `nachher(w, f, e, alt)`; `alt.bild` ist die vorige Oberfläche (für Übergänge), `e` sind die Ereignisse des Zugs. Alles dort ist Beiwerk: nie warten lassen, nach höchstens rund zwei Sekunden fertig, `REGIE.ruhig()` beachten. Übergänge mit altem Bild liegen außerhalb von `api.ort`, damit Tippen und Prüfungen nur das neue sehen. Neuer Gegner: Pflanze in `gruen/formen.js` (`ART`, drei Stufen) und Frucht in `gruen/hof.js`, sonst springt das Radieschen ein.

**Klang:** `skins/klang.js` spielt, was eine Welt mitbringt, und schläft sonst: ohne Tondateien gibt es weder Ton noch Knopf. Zu einer Welt gehören Tondateien in `skins/<welt>/klang/*.ogg` und die Tabelle `skins/<welt>/klang.txt` (was wann klingt, wie laut, mit welchem Versatz). `python3 klang/einbauen.py <ordner mit wav> <welt>` macht aus fertigen Aufnahmen die kleinen Dateien. Zum Anhören, ohne die App zu berühren: `sh klang/hoerprobe.sh` baut aus `~/arbeit/blickwinkel-klang/<welt>/` eine eigene Seite mit eigenem Spielstand.
- Anlässe: `karte` (genauer `karte:K1`, `karte:K`, `karte:angriff`, `karte:schutz`, `karte:gift`, `karte:sonst`), `ziehen`, `ziehen:nach`, `treffer`, `treffer:schwer`, `prallt`, `zehrt`, `schutz`, `gegner:schutz`, `abwehr`, `wunde`, `wunde:schwer`, `gift`, `gift:du`, `heil`, `besiegt`, `besiegt:boss`, `sieg`, `flucht`, `wut`, `ruf`, `klau`, `bricht`, `stress`, `weg`, `weg:kampf`, `weg:tausch`, `weg:boss`, `umkehr`, `heim`, `lohn`, `lohn:karte`, `lohn:nichts`, `verbessern`, `entsorgen`, `kopie`, `tausch`, `rast`, `abbau`, `regel`, `behalten`, `aufbruch`, `ende`. Fehlt die genaue Zeile, gilt die allgemeine; mehrere Zeilen zum selben Anlass klingen zusammen.
- Lagen für Kulisse und Musik: `immer anfang weg kampf boss heim rueckweg ende stress licht gefahr tief fruehling sommer herbst`; `*` heißt beides zugleich, Leerzeichen heißt eins davon, `!` heißt nicht.
- `test/klang.py` prüft die Tabellen und spielt mit den Klängen des Spiels, mit Ordner mit denen dort. `test/warnung.py` prüft Warnungen und Vorhersagen in allen Ansichten.

**Bilder:** `bilder/auftrag.py <ordner>` schreibt die Aufträge (`rot.md`, `gelb.md`, `blau.md`, Liste, Prüfwerkzeug); fertige Bilder für Rot liegen in dem Ordner, der in `lokal.json` als `bilder_fertig` steht. Gelb und Blau malt `python3 bilder/malen.py <auftrag.json> [name …]` über die Google-Schnittstelle (kostet Guthaben; Kosten in `~/arbeit/blickwinkel-bilder/kosten.jsonl`, harte Grenze in `obergrenze`); welche Fassung gilt, steht dort in `auftraege/wahl.json`. `python3 bilder/einbauen.py <welt> [stufe]` holt oder nimmt sie, vergleicht Prüfsummen, verkleinert und legt sie nach `skins/<welt>/bilder/`; grüne Flächen werden durchsichtig, ihre Lage steht in `skins/<welt>/lagen.js`. `bau.py` benennt sie nach ihrem Inhalt (`b/….webp`), so lädt das Handy nur Neues. Im Spiel: `REGIE.bild('rot/figuren/held0_stehen')`, null heißt: selbst zeichnen. Jedes Bild ist freiwillig: Fehlt eins, nimmt die Welt das nächstbeste oder zeichnet selbst. Rot: Fackelort je Haltung in `skins/rot/fackel.js` nachtragen; ohne eigene Bilder erscheinen Held 2 und 3 als Held 1, Krypta und Abgrund als Gewölbe. Gelb: `orte/stube0–8` (höchste vorhandene Stufe gilt, Maße in `prunk.js`), Wetter `orte/stadt0–2`, `gesandte/<ID>_ablehnend|zoegernd|einig` nach Rest-Spielraum. Blau: `szenen/<ort>_raum` mit `<ort>_geraet` davor oder `szenen/<ort>`, Fläche des Geräts aus `lagen.js`; `sachen/<ID>`, `daheim/spiegel_<tut>`. Rot hochkant: `python3 bilder/einbauen.py rot-hoch` liest den Ordner `rot_hoch` aus `lokal.json` und schreibt `figuren_hoch`, `effekte_hoch` und die Fackelpunkte `fackel_hoch.js`.

**Geschichte:** Neue Sätze in `skins/saetze.txt`, je Zeile fünf Spalten, Fassungen mit ` ¦ ` getrennt; innerhalb einer Partie kommt eine Fassung erst wieder, wenn alle anderen dran waren. Jeder Kampf braucht einen ersten Auftritt `b_<Gegner+Gegner>`, sonst bricht das Erzählen ab. Gespeichert werden nur Tatsachen, deshalb lässt sich eine Partie jederzeit in einer anderen Welt nacherzählen. `test/geschichte.py [ordner]` spielt ganze Partien und rechnet jede Erzählung gegen den Kern nach (Leben, Stress, Widersprüche); mit Ordner schreibt es die Texte zum Lesen heraus. Neue Ereignisse des Kerns brauchen einen Schritt in `chronikSchritte`.

**Computerspieler:** Zeile in `BOTS` (`werte.py`). Sie prüfen Angebote in Probekämpfen und das Umkehren in Probereisen und kennen nie den kommenden Zufall. Im Skin liegen sie in `api.mit`; sie rechnen in einem eigenen Faden mit eigenem Kern.

Gelb: `leute/<Kennung>` sind Bedienstete (ganze Figur, freigestellt; `S1` und `S2` zusätzlich `_b`, `_c`), `orte/diele`, `audienz`, `archiv`, `tuer` die Räume. Blau: `sachen/<Gegner>_1` bis `_3` sind die Zustände einer Begegnung. Welches Urbild wohin gehört, steht in `~/arbeit/blickwinkel-bilder/auftraege/wahl.json`; `einbauen.py` ohne Stufe aufrufen, es überspringt Unverändertes.

Hand: `w.hand()` liefert jede Karte einzeln, `w.gruppen()` Gleiches zusammengefasst mit `mal`.

## Messen
- `bots/regeln.py <partien> <bot>` Wert jeder Dauerregel in Punkten Siegquote · `bots/tiefe.py <partien>` ob sich Mut lohnt · `REGEL='{"DUENN":10}'` und `GRUND=…` probieren Werte aus, ohne `werte.py` zu ändern
- `bots/bericht.py <partien> <bot…>` Spiellänge · `bots/raster.py` Varianten vergleichen, ohne `werte.py` zu ändern · `bots/bau.py`, `kaempfe.py`, `heim.py` einzelne Karten, Kämpfe, Heimkehren aus Rohdaten · `bots/mega.py` fertige Decks auf dem Prüfstand · `bots/wert.py <kämpfe> karten|regeln [stufe]` was eine einzelne Karte oder Regel im Kampf bringt (Sekunden) · `bots/gib.py <partien> karten|regeln|T6,ERSTER+RUE_STRESS` wie weit „Gut“ kommt, wenn er sie von Anfang an besitzt (10 Sekunden je Zeile)

Stand 28.12.2026 (nach der Kartenänderung neu gemessen; „zwei Schritte“, Bauarten und „kehrt nie um“ vom 26.12.), Begegnungen bis zum Ende (Mitte; bestes Zehntel ab):

| Spieler | Mitte | bestes Zehntel | tot auf der ersten Reise |
|---|---|---|---|
| Zufall | 5 | 9 | 89 % |
| Draufgänger | 7 | 9 | 98 % |
| Anfänger | 13 | 23 | 46 % |
| Mittel | 22 | 35 | 14 % |
| immer nur zwei Schritte | 41 | 52 | 0 % |
| Gut | 46 | 67 | 9 % |
| sechs Bauarten: R 45, G 43, K 43, W 47, L 45, S 37 | 37–47 | 59–69 | 6–10 % |
| Meister | 47 | 65 | 15 % |
| heilt immer (40 Partien) | 28 | 39 | 12 % |
| baut immer Stress ab (40 Partien) | 43 | 56 | 15 % |
| kauft immer Regeln (40 Partien) | 34 | 52 | 15 % |
| kehrt nie um | 12 | 15 | 100 % |

Was ein Besitz von Anfang an bringt (`gib.py`, 100 Partien, „Gut“, ohne alles 46, Streuung ±3): fast alle Karten 44–52. T6 „Stress −1/−2“ brachte 69 und wurde deshalb auf −1 je Stufe gesetzt, jetzt 52. Regeln: ERSTER 69, ENERGIE_PLUS 61, RUE_STRESS 61, KETTE_SCH, STRESS_SCH, NACH_KAMPF 58, RUE_BLEIBT, RUE_TRIFFT, KARTE_PLUS 57; ohne messbaren Nutzen: WAHL, STRESS_ZIEH, HALB_ENE, BLUT_RUE, LEBEN_PLUS, ENERGIE_BLEIBT, GIFT_ERBE (44–48). Paare: RUE_STRESS+RUE_BLEIBT 96, RUE_STRESS+ERSTER 85.
Preise der Regeln wirken kaum: Bei der Heimkehr ist fast immer mehr Beute da, als eine kostet, der Rest verfällt. Andere Preise änderten 4 von 130 Partien.

Je 130 Partien, Startzahl 70000. Längste davon: siehe `bots/bericht.py`, Spalte max.

## Hoch, quer, groß
`istQuer()` (rahmen.js) entscheidet, ab Breite > 1,12 × Höhe gilt quer. Die Bühne trägt `w-quer` oder `w-hoch`, im Code steht `w.quer`; beim Drehen zeichnet `welt.js` neu. Auf großen Schirmen setzt `vergroessere()` CSS-Zoom (`GROSS`, `--gross`), so gewählt, dass `min-height`/`max-height` dieselbe Stufe treffen wie im Spielmaß; Fenster, die kleiner sind als jedes Handy, werden verkleinert. Transparent hat dafür eigene Maße (`gross: 'tafel'`). Die Bühne bleibt hoch höchstens 3:4 (Blau 3:5), quer zwischen 4:3 und 2,6:1, der Rest ist Rand (`welt.css`). In Rot quer rechnen Held und Gegner in Anteilen der Bühne (`cqw`, `cqh`), nie der eine nach Höhe und der andere nach fester Breite; `test/formate.py` prüft 15 Fenstergrößen. Zum Zoom: Maße aus `getBoundingClientRect` sind bereits zurückgerechnet, `vh` immer durch `var(--gross,1)` teilen, `elementFromPoint` braucht Bildschirmpunkte (× GROSS).
Blau quer: Fotos `szenen/<ort>_quer` (Gerät im Bild) oder `<ort>_quer_raum` + `<ort>_quer_geraet`; Aufträge `auftraege/bau14.py`, Zuschnitt `zuschnitt14.py` neben den Urbildern.
