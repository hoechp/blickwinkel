"""Alle Zahlen des Spiels an einer Stelle. Kern, Bots und jeder Skin ziehen daraus (bau.py erzeugt C-Tabellen und daten.js).

Wirkung = (Kürzel, n[, m]); n und m sind eine Zahl oder drei (Stufe 0, 1, 2). Kosten ebenso. Kosten 'X' = alle Energie."""

# ------------------------------------------------ Grundwerte
GRUND = dict(
    LEBEN=70, ENERGIE=3, HAND=5, HANDMAX=10,
    DECK=10,              # Aufbruch: behaltene Karten, aufgefüllt mit Standardkarten auf so viele
    BEHALTEN=3,
    STRESS_PRO=4,         # je Punkt Stress: Gegner +4 % Leben und Angriff, multiplikativ
    STRESS_TIEFE=4,       # Hinweg: je so viel Tiefe kostet jeder Kampf 1 Stress mehr
    STRESS_WEH=6,         # Kampfende: je so viel Leben, das Gegner genommen haben, Stress +1 …
    STRESS_HEIL=1,        # … und ganz ohne Verlust Stress minus so viel (nicht gegen schwache Gegner, sonst lohnt nur noch das Abgrasen kurzer Wege)
    SOCKEL_PLUS=2,        # jeder Aufbruch hebt den Grundstress um so viel
    RUECK=70,             # % je Begegnung des Hinwegs, auf dem Rückweg wiederzukehren
    BESONDERS=55,         # % je Kreuzung, dass einer der Wege etwas Besonderes ist (Doppelpack, Langes, Bau, Wertvolles)
    HILFE_RUNDEN=3,       # so viele Runden hilft das Gute aus einem Doppelpack
    DAZU_BEUTE=50,        # was man dazunimmt, bringt je schon offener Begegnung so viel % mehr Beute
    UHR=4,                # alle so viele Runden eines Durchgangs steigt der Stress um 1
    ZIELE=(250, 500, 900),   # Vorhaben klein, mittel, groß: so viel übrige Beute muss über alle Durchgänge zusammenkommen
    HEIL=24, HEIL_PREIS=20,   # zu Hause: eine Portion Leben und ihr Preis
    RUHE=3, RUHE_PREIS=24,    # eine Portion Stress weniger (nie unter den Grundstress) und ihr Preis
    PREIS=75,            # Preise der Dauerregeln in % der Tabelle unten
    ANGEBOTE=3, REGELN=3,
    PASSEND=35,           # % der Kartenangebote kommen aus der stärksten Bauart im Deck, der Rest reihum aus allen anderen
    TAUSCH_CHANCE=30,     # % je Kreuzung, dass ein Weg ein Tausch ist
    TIEF_AB=3, TIEF_BEUTE=3,   # ab der nächsten Tiefe kommt je Schritt noch so viel Beute dazu: Mut lohnt sich
    FUND_TIEFE=6,         # % je Tiefe, dass eine angebotene Karte schon verbessert ist
    BEUTE_TIEFE=3,        # Beute je Kampf auf dem Hinweg zusätzlich: Tiefe * n / 2
    START_STUFE=1,        # Stufe der drei Karten zur Wahl am Anfang
    GEGNER_PROZENT=70,    # Gegnerwerte bei 0 Stress in % der Tabelle unten
)

# ------------------------------------------------ Karten: Bauart, Seltenheit (3 häufig, 2, 1 selten), Kosten, Wirkungen
# Bauarten: R Rüstung, G Gift, K Kette (viele Karten), W Wucht (ein großer Treffer), L Leben als Preis, S Stress als Preis, A allgemein
def K(art, h, e, w, stress=0, leben=0, einmal=0, bleibt=0): return dict(art=art, h=h, e=e, w=w, stress=stress, leben=leben, einmal=einmal, bleibt=bleibt)
KARTEN = dict(
    S1=K('-', 0, 1, [('SCH', (6, 9, 13))]),
    S2=K('-', 0, 1, [('RUE', (5, 8, 12))]),
    # R: Rüstung wird zur Waffe
    R1=K('R', 3, 1, [('RUE', (8, 11, 16))]),
    R2=K('R', 2, (1, 1, 0), [('SCH_RUE', (100, 130, 150))]),
    R3=K('R', 1, (1, 0, 0), [('RUE_MAL', (2, 2, 2)), ('ZIEH', (0, 0, 1))], einmal=1),
    R4=K('R', 3, 1, [('RUE', (5, 7, 10)), ('SCH', (5, 7, 10))]),
    R5=K('R', 2, 2, [('RUE', (15, 21, 30))], bleibt=1),
    R6=K('R', 2, 1, [('FESTER', (2, 3, 5))], einmal=1),
    # G: Gift verliert sich nicht, jede Runde zählt
    G1=K('G', 3, 1, [('GIFT', (5, 8, 12))]),
    G2=K('G', 2, 1, [('GIFTA', (3, 4, 6))]),
    G3=K('G', 1, (1, 0, 0), [('GIFT_MAL', (2, 2, 3))], einmal=1),
    G4=K('G', 2, (1, 1, 0), [('SCH', (4, 6, 8)), ('GIFT_JETZT', (1, 2, 3))]),
    G5=K('G', 3, 1, [('RUE', (5, 7, 9)), ('GIFT', (2, 3, 5))]),
    G6=K('G', 2, (1, 0, 0), [('RUE_GIFT', (100, 120, 200))]),
    # K: viele Karten in einer Runde
    K1=K('K', 3, 0, [('SCH', (4, 7, 11))]),
    K2=K('K', 2, 1, [('SCH_KART', (3, 5, 8))]),
    K3=K('K', 3, (1, 0, 0), [('ZIEH', (2, 2, 3))]),
    K4=K('K', 1, 0, [('ENE', (1, 2, 2)), ('ZIEH', (1, 1, 2))], einmal=1),
    K5=K('K', 3, 0, [('RUE', (3, 6, 10))]),
    K6=K('K', 1, 1, [('JEDE', (2, 3, 5))], einmal=1),
    # W: sparen, verdoppeln, einmal zuschlagen
    W1=K('W', 3, 2, [('SCH', (15, 21, 30))]),
    W2=K('W', 2, 3, [('SCH', (27, 37, 52))], bleibt=1),
    W3=K('W', 1, (1, 0, 0), [('DOPP', (2, 2, 3))], bleibt=1),
    W4=K('W', 2, 'X', [('SCH_ENE', (8, 11, 15))]),
    W5=K('W', 3, 1, [('RUE', (5, 8, 11)), ('ENE_N', (1, 1, 2))]),
    W6=K('W', 2, 'X', [('RUE_ENE', (7, 10, 14))]),
    # L: Leben ist auch nur eine Währung
    L1=K('L', 3, 0, [('SCH', (12, 17, 25))], leben=3),
    L2=K('L', 2, 1, [('SCH_FEHL', (50, 75, 110))]),
    L3=K('L', 2, 0, [('ENE', (1, 1, 2)), ('ZIEH', (1, 2, 2))], leben=(3, 3, 2)),
    L4=K('L', 2, 1, [('SCH', (8, 11, 15)), ('TOT_LEB', (4, 6, 8))]),
    L5=K('L', 3, 0, [('RUE', (10, 15, 24))], leben=(3, 3, 2)),
    L6=K('L', 1, 2, [('SCH', (8, 12, 18)), ('LEB', (6, 9, 14))], einmal=1),
    # S: jetzt mächtig, später zahlen
    T1=K('S', 3, 0, [('SCH', (14, 19, 27))], stress=1),
    T2=K('S', 3, 1, [('SCH', (4, 5, 7)), ('SCH_STR', (45, 65, 90))]),
    T3=K('S', 2, 0, [('ENE', (2, 2, 3)), ('ZIEH', (0, 1, 2))], stress=1, einmal=1),
    T4=K('S', 2, 1, [('SCHA', (12, 17, 24))], stress=1),
    T5=K('S', 3, 1, [('RUE', (4, 6, 8)), ('RUE_STR', (40, 50, 70))]),
    T6=K('S', 1, (2, 2, 1), [('STRESS_AB', (1, 1, 1)), ('RUE', (6, 9, 14))], einmal=1),
    # A: passt in vieles
    A1=K('A', 3, 1, [('SCHA', (7, 10, 15))]),
    A2=K('A', 2, 1, [('SCH', (3, 4, 5), (3, 3, 4))]),
    A3=K('A', 1, 1, [('STAERKE', (3, 4, 6))], einmal=1),
    A4=K('A', 2, 1, [('SCH_DECK', (20, 26, 36))]),
    A5=K('A', 2, 1, [('SCH', (9, 13, 19)), ('TOT_BEUTE', (3, 4, 6))]),
)

# ------------------------------------------------ Regeln der Basis: Preis, Wirkung (Kürzel, n), Bauart
REGELN = dict(
    RUE_BLEIBT=(48, 0, 'R'),      # Rüstung verfällt nicht
    RUE_TRIFFT=(40, 0, 'R'),      # Rüstung, die den Zug der Gegner übersteht, trifft alle Gegner
    RUE_STRESS=(28, 0, 'RS'),     # Kampfbeginn: Rüstung in Höhe des Stress
    GIFT_ZWEI=(52, 0, 'G'),       # Gift wirkt zweimal je Runde
    GIFT_ERBE=(22, 2, 'G'),       # Stirbt ein Gegner, geht sein Gift n-fach auf alle anderen über
    GIFT_START=(28, 3, 'G'),      # Kampfbeginn: alle Gegner n Gift
    KETTE=(44, 3, 'K'),           # Jede n. Karte einer Runde: Energie +1, 1 Karte ziehen
    KARTE_PLUS=(36, 1, 'KA'),     # n Karten mehr je Runde
    ENERGIE_PLUS=(56, 1, 'WA'),   # n Energie mehr je Runde
    ENERGIE_BLEIBT=(20, 0, 'W'),  # ungenutzte Energie bleibt
    ERSTER=(48, 0, 'W'),          # der erste Schaden jeder Runde ist verdoppelt
    WUNDE=(32, 5, 'L'),           # je n fehlendem Leben: Schaden +1
    BLUT_RUE=(26, 4, 'L'),        # Karte kostet Leben: Rüstung n mal so viel
    NACH_KAMPF=(32, 5, 'L'),      # nach jedem Kampf n Leben heilen
    STRESS_SCH=(36, 5, 'S'),      # je n Stress: Schaden +1
    STRESS_ZIEH=(24, 2, 'S'),     # Karten, die Stress kosten, ziehen n Karten nach
    GIFT_LAEHMT=(44, 50, 'G'),    # Angriffe eines Gegners: minus sein Gift, höchstens n % weniger
    KETTE_SCH=(40, 2, 'K'),       # Schaden +n je Karte, die in dieser Runde schon gespielt wurde
    HALB_ENE=(20, 2, 'L'),        # Leben bei Rundenbeginn höchstens halb: n Energie mehr
    LEBEN_PLUS=(24, 30, 'A'),     # Höchstleben +n, sofort n heilen
    PLATZ=(28, 1, 'A'),           # n Karten mehr behalten
    DUENN=(28, 10, 'A'),           # Deck höchstens n Karten: 1 Energie mehr je Runde
    WAHL=(20, 1, 'A'),            # n Angebote mehr nach jedem Kampf, schon verbessert
)

# ------------------------------------------------ Gegner: Leben, Muster (reihum), Eigenheiten
# Muster: (Kürzel, n[, m]); ANG n m-mal, RUE sich, RUEA allen, WUT eigener Angriff wächst, GIFT/STRESS dem Spieler, HEIL allen,
# RUF holt m Gegner der Art n, BEUTE stiehlt, FLUCHT, BRECH nimmt die Rüstung vor dem Treffer, WARTE nichts
def G(leben, muster, **eigen): return dict(leben=leben, muster=muster, eigen=eigen)
GEGNER = dict(
    ANGREIFER=G(24, [[('ANG', 9)], [('ANG', 12)], [('ANG', 7), ('RUE', 6)]]),
    WACHSER=G(38, [[('ANG', 6), ('WUT', 2)]]),
    PANZER=G(32, [[('RUE', 14)], [('ANG', 11), ('RUE', 6)]]),
    GIFTER=G(28, [[('ANG', 4), ('GIFT', 1)], [('ANG', 8)]]),
    STRESSER=G(27, [[('ANG', 6), ('STRESS', 1)], [('ANG', 11)]]),
    KLEIN=G(13, [[('ANG', 5)], [('ANG', 4), ('RUE', 3)]]),
    KLEIN_GIFT=G(11, [[('ANG', 4)], [('GIFT', 1)]]),
    TEILER=G(44, [[('ANG', 8)], [('ANG', 5, 2)]], TEILT='TEIL'),
    TEIL=G(22, [[('ANG', 5)], [('ANG', 3), ('RUE', 4)]]),
    STACHEL=G(30, [[('ANG', 6)], [('RUE', 7), ('ANG', 4)]], DORNEN=2),
    UHR=G(46, [[('RUE', 5)], [('ANG', 4)], [('ANG', 25)]]),
    HELFER=G(24, [[('RUEA', 7)], [('ANG', 4), ('HEIL', 5)]]),
    ZAEHER=G(36, [[('ANG', 7)], [('ANG', 10)]], LIMIT=13),
    ZAEHLER=G(40, [[('ANG', 6)], [('ANG', 8)]], KARTEN=4),
    BRECHER=G(42, [[('ANG', 7)], [('BRECH', 0), ('ANG', 9)]]),
    DIEB=G(34, [[('WERT', 4)], [('WERT', 5)], [('WERT', 7)], [('WERT', 9)], [('STRESS', 2), ('FLUCHT', 0)]], FREI=1),   # wird jede Runde wertvoller, dann ist es zu spät
    RAECHER=G(26, [[('ANG', 6)], [('ANG', 4), ('RUE', 5)]], RACHE=4),
    # Doppelpack: Ist das Schlechte erledigt, hilft das Gute eine Weile. GUT 1 = trifft alles Offene, 2 = heilt; HILFT = wie viel je Runde
    GHUL=G(27, [[('ANG', 8)], [('ANG', 5), ('RUE', 5)]]),
    SOELDNER=G(1, [[('WARTE', 0)]], GUT=1, HILFT=8),
    PLAGE=G(30, [[('ANG', 6)], [('ANG', 4), ('RUE', 6)]]),
    QUELLE=G(1, [[('WARTE', 0)]], GUT=2, HILFT=5),
    # Groß, aber nicht heftig. FREI: darf man vor der Haustür zurücklassen
    WAECHTER=G(105, [[('WARTE', 0)], [('ANG', 9)], [('RUE', 8)]], FREI=1),
    # Erst aufbauen (mit Rüstung; ein wenig geht von selbst), dann bewährt es sich. ENTSPANNT = Stress weniger, wenn es geschafft ist
    BAU=G(40, [[('BAU', 3)]], BAUT='STURM', FREI=1),
    STURM=G(50, [[('ANG', 11)], [('ANG', 6, 2)], [('ANG', 15)]], ENTSPANNT=4),
    # Bosse
    B_WACHS=G(100, [[('ANG', 9), ('WUT', 2)], [('RUE', 12), ('ANG', 6)], [('ANG', 5, 3)]]),
    B_RUFER=G(92, [[('RUF', 'KLEIN', 2)], [('ANG', 10)], [('RUEA', 8), ('ANG', 6)], [('ANG', 14)]]),
    B_UHR=G(120, [[('RUE', 10)], [('ANG', 8)], [('RUE', 10)], [('BRECH', 0), ('ANG', 34)]]),
    B_STRESS=G(96, [[('STRESS', 1), ('ANG', 9)], [('ANG', 7, 2)], [('STRESS', 1), ('GIFT', 1)]]),
    B_SPIEGEL=G(105, [[('ANG', 8)], [('ANG', 6), ('RUE', 10)]], KARTEN=2, DORNEN=1),
)

# ------------------------------------------------ Kämpfe: Rang (0 schwach, 1 mittel, 2 stark, 3 Boss), Gegner, Beute, Stress fürs Antreten
KAEMPFE = [
    (0, ['ANGREIFER'], 5, 0), (0, ['KLEIN', 'KLEIN'], 5, 0), (0, ['GIFTER'], 6, 0), (0, ['KLEIN', 'KLEIN_GIFT'], 6, 0),
    (0, ['STRESSER'], 6, 0),
    (1, ['WACHSER'], 9, 1), (1, ['PANZER'], 9, 1), (1, ['KLEIN', 'KLEIN', 'KLEIN'], 9, 1), (1, ['STACHEL'], 9, 1),
    (1, ['ANGREIFER', 'HELFER'], 10, 1), (1, ['ZAEHER'], 10, 1), (1, ['UHR'], 10, 1), (1, ['STRESSER', 'KLEIN'], 11, 2), (1, ['TEILER'], 10, 1),
    (2, ['ZAEHLER', 'KLEIN'], 15, 2), (2, ['BRECHER', 'HELFER'], 16, 2), (2, ['RAECHER', 'RAECHER'], 15, 2), (2, ['GIFTER', 'PANZER'], 16, 2),
    (2, ['WACHSER', 'KLEIN_GIFT', 'KLEIN_GIFT'], 16, 2), (2, ['TEILER', 'HELFER'], 18, 3), (2, ['STACHEL', 'ZAEHER'], 18, 3),
    (3, ['B_WACHS'], 32, 4), (3, ['B_RUFER'], 32, 4), (3, ['B_UHR'], 32, 4), (3, ['B_STRESS'], 35, 3), (3, ['B_SPIEGEL'], 32, 4),
    # Besonderes, letzte Zahl: ab welcher Tiefe
    (0, ['DIEB'], 3, 0, 0), (1, ['DIEB', 'ANGREIFER'], 9, 1, 2),
    (0, ['GHUL', 'SOELDNER'], 5, 0, 0), (0, ['PLAGE', 'QUELLE'], 5, 0, 0),
    (2, ['WAECHTER'], 26, 1, 1), (2, ['BAU'], 22, 0, 1),
]
# Rang je Tiefe, Gewichte schwach/mittel/stark/Boss; letzter Eintrag gilt weiter. Der Rückweg führt durch dieselben Tiefen
# zurück, überspringt einige und bringt dort, was auf dem Hinweg nicht gewählt wurde (5 tief, 2 Begegnungen: etwa Tiefe 4 und 2)
RANG_HIN = [(100, 0, 0, 0), (80, 20, 0, 0), (40, 60, 0, 0), (15, 70, 15, 0), (5, 55, 28, 12), (0, 45, 38, 17), (0, 32, 45, 23)]

# ------------------------------------------------ Tausch: Begegnung ohne Kampf. Je zwei Möglichkeiten (gib, n, bekomme, n), ablehnen geht immer
TAUSCH = [
    [('LEBEN', 8, 'UPGRADE', 1), ('STRESS', 1, 'UPGRADE', 1)],
    [('STRESS', 2, 'ENTSORGEN', 2), ('LEBEN', 5, 'ENTSORGEN', 1)],
    [('BEUTE', 8, 'LEBEN', 18), ('STRESS', 2, 'LEBEN', 14)],
    [('LEBEN', 10, 'STRESS', 3), ('BEUTE', 9, 'STRESS', 3)],
    [('LEBEN', 9, 'KOPIE', 1), ('BEUTE', 7, 'KOPIE', 1)],
    [('STRESS', 3, 'BEUTE', 15), ('LEBEN', 9, 'BEUTE', 12)],
    [('LEBEN', 6, 'KARTE', 1), ('BEUTE', 8, 'KARTE', 2)],      # Karte: 3 zur Wahl, schon auf dieser Stufe
]

# ------------------------------------------------ Computerspieler: Mitspieler für Skins und Maßstab fürs Balancing
# koennen 0–4 (nur Anzeige) · knoten Suchtiefe je Runde · probe/laeufe Probekämpfe · rausch Fehlgriffe · proben 1 = prüft Angebote im Probekampf
# mut % Todesrisiko, das er beim Weitergehen hinnimmt (proben=1) · umkehr % Leben, unter dem er umkehrt (proben=0) · tiefe spätestens dann heim
# angst % Gewicht des eigenen Lebens · gier 16tel je Beute · vergisst % Runden, in denen er nicht auf die Absichten schaut · sammelt nimmt lieber Karten
def B(koennen, stil, test=0, **w): return dict(dict(knoten=500, probe=60, laeufe=6, rausch=0, proben=1, familie=0, mut=12, umkehr=50, tiefe=7, stressw=26, famw=6, angst=100, gier=14, vergisst=0, sammelt=0, basis=0, regelw=10, allein=0, dazu=25, spart=8, ziel=0, ruhew=60), koennen=koennen, stil=stil, test=test, **w)
schwach = dict(proben=0, gier=11)
BOTS = dict(
    ZUFALL=B(0, 'spielt fast zufällig', **schwach, knoten=4, rausch=40, umkehr=40, tiefe=6, vergisst=60),
    ANFAENGER=B(1, 'übersieht oft die Absichten', **schwach, knoten=25, rausch=14, umkehr=60, tiefe=6, vergisst=25),
    DRAUFGAENGER=B(1, 'greift nur an, kehrt zu spät um', proben=0, gier=22, knoten=60, rausch=4, umkehr=30, tiefe=9, angst=45),
    AENGSTLICH=B(2, 'blockt viel, kehrt früh um', **schwach, knoten=80, rausch=4, umkehr=90, tiefe=3, angst=170),
    SAMMLER=B(2, 'nimmt jede Karte', **schwach, knoten=120, rausch=3, umkehr=75, tiefe=5, sammelt=6),
    MITTEL=B(2, 'solide, ohne Plan', **schwach, knoten=120, rausch=3, umkehr=75, tiefe=5),
    GUT=B(3, 'prüft jede Wahl', ),
    GIERIG=B(3, 'geht weiter, als gut ist', mut=30, tiefe=12, gier=22),
    BAU_R=B(3, 'baut auf Rüstung', familie=1), BAU_G=B(3, 'baut auf Gift', familie=2), BAU_K=B(3, 'baut auf Ketten', familie=3),
    BAU_W=B(3, 'baut auf große Treffer', familie=4), BAU_L=B(3, 'zahlt mit Leben', familie=5), BAU_S=B(3, 'zahlt mit Stress', familie=6),
    MEISTER=B(4, 'denkt lange nach', knoten=1500, probe=120, laeufe=12, mut=15, tiefe=9),
    NURHEIL=B(3, 'heilt immer', test=1, basis=1), NURSTRESS=B(3, 'baut immer Stress ab', test=1, basis=2), NURREGEL=B(3, 'kauft immer Regeln', test=1, basis=3), NIEHEIM=B(3, 'kehrt nie um', test=1, umkehr=-1, tiefe=99), KURZ=B(3, 'immer nur zwei Schritte', test=1, tiefe=2), EINZELN=B(3, 'nimmt nie etwas dazu', test=1, dazu=0), DAZU15=B(3, 'nimmt selten dazu', test=1, dazu=15), DAZU25=B(3, 'nimmt manchmal dazu', test=1, dazu=25), VOLL=B(3, 'nimmt dazu, was geht', test=1, dazu=300),
)

# Versuche ohne Dateiänderung: GRUND='{"STRESS_PRO":4}', REGEL='{"DUENN":10}' python3 bots/bericht.py …
import json as _j, os as _o
if _o.environ.get('ZIEL'):
    for _b in BOTS.values(): _b['ziel'] = int(_o.environ['ZIEL'])
for _r, _n in _j.loads(_o.environ.get('REGEL') or '{}').items(): REGELN[_r] = (REGELN[_r][0], _n, REGELN[_r][2])
if _o.environ.get('GRUND'): GRUND.update(_j.loads(_o.environ['GRUND']))
