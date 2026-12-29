/* Wörter der ruhenden SNES-Fassung: die alten Kernwörter. Die App nimmt skins/worte.txt. */
const TT = {
  bauart: ['Standard', 'Rüstung', 'Gift', 'viele Karten', 'großer Treffer', 'Leben als Preis', 'Stress als Preis', 'allgemein'],
  rang: ['schwach', 'mittel', 'stark', 'Boss'],
  wirkung(op, n, m) {
    const p = n == 100 ? '' : `${n} % `;
    return {
      SCH: `Schaden ${n}` + (m > 1 ? `, ${m}-mal` : ''), SCHA: `Schaden ${n} an alle`, SCH_RUE: p ? `Schaden = ${p}deiner Rüstung` : 'Schaden = deine Rüstung', SCH_KART: `Schaden ${n} je gespielter Karte dieser Runde (diese zählt mit)`,
      SCH_FEHL: `Schaden = ${p}deines fehlenden Lebens`, SCH_STR: p ? `Schaden = ${p}deines Stress` : 'Schaden = dein Stress', SCH_ENE: `Schaden ${n} je Energie`, SCH_DECK: `Schaden ${n} minus Karten im Deck`,
      RUE: `Rüstung +${n}`, RUE_ENE: `Rüstung +${n} je Energie`, RUE_STR: p ? `Rüstung +${p}deines Stress` : 'Rüstung + dein Stress', RUE_GIFT: `Rüstung +${p}${p ? 'des Gifts' : 'Gift'} auf dem Ziel`, RUE_MAL: `deine Rüstung ×${n}`,
      GIFT: `Gift +${n}`, GIFTA: `Gift +${n} auf alle`, GIFT_MAL: `Gift auf dem Ziel ×${n}`, GIFT_JETZT: `alles Gift auf dem Ziel wirkt ${n}-mal zusätzlich`,
      ZIEH: n ? `ziehe ${n}` : '', ENE: `Energie +${n}`, ENE_N: `nächste Runde Energie +${n}`, LEB: `Leben +${n}`, STRESS_AB: `Stress −${n} (nicht unter Grundstress)`,
      DOPP: `nächster Schaden ×${n}`, STAERKE: `dieser Kampf: jeder Schaden +${n}`, FESTER: `dieser Kampf: jede Rüstungskarte +${n}`, JEDE: `dieser Kampf: jede weitere Karte macht Schaden ${n} an alle`,
      TOT_LEB: `besiegt sie das Ziel: Leben +${n}`, TOT_BEUTE: `besiegt sie das Ziel: Beute +${n}`,
    }[op];
  },
  regel(id, n) {
    return {
      RUE_BLEIBT: 'Rüstung verfällt nicht mehr', RUE_TRIFFT: 'Rüstung, die den Zug der Gegner übersteht, macht allen so viel Schaden', RUE_STRESS: 'Kampfbeginn: Rüstung + dein Stress', GIFT_ZWEI: 'Gift auf Gegnern wirkt 2-mal je Runde',
      GIFT_ERBE: `Stirbt ein Gegner, geht sein Gift ${n}-fach auf alle anderen über`, GIFT_START: `Kampfbeginn: Gift ${n} auf alle Gegner`, GIFT_LAEHMT: `Angriffe eines Gegners: minus sein Gift, höchstens −${n} %`, KETTE: `jede ${n}. Karte einer Runde: Energie +1 und ziehe 1`,
      KETTE_SCH: `Schaden +${n} je Karte, die in dieser Runde schon gespielt wurde`, KARTE_PLUS: `je Runde ${n} Karte mehr`, ENERGIE_PLUS: `je Runde ${n} Energie mehr`, ENERGIE_BLEIBT: 'übrige Energie bleibt für die nächste Runde', ERSTER: 'die erste Schadenskarte jeder Runde macht doppelten Schaden',
      WUNDE: `Schaden +1 je ${n} fehlendes Leben`, BLUT_RUE: `kostet eine Karte Leben: Rüstung + das ${n}-Fache`, NACH_KAMPF: `nach jedem Kampf Leben +${n}`, STRESS_SCH: `Schaden +1 je ${n} Stress`, STRESS_ZIEH: `kostet eine Karte Stress: ziehe ${n}`,
      HALB_ENE: `Leben bei Rundenbeginn höchstens halb: Energie +${n}`, LEBEN_PLUS: `Höchstleben +${n}, sofort Leben +${n}`, PLATZ: `bei der Heimkehr ${n} Karte mehr behalten`, DUENN: `Deck hat höchstens ${n} Karten: je Runde Energie +1`, WAHL: `nach jedem Kampf ${n} Angebot mehr, schon verbessert`,
    }[id];
  },
  schritt(op, n, m, wert) {                                /* wert: Zahl beim jetzigen Stress */
    return { ANG: `Schaden ${wert}` + (m > 1 ? `, ${m}-mal` : ''), RUE: `Rüstung +${wert}`, RUEA: `Rüstung +${wert} für alle Gegner`, HEIL: `Leben +${wert} für alle Gegner`, WUT: `sein Schaden steigt um ${wert}`, GIFT: `Gift +${wert} auf dich`, STRESS: `Stress +${n}`,
      RUF: `holt ${m} Gegner (${TT.gegner[DATEN.gegner[n] && DATEN.gegner[n].id]})`, BEUTE: `nimmt ${n} Beute`, BRECH: 'entfernt deine Rüstung', FLUCHT: 'flieht mit seiner Beute', WARTE: 'nichts' }[op];
  },
  gegner: { ANGREIFER: 'Schaden', WACHSER: 'Schaden wächst', PANZER: 'Rüstung', GIFTER: 'Gift', STRESSER: 'Stress', KLEIN: 'klein', KLEIN_GIFT: 'klein, Gift', TEILER: 'teilt sich', TEIL: 'Teil', STACHEL: 'Gegenschaden', UHR: 'sammelt an', HELFER: 'hilft anderen', ZAEHER: 'Schadensgrenze', ZAEHLER: 'zählt Karten', BRECHER: 'bricht Rüstung', DIEB: 'nimmt Beute', RAECHER: 'Vergeltung',
    B_WACHS: 'Boss: wächst', B_RUFER: 'Boss: holt andere', B_UHR: 'Boss: sammelt an', B_STRESS: 'Boss: Stress und Gift', B_SPIEGEL: 'Boss: zählt Karten' },
  eigen(k, n, wert) {
    return { DORNEN: `je Treffer einer Karte auf ihn: Schaden ${wert} an dir`, LIMIT: `verliert höchstens ${wert} Leben je Runde, Gift zählt nicht`, KARTEN: `ab deiner ${n + 1}. Karte einer Runde: je Karte steigt sein Schaden um 1`, RACHE: `stirbt ein anderer: sein Schaden steigt um ${n}`, TEILT: 'bei halbem Leben: wird zu zwei Gegnern mit je dem restlichen Leben' }[k];
  },
  gib: { LEBEN: n => `Leben −${n}`, STRESS: n => `Stress +${n}`, BEUTE: n => `Beute −${n}` },
  bekomme: { LEBEN: n => `Leben +${n}`, STRESS: n => `Stress −${n}`, BEUTE: n => `Beute +${n}`, UPGRADE: n => `${n} Karte verbessern`, ENTSORGEN: n => n > 1 ? `bis zu ${n} Karten entsorgen` : '1 Karte entsorgen', KOPIE: () => '1 Karte verdoppeln', KARTE: n => `1 von 3 Karten auf Stufe ${n}` },
};
