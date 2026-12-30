"""Die Geschichte der Partie: stimmen die mitgeschriebenen Tatsachen Zahl für Zahl mit dem Kern überein, lässt sich jede Station und jeder Schritt in allen fünf Ansichten erzählen, übersteht das Buch Neuladen und Umschalten? python3 test/geschichte.py [proben]"""
import json, os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Geschichte: ' + n, m if not ok or len(str(m)) < 170 else '')
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\').replace('9000', '400')
# Kette: Leben und Schwere jedes Zuges müssen aus den mitgeschriebenen Schritten allein nachzurechnen sein, auch wenn mehrere Stationen zugleich offen sind
KETTE = """window.KM=[];window.KN=0;{const B0=buchZug;buchZug=(v,was,a,z,e)=>{const zu0=new Set(api.buch.k.filter(x=>x.z));B0(v,was,a,z,e);if(v.phase!=api.C.P_KAMPF&&v.phase!=api.C.P_WEG)return;let L=v.leben,S=v.stress;const m=KM,da=new Set([L+','+S]);
  for(const [x,y] of letzter||[]){++KN;const k=SCHRITT[y[0]];
  if(k=='angriff'){if(y[4]!=L)m.push(['Angriff ab '+y[4]+' statt '+L,x.id]);L-=y[2]-y[3]}else if(k=='giftdu'){if(y[2]!=L)m.push(['Schwund',x.id]);L-=y[1]}else if(k=='heil'){L+=y[1];if(y[2]!=L)m.push(['Heilung',x.id])}else if(k=='k_leben'){L-=y[1];if(y[2]!=L)m.push(['Preis',x.id])}else if(k=='stress'||k=='uhr'){S+=y[1];if(y[2]!=S)m.push(['Schwere '+y[2]+' statt '+S,x.id])}else if(k=='treffer'&&y[4]<0)m.push(['Treffer unter null',x.id]);da.add(L+','+S)}
  const s=api.s;if(s.phase==api.C.P_ENDE&&!s.sieg?L>0:s.phase!=api.C.P_BASIS&&(s.leben!=L||s.stress!=S))m.push(['Zug endet mit '+[s.leben,s.stress]+' statt '+[L,S],was,s.phase]);
  for(const x of api.buch.k)if(x.t=='k'&&x.z&&!zu0.has(x)&&!da.has(x.z.join()))m.push(['Ende '+x.z+' kam nicht vor',x.id])}}
  window.kette=()=>{const r=[KM.slice(0,6),KN];KM=[];KN=0;return r}"""
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(.5); s.js(HELFER + KETTE + ";0")
    r = s.js("""(()=>{const fe=[],saetze=[{},{},{},{},{}],arten={},n=[0,0,0];localStorage.removeItem(STEINORT);
      const merk=(w,k,t)=>{if(!t||/undefined|NaN|\\{|\\}|\\[|\\]|  |\\bnull\\b/.test(t)||/…/.test(t.replace(/„[^“]*“/g,'')))fe.push([w,k,t]);const q=k+'|'+t.replace(/\\d+/g,'#');if(!saetze[w][q])saetze[w][q]=t};
      const A0=aktiv;aktiv={...aktiv,zeige(){}};for(let p=1;p<25;++p){R=p*77;api.erster=false;api.neu([p*321,99],[]);if(p%3)gestaerkt();for(let i=0;i<500&&api.s.phase!=api.C.P_ENDE;++i){if(p%2&&zuf(3)==0&&api.s.phase==api.C.P_KAMPF)api.K.laden(api.K.sichern());
          const w0=window.schwach;if(p%4==0)window.schwach=()=>0;wild();window.schwach=w0;
          /* schwach() und gestaerkt() ändern den Kern an der Geschichte vorbei: Leben der Gegner nachziehen */
          const x=api.buch.k[api.buch.k.length-1];if(x&&x.wer&&api.s.phase==api.C.P_KAMPF&&x.wer.length!=api.s.g_n)fe.push(['Gegnerzahl',x.id,x.wer.length+' statt '+api.s.g_n]);}
        const [m,st]=kette();m.forEach(q=>fe.push(q));n[0]+=st;n[1]+=api.buch.k.length;++n[2];
        for(let w=0;w<5;++w){const E=erzaehler(w);api.buch.k.forEach((x,i)=>{merk(w,x.t+(x.t=='k'?x.id:''),E.absatz(x,i));for(const y of x.s||[]){merk(w,SCHRITT[y[0]],E.schritt(y,x));arten[SCHRITT[y[0]]]=1}E.nachher(x).forEach(t=>merk(w,'nachher',t))});for(let q=1;q<=api.s.reise;++q)E.kurzListe(E.kurz(api.buch,q)).forEach((t,j)=>merk(w,'kurz'+j,t))}}
      aktiv=A0;return {fe:fe.slice(0,20),n,fehlt:SCHRITT.filter(k=>!arten[k]&&k!='klau'),saetze:saetze.map(x=>Object.entries(x).map(([k,t])=>k.split('|')[0]+' | '+t)),arbeit:Math.round(JSON.stringify(api.buch).length/1024)}})()""")
    soll(f"{r['n'][2]} Partien, {r['n'][1]} Stationen, {r['n'][0]} Schritte: Leben und Schwere gehen auf, alles erzählbar", not r['fe'], json.dumps(r['fe'], ensure_ascii=False)[:1500]); soll('jede Art von Schritt kam vor', not r['fehlt'], r['fehlt'])
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True)
        for i, n in enumerate(('Kern', 'Rot', 'Grün', 'Gelb', 'Blau')): open(f'{sys.argv[1]}/{n}.txt', 'w', encoding='utf-8').write('\n'.join(sorted(r['saetze'][i])))
    exec('\n'.join(l for l in open(W + '/test/worte.py', encoding='utf-8') if re.match('KERN|FREMD|ERLAUBT', l)), globals())
    for i, K in enumerate(('transparent', 'rot', 'gruen', 'gelb', 'blau')):
        m = []
        for x in r['saetze'][i]:
            y = x.split(' | ', 1)[1]
            for a in ERLAUBT[K]: y = y.replace(a, '')
            if t := re.search(r'(?<![\w-])(' + '|'.join(FREMD[K]) + r')(?![\w-])', y): m.append(f'[{t[0]}] {y[:140]}')
        soll(f'{K}: {len(r["saetze"][i])} Sätze ohne fremde Wörter', not m, m[:12])
    b = '\n'.join(x.split(' | ', 1)[1] for x in r['saetze'][4]); soll('Leitplanke Blau: kein Wort vom Sterben', not (m := re.findall(r'.*(?:stirb|sterb|\btot\b|\bTod|starb|umbring|\bschuld\b).*', b)), m[:3])
    w = s.js("""(()=>{const l=[];let n=0;const A0=aktiv;aktiv={...aktiv,zeige(){}};for(let p=1;p<9;++p){R=p*13;api.neu([p,p*3],[]);for(let i=0;i<500&&api.s.phase!=api.C.P_ENDE;++i){if(api.s.leben<30&&i%2)gestaerkt();wild()}for(let q=1;q<=api.s.reise;++q){const E=erzaehler(1),k=E.kurz(api.buch,q),t=E.kurzListe(k);++n;if(t.length<2||t.length>5)l.push(t);const a=(k.eng.match(/(?:beim?|Der|Die|Das) ?(?:der )?([A-ZÄÖÜ]\\w+)/)||[])[1];if(a&&k.best.some(x=>x.includes(a)&&/bevor|Hieb/.test(x)))l.push(t)}}aktiv=A0;return [l.slice(0,3),n]})()"""); soll('Heimkehr: zwei bis fünf Sätze, die sich nicht widersprechen', not w[0] and w[1] > 4, w)
    # Namen: worte.txt und namen.txt nennen dieselben Gegner
    a = s.js("""(()=>{const l=[];for(let w=0;w<5;++w){const E=erzaehler(w);for(const k of Object.keys(E.T.gegner)){const a=E.name(k).bloss.toLowerCase(),b=E.T.gegner[k].toLowerCase();if(a!=b)l.push(w+' '+k+': '+a+' / '+b)}}
      for(const k of DATEN.kaempfe){const m={};k.g.forEach(a=>m[a]=(m[a]||0)+1);for(const a in m)if(m[a]>1)for(let w=0;w<5;++w)if(!erzaehler(w).name(DATEN.gegner[a].id).mehr)l.push('Mehrzahl fehlt: '+w+' '+DATEN.gegner[a].id)}return [...new Set(l)]})()"""); soll('Namen beim Erzählen sind die Namen im Spiel', not a, a)
    # Neuladen, Umschalten, alte Spielstände
    s.js("R=5;api.neu([7,7],[]);gestaerkt();for(let i=0;i<120;++i)wild();aktiv.zeige(api,[])"); v = s.js("JSON.stringify(api.buch)"); s.neu(); s.warte(.6); s.js(HELFER + KETTE + ";0"); soll('Buch nach dem Neuladen gleich', s.js("JSON.stringify(api.buch)") == v, len(v))
    s.js("for(let i=0;i<60;++i)wild()"); m = s.js("kette()[0]"); soll('nach dem Neuladen geht es nahtlos weiter', not m, m)
    k = s.js("api.K.sichern().join()"); t = s.js("SKINS.filter(x=>FARBNR[x.id]!=null).map(x=>{skinWechsel(x);api.ui={o:'zuletzt'};aktiv.zeige(api,[]);const d=[...document.querySelectorAll('.chronik .station')].filter(q=>q.tagName=='DETAILS').pop();d.open=true;return [x.id,document.querySelector('.chronik').innerText.slice(0,150)]})"); s.warte(.3)
    soll('jede Ansicht erzählt dieselbe Partie in ihren Worten', len({x[1] for x in t}) == 5, t); soll('Antippen zeigt die Einzelschritte', s.js("document.querySelectorAll('.chronik .station[open] li').length>2")); soll('Erzählen lässt den Kern unberührt', s.js("api.K.sichern().join()") == k)
    s.js("localStorage.removeItem(BUCHORT);sichern()"); s.neu(); s.warte(.6); s.js(HELFER + "0"); soll('alter Spielstand ohne Buch: Begegnungen kommen aus dem Verlauf', s.js("facetten(api.buch).length") == s.js("api.s.begeg") > 0, s.js("[facetten(api.buch).length,api.s.begeg]")); soll('und lassen sich erzählen', s.js("[0,1,2,3,4].every(w=>chronik(w).length>200)"))
    # Sammlung
    s.js("localStorage.removeItem(STEINORT);R=8;api.neu([4,4],[]);for(let i=0;i<4000&&api.s.phase!=api.C.P_ENDE;++i)wild()"); st = s.js("steine().map(x=>[x.n,facetten(x).length,x.fertig,JSON.stringify(x).length])"); soll('zu Ende gespielt: Stein liegt in der Sammlung, eine Fläche je Begegnung', len(st) >= 1 and st[-1][2] == 1 and st[-1][0] == st[-1][1] == s.js("api.s.begeg"), st); n = len(st); s.js("api.neu([5,5],[])"); soll('neue Partie legt ihn nicht doppelt ab', s.js("steine().length") == n)
    # Der Stein: jede Facette da, antippen erzählt, ziehen dreht
    r = s.js("""[1,2,5,17,40,90,160].map(n=>{const b={p:'t'+n,k:Array.from({length:n},(_,i)=>({t:i%6==5?'t':'k',z:[1,1],f:i%5,v:i*31%70,m:80,id:i%9?i%20:25,r:1}))},g=STEIN.bau(b);return [n,g.E.filter(e=>!e.roh).length]})"""); soll('Stein: jede Begegnung hat eine sichtbare Facette', all(a == b for a, b in r), r)
    s.js("R=11;api.neu([9,2],[]);gestaerkt();const F5=['rot','gruen','gelb','blau','transparent'].map(i=>SKINS.find(x=>x.id==i));for(let i=0;i<700&&api.s.begeg<14&&api.s.phase!=api.C.P_ENDE;++i){aktiv=F5[(i>>4)%5];wild()}aktiv=null;skinWechsel(F5[4]);api.ui={};api.K.laden(api.K.sichern());aktiv.zeige(api,[])")
    s.klick('.steinchen'); s.warte(.3); soll('Stein im Kopf öffnet den großen Stein', s.js("!!document.querySelector('[data-stein=gross]')")); farben = s.js("new Set(facetten(api.buch).map(x=>x.f)).size"); soll('Facetten tragen die Farbe der Welt, in der gespielt wurde', farben >= 3 and s.js("document.querySelectorAll('.ueber .farben .ecke').length") == farben, s.js("[facetten(api.buch).map(x=>x.t+x.f).join(),document.querySelector('.farben').innerText]"))
    s.js("window.T9=[];{const c=document.querySelector('[data-stein=gross]'),r=c.getBoundingClientRect(),p=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:x,clientY:y,bubbles:true}));c.setPointerCapture=()=>{};for(let i=0;i<25;++i){const x=r.x+r.width*(.3+.1*(i%5)),y=r.y+r.height*(.3+.1*(i/5|0));p('pointerdown',x,y);p('pointerup',x,y);T9.push(document.querySelector('.ueber [data-sk]').innerText)}}"); t9 = s.js("T9"); soll('Facette antippen erzählt ihre Geschichte', len({x for x in t9 if 'roh' not in x}) >= 3 and not any('Ziehen dreht' in x for x in t9), sorted(set(t9)))
    s.warte(.8); a = s.js("document.querySelector('[data-stein=gross]').toDataURL().length+document.querySelector('[data-stein=gross]').toDataURL().slice(3000,3400)"); s.js("{const c=document.querySelector('[data-stein=gross]'),r=c.getBoundingClientRect(),p=(t,x)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:x,clientY:r.y+90,bubbles:true}));p('pointerdown',r.x+60);p('pointermove',r.x+180);p('pointerup',r.x+180)}"); s.warte(.3); soll('Ziehen dreht den Stein', s.js("document.querySelector('[data-stein=gross]').toDataURL().length+document.querySelector('[data-stein=gross]').toDataURL().slice(3000,3400)") != a)
    s.js("document.querySelector('.sammlung button').click()"); s.warte(.2); soll('Sammlung: Stein von früher öffnen, mit seiner Geschichte', s.js("document.querySelector('.ueber h2').innerText.startsWith('Ein Stein von früher')&&document.querySelectorAll('.ueber .chronik .station').length>5")); s.js("document.querySelector('[data-zu]').click()")
    m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:3])
sys.exit(f > 0)
