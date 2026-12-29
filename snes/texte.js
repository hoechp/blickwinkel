/* Zieht die Texte der SNES-Ansicht aus snes/woerter.js (alte Kernwörter; die App benutzt skins/worte.txt). node snes/texte.js < daten.json > texte.json
   Im Text: \x01 = nächster eingesetzter Wert, \x02 n = Angriff n, \x03 n = Gegnerwert n beim jetzigen Stress */
const fs = require('fs'); const D = global.DATEN = JSON.parse(fs.readFileSync(0, 'utf8')); const TT = eval(fs.readFileSync('snes/woerter.js', 'utf8') + ';TT');
const kurz = (s, r) => r.reduce((a, [x, y]) => a.split(x).join(y), s), c = n => String.fromCharCode(n);
const KK = [['alles Gift auf dem Ziel wirkt ', 'alles Gift '], ['-mal zusätzlich', 'x'], ['Schaden = deine Rüstung', 'Schaden = Rüstung'], ['deiner Rüstung', 'der Rüstung'], ['deines ', 'vom '], ['fehlenden Lebens', 'fehlenden Leben']];
const kost = (k, s) => (k.e[s] < 0 ? 'X' : k.e[s]) + (k.leben[s] ? ` L-${k.leben[s]}` : '') + (k.stress ? ` S+${k.stress}` : '');
const zeilen = (k, s) => { const z = k.w.map(([o, n, m]) => TT.wirkung(o, n[s], m[s])).filter(Boolean); if (k.einmal) z.push('1-mal je Kampf'); if (k.bleibt) z.push('bleibt auf der Hand'); return z; };
const SK = [['entfernt deine Rüstung', 'bricht Rüstung'], ['sein Schaden steigt um', 'wächst um'], ['flieht mit seiner Beute', 'flieht mit Beute'], [' auf dich', '']];
const code = (o, n) => o == 'ANG' ? c(2) + c(n) : o == 'WUT' ? n : c(3) + c(n);
const T = {
  KL: D.karten.flatMap(k => [0, 1, 2].map(s => kost(k, s) + ': ' + kurz(zeilen(k, s).join(', '), KK))),
  KD: D.karten.flatMap(k => [0, 1, 2].map(s => `Energie ${k.e[s] < 0 ? 'alle' : k.e[s]}${k.leben[s] ? `, Leben -${k.leben[s]}` : ''}${k.stress ? `, Stress +${k.stress}` : ''}, Stufe ${s}, ${TT.bauart[k.art]}\n${zeilen(k, s).join('\n')}`)),
  RG: D.regeln.map(r => TT.regel(r.id, r.n)), GN: D.gegner.map(g => TT.gegner[g.id]), GE: D.gegner.map(g => Object.entries(g.eigen).map(([k, n]) => TT.eigen(k, n, c(3) + c(n || 1))).join('; ')),
  GS: D.gegner.flatMap(g => g.muster.map(z => z.map(([o, n, m]) => o == 'HEIL' ? 'alle Leb. +' + code(o, n) : o == 'RUEA' ? 'alle Rüst. +' + code(o, n) : kurz(TT.schritt(o, n, m, code(o, n)), SK)).join(', '))),
  JZ: ['Rüstung +\x01', 'ziehe \x01', 'Energie +\x01', 'Schaden \x01 an alle'], RA: TT.rang, TA: D.tausch.flatMap(t => t.map(([a, n, b, m]) => TT.gib[a](n) + ' → ' + TT.bekomme[b](m))),
  /* Verteilung der Rückwege je Tiefe */
  RV: Array.from({ length: 13 }, (_, n) => { const p = D.grund.RUECK / 100, l = []; for (let k = 0; k <= n; ++k) { let b = 1; for (let i = 0; i < k; ++i) b = b * (n - i) / (i + 1); const q = Math.round(100 * b * p ** k * (1 - p) ** (n - k)); if (q) l.push(`${k}: ${q} %`); } return l.join('   '); }),
  RR: ['So viele hiervon, von tief nach flach: '],
};
const g = D.grund;
const SEITEN = [
`Ziel: möglichst viele Begegnungen überstehen. Leben 0 = alles vorbei, auch die Basis. Das Ende kommt sicher: Der Grundstress steigt bei jedem Aufbruch, um 1, dann 2, dann 3 ...
Stress: je Punkt Gegner +${g.STRESS_PRO} %, multipliziert. Er kommt vom Weg und vom Kampf: je ${g.STRESS_WEH} verlorene Leben +1, ohne Verlust -${g.STRESS_HEIL} (nicht bei schwach).
Runde: ${g.HAND} Karten, Energie ${g.ENERGIE}. Gegner tun genau, was dasteht.
Schaden trifft erst Rüstung, dann Leben. Rüstung verfällt jede Runde. Gift geht an ihr vorbei, wirkt jede Runde und bleibt bis Kampfende.
Kartenzeile "1 L-3 S+1:" = kostet Energie 1, Leben 3, Stress +1. X = alle Energie.`,
`Nach jedem Kampf eins wählen: Karte, Verbesserung oder Entsorgen.
Nach Runde ${g.GEDULD} steigt der Schaden der Gegner jede Runde.
Umkehren: ab Tiefe ${g.UMKEHR_AB} mit ${g.UMKEHR} % Chance je Kreuzung, spätestens an der ${g.UMKEHR_SICHER}. Auf dem Rückweg kommt einiges von dem, was du nicht gewählt hast.
Beute zählt nur, wenn du heimkommst.
Basis: genau eines: heilen, Stress abbauen oder eine Dauerregel kaufen. Der Rest der Beute verfällt. Danach bis zu ${g.BEHALTEN} Karten behalten, der Rest wird Standard.`];
T.AL = SEITEN.flatMap(x => [0, 1, 2].map(i => x.slice(i * 240, i * 240 + 240))); if (SEITEN.some(x => x.length > 720)) throw 'Regelseite zu lang';
/* feste Texte der Ansicht */
Object.assign(T, { X: { TITEL: 'PROTOTYP, SKIN: TRANSPARENT', TITEL2: 'Nur Spielmechanik. Keine Namen, keine Bilder.', WEITER: 'weiterspielen', NEU: 'neue Partie', ANL: 'Regeln', KOPF1: 'Leben \x01/\x01 Stress \x01 (min \x01)', KOPF0: 'Begegnungen \x01', KOPF2: 'Reise \x01 Tiefe \x01 Beute \x01', KOPF3: 'Reise \x01 zurück \x01 Beute \x01',
  WEG: 'Einen Weg wählen', RWEG: 'Rückweg: noch \x01 von \x01, Tiefe \x01', KAMPF: 'Kampf, ', WBEUTE: ': Beute +\x01', TAUSCH: 'Tausch, kein Kampf', TAUSCHK: 'Tausch', UMK: 'Umkehren', STRESSP: 'Stress +\x01. ', LEBENP: ', Leben \x01: ', PFEIL: ' → ', BIS: 'Begegnungen bis zur Basis:\n', ETWA: 'etwa 70 % von \x01', ABLEHNEN: 'ablehnen',
  START: 'Zum Start: eine Karte wählen', LOHN: 'Eins wählen', VERB: 'eine Karte verbessern', ENTS: 'eine Karte entsorgen', NICHTS: 'nichts nehmen', WVERB: 'Welche Karte verbessern?', WENTS: 'Welche Karte entsorgen?', WKOP: 'Welche Karte verdoppeln?', ZURUECK: 'zurück', HOECHST: 'höchste Stufe', DANN: 'verbessert:\n', MAL: ' (\x01-mal)',
  BASIS: 'Basis: genau eines wählen', HEILEN: 'Heilen', ABBAU: 'Stress abbauen', DANACH: 'danach: Leben \x01/\x01, Stress \x01\n', ZULEG: '[zurückgelegt] ', PREIS: '\x01 Beute: ', FEHLT: 'fehlt \x01 Beute\n', YLEG: 'Y: zurücklegen für die nächste Heimkehr', BHINW: 'Die Beute ist danach weg.\n',
  BEH: 'Bis zu \x01 Karten behalten (\x01)', AUF: 'aufbrechen', BLEIBT: '☑ ', WEGK: '☐ ', DU: 'Energie \x01  Rüstung \x01  Gift \x01', RUNDE: 'Runde \x01  Ziehen \x01  Ablage \x01', BONUS1: ' alle +\x01', BONUS2: ' nächster x\x01', BONUS3: ' Rüst. +\x01', BONUS4: ' je Karte \x01', ENDE: 'Runde beenden', EDANN: 'dann Leben \x01', ESTR: ', Stress +\x01', SIEG: 'dann Kampf gewonnen', TOT: 'dann du stirbst', JETZT: 'jetzt: ', JSCH: 'Schaden \x01', JRUE: 'Rüstung +\x01', JRUM: 'Rüstung = \x01', ZIEL: 'Gegner wählen (A), zurück (B)', TREFF: 'danach Leben \x01, Rüstung \x01, Gift \x01', BESIEGT: 'danach besiegt',
  GZ: '\x01 L\x01/\x01 R\x01 G\x01 ', WEH: 'verloren: \x01 Leben, bei Sieg Stress ', GEDULD: 'Der Schaden der Gegner steigt.', ENDET: 'Leben 0. Ende.', E1: 'Begegnungen \x01\nReisen \x01, Bosse \x01\ngrößter Schaden einer Runde \x01\nStress \x01, Startzahl \x01-\x01\nzuletzt: ', TASTEN: 'A wählen START Runde beenden\nX Gegner Y Deck SELECT Regeln', TASTEN2: 'A wählen Y Deck SELECT Regeln', TASTENB: 'A wählen X Deck SELECT Regeln', DECK: 'Deck: \x01 Karten', EIGEN: 'Dauerregeln', KEINE: 'keine', GEGNER: 'Gegner', ZU: 'B: zurück' } });
process.stdout.write(JSON.stringify(T));
