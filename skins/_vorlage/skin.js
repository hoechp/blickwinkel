/* Vorlage für einen neuen Skin: Ordner kopieren (ohne _ am Anfang), Farbe wählen, bauen. Kleinster vollständig spielbarer Skin.
   Ein Skin entscheidet nur, WIE etwas aussieht und heißt. Was gilt, sagt allein der Kern:
     api.s        Zustand lesen (s.leben, s.stress, s.hand[i] …; alle Felder in kern/zustand.def)
     api.D        Daten aus werte.py (karten, regeln, gegner, kaempfe, tausch, grund, bots)
     api.K        darf(hand), zielt(karte), jetzt(hand, gegner) = wirkliche Werte samt Regeln und Boni, angriff(gegner, wert), kampfstress() = Stress bei Sieg jetzt, versuche(was, a, b) = Vorschau ohne Folgen
     api.zug(was, a, b)   einzige Art zu handeln; danach ruft der Rahmen zeige(api, ereignisse) auf
     api.mit      Mitspieler (Computer): je einer mit begeg, leben, stress, phase …; ohne Einfluss auf die Partie, frei als Beiwerk nutzbar */
(() => {
  const zeige = (api, ereignisse) => {
    const { s, C, D, K } = api, z = [], tat = (text, was, a = 0, b = 0) => z.push(`<button data-z="${was},${a},${b}">${text}</button>`), name = (k, st) => `${D.karten[k].id}/${st}`;
    if (s.phase == C.P_KAMPF) { for (let i = 0; i < s.hand_n; ++i) if (K.darf(i)) for (let g = 0; g < (K.zielt(s.deck_k[s.hand[i]]) ? s.g_n : 1); ++g) tat(`${name(s.deck_k[s.hand[i]], s.deck_s[s.hand[i]])} auf ${g + 1}`, C.T_SPIEL, i, g); tat('Runde beenden', C.T_FERTIG); }
    else if (s.phase == C.P_WEG) for (let i = 0; i < s.w_n; ++i) tat(['Kampf ' + s.w_id[i], 'Tausch ' + s.w_id[i], 'Umkehren'][[C.W_KAMPF, C.W_TAUSCH, C.W_UMKEHR].indexOf(s.w_art[i])], C.T_WAHL, i);
    else if (s.phase == C.P_LOHN) { for (let i = 0; i < s.b_n; ++i) tat(s.b_art[i] == C.B_KARTE ? name(s.b_k[i], s.b_s[i]) : s.b_art[i] == C.B_UPGRADE ? 'verbessern' : 'entsorgen', C.T_WAHL, i); tat('nichts', C.T_NICHTS); }
    else if (s.phase == C.P_KARTE || s.phase == C.P_BEHALTEN) { for (let i = 0; i < s.deck_n; ++i) tat(name(s.deck_k[i], s.deck_s[i]) + (s.phase == C.P_BEHALTEN && s.behalten[i] ? ' ✓' : ''), C.T_KARTE, i); s.phase == C.P_KARTE ? tat('zurück', C.T_NICHTS) : tat('Aufbrechen', C.T_FERTIG); }
    else if (s.phase == C.P_TAUSCH) { tat('erstes', C.T_WAHL, 0); tat('zweites', C.T_WAHL, 1); tat('ablehnen', C.T_NICHTS); }
    else if (s.phase == C.P_BASIS) { tat('heilen', C.T_WAHL, 0); tat('Stress abbauen', C.T_WAHL, 1); for (let i = 0; i < D.grund.REGELN; ++i) if (s.ang_r[i] >= 0) { tat(D.regeln[s.ang_r[i]].id, C.T_WAHL, i + 2); tat('zurücklegen', C.T_FEST, i); } }
    const gegner = s.phase == C.P_KAMPF ? Array.from({ length: s.g_n }, (_, i) => `${D.gegner[s.g_art[i]].id} ${s.g_leben[i]}/${s.g_max[i]} macht ${D.gegner[s.g_art[i]].muster[s.g_schritt[i]].map(x => x[0] + ' ' + (x[0] == 'ANG' ? K.angriff(i, x[1]) : x[1])).join(', ')}`).join('<br>') : '';
    api.ort.innerHTML = `<p>Leben ${s.leben}, Stress ${s.stress}, Beute ${s.beute}, Energie ${s.energie}, Begegnung ${s.begeg}${s.phase == C.P_ENDE ? ', Ende' : ''}</p><p>${gegner}</p>${z.join(' ')}`;
    api.ort.onclick = e => { const b = e.target.closest('[data-z]'); if (b) api.zug(...b.dataset.z.split(',').map(Number)); };
  };
  skin({ id: 'vorlage', farbe: 'keine', name: 'Vorlage', zeige });
})();
