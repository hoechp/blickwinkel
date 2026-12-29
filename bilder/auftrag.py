#!/usr/bin/env python3
"""Bildaufträge für Codex und Antigravity: eine Quelle für Bildliste, Beschreibungen und Prüfung.  python3 bilder/auftrag.py <zielordner>
Ergebnis: LIES-MICH.md, rot.md, gelb.md, blau.md, liste.json, pruefe.py, freistellen.py"""
import json, os, re, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); Z = sys.argv[1]; os.makedirs(Z, exist_ok=True); sys.path.insert(0, W)
L = []          # welt, pfad, b, h, alpha, stufe, text, extra
def bild(welt, pfad, b, h, alpha, stufe, text, **x): L.append(dict(datei=f'{welt}/{pfad}.png', b=b, h=h, alpha=alpha, stufe=stufe, text=text, **x))

# ---------------------------------------------------------------- Rot
FIG = {  # Kennung: (Höhe der Figur in % der Leinwand, Beschreibung, Angriff)
 'ANGREIFER': (76, 'Plünderer: hagerer Mann in zusammengestohlenen Rüstungsteilen, Tuch vor dem Gesicht, zwei schartige Klingen', 'springt vor, beide Klingen gekreuzt nach links gestoßen'),
 'WACHSER': (84, 'Berserker: breiter Krieger mit nacktem, vernarbtem Oberkörper, Fellmantel, Zweihandaxt; steht schon vornübergebeugt vor Wut', 'reißt die Axt in weitem Bogen nach links unten'),
 'PANZER': (80, 'Schildträger: fast ganz hinter einem mannshohen, zerbeulten Eisenschild, nur Augenschlitz und Streitkolben zu sehen', 'rammt den Schild nach links, Körper dahinter gestreckt'),
 'GIFTER': (52, 'Spinne: hüfthoch, haarig, zu viele Augen, aufgeblähter Hinterleib mit schwach leuchtender Zeichnung', 'aufgebäumt, Vorderbeine hoch, Giftzähne nach links'),
 'STRESSER': (78, 'Fackellöscher: dürre Gestalt in nassen, tropfenden Tüchern, lange Finger, trägt einen Löschhut an langer Stange; Gesicht im Schatten', 'stößt den Löschhut weit nach links'),
 'KLEIN': (34, 'Ratte: groß wie ein Hund, räudig, kluge Augen, zerfressene Ohren', 'im Sprung nach links, Maul offen'),
 'KLEIN_GIFT': (36, 'Skorpion: groß wie ein Hund, rissiger schwarzer Panzer, Stachel mit hellem Tropfen', 'Stachel schnellt über den Kopf nach links'),
 'TEILER': (66, 'Schleim: hüfthohe, zähe, halb durchsichtige Masse, darin Knochen, Münzen und ein verrosteter Helm', 'bäumt sich wellenförmig nach links auf, ein Arm aus Schleim schlägt zu'),
 'TEIL': (36, 'kleiner Schleim: abgetrennter, kniehoher Klumpen derselben Masse, darin ein einzelner Knochen', 'schnellt flach nach links'),
 'STACHEL': (62, 'Stachelbestie: gedrungenes Tier, halb Eber, halb Stachelschwein, abgebrochene Pfeile im Rücken', 'Kopf gesenkt, Stacheln aufgestellt, stürmt nach links'),
 'UHR': (92, 'Oger: riesig, fett und müde, hebt langsam einen Baumstamm mit Eisenringen; wirkt, als sammle er Kraft', 'lässt den Baumstamm mit voller Wucht nach links niedergehen'),
 'HELFER': (74, 'Schamane: gebeugter Mensch mit Geweihmaske, Umhang aus Federn und Knöchelchen, Trommel', 'schlägt die Trommel, Arm nach links gestreckt, Staub wirbelt'),
 'ZAEHER': (90, 'Baumwesen: verdorrter Baum mit angedeutetem Gesicht in der Rinde, Wurzeln als Füße', 'peitscht einen Ast nach links'),
 'ZAEHLER': (78, 'Blinder Jäger: Augenbinde, horcht mit geneigtem Kopf, gespannte Armbrust, kleine Glöckchen am Gürtel', 'schießt die Armbrust nach links ab, Rückstoß sichtbar'),
 'BRECHER': (84, 'Axtkämpfer: schwerer Mann im Kettenhemd mit Henkerskapuze, Axt mit Haken zum Einreißen von Schilden', 'hakt die Axt nach links ein und reißt'),
 'DIEB': (72, 'Dieb: schmal, geduckt, viel zu großer Beutel auf dem Rücken, Finger schon ausgestreckt', 'greift lang nach links, Körper schon zur Flucht gedreht'),
 'RAECHER': (54, 'Wolf: abgemagert, graues Fell, alte Brandnarbe, wacher, trauriger Blick', 'Sprungbiss nach links'),
 'B_WACHS': (92, 'Dämon (Wächter): gewaltig, gehörnt, die Haut reißt beim Wachsen und glüht in den Rissen', 'beide Pranken schlagen nach links, Risse glühen heller'),
 'B_RUFER': (88, 'Rattenkönig (Wächter): thronende Gestalt aus Dutzenden verknoteter Ratten, trägt eine schiefe Krone aus Löffeln und Knochen', 'das ganze Knäuel wogt nach links, die Krone kippt'),
 'B_UHR': (95, 'Riese (Wächter): kniet, weil er für den Raum zu groß ist, Steinhammer, Bart voller Ketten', 'der Steinhammer schlägt nach links ein'),
 'B_STRESS': (90, 'Schattenkönigin (Wächter): hohe Gestalt in einem Kleid, das unten in Dunkelheit zerfließt, Krone aus erloschenen Kerzen, Gesicht aus Schwärze', 'die Schleppe bäumt sich als Welle nach links auf'),
 'B_SPIEGEL': (80, 'Doppelgänger (Wächter): das Spiegelbild des Kriegers held0 mit falschem Glanz, Risse wie in einem Spiegel, Schwert in der falschen Hand', 'derselbe Hieb wie held0, spiegelverkehrt nach links')}
P1 = {'ANGREIFER', 'GIFTER', 'KLEIN', 'B_RUFER'}
HELD = ['Krieger: Mitte vierzig, müde, entschlossen, zerkratzte Halbrüstung, roter ausgeblichener Umhang, Langschwert', 'Vermummte: schmale Gestalt in tiefer Kapuze, Gesicht nur Kinn und Mund, lange Sense, Fläschchen am Gürtel', 'Hüne: breite Frau mit kurzem grauem Haar, schwere Schulterplatten, gewaltiger Kriegshammer']
for i, t in enumerate(HELD):
    for p, u in dict(stehen='Grundhaltung: Waffe bereit in der hinteren Hand, in der vorderen, linken Hand eine Fackel OHNE Flamme (die Flamme zeichnet das Spiel)', angriff='voller Ausfall nach rechts, Waffe am Ende des Hiebs, Körper lang gestreckt', abwehr='geduckt hinter Waffe und Arm, Gewicht hinten', getroffen='nach links zurückgeworfen, Kopf abgewandt', schwach='wie stehen, aber zusammengesunken, eine Hand auf dem Knie, Waffe schleift am Boden', gehen1='Gehen nach rechts, linkes Bein vorn, Ferse setzt auf', gehen2='Gehen, rechtes Bein schwingt am linken vorbei', gehen3='Gehen, rechtes Bein vorn, Ferse setzt auf', gehen4='Gehen, linkes Bein schwingt am rechten vorbei', rast='sitzt am Boden, Blick zu einem Feuer rechts (Feuer nicht malen)', gefallen='liegt am Boden, Gesicht abgewandt, Waffe daneben; ruhig, kein Blut').items():
        bild('rot', f'figuren/held{i}_{p}', 1024, 1024, True, 1 if i == 0 else 2, f'{t}. {u}.', fuss=1 if p != 'gefallen' else 0)
for k, (h, t, a) in FIG.items():
    n = 1536 if k.startswith('B_') else 1024
    for p, u in dict(stehen='Grundhaltung, blickt nach links, bereit', angriff='Angriff: ' + a, getroffen='getroffen: nach rechts zurückgeworfen, Haltung verloren').items():
        bild('rot', f'figuren/{k}_{p}', n, n, True, 1 if k in P1 else 2, f'{t}. {u}. In Grundhaltung etwa {h} % der Leinwandhöhe.', fuss=1)
ZONE = [('gewoelbe', 'Kellergewölbe unter einer Ruine: Backstein, Weinfässer, eingestürzte Bögen, Wurzeln durch die Decke'), ('krypta', 'Krypta: Steinsärge in Nischen, Knochenregale, erloschene Kerzen, rostige Gitter'), ('abgrund', 'Abgrund: roher Fels, Ketten ins Leere, uralte Mauerreste, in der Ferne schwaches Glimmen')]
for i, (z, t) in enumerate(ZONE):
    s = 1 if i == 0 else 2
    bild('rot', f'orte/{z}_hinten', 2560, 1080, False, s, f'{t}. Seitenansicht eines Gangs, streng waagerecht: oben Wand, die untersten 24 % Boden. Gleichmäßig dunkel ausgeleuchtet, keine eigene Lichtquelle. Kein auffälliges Einzelstück in der Mitte, das Bild wird gespiegelt aneinandergereiht.')
    bild('rot', f'orte/{z}_mitte', 2560, 1080, True, s, f'{t}: nur einzelne Teile, die zwischen Wand und Figuren stehen (zwei bis drei Pfeiler, hängende Ketten, Schutt am Boden), viel Freiraum, sonst durchsichtig.')
    bild('rot', f'orte/{z}_vorn', 2560, 1080, True, s, f'{t}: Vordergrund ganz nah an der Kamera, fast schwarze, leicht unscharfe Umrisse nur an oberem und unterem Rand (Bogenkante, Geröll, Wurzeln), Mitte völlig frei.')
for k, t, s in [('klein', 'schmaler Durchbruch in der Mauer, dahinter Dunkel', 1), ('mittel', 'eisenbeschlagene Tür, halb offen', 1), ('gross', 'hohes Tor mit Kratzspuren und zerbrochenem Riegel', 1), ('boss', 'gewaltiges Portal mit zwei steinernen Wächtern und einer Kette aus Schädeln', 1), ('auf', 'Wendeltreppe nach oben, fahles Tageslicht fällt herab', 1), ('schrein', 'Nische mit verwittertem Schrein und leerer Opferschale', 2)]:
    bild('rot', f'orte/tor_{k}', 768, 1024, True, s, f'Tor, frontal gesehen, unten gerade abgeschnitten: {t}.')
bild('rot', 'orte/lager', 2560, 1229, False, 1, 'Lager bei Nacht vor dem Eingang der Ruine: Zelt links, Platz für ein Feuer etwa bei 17 % von links (Feuer nicht malen, nur kalte Feuerstelle), weiter Himmel. Rechte zwei Drittel ruhig und dunkel, dort liegt Text.')
bild('rot', 'orte/schrein', 2560, 1229, False, 2, 'Unterirdischer Schreinraum: verwitterte Gottheit ohne Gesicht, Opferschalen, rechts ruhig und dunkel für Text.')
bild('rot', 'orte/ende', 2560, 1229, False, 2, 'Leerer Gang, eine erloschene Fackel am Boden, dünner Rauch, letzter Lichtrest. Rechte zwei Drittel ruhig und dunkel für Text.')
for i, t in enumerate(['roh: grobes, rissiges Leder und stumpfes Eisen', 'scharf: geschliffener Stahl', 'meisterlich: Stahl mit altem Gold und feiner Gravur']): bild('rot', f'karten/rahmen{i}', 768, 1088, True, 1, f'Kartenrahmen, Stufe {t}. Streng symmetrisch, Mitte ganz durchsichtig (Rand höchstens 7 % breit), oben links ein runder leerer Platz für eine Zahl.')
BAU = dict(B='Grundausrüstung', R='Schildträger: Schild und Rüstung als Waffe', G='Brandstifter: Feuer, Pech, Glut', K='Wirbel: viele schnelle Hiebe, Klingen, Bewegung', W='ein einziger vernichtender Hieb', L='Leben als Preis: Schwur mit geballter Faust über einer glühenden Opferschale', S='Dunkelheit als Preis: Schatten, Wahnsinn, erlöschende Kerzen', A='Listen und Kniffe eines erfahrenen Kämpfers')
for i, (k, t) in enumerate(BAU.items()): bild('rot', f'karten/art_{k}', 768, 768, False, 1 if i < 4 else 2, f'Kartenbild, Motiv: {t}. Ein klares Motiv, sofort lesbar auch 60 Punkte groß.')
ROT = '''Vorbild für die Stimmung ist das, was man „grimdark“ nennt: gemalte 2D-Figuren mit **dicken, unregelmäßigen schwarzen Tuschelinien**, große Flächen in **reinem Schwarz** als Schatten, harte Kanten, wenige gedämpfte Farben (Rost, Knochen, Ocker, altes Blutrot, kaltes Grau), Druckgrafik des 15. Jahrhunderts trifft modernen Comic.
Eigenständig: keine Figur, kein Rahmen, kein Zeichen aus „Darkest Dungeon“ oder einem anderen Spiel.
- **Licht:** Das Spiel beleuchtet selbst (Fackel). Male ohne eigene Lichtquelle, gleichmäßig lesbar, mit schwarzen Schatten auf der vom Helden abgewandten Seite: Gegner von links beleuchtet, Helden von rechts.
- **Richtung:** Helden blicken nach rechts, Gegner nach links. Seitenansicht, leicht zum Betrachter gedreht.
- **Dieselbe Figur in jeder Haltung:** gleiche Kleidung, Größe, Farben, gleicher Maßstab auf gleicher Leinwand. Erst `stehen` fertig machen, dann die anderen Haltungen daraus als Bearbeitung ableiten.
- **Füße:** Standfläche in jeder Haltung bei 94 % der Leinwandhöhe, Körpermitte bei etwa 50 % der Breite (bei Angriff darf die Waffe weit hinausragen, aber nichts wird abgeschnitten).
- Düster, aber ohne Gemetzel: keine offenen Wunden, keine Eingeweide.'''

# ---------------------------------------------------------------- Gelb
GES = dict(ANGREIFER='Steuereintreiber: schmal, Amtskette, prall gefüllte Mappe', WACHSER='Kriegsherr: Landsknechtsführer in geschlitztem Wams, eine Hand am Schwertknauf', PANZER='Bedenkenträger: rundlicher Ratsherr, gefaltete Hände, Brille auf der Nase', GIFTER='Zöllner: wettergegerbt, Schlüsselbund, Stempel', STRESSER='Klatschmaul: gut gekleidete Person mit Fächer, vorgebeugt, als erzähle sie etwas', KLEIN='Krämer: einfacher Händler mit Bauchladen', KLEIN_GIFT='Torwächter: Stadtwache mit Hellebarde und ausgestreckter Hand', TEILER='Erbengemeinschaft: drei Verwandte eng nebeneinander, die sich nicht ansehen', TEIL='Miterbe: einer aus der Erbengemeinschaft allein, trotzig', STACHEL='Feilscher: Händler mit Waage, ein Auge zugekniffen', UHR='Unterhändler: sehr geduldiger älterer Diplomat, Sanduhr in der Hand', HELFER='Berater: schlank, dunkel gekleidet, flüsternde Haltung', ZAEHER='Bevollmächtigter Bote: Reisemantel, staubige Stiefel, versiegeltes Schreiben', ZAEHLER='Misstrauischer Rat: gelehrter Ratsherr, zählt an den Fingern', BRECHER='Rechnungsprüfer: strenge Person mit aufgeschlagenem Rechnungsbuch und Lupe', DIEB='Hochstapler: eine Spur zu prächtig gekleidet, falscher Schmuck, gewinnendes Lächeln', RAECHER='Treuer Vetter: kräftiger junger Mann, Wappenrock, loyal', B_WACHS='Kriegsfürst (Fürst): Prunkharnisch, Kommandostab', B_RUFER='Zunftmeister (Fürst): schwere Amtskette, hinter ihm undeutlich weitere Meister', B_UHR='Kardinal (Fürst): roter Ornat, vollkommen ruhig', B_STRESS='Konkurrenzhaus (Fürst): die Patriarchin eines rivalisierenden Handelshauses, kostbare Haube, eiskalt', B_SPIEGEL='Kaiser (Fürst): älterer Herrscher in goldbesticktem Mantel, müde Augen')
for k, t in GES.items():
    for p, u in dict(ablehnend='abweisend: Kinn hoch, Mund schmal', zoegernd='zögernd: Blick zur Seite, die Haltung lockert sich', einig='einig: kleines, echtes Lächeln, reicht eine Feder oder die Hand').items(): bild('gelb', f'gesandte/{k}_{p}', 1024, 1280, True, 1 if k in ('ANGREIFER', 'UHR', 'B_SPIEGEL') else 2, f'{t}. Halbfigur bis zur Hüfte, Dreiviertelansicht, blickt nach links. Miene {u}.')
PR = ['kahl: rissiger Putz, einfacher Tisch, zwei Schemel', 'dazu ein Regal mit Geschäftsbüchern', 'dazu Wandtäfelung aus dunklem Holz', 'dazu eine gerahmte Weltkarte ohne lesbare Schrift', 'dazu ein Leuchter mit Kerzen (ohne Flammen) und vergoldete Leisten', 'dazu ein großer Teppich und Parkett', 'dazu eine Truhe mit goldenen Gefäßen', 'dazu schwere Samtvorhänge und ein Ölgemälde', 'dazu eine vergoldete Kassettendecke und ein Wandteppich; höchster, aber geschmackvoller Prunk']
for i, t in enumerate(PR): bild('gelb', f'orte/stube{i}', 2560, 1229, False, 1 if i in (0, 4, 8) else 2, f'Eigene Verhandlungsstube, Einrichtungsstufe {i} von 8: {t}. Immer dieselbe Kamera, derselbe Raum. Links ein großes Bogenfenster, dessen Glasflächen reines Grün #00FF00 sind (dort zeichnet das Spiel Wetter), Fensterkreuz davor. Vorn links der Tisch, seine Platte leer. Rechte Hälfte ruhig, dort stehen die Gesandten.', gruen=1)
for k, t, s in [('buch', 'Handelsbuch: aufgeschlagenes Geschäftsbuch von schräg oben auf dem Schreibtisch, beide Seiten leeres Pergament und fast bildfüllend, am Rand Tintenfass, Feder, Siegelwachs, Waage', 1), ('pult', 'Schreibtisch von oben: dunkles Holz, Mitte leer, am Rand Feder, Siegel, Briefe', 2), ('audienz', 'Audienzsaal eines Mächtigen: hoher heller Saal, Säulen, roter Läufer zu einem leeren Thronstuhl, außerhalb der eigenen Räume', 2), ('archiv', 'Archivschrank mit neun Fächern (3×3), jedes mit leerem Schild und kleinem Knauf, frontal', 2), ('tuer', 'schwere Haustür von außen, mit gekreuzten Papierstreifen und rotem Wachssiegel verschlossen, Regen', 2), ('kutsche', 'Blick aus dem Kutschenfenster auf eine Handelsstraße mit ferner Stadt, warmes Abendlicht', 2)]: bild('gelb', f'orte/{k}', 2560, 1229, False, s, t + '.')
GELB = '''Zeit und Ort: ein großes süddeutsches Handelshaus um 1520. Gemalt wie **Tafelmalerei der Renaissance** (Öl und Tempera auf Holz, feine Lasuren, Craquelé nur angedeutet), sehr detailreich: Stoffe, Pelz, Papier, Metall. Warmes Seitenlicht von links durch ein Fenster, tiefe braune Schatten, Gold sparsam. Ruhige Bilder, in denen man lange etwas entdecken kann, so wie in alten Handelssimulationen.
- Echte Menschen mit Würde und Eigenart, **keine Karikaturen** und keine ethnischen oder religiösen Klischees, gerade bei Geldleuten. Keine Ähnlichkeit mit historischen oder lebenden Personen, keine echten Wappen, keine Lilien.
- **Die drei Mienen einer Person** sind dasselbe Bild mit anderem Gesicht und wenig anderer Haltung: gleiche Größe, gleiche Lage, gleiche Kleidung. Erst `ablehnend`, daraus die anderen als Bearbeitung.
- Die Stufen der Stube ebenso: erst `stube0` fertig, dann Schritt für Schritt ergänzen, Kamera und Fenster bleiben genau gleich.
- Kerzen ohne Flammen (die zeichnet das Spiel). Fürsten etwas größer im Bild als die anderen.'''

# ---------------------------------------------------------------- Blau
SZ = [('kueche', 'Küche am frühen Morgen, kühles Licht wird warm, Fenster rechts, Kaffeetasse', 'Tablet im Ständer auf der Arbeitsplatte, Bildschirm hochkant-quadratisch', (7, 17, 86, 60), 0), ('bahn', 'S-Bahn am Morgen, Fensterplatz, draußen verwischte Stadt, Regentropfen am Glas', 'Handy, von zwei Händen gehalten, Daumen am Rand', (13, 18, 74, 74), 1), ('buero', 'Büro am Mittag, Neonlicht, Pinnwand ohne lesbare Zettel, Tastatur unten im Bild', 'Monitor auf dem Schreibtisch', (4, 9, 92, 58), 0), ('laden', 'Supermarktgang am Nachmittag, Regale voller Fantasieverpackungen, Griff des Einkaufswagens unten', 'Handy in einer Hand', (13, 14, 74, 72), 1), ('sofa', 'Wohnzimmer am Abend, Stehlampe, Füße in Socken auf dem Couchtisch', 'Fernseher an der Wand gegenüber', (4, 15, 92, 56), 0), ('bett', 'Schlafzimmer in der Nacht, Bettdecke, Fenster mit Mond', 'Handy, von zwei Händen über der Decke gehalten, sein Licht auf den Fingern', (13, 16, 74, 74), 1)]
for i, (k, t, g, l, hand) in enumerate(SZ):
    s = 1 if k in ('bahn', 'sofa') else 2; lage = f'Der Bildschirm liegt parallel zum Bild, unverzerrt, etwa bei {l[0]} % von links, {l[1]} % von oben, {l[2]} % breit, {l[3]} % hoch (nicht höher), Fläche reines Grün #00FF00, ohne Spiegelung.'
    if hand:
        bild('blau', f'szenen/{k}_raum', 1440, 2960, False, s, f'{t}. Blick aus eigenen Augen, noch ohne Gerät und ohne Hände; die Bildmitte leicht unscharf.')
        bild('blau', f'szenen/{k}_geraet', 1440, 2960, True, s, f'Nur Gerät und Hände, Rest durchsichtig, Licht passend zu {k}_raum: {g}. {lage}', gruen=1)
    else: bild('blau', f'szenen/{k}', 1440, 2960, False, s, f'{t}. Blick aus eigenen Augen: {g}. {lage}', gruen=1)
for k, t in [('kueche_nacht', 'dieselbe Küche spät in der Nacht, nur Kühlschranklicht'), ('sofa_nacht', 'dasselbe Wohnzimmer spät in der Nacht, Lampe aus')]: bild('blau', f'szenen/{k}', 1440, 2960, False, 2, f'{t}; Gerät und grüner Bildschirm genau an derselben Stelle (Bearbeitung des Tagbilds).', gruen=1)
bild('blau', 'daheim/fenster', 1440, 1700, False, 1, 'Dunkles Fenster am Abend von innen, draußen unscharfe Lichter, Fensterbank unten mit leerem Platz für Dinge. Noch ohne Spiegelbild.')
for i, (k, t) in enumerate(dict(lesen='liest in einem Buch', tee='trinkt Tee, beide Hände um die Tasse', decke='legt sich eine Decke um', pflanze='gießt eine Pflanze').items()): bild('blau', f'daheim/spiegel_{k}', 1440, 1700, False, 1 if i == 1 else 2, f'Dasselbe Fenster (Bearbeitung von daheim/fenster), darin schwach die Spiegelung einer erwachsenen Person: {t}. Gesicht im Halbdunkel, nicht erkennbar, Alter und Geschlecht offen. Ruhig, tröstlich.')
TH = dict(ANGREIFER='Frist: Wandkalender mit einem dick eingekreisten Tag', WACHSER='Offene Rechnung: ungeöffnete Umschläge, die sich stapeln', PANZER='Innerer Schweinehund: Laufschuhe, eingestaubt neben dem Sofa', GIFTER='Kaffee: die fünfte Tasse, Ringe auf dem Tisch', STRESSER='Handysucht: Handy mit leuchtendem Bildschirm unter dem Kopfkissen', KLEIN='Kleinkram: Schublade voller Kleinzeug', KLEIN_GIFT='Zigarette: voller Aschenbecher auf dem Fensterbrett', TEILER='Unordnung: Stuhl unter einem Berg Kleidung', TEIL='Haufen: ein kleiner Wäschehaufen auf dem Boden', STACHEL='Grübeln: zerwühltes Notizblatt voller Kreise, daneben ein abgekauter Stift', UHR='Aufgeschobenes Ding: halb aufgebautes Regal, Schrauben daneben', HELFER='Alte Gewohnheit: Chipstüte neben der Fernbedienung, Abdruck im Sofa', ZAEHER='Faulheit: ungemachtes Bett am hellen Nachmittag', ZAEHLER='Voller Terminkalender: Planer mit bunten Feldern ohne lesbare Schrift', BRECHER='Schlechter Schlaf: Wecker mit unscharfen Leuchtziffern im Dunkeln', DIEB='Endlos Scrollen: Daumen über einem verwischten Bilderstrom', RAECHER='Schlechtes Gewissen: vertrocknete Zimmerpflanze', B_WACHS='Schuldenberg: Ordner und Umschläge, hoch wie ein Berg, von unten fotografiert', B_RUFER='Pechsträhne: kaputter Regenschirm, Pfütze, geplatzte Einkaufstüte', B_UHR='Altlast: Umzugskartons im dunklen Keller, seit Jahren zu', B_STRESS='Überlastung: Schreibtisch, auf dem alles gleichzeitig klingelt und liegt', B_SPIEGEL='Selbstzweifel: beschlagener Badezimmerspiegel, dahinter nur ein Umriss')
for k, t in TH.items(): bild('blau', f'sachen/{k}', 1024, 1024, False, 1 if k in ('ANGREIFER', 'GIFTER', 'UHR', 'B_UHR') else 2, f'{t}. Wie nebenbei mit dem Handy fotografiert.')
for i, t in enumerate(['weiße Kaffeetasse mit Rest', 'blaue Tasse, Teebeutel hängt heraus', 'Pappbecher', 'Espressotasse auf Untertasse', 'große Tasse mit Sprung']): bild('blau', f'dinge/tasse{i}', 512, 512, True, 1 if i < 2 else 2, t + ', von schräg oben, eigener weicher Schatten.')
for k, t in [('griff', 'Haltegriff einer Bahn, hängt von oben herab'), ('stift', 'Kugelschreiber'), ('fernbedienung', 'Fernbedienung'), ('lampe', 'kleine Nachttischlampe, aus'), ('wagen', 'Griff eines Einkaufswagens von schräg oben')]: bild('blau', f'dinge/{k}', 512, 512, True, 2, t + ', freigestellt.')
BLAU = '''**Wie ein Foto**, das jemand beiläufig aus den eigenen Augen macht: natürliches Licht der Tageszeit, echte Materialien, geringe Schärfentiefe, leichte Unordnung eines normalen Lebens. Nicht wie Werbung, nicht wie 3D-Grafik.
- **Stimmung:** nah und ehrlich, mit leisem Humor. Nie hoffnungslos.
- **Leitplanke, ohne Ausnahme:** nichts, was auf Selbstverletzung, Suizid, Medikamente, Alkohol oder Unfälle deutet. Keine Messer, keine Tabletten, keine Gleise, keine Höhe.
- Hände: erwachsen, unauffällig, ohne Schmuck, richtige Anzahl Finger; in allen Szenen dieselben, gleicher dunkelblauer Pulloverärmel.
- Keine Gesichter, keine Marken, keine Logos, keine lesbare Schrift. Geräte ohne Herstellerzeichen, schlichte schwarze Rahmen.
- Der grüne Bildschirm ist das Wichtigste: genau rechteckig (Ecken leicht gerundet), überall #00FF00, kein grüner Schein auf Händen oder Möbeln.'''

# ---------------------------------------------------------------- Ausgabe
ALLG = f'''# Bilder für „Blickwinkel“

Ein Kartenspiel fürs Handy mit einem Regelkern und mehreren Welten, die wie verschiedene Spiele aussehen. Du machst die Bilder, Claude baut sie ein und bewegt sie.
Privates Projekt. Dieser Ordner ist dein Arbeitsplatz, außerhalb änderst du nichts.

| Datei | Inhalt |
|---|---|
| `rot.md`, `gelb.md`, `blau.md` | Stil und vollständige Bildliste je Welt |
| `vorlage\\` | Bildschirmfotos der heutigen groben Entwürfe: zeigen Aufteilung und Ort, **nicht** den Stil |
| `fertig\\<welt>\\…` | hier landen die fertigen Bilder, Name und Größe genau wie in der Liste |
| `roh\\<welt>\\…` | Rohbilder, Fehlversuche, Zwischenschritte |
| `pruefe.py` | `python pruefe.py rot 1` prüft Welt und Stufe und legt `uebersicht_rot_1.png` an |
| `freistellen.py` | `python freistellen.py roh.png fertig.png 1024 1024 [magenta]` entfernt eine einfarbige Fläche und setzt auf Größe |
| `stand_<welt>.md` | dein Protokoll: was fertig ist, was offen, welcher Prompt gut lief |

## Regeln für jedes Bild
1. **PNG**, genaue Größe laut Liste. Größer erzeugen und verkleinern ist erwünscht, hochrechnen kleiner Bilder nicht.
2. **Durchsichtig** heißt echter Alphakanal mit sauberen Kanten. Kann dein Bildwerkzeug das nicht, erzeuge die Figur auf glattem Magenta #FF00FF (kommt sonst nirgends vor, kein Schatten darauf) und nimm `freistellen.py` oder ein besseres eigenes Verfahren. Kein Karomuster als Hintergrund, kein farbiger Saum.
3. **Grün #00FF00** in der Liste ist Absicht: Dort setzt das Spiel Inhalt ein.
4. Keine Schrift, keine Zahlen, keine Zeichen, keine Rahmen, keine Wasserzeichen im Bild.
5. Keine Kinder. Nichts Sexuelles. Kein Gemetzel. Nichts, was einer bestehenden Marke, Figur oder echten Person ähnelt.
6. **Einheitlich:** Lege zuerst ein Stilbild fest (`roh\\<welt>\\stil.png`) und gib es bei jeder weiteren Erzeugung als Vorlage mit. Die Bilder einer Welt müssen aussehen wie von einer Hand.
7. Auf dem Handy ist das meiste klein: klare Umrisse, starke Hell-Dunkel-Unterschiede. Prüfe jedes Bild auch auf 150 Punkte verkleinert.
8. Bilder erzeugst du mit deinem Bildmodell. **Nicht** mit Python-Grafik, SVG oder Formen nachbauen; Skripte nur zum Freistellen, Zuschneiden und Prüfen.

## Arbeitsweise
- Reihenfolge der Liste, Stufe 1 zuerst. Stufe 2 erst, wenn du dafür einen eigenen Auftrag bekommst.
- Jedes fertige Bild selbst **ansehen**: richtige Richtung, Hände, Füße auf der Linie, nichts abgeschnitten, passt zum Stilbild? Sonst neu, höchstens vier Versuche, dann den besten nehmen und in `stand_<welt>.md` vermerken.
- Reicht dein Kontingent nicht, hör sauber auf: `stand_<welt>.md` nachführen. Der nächste Lauf macht dort weiter und überspringt, was in `fertig\\` liegt und gut ist.
- Fertig bist du, wenn `pruefe.py` für die Stufe keinen Fehler meldet und du die Übersicht angesehen hast.
'''
open(Z + '/LIES-MICH.md', 'w', encoding='utf-8').write(ALLG)
for w, t, s in (('rot', 'Rot: Verlies', ROT), ('gelb', 'Gelb: Handelshaus', GELB), ('blau', 'Blau: Bildschirme des Alltags', BLAU)):
    o = [f'# {t}\n\nZuerst `LIES-MICH.md` lesen, die Regeln dort gelten für jedes Bild.\n\n## Stil\n{s}\n']
    for st in (1, 2):
        l = [x for x in L if x['datei'].startswith(w + '/') and x['stufe'] == st]; o.append(f'## Stufe {st}: {len(l)} Bilder\n\n| Datei in `fertig\\` | Größe | Art | Inhalt |\n|---|---|---|---|\n' + ''.join(f"| `{x['datei']}` | {x['b']}×{x['h']} | {'durchsichtig' if x['alpha'] else 'deckend'}{', grüne Fläche' if x.get('gruen') else ''} | {x['text']} |\n" for x in l)); print(w, st, len(l))
    open(f'{Z}/{w}.md', 'w', encoding='utf-8').write('\n'.join(o))
json.dump(L, open(Z + '/liste.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for n in ('pruefe.py', 'freistellen.py'): open(f'{Z}/{n}', 'w', encoding='utf-8').write(open(f'{W}/bilder/{n}', encoding='utf-8').read())
kenn = set(re.findall(r'^    ([A-Z_]+)=G\(', open(W + '/werte.py', encoding='utf-8').read(), re.M)) - {'GHUL', 'SOELDNER', 'PLAGE', 'QUELLE', 'WAECHTER', 'BAU', 'STURM'}; assert kenn == set(FIG) == set(GES) == set(TH), (kenn ^ set(FIG), kenn ^ set(GES), kenn ^ set(TH))
