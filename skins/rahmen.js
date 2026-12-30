/* Rahmen um alle Skins: hält Spiel, Verlauf, Spielstand und Mitspieler, schaltet um. Ein Skin meldet sich mit skin({...}) an:
   { id, farbe, name, zeige(api, ereignisse), taste?(api, e), weg?(api) }  – er zeichnet in api.ort und handelt nur über api.zug(). */
const SKINS = [], FARBEN = [['transparent', 'transparent'], ['rot', '#b3262e'], ['grün', '#3f8f4a'], ['gelb', '#e0a92b'], ['blau', '#2b5fb8']];
const skin = s => SKINS.push(s);
const KERN = kernLaden(WASM, DATEN), SPEICHER = 'deckbau-neu-1';
const api = { K: KERN, s: KERN.s, C: KERN.C, D: DATEN, ort: null, verlauf: [], mit: [], mitwahl: [], saat: [0, 0], ui: {} };
let aktiv = null, arbeiter = null;
/* ---- Flavor: Beiwerk der Skins (Beet, Möbel, Lied …). Eigener Speicher, getrennt vom Kern; er kann die Partie nicht berühren.
   Jeder Skin mit nebenher(api, ereignisse, vor) erfährt jeden Zug, auch wenn er gerade nicht zu sehen ist: Beim Umschalten ist seine Welt schon mitgewachsen. */
const FLAVOR = 'blickwinkel-flavor-2'; let beiwerk = {}; try { localStorage.removeItem('blickwinkel-flavor'); } catch (e) { } try { beiwerk = JSON.parse(localStorage.getItem(FLAVOR)); } catch (e) { } if (!beiwerk || typeof beiwerk != 'object' || Array.isArray(beiwerk)) beiwerk = {};
const istDing = x => !!x && typeof x == 'object' && !Array.isArray(x);
api.flavor = id => beiwerk[id] = istDing(beiwerk[id]) ? beiwerk[id] : {};
api.flavorSichern = () => { try { localStorage.setItem(FLAVOR, JSON.stringify(beiwerk)); } catch (e) { } };
const vorher = () => { const s = api.s, n = s.phase == api.C.P_ENDE ? 0 : s.g_n; return { phase: s.phase, zweck: s.zweck, w_art: Array.from(s.w_art), b_art: Array.from(s.b_art), begeg: s.begeg, reise: s.reise, leben: s.leben, rundsch: s.phase == api.C.P_KAMPF ? s.rundsch : 0, g: Array.from({ length: n }, (_, i) => ({ art: s.g_art[i], leben: s.g_leben[i] })), hand: Array.from(s.hand).slice(0, s.hand_n).map(i => [s.deck_k[i], s.deck_s[i]]) }; };
/* ---- Mitspieler: rechnen in einem eigenen Faden mit eigenem Kern, können die Partie also nicht berühren */
const ARBEIT = `let K; const F=['reise','tiefe','rueck','begeg','bosse','leben','lebenmax','stress','sockel','beute','phase','deck_n','maxrunde','k_id'];
onmessage=e=>{const m=e.data; if(m.wasm){K=kernLaden(m.wasm,m.D);K.arten=[];return}
 if(m.start){K.arten=m.start;K.arten.forEach((a,i)=>K.mit.start(i,a,m.saat[0],m.saat[1]))}
 K.arten.forEach((a,i)=>{K.mit.bis(i,m.bis);const z=K.mit.sicht(i),o={art:a,nr:m.nr,platz:i};F.forEach(f=>o[f]=z[f]);o.deck=Array.from(z.deck_k.slice(0,z.deck_n)).map((k,j)=>[k,z.deck_s[j]]);o.regel=Array.from(z.regel);postMessage(o)})}`;
let mitnr = 0;
function mitStart() {
  api.mit = []; ++mitnr; if (!api.mitwahl.length) return;
  if (!arbeiter) {
    arbeiter = new Worker(URL.createObjectURL(new Blob([document.getElementById('kernjs').textContent, ';', ARBEIT], { type: 'text/javascript' })));
    arbeiter.onmessage = e => { if (e.data.nr != mitnr) return; api.mit[e.data.platz] = e.data; aktiv && aktiv.mitspieler && aktiv.mitspieler(api); };
    arbeiter.postMessage({ wasm: WASM, D: DATEN });
  }
  arbeiter.postMessage({ start: api.mitwahl, saat: api.saat, bis: api.s.begeg, nr: mitnr });
}
/* ---- Partie */
function merke(e, rundsch) {
  const s = api.s, v = api.verlauf, l = v[v.length - 1];
  if (l && e) { let r = rundsch; for (const x of e) { if (x.t == api.C.E_RUNDE) r = 0; else if (x.t == api.C.E_TREFFER) r += x.b; l.spitze = Math.max(l.spitze || 0, r); } }   /* mit Gift am Rundenende, wie s.maxrunde */
  if (!l || l.begeg != s.begeg || l.reise != s.reise || l.phase == api.C.P_BASIS && s.phase != l.phase) v.push({ begeg: s.begeg, reise: s.reise, leben: s.leben, max: s.lebenmax, stress: s.stress, sockel: s.sockel, tiefe: s.tiefe, rueck: s.rueck, phase: s.phase, spitze: 0 });
  else Object.assign(l, { leben: s.leben, max: s.lebenmax, stress: s.stress, phase: s.phase });
}
function sichern() { try { localStorage.setItem(SPEICHER, JSON.stringify({ g: DATEN.groesse, w: DATEN.stand, z: KERN.sichern(), v: api.verlauf, m: api.mitwahl, s: api.saat, skin: aktiv && aktiv.id })); } catch (e) { } }
api.zug = (was, a, b) => {
  const vor = api.s.begeg, bild = vorher(), davor = buchVor(), e = KERN.tu(was, a, b); if (!e) return false;
  bild.was = was; bild.a = a; bild.b = b; for (const s of SKINS) if (s.nebenher) s.nebenher(api, e, bild); api.flavorSichern();
  merke(e, bild.rundsch); buchZug(davor, was, a, b, e); sichern(); if (api.s.begeg != vor && arbeiter && api.mitwahl.length) arbeiter.postMessage({ bis: api.s.phase == api.C.P_ENDE ? 9999 : api.s.begeg, nr: mitnr });
  else if (api.s.phase == api.C.P_ENDE && arbeiter && api.mitwahl.length) arbeiter.postMessage({ bis: 9999, nr: mitnr });
  aktiv.zeige(api, e); KLANG.zug(bild, e); api.nachZug && api.nachZug(); return true;
};
api.neu = (saat, mitwahl) => {
  if (mitwahl) api.mitwahl = mitwahl;
  buchAufgeben(); api.saat = saat || [Math.random() * 65536 | 0, Math.random() * 65536 | 0]; KERN.neu(...api.saat); buchNeu(); api.verlauf = []; merke(); mitStart(); sichern(); for (const s of SKINS) if (s.anfang) s.anfang(api); api.flavorSichern(); aktiv.zeige(api, []); KLANG.lage();
};
function rahmenZeichnen() {
  const r = document.getElementById('rahmen'); r.innerHTML = '<span>Welt</span>' + FARBEN.map(([n, f]) => { const s = SKINS.find(x => x.farbe == n); return `<button class="farbe ${n == 'transparent' ? 'karo' : ''}" style="background:${f}" title="${n}${s ? '' : ' (noch leer)'}" aria-label="Welt ${n}" ${s ? '' : 'disabled'} aria-pressed="${!!s && s == aktiv}" data-f="${n}"></button>`; }).join('') + `<span class="rest">Stand ${FASSUNG}</span>`;
  r.onclick = e => { const b = e.target.closest('[data-f]'); if (b) skinWechsel(SKINS.find(x => x.farbe == b.dataset.f)); };
}
/* Bildlage: Jede Welt kann hoch und quer. Von Haus aus folgt das Spiel dem Handy; in der installierten App lässt es sich im Menü festhalten (für alle, die das Drehen am Handy abgeschaltet haben). */
const LAGEN = [['frei', 'wie das Handy'], ['hoch', 'immer hoch'], ['quer', 'immer quer']]; let bildlage = 'frei'; try { for (const k of ['blickwinkel-lage', 'blickwinkel-farmwahl']) localStorage.removeItem(k); bildlage = localStorage.getItem('blickwinkel-bildlage'); } catch (e) { } if (!LAGEN.some(x => x[0] == bildlage)) bildlage = 'frei';   /* blickwinkel-lage: bis 29.12.2026 von Tipps auf die Farm verstellt, zählt nicht mehr */
const fest = () => !!(screen.orientation && screen.orientation.lock) && matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches && matchMedia('(pointer:coarse)').matches, lagetext = () => 'Bildlage: ' + LAGEN.find(x => x[0] == bildlage)[1], lageKnopf = (art = 'knopf') => fest() ? `<button class="${art}" data-bildlage>${lagetext()}</button>` : '';
function lage() { const o = screen.orientation; if (!o || !o.lock) return; try { if (bildlage == 'frei') o.unlock(); else o.lock(bildlage == 'quer' ? 'landscape' : 'portrait').catch(() => { }); } catch (e) { } }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-bildlage]'); if (!b) return; bildlage = LAGEN[(LAGEN.findIndex(x => x[0] == bildlage) + 1) % 3][0]; try { localStorage.setItem('blickwinkel-bildlage', bildlage); } catch (e) { } b.textContent = lagetext(); lage(); });
/* Große Bildschirme: Die farbigen Welten sind für Handys gezeichnet und werden im Ganzen vergrößert statt gestreckt. GROSS = Faktor; alle Maße im Quelltext bleiben Spielpunkte.
   Browser melden Orte von Elementen in Bildschirmpunkten, deshalb rechnet getBoundingClientRect hier zurück; Zeigerorte teilt welt.js selbst. */
let GROSS = 1; { const roh = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = roh.call(this); return GROSS == 1 ? r : new DOMRect(r.x / GROSS, r.y / GROSS, r.width / GROSS, r.height / GROSS); }; }
const istQuer = () => innerWidth > innerHeight * 1.12;
/* Höhe 480 quer und 820 hoch: So gelten auf großen Schirmen dieselben Stufen (min-height, max-height) wie im Spielmaß. Sehr kleine Fenster (kein Handy ist so klein) werden im Ganzen verkleinert statt gequetscht. an: true für die gezeichneten Welten, 'tafel' für Transparent, das auf großen Schirmen eine eigene Aufteilung hat. */
function vergroessere(an) {
  const B = innerWidth, H = innerHeight, tafel = an == 'tafel', q = tafel ? B > H : istQuer(), auf = tafel ? Math.min(2.4, B / 1000, H / 740) : Math.min(3, B / (q ? 880 : 440), H / (q ? 480 : 820)), ab = Math.min(1, B / (q ? 640 : 340), H / (q ? 320 : 600)), z = !an ? 1 : ab < 1 ? Math.max(.4, ab) : auf < 1.06 ? 1 : auf, n = Math.round(z * 100) / 100;
  if (n == GROSS) return; GROSS = n; const h = document.documentElement.style; h.zoom = n == 1 ? '' : n; h.setProperty('--gross', n); REGIE.neu();
}
/* Tippen, für alle Welten und Seiten gemeinsam. Nach schnellem Ziehen verschluckt Chromium manchmal den nächsten Tipp: Kommt nach dem Loslassen kein click, lösen wir ihn selbst aus.
   Kommt der echte danach doch noch, zählt er nicht mehr: Sonst ginge alles, was sich aufklappen lässt, auf und sofort wieder zu. Wer einen laufenden Schwung anhält, wollte nichts antippen. */
{ let klick = 0, ersatz = 0, unten = 0, rollte = 0;
  document.addEventListener('scroll', () => { rollte = Date.now(); }, { capture: true, passive: true });
  document.addEventListener('click', e => { if (!e.isTrusted) return; klick = Date.now(); if (ersatz > unten && klick - ersatz < 700) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('pointerdown', e => {
    unten = Date.now(); if (e.pointerType != 'touch' || !e.isPrimary || unten - rollte < 150) return; const { clientX: x, clientY: y, pointerId: id, target: t } = e, seit = unten;
    const weg = () => { removeEventListener('pointerup', auf, true); removeEventListener('pointercancel', auf, true); };
    const auf = q => { if (q.pointerId != id) return; weg(); if (q.type == 'pointercancel' || Math.hypot(q.clientX - x, q.clientY - y) > 9 || Date.now() - seit > 600) return; setTimeout(() => { if (klick < seit && unten == seit && t.isConnected) { ersatz = Date.now(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); } }, 120); };
    addEventListener('pointerup', auf, true); addEventListener('pointercancel', auf, true);
  }, true); }
let klappseite = ''; const klappen = seite => { const alt = seite == klappseite ? [...api.ort.querySelectorAll('details')].map(x => x.open) : []; klappseite = seite; return () => { const neu = api.ort.querySelectorAll('details'); if (alt.length == neu.length) neu.forEach((x, i) => { x.open = alt[i]; }); }; };
function skinWechsel(s) { if (!s || s == aktiv) return; if (aktiv && aktiv.weg) aktiv.weg(api); REDE.weg(); aktiv = s; api.ui = {}; api.ort.className = 'skin-' + s.id; api.ort.innerHTML = ''; for (const x of ['onpointerdown', 'onclick', 'onchange', 'onmouseover', 'onfocusin']) api.ort[x] = null; vergroessere(s.gross); rahmenZeichnen(); lage(); sichern(); s.zeige(api, []); KLANG.lage(); api.nachZug && api.nachZug(); }
/* Zurück-Geste des Handys: Beim Ziehen am Rand passiert sie leicht aus Versehen. Sie schließt zuerst, was offen ist, und verlässt das Spiel frühestens beim zweiten Mal ohne Berührung dazwischen. */
function zurueckWache() {
  const wache = () => { try { if (history.state != 'spiel') history.pushState('spiel', ''); } catch (e) { } };
  addEventListener('pointerup', wache); addEventListener('popstate', () => { const u = api.ui; if (history.state == 'spiel' || u.o == null && u.h == null && !u.neu) return; u.o = null; u.h = null; u.neu = ''; wache(); aktiv.zeige(api, []); });
}
addEventListener('resize', () => vergroessere(aktiv && aktiv.gross));
function rahmenStart() {
  api.ort = document.getElementById('skin'); let g = null; try { g = JSON.parse(localStorage.getItem(SPEICHER)); } catch (e) { }
  const s = SKINS.find(x => g && x.id == g.skin) || SKINS.find(x => x.farbe == 'transparent'); aktiv = s;
  if (g && g.g == DATEN.groesse && g.w == DATEN.stand && g.z) { KERN.laden(g.z); api.verlauf = g.v; api.mitwahl = g.m || []; api.saat = g.s; buchLaden(); mitStart(); } else { api.erster = true; KERN.neu(1, 1); }
  api.ort.className = 'skin-' + s.id; vergroessere(s.gross); rahmenZeichnen(); lage(); s.zeige(api, []); KLANG.lage();
  document.addEventListener('keydown', e => { if (!e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && aktiv.taste) aktiv.taste(api, e); }); zurueckWache();
}
