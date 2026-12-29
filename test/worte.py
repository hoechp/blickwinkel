"""Spricht jede Ansicht durchgehend ihre eigene Sprache? Sammelt alles Sichtbare aus Partien, Menü und Regeln und sucht Kernwörter, die dort nicht hingehören; dazu die Erklärungen, die nur einmal kommen. python3 test/worte.py [welt …] [erklaerung], ohne Angabe alles"""
import os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Worte: ' + n, m if not ok else '')
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\')
KERN = 'Rüstung\\w* Energie Beute Bosse? Rückweg\\w* Umkehren Basis Stufe Dauerregeln? Standardkarten? Ziehstapel'.split(); MEHR = 'Leben Schaden Gift Karten? Deck Gegnern? Kampf\\w* Runden? Tiefe Gold Kraft'.split()
FREMD = dict(rot=KERN + ['Stress', 'Reisen?'], gruen=[x for x in KERN + MEHR if x != 'Gold'] + ['Stress', 'Reisen?', 'Schild'], gelb=KERN + MEHR + ['Stress', 'Schild'], blau=KERN + MEHR + ['Reisen?', 'Schild', 'stirbt?', 'tot', 'Tod'], transparent=[x for x in KERN + MEHR if x not in ('Energie', 'Rückweg\\w*', 'Umkehren', 'Stufe', 'Dauerregeln?', 'Runden?')] + ['Stress', 'Reisen?', 'Schild\\w*'])
ERLAUBT = dict(rot=['Dunkel der Tiefe'], gruen=['Kraft des Bodens', 'Tiefe Wurzeln'], gelb=[], blau=[], transparent=[])
NUR = sys.argv[1:]
with browser.Seite(ordner=W + '/bau/web', breite=750, hoehe=740, handy=True) as s:
    s.warte(.5); s.js(HELFER + "0")
    for K in [k for k in FREMD if not NUR or k in NUR]:
        z = dict.fromkeys(x for p in (1, 2, 3) for x in s.js(f"""(()=>{{skinWechsel(SKINS.find(x=>x.id=='{K}'));const l=new Set(),nimm=wo=>api.ort.innerText.split('\\n').forEach(x=>x.trim()&&l.add(wo+x.trim()));
          {{const p={p};R=p*91;api.erster=false;api.neu([p*77,5],p==1?[1,5]:[]);gestaerkt();for(let i=0;i<260&&api.s.phase!=api.C.P_ENDE;++i){{if(api.s.leben<500)gestaerkt();nimm('p'+api.s.phase+': ');
            if(i%13==0||api.s.phase==api.C.P_BASIS)for(const o of ['menue','hilfe','stand','deck','mit','zuletzt','weg']){{api.ui.o=o;aktiv.zeige(api,[]);nimm(o+': ');api.ui.o=null}}
            if(api.s.phase==api.C.P_KAMPF){{for(let h=0;h<api.s.hand_n;++h)if(api.K.darf(h)){{api.ui.h=h;aktiv.zeige(api,[]);nimm('gewählt: ');api.ui.h=null;break}}if(i%5==0){{api.ui.o='gegner';api.ui.g=0;aktiv.zeige(api,[]);nimm('Gegner: ');api.ui.o=null;api.ui.sicher=1;aktiv.zeige(api,[]);nimm('sicher: ');api.ui.sicher=0}}}}wild()}}
            const z=api.K.sichern(),f=api.D.felder;z[f.phase[0]]=api.C.P_ENDE;z[f.leben[0]]=0;api.K.laden(z);api.ui={{}};aktiv.zeige(api,[]);nimm('Ende: ')}}return [...l]}})()"""))
        m = []
        for x in z:
            y = x.split(': ', 1)[1]
            for e in ERLAUBT[K]: y = y.replace(e, '')
            m += [f'[{t[0]}] {x[:170]}' for t in [re.search(r'(?<![\w-])(' + '|'.join(FREMD[K]) + r')(?![\w-])', y)] if t]
        soll(f'{K}: {len(z)} verschiedene Zeilen ohne fremde Wörter', not m, f'{len(m)}:\n   ' + '\n   '.join(m[:40]))
    if not NUR or 'erklaerung' in NUR:
        # Erklärungen: beim ersten Mal, verschwinden beim Antippen, danach nie wieder, auch nicht nach Neuladen
        ENDE = """(()=>{skinWechsel(SKINS.find(x=>x.id=='%s'));R=5;api.neu([7,7],[]);const zeigt=[];for(let n=0;n<2;++n){for(let i=0;i<900&&!(api.s.phase==api.C.P_KAMPF&&api.K.absicht);++i){if(api.s.phase==api.C.P_KAMPF)break;wild()}
          for(let v=0;v<6;++v){const z=api.K.sichern(),f=api.D.felder;z[f.leben[0]]=z[f.lebenmax[0]]=900;z[f.ruestung[0]]=2;z[f.g_leben[0]]=z[f.g_max[0]]=900;api.K.laden(z);api.zug(api.C.T_FERTIG);const e=api.ort.querySelector('.erklaert');if(e)zeigt.push(e.innerText)}}return zeigt})()"""
        s.js("wissen={};localStorage.removeItem('blickwinkel-erklaert')"); a = s.js(ENDE % 'gruen'); soll('Grün erklärt den Dünger genau einmal', len([x for x in a if 'aus dem Dünger' in x]) == 1, a); print('      ', a)
        s.js("api.ui.neu='Probe';aktiv.zeige(api,[])"); vor = s.js("!!document.querySelector('.erklaert')"); s.js("document.querySelector('.erklaert').click()"); soll('Antippen schließt die Erklärung', vor and not s.js("!!document.querySelector('.erklaert')"))
        s.js("skinWechsel(SKINS.find(x=>x.id=='rot'));kennt('rotx_weh');sichern()"); s.neu(); s.warte(.6); s.js(HELFER + "0"); a = s.js(ENDE % 'gruen'); soll('nach dem Neuladen nicht noch einmal', not a and s.js("!!wissen.rotx_weh&&!!wissen.gruenx_rue"), a)
    m = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not m, m[:3])
sys.exit(f > 0)
