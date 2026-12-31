'use strict';
// Animacja szkieletowa liczona na żywo: pozy kluczowe, IK rąk i nóg, sprężyny, stopy trzymające się maty.
// Przestrzeń pozy: f = do przodu, u = w górę, s = w bok w stronę tylnej ręki.
const CH='hf hu hs hp hy hr cp cy cr np ny nr lf lu ls rf ru rs le re af au as ap bf bu bs bp wa wb rp ry gy mo br'.split(' '),CI=Object.fromEntries(CH.map((n,i)=>[n,i])),CN=CH.length;
const STANCE={hf:0,hu:.80,hs:0,hp:.06,hy:.5,hr:0,cp:.13,cy:.32,cr:0,np:.02,ny:.42,nr:0,lf:.42,lu:1.30,ls:-.06,rf:.27,ru:1.24,rs:.2,le:.25,re:.3,af:.25,au:0,as:-.13,ap:0,bf:-.25,bu:0,bs:.14,bp:0,wa:0,wb:0,rp:0,ry:0,gy:0,mo:.15,br:.55};
const BASE=new Float32Array(CH.map(n=>STANCE[n]));
function P0(o){let r=[];for(let k in o){if(!(k in CI))throw Error('poza: '+k);r.push([CI[k],o[k]])}if('af'in o||'au'in o)r.push([CI.wa,1]);if('bf'in o||'bu'in o)r.push([CI.wb,1]);return r}
const TAU=Math.PI*2;
// Pozy ciosów: W zamach, H trafienie, F przeciągnięcie, aim [kończyna, cel], end obrót na końcu
const kf=(W,H,F,aim,end)=>({W:P0(W),H:P0(H),F:P0(F||H),aim,end});
const POSES={
 j1:kf({hf:-.02,cy:.15,lf:.3},{hf:.17,hy:.75,cy:.55,lf:.86,lu:1.52,ls:0,le:.4,rf:.2,ru:1.42,mo:.5},null,['l','head']),
 j2:kf({cy:.6,rf:.1},{hf:.2,hy:-.15,cy:-.6,cp:.2,rf:.9,ru:1.55,rs:0,re:.4,lf:.22,lu:1.42,ls:-.14,mo:.7},null,['r','head']),
 j3:kf({hy:.8,cy:.75,lf:.12,ls:-.5,lu:1.36,le:1},{hf:.16,hy:.05,cy:-.35,cr:.14,lf:.6,ls:.02,lu:1.55,le:1.1,rf:.2,ru:1.42,mo:.8},{hf:.18,hy:-.2,cy:-.9,lf:.35,ls:.5,lu:1.5,le:1},['l','head']),
 jf:kf({hf:-.1,hy:.9,cy:.7,cp:-.1,rf:-.22,ru:1.82,rs:.36,re:1,lf:.6,lu:1.4},{hf:.3,hu:.76,hy:-.4,cy:-.65,cp:.42,cr:-.25,rf:.8,ru:1.52,rs:0,re:1,lf:.1,mo:1},{hf:.34,hu:.7,hy:-.7,cy:-.9,cp:.7,rf:.5,ru:.95,rs:-.3,mo:1},['r','head']),
 jb:kf({cy:.8,rf:.05,rs:.4,ru:1.45,re:1},{hf:.28,hy:-.4,cy:-.8,rf:.2,ru:1.5,rs:-.22,re:1.35,lf:.2,lu:1.3,mo:.8},{hf:.3,hy:-.6,cy:-1.1,rf:.05,ru:1.5,rs:-.35,re:1.35}),
 u:kf({hu:.62,cp:.42,hy:.7,cy:.5,rf:.12,ru:.85,rs:.24},{hu:.9,hf:.22,hy:-.3,cy:-.45,cp:-.16,rf:.52,ru:1.66,rs:0,re:0,lf:.15,mo:1},{hu:.93,hf:.22,hy:-.4,cy:-.5,cp:-.3,rf:.34,ru:1.98,rs:-.04,mo:1},['r','chin']),
 d:kf({hu:.66,cy:.6,cp:.35,rf:.05,ru:.98,rs:.3},{hu:.60,hf:.28,hy:-.1,cy:-.55,cp:.45,np:-.3,rf:.75,ru:1.02,rs:0,lf:.25,lu:1.35,mo:.6},null,['r','belly']),
 k:kf({hy:.1,hr:-.1,hu:.84,bf:.12,bu:.6,bs:.36,cy:.5},{hy:-.75,hr:-.3,hu:.86,cp:-.18,cy:.05,cr:-.2,bf:.85,bu:1.05,bs:0,rf:-.25,ru:1.05,rs:.42,lf:.3,mo:.8},{hy:-1.2,cy:.1,bf:.6,bu:.95,bs:-.5,rf:-.2,ru:1.1,rs:.4},['b','chest']),
 k2:kf({hy:1.2,cy:.2,hu:.84,af:.18,au:.75,as:-.05,cr:.2},{hy:1.45,cy:.15,cr:.6,hf:.02,af:.98,au:1.08,as:0,ap:1.1,lf:.1,lu:1.2,rf:.2,mo:.7},null,['a','chest']),
 kf:kf({hy:.2,bf:.3,bu:.72,bs:.05,hu:.86,cp:.2},{hy:-.25,hf:.12,hu:.88,cp:-.35,bf:1.0,bu:.98,bs:0,bp:1.2,lf:.3,rf:.05,ru:1.1,mo:.7},null,['b','belly']),
 kb:kf({ry:2.0,cp:.3,bu:.3,bf:0},{ry:3.3,hy:0,cy:0,cp:.95,np:-.5,ny:1.2,bf:-1.0,bu:1.08,bs:0,bp:1.2,lf:.3,rf:.3,mo:.9},{ry:4.2,cp:.7,bf:-.7,bu:.7},['b','chest'],{ry:TAU}),
 kn:kf({lf:.55,rf:.55,lu:1.45,ru:1.45,bf:-.2,bu:.25,cp:.1},{hf:.32,hu:.9,hy:-.35,cp:-.25,bf:.18,bu:.62,bs:.02,lf:.45,rf:.42,lu:1.18,ru:1.18,ls:-.16,rs:.12,mo:.8}),
 h:kf({hy:0,hr:-.2,hu:.86,bf:.15,bu:.8,bs:.36,cy:.6},{hy:-.9,hr:-.5,hu:.9,hf:.1,cp:-.4,cy:.1,cr:-.25,bf:.8,bu:1.58,bs:0,rf:-.35,ru:1.0,rs:.4,lf:.25,mo:1},{hy:-1.4,hr:-.4,cp:-.3,bf:.5,bu:1.4,bs:-.55,rf:-.3,ru:1.0,rs:.35},['b','head']),
 i:kf({hu:.74,hy:.3,cy:.5,bf:-.05,bu:.22,bs:.38},{hu:.74,hy:-.7,cy:.1,cp:.05,bf:.76,bu:.34,bs:0,rf:-.1,ru:1.1,rs:.35,mo:.4},{hy:-1.1,bf:.55,bu:.3,bs:-.4},['b','knee']),
 l:kf({lf:.5,rf:.5,lu:1.2,ru:1.2,hu:.7,cp:.3},{hf:.3,hu:.64,cp:.45,hy:.1,cy:.05,lf:.75,rf:.75,lu:1.0,ru:1.0,ls:-.24,rs:.24,mo:.8}),
 lu:kf({cp:-.4,np:-.6,lf:.5,rf:.5,lu:1.4,ru:1.4,ls:-.2,rs:.2},{hf:.36,hu:.82,hy:.1,cy:0,cp:.5,np:.8,ny:0,lf:.55,rf:.55,lu:1.3,ru:1.3,ls:-.2,rs:.2,mo:1}),
 ld:kf({hu:.55,cp:.5,bf:-.2,bu:.1,bs:.5},{hu:.42,hy:-.9,cp:.55,cr:.35,np:-.4,bf:.95,bu:.12,bs:0,rf:-.2,ru:.28,rs:.45,lf:.3,lu:1.0,mo:.6},{hu:.42,hy:-1.5,bf:.5,bu:.1,bs:-.7,rf:-.1,ru:.3,rs:.4},['b','foot']),
 dj:kf({hf:-.05,cp:-.1,cy:.8,rf:-.15,ru:1.65,rs:.3,re:.8,bf:-.1,bu:.4,gy:.16},{hf:.3,hy:-.4,cy:-.6,cp:.5,np:-.3,rf:.96,ru:1.55,rs:0,lf:-.1,lu:1.1,bf:-.75,bu:.62,af:-.1,au:.16,gy:.2,mo:1},{hf:.3,hy:-.4,cy:-.7,cp:.6,rf:.8,ru:1.3,bf:-.5,bu:.2,gy:0},['r','head']),
 dk:kf({gy:.15,lf:.5,rf:.4,bf:-.2,bu:.3,cp:.2},{gy:.42,hf:.34,hu:.9,hy:-.3,cp:-.2,bf:.3,bu:.62,bs:0,af:-.45,au:.12,lf:.2,lu:1.05,rf:-.1,ru:1.0,mo:1},{gy:.12}),
 dl:kf({hu:.6,cp:.6,lf:.5,rf:.5,lu:.9,ru:.9},{hu:.52,hf:.42,cp:.95,np:-.7,hy:.1,cy:0,lf:.8,rf:.8,lu:.72,ru:.72,ls:-.24,rs:.24,mo:1}),
 A:kf({cy:.8,rf:-.15,ru:1.8,rs:.3,re:1,af:-.1,au:.4,bf:-.2,bu:.5},{hf:.2,hy:-.4,cy:-.6,cp:.6,rf:.8,ru:1.2,rs:0,re:.8,af:.15,au:.35,bf:-.5,bu:.5,lf:0,mo:1},null,['r','head']),
 H:kf({cp:.2,bf:.2,bu:.7,af:.1,au:.6},{hy:-.5,hr:-.2,cp:-.5,bf:1.0,bu:.95,bs:0,bp:.6,af:.05,au:.62,lf:.3,lu:1.2,rf:-.2,ru:1.1,rs:.4,mo:1},null,['b','head']),
 X:kf({cp:.7,np:.6,af:.3,au:.62,bf:.3,bu:.62,lf:.4,lu:.9,rf:.4,ru:.9,rp:-4.4},{rp:-TAU*2+.25,hy:-.4,hr:-.2,cp:-.3,bf:1.0,bu:.9,bs:0,bp:.6,af:.05,au:.6,lf:-.1,lu:1.2,rf:-.3,ru:1.2,rs:.5,mo:1},{rp:-TAU*2,bf:.5,bu:.4},['b','head'],{rp:-TAU*2}),
 o:kf({ry:1.6,hu:.68,cp:.3,lf:.2,rf:.2},{ry:3.6,hu:.70,cp:.25,lf:.2,rf:.22,cy:.6},{ry:5.2,cy:.2},null,{ry:TAU}),
 R:kf({ry:3.4,cy:.5,rf:.1,rs:.3},{ry:5.6,hf:.15,hy:.5,cy:.4,cr:.1,rf:.62,ru:1.55,rs:.42,re:.7,lf:.1,mo:1},{ry:7,rf:.2,rs:.7},['r','head'],{ry:TAU}),
 S:kf({ry:3.6,bf:.1,bu:.6,bs:.3,hu:.86},{ry:5.7,hf:.1,hu:.92,hy:-.2,hr:-.4,cp:-.35,bf:.8,bu:1.5,bs:0,lf:.1,rf:-.35,ru:1.1,rs:.4,mo:1},{ry:7.2,bf:.4,bu:1.1},['b','head'],{ry:TAU}),
 m:kf({hu:.76,bf:-.35,bu:.25,cp:.2},{hu:.84,hy:0,cp:-.12,bf:.8,bu:.76,bs:0,lf:.2,rf:0,rs:.4,mo:.9},null,['b','groin']),
 N:kf({cy:1,lf:.05,ls:.2,lu:1.5},{hf:.22,hy:.5,cy:.1,lf:.85,lu:1.42,ls:0,le:1,mo:.7},null,['l','chin']),
 E:kf({cy:.2,lf:.2,lu:1.7},{hf:.24,hy:.7,cy:.5,cp:.25,lf:.85,lu:1.68,ls:0,mo:1},null,['l','head']),
 G1:kf({hu:.86,rf:.0,ru:1.95,rs:.2,re:.8,cp:-.2,gy:.25,bf:-.2,bu:.35,af:.1,au:.3},{hu:.40,hf:.25,cp:1.0,np:-.4,hy:-.2,cy:-.4,rf:.62,ru:.32,rs:0,lf:.25,lu:.7,mo:1},null,['r','chest']),
 G2:kf({hu:.86,bf:.35,bu:.75,bs:.03,cp:.15,lf:.3,rf:-.1,rs:.45},{hu:.72,hf:.18,cp:.45,np:.25,bf:.6,bu:.2,bs:0,mo:1},null,['b','chest']),
 w:kf({hf:-.08,cy:.9,cp:-.15,rf:-.25,ru:1.9,rs:.3,re:1},{hf:.28,hy:-.4,cy:-.6,cp:.4,rf:.62,ru:1.55,rs:0,re:.9,mo:1},{cp:.7,cy:-.8,rf:.5,ru:.95,rs:-.2}),
 r:kf({hf:-.12,hy:.9,cy:.8,cp:-.2,rf:-.3,ru:1.8,rs:.3,re:1},{hf:.2,hy:-.4,cy:-.6,cp:.35,rf:.7,ru:1.6,rs:0,mo:1},{cp:.6,cy:-.9,rf:.5,ru:1.0,rs:-.3}),
 c:kf({lf:.4,rf:.4,lu:1.35,ru:1.35,hu:.74},{hf:.06,hu:.78,cp:-.06,hy:.1,cy:0,lf:.52,rf:.5,lu:1.42,ru:1.42,ls:-.15,rs:.15,le:.6,re:.6,mo:.9}),
 p:kf({hu:.6,cp:.6},{hu:.48,hf:.1,cp:.95,np:.2,rf:.45,ru:.28,rs:.05,lf:.2,lu:.9}),
 n0:kf({hf:-.1},{hf:-.24,hu:.70,cp:-.62,np:.25,hy:.7,lf:.1,lu:1.2,rf:-.05,ru:1.15}),
 nf:kf({hu:.6},{hu:.44,cp:.5,cr:.45,np:-.4,hf:.1,lf:.3,lu:1.05,rf:.2,ru:1.0},{hu:.55,cr:-.4,cp:.4}),
 nu:kf({hu:.72,cr:-.2},{hu:.68,hr:-.1,cr:-.35,cp:.25}),nd:kf({hu:.72,cr:.2},{hu:.68,hr:.1,cr:.35,cp:.25}),
 t0:kf({lf:.6,lu:1.15,le:.6},{hu:.86,hy:.9,cy:.2,cp:-.15,np:-.2,lf:.72,lu:1.3,le:.2,rf:.05,ru:.95,rs:.35,mo:1}),
 t1:kf({hu:.72,cp:.4,lf:.3,rf:.3,lu:.9,ru:.9},{hu:.88,hy:1.1,cy:.2,cp:-.2,ny:1.1,lf:-.02,rf:.02,ls:-.52,rs:.52,lu:1.72,ru:1.72,le:.7,re:.7,mo:1}),
 t2:kf({hy:1.3,hs:.1,lu:1.7,ru:.9},{hu:.76,hy:1.0,hs:-.12,hr:.25,cr:-.3,cy:.2,ny:1,lf:.15,lu:1.05,ls:-.4,rf:.1,ru:1.95,rs:.4,mo:1})
};
const LIE=P0({hu:.86,hy:0,hp:0,cp:-.05,cy:0,np:-.05,ny:.3,lf:-.06,lu:1.05,ls:-.62,rf:-.04,ru:1.62,rs:.55,le:.2,re:.2,af:-.08,au:.12,as:-.26,bf:-.09,bu:.42,bs:.2,rp:-1.53,gy:-.75,mo:.7}),
 RISE=P0({hu:.42,cp:.85,np:-.3,lf:.35,lu:.42,ls:-.2,rf:.2,ru:.5,rs:.3,rp:0,gy:0,mo:.4}),
 GUARD=P0({hu:.75,cp:.24,np:.12,lf:.34,lu:1.52,ls:-.06,rf:.29,ru:1.50,rs:.12,le:0,re:0,mo:.05}),
 LOWG=P0({hu:.56,cp:.42,np:-.2,lf:.42,lu:.98,ls:-.05,rf:.34,ru:1.06,rs:.12,le:.1,re:.1}),
 CROUCH=P0({hu:.62,cp:.36,np:-.2,lf:.4,lu:1.12,rf:.28,ru:1.08}),
 WIND=P0({hf:-.09,hu:.75,cy:.62,cp:.2,rf:.12,ru:1.28,rs:.34,br:1}),
 AIR=P0({cp:.2,af:.22,au:.42,as:-.12,bf:-.12,bu:.36,bs:.14,lf:.3,lu:1.5,ls:-.35,rf:.0,ru:1.5,rs:.45,mo:.6}),
 HOLD=P0({rf:-.02,ru:1.62,rs:.36,re:.8}),
 CARRY=P0({hu:.84,hy:.1,cy:0,cp:-.08,np:-.4,lf:.12,rf:.12,lu:1.95,ru:1.95,ls:-.26,rs:.26,mo:1}),
 LIFTED=P0({hu:.86,hy:0,cy:0,cp:-.15,np:-.3,lf:.1,lu:1.5,ls:-.6,rf:.2,ru:1.6,rs:.6,af:.1,au:.3,as:-.2,bf:.2,bu:.2,bs:.2,rp:-1.5,mo:1}),
 WIN=P0({hu:.86,hy:1.0,cy:.15,cp:-.12,np:-.2,ny:1.0,lf:.08,lu:2.0,ls:-.36,rf:.05,ru:2.0,rs:.36,le:.5,re:.5,mo:1,br:.1}),
 SAD=P0({hu:.72,cp:.5,np:.45,lf:.2,lu:.8,rf:.15,ru:.8,mo:.1,br:-.6}),
 TIRED=P0({hu:.74,cp:.42,np:-.15,lf:.34,lu:1.05,rf:.22,ru:.95,mo:.8,br:-.2}),
 OUCH=P0({cp:.3,hf:-.08,lf:.25,rf:.12,lu:1.15,ru:1.05,rs:.34,mo:1,br:-.8}),
 GROIN=P0({hu:.6,cp:.75,np:-.35,lf:.16,rf:.14,lu:.74,ru:.72,ls:-.05,rs:.05,mo:1,br:-1}),
 EYES=P0({cp:-.15,np:.1,lf:.24,rf:.22,lu:1.62,ru:1.62,ls:-.08,rs:.08,mo:1,br:-1});
// styl postaci: tempo, wysokość rąk, rozbujanie
const STYLE=[[6.2,.02,1.2],[4.0,-.14,.8],[5.4,0,1],[6.6,.06,1.1],[5.2,.07,1.15],[4.2,-.06,.75],[7.4,.03,1.35],[4.6,-.03,.7],[5.0,-.02,1.05],[4.8,-.02,.9],[7.0,.02,1.45],[3.4,.05,.45]];

const _a=V3(),_b=V3(),_c=V3(),_x=V3(),_y=V3(),_z=V3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),UP=V3(0,1,0),RX=V3(1,0,0);
class Animator{
 constructor(m){this.m=m;this.T=new Float32Array(CN);this.F=new Float32Array(CN);this.off=new Float32Array(CN);this.sp=new Float32Array(9);this.sv=new Float32Array(9);this.pts={};for(let n of ['head','chin','chest','belly','groin','knee','foot','handL','handR','footA','footB'])this.pts[n]=V3(0,1,0);this.reset()}
 reset(){this.F.set(BASE);this.off.fill(0);this.sp.fill(0);this.sv.fill(0);this.key='';this.tau=.06;this.plant=null;this.hairA=this.hairB=null;this.bj=this.bv=0;this.blend=0;this.clock=this.m.id*1.7;this.mir=1}
 // impuls od trafienia: kierunek zależy od rodzaju ciosu
 kick(type,pow,mir){let v=this.sv,p=pow;
  if(type==='up'){v[0]-=17*p;v[3]-=8*p;v[7]+=1.6*p}
  else if(type==='hookL'||type==='hookR'){let s=(type==='hookL'?1:-1)*mir;v[1]+=20*p*s;v[2]+=9*p*s;v[4]+=8*p*s;v[0]-=4*p}
  else if(type==='body'){v[3]+=13*p;v[0]+=7*p;v[6]-=2.6*p;v[7]-=.7*p}
  else if(type==='leg'){v[5]+=8*p;v[7]-=2.6*p;v[8]+=1.2*p}
  else if(type==='block'){v[3]-=3*p;v[6]-=1.1*p}
  else{v[0]-=13*p;v[3]-=6*p;v[6]-=1.3*p}}
 put(T,pose,w){if(w<=0)return;for(let [i,v] of pose)T[i]+=(v-T[i])*w}
 target(f,dt){
  let T=this.T,t=this.clock,st=STYLE[f.id],stam=f.st<18&&!f.win?1-f.st/18:0,b=Math.sin(t*st[0]),b2=Math.sin(t*st[0]*.5+.6),bounce=st[2]*(f.mv?1.25:1)*(1-stam*.4);
  T.set(BASE);
  T[CI.hu]+=(Math.abs(b)*.034-.016)*bounce;T[CI.hs]+=b2*.022*bounce;T[CI.hf]+=b2*.022*bounce;T[CI.hr]+=b2*.03;T[CI.cr]-=b2*.05*bounce;T[CI.cy]+=Math.sin(t*st[0]*.5)*.09;T[CI.np]+=Math.abs(b)*.05;T[CI.cp]+=Math.sin(t*2.3)*.022;
  for(let [n,k,p] of [['lu',.035,.5],['ru',.032,1.4]])T[CI[n]]+=st[1]+Math.sin(t*st[0]+p)*k*bounce;
  T[CI.lf]+=Math.sin(t*st[0]*.5+1)*.05*bounce;T[CI.rf]+=Math.cos(t*st[0]*.5)*.03*bounce;T[CI.ls]+=Math.cos(t*st[0]*.5+1)*.03;
  if(f.mv)T[CI.cp]+=f.mv*.1;
  this.put(T,TIRED,stam);
  if(f.item!==null&&f.item!==undefined)this.put(T,HOLD,1);
  if(f.low&&!f.guard)this.put(T,CROUCH,1);
  if(f.guard){this.put(T,GUARD,1);if(f.low)this.put(T,LOWG,1)}
  if(f.wind)this.put(T,WIND,1);
  let key='idle'+(f.guard?'g':'')+(f.low?'l':'')+(f.wind?'w':''),tau=f.wind?.05:f.guard?.028:.075;
  if(f.air&&!f.move){this.put(T,AIR,1);key='air';tau=.05}
  if(f.move&&POSES[f.pose||f.move]){
   let d=f.def,p=POSES[f.pose||f.move],a=f.age,h=d.hit,w=h*(d.wk||.42),hold=h+(d.hold||.05),end=d.t;
   key='m'+f.serial;tau=.028;
   let E=p.end;
   if(a<w)this.put(T,p.W,smooth(0,w,a));
   else if(a<h){let u=(a-w)/(h-w);u=u*u*(1.7-.7*u);this.mix(T,p.W,p.H,u)}
   else if(a<hold)this.mix(T,p.H,p.F,smooth(h,hold,a)*.35);
   else{let u=(a-hold)/Math.max(.05,end-hold);if(u<.3)this.mix(T,p.H,p.F,.35+.65*u/.3);else{let v=smooth(.3,1,u),B=this.B||(this.B=new Float32Array(CN));B.set(T);if(E)for(let k in E)B[CI[k]]=E[k];this.put(T,p.F,1);for(let i=0;i<CN;i++)T[i]+=(B[i]-T[i])*v}}
   this.aimW=p.aim?smooth(w,h,a)*(1-smooth(hold,hold+.1,a)):0;this.aim=p.aim
  }else this.aimW=0;
  if(f.carry){this.put(T,CARRY,1);key='carry';tau=.07;T[CI.ry]=f.spinYaw||0}
  if(f.lifted){this.put(T,LIFTED,1);let k=t*17;T[CI.lu]+=Math.sin(k)*.2;T[CI.ru]+=Math.cos(k*1.1)*.2;T[CI.au]+=Math.sin(k*.9)*.17;T[CI.bu]+=Math.cos(k)*.17;key='lift';tau=.09}
  if(f.hurt>0&&!f.down&&!f.lifted){let k=f.cringe==='m'?GROIN:f.cringe==='E'?EYES:OUCH;this.put(T,k,k===OUCH?.75:1);key='hurt'+f.hitSerial;tau=.045}
  if(f.down>0&&!f.lifted){
   let r=f.ko?0:1-sat(f.down/.42);this.put(T,LIE,1);key='down';tau=.10;
   if(r>0){this.mix(T,LIE,RISE,smooth(0,.62,r));if(r>.62){let v=smooth(.62,1,r);for(let i=0;i<CN;i++)T[i]+=(BASE[i]-T[i])*v}}
  }
  if(f.win){this.put(T,WIN,1);let k=Math.sin(t*9);T[CI.hu]+=k*.035;T[CI.lu]+=Math.sin(t*9+.6)*.12;T[CI.ru]+=Math.sin(t*9)*.12;T[CI.hr]+=Math.sin(t*4.5)*.12;T[CI.cr]-=Math.sin(t*4.5)*.2;key='win';tau=.12}
  if(f.sad){this.put(T,SAD,1);key='sad';tau=.2}
  if(f.over){this.put(T,f.over,1);key='over';tau=.09}
  this.newTau=tau;return key
 }
 mix(T,a,b,u){let A=this.A1||(this.A1=new Float32Array(CN)),C=this.A2||(this.A2=new Float32Array(CN));A.set(T);C.set(T);this.put(A,a,1);this.put(C,b,1);for(let i=0;i<CN;i++)T[i]=A[i]+(C[i]-A[i])*u}
 update(f,opp,dt,frozen){
  let T=this.T,F=this.F,off=this.off,m=this.m,b=m.b,hs=m.look.hs;
  this.clock+=dt;let key=this.target(f,dt),mir=f.mir;
  if(mir!==this.mir){this.mir=mir;this.plant=null}
  if(key!==this.key){
   for(let i=0;i<CN;i++){off[i]=F[i]-T[i];if(i===CI.rp||i===CI.ry)off[i]-=TAU*Math.round(off[i]/TAU)}
   if(key[0]==='m'||key==='air')off[CI.wa]=off[CI.wb]=0;this.key=key;this.tau=this.newTau}
  let dec=Math.exp(-dt/this.tau);for(let i=0;i<CN;i++){off[i]*=dec;F[i]=T[i]+off[i]}
  // sprężyny ciała
  let sp=this.sp,sv=this.sv,n=Math.ceil(dt/.009),h=dt/Math.max(1,n);for(let q=0;q<n;q++)for(let i=0;i<9;i++){let k=i<3?260:210;sv[i]+=(-k*sp[i]-(i<3?15:14)*sv[i])*h;sp[i]+=sv[i]*h}
  let G=i=>F[CI[i]],lim=(x,a)=>Math.max(-a,Math.min(a,x));
  m.root.position.set(f.x+(f.jx||0),(f.y||0)+(f.ly||0),f.z);m.root.rotation.y=f.yaw;{let k=hs*(f.scale===undefined?1:f.scale),q=f.sq||0;m.root.scale.set(k*(1+q*.55),k*(1-q),k*(1+q*.55))}
  let pv=.92;_e.set(G('rp')+(f.rx||0),G('ry')+(f.ryy||0),f.rz||0,'YXZ');m.tumble.quaternion.setFromEuler(_e);m.tumble.position.set(0,-pv,0).applyQuaternion(m.tumble.quaternion);m.tumble.position.y+=pv+G('gy');
  m.root.updateMatrixWorld(true);let inv=this.inv||(this.inv=new THREE.Matrix4());inv.copy(m.tumble.matrixWorld).invert();
  let loc=(o,F,u,s)=>o.set(-s*mir,u,F);
  // tułów
  let ground=f.down>0||f.lifted?0:1;
  let H=loc(this.H||(this.H=V3()),G('hf')+lim(sp[6],.3)*ground,G('hu')+.045+lim(sp[7],.25)*ground,G('hs')+sp[8]);
  let rot=(q,p,y,r)=>q.setFromEuler(_e.set(p,-y*mir,r*mir,'YXZ'));
  let qh=rot(this.qh||(this.qh=new THREE.Quaternion()),G('hp'),G('hy'),G('hr')),qc=rot(this.qc||(this.qc=new THREE.Quaternion()),G('hp')+G('cp')+lim(sp[3],.8),G('hy')+G('cy')+lim(sp[4],.8),G('hr')+G('cr')+lim(sp[5],.6)),qs=(this.qs||(this.qs=new THREE.Quaternion())).slerpQuaternions(qh,qc,.5);
  b.hips.position.copy(H);b.hips.quaternion.copy(qh);
  let br=1+Math.sin(this.clock*2.6)*.012;
  b.spine.position.set(0,.14,0).applyQuaternion(_q.slerpQuaternions(qh,qs,.5)).add(H);b.spine.quaternion.copy(qs);
  b.chest.position.set(0,.14,0).applyQuaternion(qs).add(b.spine.position);b.chest.quaternion.copy(qc);b.chest.scale.set(1,1,br*br);
  // brzuch z bezwładnością
  let acc=(b.spine.position.y-(this.py??b.spine.position.y));this.py=b.spine.position.y;this.bv+=-acc*22*(dt>0?1:0);for(let q=0;q<n;q++){this.bv+=(-330*this.bj-11*this.bv)*h;this.bj+=this.bv*h}
  b.belly.position.copy(b.spine.position);b.belly.position.y+=lim(this.bj,.05);b.belly.quaternion.copy(qs);b.belly.scale.setScalar(1+lim(this.bj,.05)*.8);
  b.head.position.set(0,.36,.0).applyQuaternion(qc).add(b.chest.position);
  rot(b.head.quaternion,G('np')+G('cp')*.35+lim(sp[0],.95),G('ny')+lim(sp[1],1.1),G('nr')+lim(sp[2],.6));
  if(f.down>0||f.lifted)b.head.quaternion.slerp(qc,.6);
  let sq=lim(-sp[0]*.12,.12);b.head.scale.set(1-sq,1+sq,1-sq);
  // dłonie z celowaniem w prawdziwe położenie rywala
  let aimed=(limb,o)=>{if(this.aimW>0&&this.aim&&this.aim[0]===limb&&opp&&!f.noAim){let q=_b.copy(opp.anim.pts[this.aim[1]]);let dx=q.x-f.x,dz=q.z-f.z;if(Math.hypot(dx,dz)<2.1){q.applyMatrix4(inv);_c.subVectors(q,o);let l=q.length()||1;q.addScaledVector(_x.set(q.x,0,q.z).normalize(),-.15);o.lerp(q,this.aimW*.92)}}return o};
  let side=mir===1?[0,1]:[1,0];
  for(let k=0;k<2;k++){
   let s=side[k],l=k?'r':'l',sg=s?-1:1,sh=_a.set(sg*m.look.sw,.22,0).applyQuaternion(qc).add(b.chest.position),e=G(l+'e');
   let shp=(this['s'+k]||(this['s'+k]=V3())).copy(sh),tg=loc(this['h'+k]||(this['h'+k]=V3()),G(l+'f')+lim(sp[6],.3)*.6,G(l+'u')+sp[7]*.6,G(l+'s'));aimed(l,tg);
   let pole=loc(V3(),-.4,-1+e*1.15,(k?1:-1)*(.3+e*.85));
   this.limb(shp,tg,D.arm,D.fore,pole,-1,b['arm'+s],b['fore'+s],b['hand'+s],1.32);b['hand'+s].quaternion.copy(b['fore'+s].quaternion);
   (k?this.pts.handR:this.pts.handL).set(0,-.09,0).applyQuaternion(b['hand'+s].quaternion).add(b['hand'+s].position).applyMatrix4(m.tumble.matrixWorld)
  }
  // stopy
  this.steps(f,dt,hs);
  for(let k=0;k<2;k++){
   let s=side[k],l=k?'b':'a',w=sat(k?G('wb'):G('wa')),sg=s?-1:1,hip=_a.set(sg*.092,-.02,0).applyQuaternion(qh).add(H),pl=this.plant[k];
   if(f.down>0||f.lifted||f.air||f.over)w=1;
   let hp=(this['t'+k]||(this['t'+k]=V3())).copy(hip),p=loc(this['g'+k]||(this['g'+k]=V3()),G(l+'f'),G(l+'u')+D.ank,G(l+'s'));aimed(l,p);
   let q=_b.set(pl.cx,(f.gyFloor||0)+D.ank*hs+pl.cy,pl.cz).applyMatrix4(inv);p.lerp(q,1-w);
   let out=k?.55:.12,yaw=G('hy')*(k?.9:.35)+(k?.35:-.1),pole=loc(V3(),1,.25,(k?1:-1)*(.18+out*.4));pole.applyAxisAngle(UP,-G('hy')*.35*mir);
   let ank=b['foot'+s];this.limb(hp,p,D.thigh,D.shin,pole,1,b['thigh'+s],b['shin'+s],ank,1.34);
   let up=smooth(.12,.5,p.y-D.ank)*w,gq=_q.setFromEuler(_e.set(pl.cy*2.2*(1-w),-yaw*mir,0,'YXZ')),sq=_q2.setFromAxisAngle(RX,Math.max(0,1.05-G(l+'p'))).premultiply(b['shin'+s].quaternion);
   if(f.down>0)up=1;ank.quaternion.slerpQuaternions(gq,sq,up);ank.position.addScaledVector(_y.set(0,-1,0).applyQuaternion(ank.quaternion),-.0);
   // stopa: geometria jest poniżej kostki o ~4 cm
   ank.position.y+=0;(k?this.pts.footB:this.pts.footA).copy(ank.position).applyMatrix4(m.tumble.matrixWorld)
  }
  // twarz
  let blink=(this.clock%3.1)<.1?1:0,ko=f.ko&&f.down>0?1:0,hurt=f.hurt>0||ko,brow=hurt?-.7:G('br');
  for(let s=0;s<2;s++){let g=s?-1:1,l=b['lid'+s],bw=b['brow'+s];l.rotation.set(ko?1.45:hurt?(s?1.3:.5):blink?1.4:.02+Math.max(0,brow)*.2,0,g*brow*.42);bw.rotation.z=g*brow*.5;bw.position.y=this.browY??(this.browY=bw.position.y);bw.position.y=this.browY-.014*brow+(hurt?.02:0)}
  let mo=G('mo')+(hurt?.9:0);b.mouth.scale.set(1-.15*mo,.62+1.05*mo,1);b.pup.position.x=Math.sin(this.clock*.7)*.004+(hurt?.012*Math.sin(this.clock*30):0);
  m.root.updateMatrixWorld(true);
  // włosy: wahadło w przestrzeni świata
  let A=_a.copy(m.hair0);A.y-=1.5;A.applyMatrix4(b.head.matrixWorld);
  this.hairA=this.hairA||{p:A.clone().add(_b.set(0,-.2,0)),o:A.clone().add(_b)};this.hairB=this.hairB||{p:A.clone().add(_b.set(0,-.4,0)),o:A.clone().add(_b)};
  let sway=(h,from,len)=>{let v=_b.subVectors(h.p,h.o).multiplyScalar(.9);if(dt<=0)v.set(0,0,0);v.clampLength(0,.12);h.o.copy(h.p);h.p.add(v);h.p.y-=16*dt*dt*1.4;let d=_c.subVectors(h.p,from);let hc=_x.setFromMatrixPosition(b.head.matrixWorld);let bx=_y.subVectors(h.p,hc);if(bx.y<.28&&bx.length()<.24)h.p.addScaledVector(bx.normalize(),.012);d.subVectors(h.p,from);if(d.lengthSq()<1e-6)d.set(0,-1,0);h.p.copy(from).addScaledVector(d.normalize(),len);return d};
  let ti=_q2.copy(m.tumble.getWorldQuaternion(_q)).invert().clone(),place=(bone,pos,d)=>{let q=_q.setFromUnitVectors(_y.set(0,-1,0),_z.copy(d).applyQuaternion(ti));bone.position.copy(pos).applyMatrix4(this.inv);bone.quaternion.copy(q).multiply(_q2.setFromAxisAngle(UP,f.yawHead||0))};
  let p0=A.clone(),d1=sway(this.hairA,p0,.2*hs).clone(),d2=sway(this.hairB,this.hairA.p,.2*hs).clone();
  place(b.hair1,p0,d1);place(b.hair2,this.hairA.p,d2);
  // loki trzymają się głowy obrotem
  let hy=_q.copy(b.head.quaternion);_e.setFromQuaternion(hy,'YXZ');_q2.setFromAxisAngle(UP,_e.y);b.hair1.quaternion.multiply(_q2);b.hair2.quaternion.multiply(_q2);
  if(m.id===0||m.id===7)b.hair1.quaternion.slerp(b.head.quaternion,.65);
  // punkty celowania i kolizji
  let W=(n,o,x,y,z)=>this.pts[n].set(x,y,z).applyMatrix4(o.matrixWorld);
  m.tumble.updateMatrixWorld(true);W('head',b.head,0,.17,.05);W('chin',b.head,0,.04,.08);W('chest',b.chest,0,.1,.05);W('belly',b.spine,0,0,.05);W('groin',b.hips,0,-.08,.05);W('knee',b['shin'+side[0]],0,.04,0);W('foot',b['foot'+side[0]],0,.06,0);
  if(f.post)f.post();
  m.mat.userData.flash.value=f.flash>0?.34:f.glow||0;m.mat.userData.tint.value.set(f.flash>0?'#fff3c4':f.glowC||'#6ef3de')
 }
 // kroki: każda stopa stoi w miejscu, dopóki ciało za daleko nie odejdzie
 steps(f,dt,hs){
  let s=Math.sin(f.yaw),c=Math.cos(f.yaw),mir=f.mir,want=k=>{let F=k?-.25:.25,S=k?.15:-.13;if(f.guard||f.low)F*=1.12;let x=-S*mir;return [f.x+(x*c+F*s)*hs+(f.vx||0)*.07,f.z+(-x*s+F*c)*hs+(f.vz||0)*.07]};
  if(!this.plant)this.plant=[0,1].map(k=>{let [x,z]=want(k);return {x,z,cx:x,cz:z,cy:0,fx:x,fz:z,t:1,d:.15}});
  let free=f.down>0||f.lifted||f.air,P=this.plant;
  for(let k=0;k<2;k++){let p=P[k],[x,z]=want(k),d=Math.hypot(x-p.x,z-p.z);
   if(free||(k?this.F[CI.wb]:this.F[CI.wa])>.6){p.x=p.cx=p.fx=x;p.z=p.cz=p.fz=z;p.t=1;p.cy=0;continue}
   if(p.t>=1&&d>(P[1-k].t>=1?.1:.42)){p.t=0;p.fx=p.cx;p.fz=p.cz;p.d=d>.35?.10:.155;p.l=Math.min(.13,.04+d*.22)}
   if(p.t<1){p.t=Math.min(1,p.t+dt/p.d);let u=p.t*p.t*(3-2*p.t);p.x=x;p.z=z;p.cx=lerp(p.fx,x,u);p.cz=lerp(p.fz,z,u);p.cy=Math.sin(p.t*Math.PI)*p.l;}
  }
 }
 // dwuczłonowe IK z lekkim kreskówkowym rozciąganiem
 limb(A,T,l1,l2,pole,sg,b1,b2,b3,maxS){
  let d=_x.subVectors(T,A),len=Math.max(.06,d.length()),L=l1+l2,s=Math.max(1,Math.min(maxS,len/L));if(len>L*s*.999)len=L*s*.999;d.normalize();
  let a1=l1*s,a2=l2*s,a=(a1*a1-a2*a2+len*len)/(2*len),h=Math.sqrt(Math.max(0,a1*a1-a*a)),p=pole.addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-5)p.set(1,0,0);p.normalize();
  b1.position.copy(A);b2.position.copy(A).addScaledVector(d,a).addScaledVector(p,h);b3.position.copy(A).addScaledVector(d,len);
  let xx=V3().crossVectors(_y.copy(d).negate(),_z.copy(p).multiplyScalar(sg)).normalize();
  for(let [b,q] of [[b1,b2],[b2,b3]]){let y=_y.subVectors(b.position,q.position).normalize(),z=_z.crossVectors(xx,y).normalize();_m.makeBasis(xx,y,z);b.quaternion.setFromRotationMatrix(_m);b.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s))}
 }
}
