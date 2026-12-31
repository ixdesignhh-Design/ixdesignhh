'use strict';
// Kreskówkowe modele 3D zawodników: geometria, tekstury rysowane w kodzie, materiały z konturem.
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,sat=x=>Math.min(1,Math.max(0,x)),smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const ink='#100e12',yellow='#ffcf00',paper='#fff4d8';
const uTime={value:0};
const ramp=(()=>{let t=new THREE.DataTexture(new Uint8Array([70,70,150,255,255,255]),6,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();

// Cieniowanie w kilku stopniach, raster w cieniu i ostre światło na krawędzi.
function toon(opt={},rim='#8fd0ff',rimPower=.55){
 let m=new THREE.MeshToonMaterial(Object.assign({vertexColors:true,gradientMap:ramp},opt));
 m.userData.flash={value:0};m.userData.tint={value:new THREE.Color('#ffffff')};let col=new THREE.Color(rim);
 m.onBeforeCompile=s=>{
  s.uniforms.uFlash=m.userData.flash;s.uniforms.uTint=m.userData.tint;s.uniforms.uRim={value:col};s.uniforms.uRimP={value:rimPower};
  s.fragmentShader='uniform float uFlash,uRimP;uniform vec3 uRim,uTint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float lit=dot(reflectedLight.directDiffuse,vec3(.34))/(dot(diffuseColor.rgb,vec3(.34))+.02);
  vec2 hp=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/5.;
  float dotp=length(fract(hp)-.5);
  outgoingLight*=1.-.2*step(dotp,.3)*step(lit,.42);
  float rim=1.-saturate(dot(normal,normalize(vViewPosition)));
  outgoingLight+=uRim*uRimP*smoothstep(.66,.72,rim)*step(.0,normal.y+.35);
  outgoingLight=mix(outgoingLight,uTint,uFlash);
  #include <opaque_fragment>`)
 };
 m.customProgramCacheKey=()=>'toon2';return m
}
function outline(width=.011,color=ink){
 let m=new THREE.MeshBasicMaterial({color,side:THREE.BackSide});
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 sn;attribute float ow;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+sn*ow*'+width.toFixed(4)+';')};
 m.customProgramCacheKey=()=>'ink'+width;return m
}

// Zbieranie wielu kształtów w jedną siatkę (jedno rysowanie na postać).
class Mold{
 constructor(skinned){this.k=skinned;this.p=[];this.n=[];this.uv=[];this.c=[];this.w=[];this.si=[];this.sw=[];this.i=[]}
 // siatka (nu × nv) z funkcji położenia; opcje: kolor, waga kości, macierz, wycinek tekstury
 grid(nu,nv,fn,{c='#fff',b=0,m=null,rect=null,ow=1}={}){
  let base=this.p.length/3,pts=[],cc=typeof c==='function'?null:new THREE.Color(c),tmp=new THREE.Color();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   let u=i/nu,v=j/nv,q=fn(u,v);pts.push(q);
   let ws=typeof b==='function'?b(u,v,q):[[b,1]];
   if(m)q.applyMatrix4(m);
   this.p.push(q.x,q.y,q.z);let k=cc||tmp.set(c(u,v));this.c.push(k.r,k.g,k.b);
   this.uv.push(rect?rect[0]+rect[2]*u:.995,rect?1-(rect[1]+rect[3]*v):.005);this.w.push(typeof ow==='function'?ow(u,v):ow);
   if(this.k){let s=ws.reduce((a,x)=>a+x[1],0);for(let n=0;n<4;n++){this.si.push(ws[n]?ws[n][0]:0);this.sw.push(ws[n]?ws[n][1]/s:0)}}
  }
  let idx=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let a=j*(nu+1)+i,d=a+nu+1;idx.push(a,d,a+1,a+1,d,d+1)}
  this.close(base,pts,idx)
 }
 close(base,pts,idx){
  // normalne wspólne dla punktów w tym samym miejscu
  let map=new Map(),key=q=>Math.round(q.x*4e3)+','+Math.round(q.y*4e3)+','+Math.round(q.z*4e3),ks=pts.map(key),ab=V3(),ac=V3();
  for(let t=0;t<idx.length;t+=3){
   let [a,b,c]=[idx[t],idx[t+1],idx[t+2]];ab.subVectors(pts[b],pts[a]);ac.subVectors(pts[c],pts[a]);ab.cross(ac);
   for(let q of [a,b,c]){let e=map.get(ks[q]);if(!e)map.set(ks[q],e=V3());e.add(ab)}
   this.i.push(base+a,base+b,base+c)
  }
  for(let k of ks){let e=map.get(k)||V3(0,1,0);let l=e.length()||1;this.n.push(e.x/l,e.y/l,e.z/l)}
 }
 // zaokrąglona bryła: e=1 elipsoida, mniejsze e = bardziej pudełko
 blob(x,y,z,rx,ry,rz,o={}){
  let e=o.e||1,s=(a)=>Math.sign(a)*Math.pow(Math.abs(a),e),r=o.r?new THREE.Euler(...o.r):null,nu=o.nu||12,nv=o.nv||8;
  this.grid(nu,nv,(u,v)=>{let t=u*Math.PI*2,f=v*Math.PI,q=V3(s(Math.sin(f))*s(-Math.cos(t))*rx,s(Math.cos(f))*ry,s(Math.sin(f))*s(Math.sin(t))*rz);
   if(v===0||v===1){q.x=0;q.z=0}if(o.bend)o.bend(q);if(r)q.applyEuler(r);return q.add(V3(x,y,z))},o)
 }
 // zwykła geometria THREE (dla scenografii)
 add(g,c,m){
  let ps=g.attributes.position,uv=g.attributes.uv,base=this.p.length/3,pts=[],col=new THREE.Color(c);
  for(let i=0;i<ps.count;i++){let q=V3().fromBufferAttribute(ps,i);if(m)q.applyMatrix4(m);pts.push(q);this.p.push(q.x,q.y,q.z);this.c.push(col.r,col.g,col.b);this.uv.push(uv.getX(i),uv.getY(i));this.w.push(1)}
  let idx=g.index?[...g.index.array]:[...Array(ps.count).keys()];
  let start=this.n.length;this.close(base,pts,idx);
  this.sn=this.sn||[];while(this.sn.length<start)this.sn.push(this.n[this.sn.length]);for(let i=start;i<this.n.length;i++)this.sn.push(this.n[i]);
  // płaskie ścianki, ale kontur po gładkich normalnych
  let gn=g.attributes.normal,nm=m?new THREE.Matrix4().extractRotation(m):null;
  for(let i=0;i<gn.count;i++){let q=V3().fromBufferAttribute(gn,i);if(nm)q.applyMatrix4(nm);this.n[start+i*3]=q.x;this.n[start+i*3+1]=q.y;this.n[start+i*3+2]=q.z}
 }
 box(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){this.add(new THREE.BoxGeometry(w,h,d),c,mat(x,y,z,rx,ry,rz))}
 cyl(x,y,z,r1,r2,h,c,n=10,rx=0,rz=0,ry=0){this.add(new THREE.CylinderGeometry(r1,r2,h,n),c,mat(x,y,z,rx,ry,rz))}
 build(){
  let g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));
  if(this.sn)while(this.sn.length<this.n.length)this.sn.push(this.n[this.sn.length]);
  f('position',this.p,3);f('normal',this.n,3);f('sn',this.sn||this.n,3);f('uv',this.uv,2);f('color',this.c,3);f('ow',this.w,1);
  if(this.k){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(this.si),4));f('skinWeight',this.sw,4)}
  g.setIndex(this.i);return g
 }
}
function mat(x,y,z,rx=0,ry=0,rz=0,s=1){return new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V3(s,s,s))}
function canvasTex(w,h,fn,repeat){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.lineCap=g.lineJoin='round';fn(g,w,h);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat)}return t}

// Sylwetki: cw klatka, bw pas, bz brzuch, a ręce, l nogi, hs wzrost, głowa [szer, wys, głęb, żuchwa]
const looks=[
 {skin:'#ffb27c',cloth:'#2b2838',trim:'#ffcf00',glove:'#ee3527',pants:'#23263a',cw:.88,bw:.8,bz:0,a:.86,l:.9,hs:1.03,sw:.2,head:[.165,.23,.18,.72],nose:[.045,.05,.15,'#ff8a68',-.35],brow:'#d9480a',hair:'#ff6a12'},
 {skin:'#ffb08a',cloth:'#46c8c1',trim:'#f7f0d7',glove:'#2062c5',pants:'#27355c',cw:1.22,bw:1.62,bz:.1,a:1.2,l:1.12,hs:.98,sw:.25,head:[.205,.215,.2,1.08],nose:[.075,.062,.08,'#f4604a',0],brow:'#4a2b1a',hair:'#5a3520'},
 {skin:'#e08d5c',cloth:'#96334f',trim:'#fcad27',glove:'#f8b718',pants:'#2b2438',cw:1.02,bw:.95,bz:.01,a:1,l:1,hs:1.04,sw:.215,head:[.175,.205,.185,.86],nose:[.045,.06,.1,'#cf7a4c',.1],brow:'#231820',hair:'#33232b'},
 {skin:'#ffc49b',cloth:'#8c2480',trim:'#69f1cb',glove:'#00b698',pants:'#3a1d4c',cw:.84,bw:.7,bz:0,a:.78,l:.98,hs:1,sw:.18,head:[.165,.2,.175,.7],nose:[.03,.035,.06,'#f7a883',-.1],brow:'#35152f',hair:'#4a1f57',girl:1},
 {skin:'#95553a',cloth:'#4a556d',trim:'#f19e31',glove:'#eb5526',pants:'#22242f',cw:1.36,bw:1.12,bz:0,a:1.42,l:1.18,hs:1.08,sw:.275,head:[.185,.21,.185,1.05],nose:[.065,.045,.065,'#864a31',.1],brow:'#1c1210',hair:'#2a1c18'},
 {skin:'#e8a06a',cloth:'#f2eedf',trim:'#264d75',glove:'#264ca0',pants:'#23406a',cw:1.16,bw:1.22,bz:.045,a:1.2,l:1.08,hs:.95,sw:.24,head:[.185,.2,.185,.95],nose:[.055,.055,.085,'#ea6d50',0],brow:'#efe8d2',hair:'#ded9c8',sleeve:.42},
 {skin:'#c4744a',cloth:'#ff671c',trim:'#fcf0b4',glove:'#e03764',pants:'#2d2c40',cw:.86,bw:.74,bz:0,a:.8,l:1,hs:.97,sw:.185,head:[.165,.195,.175,.74],nose:[.033,.036,.06,'#b2643c',-.05],brow:'#2b1a18',hair:'#3a2430',girl:1,sleeve:.3},
 {skin:'#f2a67f',cloth:'#276a60',trim:'#b1e69b',glove:'#337a59',pants:'#1f2f36',cw:1.18,bw:1.02,bz:.01,a:1.14,l:1.04,hs:1.06,sw:.25,head:[.18,.22,.185,1.02],nose:[.05,.05,.09,'#e78a68',.05],brow:'#231f27',hair:'#2b2732',sleeve:.97},
 {skin:'#f7c4a6',cloth:'#7a4aa5',trim:'#ffe08a',glove:'#d8365e',pants:'#4a3766',cw:1.04,bw:1.34,bz:.06,a:.92,l:.95,hs:.9,sw:.205,head:[.18,.2,.18,.9],nose:[.045,.045,.1,'#f08a72',.1],brow:'#e4e0ee',hair:'#e6e2f0',girl:1,sleeve:.97},
 {skin:'#e9a777',cloth:'#f7f3e8',trim:'#d8342f',glove:'#39455a',pants:'#33456a',cw:1.12,bw:1.4,bz:.07,a:1.12,l:1.06,hs:1.0,sw:.235,head:[.188,.205,.19,1.02],nose:[.06,.052,.09,'#e8735a',.05],brow:'#3a2013',hair:'#4a2a18',sleeve:.97},
 {skin:'#a86a48',cloth:'#1e1b30',trim:'#ff3fa4',glove:'#21d4e8',pants:'#5a2fd0',cw:.88,bw:.74,bz:0,a:.82,l:.98,hs:1.01,sw:.187,head:[.168,.2,.178,.74],nose:[.034,.036,.06,'#95583a',-.05],brow:'#d42e86',hair:'#ff4fae',girl:1},
 {skin:'#aeb7c0',cloth:'#2e3138',trim:'#ff6a2b',glove:'#ff6a2b',pants:'#23262c',cw:1.28,bw:1.0,bz:0,a:1.24,l:1.12,hs:1.08,sw:.262,head:[.2,.18,.18,1.16],nose:[.02,.02,.02,'#2e3138',0],brow:'#ff6a2b',hair:'#2e3138',sleeve:.42,bot:1}
];
// Stroje z szatni: ten sam zawodnik w innych kolorach
const skins=[null,{cloth:'#15161d',trim:'#f4f1e6',glove:'#d3222f',pants:'#0d0e13'},{cloth:'#ff2f92',trim:'#3ff2e0',glove:'#b8ff2e',pants:'#3a1190'},{cloth:'#e2a412',trim:'#fff6cf',glove:'#ffd84a',pants:'#6b3f08'}],baseLooks=looks.map(k=>({...k}));
const BN='hips spine chest head arm0 fore0 hand0 arm1 fore1 hand1 thigh0 shin0 foot0 thigh1 shin1 foot1 hair1 hair2 belly mouth lid0 lid1 brow0 brow1 pup'.split(' '),BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
const D={arm:.285,fore:.27,thigh:.4,shin:.4,ank:.085,arma:.7};

function skinTexture(i){
 let k=looks[i];
 return canvasTex(1024,1024,g=>{
  let rnd=(s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296))(77+i*991);
  g.fillStyle='#fff';g.fillRect(0,0,1024,1024);
  let X=u=>u*1024,Y=y=>(1.47-y)/.73*448;
  let line=(d,w=3,c=ink)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))},ell=(u,y,ru,ry,f,s,w)=>{g.beginPath();g.ellipse(X(u),Y(y),ru*1024,ry/.73*448,0,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=ink;g.lineWidth=w+6;g.stroke();g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
  let hairs=(x,y,w,h,n,len=9,c='#3a1c14aa')=>{g.strokeStyle=c;g.lineWidth=2;for(let j=0;j<n;j++){let a=x+rnd()*w,b=y+rnd()*h;g.beginPath();g.moveTo(a,b);g.lineTo(a+rnd()*6-3,b+len*(.6+rnd()*.6));g.stroke()}};
  g.fillStyle=k.skin;g.fillRect(0,0,1024,448);
  if(i===0||i===1||i===2){hairs(X(.43),Y(1.36),X(.14),50,46)}
  // koszulka na ramiączkach lub pełna
  g.save();g.beginPath();g.rect(0,Y(1.425),1024,448-Y(1.425));g.clip();g.fillStyle=k.cloth;g.fillRect(0,Y(1.425),1024,448);
  if(i===5)for(let y=.9;y<1.44;y+=.07){g.fillStyle=k.trim;g.fillRect(0,Y(y+.035),1024,21)}
  if(i===1){for(let x=0;x<1024;x+=17)line('M'+x+' '+Y(1.4)+'V'+Y(.9),2,'#23858a77')}
  g.restore();
  if(![5,7,8,9,11].includes(i)){
   ell(.5,1.42,.075,i===3||i===6?.075:.12,k.skin,k.trim,11);ell(.0,1.42,.07,.07,k.skin,k.trim,11);ell(1,1.42,.07,.07,k.skin,k.trim,11);
   for(let u of [.25,.75])ell(u,1.37,.075,.115,k.skin,k.trim,11);
   if(!k.girl){hairs(X(.44),Y(1.40),X(.12),52,i===4?0:44,10);line(`M${X(.47)} ${Y(1.345)}q28 -10 56 0`,3,'#0005')}
  }
  let cx=512,cy=Y(1.2);g.save();g.translate(cx,cy);
  let fill=(d,c,w=5)=>{let q=new Path2D(d);g.fillStyle=c;g.fill(q);if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke(q)}};
  if(i===0)fill('M18 -56L-34 14H-4L-22 66L38 -14H8L36 -56Z',yellow);
  if(i===1){fill('M-46 40L16 -14Q6 -48 36 -58L30 -34L46 -22L66 -36Q66 -4 34 4L-24 62Q-52 66 -46 40Z','#f4e3bf')}
  if(i===2){fill('M-150 -30H150V40H-150Z',yellow);g.fillStyle=ink;g.font='bold 50px Impact,sans-serif';g.textAlign='center';g.fillText('KONTROLA',0,24)}
  if(i===3)fill('M-70 -20L-20 -46L0 -14L40 -44L70 -26L30 40L4 10L-34 44Z',k.trim);
  if(i===4)fill('M-76 -20H-52V-36H-28V-10H28V-36H52V-20H76V24H52V40H28V14H-28V40H-52V24H-76Z',k.trim);
  if(i===5){fill('M-8 -52H8V20Q36 16 44 -6L58 8Q44 48 0 54Q-44 48 -58 8L-44 -6Q-36 16 -8 20Z',k.trim)}
  if(i===6){g.fillStyle=paper;g.fillRect(-512,-26,1024,40);g.fillStyle=ink;g.font='bold 40px Impact,sans-serif';g.textAlign='center';g.fillText('EKSPRES',0,9)}
  if(i===7){fill('M-74 -170L0 60L74 -170Z','#fff8e4');fill('M-14 -120H14L10 -92L24 10L0 44L-24 10L-10 -92Z','#c33637');fill('M-74 -170L-104 -90L-70 -86L0 66L-14 90L-120 -60L-110 -170ZM74 -170L104 -90L70 -86L0 66L14 90L120 -60L110 -170Z','#1b4b43');for(let y of [92,130]){g.fillStyle=yellow;g.beginPath();g.arc(-16,y,7,0,7);g.fill()}}
  if(i===8){fill('M-86 -56Q0 -20 86 -56L112 190H-112Z','#fff4e2');for(let n=0;n<13;n++){let x=(n*53)%190-95,y=(n*37)%190-30;g.fillStyle=n%2?'#e8436c':'#f2a516';for(let a=0;a<5;a++){g.beginPath();g.arc(x+Math.cos(a*1.257)*8,y+Math.sin(a*1.257)*8,6,0,7);g.fill()}g.fillStyle='#4f9a4a';g.beginPath();g.arc(x,y,4,0,7);g.fill()}line('M-62 60H62V118Q0 140 -62 118Z',5)}
  if(i===9){for(let s of [-1,1])for(let y=-20;y<130;y+=44){g.fillStyle='#2d3444';g.beginPath();g.arc(s*30,y,8,0,7);g.fill()}line('M0 -70V180',4);fill('M-70 -150Q0 -90 70 -150L78 -112Q0 -52 -78 -112Z',k.trim);fill('M-10 -92L-34 -30L-4 -50L26 -26L12 -92Z',k.trim)}
  if(i===10){for(let n=0;n<9;n++){let h=[34,62,96,54,110,74,92,46,28][n];for(let y=0;y<h;y+=15){g.fillStyle=y>70?'#ff3fa4':y>38?'#ffcf00':'#21d4e8';g.fillRect(-90+n*20,46-y,15,11)}}}
  if(i===11){fill('M-512 -34H512V6H-512Z','#f1efe8',6);g.fillStyle=ink;g.font='bold 44px Impact,sans-serif';g.textAlign='center';g.fillText('ROBOT X',0,3);fill('M-38 34L-12 34L0 52L12 34L38 34L14 68L38 102L12 102L0 84L-12 102L-38 102L-14 68Z',k.trim);line('M-150 -120V170M150 -120V170M-150 -60H-512M150 -60H512',5,'#0008')}
  if(i===OWN){let p='M0 -58';for(let n=1;n<10;n++){let r=n%2?25:58,a=n*Math.PI/5;p+='L'+Math.sin(a)*r+' '+-Math.cos(a)*r}fill(p+'Z',k.trim)}
  g.restore();
  // fałdy materiału
  for(let j=0;j<16;j++){let x=rnd()*1000,y=Y(1.12-rnd()*.17);line(`M${x} ${y}q${20+rnd()*20} ${rnd()*16-8} ${40+rnd()*26} ${rnd()*10}`,3,'#0006')}
  // spodenki i pas
  g.fillStyle=k.pants;g.fillRect(0,Y(.925),1024,448-Y(.925));g.fillStyle=k.trim;g.fillRect(0,Y(.945),1024,26);line(`M0 ${Y(.945)}H1024M0 ${Y(.902)}H1024`,4);
  line(`M512 ${Y(.9)}l-14 40M512 ${Y(.9)}l12 46`,5,paper);
  // głowa: x 0–640, y 448–1024; przód w środku
  let hx=320,hy=448;g.save();g.beginPath();g.rect(0,hy,640,576);g.clip();
  g.fillStyle=k.skin;g.fillRect(0,hy,640,576);
  let photo=i===OWN&&!!own?.face,face=(d,w=4,c='#5b1d1caa')=>{if(photo)return;g.save();g.translate(hx,hy);line(d,w,c);g.restore()};
  if(k.bot){g.fillStyle=k.skin;g.fillRect(0,hy,640,576);line(`M0 ${hy+150}H640M0 ${hy+420}H640M150 ${hy}V${hy+576}M490 ${hy}V${hy+576}`,5,'#2229')}
  g.fillStyle=k.bot?'#0000':'#f2543322';for(let s of [-1,1]){g.beginPath();g.ellipse(hx+s*84,hy+330,46,34,0,0,7);g.fill()}
  if([0,2,7].includes(i))hairs(hx-120,hy+375,240,110,170,10,'#2a171499');
  if(i===4){g.fillStyle='#231917';g.beginPath();g.moveTo(hx-150,hy+300);g.quadraticCurveTo(hx-120,hy+390,hx-70,hy+366);g.quadraticCurveTo(hx,hy+345,hx+70,hy+366);g.quadraticCurveTo(hx+120,hy+390,hx+150,hy+300);g.lineTo(hx+160,hy+480);g.lineTo(hx-160,hy+480);g.fill();face('M56 170l26 34M78 164l14 24',4)}
  if(i===0){hairs(80,hy+170,150,140,120,8,'#c8500e99');hairs(410,hy+170,150,140,120,8,'#c8500e99')}
  if(!k.bot)face('M-52 196q52 -16 104 0M-40 176q40 -12 80 0',4);if(!k.bot)face('M-116 300q-14 20 -4 44M116 300q14 20 4 44M-74 346q-16 20 -12 44M74 346q16 20 12 44',4);
  if(k.girl&&!photo){g.fillStyle='#e2456a55';for(let s of [-1,1]){g.beginPath();g.ellipse(hx+s*82,hy+322,38,22,0,0,7);g.fill()}}
  g.restore();if(photo)ownPaint(g,hx,hy,k);
  // ręce i nogi: białe tło mnożone przez kolor, tylko kreski
  if(k.bot)for(let y=660;y<1010;y+=62)line(`M640 ${y}H1024`,5,'#2228');
  if(!k.girl&&!k.bot&&i!==9){hairs(650,740,170,190,i===7?0:130,12);hairs(840,760,150,200,120,12)}
  line('M660 600q40 26 80 4M700 560q50 20 90 0',4,'#0003');
  if(i===2||i===4||i===5){g.save();g.translate(736,640);g.strokeStyle='#1c4a7acc';g.lineWidth=6;g.stroke(new Path2D(i===5?'M0 -40V34M-26 14Q0 50 26 14M-14 -24H14':'M-30 -10Q0 -50 30 -10Q10 40 -30 -10M-44 30H44'));g.restore()}
 })
}

function buildBody(i){
 let k=looks[i],M=new Mold(true),hy=.86;
 let RT=[0,0,1,448/1024],RH=[0,448/1024,640/1024,576/1024],RA=[640/1024,448/1024,190/1024,576/1024],RL=[834/1024,448/1024,160/1024,576/1024];
 // tułów
 let f=k.girl,R=[[.745,.09,.085,0],[.79,.155,.125,-.005],[.86,.172*(f?1.06:1),.135,-.01],[.93,.155*lerp(1,k.bw,.7),.118*lerp(1,k.bw,.6),k.bz*.6],[1.0,.146*k.bw,.112*k.bw,k.bz],[1.08,.150*lerp(k.bw,k.cw,.35),.115*lerp(k.bw,k.cw,.35),k.bz*.85],[1.17,.168*k.cw,.128*lerp(k.cw,1,.3),k.bz*.4+(f?.018:.006)],[1.26,.19*k.cw,.138*lerp(k.cw,1,.3),f?.026:.012],[1.34,.185*k.cw,.118*lerp(k.cw,1,.3),0],[1.395,.145*k.cw,.092*k.cw,-.008],[1.43,.085*lerp(k.cw,1,.4),.08*lerp(k.cw,1,.4),-.004],[1.5,.066*lerp(k.cw,1,.3),.068*lerp(k.cw,1,.3),.012],[1.58,.062*lerp(k.cw,1,.3),.064,.02]];
 let ring=v=>{let y=lerp(1.58,.745,v),n=R.findIndex(r=>r[0]>=y);if(n<=0)n=1;let a=R[n-1],b=R[n],t=smooth(a[0],b[0],y);return [y,lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)]};
 let tw=(u,v,q)=>{
  let y=q.y,h=1-smooth(.86,.99,y),c=smooth(1.02,1.18,y),hd=smooth(1.46,1.56,y),s=Math.max(0,1-h-c),out=[[BI.hips,h],[BI.spine,s],[BI.chest,c*(1-hd)],[BI.head,hd]];
  if(k.bz>.02&&q.z>0){let b=Math.exp(-Math.pow((y-1.01)/.09,2))*sat(q.z/.15)*.85;out=[[BI.hips,h*(1-b)],[BI.spine,s*(1-b)],[BI.chest,c*(1-b)],[BI.belly,b]]}
  return out.sort((a,b)=>b[1]-a[1])};
 M.grid(26,34,(u,v)=>{let [y,rx,rz,oz]=ring(v),t=(u-.5)*Math.PI*2,s=Math.sin(t),c=Math.cos(t);return V3(Math.sign(s)*Math.pow(Math.abs(s),.88)*rx,y,Math.sign(c)*Math.pow(Math.abs(c),.88)*rz+oz)},{b:tw,rect:null,c:'#fff'});
 // współrzędne tekstury tułowia zależą od wysokości
 for(let n=0;n<27*35;n++){let y=M.p[n*3+1];M.uv[n*2]=(n%27)/26;M.uv[n*2+1]=1-sat((1.47-y)/.73)*(446/1024)-.001}

 // ręce
 for(let s=0;s<2;s++){
  let sg=s?-1:1,L1=D.arm,L2=D.fore,T=L1+L2,up=BI['arm'+s],fo=BI['fore'+s],ha=BI['hand'+s],a=k.a;
  let rest=mat(sg*k.sw,1.36,0,0,0,sg*D.arma);
  let prof=[[-.05,.02],[-.03,.055],[.03,.075],[.12,.066],[.2,.056],[.285,.046],[.34,.054],[.42,.046],[.555,.032]];
  let rad=y=>{let n=prof.findIndex(r=>r[0]>=y);if(n<=0)return prof[0][1]*a;return lerp(prof[n-1][1],prof[n][1],smooth(prof[n-1][0],prof[n][0],y))*lerp(1,a,.95)};
  let slv=k.sleeve||0;
  M.grid(14,24,(u,v)=>{let y=lerp(-.05,T,v),r=rad(y)*(slv&&y<slv*T?1.14:1),t=(u-.5)*Math.PI*2;return V3(Math.sin(t)*r,-y,Math.cos(t)*r*1.05+(y>.06&&y<.24?.008*a:0))},{
   m:rest,rect:RA,b:(u,v)=>{let y=lerp(-.05,T,v),w=smooth(L1-.05,L1+.05,y);return [[up,1-w],[fo,w]]},c:(u,v)=>{let y=lerp(-.05,T,v)/T;return y<slv?(i===5&&Math.floor(y*18)%2?k.trim:k.cloth):y<slv+.03&&slv?k.trim:k.skin}});
  // rękawica z odkrytymi palcami
  let hm=rest.clone().multiply(mat(0,-T,0)),g=k.glove,big=lerp(1,a,.35)*(f?.92:1.05);
  let o=(c,e={})=>Object.assign({m:hm,b:ha,c},e),z=n=>n*big;
  M.blob(0,z(-.0),0,z(.052),z(.045),z(.055),o(g,{e:.6}));M.blob(0,z(.006),0,z(.056),z(.014),z(.059),o(ink,{e:.5,ow:.3}));
  M.blob(0,z(-.085),z(.004),z(.07),z(.066),z(.078),o(g,{e:.72,nu:14,nv:10}));
  for(let n=0;n<4;n++)M.blob(z(.0),z(-.135+(n===0||n===3?.008:0)),z(-.05+n*.034),z(.046),z(.032),z(.0185),o(k.skin,{e:.8,nu:9,nv:6,ow:.8}));
  M.blob(z(-sg*.055),z(-.098),z(.04),z(.024),z(.045),z(.024),o(k.skin,{r:[.7,0,sg*.4],ow:.8}));
  M.blob(z(sg*.055),z(-.075),0,z(.02),z(.036),z(.05),o(k.trim,{e:.6,ow:.3}))
 }
 // nogi i buty
 for(let s=0;s<2;s++){
  let sg=s?-1:1,T=D.thigh+D.shin,th=BI['thigh'+s],sh=BI['shin'+s],ft=BI['foot'+s],l=k.l,rest=mat(sg*.092,.845,0),long=[3,6,7,2,8,9,10,11].includes(i);
  let prof=[[-.05,.07],[.03,.094],[.14,.09],[.28,.072],[.4,.056],[.47,.062],[.55,.062],[.68,.043],[.8,.038]],rad=y=>{let n=Math.max(1,prof.findIndex(r=>r[0]>=y));return lerp(prof[n-1][1],prof[n][1],smooth(prof[n-1][0],prof[n][0],y))*l};
  let cut=long?.74:.33;
  M.grid(14,26,(u,v)=>{let y=lerp(-.05,T,v),r=rad(y)+(y<cut?(long?.008:.012+.026*smooth(.05,cut,y)):0),t=(u-.5)*Math.PI*2;return V3(Math.sin(t)*r,-y,Math.cos(t)*r+(y>.45&&y<.7?-.012:0))},{m:rest,rect:RL,
   b:(u,v)=>{let y=lerp(-.05,T,v),h=.75*(1-smooth(-.02,.1,y)),w=smooth(D.thigh-.06,D.thigh+.06,y);return [[th,(1-h)*(1-w)],[BI.hips,h],[sh,w]].sort((a,b)=>b[1]-a[1])},
   c:(u,v)=>{let y=lerp(-.05,T,v);if(y<cut)return Math.abs(u-(s?.25:.75))<.045||y>cut-.03?k.trim:k.pants;return y>.7&&!long?paper:k.skin}});
  let fm=rest.clone().multiply(mat(0,-T,0)),o=(c,e={})=>Object.assign({m:fm,b:ft,c},e);
  M.blob(0,-.005,-.005,.052,.055,.056,o('#22242f',{e:.7}));
  M.blob(0,-.032,.058,.06,.047,.128,o('#262838',{e:.72,nu:14,bend:q=>{if(q.z>0)q.y-=q.z*.16}}));
  M.blob(0,-.066,.058,.066,.018,.138,o(paper,{e:.55,nu:14}));
  for(let n=0;n<3;n++)M.blob(0,.012-n*.012,.045+n*.032,.036,.007,.009,o(k.trim,{ow:0,nu:7,nv:4}))
 }
 buildHead(M,i,k,RH);return M
}
const HC=[0,1.70,.03]; // środek głowy w pozycji spoczynkowej
function buildHead(M,i,k,RH){
 let [W,H,Z,J]=k.head,hb=BI.head,[X0,Y0,Z0]=HC,ph=i===OWN&&!!own?.face;
 let surf=(u,v)=>{ // u: 0.5 przód, v: 0 czubek
  let t=(u-.5)*Math.PI*2,p=v*Math.PI,s=Math.pow(Math.max(0,Math.sin(p)),.86),y=Math.cos(p),low=sat(-y),x=Math.sin(t)*s*W,z=Math.cos(t)*s*Z,c=Math.max(0,Math.cos(t));
  x*=lerp(1,J,smooth(.1,.75,low));z*=lerp(1,.9,low);z+=c*low*.03*(k.girl?.6:1.3);
  if(v===0||v===1){x=0;z=v?.03:0}
  let q=V3(X0+x,Y0+y*H*(y<0?1.02:1),Z0+z);if(ph&&v>0&&v<1)ownBump(q,H);return q};
 M.grid(ph?56:28,ph?40:20,surf,{b:hb,rect:RH});
 let o=(c,e={})=>Object.assign({b:hb,c},e),S=1,front=(y)=>Z0+Z*Math.sqrt(Math.max(.2,1-y*y/(H*H)));
 // uszy
 for(let s of [-1,1]){M.blob(s*(W+.012),Y0-.02,Z0-.03,.03,.055,.042,o(k.skin,{r:[0,s*.5,s*-.2]}));M.blob(s*(W+.03),Y0-.02,Z0-.018,.012,.032,.022,o('#c4563f',{ow:0}));if(k.girl||i===2||i===4)M.blob(s*(W+.02),Y0-.085,Z0-.02,.013,.016,.013,o(yellow))}
 // oczy, źrenice, powieki, brwi
 let ey=Y0+.03,ex=k.girl?.066:.07,ez=Z0+Z*.80,er=i===7?.05:k.girl?.058:.062;
 if(!ph)for(let s=0;s<2;s++){
  let g=s?-1:1,big=s?1:1.08;
  if(i!==7&&!k.bot){
  M.blob(g*ex,ey,ez,er*big,er*1.08*big,er*.8,o('#fffaf0',{ow:.8,nu:14,nv:10}));
  M.blob(g*(ex-.012),ey-.004,ez+er*.78,.017,.021,.011,o(ink,{b:BI.pup,ow:0,nu:9,nv:6}));M.blob(g*(ex-.012)+.006,ey+.005,ez+er*.78+.010,.005,.006,.003,o('#fff',{b:BI.pup,ow:0,nu:6,nv:4}))
  // górna powieka
  M.grid(12,6,(u,v)=>{let t=(u-.5)*Math.PI*1.25,p=v*Math.PI*.36,r=er*1.13*big;return V3(g*ex+Math.sin(t)*Math.sin(p)*r,ey+Math.cos(p)*r*1.06,ez+Math.cos(t)*Math.sin(p)*r*.86)},{b:BI['lid'+s],c:k.girl?'#c25a9a':k.skin,ow:.7});
  if(k.girl)for(let n=0;n<3;n++)M.blob(g*(ex+.03+n*.012),ey+.035+n*.004,ez+.035-n*.008,.004,.016,.004,o(ink,{r:[.3,0,-g*(.6+n*.3)],ow:0,nu:5,nv:3}))
  }
  let bw=k.girl?.5:i===5?1.25:1,bz=ez+er*.62;
  for(let n=0;n<5;n++)M.blob(g*(.022+n*.021),ey+.078+Math.sin(n/4*3)*.01,bz+.012-n*.006,.018,.014*bw,.016,o(k.brow,{b:BI['brow'+s],ow:.6,nu:7,nv:5,r:[0,0,g*(.5+n*.12)]}))
 }
 if(i===7){for(let g of [-1,1]){M.blob(g*.068,ey,ez+.028,.062,.043,.024,o('#142433',{e:.6,nu:14,r:[0,g*.22,0]}));M.blob(g*.058-.012,ey+.014,ez+.052,.022,.006,.004,o('#9fd4e8',{ow:0,r:[0,0,.6]}));M.blob(g*.15,ey+.008,Z0+.07,.006,.007,.1,o(ink,{ow:0}))}M.blob(0,ey+.005,ez+.03,.02,.008,.01,o(ink,{ow:0}))}
 if(i===11){ // wizjer z oczami LED
  M.blob(0,ey,Z0+Z*.72,W*.92,.07,.09,o('#0b0d12',{e:.5,nu:18,nv:8}));for(let g of [-1,1]){M.blob(g*.062,ey,Z0+Z*.72+.088,.034,.034,.012,o('#ff7a33',{b:BI.pup,ow:0,nu:12}));M.blob(g*.062,ey,Z0+Z*.72+.096,.016,.016,.010,o('#fff2d8',{b:BI.pup,ow:0,nu:9,nv:6}))}
  for(let s of [-1,1])M.blob(s*(W+.03),Y0-.01,Z0-.01,.03,.07,.07,o(k.trim,{e:.6}))}
 if(i===8)for(let g of [-1,1])for(let n=0;n<20;n++){let a=n/20*Math.PI*2;M.blob(g*.074+Math.cos(a)*.07,ey-.004+Math.sin(a)*.066,ez+.052-Math.abs(Math.cos(a))*.004,.0125,.0125,.008,o('#c8285a',{ow:.35,nu:6,nv:4}))}
 // nos
 let [nw,nh,nl,nc,nt]=k.nose,nz=front(-.045)-.012;
 if(!ph)M.blob(0,Y0-.045,nz+nl*.5,nw,nh,nl*.72,o(nc,{r:[-nt,0,0],nu:14,nv:10,bend:i===0?q=>{let t=sat((q.z+nl*.6)/(nl*1.3));q.x*=1.15-.75*t;q.y*=1.15-.75*t}:q=>{let t=sat((q.z+nl*.5)/nl);q.x*=.75+.35*t}}));
 if(i===0)M.blob(0,Y0-.005,nz+nl*.4,.05,.014,.05,o('#f3d488',{r:[.5,0,0],ow:.7}));
 if(i===1||i===5)M.blob(-.02,Y0-.02,nz+nl*.85,.012,.009,.01,o('#ffd9cc',{ow:0}));
 // usta z zębami
 let my=Y0-H*.60,mz=front(-H*.60)+.012*J+(k.girl?-.012:.0),mw=k.girl?.045:.07;
 if(!k.bot&&!ph){M.blob(0,my,mz,mw,.03,.026,o(k.girl?'#a72145':'#5c1622',{b:BI.mouth,nu:14,ow:.8,e:.8}));
 for(let n=0;n<4;n++)if(!(i===0&&n===2)&&!(i===8&&n===1))M.blob((n-1.5)*mw*.42,my+.006,mz+.019,mw*.2,.013,.012,o(n===1&&i===4?yellow:'#fff3cf',{b:BI.mouth,ow:.35,e:.5,nu:7,nv:5}))}
 // włosy i nakrycia głowy
 let h=k.hair,ball=(x,y,z,r,c=h,b=hb,e={})=>M.blob(X0+x,Y0+y,Z0+z,r*(e.sx||1),r*(e.sy||1),r*(e.sz||1),o(c,Object.assign({b},e)));
 if(i===OWN)ownHair(M,k,o,ball,hb);
 if(i===0){ // rude loki
  for(let n=0;n<54;n++){let t=n/53,a=t*3.0-.5,row=(n%3-1),r=.058+.02*Math.sin(n*2.7);ball(row*.072+Math.sin(n*5)*.014,Math.cos(a)*(H+.045)+.012,.05-Math.sin(a)*(Z+.05)+.06*(1-t),r,n%4===1?'#ff8b2b':h,t>.62?BI.hair1:hb,{nu:9,nv:7})}
  for(let n=0;n<10;n++)ball((n%2?-1:1)*(.075+n*.004),-.13-n*.012,-Z*.8-.02,.05,n%3?h:'#ff8b2b',BI.hair1,{nu:9,nv:7})
 }
 if(i===1){ // łysina z bokami i wielkie wąsy
  for(let s of [-1,1])for(let n=0;n<9;n++){let a=n/8;ball(s*(W*(1-.55*a*a)+.004),.055-Math.sin(n*2.1)*.035-(n%2)*.06,-.03-a*.17,.04,h,hb,{nu:8,nv:6,sy:1.15})}
  for(let s of [-1,1])for(let n=0;n<6;n++)M.blob(s*(.018+n*.022),Y0-.098-n*n*.0038,front(-.1)+.034-n*.007,.026,.042-n*.002,.026,o(n%2?h:'#6b4128',{b:hb,r:[.1,0,s*(.35+n*.1)],nu:8,nv:6}));
  ball(.05,H*.86,.09,.022,'#ffe0cb',hb,{ow:0,sy:.3})
 }
 if(i===2||i===5||i===6){ // czapki
  let c=[0,0,'#9953ba',0,0,'#28456b','#ff7125'][i],t=[0,0,'#f2b918',0,0,'#fff4d8',yellow][i];
  M.grid(22,8,(u,v)=>{let a=u*Math.PI*2,p=v*1.42,s=Math.sin(p),b=(i===6?1.09:1.13)+(i!==6?.12*Math.sin(v*3.1):0);return V3(-Math.cos(a)*s*W*b,Y0+.052+Math.cos(p)*(H*(i===6?.82:.84))+(i!==6?.03*Math.sin(a)*s:0),Z0+Math.sin(a)*s*Z*b)},{c,b:hb});
  M.blob(0,Y0+.075,Z0,W*1.13,.026,Z*1.13,o(t,{nu:22,e:.9}));
  M.blob(0,Y0+.066,Z0+Z*1.2,W*.86,.012,.085,o(i===6?yellow:'#241c2c',{r:[.22,0,0],nu:16}));
  if(i!==6)M.blob(0,Y0+.125,Z0+Z*1.06,.03,.034,.014,o(yellow));else M.blob(0,Y0+.14,Z0+Z*1.0,.045,.03,.012,o(paper,{r:[-.5,0,0]}))
  if(i===2)for(let n=0;n<7;n++){let a=(n-3)*.26;M.blob(Math.sin(a)*.09,Y0-H*.95+Math.abs(a)*.045,Z0+Z*.86*Math.cos(a),.027,.036,.026,o(h,{nu:7,nv:5}))}
  if(i===2||i===5)for(let s of [-1,1])for(let n=0;n<4;n++)ball(s*W*.95,.01-n*.02,-.03-n*.045,.035,h,hb,{nu:7,nv:5})
  if(i===5){for(let r=0;r<2;r++)for(let n=0;n<13;n++){let a=(n-6)*.235;M.blob(Math.sin(a)*(W*1.0-r*.02),Y0-.11-(1-Math.abs(a)/1.6)*(.085+r*.05),Z0+Z*(1.0-r*.03)*Math.cos(a)-.0,.034,.05,.034,o(n%2?h:'#f6f2e4',{nu:8,nv:6}))}for(let s of [-1,1])for(let n=0;n<4;n++)M.blob(s*(.018+n*.023),Y0-.092-n*.006,front(-.09)+.03-n*.008,.023,.026,.023,o('#fffaf0',{r:[0,0,s*.7],nu:8,nv:6}))}
  if(i===6){for(let n=0;n<7;n++)ball(0,-.0-n*.062,-Z-.03,.045-n*.002,n%2?h:'#5a3642',n<3?BI.hair1:BI.hair2,{nu:9,nv:6});ball(0,-.44,-Z-.03,.03,'#e03764',BI.hair2)}
 }
 if(i===3){ // długi kucyk
  M.grid(20,9,(u,v)=>{let a=u*Math.PI*2,s=Math.sin(v*1.75),b=1.1,f=Math.sin(a)>.2?.55:1;return V3(-Math.cos(a)*s*W*b,Y0+.012+Math.cos(v*1.75*(Math.sin(a)>0?lerp(1,.62,Math.sin(a)):1.12))*H*1.09,Z0+Math.sin(a)*Math.sin(v*1.75*(Math.sin(a)>0?lerp(1,.62,Math.sin(a)):1.12))*Z*b-.012)},{c:(u,v)=>Math.floor(u*20)%5===2?'#a5387b':h,b:hb});
  ball(0,.13,-Z-.02,.05,k.trim,hb);for(let n=0;n<9;n++)ball(Math.sin(n)*.01,.1-n*.062,-Z-.075-Math.sin(n*.35)*.03,.06-Math.abs(n-3)*.005,n%3===1?'#a5387b':h,n<4?BI.hair1:BI.hair2,{nu:9,nv:7})
 }
 if(i===7){ // zaczes na żel i kitka
  M.grid(20,9,(u,v)=>{let a=u*Math.PI*2,fr=Math.max(0,Math.sin(a)),p=v*lerp(1.95,.95,fr),s=Math.sin(p);return V3(-Math.cos(a)*s*W*1.07,Y0+.018+Math.cos(p)*H*1.1+(fr*v*.03),Z0+Math.sin(a)*s*Z*1.09-.008)},{c:(u,v)=>Math.floor(u*20)%4===1?'#565365':h,b:hb});
  ball(0,.02,-Z-.04,.045,h,BI.hair1);ball(0,-.03,-Z-.07,.032,h,BI.hair1)
 }
 if(i===8){ // siwy kok i chusta
  M.grid(20,9,(u,v)=>{let a=u*Math.PI*2,fr=Math.max(0,Math.sin(a)),p=v*lerp(1.9,.98,fr),s=Math.sin(p);return V3(-Math.cos(a)*s*W*1.12,Y0+.018+Math.cos(p)*H*1.12,Z0+Math.sin(a)*s*Z*1.12-.008)},{c:(u,v)=>v>.78?'#ffe08a':Math.floor(u*20)%5===2?'#ff7b9c':'#d8365e',b:hb});
  for(let n=0;n<9;n++){let a=(n-4)*.3;ball(Math.sin(a)*W*.95,H*.62+Math.cos(a)*.03,Math.cos(a)*Z*.98-.01,.036,n%2?h:'#fbf8ff',hb,{nu:8,nv:6})}
  ball(0,.14,-Z-.05,.095,h,BI.hair1,{nu:14,nv:10});ball(0,.14,-Z-.09,.055,'#cfc9dd',BI.hair1);for(let s of [-1,1])M.blob(X0+s*.05,Y0-H-.02,Z0+Z*.55,.05,.024,.02,o('#d8365e',{r:[0,0,s*.5]}))
 }
 if(i===9){ // czapka kucharska, wąsik i bródka
  M.grid(22,3,(u,v)=>{let a=u*Math.PI*2;return V3(-Math.cos(a)*W*1.07,Y0+lerp(.25,.085,v)+.012*Math.sin(a),Z0+Math.sin(a)*Z*1.07)},{c:'#ffffff',b:hb});
  for(let n=0;n<8;n++){let a=n*.785;ball(Math.cos(a)*.115,.32+(n%2)*.012,Math.sin(a)*.11,.098,n%2?'#ffffff':'#f0ece0',hb,{nu:11,nv:8})}ball(0,.37,0,.13,'#ffffff',hb,{nu:12,nv:8});
  for(let s of [-1,1]){for(let n=0;n<4;n++)ball(s*W*.97,.03-n*.03,-.02-n*.03,.036,h,hb,{nu:7,nv:5});for(let n=0;n<5;n++)M.blob(s*(.014+n*.02),Y0-.092+Math.pow(n/4,2)*.05,front(-.09)+.03-n*.006,.019,.017-n*.0022,.018,o(h,{nu:8,nv:5}))}
  for(let n=0;n<3;n++)M.blob(0,Y0-H*.93-n*.028,Z0+Z*.86+.01,.034-n*.008,.03,.028,o(h,{nu:8,nv:5}))
 }
 if(i===10){ // różowy bob i słuchawki
  M.grid(22,10,(u,v)=>{let a=u*Math.PI*2,fr=Math.max(0,Math.sin(a)),p=v*lerp(2.15,.92,smooth(.1,.75,fr)),s=Math.pow(Math.sin(Math.min(p,1.62)),.9);return V3(-Math.cos(a)*s*W*1.16,Y0+.016+Math.cos(p)*H*1.12,Z0+Math.sin(a)*s*Z*1.14-.012)},{c:(u,v)=>Math.floor(u*22)%6===2?'#ff8fd0':v>.86?'#7a2fe0':h,b:hb});
  for(let n=0;n<27;n++){let a=(n-13)/13*1.5;ball(Math.sin(a)*(W+.045),.03+Math.cos(a)*(H+.04),-.01,.021,'#35324e',hb,{nu:7,nv:5,sz:1.7,ow:.7})}
  for(let s of [-1,1]){M.blob(s*(W+.05),Y0-.005,Z0-.01,.042,.082,.078,o('#21d4e8',{e:.75}));M.blob(s*(W+.088),Y0-.005,Z0-.01,.014,.05,.048,o('#fff4d8',{ow:.4}))}
 }
 if(i===11){ // antena i osłona karku
  M.blob(0,Y0+H*.96,Z0-.01,.12,.03,.11,o(k.trim,{e:.6}));for(let n=0;n<5;n++)M.blob(.07,Y0+H+.03+n*.035,Z0-.03,.012,.02,.012,o('#5c646e',{ow:.5,nu:6,nv:4}));M.blob(.07,Y0+H+.215,Z0-.03,.032,.032,.032,o('#ff7a33',{nu:10}));
  for(let n=0;n<5;n++)M.blob((n-2)*.036,Y0-H*.6,Z0+Z*.9,.012,.03,.012,o(n%2?k.trim:'#0b0d12',{ow:.3,e:.6,nu:6,nv:5}))
 }
 if(i===4){M.blob(.055,Y0+H*.8,Z0+.09,.03,.008,.03,o('#d9977a',{ow:0,r:[.6,0,-.3]}));for(let n=0;n<9;n++){let a=(n-4)*.24;M.blob(Math.sin(a)*W*.92,Y0-H*.92+Math.abs(a)*.05,Z0+Z*.8*Math.cos(a)+.012,.034,.036,.034,o(h,{nu:7,nv:5}))}}
}

const modelCache=[];
class Model{
 constructor(i){
  this.id=i;this.look=looks[i];let g=buildBody(i).build();
  this.root=new THREE.Group();this.tumble=new THREE.Group();this.root.add(this.tumble);
  this.bones=BN.map(n=>{let b=new THREE.Bone();b.name=n;return b});let b=this.b=Object.fromEntries(BN.map((n,j)=>[n,this.bones[j]])),k=this.look;
  for(let n of BN)(['mouth','lid0','lid1','brow0','brow1','pup'].includes(n)?b.head:this.tumble).add(b[n]);
  let set=(n,x,y,z,rz=0)=>{b[n].position.set(x,y,z);b[n].rotation.set(0,0,rz)};
  set('hips',0,.86,0);set('spine',0,1,0);set('chest',0,1.14,0);set('head',0,1.5,0);set('belly',0,1,0);
  for(let s=0;s<2;s++){let g=s?-1:1,a=D.arma,dx=Math.sin(a)*g,dy=-Math.cos(a);set('arm'+s,g*k.sw,1.36,0,g*a);set('fore'+s,g*k.sw+dx*D.arm,1.36+dy*D.arm,0,g*a);set('hand'+s,g*k.sw+dx*(D.arm+D.fore),1.36+dy*(D.arm+D.fore),0,g*a);
   set('thigh'+s,g*.092,.845,0);set('shin'+s,g*.092,.845-D.thigh,0);set('foot'+s,g*.092,.045,0)}
  let H=k.head,ey=HC[1]+.03-1.5,ez=HC[2]+H[2]*.8,ex=k.girl?.066:.07;
  this.hair0=V3(0,HC[1]+(i===3?.12:0),HC[2]-H[2]-.02);
  b.hair1.position.copy(this.hair0);b.hair2.position.copy(this.hair0).y-=.2;
  set('mouth',0,HC[1]-H[1]*.6-1.5,HC[2]+H[2]*.75);set('lid0',ex,ey,ez);set('lid1',-ex,ey,ez);set('brow0',ex,ey+.07,ez);set('brow1',-ex,ey+.07,ez);set('pup',0,ey,ez);
  this.root.updateMatrixWorld(true);let sk=new THREE.Skeleton(this.bones);
  this.mat=toon({map:skinTexture(i)},'#a9dcff',i===OWN?.16:.5);
  this.mesh=new THREE.SkinnedMesh(g,this.mat);this.inkMesh=new THREE.SkinnedMesh(g,outline(.0125));
  for(let m of [this.mesh,this.inkMesh]){m.frustumCulled=false;this.root.add(m);m.bind(sk,new THREE.Matrix4())}
  this.mesh.castShadow=true;this.anim=new Animator(this)
 }
}
// zmiana stroju: nowy model przy następnym użyciu
function dress(i,n){Object.assign(looks[i],baseLooks[i],skins[n]||{});let m=modelCache[i];if(m){m.root.parent?.remove(m.root);m.mesh.geometry.dispose();m.mat.map.dispose();modelCache[i]=null}}
function model(i){return modelCache[i]||(modelCache[i]=new Model(i))}
