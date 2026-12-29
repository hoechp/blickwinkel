/* Grün: die lebende Farm. Eine Leinwand in echten Pixeln (ein Feld = 24 Punkte), darüber liegen unsichtbare Felder zum Antippen und Umstellen.
   HOF.zeige(el, m, e, C)  Stand zeichnen und Geschehenes abspielen; m: { kam, z, gegner: [{ i, id, teil, gift, rue, boss }], heim, morgen, saison, runde, stress, koerbe, krank, ernte: [{ i, id }], neu }
   HOF.ohne(i)             Feld i beim Umstellen nicht zeichnen */
const HOF = (() => {
  const R = REGIE, P = PIXEL, F = 24, TIEF = 2.6, Z = () => R.zeit('gruen'), staub = R.wolke(150), L = P.P;
  const S = { cam: 0, z: {}, l: [], weg: [], voegel: [], falter: [], ernte: [], ohne: -1, zeit: 0, ruck: 0, H: 120, B: 122, r0: 2, saison: 0, spaet: 0, duerr: 0, warm: 0, korb: 0, nacht: 0, naechster: 3, geste: null, helfer: [], hagel: 0 };

  const {farben,I,creme,blatt,blume,busch,klein}=P.mehr;
  const GRAS=['85c953 96d65d 67b451 c1e477 418659','80bb44 91c94c 64a649 bbdb5e 37794b','d7ab51 e9b957 c69242 ffdb74 997043','bfdfed d6f0f3 a9cbdf fffaf5 7699b7'].map(farben);
  const zufall = seed => () => (seed=seed*16807%2147483647)/2147483647;
  const sorten=new Map(),einmal=(k,f)=>{if(!sorten.has(k))sorten.set(k,f());return sorten.get(k)};
  const tinte={k:I,t:L.tief[0],w:creme,c:'#dacbe0',r:L.rot[2],d:L.rot[0],o:L.orange[2],b:L.blau[1],a:L.blau[2],y:L.gelb[3],g:L.holz[0],s:L.holz[2],f:'#faac58'};
  const lauf=(n,l)=>l.map((a,i)=>()=>einmal(n+i,()=>klein(m=>m.stamp(1,1,a,tinte),Math.max(...a.split('/').map(q=>q.length))+2,a.split('/').length+2)));
  const VOGEL=lauf('spatz',[
   '.aab..../.bkb..../oowbb..b/.yybbbt./.ywwtt../..g.g...',
   '...bb..b/..abbbt./.bkwbb../ooyww.../..g.g...',
   '....aab../...aabt../.aabbb.../obkwbbbbb/.yywwtt../...cc....',
   '.abb...../obkwbbbbb/.yywaa.../..wbaab../....abb../.....bt..'
  ]);
  const HUHN=lauf('glucke',['..rr..../.rww...w/.wkw..ww/orwwwwwc/..wwccw./..cwwc../...o.o..','......ww/....wwcw/.rrwwwwc/.wwwcc../owkw.o../.r.o....']);
  const KATZE=lauf('miez',[
   '.f...f...... /.ff.ff....s./.fffsf.....s/.kffkffss..f/.wwwwffffs.f/..wwwfsffsff/.fwwfffsfff.'.replace(' ',''),
   '............ /.f...f....f./.ff.ff.....f/.fffsffss..s/.gffgffffs.f/.wwwwfsffsff/.fwwfffssff.'.replace(' ','')]);
  const FALTER=lauf('falter',['yw...wy/oywkwyo/.ooKoo./.wokoW.'.toLowerCase(),'.o...o./.oykyo./..wkw../..oko..']);
  const wiese=s=>einmal('w'+s+'-'+S.B,()=>{
   let m=P.maler(S.B,240),{p,oval:e}=m,g=GRAS[s],z=zufall(827+s);
   p(0,0,g[0],S.B,240);
   for(let i=0;i<42;i++){
    let x=z()*S.B|0,y=z()*240|0,r=4+z()*10,f=g[i%4?1:2];
    e(x,y,r,3,f);e(x+6,y-2,r*.65,2,f);p(x-r-3,y+1,f,5);p(x+5,y+4,f,3)
   }
   for(let i=0;i<240;i++){
    let x=z()*S.B|0,y=z()*240|0;
    p(x,y,g[2],3).p(x,y-1,g[3]).p(x+2,y-2,g[1],1,2);
    if(i%3===0)p(x+4,y-1,g[2],2)
   }
   for(let i=0;i<45;i++){
    let x=z()*(S.B-4)|0,y=3+z()*235|0;
    if(i%5===0){e(x,y,3,1,g[2]);p(x-1,y-1,s===3?g[1]:'#a8a176',3,2).p(x-1,y-1,g[3],2);continue}
    if(s===3){p(x,y,g[3],3).p(x+1,y-1,g[3],1,3);continue}
    let f=[[creme,'#ffb0ac','#fff096'],['#ffdc45',creme,'#ff9170'],['#ff8b38','#ffdf77','#ce5932']][s][i%3];
    p(x,y,g[4],2).p(x+1,y-2,f,2,2).p(x,y-2,f,4).p(x+1,y-2,L.gelb[1]).p(x+3,y,g[3]);
    if(i%2)p(x+4,y+2,f,2).p(x-2,y+2,g[2],2)
   }
   return m.c
  });
  const schopf=(s,k)=>einmal('schopf'+s+k,()=>{
    let m=P.maler(9,8),g=GRAS[s];m.p(1,7,g[2],7);
    for(let i=0;i<3;i++){let x=i*2+2,y=i===1?2:4;m.linie([x,7,x+i-1+k,y],g[4]).p(x+i-1+k,y,g[3],1,2)}
    return m.c
  });
  // Der Horizont sitzt oberhalb der bespielbaren Reihen.
  const tal=(s,nacht,B,h)=>einmal('tal'+s+nacht+B+':'+h,()=>{
   const m=P.maler(B,h+7),{p,poly:g,oval:e}=m,u=Math.floor(B*.7),y=h-4;
   const f=farben(nacht?'26284f 403e71 6b5186 a36483 db8181':'4da8da 63c3e2 88dce1 b5eddf fff0cd');
   for(let i=0;i<5;i++)p(0,i*y/5,f[i],B,Math.ceil(y/5)+2);
   e(u,h*.29,6,6,nacht?'#fff5cd':'#fff299');
   if(nacht){e(u+2,h*.29-2,5,5,f[1]);for(let i=0;i<24;i++)p(i*37%B,i*i%Math.max(3,Math.floor(h*.55)),creme)}
   for(let i=0;i<4;i++){let x=10+i*32,z=Math.round(h*(i%2?.4:.24));e(x,z,10,1,f[4]);e(x-3,z-1,4,2,f[4]);p(x-14,z+1,f[3],21)}
   for(let i=-1;i<5;i++){
    let x=11+i*30,z=y-(i%2?14:9);
    g([x-21,y,x,z,x+24,y],nacht?'#524576':'#6199af');
    g([x-9,z+6,x,z,x+8,z+5,x+1,z+3,x-1,z+5,x-3,z+4],nacht?'#b68bb3':'#ecf6e8')
   }
   e(22,y+3,43,9,nacht?'#3e3a65':'#3d9185');e(100,y+1,36,6,nacht?'#473c69':'#509a7b');
   p(0,y+1,GRAS[s][2],B,5);
   for(let i=-1;i<B+5;i+=4){let a=3+Math.abs(i*7)%5;
    g([i-3,y+2,i,y-a,i+3,y+2],nacht?I:s===2?'#845448':'#236359');
    if(s===3)p(i-1,y-a+1,creme,3)
   }
   for(let i=0;i<B;i+=13){m.kasten(i,h-2,13,3,L.holz);m.kasten(i,h-5,4,9,L.holz).p(i,h-5,s===3?creme:L.wand[3],4)}
   for(let i of [1,11,B-10,B-1])busch(m,i,h-2,7,[L.laub,L.tief,L.orange,L.weiss][s]);
   return m.c
  });
  const wolke=einmal('schatten',()=>{
   let m=P.maler(96,44);for(let [x,y,a,b] of [[37,17,28,12],[72,27,23,9],[18,26,17,8],[39,32,28,7]])m.oval(x,y,a,b,'#394779');return m.c
  });
  const frucht=id=>einmal('frucht'+id,()=>{
   const g=P.gross(id),r=g?5:3,x=r+1,y=x+1,m=P.maler(g?13:9,g?13:10);
   let f=L[({PANZER:'rosa',GIFTER:'kohl',KLEIN:'rosa',B_STRESS:'wein',UHR:'gelb',BRECHER:'gold',DIEB:'rot',TEILER:'rot',TEIL:'rot',KLEIN_RUF:'tief',B_RUFER:'tief',ANGREIFER:'rot'})[id]||'orange'];
   if(['STRESSER','ZAEHLER','RAECHER','HELFER','KLEIN_GIFT','B_UHR','WAECHTER','GHUL'].includes(id))blume(m,x,y,id==='B_UHR'||id==='STRESSER'?L.weiss:L.rosa,g?3:2);
   else if(['WACHSER','ZAEHER','STACHEL','PLAGE'].includes(id))m.rod([2,7,6,3],id==='PLAGE'?L.orange:id==='STACHEL'?L.rot:L.laub,2);
   else{m.kugel(x,y,r,r-1,f).p(x-1,1,L.tief[0],2,2).p(x+1,1,L.laub[2],2);if(id==='KLEIN')m.p(4,7,creme,2)}
   return m.rand().c
  });

  /* Reifes tritt zurück, solange andere Pflanzen dran sind */
  const still = (c, an) => an ? einmal(c, () => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const y = k.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = '#24445044'; y.fillRect(0, 0, k.width, k.height); return k; }) : c;
  const xvon = i => S.r0 + (i % 5) * F + F / 2, yvon = i => S.H - ((i / 5 | 0) - S.cam) * F - 2, gr = id => P.gross(id), stufe = (t, id) => id == 'BAU' ? Math.min(3, Math.floor(t * 3.99)) : id.startsWith('B_') ? Math.min(3, 1 + Math.floor((1 - t) * 3)) : Math.min(3, Math.floor((1 - t) * 4));

  function wiege(x,c,X,Y,t,s,stark=1){
   if(!stark||R.ruhig()){x.drawImage(c,X,Y);return}
   let wind=Math.sin(t*1.6+s)*.65+Math.cos(t*.8+.02*X);
   for(let j=0;j<c.height;j+=5){
    let h=Math.min(c.height-j,5),d=Math.round(wind*stark*(1-j/c.height));
    x.drawImage(c,0,j,c.width,h,X+d,Y+j,c.width,h)
   }
  }
  const punkt=(f,g=1)=>(x,p)=>{x.fillStyle=f;x.fillRect(Math.floor(p.x),Math.floor(p.y),g,g)};
  const stern=f=>(x,p,k)=>{let u=Math.round(p.x),v=Math.round(p.y);x.fillStyle=f;x.fillRect(u-1,v,3,1);if(k<.7)x.fillRect(u,v-2,1,5);x.fillStyle=creme;x.fillRect(u,v,1,1)};
  function tropfen(x,p){let u=Math.round(p.x),v=Math.round(p.y);x.fillStyle=L.blau[2];x.fillRect(u,v-2,2,3);x.fillStyle=L.blau[3];x.fillRect(u,v-1,1,2)}
 
  const spritz = (n, f) => { for (let j = 0; j < n; ++j) staub.dazu(f(j)); };
  const auf = (X, Y, v = {}) => S.voegel.push({ x: X, y: Y, hoch: 0, vx: R.wurf(14, 34) * (Math.random() < .5 ? -1 : 1), vy: R.wurf(-30, -18), art: 'fliegt', t: Math.random() * 3, ...v });
  const scheuche = () => { for (const v of S.voegel) if (v.art == 'sitzt') Object.assign(v, { art: 'fliegt', vx: R.wurf(20, 40) * (v.x > S.B / 2 ? 1 : -1), vy: R.wurf(-34, -20) }); };

  function male(b0, w, h, t, dt) {
    if(R.ruhig()){t=0;dt=0} const x = b0, B = x.canvas.width, H = x.canvas.height; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; S.B = B; S.H = H; const cy = Math.round(S.cam * F), ruckx = S.ruck ? Math.round(Math.sin(t * 60) * S.ruck * 2) : 0; x.save(); x.translate(ruckx, 0);
    const g = wiese(S.saison); for (let y = ((cy + H) % 240 + 240) % 240 - 240; y < H; y += 240) x.drawImage(g, 0, y);
    const reihe = r => S.H - (r - S.cam) * F, oben = Math.ceil(S.cam + H / F) + 1, unten = Math.floor(S.cam) - 1, nass = new Set(S.l.filter(a => a.nass > 0).map(a => a.i)), beet = new Set([...S.l, ...S.weg].map(a => a.i)); for (const i in S.z) if (P.dinge().indexOf(S.z[i].a) < 0) beet.add(+i); for (const q of S.ernte) beet.add(q.i);

    let himmel=Math.min(45,Math.floor(H*.32),H-(S.cam<0?72:56));
    for(let i of [...beet,...Object.keys(S.z)]){
     let fuss=Math.round(reihe(i/5|0));
     if(fuss>=0&&fuss<=H)himmel=Math.min(himmel,fuss-28)

    }
    if(himmel<20)himmel=-7;
    if(himmel>=20)x.drawImage(tal(S.saison,S.warm>.3||S.spaet>.42||S.nacht>.5||S.hagel>.35,B,himmel),0,0);
    for(let i of beet){
     let a=S.l.find(q=>q.i===i),X=S.r0+i%5*F,Y=Math.round(reihe(i/5|0))-F;
     x.drawImage(P.boden(i%4,nass.has(i)),X,Y);
     if(a&&!a.geht){
      x.fillStyle=L.wand[3];x.fillRect(X+1,Y,22,1);x.fillRect(X,Y+1,1,21);
      x.fillStyle=L.holz[0];x.fillRect(X+1,Y+23,22,1);
      if(a.rue>0)for(let j=0;j<8;j++){
       let u=X+2+j*8%19,v=Y+3+j*5%17;
       x.fillStyle=L.wand[2];x.fillRect(u,v,3,1);x.fillStyle=L.wand[3];x.fillRect(u+2,v-1,2,1)
      }
     }
    }
    /* Grasbüschel im Wind, nur auf freiem Boden */
    const z = zufall(5); for (let k = 0; k < 24; ++k) { const X = z() * (B - 9) | 0, wy = z() * 240, n = Math.floor((S.cam * F - wy) / 240) + 1; for (const q of [n, n + 1]) { const Y = H - (wy + q * 240 - 240 - S.cam * F) | 0; if (Y < himmel+10 || Y > H + 8) continue; const r = Math.floor((H - Y) / F + S.cam), s = Math.floor((X + 4 - S.r0) / F); if (beet.has(r * 5 + s) || r < 0) continue; x.drawImage(schopf(S.saison, Math.round(Math.sin(t * 1.3 + X * .06 + k) * .9)), X, Y - 8); } }
    /* von hinten nach vorn */
    const tot = new Map(S.weg.map(a => [a.i, a])), leb = new Map(S.l.map(a => [a.i, a])), ern = new Map(S.ernte.map(q => [q.i, q])), vorn = [];
    for (let r = oben; r >= Math.max(0, unten); --r) for (let c = 0; c < 5; ++c) {
      const i = r * 5 + c, a = leb.get(i) || tot.get(i), e = ern.get(i), d = S.z[i]; if (i == S.ohne) continue; const X = xvon(i), Y = Math.round(yvon(i));
      if (a) { vorn.push([a, X, Y]); } else if (e) { if (!e.ab) { const s = P.pflanze(e.id, 3), hop = e.hop ? Math.round(R.zurueck(e.hop) * 5) : 0; wiege(x, s, X - s.width / 2 | 0, Y - s.height + 3 - hop, t, i); } }
      else if (d) { const reif = P.dinge().indexOf(d.a) < 0; schatten(x, X, Y, reif && P.gross(d.g) ? 15 : 9); const s = still(reif ? P.pflanze(d.g || 'ANGREIFER', 3) : P.ding(d.a), S.l.length > 0); if (reif || d.a == 'blume') wiege(x, s, X - s.width / 2 | 0, Y - s.height + 3, t, i, reif ? 1 : .8); else x.drawImage(s, X - s.width / 2 | 0, Y - s.height + 3); if (d.a == 'sprenger') sprenger(x, X, Y, t + i, d); if (reif && (t * .7 + i * .37) % 3 < .3) stern('#fff6c0')(x, { x: X + (i * 5 % 9) - 4, y: Y - 14 - (i * 7 % 9) }, (t * .7 + i * .37) % 3 / .3); }
      else if (Y>himmel+19 && S.kraut && S.kraut(i)) { const s = P.ding('kraut'); wiege(x, s, X - 15, Y - 37, t, i, .7); }
    }
    for (const [a, X, Y] of vorn) figur(x, a, X, Y, t);
    /* Hühner auf Patrouille: sie picken reihum an den Beeten */
    if (S.helfer.includes('SOELDNER')) { const l = S.l.filter(a => !a.geht), n = Math.max(1, l.length); for (let j = 0; j < 3; ++j) { const a = l[(Math.floor(t / 3.4 + j * .37) + j) % n], p = a ? [xvon(a.i), yvon(a.i)] : [B / 2, H - 14], pickt = (t * 2 + j * .6) % 1.6 < .5, X = p[0] + [-13, 9, -3][j] + Math.sin(t * .8 + j * 2) * 3 | 0, Y = p[1] + [2, 0, 5][j] | 0; schatten(x, X, Y, 5); x.drawImage(HUHN[pickt ? 1 : 0](), X - 5, Math.min(H-9,Y-8)); } }
    if (S.helfer.includes('QUELLE') && !R.ruhig() && Math.random() < .12) staub.dazu({ x: R.wurf(4, B - 4), y: H - R.wurf(0, 14), vy: -9, ms: 1100, art: stern('#dcf08a') });
    if (S.cam < 0) haus(x, B, t, dt);
    if (S.markt != null) { S.markt = R.ruhig() ? 1 : Math.min(1, S.markt + dt / 1.6); marktfahrt(x, B, H, t); }
    tiere(x, t, dt); staub.geh(x, dt); if (S.geste) geste(x, S.geste);
    if (S.korb_da) { const k = P.ding('korb'), Y = H - 3 + Math.round((1 - S.korb_da) * 40); x.drawImage(k, B - 34, Y - 38); for (let j = 0; j < Math.min(7, S.korb_n); ++j) { const f = frucht(S.korb_l[j]); x.drawImage(f, B - 33 + (j % 4) * 6, Y - 18 - (j > 3 ? 4 : 0) - f.height + 6); } }
    for (const q of S.ernte) if (q.ab && !q.fertig) { const f = frucht(q.id); x.drawImage(f, q.x - f.width / 2 | 0, q.y - f.height / 2 | 0); }

   // Licht in harten Farbstufen, Glühwürmchen mit je einem Lichtpunkt.
   x.globalAlpha=.12;
   if(!R.ruhig())for(let j of [0,1])x.drawImage(wolke,Math.floor((t*6+147*j)%(B+110))-99,Math.floor(H*.26+j*H*.46));
   x.restore();
   let licht=(f,a)=>{if(a<=0)return;x.globalAlpha=Math.min(1,a);x.fillStyle=f;x.fillRect(0,0,B,H)};
   licht('#ef9342',S.duerr*.13+S.warm*.1+S.spaet*.14);
   licht('#312754',Math.min(.49,Math.max(0,S.spaet-.16)*.86+S.nacht*.42));
   licht('#384568',S.hagel*.24);if(S.krank)licht('#533740',.43);
   x.globalAlpha=1;
   if(S.spaet>.32||S.warm>.3||S.nacht>.3)for(let i=0;i<13;i++){
    let a=Math.sin(t*1.3+i*5);if(a<.1)continue;
    let u=Math.floor((i*37+B+6*Math.sin(t+i))%B),v=Math.floor((i*19+H+5*Math.cos(t*.8+i))%H);
    x.fillStyle='#ffcb59';x.fillRect(u-1,v,3,1);x.fillStyle=creme;x.fillRect(u,v,1,1);
    if(a>.9)x.fillRect(u,v-1,1,3)
   }
   if(S.cam<0&&S.warm>.3)fenster(x,B)
  }
  function schatten(x,X,Y,r){
   x.fillStyle='#25304255';x.fillRect(X-r+1,Y-2,2*r,3);x.fillRect(X-r+4,Y+1,2*r-5,1)
  }
  function figur(x,a,X,Y,t){
   let s=P.pflanze(a.id,a.st);
   if(a.sy<=.02)return;
   let dx=X-s.width/2+Math.round(a.dx),dy=Y-s.height+3+Math.round(a.dy+(a.sy-1)*-9);
   schatten(x,X,Y,gr(a.id)?17:9);
   x.globalAlpha=a.a;
   wiege(x,s,dx,dy,t,a.i,['SOELDNER','QUELLE','WAECHTER','BAU','STURM'].includes(a.id)?0:.8);
   x.globalAlpha=1;
   if(a.blitz>.05)for(let i=0;i<3;i++)stern(a.bf)(x,{x:X+i*8-8,y:Y-12-i*5},a.blitz);
   if(a.gift>0){
    for(let i=0;i<Math.min(7,a.gift/2+1);i++){
     x.fillStyle=L.gold[3];x.fillRect(X-9+i*3,Y-1-(i%2)*2,2,1)
    }
    if(!R.ruhig()&&Math.random()<.035)staub.dazu({x:X+R.wurf(-9,9),y:Y-3,vy:-13,ms:780,art:stern(creme)})
   }
   if(a.nass>0)a.nass=Math.max(0,a.nass-.12);
   if(a.id==='DIEB'&&a.st<3&&!a.geht){
    for(let j=0;j<Math.min(9,Math.ceil((a.wert||0)/3));j++){
     let u=X-9+j*7%17,v=Y-26+j*6%13;
     x.fillStyle=L.rot[0];x.fillRect(u,v,3,3);x.fillStyle=L.rot[2];x.fillRect(u,v,2,2);x.fillStyle=creme;x.fillRect(u,v,1,1)
    }
    for(let j=0;j<Math.max(0,5-(a.kippt||9));j++)x.drawImage(VOGEL[(t*2+j)%3<.5?1:0](),X+[-18,9,-18,11][j],Y-[32,35,11,8][j])
   }
   if(a.id==='STURM'&&a.st<3&&!R.ruhig()&&Math.random()<.6-.13*a.st)
    staub.dazu({x:X+R.wurf(-25,25),y:Y-56,vx:-19,vy:85,ms:530,art:tropfen})
  }


  // Mobiler Hofladen mit Markise und Zugesel
  const rad=k=>einmal('rad'+k,()=>klein(m=>{
   m.oval(7,7,6,6,I).oval(7,7,5,5,L.holz[2]).oval(7,7,4,4,L.holz[0]);
   for(let j=0;j<6;j++){let w=(j+k/3)*Math.PI/3;m.linie([7,7,7+5*Math.cos(w),7+5*Math.sin(w)],L.holz[3])}
   m.kugel(7,7,2,2,L.gold)
  },15,15));
  const wagen=einmal('laden',()=>klein(m=>{
   const {holz:W,ziegel:Z,wand:A,tief:T}=L;
   m.kasten(8,10,44,31,W).p(12,14,W[0],36,18);
   for(let x=10;x<50;x+=5)m.kasten(x,11,5,21,W);
   m.p(13,16,I,34,14);
   for(let j=0;j<8;j++){
    let f=j%2?Z:A,x=4+6*j;
    m.poly([x,15,12+j*4,4,16+j*4,4,x+6,15],f[1]).p(x,15,f[2],6,4).p(x+1,19,f[1],4);
    m.linie([x+1,13,13+j*4,5],f[3],2)
   }
   m.kasten(11,2,35,4,T).kasten(4,30,50,10,T).p(5,31,A[3],47);
   for(let i=0;i<5;i++){m.kugel(16+i*7,27,3,3,[L.rot,L.orange,L.kohl,L.gelb,L.rosa][i]);m.p(16+i*7,23,L.laub[2],2)}
   for(let x of [6,47])m.kasten(x,20,5,8,L.gold).p(x+1,22,creme,2,3);
   m.rod([1,35,10,35],W,2);blume(m,29,35,L.weiss,2)
  },58,50));
  const haendler=k=>einmal('verkaeufer'+k,()=>klein(m=>{
   m.kasten(3,14,10,9,L.tief).p(5,17,L.orange[2],6,4);
   m.oval(7,10,5,5,I).p(3,8,L.wand[2],8,6).p(4,10,I,1,2).p(9,10,I,1,2).p(6,13,L.rot[0],2);
   m.oval(7,6,6,2,L.gelb[2]).kasten(3,2,9,5,L.gelb).p(3,5,L.rot[2],9);
   m.p(12,k?11:16,L.wand[3],3,4);blume(m,11,5,L.rosa,1)
  },16,24));
  const esel=k=>einmal('esel'+k,()=>klein(m=>{
   let f=L.stein;
   for(let i of [9,12,19,22]){let x=i+Math.round(Math.sin(k*1.57+i)*2);
    m.linie([i,17,x,24],f[i%2],2).p(x-1,24,I,3,2)}
   m.linie([21,13,26,15,27,20],I,2).p(26,19,I,3,3);
   m.kugel(16,15,9,5,f).kugel(9,12,4,6,f).kugel(6,9,5,4,f).kugel(4,12,3,2,L.weiss);
   m.linie([6,7,4,1],f[2],2).linie([8,6,11,1],f[1],2);
   m.p(5,8,I,2,2).p(5,8,creme).p(2,12,I).p(8,9,L.rot[2],1,5);
   m.kasten(13,9,9,8,L.tief).p(14,14,L.gelb[2],7).p(17,11,L.wand[3],2,5)
  },30,28));

  function marktfahrt(x, B, H, t) {
    const da = S.markt, X = Math.round(B / 2 - 44 + (1 - R.raus(da)) * (B + 50)), Y = H - 4, faehrt = da < 1, k = faehrt ? Math.floor(t * 7) % 4 : 0, hop = faehrt && k % 2 ? 1 : 0; 
    x.fillStyle=L.wand[1];x.fillRect(0,Y-3,B,8);
    for(let i=0;i<B;i+=6){x.fillStyle=L.wand[2];x.fillRect(i,Y-2+i%4,5,2)}
    schatten(x,X+42,Y,40);
    const nick = !faehrt && t % 5 < .5 ? 1 : 0; x.drawImage(esel(k), X, Y - 27 + nick); x.drawImage(wagen, X + 28, Y - 46 - hop); const r = rad(faehrt ? Math.floor(t * 12) % 3 : 0); x.drawImage(r, X + 36, Y - 14); x.drawImage(r, X + 66, Y - 14); x.drawImage(haendler(!faehrt && t % 3.4 < 1.7 && t % .5 < .25 ? 1 : 0), X + 24, Y - 34 - hop);

    if (faehrt && Math.random() < .3) staub.dazu({ x: X + R.wurf(40, 84), y: Y, vx: R.wurf(6, 16), vy: R.wurf(-9, -3), ms: 600, art: punkt('#d9bd85', 2) });
  }

  function sprenger(x,X,Y,t){
   if(R.ruhig()||t%4>2)return;
   for(let j=0;j<12;j++){let a=(t+j*.12)%1;tropfen(x,{x:X+(j%2?1:-1)*(6+16*a),y:Y-17-10*Math.sin(a*3.14)+13*a})}
  }
  const hx=B=>Math.floor((B-104)/2),hy=()=>Math.round(S.H+(S.cam+TIEF)*F-6);
  function haus(x,B,t,dt){
   let X=hx(B),Y=hy();
   if(Y>S.H+72)return;
   for(let i=0;i<5;i++){
    x.fillStyle=L.wand[i%2+1];x.fillRect(X+41-i,Y-4+i*3,20+i*2,3);
    x.fillStyle=L.holz[2];x.fillRect(X+46+i*7%11,Y-2+i*3,3,1)
   }
   for(let i=-1;i<=1;i++)schatten(x,X+51+i*25,Y-3,23);
   x.drawImage(P.haus(S.warm>.3),X,Y-68);
   if(S.saison===3){
    let u=Y-68;
    x.fillStyle='#bad6e9';
    for(let [a,b,w] of [[19,9,23],[58,9,8],[75,9,9],[64,1,14],[9,31,16],[78,31,15],[19,51,17],[67,51,17]]){
     x.fillStyle='#b8dcee';x.fillRect(X+a,u+b,w,3);
     x.fillStyle='#fff9ed';x.fillRect(X+a,u+b-1,w,2);
     x.fillRect(X+a+2,u+b-2,w-5,1);
     if(b===31)for(let k=2;k<w;k+=5)x.fillRect(X+a+k,u+b+2,1,2+k%3)
    }
    for(let d of [-1,1])for(let i=0;i<20;i++)x.fillRect(X+50+d*i,u+4+Math.round(i*1.27),3,2)
   }
   x.drawImage(KATZE[t%5>.5?0:1](),X+23,Y-68+3);
   if(!R.ruhig()&&Math.random()<dt*1.8)staub.dazu({x:X+70,y:Y-69,vx:4,vy:-8,ms:3800,
    art:(y,p,k)=>{
     let a=Math.round(p.x+2*Math.cos(k*7)),b=Math.round(p.y),r=1+Math.floor(k*3);
     y.globalAlpha=.72*(1-k);y.fillStyle='#efe5df';y.fillRect(a-r,b-r,2*r+1,r+1);y.fillRect(a-r+1,b-r-1,r+1,2*r);y.fillStyle=creme;y.fillRect(a-r,b-r,r+1,1)
    }});
   if(!S.ernte.length&&!S.korb_da)for(let i=0;i<Math.min(4,Math.ceil(S.korb/4));i++)x.drawImage(P.ding('korb'),X+[71,59,12,2][i],Y-40+i%2);
   for(let j=0;j<2;j++){
    let q=t*.18+j*.62,a=Math.sin(q),u=X+20+j*52+Math.round(13*a),v=Y-8+j*2;
    x.save();x.translate(u,v-(Math.sin(t*7)>0?1:0));if(Math.cos(q)>0)x.scale(-1,1);
    x.drawImage(HUHN[Math.abs(a)>.8&&t*3%2>1?1:0](),-5,0);x.restore()
   }
  }
  function fenster(x,B){
   let X=hx(B),Y=hy()-68;
   x.fillStyle='#fff4a8';
   for(let i of [22,29,70,77])for(let j of [41,46])x.fillRect(X+i,Y+j,3,2);
   for(let i of [38,62])x.fillRect(X+i,Y+41,2,3)
  }

  function tiere(x, t, dt) {
    if (!R.ruhig() && !S.krank && (S.naechster -= dt) < 0) { S.naechster = R.wurf(5, 11); if (Math.random() < .55 && S.voegel.length < 5) { const s = Math.random() < .5 ? -1 : 1, y = R.wurf(10, S.H * .7); for (let j = 0; j < 1 + (Math.random() * 3 | 0); ++j) auf(s > 0 ? -8 - j * 9 : S.B + 8 + j * 9, y + j * 5, { vx: s * 26, vy: -1.5, hoch: 16 }); } else if (S.voegel.length < 4) { const X = R.wurf(14, S.B - 14), Y = R.wurf(S.H * .35, S.H * .85); S.voegel.push({ art: 'landet', x: X - 40, y: Y, zx: X, hoch: 34, vx: 32, vy: 0, t: 0, bleibt: R.wurf(5, 12) }); } }
    for (const v of S.voegel) { v.t += dt; if (v.art == 'sitzt') { if (Math.random() < dt * .8) { v.x += R.wurf(-4, 4); v.hoch = 2; } v.hoch = Math.max(0, v.hoch - dt * 12); if ((v.bleibt -= dt) < 0) scheuche(); } else if (v.art == 'landet') { const k = Math.min(1, v.t / 1.3); v.x = v.zx - 40 * (1 - k); v.hoch = 34 * (1 - k) * (1 - k); if (k >= 1) v.art = 'sitzt'; } else { v.x += v.vx * dt; v.y += v.vy * dt; v.hoch = Math.min(26, v.hoch + dt * 20); }
      const s = v.art == 'sitzt' ? VOGEL[v.t * 2.3 % 3 < .6 ? 1 : 0]() : VOGEL[2 + (v.t * 9 & 1)](); x.globalAlpha = .18; x.fillStyle = '#10240f'; x.fillRect(v.x - 2 | 0, v.y | 0, 5, 1); x.globalAlpha = 1; x.save(); if (v.vx > 0) { x.translate((v.x | 0) + 4, 0); x.scale(-1, 1); x.translate(-(v.x | 0) + 3, 0); } x.drawImage(s, (v.x | 0) - 3, (v.y - v.hoch | 0) - 4); x.restore(); }
    S.voegel = S.voegel.filter(v => v.x > -60 && v.x < S.B + 60 && v.y - v.hoch > -30);

    if(S.krank)return;
    if(S.saison<2&&S.spaet<.32&&S.cam>=0&&S.hagel<.1)for(let j=0;j<2;j++){
     let u=Math.floor(S.B*(.48+.38*Math.sin(t*.27+2.3*j))+3*Math.sin(t*2)),v=Math.floor(S.H*(.49+.15*Math.cos(t*.23+j*1.7))+Math.sin(t*2.7+j)*3);
     x.drawImage(FALTER[Math.floor(t*6+j)%2](),u,v)
    }
    if(!R.ruhig()&&Math.random()<dt*[1.45,.3,2.2,3.8][S.saison])staub.dazu({
     x:R.wurf(-22,S.B),y:-3,vx:R.wurf(2,7),vy:R.wurf(8,15),w:R.wurf(1,6),ms:16000,
     art:(y,p)=>{
      let u=Math.round(p.x+Math.sin(p.alter/470+p.w)*4),v=Math.round(p.y),f=[L.rosa,L.hell,L.orange,L.weiss][S.saison];
      y.fillStyle=f[2];y.fillRect(u,v,2,1);y.fillStyle=f[3];y.fillRect(u+(Math.sin(p.alter/330)>0?1:0),v-1,1,1)
     }})
  }
  function geste(x,g){
   let c=P.ding(g.was);
   x.save();x.translate(Math.round(g.x),Math.round(g.y));if(g.s<0)x.scale(-1,1);
   x.globalAlpha=g.a;
   for(let j=0;j<30;j+=2)x.drawImage(c,j,0,2,40,j-15,-30+Math.round((j-15)*(g.w||0)),2,40);
   x.restore()
  }
 
  /* ---------------- Geschehen */
  const pflanze = g => ({ i: g.i, id: g.id, boss: g.boss, teil: g.teil, st: stufe(g.teil, g.id), sx: 1, sy: 1, dx: 0, dy: 0, a: 1, blitz: 0, bf: '#fff', gift: 0, rue: 0, nass: 0 });
  const wachse = (a, teil, weich) => { const n = stufe(teil, a.id), gross = n != a.st; a.teil = teil; Z().neben(gross ? 340 : 200, (k, aus) => { if (gross && k > .3) a.st = Math.max(a.st, n); const p = aus ? 0 : Math.sin(k * Math.PI * 2) * (1 - k) * (gross ? .2 : .08); a.sx = 1 + p; a.sy = 1 - p; if (aus) { a.sx = a.sy = 1; a.st = n; } }); if (gross) spritz(7, () => ({ x: xvon(a.i) + R.wurf(-9, 9), y: yvon(a.i) - R.wurf(2, 24), vx: R.wurf(-9, 9), vy: R.wurf(-20, -6), g: 24, ms: 700, art: punkt(weich || '#a5dc5c') })); };
  const giesse = (a, n) => { const X = xvon(a.i), Y = yvon(a.i) - (gr(a.id) ? 18 : 0); a.nass = 6; spritz(Math.min(22, 10 + n), () => ({ x: X + R.wurf(-8, 7), y: Y - 30 + R.wurf(-5, 5), vx: R.wurf(-4, 4), vy: R.wurf(20, 50), g: 180, ms: R.wurf(260, 430), art:tropfen })); };
  function spiele(e, C, m) {
    const z = Z(), l = S.l.slice(); if (!e.length || R.ruhig() || !l.length) return null; z.fertig(); l.splice(0, l.length, ...S.l); let duenger = false, guss = null, n = 0; const nimm = f => z.dann(0, f), mitte = () => [S.B / 2, S.H - 4];
    for (const x of e) switch (x.t) {
      case C.E_GIFT_WIRKT: duenger = true; break;
      case C.E_TREFFER: { const a = l[x.a]; if (!a) break; const d = duenger; duenger = false; const max = a.max || 40; a.soll = Math.max(0, (a.soll ?? a.teil) - x.b / max); const teil = a.soll;
        if (d) { nimm(() => { spritz(8, () => ({ x: xvon(a.i) + R.wurf(-8, 8), y: yvon(a.i), vy: R.wurf(-34, -14), ms: 600, art: stern('#fff0a0') })); wachse(a, teil, '#efc653'); }); z.warte(110); }
        else if (guss) { if (++guss.n < 7) guss.f.push([a, x.b, teil]); } else { const s = guss = { n: 1, f: [[a, x.b, teil]] }, sp = a.i % 5 < 2 ? -1 : 1, X = () => xvon(a.i) - sp * 19, Y = () => yvon(a.i) - (gr(a.id) ? 44 : 25); z.dann(110, k => { S.geste = { was: 'kanne', s: sp, x: X() - sp * 22 * (1 - R.raus(k)), y: Y() + 10 * (1 - k), a: Math.min(1, k * 2), w: 0 }; }); z.dann(90, k => { S.geste.w = .45 * k; });
          z.dann(0, () => s.f.forEach(([q, w, u], j) => z.neben(1, () => { if (w > 0) { giesse(q, w); z.neben(1, () => wachse(q, u), 170); } else spritz(8, () => ({ x: xvon(q.i) + R.wurf(-8, 8), y: yvon(q.i) - 3, vx: R.wurf(-16, 16), vy: R.wurf(-20, -4), g: 50, ms: 480, art: punkt('#d9b276', 2) })); }, j * 80))); z.dann(300, () => { }); z.dann(130, (k, aus) => { if (S.geste) { S.geste.a = 1 - k; S.geste.w = .45 * (1 - k); } if (aus) S.geste = null; }); } break; }
      case C.E_TOT: case C.E_FLUCHT: { const a = l.splice(x.a, 1)[0]; if (!a) break; S.weg.push(a); a.geht = 1; const reif = x.t == C.E_TOT; guss = null; nimm(() => { a.st = reif ? 3 : a.st; if (reif) spritz(a.boss ? 22 : 11, () => ({ x: xvon(a.i) + R.wurf(-13, 13), y: yvon(a.i) - R.wurf(2, a.boss ? 48 : 26), vy: R.wurf(-16, -6), ms: R.wurf(500, 1100), art: stern(Math.random() < .5 ? '#fff6c0' : '#f8cf4a') })); z.neben(a.boss ? 620 : 420, (k, aus) => { if (reif) a.dy = aus ? 0 : -Math.abs(Math.sin(k * Math.PI * 2)) * 7 * (1 - k); else { a.sy = 1 - k; a.a = 1 - k; } if (aus) S.weg = S.weg.filter(q => q != a); }); }); break; }
      case C.E_HELFER: { const a = l.splice(x.a, 1)[0]; guss = null; if (a) nimm(() => spritz(14, () => ({ x: xvon(a.i) + R.wurf(-12, 12), y: yvon(a.i) - R.wurf(2, 24), vx: R.wurf(-16, 16), vy: R.wurf(-24, -8), g: 30, ms: R.wurf(500, 1000), art: stern(Math.random() < .5 ? '#fff6c0' : '#a5dc5c') }))); break; }
      case C.E_HILFT: nimm(() => spritz(14, () => ({ x: R.wurf(6, S.B - 6), y: S.H - R.wurf(0, 30), vy: R.wurf(-34, -14), ms: 800, art: stern('#dcf08a') }))); guss = null; z.warte(80); break;

      case C.E_WANDEL: { const a = l[x.a]; guss = null; if (a) { const nr = x.a; nimm(() => z.neben(700, k => { S.hagel = k; })); } break; }
      case C.E_BAU: { const a = l[x.a]; if (a) { a.soll = Math.min(1, (a.soll ?? a.teil) + x.b / (a.max || 40)); const u = a.soll; nimm(() => { spritz(10, () => ({ x: xvon(a.i) + R.wurf(-12, 12), y: yvon(a.i) - R.wurf(16, 30), vy: R.wurf(16, 34), g: 60, ms: 520, art: punkt(Math.random() < .5 ? L.gold[2] : L.erde[1]) })); z.neben(1, () => wachse(a, u, '#efc653'), 260); }); z.warte(120); } break; }
      case C.E_WERT: { const a = l[x.a]; if (a) nimm(() => spritz(8, () => ({ x: xvon(a.i) + R.wurf(-11, 11), y: yvon(a.i) - R.wurf(14, 30), vy: -6, ms: 700, art: stern('#ffc2a0') }))); break; }
      /* Über Nacht trinkt die Pflanze: Körnchen wandern aus dem Boden ringsum zu ihren Wurzeln, golden, solange Dünger da ist */
      case C.E_ANGRIFF: { guss = null; if (++n > 8) break; const a = x.c ? l[x.c - 1] : null, w = x.a - x.b; if (n == 1) nimm(() => z.neben(1500, (k, aus) => { S.nacht = aus ? 0 : R.zurueck(k); })); if (!a) break;
        nimm(() => { const g = gr(a.id) ? 30 : 19; spritz(Math.min(18, 6 + x.a), j => { const f = R.wurf(0, 6.28), d = R.wurf(.7, 1.15) * g, X = Math.cos(f) * d, Y = Math.sin(f) * d * .5, ms = R.wurf(520, 900); return { x: xvon(a.i) + X, y: yvon(a.i) - 2 + Y, vx: -X / ms * 1000, vy: -Y / ms * 1000, ms, art: punkt(j * x.a < x.b * Math.min(18, 6 + x.a) ? L.gold[2] : w > 0 && j % 2 ? '#84c4ec' : '#6b4423', 1 + j % 2) }; }); z.neben(620, (k, aus) => { const p = aus ? 0 : R.zurueck(k); a.sy = 1 + p * .1; a.sx = 1 - p * .05; }, 480); }); z.warte(240); break; }
      case C.E_GEGNER_GIFT: { const a = l[x.a]; if (a) nimm(() => { spritz(12, () => ({ x: xvon(a.i) + R.wurf(-9, 9), y: yvon(a.i) - R.wurf(24, 34), vy: R.wurf(16, 34), g: 60, ms: 560, art: punkt(Math.random() < .5 ? L.gold[2] : L.erde[1]) })); z.neben(1, () => { a.gift = Math.max(a.gift, 2); }, 480); }); break; }
      case C.E_GEGNER_RUE: { const a = l[x.a]; if (a) nimm(() => { a.rue = 1; spritz(8, () => ({ x: xvon(a.i) + R.wurf(-10, 10), y: yvon(a.i) - 1, vx: R.wurf(-10, 10), vy: R.wurf(-12, -3), ms: 560, art: punkt('#d9b276') })); }); break; }
      case C.E_WUT: { const a = l[x.a]; if (a) nimm(() => z.neben(620, (k, aus) => { const p = aus ? 0 : R.zurueck(k); a.sy = 1 + p * .22; a.sx = 1 + p * .1; })); break; }
      case C.E_GEGNER_HEIL: { const a = l[x.a]; if (a) { a.soll = Math.min(1, (a.soll ?? a.teil) + x.b / (a.max || 40)); const u = a.soll; nimm(() => { z.neben(300, (k, aus) => { a.sy = aus ? 1 : 1 - R.zurueck(k) * .18; a.bf = '#a9b0b8'; a.blitz = aus ? 0 : R.zurueck(k) * .5; if (aus) { a.teil = u; a.st = stufe(u, a.id); } }); }); } break; }
      case C.E_RUE: nimm(() => spritz(6, () => ({ x: mitte()[0] + R.wurf(-26, 26), y: S.H - 1, vy: R.wurf(-24, -10), ms: 420, art: punkt('#f0d79c') }))); break;
      case C.E_HEIL: nimm(() => spritz(12, () => ({ x: R.wurf(8, S.B - 8), y: S.H, vy: R.wurf(-40, -16), ms: 900, art: punkt(Math.random() < .5 ? '#f590b0' : '#aed651') }))); break;
      case C.E_STRESS: if (x.a > 0) nimm(() => spritz(Math.min(26, 8 + x.a * 3), () => ({ x: R.wurf(-40, -2), y: R.wurf(4, S.H - 4), vx: R.wurf(120, 210), vy: R.wurf(-8, 8), ms: 900, art: punkt(Math.random() < .5 ? '#e0c088' : '#b08850') }))); break;
      case C.E_KLAU: { const a = l[x.a]; nimm(() => { for (let j = 0; j < 3; ++j) auf(S.B / 2 + j * 7, S.H - 4 - j * 3, { vx: a && xvon(a.i) < S.B / 2 ? -40 : 40, vy: -34 }); }); break; }
      case C.E_BRECH: nimm(() => spritz(40, () => ({ x: R.wurf(0, S.B + 20), y: R.wurf(-30, S.H * .6), vx: -18, vy: R.wurf(110, 170), ms: R.wurf(500, 900), art: (y, p, k) => { tropfen(y,p);y.fillStyle=creme;y.fillRect(Math.floor(p.x),Math.floor(p.y),2,2); } }))); z.warte(300); break;
      case C.E_RUNDE: guss = null; duenger = false; break;
    }
    const rest = z.ende - z.jetzt; if (rest > 1900) { const f = 1900 / rest, j0 = z.jetzt; for (const q of z.l) { q.ab = j0 + (q.ab - j0) * f; q.ms *= f; } z.ende = j0 + 1900; } for (const a of [...l, ...S.weg]) delete a.soll; return l;
  }
  /* Heimkehr: der Blick wandert über die Felder nach Hause, die Früchte springen in den Korb */
  function einholen(l, von, ziel) {
    const z = Z(), ms = Math.min(3000, 900 + l.length * 130), folge = l.slice().sort((a, b) => (b.i / 5 | 0) - (a.i / 5 | 0) || a.i - b.i); S.ernte = folge.map(q => ({ i: q.i, id: q.g || 'ANGREIFER' })); S.korb_l = S.ernte.map(q => q.id); S.korb_n = 0; for (let k = 0; k < 3; ++k) auf(R.wurf(20, S.B - 20), R.wurf(S.H * .3, S.H * .8), { hoch: 0 });
    z.neben(ms + 500, (k, aus) => { S.korb_da = aus ? 0 : Math.min(1, k * 9, (1 - k) * 12); if (aus) S.ernte = []; }); z.neben(ms, k => { S.cam = von + (ziel - von) * R.weich(Math.max(0, k * 1.25 - .25)); });
    S.ernte.forEach((q, j) => { const ab = 120 + (ms - 500) * .8 * j / Math.max(1, folge.length); z.neben(150, k => { q.hop = k; }, ab); z.neben(420, (k, aus) => { if (!q.ab) { q.ab = 1; q.x0 = xvon(q.i); q.y0 = Math.min(S.H + 6, Math.max(-6, yvon(q.i) - 14)); spritz(4, () => ({ x: q.x0 + R.wurf(-6, 6), y: q.y0 + R.wurf(-4, 8), vx: R.wurf(-12, 12), vy: R.wurf(-20, 0), g: 50, ms: 420, art: punkt('#a5dc5c') })); } q.x = q.x0 + (S.B - 19 - q.x0) * k; q.y = q.y0 + (S.H - 22 - q.y0) * k - R.zurueck(k) * 22; if (aus) { q.fertig = 1; ++S.korb_n; } }, ab + 150); });
  }
  function zeige(el, m, e, C) {
    const z = Z(), t = m.t, erst = !S.da; S.da = true; const basis = e && spiele(e, C, m) || S.l; S.H = Math.round(el.clientHeight * F / t); S.B = Math.round(el.clientWidth * F / t); S.r0 = Math.round(m.rand * F / t); S.saison = m.saison; S.z = { ...m.z }; S.ohne = -1; S.krank = m.krank; S.markt = m.markt ? S.markt ?? 0 : null; S.korb = m.koerbe; S.kraut = i => m.stress > 4 && (i * 7 + 3) % 12 < m.stress / 5;
    const auf0 = (k, w) => { if (erst || R.ruhig()) S[k] = w; else if (Math.abs(S[k] - w) > .004) { const v = S[k]; z.neben(900, p => { S[k] = v + (w - v) * p; }); } }; auf0('spaet', m.spaet); auf0('duerr', Math.min(1, m.stress / 45)); auf0('hagel', (m.gegner || []).some(g => g.id == 'STURM') ? 1 : 0); S.helfer = m.helfer || []; auf0('warm', m.heim && !m.morgen ? 1 : 0);
    const alt = S.cam; if (m.ernte && m.ernte.length && !R.ruhig()) { z.fertig(); einholen(m.ernte, Math.max(m.von, m.kam), m.kam); } else if (m.kam != alt) { if (erst || R.ruhig()) S.cam = m.kam; else z.neben(700, k => { S.cam = alt + (m.kam - alt) * R.weich(k); }); }
    const alle = new Set(), neu = (m.gegner || []).map((g, i) => { let a = basis.find(q => q.i == g.i && q.id == g.id && !alle.has(q) && !q.geht); if (!a) { a = pflanze(g); if (!erst && !R.ruhig()) { a.sy = 0; z.neben(340, (k, aus) => { a.sy = aus ? 1 : R.raus(k) + R.zurueck(k) * .15; a.sx = aus ? 1 : 1 - R.zurueck(k) * .15; if (k && !a.da) { a.da = 1; spritz(6, () => ({ x: xvon(a.i) + R.wurf(-7, 7), y: yvon(a.i), vx: R.wurf(-14, 14), vy: R.wurf(-26, -8), g: 90, ms: 420, art: punkt(L.erde[2]) })); } }, 260 + i * 120); } } alle.add(a); a.max = g.max; const setz = () => { a.gift = g.gift; a.rue = g.rue; a.wert = g.wert; a.kippt = g.kippt; if (Math.abs(a.teil - g.teil) > .001 || a.st != stufe(g.teil, g.id)) { a.teil = g.teil; a.st = stufe(g.teil, g.id); } }; if (z.voll && z.ende > z.jetzt) z.dann(0, setz); else setz(); return a; });
    if (S.l.length && !neu.length && m.gegner == null) scheuche(); S.l = neu; R.buehne('gruen', el, male, { takt: 24, dichte: F / t });
  }
  return { zeige, S, TIEF, ohne: i => { S.ohne = i; } };
})();



