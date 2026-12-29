"""Funde aus dem Probespiel vom 28.12.2026: Hinweiszeile nie abgeschnitten, Namen brechen nicht im Wort, Zielvorschau verdeckt nichts, Münzen bleiben auf dem Tisch, der Stein ist aus jeder Welt erreichbar."""
import os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
STELL = re.search(r'STELL = """(.*?)"""', open(W + '/test/warnung.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\')
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Probespiel: ' + n, '' if ok else m)
ENG = """(()=>{const l=[],i=document.querySelector('.info'),r=i.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(i);for(const x of q.getClientRects())if(x.width&&(x.top<r.top-1||x.bottom>r.bottom+1||x.left<r.left-1||x.right>r.right+1)){l.push('Hinweis abgeschnitten: '+i.innerText);break}
 if(i.scrollWidth>i.clientWidth+1)l.push('Hinweis zu breit');for(const g of document.querySelectorAll('.gn')){if(g.scrollWidth>g.clientWidth+1)l.push('Name zu breit: '+g.innerText);const t=[...g.childNodes].filter(x=>x.nodeType==3).pop();if(t)for(const m of t.data.matchAll(/[^\\s:-]+/g)){q.setStart(t,m.index);q.setEnd(t,m.index+m[0].length);const y=[...q.getClientRects()];if(new Set(y.map(z=>Math.round(z.top))).size>1&&m[0].length<14)l.push('Name bricht: '+m[0])}}
 const e=document.querySelector('.buehne').getBoundingClientRect(),k=document.querySelector('.runde').getBoundingClientRect();if(k.bottom>e.bottom+1)l.push('Rundenende ragt hinaus');return l})()"""
VOR = """(()=>{const l=[],w=[...document.querySelectorAll('.wirkung')].filter(x=>x.textContent);if(w.length<2)l.push('keine Vorschau');for(const x of w){const a=x.getBoundingClientRect(),g=x.closest('[data-g]');for(const y of g.querySelectorAll('.gl,.gn,.vorhat,.gj')){const b=y.getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)l.push(x.textContent+' liegt auf '+y.innerText)}}const i=document.querySelector('.info'),q=document.createRange(),c=document.querySelector('[data-h].gew');q.selectNodeContents(i);const k=c&&c.getBoundingClientRect();if(!c)l.push('nichts gewählt');else if(getComputedStyle(i).zIndex<5)for(const r of q.getClientRects())if(r.width&&k.left<r.right-1&&r.left<k.right-1&&k.top<r.bottom-1&&r.top<k.bottom-1){l.push('gewählte Karte liegt auf dem Hinweis');break}return l})()"""
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(.5); s.js(STELL + ";for(const k of SKINS)if(k.texte)for(const x in k.texte.d)if(x.startsWith('x_'))kennt(k.id+x)")
    for w in ('rot', 'gruen', 'gelb', 'blau'):
        s.js(f"skinWechsel(SKINS.find(x=>x.id=='{w}'));api.erster=false;api.neu([3,4],[]);for(let i=0;i<9&&api.s.phase!=api.C.P_WEG;++i)api.zug(api.C.T_NICHTS)"); eng, vor = {}, {}
        for b, h in ((360, 740), (360, 640), (740, 360), (640, 330)):
            s.groesse(b, h); s.warte(.3)
            for gegner in ("[['B_RUFER',60]]", "[['B_RUFER',60],['KLEIN',14],['KLEIN',14],['KLEIN',14]]"):
                s.js("stell([['S1',0],['S2',0]],%s,{werte:{leben:60,energie:3,stress:20,runde:9,k_weh:140,staerke:4,fester:3}})" % gegner); s.warte(.25)
                for x in s.js(ENG): eng[f'{b}×{h} {x}'] = 1
            s.js("stell([['S1',0],['S2',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:60,energie:3,stress:20}});document.querySelector('[data-h=\"0\"]').click()"); s.warte(.5)
            for x in s.js(VOR): vor[f'{b}×{h} {x}'] = 1
        soll(f'{w}: Hinweiszeile und Namen auch mit vier Gegenübern ganz zu lesen', not eng, list(eng)); soll(f'{w}: Zielvorschau verdeckt weder Name noch Balken noch Ansage', not vor, list(vor))
        s.groesse(360, 740); s.warte(.2); s.js("api.ui={o:'menue'};aktiv.zeige(api,[]);document.querySelector('.ml [data-o=stein]').click()"); s.warte(.5)
        soll(f'{w}: „Dein Stein“ aus dem Menü, gezeichnet', s.js("(()=>{const c=document.querySelector('.tafel canvas[data-stein=gross]');return !!c&&c.width>200&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>200})()"))
        s.js("document.querySelector('[data-zu]').click()"); soll(f'{w}: und wieder zu', s.js("!document.querySelector('.tafel')"))
    for w in ('rot', 'gruen', 'gelb', 'blau'):   # was du nach der Heimkehr behältst, steht da, sobald du zum ersten Mal umkehren kannst; danach nie wieder
        r = s.js("(()=>{skinWechsel(SKINS.find(x=>x.id=='%s'));api.neu([3,4],[]);const K=api.K,f=api.D.felder,geh=()=>{const z=K.sichern();z[f.phase[0]]=api.C.P_WEG;z[f.rueck[0]]=0;z[f.heimweg[0]]=0;z[f.tiefe[0]]=2;z[f.w_n[0]]=1;z[f.w_art[0]]=api.C.W_KAMPF;z[f.w_id[0]]=1;K.laden(z);api.ui={phase:0};aktiv.zeige(api,[]);const e=document.querySelector('.welt .erklaert');return e?e.innerText:''};delete wissen['%sx_heim'];return [geh(),geh()]})()" % (w, w))
        soll(f'{w}: beim ersten Umkehren steht da, wie wenig du behältst', 'höchstens 3' in r[0] and not r[1], r)
    s.js("skinWechsel(SKINS.find(x=>x.id=='gelb'))"); s.groesse(740, 360); s.js("stell([['S1',0],['S1',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:60,energie:3,stress:20}})"); s.warte(.4); s.js("api.zug(api.C.T_FERTIG)"); s.warte(.15)
    m = s.js("(()=>{const g=[...document.querySelectorAll('.gulden')];return [g.length,g.filter(x=>!x.closest('.stube')).length]})()"); soll('gelb: Münzen fallen nur im Raum, nie über Kopfzeile oder Text', m[0] > 0 and m[1] == 0, m)
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
