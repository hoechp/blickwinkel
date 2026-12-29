"""Hält die Anzeige, was sie verspricht? Wegvorschau, Ausgangspunkt, Entfernung, Knöpfe „danach: …“ und „dann: …“ gegen das, was der Kern danach wirklich tut. python3 test/anzeige.py"""
import os, re, sys
import browser
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); browser.W = W; f = 0
def soll(n, ok, m=''):
    global f; f += not ok; print(('ok    ' if ok else 'FEHLT ') + 'Anzeige: ' + n, '' if ok else m)
HELFER = re.search(r'HELFER = """(.*?)"""', open(W + '/test/skins.py', encoding='utf-8').read(), re.S)[1].replace('\\\\', '\\').replace('9000', '400')
with browser.Seite(ordner=W + '/bau/web', breite=360, hoehe=740, handy=True) as s:
    s.warte(.5); s.js(HELFER + ";0")
    r = s.js("""(()=>{const F=window.FAKT,C=api.C,K=api.K,S=api.s,D=api.D,m={weg:[],basis:[],ort:[],text:[],runde:[]},n={weg:0,basis:0,ort:0,text:0,runde:0};
      const A0=aktiv,zeig=()=>{A0.zeige(api,[]);return document.querySelector('.feld').innerText.replace(/\\u00a0/g,' ')};aktiv={...aktiv,zeige(){}};
      for(let p=1;p<15;++p){R=p*71;api.erster=false;api.ui={};api.neu([p*733,41],[]);if(p%3)gestaerkt();
        for(let i=0;i<420&&S.phase!=C.P_ENDE;++i){const ph=S.phase,wege=ph==C.P_WEG?Array.from(S.w_art).slice(0,S.w_n).map((a,j)=>[a,S.w_id[j],S.w_stress[j]]):null,ort=F.ortZahl(),st=S.stress,re=S.reise,los=ph==C.P_BEHALTEN?F.nachAufbruch(S.stress):0;
          if(wege){const j=wege.findIndex(x=>x[0]==C.W_KAMPF);if(j>=0&&i%2){                         /* genau diesen Weg gehen: Stimmt der erste Schritt, stimmen Leben und Zahl? */
              const id=wege[j][1],da=S.g_n,vor=api.K.passt?api.K.passt(j):1,soll=D.kaempfe[id].g.map((g,q)=>[g,JSON.stringify(F.abSchritt(D.gegner[g].muster,q)[0]),F.starkBei(D.gegner[g].leben,st+wege[j][2])]);if(!vor)continue;api.zug(C.T_WAHL,j,0);
              if(S.phase==C.P_KAMPF){++n.weg;const ist=soll.map((_,q)=>[S.g_art[da+q],JSON.stringify(D.gegner[S.g_art[da+q]].muster[S.g_schritt[da+q]]),S.g_max[da+q]]);if(JSON.stringify(ist)!=JSON.stringify(soll))m.weg.push([D.kaempfe[id].id,soll,ist])}continue}}
          if(ph==C.P_BASIS&&n.text<9){++n.text;const t=zeig();if(!/Schwere \\d+, nach dem Aufbruch \\d+/.test(t))m.text.push(t.slice(0,300))}
          if(ph==C.P_KAMPF&&i%5==0){const v=K.versuche(C.T_FERTIG);if(v){const alt=S.leben,t=(++n.runde,zeig());const z=(document.querySelector('.ende').innerText.match(/Substanz ([−+±]\\d+)/)||[])[1],w=v.danach.leben-alt,q=z&&+z.replace('−','-').replace('±','');if(v.danach.phase!=C.P_ENDE&&z&&q!=w&&v.danach.phase==C.P_KAMPF)m.runde.push([z,w])}}
          const x0=api.buch.k.length;wild();
          if(los&&S.reise==re+1){++n.basis;if(S.stress!=los)m.basis.push([los,S.stress,re])}
          const x=api.buch.k[api.buch.k.length-1];if(x&&x.t=='k'&&!x.z&&S.phase==C.P_KAMPF&&!x.w&&api.buch.k.length>x0){++n.ort;if(F.ortZahl()!=x.o)m.ort.push([F.ortZahl(),x.o])}}}
      aktiv=A0;for(const k in m)m[k]=m[k].slice(0,4);return [n,m]})()""")
    n, m = r
    for k, t in (('weg', 'Wegvorschau nennt, wer kommt, womit er beginnt und was er aushält'), ('basis', 'Schwere nach dem Aufbruch wie angekündigt'), ('text', 'der Ausgangspunkt sagt beides: Schwere jetzt und nach dem Aufbruch'), ('ort', 'Entfernung im Kopf ist der Ort, von dem die Geschichte erzählt'), ('runde', '„dann: Substanz …“ trifft zu')):
        soll(f'{t} ({n[k]}-mal geprüft)', not m[k] and n[k] > 3, m[k])
    x = [x for x in s.meldungen if 'favicon' not in x]; soll('keine Fehlermeldungen', not x, x[:3])
sys.exit(f > 0)
