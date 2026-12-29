/* Abendrot im Apfeltal. Ausschließlich ganzzahlige Rasteroperationen.
   Die Farbfolgen gehen vom Schlagschatten bis zum Sonnenlicht. */
const PIXEL = (() => {
const cache=new Map(), merk=(k,f)=>{if(!cache.has(k)) cache.set(k,f());return cache.get(k)};
const farben=s=>s.split(' ').map(h=>'#'+h), I='#30233d', creme='#fff5cf';
const P={
 laub:farben('194746 287454 64ae45 c1e955'), tief:farben('23394a 166054 259577 8ace79'),
 hell:farben('34583d 689a32 a5cd3c e8f57e'), gruenrot:farben('466333 8ba735 c3d349 fbec88'),
 rot:farben('821f42 c72948 ff5040 ffac75'), rosa:farben('902654 d93772 ff7596 ffd1ac'),
 gelb:farben('b35127 ee9420 ffd33c fff595'), orange:farben('a73b28 e65c1c ff9727 ffdd64'),
 lila:farben('542a76 8550b4 ca7bfa fbd0ff'), weiss:farben('807aa2 bcbfe0 fff4de ffffff'),
 holz:farben('572d3b 92503c c97843 fab765'), stein:farben('48435e 716c88 a699a1 e1ccc0'),
 ziegel:farben('6f2840 b5363e ed5936 ff9860'), wand:farben('a25c44 d99258 ffc575 ffe9a6'),
 blau:farben('23487a 247db5 56c7e0 c1fcf5'), erde:farben('57313a 874238 b5643d e59655'),
 kohl:farben('16494d 358c67 8ac659 d9f484'), wein:farben('461d42 8e2350 d54266 ff9181'),
 gold:farben('9d4228 dc7f1a ffc133 fff387')
};
const {laub:L,tief:T,hell:H,holz:W,gelb:J,rot:R,rosa:Q,orange:O,blau:B,stein:S,ziegel:Z,wand:A,kohl:K,lila:V,weiss:N}=P;
function maler(b,h){
 const c=document.createElement('canvas');c.width=b;c.height=h;
 const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
 const m={c,x,b,h},r=Math.round;
 const p=m.p=(a,d,f,w=1,t=1)=>{if(w>0&&t>0){x.fillStyle=f;x.fillRect(r(a),r(d),r(w),r(t))}return m};
 const l=m.linie=(a,f,w=1,q=1)=>{for(let j=2;j<a.length;j+=2){
  let X=r(a[j-2]),Y=r(a[j-1]),u=r(a[j]),v=r(a[j+1]),dx=Math.abs(u-X),dy=-Math.abs(v-Y),e=dx+dy;
  for(;;){p(X,Y,f,w,q);if(X===u&&Y===v)break;const E=e*2;if(E>=dy){e+=dy;X+=X<u?1:-1}if(E<=dx){e+=dx;Y+=Y<v?1:-1}}
 }return m};
 // Geschlossene Flächen entlang einer Treppenkontur.
 const poly=m.poly=(a,f)=>{
  const ys=a.filter((_,i)=>i%2);
  for(let y=r(Math.min(...ys));y<=Math.max(...ys);y++){
   let z=[];for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
    let h=a[i+1],k=a[j+1];if((h<=y)!=(k<=y))z.push(r(a[i]+(a[j]-a[i])*(y-h)/(k-h)));
   }z.sort((a,b)=>a-b);for(let i=1;i<z.length;i+=2)p(z[i-1],y,f,z[i]-z[i-1]+1)
  }return l([...a,...a.slice(0,2)],f)
 };
 const oval=m.oval=(X,Y,u,v,f)=>{
  u=r(u);v=r(v);for(let j=-v;j<=v;j++){let w=Math.floor((u+.42)*Math.sqrt(1-(j/(v+.42))**2));p(X-w,Y+j,f,w*2+1)}return m
 };
 const ball=m.kugel=(X,Y,u,v,f)=>{
  u=Math.max(1,r(u));v=Math.max(1,r(v));oval(X,Y,u,v,f[0]);oval(X-1,Y-1,u-1,v-1,f[1]);
  oval(X-u*.3,Y-v*.38,Math.floor(u*.65),Math.floor(v*.55),f[2]);
  return p(X-u*.55,Y-v*.58,f[3],Math.max(1,u*.52),Math.max(1,v*.24))
 };
 const box=m.kasten=(X,Y,w,h,f)=>{
  p(X,Y,f[0],w,h).p(X+1,Y+1,f[1],w-2,h-2).p(X+1,Y+1,f[2],w-3,Math.max(1,h*.4)).p(X+1,Y+1,f[3],1,h-2);
  return m
 };
 m.rod=(a,f,w=4)=>{let d=Math.floor(w/2);for(let [o,k,z] of [[-d,I,w+2],[1-d,f[0],w],[1-d,f[2],w-1],[1-d,f[3],1]])l(a.map(v=>v+o),k,z,z);return m};
 m.stamp=(X,Y,rows,f,flip=false)=>{rows.split('/').forEach((row,j)=>[...row].forEach((a,i)=>{if(f[a])p(X+(flip?row.length-1-i:i),Y+j,f[a])}));return m};
 m.rand=(f=I)=>{let a=x.getImageData(0,0,b,h).data;let has=i=>a[i*4+3]>0;
  for(let i=0;i<b*h;i++)if(!has(i)&&((i%b&&has(i-1))||(i%b<b-1&&has(i+1))||has(i+b)||has(i-b)))p(i%b,i/b|0,f);return m};
 m.stiel=(a,f=L,w=2)=>{l(a,f[0],w);if(w>1)l(a,f[2]);return m};
 m.blatt=(X,Y,a,n,d,f=L)=>{let t=a*Math.PI/180;blatt(m,X,Y,Math.round(n*Math.cos(t)),-Math.round(n*Math.sin(t)),d,f);return m};
 m.blume=(X,Y,r,f,k)=>{blume(m,X,Y,f,r,k?[k,k,k,creme]:J);return m};
 return m
}
const klein=(f,b=30,h=40)=>{let m=maler(b,h);f(m);return m.rand().c};
function blatt(m,x,y,dx,dy,w=3,f=L){
 // geknickte Spitze, helle Falte
 let X=x+dx,Y=y+dy,d=dx<0?-1:1,hoch=Math.abs(dy)>Math.abs(dx);
 const ring=(r,k)=>{let a=[],b=[];for(let [z,t] of [[0,0],[.28,.72],[.64,1],[.85,.78],[1,0]]){
  let u=x+dx*z,v=y+dy*z-Math.sin(z*3.14)*(hoch?0:1.6);
  a.push(Math.round(u+(hoch?d*t*r:0)),Math.round(v-(hoch?0:r*t)));
  b.unshift(Math.round(u-(hoch?d*t*r:0)),Math.round(v+(hoch?0:r*t)));
 }m.poly(a.concat(b),k)};
 ring(w+1,f[0]);ring(w,f[1]);ring(Math.max(1,w-1),f[2]);
 m.linie([x,y,x+dx*.6,y+dy*.6-(hoch?0:1),X-d,Y],f[1]).p(X-d*2,Y+(hoch?2:-1),f[3],2);
}
function kranz(m,x,y,n,h,w=3,f=L){
 for(let j=0;j<n;j++){let t=j/(n-1)*2-1;blatt(m,x,y,Math.round(t*h),-Math.round(h*(1-.72*t*t)),w,j%2?f:T)}
}
function blume(m,x,y,f=Q,d=2,k=J){
 for(let [a,b] of [[0,-1],[1,-.4],[-1,-.4],[-.65,.8],[.65,.8]])m.kugel(x+a*d,y+b*d,d*.72,d*.72,f);
 m.oval(x,y,d*.47,d*.45,k[0]).p(x-1,y-1,k[3],2).p(x,y,k[2])
}
function stern(m,x,y,c=creme){m.p(x-1,y,c,3).p(x,y-2,c,1,5)}
function busch(m,x,y,r,f=L){
 m.oval(x,y,r,r*.64,f[0]);
 for(let [a,b,w] of [[-.58,-.06,.53],[.58,-.03,.54],[.18,-.44,.68],[-.32,-.45,.56],[-.05,.14,.56]]){
  let X=Math.round(x+a*r),Y=Math.round(y+b*r);
  m.kugel(X,Y,w*r,w*r*.75,f).p(X+1,Y-2,f[3]).p(X+2,Y-3,f[2]);
 }
}
function spross(m,x,y,f=L){
 m.p(x-1,y-5,f[0],3,6).p(x,y-5,f[3],1,5);
 blatt(m,x,y-4,-5,-2,1,f);blatt(m,x,y-4,5,-4,2,f)
}
function knolle(m,x,y,f=R,r=4){
 m.oval(x,y,r+1,r+1,I).kugel(x,y,r,r,f).p(x-2,y-2,creme,2);
 m.linie([x-3,y-r,x-1,y-r,x,y-r+1,x+3,y-r],T[0]).p(x-1,y-r-1,L[2],2)
}
const ART={
 ANGREIFER(m,s){
  let y=31-8*s;m.kasten(15,y-3,3,40-y,W);
  m.linie([14,37,12,29,17,21,13,y],T[0],2).p(13,y+3,J[2],5);
  for(let i=0;i<2*s;i++){let d=i%2?1:-1,Y=33-i*4;
   blatt(m,15,Y,d*(8+i%3),-5,3,i%2?L:T);blatt(m,15+d*4,Y-3,d*3,-5,2,L)}
  blatt(m,15,y+2,-4,-6,2,L);
  if(s===1)blume(m,19,24,J,1);
  if(s>=2){knolle(m,8,26,s===3?R:H,s+1);knolle(m,21,22,s===3?R:H,s+1);blume(m,9,y+1,J)}
  if(s===3){knolle(m,11,15,R);knolle(m,17,32,R);stern(m,24,10)}
 },
 KLEIN(m,s){
  let y=34-s*2;
  for(let d of [-1,1]){blatt(m,15,y,d*(5+s*2),-4-s,2+s*.45,L);blatt(m,15,y,d*3,-6-s*3,2+s*.5,d===1?H:L)}
  m.p(14,y-2,Q[1],3,4);
  let r=s*2;m.oval(15,y+3,r+1,r+1,I).kugel(15,y+3,r,r,s===1?N:s===2?Q:R);
  m.p(15-r*.65,y+3+r-1,N[2],r+1,2).p(14,y+3+r,N[3],3,2).p(16,38,N[2]);
  if(s===3)stern(m,24,22)
 },
 PANZER(m,s){
  function arm(x,y,w,h){
   m.oval(x,y,w,w,T[0]).p(x-w,y,T[0],2*w+1,h).oval(x,y-1,w-1,w-1,L[2]);
   for(let i=1-w;i<w;i++)m.p(x+i,y-1,i<0?i%3===0?T[1]:L[2]:i%3===0?T[0]:T[2],1,h);
   for(let j=0;j<h-1;j+=4)m.p(x-2,y+j,creme).p(x+1,y+j+2,J[3]);
  }
  let y=32-6*s;
  if(s>1){arm(6,23,3,7);m.oval(9,29,5,3,T[1]).p(5,28,L[2],6)}
  if(s>2){arm(24,18,3,7);m.oval(22,25,5,3,T[1]).p(22,24,L[2],4)}
  arm(15,y,3+s,37-y);
  if(s>1)blume(m,15,y-4-s,Q,s===3?3:1);
  if(s===3)blume(m,6,20,Q)
 },


 WACHSER(m,s){
  for(let d of [-1,1]){
   blatt(m,15,35,d*(4+s*2),-4-s*2,3,T);
   blatt(m,15,34,d*3,-7-s*4,2+s,T);
   m.linie([15,35,15+d*4,26,15+d*7,26],K[2])
  }
  blume(m,9,29-s*3,J,s, O);
  if(s>1){
   let x=s===3?5:12;
   m.rod([x,33,16,32,22,28],s===3?T:H,s===3?6:3);
   m.linie([x,33,16,32,23,28],s===3?K[2]:H[3],2).p(23,26,L[2],2,3).p(x-1,34,J[2],2);
   if(s===3)blume(m,21,17,J,2,O)
  }
 },
 GIFTER(m,s){
  kranz(m,15,35,5,7+s,2+s,K);
  let r=s*3,x=15,y=34-r;
  m.oval(x,y,r+1,r+1,T[0]).kugel(x,y,r,r,K);
  for(let d of [-1,1]){
   m.linie([x-d*2,34,x+d*(r-2),y,x+d*(r-1),y-3],K[1],2);
   m.linie([x,34,x+d*(r-3),y,x+d*(r-2),y-3],K[3])
  }
  if(s===3){for(let d of [-1,1]){blatt(m,15,35,d*11,-5,4,K);m.linie([15,35,15+d*8,31,15+d*10,28],K[3])}m.linie([10,21,15,25,18,31],K[3]).p(14,19,creme,4);stern(m,24,16)}
 },
 STRESSER(m,s){
  for(let i=-2;i<=2;i++){let a=15+i*5,y=25+Math.abs(i)*3;
   m.linie([15,35,a,y],L[0],3);for(let j=0;j<3;j++)m.p(a-i*j,y+2*j,L[2],4-j,2)}
  let y=[0,24,18,11][s];m.linie([14,36,16,24,14,y],H[1],2).p(13,y,H[2],2,3);
  if(s<3)blume(m,14,y,J,s,O);
  else{
   for(let j=0;j<16;j++){let a=j*Math.PI/8,x=14+Math.round(Math.cos(a)*8),z=y+Math.round(Math.sin(a)*8);
    m.linie([14,y,x,z],N[1]).oval(x,z,1,1,N[3])}
   m.oval(14,y,5,5,N[2]).kugel(14,y,3,3,A);
   m.p(24,5,N[3],4).p(26,6,N[3],1,3)
  }
 },
 KLEIN_RUF(m,s){minze(m,15,36,s)},
 KLEIN_GIFT(m,s){
  m.linie([15,36,10,30,18,24,12,17,18,10].slice(0,2+s*2),L[0],2);
  for(let i=0;i<2*s;i++){let x=i%2?21:9,y=32-i*4;
   m.kugel(x,y,5,4,i%2?T:L).p(x-1,y,H[3],2).p(x,y-1,H[3],1,3)}
  blume(m,15,32-s*5,O,s===3?4:s,R);if(s===3){blume(m,21,29,O,3,R);blume(m,9,9,J,2,R)}
 },
 TEILER(m,s){beere(m,15,36,s,false)},
 TEIL(m,s){beere(m,19,36,s,true)},
 STACHEL(m,s){
  for(let i=-s+1;i<s;i++){
   let x=15+i*5,y=30-s*6+Math.abs(i)*4;
   m.rod([14+i*2,35,x,y],s===3?R:Q,s===3?4:2);
   m.oval(x,y,4,4,T[0]).kugel(x,y-1,4,3,i%2?K:L);
   m.linie([x-3,y-2,x,y,x+2,y-2],H[2])
  }
  if(s===1)blatt(m,15,31,-7,-4,3,T);
  if(s===3)stern(m,22,9)
 },
 UHR(m,s){
  let y=32-8*s;
  m.p(13,y,L[0],4,37-y).p(14,y,H[2],2,37-y);
  for(let j=0;j<s*2;j++){let d=j%2?1:-1; m.poly([14,36-j*4,14+d*6,28-j*4,14+d*12,27-j*4,14+d*5,33-j*4],j%2?L[1]:L[2])}
  if(s>=2)for(let [x,z] of [[10,y+6],[20,y+13]].slice(0,s-1)){
   m.oval(x,z,4,7,T[0]).oval(x,z,3,6,s===3?O[1]:H[1]);
   for(let j=-4;j<=4;j+=3)for(let i=-2;i<=2;i+=2)m.p(x+i,z+j,(s===3?J:H)[i<=0?3:2],2,2);
   blatt(m,x,z+7,-4,-7,1,L)
  }
  if(s===3)for(let i=-1;i<=1;i++)m.linie([14,9,14+i*4,2+Math.abs(i)],J[2],2)
 },
 HELFER(m,s){
  m.rod([12,36,18,7],W,2);
  for(let i=0;i<3*s;i++){let y=35-3*i,d=i%2?1:-1;
   m.linie([15-d*4,y+1,15+d*4,y-2],L[1],2);blatt(m,15,y,d*9,-3,3,L)}
  for(let [x,y] of [[9,28],[20,19],[11,10]].slice(0,s))blume(m,x,y,V,s===3?3:s,N)
 },
 ZAEHER(m,s){
  for(let i=-s+1;i<s;i++){let x=15+i*5,y=33-s*8+Math.abs(i)*5;
   m.p(x-2,y,H[0],5,37-y).p(x-1,y,K[2],3,36-y).p(x-1,y,H[3],1,36-y);
   for(let j=y+5;j<35;j+=6)m.linie([x-2,j-1,x,j+1,x+2,j-1],K[1]);
   m.oval(x,y,2,4,V[0]).p(x-1,y-3,V[2],2,5).p(x,y,K[2],2,3).p(x+1,y-2,K[3]);
  }
  if(s===3)stern(m,23,9)
 },
 ZAEHLER(m,s){
  let y=35-s*7;
  m.linie([14,37,16,y],T[0],2);
  for(let i=0;i<=s;i++)for(let d of [-1,1]){
   let z=35-i*5;m.linie([15,z,15+d*11,z-5],T[1]);
   for(let j=3;j<=11;j+=3)m.p(14+d*j,z-j*.5-2,L[2],2,2).p(15+d*j,z-j*.5+1,K[1],2,2)
  }
  for(let [x,z] of [[15,y-4],[6,20],[23,14],[16,23]].slice(0,s===3?4:s)){
   m.linie([15,y+6,x,z],T[0]);m.kugel(x,z,s+1,s+1,Q);
   for(let i=0;i<8;i++)m.p(x+Math.cos(i*.79)*(s+1),z+Math.sin(i*.79)*(s+1),Q[3])
  }
 },
 BRECHER(m,s){
  m.oval(15,35,12,3,B[0]).oval(15,34,11,2,B[2]).p(5,34,B[3],6);
  for(let i=-s;i<=s;i++){let x=15+i*3,y=34-8*s+Math.abs(i)*2,d=i<0?-1:1;
   m.linie([15+i*2,35,x,y,x+d*2,y+2],s===3?J[0]:L[1],2);
   blatt(m,15+i*2,34,d*4,-6-s*3,1,H);
   if(s>1)for(let j=0;j<5;j++)m.p(x+d*Math.min(3,j),y+j*2,(s===3?J:H)[j%2+2],2,2)
  }
 },
 RAECHER(m,s){
  for(let x of [6,22])m.kasten(x,11,3,26,W);
  m.linie([6,14,7,9,12,5,18,5,23,9,24,14],W[1],2);
  for(let i=0;i<3*s;i++){
   let x=i<4?7:i<6?10+(i-4)*9:22,y=i<4?35-7*i:i<6?9:15+(i-6)*8;
   blatt(m,x,y,i%2?5:-5,-4,2,T);if(i%2===0)rose(m,x,y,s+1)
  }
 }
};
function rose(m,x,y,r){
 m.oval(x,y,r+1,r+1,I).kugel(x,y,r,r,R).p(x-1,y-2,Q[3],3).p(x,y-1,R[0],2,2).p(x-2,y+1,Q[2],3)
}
function beere(m,x,y,s,klein){
 if(klein){m.linie([3,35,7,32,15,36,20,34],L[1],2);spross(m,7,33,H)}
 kranz(m,x,y-2,5,5+s*2-(klein?3:0),s+1,L);
 if(s===1){if(!klein)blume(m,x,y-6,N,1);return}
 for(let [u,v] of [[0,-3],[-8,-7],[7,-9],[1,-15]].slice(0,klein?1:s+1)){
  if(s===2){blume(m,x+u,y+v-(klein?5:0),N,klein?3:2);continue}
  m.stamp(x+u-4,y+v-5,'..a.b.a../.aabbbaa./.cddaddc./.cefddddc/.ceedeedc/..cddddc./..cdeedc./...cddc../....cc...', {a:T[0],b:L[2],c:R[0],d:R[2],e:J[3],f:N[3]})
 }
}
function minze(m,x,y,s,h=5+s*5){
 m.p(x,y-h,T[0],2,h);
 for(let j=0;j<s+1;j++)for(let d of [-1,1])blatt(m,x,y-j*5,d*7,-4,2,j%2?T:K);
 if(s>1)for(let i=0;i<(s===3?5:2);i++)m.kugel(x+(i%2),y-h+1-i*2,2,2,V)
}


function kuerbis(m,r,y,f=O){
 let x=30,v=Math.round(.8*r),z=y-v;
 for(let d of [-1,1]){
  blatt(m,x+d*9,y-3,d*16,-11,5,T);
  m.linie([x+d*6,y-2,x+d*21,y-2,x+d*26,y-6,x+d*26,y-10,x+d*22,y-10,x+d*23,y-8],L[2],2)
 }
 m.rod([30,z-v+4,29,z-v-3,35,z-v-8],L,4);blatt(m,31,z-v-4,10,-3,3,H);
 for(let i of [-2,2,-1,1,0]){
  let a=x+i*r*.38,b=z+Math.abs(i)*.45,w=r*.47,h=v-Math.abs(i)*1.5;
  m.oval(a,b,w+1,h+1,f[0]).kugel(a,b,w,h,f);
  m.p(a-w*.5,b-h*.5,f[3],2,3).p(a-w*.5+3,b-h*.5-2,creme,2);
 }
}
const GROSS={
 B_WACHS(m,s){kuerbis(m,6+s*5,61,s===1?K:s===2?J:O);if(s===3){stern(m,9,23);stern(m,48,17)}},
 B_RUFER(m,s){
  for(let i=-s;i<=s;i++){
   let x=30+i*7,y=53+Math.abs(i)*2,h=7+10*s-Math.abs(i)*5+(i%2)*4;
   m.p(x,y-h,T[0],3,h);for(let j=y-5;j>y-h;j-=6)for(let d of [-1,1])blatt(m,x,j,d*7,-5,3,i%2?L:K);
   minze(m,x,y-h+10,s,11)
  }
  for(let i=1-s;i<s;i++)minze(m,30+10*i,61,s,11+Math.abs(i%2)*6);
 },
 B_UHR(m,s){
  function rippe(x,y,u,v){
   for(let i=-2;i<=2;i++){let a=x+i*u*.34;
    m.oval(a,y,u*.4,v,T[0]).oval(a-1,y-1,u*.4-1,v-1,i<0?T[2]:T[1]);
    for(let j=3;j<v*2-2;j+=6)m.p(a,y-v+j+i%2,J[3],1,2).p(a-1,y-v+j+1,J[2],3)
   }
  }
  for(let i=0;i<s;i++)rippe(30+(i===0?0:i===1?-13:12),51-i*2,8,10+i*2);
  let y=50-9*s;rippe(30,(y+57)/2,10,(57-y)/2);
  if(s<3){m.kugel(30,y-4,3+s*2,s*5,s===2?Q:K);return}
  for(let j=0;j<2;j++)for(let i=-5;i<=5;i++){
   let a=i*.35,r=j?13:21;blatt(m,30,y+1,Math.round(r*Math.sin(a)),-Math.round((r-2)*Math.cos(a)),j?3:4,j?N:farben('574983 998acf dbbfea ffffea'))
  }
  m.kugel(30,y,6,4,J);for(let i=-2;i<=2;i++)m.linie([30+i,y,30+i*2,y-6+Math.abs(i)],J[3]).p(30+i*2,y-7+Math.abs(i),O[2],2)
 },
 B_STRESS(m,s){
  let y=54-s*8,w=5+s*6;kranz(m,30,61,7,10+s*4,4,T);
  m.poly([30-w,y,30+w,y,36,57,31,61,24,57],P.wein[0]);
  for(let i=-3;i<=3;i++)m.poly([30+i*w/4-4,y,30+i*w/4+3,y,31+i,57,28+i,56],P.wein[(i+5)%2+1]);
  m.oval(30,y,w,8,P.wein[2]).oval(30,y,w-2,6,P.wein[0]);
  for(let i=-4;i<=4;i++)m.kugel(30+i*(w-2)/4,y-6+i*i*.28,3,3,Q);
  m.kugel(30,y-2-s*3,3+s,4+s*4,J);
  for(let i=-5;i<=5;i++)m.kugel(30+i*(w-2)/5,y+6-i*i*.22,2,2,s===3?Q:K)
 },
 B_SPIEGEL(m,s){
  kranz(m,30,61,7,22,4,L);
  for(let [x,y,d] of [[30,41-s*9,1],[13,36,-1],[46,33,1]].slice(0,s)){
   m.rod([30,60,x-d*5,44,x,y+5],L,4);
   m.oval(x,y,11,9,L[0]).oval(x,y,10,8,H[2]).oval(x,y,9,6,R[1]);
   m.poly([x-9,y-3,x+9,y-4,x+7,y+3,x,y+5,x-8,y+3],I);
   for(let j=-3;j<=3;j++)m.p(x+j*2-1,y-3,N[2],1,3).p(x+j*2,y+2,N[3],1,3);
   m.p(x-6,y-6,Q[3],5).p(x-6,y+6,H[3],9)
  }
 }
};

function laube(m,tier=false){
 m.p(4,21,I,22,17).p(5,22,A[2],20,15);
 for(let y=23;y<37;y+=4)m.p(5,y,A[0],20).p(5,y+1,A[3],20);
 dach(m,10,12,10,8,8);
 m.oval(15,26,6,5,W[0]).p(9,26,W[0],13,12).p(10,25,tier?I:T[1],11,13);
 if(!tier)m.kasten(12,26,7,6,B).p(18,34,J[2],2);
 m.kasten(7,37,17,2,S)
}
function kompost(m){
 m.oval(15,23,11,6,P.erde[0]).kugel(13,20,7,4,P.erde);
 blatt(m,14,22,6,-7,2,K);m.kugel(8,21,3,2,O).kugel(19,22,3,2,R);
 for(let j=0;j<3;j++)m.kasten(4,23+j*5,23,5,W);
 for(let x of [4,23])m.kasten(x,21,4,17,W).p(x+1,24,S[3],2).p(x+1,34,S[2],2);
 m.kasten(12,27,7,8,T);spross(m,15,34,H)
}
const DING={
 blume(m){for(let [x,y,f] of [[15,14,J],[7,20,Q],[22,22,V],[12,26,N],[18,30,R]]){
  m.linie([14,37,x,y],T[0],2);blatt(m,14,36,x<15?-8:8,-6,2);blume(m,x,y,f,3)}
 },
 sprenger(m){
  m.rod([7,36,14,29,22,36],S,3).kasten(12,21,6,13,T).kasten(5,19,21,5,J).kugel(15,18,3,3,S);
  for(let d of [-1,1])for(let i=0;i<5;i++)m.p(15+d*(4+i*2),16-(4*i-i*i),B[2],2,2).p(15+d*(4+i*2),15-(4*i-i*i),N[3])
 },
 kompost,
 kiste(m){
  m.oval(15,25,11,8,W[0]).kugel(15,24,10,6,W).kasten(4,25,23,13,W);
  for(let y of [25,31,36])m.p(4,y,I,23);
  for(let x of [6,21])m.kasten(x,20,4,18,J).p(x+1,33,creme);
  m.kasten(12,24,7,9,J).p(15,27,I,1,4).p(14,27,I,3,2)
 },
 brunnen(m){
  for(let y=0;y<3;y++)for(let i=0;i<4;i++)m.kasten(3+i*6,33-y*4,6,5,S);
  m.oval(15,25,12,4,S[3]).oval(15,25,10,3,I).oval(15,26,9,2,B[1]).p(10,25,B[3],7);
  for(let x of [5,22])m.kasten(x,11,4,16,W);
  dach(m,9,5,12,7,7);m.p(15,14,W[3],1,6).kasten(11,19,8,6,T).p(10,19,S[3],10)
 },
 bank(m){
  for(let x of [5,22])m.kasten(x,20,4,18,T);
  for(let y of [20,25,31])m.kasten(3,y,24,5,W);
  m.kugel(20,29,3,3,R).p(20,24,L[2],3,2);blatt(m,6,36,-4,-6,2)
 },
 huette(m){laube(m)},
 kraut(m){
  for(let i=-2;i<=2;i++){let x=15+i*4,y=28+i%2*3;
   m.linie([15+i*2,36,x,y,x+i,y-2],K[1],2).p(x,y,H[2],1,4);
   if(i%2)m.kugel(x,y-2,1,2,J)}
   for(let d of [-1,1])blatt(m,15,36,8*d,-4,2,H)
 },
 korb(m){
  m.rod([6,30,7,24,11,20,19,20,23,24,24,30],W,2);
  m.oval(15,29,11,3,W[0]);
  for(let y=0;y<9;y++){let d=Math.floor(y/3);m.p(4+d,30+y,W[1],23-2*d);
   for(let x=5+d+y%2;x<=23-d;x+=4)m.p(x,30+y,y%2?W[2]:W[3],3)}
  m.p(4,29,J[2],23).p(5,31,W[0],21)
 },
 tuete(m){
  m.kasten(5,12,21,26,A).p(6,15,R[2],18,3).p(6,34,T[1],18,2).oval(15,26,7,7,T[0]);
  spross(m,15,31,H);m.p(7,13,creme,15)
 },
 kanne(m){
  m.rod([8,26,3,28,3,32,8,35],S,2).rod([8,24,10,19,17,19,19,24],T,2);
  m.poly([16,32,25,23,27,26,19,37],S[2]).rod([24,21,28,25],S,2).kasten(6,24,15,14,T).p(6,25,S[3],15).p(6,36,S[2],15);
  blume(m,13,31,N,2)
 },
 schuh(m){
  for(let i=0;i<4;i++)m.rod([10+i*4,30,8+i*5,19+Math.abs(i-1)*2],A,3);
  m.rod([12,32,5,27],A,4).kugel(15,30,8,6,A).kasten(9,34,13,5,T).p(10,35,J[2],11)
 },
 baum(m){
  m.rod([15,36,16,24,11,18],W,5).rod([16,30,22,19],W,2);
  busch(m,10,21,8,T);busch(m,20,19,8);busch(m,14,12,10);
  for(let [x,y] of [[7,19],[15,11],[21,20]])m.kugel(x,y,2,2,R)
 }
};

// Beetrand, Krume und kleine Einschlüsse. Keine halbtransparenten Ränder.
const boden=(v,nass)=>merk('acker'+v+nass,()=>{
 let m=maler(24,24),f=farben(nass?'492e43 683746 88484a a75a4c d18a67':'72393c 9a4e40 bc653f d97c49 f4a864');
 m.p(0,0,f[1],24,24).p(1,1,f[2],22,21).p(2,1,f[3],20,18);
 for(let y of [2,8,14,20]){
  for(let x=1;x<23;){
   let a=(x*31+y*5+v*13)%7,w=Math.min(23-x,3+a),Y=y+(a%2);
   m.p(x,Y+1,f[2],w,3).p(x+1,Y+3,f[1],w-1).p(x,Y-1,f[3],w-1).p(x+1,Y-1,f[4],w-2);
   if(a<3)m.p(x+1,Y+1,f[1],2);
   x+=w;
  }
 }
 m.p(0,23,f[0],24).p(0,1,f[0],1,21).p(23,1,f[0],1,21);
 if(nass)m.p(4+v,6,'#dfa899',3).p(17-v,17,'#f1bc99',2);
 return m.c
});
function dach(m,x,y,w,h,d){
 for(let j=0;j<h;j++){let i=Math.floor(j*d/h),a=x-i,b=w+2*i;
  m.p(a-1,y+j,I,b+2).p(a,y+j,Z[0],b);
  for(let k=a+1;k<a+b-1;k++){
   let t=(k+Math.floor(j/4)*3)%6,r=((k-t)*7+Math.floor(j/4)*5)%11;
   m.p(k,y+j,Z[j%4===3?t<2?1:0:t===0?1:j%4===0&&t<5&&r<7?3:r<3?1:2])
  }
  m.p(a,y+j,Z[3],2).p(a+b-2,y+j,Z[0],2)
 }
 m.p(x-d,y+h,I,w+2*d,3).p(x-d,y+h,W[1],w+2*d,1).p(x-1,y-2,I,w+2,3).p(x,y-1,O[3],w).p(x,y,Z[2],w)
}
const haus=licht=>merk('haus'+licht,()=>klein(m=>{
 // Obstspalier und Natursteinsockel, eingesetzter Giebel mit rundem Dachfenster
 m.p(12,28,I,80,35).p(14,32,A[2],76,27);
 for(let x=12;x<91;x+=8)m.kasten(x,57,8,6,S);
 for(let y=36;y<57;y+=5)m.p(14,y,A[1],75).p(14,y+1,A[3],75);
 for(let x of [13,38,61,87])m.kasten(x,32,4,27,W);
 m.p(12,33,W[0],78,3).p(12,36,A[0],78,2);
 dach(m,20,11,63,21,13);
 m.kasten(66,2,10,16,S).p(68,4,S[2],4,12).p(66,10,S[0],5).p(71,14,S[0],4).kasten(64,1,14,5,Z);
 const glass=licht?farben('bf4920 ef7e24 ffde55 fffabe'):farben('2e394e 28516b 4da4b2 b0ece0');
 function fen(x,y){
  m.p(x-1,y-1,I,15,14).kasten(x,y,13,12,W);
  for(let a of [1,7])for(let b of [1,6])m.p(x+a,y+b,glass[1],5,5).p(x+a,y+b+1,glass[2],5,3).p(x+a,y+b+2,glass[3],2,2);
  m.p(x+6,y,W[0],1,12).p(x,y+5,W[0],13).kasten(x-2,y+12,17,5,W);
  for(let d of [-5,14])m.kasten(x+d,y,4,12,T).p(x+d+1,y+3,T[0],3).p(x+d+1,y+8,T[0],3);
  for(let i=0;i<6;i++)m.oval(x+i*3-1,y+12,2,2,L[0]).p(x+i*3-2,y+11,L[2],2);
  for(let j=0;j<4;j++)blume(m,x+j*4,y+11-(j%2),[Q,N,R,J][j],1)
 }
 fen(21,39);fen(69,39);
 m.poly([33,34,51,10,70,34],W[0]).poly([37,33,51,14,66,33],A[2]).p(50,13,W[1],3,21);
 for(let d of [-1,1])for(let i=0;i<23;i++){
  let x=51+i*d,y=5+Math.floor(i*1.27);
  m.p(x-2,y,I,5,7).p(x-1,y+1,Z[1],3,5).p(x-1,y+1,Z[3],3,2).p(x,y+5,W[3],2)
 }
 for(let d of [-1,1])m.linie([50,6,50+22*d,34],Z[1],3,4).linie([50,6,50+22*d,34],Z[3],3,1).linie([51,10,51+19*d,34],W[2],1,2);
 m.oval(51,25,7,7,I).oval(51,25,6,6,W[2]).oval(51,25,5,5,glass[1]).oval(51,25,4,4,glass[2]).p(48,23,glass[3],2,2).p(51,20,W[0],1,11).p(46,25,W[0],11);
 m.p(36,33,I,32,4).p(36,33,W[2],32).p(37,34,W[1],30);
 m.oval(51,46,9,9,I).p(42,45,I,19,17).oval(51,46,7,7,T[1]).p(44,46,T[1],15,15);
 for(let x=45;x<=58;x+=4)m.p(x,45,T[0],1,16).p(x+1,46,T[2],1,14);
 m.oval(51,45,5,5,W[0]).oval(51,45,4,4,glass[2]).p(51,41,W[0],1,9).p(47,45,W[0],9).kugel(56,53,1,1,J);
 m.kasten(41,61,21,3,S).kasten(39,64,25,3,S);
 for(let x of [37,61])m.p(x,39,I,5,7).p(x+1,40,J[1],3,5).p(x+1,41,licht?creme:J[3],2,3).p(x+2,37,I,1,3);
 for(let [x,y,r] of [[12,54,9],[7,60,6],[24,60,5],[88,57,8],[96,60,5],[79,61,4]]){busch(m,x,y,r);blume(m,x-2,y-2,Q,1);blume(m,x+3,y,J,1)}
 for(let i=0;i<5;i++){busch(m,15+i*4,32+i%2,3,L);if(i%2)blume(m,15+i*4,33,R,1)}
},104,68));

function keim(m,id,x,y){
 const paar=(dx,dy,w,f)=>{for(let d of [-1,1])blatt(m,x,y-1,d*dx,-dy,w,f)};
 switch(id){
  case 'ANGREIFER':m.kasten(17,25,2,12,W);spross(m,x,y,L);m.p(14,32,J[2],4);break;
  case 'WACHSER':paar(6,5,2,T);m.kugel(12,31,2,2,J);break;
  case 'PANZER':m.kugel(x,33,3,4,T).p(14,31,creme).p(16,34,J[3]);break;
  case 'GIFTER':paar(5,3,2,K);m.kugel(x,33,3,3,K);break;
  case 'STRESSER':paar(6,3,1,L);blatt(m,x,y,0,-7,1,H);break;
  case 'KLEIN':spross(m,x,y,K);m.kugel(x,36,1,1,N).p(x,37,creme);break;
  case 'KLEIN_RUF':paar(6,4,2,T);paar(4,8,2,K);break;
  case 'KLEIN_GIFT':m.stiel([x,y,x-2,33,x+2,29]);m.kugel(12,33,3,2,L).kugel(18,30,3,3,T).p(18,30,H[3]);break;
  case 'TEILER':paar(5,4,2,L);blatt(m,x,y,0,-8,2,L);break;
  case 'TEIL':m.linie([4,36,10,34,16,36],H[1],2);spross(m,17,36);break;
  case 'STACHEL':m.p(14,30,Q[1],3,7).p(15,31,Q[3],1,5);blatt(m,15,32,-5,-3,2,T);break;
  case 'UHR':paar(5,5,1,H);blatt(m,15,36,2,-10,1,L);break;
  case 'HELFER':m.linie([13,36,17,21],W[2],2);spross(m,14,36);break;
  case 'ZAEHER':m.p(14,30,H[2],3,7).kugel(15,30,2,2,V);break;
  case 'ZAEHLER':spross(m,x,y,T);m.kugel(15,29,1,1,Q);break;
  case 'BRECHER':m.oval(x,36,8,2,B[2]);paar(3,6,1,H);break;
  case 'RAECHER':m.kasten(9,24,3,13,W);spross(m,x,y,T);m.p(14,29,R[2],2,2);break;
  case 'B_WACHS':paar(10,6,3,T);m.kugel(30,58,4,3,H);break;
  case 'B_RUFER':for(let i=-1;i<=1;i++)spross(m,x+i*7,y-Math.abs(i)*2,K);break;
  case 'B_UHR':m.kugel(x,54,6,8,T).p(26,52,J[3],2).p(30,57,J[3],2).p(33,50,J[3]);break;
  case 'B_STRESS':paar(9,5,2,L);m.kugel(x,54,4,8,P.wein).p(29,46,J[2],2,3);break;
  case 'B_SPIEGEL':paar(9,6,2,T);m.p(29,51,L[1],3,9).kugel(30,51,6,4,H).p(26,50,R[1],9,2);break;
  default:spross(m,x,y)
 }
}
const ohneKeim=new Set();
const pflanze=(id,s)=>merk('pfl'+id+s,()=>{
 let g=GROSS[id];return klein(m=>{
 let x=g?30:15,y=g?62:37;
 m.oval(x,y,g?14:7,1,P.erde[0]).p(x-5,y-1,P.erde[2],5).p(x+3,y-1,A[1],2);
 if(s||ohneKeim.has(id))(g||ART[id]||ART.KLEIN)(m,s);
 else {
   keim(m,id,x,y);
  }
 },g?60:30,g?66:40)
});
const ding=n=>merk('ding'+n,()=>klein(DING[n]||DING.kiste));
const url=c=>merk(c,()=>c.toDataURL());
return {P,maler,pflanze,ding,boden,haus,url,arten:()=>[...Object.keys(ART),...Object.keys(GROSS)],dinge:()=>Object.keys(DING),gross:id=>!!GROSS[id],
 mehr:{ART,GROSS,DING,ohneKeim,klein,merk,farben,I,creme,blatt,blume,stern,busch,kranz,spross,knolle,dach,kuerbis,rose,laube,kompost}};
})();
