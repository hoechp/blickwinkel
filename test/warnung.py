"""Warnungen und Vorhersagen in allen fünf Ansichten: Ein Ziel, das dich das Leben kostet, will einen zweiten Tipp; Zuwächse stehen mit dem Stress da; am Rundenende heißt nur Gift Nachwirkung; nutzlose Tausche sind gesperrt."""
import os, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Warnung: ' + n, '' if ok else m)
STELL = """window.stell=(karten,gegner,w={})=>{const K=api.K,D=api.D,z=K.sichern(),f=D.felder,setz=(n,i,x)=>z[f[n][0]+i]=x,kid=n=>D.karten.findIndex(k=>k.id==n);
 karten.forEach(([n,s],i)=>{setz('deck_k',i,kid(n));setz('deck_s',i,s);setz('hand',i,i)});z[f.deck_n[0]]=z[f.hand_n[0]]=karten.length;z[f.zieh_n[0]]=z[f.abl_n[0]]=z[f.gesp_n[0]]=0;
 gegner.forEach(([n,l,x={}],i)=>{setz('g_art',i,D.gegner.findIndex(g=>g.id==n));setz('g_leben',i,l);setz('g_max',i,Math.max(l,x.max||0));setz('g_schritt',i,x.schritt||0);for(const q of ['rue','gift','wut','x','lim'])setz('g_'+q,i,x[q]||0)});z[f.g_n[0]]=gegner.length;
 z[f.phase[0]]=api.C.P_KAMPF;z[f.karten[0]]=0;z[f.dopp[0]]=1;for(const q of ['staerke','fester','jede','ene_n','gift','ruestung'])z[f[q][0]]=0;for(let i=0;i<D.regeln.length;++i)setz('regel',i,(w.regeln||[]).includes(D.regeln[i].id)?1:0);
 for(const [k,x] of Object.entries(w.werte||{}))z[f[k][0]]=x;K.laden(z);api.ui={};aktiv.zeige(api,[])}"""
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(.5); s.js(STELL)
    for w in ('transparent', 'rot', 'gruen', 'gelb', 'blau'):
        s.js(f"skinWechsel(SKINS.find(x=>x.id=='{w}'));api.erster=false;api.neu([3,4],[]);for(let i=0;i<9&&api.s.phase!=api.C.P_WEG;++i)api.zug(api.C.T_NICHTS)"); p = lambda n, ok, m='', w=w: soll(f'{w}: {n}', ok, m); tipp = lambda q: s.js(f"document.querySelector('{q}').click()")
        s.js("stell([['S1',0],['S1',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:1,energie:3,stress:0}})"); s.warte(.4); tipp('[data-h="0"]'); s.warte(.35); nr = s.js("api.ui.h"); tipp('[data-g="0"]'); s.warte(.4)
        warnt = s.js("(()=>{const e=document.querySelector('.welt,.kampf,main')||document.body;return document.body.innerText.includes('noch einmal antippen')})()"); p('tödliches Ziel: erster Tipp warnt nur', nr == 0 and s.js("api.s.phase==api.C.P_KAMPF&&api.s.leben") == 1 and warnt, (nr, warnt, s.js("[api.s.phase,api.s.leben]")))
        tipp('[data-g="1"]'); s.warte(.5); p('das andere Ziel geht ohne Warnung', s.js("api.s.phase==api.C.P_KAMPF&&api.s.leben==1&&api.s.g_leben[1]") == 84, s.js("Array.from(api.s.g_leben)"))
        s.js("stell([['S1',0],['S1',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:1,energie:3,stress:0}})"); s.warte(.4); tipp('[data-h="0"]'); s.warte(.35); tipp('[data-g="0"]'); s.warte(.4); tipp('[data-g="0"]'); s.warte(.4); p('zweiter Tipp spielt', s.js("api.s.phase==api.C.P_ENDE"))
        s.js("api.neu([3,4],[]);for(let i=0;i<9&&api.s.phase!=api.C.P_WEG;++i)api.zug(api.C.T_NICHTS)")
        if w != 'transparent':   # Ziehen: derselbe Schutz wie beim Tippen; und die Karte fliegt dahin, wo der Getroffene stand, auch wenn er danach weg ist
            s.js("""window.ziehe=(h,g)=>{const m=q=>{const r=document.querySelector(q).getBoundingClientRect();return [(r.x+r.width/2)*GROSS,(r.y+r.height/2)*GROSS]},[x,y]=m(`[data-h="${h}"]`),[X,Y]=m(`[data-g="${g}"]`),el=document.querySelector(`[data-h="${h}"]`),p=(t,a,b,z)=>z.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,isPrimary:true,button:0,pointerType:'mouse',clientX:a,clientY:b}));p('pointerdown',x,y,el);p('pointermove',(x+X)/2,(y+Y)/2,window);p('pointermove',X,Y,window);p('pointerup',X,Y,window)}""")
            s.js("stell([['S1',0],['S1',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:1,energie:3,stress:0}})"); s.warte(.4); s.js("ziehe(0,0)"); s.warte(.4)
            p('auf ein tödliches Ziel gezogen: erst Warnung', s.js("api.s.phase==api.C.P_KAMPF&&api.s.leben==1&&api.ui.h==0&&api.ui.tz==0&&document.body.innerText.includes('noch einmal antippen')"), s.js("[api.s.phase,api.s.leben,api.ui.h,api.ui.tz]"))
            s.js("ziehe(0,1)"); s.warte(.4); p('auf das andere gezogen: gespielt', s.js("api.s.phase==api.C.P_KAMPF&&api.s.g_leben[1]") == 84, s.js("Array.from(api.s.g_leben)"))
            s.js("stell([['S1',0],['S1',0]],[['STACHEL',90],['PANZER',90]],{werte:{leben:1,energie:3,stress:0}})"); s.warte(.4); s.js("ziehe(0,0)"); s.warte(.4); s.js("ziehe(0,0)"); s.warte(.4); p('noch einmal gezogen: gespielt', s.js("api.s.phase==api.C.P_ENDE"))
            s.js("api.neu([3,4],[]);for(let i=0;i<9&&api.s.phase!=api.C.P_WEG;++i)api.zug(api.C.T_NICHTS)")
        if w in ('rot', 'gelb'):
            for ziel in (0, 1):
                s.js("stell([['S1',0],['S1',0]],[['PANZER',3],['PANZER',3]],{werte:{leben:60,energie:3,stress:0}})"); s.warte(.5)
                r = s.js("(()=>{const z=document.querySelector('[data-g=\"%d\"]').getBoundingClientRect();window.flug=null;const alt=Element.prototype.animate;Element.prototype.animate=function(k,o){if(this.matches('.flug3,.unterwegs')&&k.length>2){const r=this.getBoundingClientRect(),m=/translate\\((-?[\\d.]+)px/.exec(k[k.length-1].transform);window.flug=r.x+r.width/2+ +m[1]}return alt.call(this,k,o)};api.zug(api.C.T_SPIEL,0,%d);Element.prototype.animate=alt;return [flug,z.x,z.right,api.s.g_n]})()" % (ziel, ziel))
                p(f'die gespielte Karte geht zu Ziel {ziel + 1}', r[0] is not None and r[3] == 1 and r[1] <= r[0] <= r[2], r)
        s.js("api.neu([3,4],[]);for(let i=0;i<9&&api.s.phase!=api.C.P_WEG;++i)api.zug(api.C.T_NICHTS);stell([['S1',0]],[['PANZER',90,{gift:0}]],{regeln:['RUE_TRIFFT'],werte:{leben:60,energie:3,stress:0,ruestung:20}})"); s.warte(.3)
        e = s.js("(()=>{const d=document.createElement('p');d.innerHTML=FAKT.endeText();return d.innerText})()"); r = s.js("api.K.versuche(api.C.T_FERTIG).e.some(x=>x.t==api.C.E_TREFFER)"); p('Rüstung, die trifft, heißt nicht Nachwirkung', r and s.js("(()=>{const w=sprache({transparent:0,rot:1,gruen:2,gelb:3,blau:4}['%s']).d.durchgift;return !FAKT.endeText().includes(w)})()" % w), e)
        s.js("stell([['S1',0]],[['PANZER',90,{gift:7}]],{werte:{leben:60,energie:3,stress:0}})"); p('Gift heißt Nachwirkung', s.js("FAKT.endeText()").rstrip().endswith('7') or '7' in s.js("FAKT.endeText()"), s.js("FAKT.endeText()"))
        s.js("(()=>{const z=api.K.sichern(),f=api.D.felder,i=api.D.tausch.findIndex(t=>t[0][2]=='UPGRADE');for(let q=0;q<z[f.deck_n[0]];++q)z[f.deck_s[0]+q]=2;z[f.phase[0]]=api.C.P_TAUSCH;z[f.t_id[0]]=i;api.K.laden(z);api.ui={};aktiv.zeige(api,[])})()"); s.warte(.3)
        p('nutzloser Tausch ist gesperrt', s.js("[...document.querySelectorAll('[data-t]')].map(x=>x.getAttribute('aria-disabled'))") == ['true', 'true'], s.js("[...document.querySelectorAll('[data-t]')].map(x=>x.outerHTML.slice(0,90))"))
        # Zuwachs mit Stress: angesagt wird, was der nächste Angriff wirklich mehr macht (auf 1 genau, der Kern rundet erst am Ende)
        s.js("stell([['S2',0]],[['WACHSER',90],['RAECHER',90]],{werte:{leben:60,energie:3,stress:32}})"); s.warte(.3); a = s.js("api.K.angriff(0,6)"); t = s.js("document.body.innerText"); soll_n = s.js("FAKT.starkBei(2,32)"); s.js("api.zug(api.C.T_FERTIG)"); b = s.js("api.K.angriff(0,6)"); p(f'Zuwachs steht mit Stress da (+{soll_n})', abs(b - a - soll_n) <= 1 and soll_n > 2, (a, b, soll_n))
    # Stufenvergleich: Fehlt eine Wirkung auf einer Stufe, darf nichts anderes als geändert gelten
    alle = s.js("(()=>{const l=[];api.D.karten.forEach((c,k)=>{for(let a=0;a<2;++a){const z=FAKT.stufenzeilen(k,a+1,a),roh=x=>x.replace(/<s>.*?<\\/s> ?/g,'').replace(/<\\/?b>/g,''),war=x=>/<s>/.test(x)?/<s>(.*?)<\\/s>/.exec(x)[1]:/^<b>/.test(x)?'':x,neu=FAKT.zeilen(k,a+1).map(FAKT.h),alt=FAKT.zeilen(k,a).map(FAKT.h),fest=alt.filter(x=>neu.includes(x));if(z.map(roh).filter(Boolean).join('|')!=neu.join('|')||z.map(war).filter(Boolean).join('|')!=alt.join('|')||fest.some(x=>!z.includes(x)))l.push([c.id,a,z])}});return l})()"); soll('Stufenvergleich aller Karten: alt und neu stimmen, Gleiches bleibt unmarkiert', not alle, alle[:4])
    soll('R3: „1-mal je Begegnung“ gilt nicht als geändert', s.js("FAKT.stufenzeilen(api.D.karten.findIndex(c=>c.id=='R3'),2,1).filter(x=>/[<]/.test(x)).length") == 1, s.js("FAKT.stufenzeilen(api.D.karten.findIndex(c=>c.id=='R3'),2,1)"))
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
