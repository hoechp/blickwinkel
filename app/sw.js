/* Liefert die App ohne Netz aus dem Lager. Welche Fassung gilt, steht im Zeiger; neue Fassungen holt app.js und stellt den Zeiger um.
   Diese Datei ändert sich deshalb fast nie: Der Dienstwechsel des Browsers bleibt manchmal hängen und taugt nicht zum Aktualisieren. */
const ZEIGER = 'blickwinkel-zeiger';
const gilt = () => caches.open(ZEIGER).then(c => c.match('zeiger')).then(r => r && r.text());
addEventListener('install', e => { skipWaiting(); e.waitUntil((async () => {
  if (await gilt()) return;
  const { inhalt, dateien } = await (await fetch('fassung.json', { cache: 'no-store' })).json(); await (await caches.open('blickwinkel-' + inhalt)).addAll(dateien.map(d => new Request(d, { cache: 'reload' })));
  await (await caches.open(ZEIGER)).put('zeiger', new Response(inhalt));
})()); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method != 'GET' || e.request.cache == 'no-store' || e.request.cache == 'reload' && e.request.mode != 'navigate' || u.origin != location.origin) return;
  e.respondWith((async () => { const g = await gilt(), r = g && await (await caches.open('blickwinkel-' + g)).match(e.request.mode == 'navigate' ? './' : e.request, { ignoreSearch: true }); return r || fetch(e.request); })());
});
