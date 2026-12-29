"""Übersichtsbild einer Welt: alle Phasen nebeneinander. python3 test/bilder.py <skin> <ordner> [breite höhe]"""
import os, re, sys
import browser
from PIL import Image
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; K, Z = sys.argv[1], sys.argv[2]; QUER = K in ('gelb', 'rot'); B, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (750, 360) if QUER else (360, 740); os.makedirs(Z, exist_ok=True)
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\'); l = []
with browser.Seite(ordner=W + '/bau/web', breite=B, hoehe=H, handy=True, dichte=2) as s:
    s.warte(.5); s.js(HELFER.replace('9000', '110') + f"0;skinWechsel(SKINS.find(x=>x.id=='{K}'))")
    def b(n): s.warte(.15); s.foto(f'{Z}/{K}-{n}.png'); l.append(n)
    s.js("""R=231;api.erster=false;api.neu([642,99],[1,5,6]);gestaerkt();window.fall={};const C=api.C,merk=()=>[api.K.sichern(),JSON.stringify(beiwerk)];for(let i=0;i<420&&api.s.phase!=C.P_ENDE;++i){const s=api.s,p=s.phase;let n='p'+p,g=1+s.deck_n;
      if(p==C.P_KAMPF){g=s.g_n*3+s.hand_n+(s.g_gift[0]>0?3:0)+s.begeg/4;if(s.g_n<3){g=s.begeg+s.hand_n*2;n+=api.D.gegner[s.g_art[0]].id.startsWith('B_')?'c':'b'}}else if(p==C.P_WEG)g=s.tiefe;else if(p==C.P_LOHN&&!i)n='p0';
      if(!fall[n]||g>fall[n][0])fall[n]=[g,...merk()];wild()}""")
    zeig = "Object.assign(beiwerk,JSON.parse(x[2]));api.K.laden(x[1]);api.ui={};aktiv.zeige(api,[])"
    for p in ('p0', 'p2', 'p3b', 'p3', 'p3c', 'p1', 'p4', 'p5', 'p6', 'p7'):
        if s.js(f"!fall['{p}']"): print('fehlt', p); continue
        s.js(f"(()=>{{const x=fall['{p}'];{zeig}}})()")
        if p == 'p3': s.js("(()=>{for(let h=0;h<api.s.hand_n;++h)if(api.K.darf(h)&&api.K.zielt(api.s.deck_k[api.s.hand[h]])){api.ui.h=h;aktiv.zeige(api,[]);break}})()")
        b(p)
    s.js("(()=>{const x=fall.p3b;" + zeig + ";SKINS.forEach(q=>q.nebenher&&q.nebenher(api,[],{phase:api.C.P_ENDE,was:0,hand:[],g:[],leben:0,reise:api.s.reise}));const z=api.K.sichern();z[api.D.felder.phase[0]]=api.C.P_ENDE;z[api.D.felder.leben[0]]=0;api.K.laden(z);const v={phase:3,was:0,hand:[],g:[],leben:9,reise:api.s.reise};SKINS.forEach(q=>q.nebenher&&q.nebenher(api,[],v));aktiv.zeige(api,[])})()"); b('p8')
    s.js("api.ui={o:'menue'};aktiv.zeige(api,[])"); b('menue'); print([x for x in s.meldungen if 'favicon' not in x][:4])
bl = [Image.open(f'{Z}/{K}-{n}.png') for n in l]; sp = 3 if QUER else 6; g = Image.new('RGB', (sp * (2 * B + 16), -(-len(bl) // sp) * (2 * H + 16)), 'white')
for i, x in enumerate(bl): g.paste(x, ((i % sp) * (2 * B + 16), (i // sp) * (2 * H + 16)))
f = min(1, 2000 / g.width); g.resize((int(g.width * f), int(g.height * f))).save(f'{Z}/{K}.png'); print(l, f'{Z}/{K}.png')
