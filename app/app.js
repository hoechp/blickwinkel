/* Nur in der installierbaren Fassung: offline bereithalten, neue Fassungen holen, Spielstand vor dem Aufräumen des Browsers schützen.
   Eine neue Fassung löst die alte beim Öffnen oder beim Weglegen ab. Ändert sie Regeln oder Werte und läuft noch eine Partie, wartet sie auf deren Ende. */
(() => {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  const DATEIEN = ['./', 'manifest.json', 'symbol-192.png', 'symbol-512.png', 'symbol-voll-192.png', 'symbol-voll-512.png'], ZEIGER = 'blickwinkel-zeiger', start = Date.now();
  let neu = null, sucht = null, beruehrt = false; addEventListener('pointerdown', () => beruehrt = true, { once: true });
  const laeuft = () => !api.erster && api.s.phase != api.C.P_ENDE, passt = () => neu && (neu.stand == DATEN.stand && neu.groesse == DATEN.groesse || !laeuft());
  const umstellen = async () => { await (await caches.open(ZEIGER)).put('zeiger', new Response(neu.inhalt)); };
  const wechseln = async () => { await umstellen(); location.reload(); };
  function melde() {
    const r = document.querySelector('#rahmen .rest'); if (!r || !neu) return; document.body.classList.add('neuda');
    r.innerHTML = '<button class="neu"></button>'; const b = r.firstChild; b.textContent = passt() ? 'neue Fassung laden' : 'neue Fassung nach dieser Partie';
    b.onclick = e => { e.stopPropagation(); if (passt() || confirm('Die neue Fassung ändert Regeln oder Werte. Jetzt laden beendet die laufende Partie. Trotzdem laden?')) wechseln(); };
  }
  const vorhanden = async c => { const l = new Set((await c.keys()).map(q => q.url)); return d => l.has(new URL(d, location.href).href); };
  /* Alte Lager weg; das der neuesten Fassung bleibt, auch halb gefüllt, damit das Laden dort weitergeht */
  async function raeume(neueste) {
    const z = await (await caches.open(ZEIGER)).match('zeiger'); if (!z || await z.text() != INHALT) return;
    for (const k of await caches.keys()) if (k.startsWith('blickwinkel-') && ![ZEIGER, 'blickwinkel-' + INHALT, 'blickwinkel-' + neueste].includes(k)) await caches.delete(k);
  }
  async function suche() {
    const f = await (await fetch('fassung.json', { cache: 'no-store' })).json(); await raeume(f.inhalt); if (f.inhalt == INHALT || neu && neu.inhalt == f.inhalt) return;
    const n = 'blickwinkel-' + f.inhalt, c = await caches.open(n), alt = await caches.open('blickwinkel-' + INHALT), l = f.dateien || DATEIEN, fest = l.filter(d => /^[bk]\//.test(d)), lose = l.filter(d => !fest.includes(d));
    /* Bilder und Klänge heißen nach ihrem Inhalt: Unverändertes wandert mit, und was ein unterbrochenes Laden schon geholt hat, bleibt da. Erst danach kommt die Seite selbst. */
    const hat = await vorhanden(c), offen = fest.filter(d => !hat(d));
    for (let i = 0; i < offen.length; i += 12) await Promise.all(offen.slice(i, i + 12).map(async d => { const da = await alt.match(d); return da ? c.put(d, da) : c.add(new Request(d, { cache: 'reload' })); }));
    await c.addAll(lose.map(d => new Request(d, { cache: 'reload' })));
    if (!(await (await c.match('./')).text()).includes(`INHALT = "${f.inhalt}"`)) return caches.delete(n);   /* mitten in einer Auslieferung erwischt: nächstes Mal */
    neu = f; if (passt() && !beruehrt && Date.now() - start < 8000) return wechseln(); melde();
  }
  const pruefe = () => sucht = sucht || suche().catch(() => { }).finally(() => sucht = null);
  const bereit = (async () => {
    /* die Vorgängerfassung kannte vielleicht noch nicht alle Dateien dieser Fassung */
    const c = await caches.open('blickwinkel-' + INHALT), da = (await (await caches.open(ZEIGER)).match('zeiger')); if (da && await da.text() == INHALT) { const hat = await vorhanden(c); for (const d of [...DATEIEN, ...Object.values(BILDER), ...Object.values(KLAENGE)]) if (!hat(d)) await c.add(new Request(d, { cache: 'reload' })).catch(() => { }); }
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await pruefe();
  })().catch(() => { });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState == 'visible') pruefe(); else if (neu && passt()) umstellen(); });
  api.nachZug = melde; api.app = { pruefe, bereit, stand: () => ({ inhalt: INHALT, neu, passt: passt() }) };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
})();
