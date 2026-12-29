/* Stall, Obstgarten und die großen Beete */
(()=>{
const {P,maler,mehr}=PIXEL;
const {ART,GROSS,DING,ohneKeim,klein,merk,farben,I,creme,blatt,blume,stern,busch,kranz,spross,knolle,dach,kuerbis,rose,laube,kompost}=mehr;
const {holz:W,laub:L,tief:T,hell:H,rot:R,rosa:Q,gelb:J,wand:A,stein:S,orange:O,blau:B,weiss:N,lila:V,ziegel:Z}=P;
const Tierfarbe={k:I,w:creme,h:'#fffcf5',a:'#ffbf73',s:'#55344b',b:'#a55938',d:'#713637',c:'#c6b8bf',o:O[2],r:R[2],p:Q[2],m:'#817388',z:'#a597ad'};
const muster={
 marder:'..b..b.........dd./.babbb........dbbd/.bkbbb.......dbbd./kaaaabbbbb..dssdd./.wwwabbabbbbdssd../..wwabbbbbbbdsd.../...asdddddbbdd..../...ss....sds....../..ds......ss......',
 maus:'....mmm........../...mppzm........./...mppzzmmm....pp./..zzmzzzzzzm....p/.zkzzzzzzzzmm..p./pcczzzzzzzmmmpp../.hccccccmmmm...../...pp....pp......',
 henne:'..rrr......./.rrwr......./.hhww.....ww/ohkww....whc/oorwhwwwwhcc/..rwhhhhwwc./..wwhwwwcc../...cwwccc.../....o..o..../...oo.oo....',
 henne2:'..........ww/......www.wh/....wwhhwwhc/...wwhhwwwc./.rrwwwcccc../.rhwccco..../.wkw.o.oo.../ohwr.oo...../o...........'
};
PIXEL.tier=n=>merk('tier'+n,()=>klein(m=>m.stamp(1,1,muster[n]||muster.maus,Tierfarbe),20,12));
const tier=(m,n,x,y)=>m.x.drawImage(PIXEL.tier(n),x,y);
function sprossen(m,s){
 for(let i=0;i<s;i++)spross(m,9+6*i,21-(i%2)*5,i%2?H:L)
}
function stall(m,s){
 laube(m,true);m.kasten(11,14,9,6,W).p(14,15,creme,3,3);
 if(s<3){tier(m,s===1?'henne2':'henne',9,23);
  for(let i=0;i<2-s;i++)m.kasten(8,30+i*4,15,4,W);
  if(s===2)tier(m,'henne2',0,28)
 }else{tier(m,'henne2',0,28);tier(m,'henne',15,27)}
}
Object.assign(ART,{
 GHUL(m,s){
  for(let i=0;i<3;i++){let x=6+9*i,y=33-s*4-(i%2)*3; m.p(x-3,y,T[0],7,37-y);busch(m,x,y,5,L);busch(m,x,32,5,T);
   if(s>=2)blume(m,x,y-1,s===3?Q:N,2)}
  if(s<3)tier(m,'marder',5-s*5,22+s)
 },
 SOELDNER:stall,
 PLAGE(m,s){
  for(let i=0;i<3;i++){let x=6+i*9,y=31-(i%2)*4;
   if(i<s){kranz(m,x,y,3,5+s,1,L);m.poly([x-3,y,x+3,y,x,y+7],O[1]).p(x-2,y,O[3],3,3).p(x,y+3,O[2],2,2)}
   else m.oval(x,y+2,5,3,P.erde[0]).oval(x,y+3,4,2,I)}
  if(s<2)tier(m,'maus',11,21);
  if(!s)tier(m,'maus',1,14);
  if(s<3)tier(m,'maus',3-s*3,27)
 },
 QUELLE(m,s){
  kompost(m);sprossen(m,s);
  if(s>1)blume(m,15,10,s===3?J:N,s-1);
  if(!s)m.linie([10,21,11,18,14,18,15,21],Q[2],2)
 },
 DIEB(m,s){
  m.rod([14,36,13,26,19,17],W,4).rod([14,28,8,18],W,2);
  for(let [x,y,r] of [[8,18,6],[20,18,7],[15,11,8],[12,21,5]])busch(m,x,y,r,s?L:T);
  for(let [x,y] of [[8,19],[15,10],[21,17],[15,24],[6,13],[22,9]].slice(0,3+s)){
   if(s<2)blume(m,x,y,s?Q:N,s+1);
   else{m.linie([x-2,y+2,x,y-2,x+2,y+3],W[0]);
    m.kugel(x-2,y+2,2,2,s===3?R:J).kugel(x+2,y+3,2,2,s===3?R:Q)}
  }
 }
});
const sturm=farben('393453 555277 79759a b4bbd6');
function pracht(m,s,hagel){
 for(let i=0;i<22;i++)m.linie([6+i*2,62+i%3,3+i*2+i%7,56+i%4],i%2?J[2]:J[0],2);
 kuerbis(m,hagel?18:7+s*4,60,!hagel&&s<2?H:O);
 if(hagel&&s<3){
  let r=9-s*2;
  for(let j of [-1,1,0])m.kugel(30+j*(r+4),j?14:11,r+3,r,sturm);
  m.poly([30,13,24,21,29,21,26,28,36,18,31,18,34,13],J[3]);
  for(let i=0;i<8-s*2;i++)m.kugel(8+i*6,22+i%3*3,1,2,B)
 }else if(s===3){for(let i=-1;i<=1;i++)stern(m,30+i*17,11+Math.abs(i)*7);blume(m,12,52,N,3);blume(m,49,53,J,3)}
}
Object.assign(GROSS,{
 WAECHTER(m,s){
  for(let d of [-1,1])for(let i=0;i<2;i++)m.rod([30+d*11,47,30+d*(23-i*10),59+i*3],W,6);
  m.oval(30,55,18,7,W[0]).p(12,37,W[0],37,20);
  for(let i=0;i<7;i++){let x=13+5*i;
   m.p(x,38,W[1],4,19+i%3).p(x,40,W[2],2,12+i%4).p(x+3,48,W[0],1,5)}
  m.oval(30,37,18,7,I).oval(30,37,17,6,A[2]).oval(30,37,13,5,W[1]).oval(30,37,11,4,A[2]).oval(30,37,7,3,W[1]).oval(30,37,5,2,A[1]).p(29,37,W[1],3);
  m.linie([17,36,24,39,20,41],W[0]);busch(m,15,51,5,T);busch(m,46,56,6,L);
  for(let x of [8,14,49])m.p(x,55,N[2],2,5).kugel(x,54,3,2,R).p(x,53,N[3]);
  for(let [x,y] of [[23,34],[39,35],[30,32]].slice(0,s)){
   let h=5+s*5-Math.abs(30-x);
   m.rod([x,y,x+(x-30)*.55,y-h],L,2);let u=Math.round(x+(x-30)*.55);
   blatt(m,u,y-h,-7,-5,3);blatt(m,u,y-h,8,-4,3,H);if(s===3)blume(m,u,y-h-5,Q,3)
  }
 },
 BAU(m,s){pracht(m,s,false)},STURM(m,s){pracht(m,s,true)}
});
DING.huehner=m=>{
 laube(m,true);
 m.oval(16,33,8,3,W[0]).oval(16,32,7,2,J[1]);
 for(let x of [13,17,21])m.kugel(x,30+x%3,2,3,N);
 m.p(10,34,J[2],13).p(12,35,J[3],8);
 tier(m,'henne',1,27);
 blume(m,15,16,J,2)
};DING.kompostauf=m=>{kompost(m);sprossen(m,3);blume(m,15,10,J,2)};
for(let n of ['GHUL','SOELDNER','PLAGE','QUELLE','DIEB','WAECHTER','BAU','STURM'])ohneKeim.add(n);

// Drei Bildfolgen. Der Blick bleibt am selben Ort, während sich das Tal verändert.
function ziel(z,n){
 const m=maler(120,90),{p,linie:l,poly:g,oval:e,kugel:b,kasten:k}=m;
 const abend=n===3;
 function himmel(h,dunkel){
  let f=farben(dunkel?'333769 564887 86558d b06087 ed8080 ffa877 ffd589':'429aca 51b3d3 66c4de 80d6e0 a0e1dc b8ecde fff2cc');
  f.forEach((c,i)=>p(0,i*6,c,120,7));
  e(91,16,8,8,abend?J[3]:creme);if(dunkel)e(94,13,7,7,f[1]);
  for(let [x,y] of [[11,10],[34,21],[70,8],[110,26]]){
   e(x,y,11,2,f[5]);e(x-3,y-2,5,3,f[6]);p(x-14,y,f[6],26)
  }
  if(dunkel)for(let i=0;i<32;i++)p(i*37%120,(i*i*7)%27,creme);
  g([0,31,20,16,30,26,45,13,63,29,79,20,96,34,120,16,119,51,0,50],dunkel?'#563d70':'#6491ab');
  g([33,25,45,13,53,21,45,18,42,21,42,19],dunkel?'#ce91af':'#e2efe2');
  g([0,28,21,42,32,31,50,37,69,26,87,36,101,28,120,37,119,54,0,54],dunkel?'#42375c':'#397d81');
  for(let i=0;i<125;i+=3){let y=h-5-(i*7%5);g([i-3,h+2,i,y,i+3,h+2],dunkel?I:T[0])}
  p(0,h,abend&&z===2?'#875464':'#7ebd59',120,90-h);
  for(let i=0;i<118;i++)p(i*43%120,h+i*17%(90-h),dunkel?'#b37369':i%3?'#98ce5b':'#64a553',i%5+1)
 }
 function haus(x,y,an){
  p(x-1,y-11,I,17,12).p(x,y-10,A[2],15,10).p(x+5,y-7,W[1],5,7);
  for(let j of [1,11])p(x+j,y-7,T[0],3,4).p(x+j,y-6,an?J[3]:B[2],2,2);
  p(x+11,y-19,I,3,7);dach(m,x+4,y-17,7,6,6)
 }
 function glas(x,y,f){
  p(x-1,y-11,I,10,12).p(x,y-10,N[1],8,10).p(x+1,y-8,f[1],6,8).p(x+2,y-8,f[2],3,7).p(x+1,y-9,N[3],1,6).p(x,y-11,W[2],8,2).p(x+1,y-11,J[3],4).p(x+3,y-5,A[3],4,3)
 }
 if(z===1){
  p(0,0,I,120,90);
  for(let j=0;j<9;j++)for(let i=-1;i<9;i++){
   let x=i*16+j%2*8,y=j*8;
   p(x,y,abend?'#7c4243':'#4b364a',15,7).p(x+1,y+1,abend?'#915449':'#573e50',12,4).p(x+1,y,abend?'#a66149':'#62455b',9)
  }
  for(let i=0;i<4;i++){let y=70+i*5;p(0,y,W[0],120,4).p(0,y,W[1],120).p(40+i%2*30,y,I,1,5)}
  e(95,21,16,16,I);p(79,20,I,33,13);e(95,21,13,13,B[0]);p(82,20,B[1],27,11);
  for(let i=0;i<22;i++)p(85+i*7%20,15+i*i*3%15,N[3]);
  e(100,16,4,4,creme);p(94,8,W[0],2,23).p(80,19,W[0],29,2);k(77,31,37,4,W);
  for(let x of [3,36,69])k(x,4,5,70,W);
  for(let j=0;j<3;j++){
   let y=22+j*20;
   p(4,y+2,I,70,6);k(2,y,73,5,W);
   for(let i=0;i<5;i++){
    if((i*7+j*3)%15>=[0,3,9,15][n])continue;
    let x=9+i*12;
    if(j===2){b(x+4,y-6,6,5,[O,L,R,J,K][i]);p(x+4,y-12,L[1],2,3)}
    else glas(x,y-2,[R,J,T,Q,O,V][(i+j)%6])
   }
  }
  e(92,75,18,4,I);k(80,49,22,25,W);
  for(let i of [52,66])k(79,i,24,4,S);
  e(91,49,11,3,W[2]);e(91,49,9,2,W[0]);
  if(n>0)b(104,72,10,11,A).p(99,60,W[2],10,3);
  if(n>1){glas(87,48,Q);b(67,78,11,8,O);blatt(m,67,71,7,-4,2)}
  if(abend){
   p(53,0,I,2,9);k(48,6,12,4,J);p(49,10,J[2],10,9).p(51,10,creme,6,8).p(48,18,J[0],12,3);
   for(let x of [47,62,107])stern(m,x,14+(x%5)*3,J[3])
  }
 }else if(z===2){
  himmel(44,abend);
  haus(4,48,abend);haus(99,46,abend);
  for(let x of [16,103]){k(x,9,4,56,W);b(x+1,9,3,3,J)}
  if(n>0)for(let i=0;i<88;i++){
   let y=12+Math.round(Math.sin(i/87*Math.PI)*11);
   p(18+i,y,I,1,2);
   if(i%8===4){let x=18+i;
    if(abend){b(x,y+4,3,4,O);p(x-1,y+2,J[3],3,5)}
    else g([x-3,y+1,x+3,y+1,x,y+7],i%16===4?R[2]:J[2])}
  }
  function gast(x,y,i){
   let a=i%2?A[2]:'#e69b70',f=[B,Q,T,V,O,R][i],haar=[W[0],O[1],I,S[3],W[1],J[2]][i];
   p(x-5,y-8,I,11,10);k(x-4,y-8,9,9,f);p(x-3,y-14,a,7,7).p(x-4,y-15,haar,9,3).p(x-4,y-13,haar,2,4).p(x-1,y-11,I).p(x+2,y-11,I).p(x,y-9,Q[1],2);
   if(i%2)p(x-6,y-15,J[2],12,2).p(x-3,y-18,J[3],6,3);
   l([x+3,y-6,x+6,y-9,x+6,y-12],a,2)
  }
  for(let i=0;i<[0,1,3,6][n];i++)gast(26+i*14,58-i%2*3,i);
  for(let x of [22,89])k(x,62,6,13,W);
  k(15,59,90,7,W);
  if(n>0){
   p(15,59,N[2],90,5);for(let i=0;i<15;i++)p(15+i*6,63,i%2?N[3]:R[2],6,5);
   for(let i=0;i<[0,1,4,8][n];i++){let x=23+i*10;if(i%3===1)glas(x-4,58,Q);else b(x,55,5,4,[O,L,J,R][i%4])}
  }
  k(21,77,79,5,W);for(let x of [26,91])k(x,81,4,6,W);
  for(let x of [3,115]){busch(m,x,81,12,T);blume(m,x,76,J);blume(m,x+3,84,Q)}
  if(abend)for(let x of [12,35,67,93,112])stern(m,x,2+x%11,J[3])
 }else{
  himmel(39,false);
  for(let y=39;y<90;y++){
   let x=54+Math.round(Math.sin((y-39)*.14)*9),w=Math.floor((y-40)*.25)+5;
   p(x-3,y,T[1],w+6).p(x-1,y,A[2],w+2).p(x,y,B[1],w).p(x,y,B[2],w-3);
   if(y%3===0)p(x+1,y,B[3],3)
  }
  for(let i=0;i<7;i++)busch(m,i*18,44+i%2*3,5,T);
  haus(16,54,abend);
  if(n>0){for(let i=0;i<12;i++)k(36+i*2,65,2,8,W);p(36,65,W[0],24).p(36,71,W[0],24)}
  for(let i=0;i<[0,1,3,5][n];i++){
   let [x,y]=[[7,60],[76,54],[70,70],[13,75],[96,74]][i];
   p(x,y,W[0],22,11);for(let j=0;j<3;j++)for(let u=0;u<5;u++)b(x+2+4*u,y+3*j,2,2,[J,L,V,O,K][i])
  }
  if(n>1)haus(95,61,abend);
  if(abend){for(let i=0;i<3;i++){let x=72+i*10;l([x,15+i*3,x+2,17+i*3,x+5,14+i*3],I)}}
  for(let x of [0,114,106,4]){busch(m,x,87,9);blume(m,x+2,83,Q)}
 }
 return m.c
}
const K=P.kohl;
PIXEL.ziel=(z,n)=>merk('ziel'+z+n,()=>ziel(z,n));
PIXEL.zielBild=(z,n)=>merk('bild'+z+n,()=>PIXEL.ziel(z,n).toDataURL());
})();


