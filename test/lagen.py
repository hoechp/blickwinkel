"""Besondere Lagen herstellen und ansehen: Doppelpack, Bau, Wertvolles, vier zugleich, Hilfe, zu Hause, Ziel erreicht … und ein Zufallsspieler nur über die Oberfläche.
python3 test/lagen.py foto <ordner> <skin> [breite hoehe] [lage …]      Bilder der Lagen
python3 test/lagen.py affe <skin> <partien> [breite hoehe]              klickt wahllos, meldet Fehler und Hänger"""
import sys, os, json, random
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W
HILF = """
window.setz=o=>{const z=KERN.sichern();for(const k in o){const [p,a]=DATEN.felder[k];(Array.isArray(o[k])?o[k]:[o[k]]).forEach((x,i)=>{if(i<a)z[p+i]=x})}KERN.laden(z)};
window.nr=(...g)=>DATEN.kaempfe.findIndex(k=>k.g.map(x=>DATEN.gegner[x].id).join('+')==g.join('+'));
window.kreuz=(...ids)=>{setz({phase:api.C.P_WEG,w_n:3,w_art:[0,0,0],w_id:[...ids,0,1,2].slice(0,3),w_beute:[8,8,9],w_stress:[1,0,1],w_da:1,dazu:0});aktiv.zeige(api,[])};
window.rein=id=>{kreuz(id);api.zug(api.C.T_WAHL,0)};
window.runde=()=>api.zug(api.C.T_FERTIG);
window.ruhe=()=>{for(const k of ['x_rue','x_gift','x_treffer','x_weh','x_heim','x_dazu','x_gut','x_bau','x_wert','x_uhr'])for(const w of ['rot','gruen','gelb','blau'])wissen[w+k]=1;for(const k of ['x_schwere','x_schwund','x_nachwirkung'])wissen['transparent'+k]=1};
window.neu=(skin,ziel=1)=>{ruhe();api.ui.o=null;skinWechsel(SKINS.find(x=>x.id==skin));api.erster=false;api.neu([1000,4660],[]);api.zug(api.C.T_WAHL,ziel);api.zug(api.C.T_WAHL,0);setz({leben:52,stress:9});};
"""
LAGE = {  # Name: Handlung
    'ziel': "api.erster=false;api.neu([1000,4660],[])",
    'weg': "kreuz(nr('GHUL','SOELDNER'),nr('WACHSER'),nr('WAECHTER'))",
    'ghul': "rein(nr('GHUL','SOELDNER'))", 'plage': "rein(nr('PLAGE','QUELLE'))", 'waechter': "rein(nr('WAECHTER'))",
    'bau': "rein(nr('BAU'))", 'bauwahl': "rein(nr('BAU'));setz({g_leben:[17]});api.ui.h=[0,1,2,3,4].find(i=>KERN.baubar(api.s.deck_k[api.s.hand[i]]));aktiv.zeige(api,[])", 'sturm': "rein(nr('BAU'));setz({g_leben:[1]});runde()",
    'dieb': "rein(nr('DIEB'));runde();runde();setz({leben:52})",
    'hilfe': "rein(nr('GHUL','SOELDNER'));setz({g_leben:[1,1],g_gift:[5,0]});runde();api.zug(api.C.T_NICHTS);rein(nr('PANZER'))",
    'vier': "rein(nr('GHUL','SOELDNER'));runde();rein(nr('DIEB'));runde();rein(nr('GIFTER'));setz({leben:52});aktiv.zeige(api,[])",
    'sechs': "rein(nr('KLEIN','KLEIN','KLEIN'));runde();rein(nr('TEILER'));setz({g_n:6,g_art:[5,5,5,7,7,5].map((x,i)=>DATEN.gegner.findIndex(g=>g.id==(i==3?'TEILER':'KLEIN'))),g_leben:[8,8,8,20,9,9],g_max:[9,9,9,30,9,9],g_slot:[0,0,0,1,1,1]});aktiv.zeige(api,[])",
    'dazuweg': "rein(nr('GIFTER'));runde();kreuz(nr('BAU'),nr('KLEIN','KLEIN','KLEIN'),nr('DIEB','ANGREIFER'))",
    'um': "rein(nr('GIFTER'));setz({tiefe:3,links:[1,3,5]});api.ui.o='um';aktiv.zeige(api,[])",
    'tuer': "rein(nr('WAECHTER'));setz({tiefe:3,heimweg:1,rueck:0,rueck_n:2,w_da:0});aktiv.zeige(api,[])",
    'heim': "rein(nr('GIFTER'));setz({tiefe:3,heimweg:1,rueck:0,rueck_n:2,w_da:0,beute:71,g_leben:[1],g_gift:[9],vorhaben:120});runde();api.zug(api.C.T_NICHTS)",
    'sieg': "rein(nr('GIFTER'));setz({tiefe:3,heimweg:1,rueck:0,rueck_n:2,w_da:0,beute:71,g_leben:[1],g_gift:[9],vorhaben:470});runde();api.zug(api.C.T_NICHTS);api.zug(api.C.T_NICHTS)",
    'tot': "rein(nr('GIFTER'));setz({leben:1,ruestung:0});runde();runde()",
}
AFFE = """(()=>{if(api.ui.sicher)api.ui.sicher=1;const w=()=>Math.random(),q=[...api.ort.querySelectorAll('button:not([aria-disabled=true]):not([disabled]),[data-g].ziel,[data-ich].ziel')].filter(b=>{const d=b.dataset,r=b.getBoundingClientRect();return r.width>0&&d.neu==null&&d.bildlage==null&&d.klang==null&&!b.closest('[data-zieh]')});
 const gew=b=>{const d=b.dataset;return d.o!=null?(d.o=='um'?.02:.03):d.zu!=null?2:d.umja!=null?1:d.dazu!=null?.12:d.e!=null?(api.s.phase==3?.12:1):d.h!=null?1:d.g!=null||d.ich!=null?(b.classList.contains('ziel')?3:.03):d.n!=null?.6:d.f!=null?.1:d.fl!=null?.03:1};
 if(!q.length)return 'nichts zu klicken in Phase '+api.s.phase;let s=q.reduce((a,b)=>a+gew(b),0)*w(),b=q.find(x=>(s-=gew(x))<0)||q[0];b.click();return api.s.phase==8?'ende':''})()"""
def bereit(s):
    for _ in range(60):
        if s.js("typeof api!='undefined'&&typeof wissen!='undefined'&&!!document.querySelector('.welt,#skin *')"): return
        s.warte(.25)
if __name__ == '__main__':
    if sys.argv[1] == 'foto':
        Z, skin = sys.argv[2:4]; os.makedirs(Z, exist_ok=True); r = sys.argv[4:]; b, h = (int(r.pop(0)), int(r.pop(0))) if r and r[0].isdigit() else (360, 780)
        with browser.Seite(ordner=W + '/bau/web', breite=b, hoehe=h, handy=True, dichte=2) as s:
            bereit(s); s.js(HILF)
            for l in r or LAGE:
                try: s.js(f"neu('{skin}');{LAGE[l]};0")
                except RuntimeError as e: print(l, 'FEHLER', ' '.join(str(e).split())[:200])
                s.warte(float(os.environ.get("WARTE", 1.6))); s.foto(f'{Z}/{skin}-{b}-{l}.png'); u = s.js("[...api.ort.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!x.closest('svg,canvas,[aria-hidden],.gestalt')&&getComputedStyle(x).visibility!='hidden'}).slice(0,3).map(x=>x.tagName+'.'+x.className)")
                if u: print(l, 'ragt hinaus:', u)
            print(skin, b, 'Meldungen:', s.meldungen[:6])
    else:
        skin, n = sys.argv[2], int(sys.argv[3]); b, h = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (360, 780); aus = {}
        with browser.Seite(ordner=W + '/bau/web', breite=b, hoehe=h, handy=True, ruhig=not os.environ.get('BEWEGT')) as s:
            bereit(s); s.js(HILF); s.js(f"skinWechsel(SKINS.find(x=>x.id=='{skin}'))")
            for p in range(n):
                r = s.js(f"""(async()=>{{api.erster=false;api.neu([{random.randrange(65536)},{random.randrange(65536)}],[]);api.ui.o=null;aktiv.zeige(api,[]);if({p}%2)ruhe();const ph={{}};let r='',i=0,alt='',steht=0;for(;i<2500;++i){{r={AFFE};ph[api.s.phase]=1;const z=[api.s.phase,api.s.runde,api.s.begeg,api.s.leben,api.s.hand_n,api.s.beute].join();steht=z==alt?steht+1:0;alt=z;if(r||steht>150)break;if(i%40==0)await new Promise(f=>setTimeout(f,0))}}return {{r:r||(steht>150?'steht: '+alt:'lang'),i,o:api.ui.o,h:api.ui.h,q:[...api.ort.querySelectorAll('button:not([aria-disabled=true])')].slice(0,9).map(x=>JSON.stringify(x.dataset)+x.textContent.slice(0,20)),sieg:api.s.sieg,reise:api.s.reise,begeg:api.s.begeg,ph:Object.keys(ph).join('')}}}})()"""); aus[r['r'][:40]] = aus.get(r['r'][:40], 0) + 1
                if r['r'] != 'ende': print(p, r)
            print(skin, b, aus, 'Meldungen:', len(s.meldungen), sorted(set(s.meldungen))[:4])
