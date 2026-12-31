'use strict';
// Kamera, efekty, przedmioty, portrety i animowane zakończenia.
const stageEl=document.querySelector('#arena');
let R3=null,world=null,worlds={},cam=null,quality=1;
function initGL(){
 try{R3=new THREE.WebGLRenderer({canvas:stageEl,antialias:true,powerPreference:'high-performance',alpha:false})}catch(e){return false}
 R3.toneMapping=THREE.NoToneMapping;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFShadowMap;cam=new THREE.PerspectiveCamera(36,16/9,.1,400);
 quality=Math.min(window.devicePixelRatio||1,1.75);size();window.addEventListener('resize',size);return true
}
function size(){if(!R3)return;let w=stageEl.clientWidth||1280,h=stageEl.clientHeight||720;R3.setPixelRatio(quality);R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
// Automatyczna jakość: gdy klatki są za długie, spada rozdzielczość, a sterowanie zostaje płynne.
// Gdy mniejsza rozdzielczość nic nie daje (np. telefon w trybie oszczędzania ma stałe 30 kl./s), wraca ostry obraz, a znikają cienie i kontury widowni.
let fAcc=0,fN=0,noShadow=false,lite=false;const gov={base:0,q:1,steps:0,hold:0};
function lighten(){
 if(!noShadow){noShadow=true;for(let w of Object.values(worlds))w.key.castShadow=false;return true}
 if(!lite){lite=true;for(let o of crowdLines)o.visible=false;return true}return false
}
function governor(ms){
 if(ms>200)return;fAcc+=ms;if(++fN<45)return;let a=fAcc/fN;fAcc=fN=0;
 if(gov.hold>0){gov.hold--;return}if(a<=20.5){gov.steps=0;return}
 if(!gov.steps){gov.base=a;gov.q=quality}
 if(gov.steps>1&&a>gov.base*.93){quality=gov.q;size();gov.steps=0;gov.hold=lighten()?1:1e9;return}
 if(quality>.6){quality=Math.max(.6,quality*.84);size();gov.steps++;if(quality<.9)lighten()}else if(!lighten())gov.hold=1e9
}
function useWorld(k){
 if(!worlds[k]){let w=worlds[k]=k==='bar'?buildBar():buildCage();w.key.castShadow=!noShadow;w.key.shadow.mapSize.set(1024,1024);let c=w.key.shadow.camera;c.left=c.bottom=-3.4;c.right=c.top=3.4;c.near=1;c.far=16;w.key.shadow.bias=-.002;w.fx=new Effects(w.scene);w.props=new THREE.Group();w.scene.add(w.props)}
 world=worlds[k];return world
}
class Effects{
 constructor(S){
  this.n=150;this.i=0;let g=new THREE.IcosahedronGeometry(1,0);this.mesh=new THREE.InstancedMesh(g,basic({color:'#fff'}),this.n);this.mesh.frustumCulled=false;this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(this.mesh);this.ps=[...Array(this.n)].map(()=>({t:0,p:V3(),v:V3()}));for(let i=0;i<this.n;i++)this.mesh.setColorAt(i,new THREE.Color('#fff'));
  let st=canvasTex(256,256,g=>{g.translate(128,128);for(let [k,c] of [[124,ink],[108,'#ffcf00'],[68,'#fff8dd']]){g.beginPath();for(let i=0;i<22;i++){let a=i*Math.PI/11,r=i%2?k*.5:k*(.82+.18*Math.sin(i*5));g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle=c;g.fill()}});
  this.stars=[...Array(5)].map(()=>{let s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthTest:false,fog:false}));s.visible=false;s.renderOrder=8;S.add(s);s.t=0;return s});this.si=0;
  this.rings=[...Array(5)].map(()=>{let m=new THREE.Mesh(new THREE.RingGeometry(.82,1,36),basic({color:'#fff',transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;S.add(m);m.t=0;return m});this.ri=0;
  // komiksowe obłoki dymu z konturem
  let ct=canvasTex(128,128,g=>{let L=[[64,70,34],[36,78,22],[92,78,23],[48,50,24],[80,48,22]];g.fillStyle=ink;for(let [x,y,r] of L){g.beginPath();g.arc(x,y,r+7,0,7);g.fill()}g.fillStyle='#b9cbd6';for(let [x,y,r] of L){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#fffdf2';for(let [x,y,r] of L){g.beginPath();g.arc(x-4,y-6,r*.8,0,7);g.fill()}});
  this.clouds=[...Array(16)].map(()=>{let s=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false}));s.visible=false;s.renderOrder=6;S.add(s);s.t=0;s.v=V3();return s});this.ci=0;
  // gwiazdki krążące nad ogłuszonym
  let dt=canvasTex(64,64,g=>{g.translate(32,33);for(let [k,c] of [[30,ink],[21,'#ffcf00']]){g.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?k*.5:k;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle=c;g.fill()}});
  this.diz=[0,1].map(()=>({on:0,s:[0,1,2].map(()=>{let s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt,transparent:true,depthTest:false,fog:false}));s.visible=false;s.renderOrder=7;S.add(s);return s})}));
  // cień zastępczy, gdy prawdziwe cienie są wyłączone
  this.blobs=[0,1].map(()=>{let g=new THREE.CircleGeometry(.42,20);g.rotateX(-Math.PI/2);let m=new THREE.Mesh(g,basic({color:'#0b1826',transparent:true,opacity:.38,depthWrite:false,fog:false}));m.position.y=.012;m.visible=false;S.add(m);return m});
  // smugi za pięścią i stopą
  this.trails=[0,1].map(()=>{let N=14,g=new THREE.BufferGeometry(),p=new Float32Array(N*6),c=new Float32Array(N*8);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,4));let ix=[];for(let i=0;i<N-1;i++){let a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);let m=new THREE.Mesh(g,basic({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;S.add(m);return {m,N,pts:[],on:0}});
 }
 puff(pos,n,color,sp=2.4,up=1.4,size=.03,life=.5){for(let i=0;i<n;i++){let q=this.ps[this.i];q.t=q.T=life*(.6+Math.random()*.7);q.p.copy(pos);q.s=size*(.6+Math.random()*.9);q.g=9;let a=Math.random()*6.283,u=Math.random();q.v.set(Math.cos(a)*sp*u,up*(.3+Math.random()),Math.sin(a)*sp*u);this.mesh.setColorAt(this.i,new THREE.Color(Array.isArray(color)?color[i%color.length]:color));this.i=(this.i+1)%this.n}this.mesh.instanceColor.needsUpdate=true}
 dust(x,z,n=7){this.puff(V3(x,.05,z),n,['#cfe0e6','#9fbccb'],1.5,.5,.05,.42)}
 star(pos,s,c='#ffffff'){let q=this.stars[this.si++%5];q.position.copy(pos);q.t=.17;q.s=s;q.material.color.set(c);q.material.rotation=Math.random()*6;q.visible=true}
 cloud(pos,size=.5,life=.5,vx=0,vz=0){let q=this.clouds[this.ci++%this.clouds.length];q.position.copy(pos);q.v.set(vx,.55,vz);q.s=size*(.85+Math.random()*.3);q.t=q.T=life;q.material.rotation=Math.random()*6.28;q.visible=true}
 dizzy(k,head,on){let d=this.diz[k];d.on=on?Math.min(1,d.on+.12):Math.max(0,d.on-.1);d.s.forEach((s,i)=>{s.visible=d.on>0;if(d.on){let a=uTime.value*6.5+i*2.094+k;s.position.set(head.x+Math.cos(a)*.3,head.y+.27+Math.sin(a*2)*.03,head.z+Math.sin(a)*.3);s.scale.setScalar(.17*d.on*(1+.25*Math.sin(a)));s.material.rotation=a*.6}})}
 ring(pos,s,flat=false,c='#fff'){let q=this.rings[this.ri++%5];q.position.copy(pos);if(flat)q.rotation.set(-Math.PI/2,0,0);else q.quaternion.copy(cam.quaternion);q.t=.3;q.s=s;q.material.color.set(c);q.visible=true}
 trail(k,pos,on,color,w=.09){let T=this.trails[k];if(on)T.pts.unshift([pos.x,pos.y,pos.z,color,w]);else T.pts.pop();if(T.pts.length>T.N)T.pts.length=T.N;if(!on)T.pts.pop()}
 update(dt){
  let M=new THREE.Matrix4(),f=this.floor||0;this.ps.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.03){q.p.y=.03;q.v.y*=-.4;q.v.x*=.7;q.v.z*=.7}}let s=q.t>0?q.s*Math.min(1,q.t/q.T*2):0;M.makeScale(s,s,s);M.setPosition(q.p);this.mesh.setMatrixAt(i,M)});this.mesh.instanceMatrix.needsUpdate=true;
  for(let s of this.stars)if(s.visible){s.t-=dt;let u=1-s.t/.17;s.scale.setScalar(s.s*(.55+.6*Math.sqrt(sat(u))));s.material.opacity=1-u*u*u;if(s.t<=0)s.visible=false}
  for(let s of this.clouds)if(s.visible){s.t-=dt;let u=1-s.t/s.T;s.position.addScaledVector(s.v,dt);s.v.multiplyScalar(Math.exp(-dt*4));s.scale.setScalar(s.s*(.45+.9*Math.sqrt(sat(u)))*(u>.7?1-(u-.7)*2.6:1));if(s.t<=0)s.visible=false}
  this.blobs.forEach((m,i)=>{let f=P&&(i?Q:P);m.visible=noShadow&&!!f;if(m.visible){m.position.x=f.x;m.position.z=f.z;m.scale.setScalar(1/(1+(f.y||0)+(f.ly||0)))}});
  for(let s of this.rings)if(s.visible){s.t-=dt;let u=1-s.t/.3;s.scale.setScalar(s.s*(.2+u));s.material.opacity=.8*(1-u);if(s.t<=0)s.visible=false}
  for(let T of this.trails){let p=T.m.geometry.attributes.position,c=T.m.geometry.attributes.color,n=T.pts.length;T.m.visible=n>2;if(n>2){let col=new THREE.Color();for(let i=0;i<T.N;i++){let q=T.pts[Math.min(i,n-1)],a=T.pts[Math.min(i+1,n-1)],b=T.pts[Math.max(0,Math.min(i-1,n-1))],dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1,w=q[4]*(1-i/T.N);p.setXYZ(i*2,q[0]-dy/l*w,q[1]+dx/l*w,q[2]);p.setXYZ(i*2+1,q[0]+dy/l*w,q[1]-dx/l*w,q[2]);col.set(q[3]);let al=i<n?.62*(1-i/T.N):0;c.setXYZW(i*2,col.r,col.g,col.b,al);c.setXYZW(i*2+1,col.r,col.g,col.b,al)}p.needsUpdate=c.needsUpdate=true}}
 }
}
// Przedmioty barowe
const itemGeo=[];
function itemMesh(id){
 if(!itemGeo[id]){let M=new Mold();
  if(id===0){M.cyl(0,.2,0,.2,.2,.07,'#d23f2a',14);M.cyl(0,.16,0,.18,.18,.03,'#e8b23c',14);for(let i=0;i<4;i++){let a=i*1.57+.78;M.cyl(Math.cos(a)*.13,-.08,Math.sin(a)*.13,.018,.024,.5,'#a5602f',6,Math.sin(a)*-.18,Math.cos(a)*.18)}M.cyl(0,-.12,0,.14,.14,.025,'#a5602f',10)}
  if(id===1){M.cyl(0,0,0,.095,.085,.24,'#f3ac25',12);M.cyl(0,.14,0,.105,.1,.08,'#fff8e2',12);M.add(new THREE.TorusGeometry(.075,.018,6,12),'#cfeaf0',mat(.12,0,0))}
  if(id===2){M.box(0,0,0,.42,.05,.3,'#2f7a5c');for(let s of [-1,1]){M.box(0,.02,s*.15,.42,.26,.03,'#43936f');M.box(s*.2,.02,0,.03,.26,.3,'#43936f')}for(let i=0;i<6;i++)M.cyl(-.12+(i%3)*.12,.1,i<3?-.07:.07,.035,.045,.24,'#7a4a22',7)}
  if(id===3){M.cyl(0,0,0,.2,.12,.03,'#fff4d8',18);M.cyl(0,.017,0,.15,.15,.01,'#7fb8c8',18);M.cyl(0,.02,0,.1,.1,.01,'#fff4d8',18)}
  if(id===4){M.cyl(0,0,0,.2,.16,.06,'#39414e',18);M.cyl(0,.028,0,.175,.175,.012,'#1d222b',18);M.cyl(.33,.02,0,.022,.028,.3,'#a8552a',8,0,Math.PI/2)}
  if(id===5){M.box(0,-.03,0,.13,.045,.33,'#ffe08a');M.box(0,.03,.07,.14,.09,.17,'#d8365e');M.blob(0,.09,.09,.045,.04,.045,{c:'#fff4d8'})}
  if(id===6)M.blob(0,0,0,.25,.2,.2,{c:(u,v)=>Math.floor(u*16)%2?'#2f7a3a':'#7cc255',nu:32,nv:12});
  if(id===7)M.blob(0,0,0,.17,.17,.17,{c:(u,v)=>(Math.floor(u*10)+Math.floor(v*6))%3===0?'#1b1a1c':'#ffffff',nu:20,nv:12});
  itemGeo[id]=M.build()}
 let G=new THREE.Group();G.add(new THREE.Mesh(itemGeo[id],toon()),new THREE.Mesh(itemGeo[id],outline(.012)));G.children[0].castShadow=true;return G
}
// --- kamera ---
const camS={push:V3(),p:V3(0,1.2,5),l:V3(0,1.1,0),ang:0,zoom:0,shake:0,mode:'fight',t:0};
function camReset(ang=0){camS.push.set(0,0,0);camS.ang=ang;camS.t=0;camS.first=true}
function camera(dt,P,Q,o){
 camS.t+=dt;let mx=(P.x+Q.x)/2,mz=(P.z+Q.z)/2,gap=Math.hypot(Q.x-P.x,Q.z-P.z),dx=(Q.x-P.x)/(gap||1),dz=(Q.z-P.z)/(gap||1);
 // oś walki → kąt kamery; gracz zawsze po lewej
 let want=Math.atan2(-dz,dx),d=want-camS.ang;d-=TAU*Math.round(d/TAU);camS.ang+=d*(1-Math.exp(-dt*(camS.first?999:5)));
 let ang=camS.ang,top=Math.max((P.y||0)+(P.ly||0)*.8,(Q.y||0)+(Q.ly||0)*.8),dist=4.6+Math.max(0,gap-1.2)*.5+top*.6,h=.95+top*.22,ly=1.2+top*.4,fov=36;
 ang+=Math.sin(camS.t*.23)*.05;
 if(o.intro>0){let u=1-sat(o.intro/1.25),e=u*u*(3-2*u);dist=lerp(6.2,dist,e);ang+=(1-e)*1.05;h=lerp(2.7,h,e)}
 if(o.ko>0){let u=o.ko;ang+=u*.75;dist=lerp(dist,Math.max(2.9,1.7+gap*1.25),smooth(0,.5,u));h=lerp(h,.75,smooth(0,.6,u));ly=lerp(ly,.85,smooth(0,.6,u))}
 if(o.orbit!==undefined){ang+=o.orbit;dist=o.dist;h=o.h;ly=o.ly;mx=o.x??mx;mz=o.z??mz}
 camS.zoom=Math.max(0,camS.zoom-dt*3.4);dist*=1-camS.zoom*.08;
 let k=1-Math.exp(-dt*(camS.first?999:o.fast||9));
 let sx=Math.sin(ang),cz=Math.cos(ang);_a.set(mx,ly,mz);camS.l.lerp(_a,k);
 _b.set(mx+sx*dist,h,mz+cz*dist);camS.p.lerp(_b,k);camS.first=false;
 cam.position.copy(camS.p);let s=o.shake||0,t=camS.t;cam.position.x+=Math.sin(t*131)*s;cam.position.y=Math.max(.35,cam.position.y+Math.cos(t*117)*s);let U=camS.push;if(U.length()>.3)U.setLength(.3);cam.position.add(U);cam.position.y=Math.max(.35,cam.position.y);_a.copy(camS.l).addScaledVector(U,.55);U.multiplyScalar(Math.exp(-dt*10));cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(_a);cam.rotation.z+=Math.sin(t*97)*s*.12;
 let L=world.key;L.position.set(mx-2.2+sx*3.4,6.4,mz+cz*3.4+1);L.target.position.set(mx,0,mz)
}
function toScreen(v){_c.copy(v).project(cam);return [(_c.x*.5+.5)*1280,(-_c.y*.5+.5)*720]}
function render(dt){uTime.value+=dt;world.update(dt,uTime.value,cam,camS.l.x,camS.l.z);world.fx.update(dt);R3.render(world.scene,cam)}
function place(models){for(let w of Object.values(worlds)){if(w.cast)for(let m of w.cast)if(!models.includes(m)||w!==world)w.scene.remove(m.root)}for(let m of models)world.scene.add(m.root);world.cast=models}

// --- portrety w menu ---
let studio=null;
function portrait(canvas,i,t=0,live=false){
 if(!R3)return;
 if(!studio){let s=new THREE.Scene();s.add(new THREE.HemisphereLight('#cfe6ff','#5a4a66',1.9));let k=new THREE.DirectionalLight('#fff0d0',2.8);k.position.set(-2,3,4);s.add(k);studio={s,c:new THREE.PerspectiveCamera(26,4/3,.1,20)}}
 let m=model(i),par=m.root.parent,f=studio['f'+i]||(studio['f'+i]=Object.assign(blank(i),{yaw:.42,mir:1}));
 if(m.owner!=='studio'){m.anim.reset();m.owner='studio'}
 f.x=f.z=0;m.anim.update(f,null,live?t:.4,false);studio.s.add(m.root);
 let hs=m.look.hs,c=studio.c;c.aspect=canvas.width/canvas.height;c.position.set(.12,1.5*hs,live?3.45:2.2);c.lookAt(.06,(live?1.37:1.49)*hs,0);c.updateProjectionMatrix();
 let pr=R3.getPixelRatio(),W=Math.min(canvas.width,stageEl.width),H=Math.round(W*canvas.height/canvas.width);if(H>stageEl.height){H=stageEl.height;W=Math.round(H*canvas.width/canvas.height)}
 R3.setViewport(0,0,W/pr,H/pr);R3.setClearColor(roster[i].color,1);R3.render(studio.s,c);
 let g=canvas.getContext('2d');g.drawImage(stageEl,0,stageEl.height-H,W,H,0,0,canvas.width,canvas.height);
 R3.setViewport(0,0,stageEl.width/pr,stageEl.height/pr);studio.s.remove(m.root);if(par&&par!==studio.s)par.add(m.root)
}
const blank=id=>({id,x:0,z:0,y:0,yaw:0,mir:1,move:'',age:0,hurt:0,down:0,st:100,flash:0,item:null,guard:false,low:false,vx:0,vz:0});

// --- dwanaście zakończeń ---
const PO=P0;
function finaleBuild(s){
 let G=new THREE.Group(),b=s.b,id=s.id,x=b.x,z=b.z,d=s.dir;G.position.set(x,0,z);world.scene.add(G);s.g=G;let M=()=>new Mold();
 let mk=(mold,w=.016)=>{let g=new THREE.Group();solid(mold,g,{ink:w});G.add(g);return g};
 if(id===0){s.bolts=[0,1,2,3].map(()=>{let m=M();let y=2.1,px=0;for(let i=0;i<6;i++){m.box(px,y-i*.36,0,.09,.42,.05,i%2?'#fff8dd':'#ffe04a',0,i%2?.6:-.6);px+=i%2?.09:-.09}return mk(m,.02)})}
 if(id===1){let m=M();for(let i=0;i<9;i++)m.blob(Math.sin(i*2.4)*.16,i*.3,Math.cos(i*2.4)*.16,.34-i*.008,.3,.34,{c:i%2?'#3bb2f2':'#8fe0ff'});for(let i=0;i<9;i++)m.blob(Math.sin(i*.7)*.55,2.6+.1*Math.sin(i*3),Math.cos(i*.7)*.55,.24,.2,.24,{c:i%2?'#e9fbff':'#8fe0ff'});s.water=mk(m,.02);let p=M();p.cyl(0,.04,0,.5,.5,.1,'#5a6a74',16);p.cyl(0,.1,0,.36,.36,.06,'#31434e',16);mk(p)}
 if(id===2){let m=M();m.blob(0,0,0,.34,.34,.62,{c:'#e4442f'});m.cyl(0,0,.5,.0,.3,.5,paper,14,Math.PI/2);for(let i=0;i<4;i++){let a=i*1.57+.78;m.box(Math.cos(a)*.36,Math.sin(a)*.36,-.42,.3,.06,.4,yellow,0,a)}m.box(0,.34,.05,.5,.1,.34,ink);s.rocket=mk(m)}
 if(id===3){s.whirl=[0,1,2,3,4,5,6].map(i=>{let g=new THREE.TorusGeometry(.35+i*.13,.07,6,22,5.1);g.rotateX(Math.PI/2);let m=M();m.add(g,i%2?'#4ef3c6':'#e9fff6',mat(0,0,0));let q=mk(m,.015);q.position.y=.12+i*.36;return q})}
 if(id===4){let m=M();for(let i=0;i<11;i++){let a=i*.571;m.box(Math.cos(a)*.86,.04,Math.sin(a)*.86,.5,.16,.34,i%2?'#7d8b95':'#a9b7bf',-a,.35+(i%3)*.12)}m.cyl(0,.012,0,.74,.74,.02,'#070a12',18);s.hole=mk(m);s.hole.scale.setScalar(.01)}
 if(id===5){let m=M(),c='#8298a5';m.cyl(0,.95,0,.09,.09,1.5,c,10);m.cyl(0,1.5,0,.07,.07,.95,c,10,0,Math.PI/2);m.add(new THREE.TorusGeometry(.17,.05,8,16),c,mat(0,1.85,0));m.add(new THREE.TorusGeometry(.62,.1,8,18,Math.PI),c,mat(0,.82,0,0,0,Math.PI));for(let q of [-1,1])m.cyl(q*.66,.92,0,.0,.17,.3,c,8);for(let i=0;i<14;i++)m.add(new THREE.TorusGeometry(.1,.032,6,10),'#6a7d88',mat(0,2.1+i*.17,0,0,i%2*1.57,0));s.anchor=mk(m)}
 if(id===6){let m=M();m.box(0,.62,0,1.2,1.24,1.2,'#c88743');m.box(0,.62,0,.26,1.26,1.22,'#ffcb79');m.box(-.2,.8,.61,.6,.4,.02,paper);for(let i=0;i<9;i++)m.box(-.42+i*.055,.75,.625,.012+(i%3)*.008,.2,.01,ink);s.box=mk(m);s.box.visible=false}
 if(id===7){let m=M();m.box(0,1.25,0,.14,2.6,.14,'#6b3b22');m.box(1.5,1.25,0,.14,2.6,.14,'#6b3b22');m.box(.75,2.55,0,1.64,.14,.14,'#6b3b22');m.box(.75,1.25,-.02,1.36,2.44,.03,'#0a1a2c');m.box(.75,2.85,0,1.5,.36,.08,'#c33b2c');s.door=mk(m);let w=M();w.box(.68,1.22,0,1.36,2.4,.09,'#ba6b2b');w.box(.68,1.7,.05,.9,.8,.03,'#9a4f23');w.box(.68,.7,.05,.9,.8,.03,'#9a4f23');w.cyl(1.2,1.15,.09,.06,.06,.08,yellow,8);let q=new THREE.Group();solid(w,q,{ink:.016});q.position.set(.07,0,.06);s.door.add(q);s.wing=q;s.door.position.set(s.ax*2.2,0,s.az*2.2);s.door.rotation.y=Math.atan2(-s.ax,-s.az);let o=s.door.rotation.y;s.door.position.x-=Math.cos(o)*.75;s.door.position.z+=Math.sin(o)*.75}
 if(id===8){let m=M();m.cyl(0,1.0,0,.74,.74,.05,'#cfeef0',20);m.cyl(0,.03,0,.74,.74,.06,'#cfeef0',20);for(let y of [.03,1.86])m.add(new THREE.TorusGeometry(.74,.035,6,26),'#dff8f8',mat(0,y,0,Math.PI/2));s.jar=mk(m);s.jar.children[0].visible=true;
  let glass=new THREE.Mesh(new THREE.CylinderGeometry(.74,.74,1.86,26,1,true),basic({color:'#a8f0dc',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide,fog:false}));glass.position.y=.95;s.jar.add(glass);
  let l=M();l.cyl(0,0,0,.8,.8,.2,'#d8365e',22);l.cyl(0,.11,0,.7,.7,.03,'#ffe08a',22);for(let i=0;i<22;i++){let a=i/22*6.283;l.box(Math.cos(a)*.8,0,Math.sin(a)*.8,.05,.18,.05,'#a8204a',-a)}s.lid=mk(l);
  let c=M();for(let i=0;i<6;i++){let a=i*1.05;c.blob(Math.cos(a)*.52,.25+(i%3)*.36,Math.sin(a)*.52,.09,.23,.09,{c:i%2?'#5d9a35':'#79b84a',r:[.3*(i%2),0,.35]})}s.jar.add((q=>{let g=new THREE.Group();solid(q,g,{ink:.012});return g})(c));let t=canvasTex(256,128,g=>{g.fillStyle='#fff4d8';g.fillRect(0,0,256,128);g.strokeStyle='#d8365e';g.lineWidth=10;g.strokeRect(8,8,240,112);g.fillStyle=ink;g.font='bold 54px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('2026',128,68)});s.tag=new THREE.Mesh(new THREE.PlaneGeometry(.6,.3),basic({map:t,fog:false}));s.jar.add(s.tag)}
 if(id===9){let m=M();m.cyl(0,0,0,1.05,.86,.16,'#39414e',24);m.cyl(0,.075,0,.94,.94,.03,'#20262f',24);m.cyl(0,.02,1.75,.09,.11,1.6,'#a8552a',10,Math.PI/2);m.cyl(0,.02,1.0,.13,.13,.2,'#8f9aa6',10,Math.PI/2);s.pan=mk(m,.02)}
 if(id===10){s.box2=[-1,1].map(q=>{let m=M();m.box(0,1.05,0,1.05,2.1,.8,'#262338');for(let [y,r] of [[.62,.4],[1.5,.27]]){m.cyl(0,y,.41,r+.06,r+.06,.06,'#ff3fa4',20,Math.PI/2);m.cyl(0,y,.45,r,r*.5,.06,'#12101c',20,Math.PI/2);m.blob(0,y,.47,r*.36,r*.36,.07,{c:'#21d4e8'})}let g=mk(m);g.position.set(q*s.ax*1.15+s.az*d*.95,0,q*s.az*1.15-s.ax*d*.95);g.rotation.y=Math.atan2(-s.az*d,s.ax*d);return g})}
 if(id===11){let m=M();m.cyl(0,3.4,0,.05,.05,5,'#7d8792',8);m.cyl(0,.92,0,.34,.42,.3,'#ff6a2b',16);m.cyl(0,.72,0,.26,.3,.16,'#2e3138',16);s.claw=mk(m);s.fing=[0,1,2,3].map(i=>{let f=M();f.box(0,-.32,.1,.13,.66,.09,'#aeb7c0',0,0,-.35);f.box(0,-.78,.1,.11,.44,.08,'#ff6a2b',0,0,.5);let g=new THREE.Group();solid(f,g,{ink:.014});let h=new THREE.Group();h.rotation.y=i*1.571+.785;h.position.y=.72;h.add(g);g.position.z=.24;s.claw.add(h);return g})}
}
function finaleStep(s,dt){
 let b=s.b,w=s.w,t=Math.max(0,s.t-.62),id=s.id,E=ease,F=world.fx,p=V3(b.x,1,b.z);b.x=s.bx;b.z=s.bz;b.y=0;b.ly=0;b.rx=b.ryy=b.rz=0;b.scale=1;b.glow=0;b.jx=0;b.down=0;b.ko=false;b.lifted=false;
 b.over=t>0?FLAIL:DIZZY;if(t<=0)return;let a=E(t/.55),u=E(t/1.7),k=uTime.value;
 if(id===0){b.jx=Math.sin(k*90)*.03;b.ly=.12+Math.abs(Math.sin(k*20))*.05;b.glow=Math.sin(k*70)>0?.8:.1;b.glowC=Math.sin(k*31)>0?'#101020':'#fff6b0';s.bolts.forEach((q,i)=>{q.visible=t<2.2&&Math.sin(k*(37+i*7)+i)>-.2;q.rotation.y=i*1.57+Math.floor(k*14)*.8;q.position.set(Math.sin(i*1.57)*.35,.1,Math.cos(i*1.57)*.35)});if(t>2.2){b.glow=.82;b.glowC='#15131a';b.over=SOOT;b.ly=0;b.jx=0}if(Math.random()<.4)F.puff(p,2,['#ffe04a','#fff'],3,2,.03,.4)}
 if(id===1){s.water.scale.set(1+.08*Math.sin(k*21),Math.max(.01,a*(1+.05*Math.sin(k*17))),1+.08*Math.cos(k*19));b.ly=a*2.0+Math.sin(k*7)*.16*a;b.rx=-1.4*a;b.ryy=k*2.2*a;for(let i=0;i<2;i++)F.puff(V3(b.x,2.5*a+.2,b.z),2,['#8fe0ff','#e9fbff'],3.4,2.6,.05,.8)}
 if(id===2){let q=E(t/.4),v=Math.pow(Math.max(0,t-.4),2.1);b.ly=.35*q+v*3.2;b.x=s.bx+s.ax*v*2.1;b.z=s.bz+s.az*v*2.1;b.over=RIDE;b.yaw=Math.atan2(s.ax,s.az);b.rx=-.4*sat(v);s.rocket.position.set(b.x-s.bx,b.ly+.62,b.z-s.bz);s.rocket.rotation.set(-.4*sat(v),b.yaw,0,'YXZ');b.ly+=.02;F.puff(V3(b.x-Math.sin(b.yaw)*.6,b.ly+.35,b.z-Math.cos(b.yaw)*.6),4,['#ffcf00','#ff6a2a','#fff'],1.4,-.4,.11,.45);s.far=true}
 if(id===3){b.ryy=t*17;b.ly=.25*a+u*2.3;b.rx=.35*Math.sin(t*6);s.whirl.forEach((q,i)=>{q.scale.setScalar(Math.max(.01,a));q.rotation.y=-k*(11-i);q.position.x=Math.sin(k*5+i*.6)*.09*i;q.position.z=Math.cos(k*5+i*.6)*.09*i});if(Math.random()<.6)F.puff(V3(b.x,.2,b.z),3,['#cfe0e6','#4ef3c6'],3,3,.05,.7)}
 if(id===4){let j=Math.sin(Math.PI*sat(t/.62)),fall=E((t-.6)/.3);b.ly=j*1.5-fall*2.6;b.ryy=a*6.28;s.hole.scale.setScalar(Math.max(.01,sat((t-.58)*9)));if(t>.6&&!s.crash){s.crash=true;camS.shakeAdd=.13;fx(70,24,.7,.8);fx(0,900,.6,.6);F.puff(V3(b.x,.2,b.z),30,['#a9b7bf','#5f6f79','#fff'],3.6,4,.08,1);F.ring(V3(b.x,.05,b.z),2.4,true)}}
 if(id===5){let y=6-6*Math.pow(sat(t/.5),2);s.anchor.position.y=y+Math.sin(sat((t-.5)*3)*9)*.05*(1-sat((t-.5)*3));s.anchor.rotation.y=.5;let q=sat((t-.46)*12);b.scaleY=1;b.ly=0;b.over=q>0?FLAT:DIZZY;b.x=s.bx+0;if(q>0){m_squash(b,lerp(1,.16,q))}if(q>0&&!s.crash){s.crash=true;camS.shakeAdd=.15;fx(60,24,.8,.9);fx(780,300,.9,.3);F.puff(V3(b.x,.2,b.z),26,['#cfe0e6','#8298a5'],4,3,.07,.9);F.ring(V3(b.x,.05,b.z),2.8,true)}}
 if(id===6){let q=E((t-.15)/.35),v=E((t-1.1)/1.2);s.box.visible=true;let y=lerp(4.5,0,q);if(t>.5&&!s.crash){s.crash=true;camS.shakeAdd=.08;fx(110,40,.4,.6);F.dust(b.x,b.z,16)}b.scale=t>.45?.01:1-.3*q;let sh=t<1.1&&t>.5?Math.sin(k*46)*.035:0;s.box.position.set(sh+s.ax*v*9,y+Math.sin(v*Math.PI)*2.4,s.az*v*9);s.box.rotation.set(0,.35+v*7,sh+v*3)}
 if(id===7){let q=E(t/.85),op=E((t-.1)/.3),cl=E((t-.95)/.18);s.wing.rotation.y=-2.0*op*(1-cl);b.x=s.bx+s.ax*2.5*q;b.z=s.bz+s.az*2.5*q;b.ly=Math.sin(q*Math.PI)*1.0;b.rx=-1.45*q;b.scale=q>=.99?.01:1;if(cl>.9&&!s.crash){s.crash=true;camS.shakeAdd=.1;fx(120,40,.35,.8);F.dust(b.x,b.z,14)}}
 if(id===8){let q=E((t-.05)/.4),c=E((t-.75)/.35);b.scale=lerp(1,.86,q);s.jar.position.y=lerp(5,0,q);s.lid.position.y=lerp(6,1.98,c);s.lid.rotation.y=(1-E((t-.9)/.8))*16;b.over=t>.4?FLAIL:DIZZY;if(t>.42&&!s.crash){s.crash=true;camS.shakeAdd=.08;fx(900,400,.4,.4);F.dust(b.x,b.z,14)}if(t>1.05&&!s.crash2){s.crash2=true;fx(300,90,.2,.5);F.ring(V3(b.x,2,b.z),1.6,true,'#ffe08a')}let sh=t>1.1?Math.sin(k*40)*.03*(1-sat((t-2.4)/.4)):0;s.jar.position.x=sh;s.lid.position.x=sh;b.jx=sh;b.ly=t>.45?.05+Math.abs(Math.sin(k*12))*.07:0;let cd=V3(cam.position.x-b.x,0,cam.position.z-b.z).normalize();s.tag.position.set(cd.x*.78,.62,cd.z*.78);s.tag.rotation.y=Math.atan2(cd.x,cd.z)}
 if(id===9){let r=t/.72,n=Math.min(3,Math.floor(r)),v=r<3?r-n:0,j=r<3?Math.sin(Math.PI*v):0;b.ly=.3+j*2.1;b.rx=-1.5-(r<3?(n+E(v))*6.283:0);b.over=FLAT;s.pan.position.set(0,.55+(v<.14&&r<3?Math.sin(v/.14*Math.PI)*.35:0),0);s.pan.rotation.y=Math.atan2(-s.ax,-s.az);s.pan.rotation.x=v<.14&&r<3?-.18:0;if(n!==s.flip&&r<3.05){s.flip=n;camS.shakeAdd=.06;fx(520,180,.22,.6);fx(0,2600,.2,.4);F.puff(V3(b.x,.75,b.z),12,['#ffcf00','#fff','#ff8a3a'],2.6,2.4,.05,.6);F.ring(V3(b.x,.7,b.z),1.6,true,'#ffcf00')}if(r>=3){b.glow=.35;b.glowC='#7a3a12';if(Math.random()<.3)F.puff(V3(b.x,1,b.z),1,['#e8e2d6'],.5,1.6,.08,.9)}}
 if(id===10){let beat=t*4.2,p1=Math.pow(1-(beat%1),2);s.box2.forEach((g,i)=>{let q=E((t-i*.08)/.3);g.scale.set(q*(1+p1*.06)||.01,q*(1+p1*.1)||.01,q||.01)});let bi=Math.floor(beat);if(bi!==s.beat&&t<1.75){s.beat=bi;fx(66,32,.2,.8);F.ring(V3(b.x,1.1,b.z),2.2,false,bi%2?'#ff3fa4':'#21d4e8');camS.shakeAdd=.03}if(t<1.7){b.jx=Math.sin(k*80)*.05*p1;b.ly=p1*.35;b.ryy=Math.sin(k*30)*.3;b.glow=p1*.5;b.glowC=bi%2?'#ff3fa4':'#21d4e8'}else{let v=t-1.7;if(!s.crash){s.crash=true;camS.shakeAdd=.14;fx(50,22,.9,.95);fx(0,1400,.6,.7);F.puff(p,34,['#ff3fa4','#21d4e8','#fff'],5,4,.07,1)}b.ly=v*7;b.x=s.bx+s.ax*v*3;b.z=s.bz+s.az*v*3-v*2;b.rx=v*11;b.ryy=v*7}}
 if(id===11){let dn=E(t/.55),cl=E((t-.55)/.2),up=Math.pow(Math.max(0,t-.95),1.8);s.claw.position.y=lerp(5.2,1.0*looks[b.id].hs+.05,dn)+up*2.4;s.claw.rotation.y=Math.sin(t*2)*.12;s.fing.forEach(g=>g.rotation.x=lerp(-.75,.12,cl));b.ly=up*2.4;b.rz=up>0?Math.sin(k*8)*.16:0;if(cl>.95&&!s.crash){s.crash=true;fx(700,260,.16,.6);fx(110,60,.3,.6);camS.shakeAdd=.05;F.ring(V3(b.x,1.6,b.z),1.1,false,'#ff6a2b')}if(up>0&&Math.random()<.4)F.puff(V3(b.x,b.ly+.1,b.z),1,['#ff6a2b','#fff'],1,-.5,.04,.5);s.lift=true}
}
function m_squash(b,k){let r=model(b.id).root;b.post=()=>{r.scale.y*=k;r.scale.x*=1+(1-k)*.45;r.scale.z*=1+(1-k)*.45;r.updateMatrixWorld(true)}}
const FLAIL=PO({hu:.86,hy:0,cy:0,cp:-.2,np:-.3,lf:.15,lu:1.85,ls:-.55,rf:.1,ru:1.8,rs:.55,le:.9,re:.9,af:.15,au:.25,as:-.32,bf:-.1,bu:.3,bs:.34,mo:1,br:-1}),DIZZY=PO({hu:.74,cp:.25,np:.3,nr:.35,cr:.2,lf:.14,lu:.78,ls:-.2,rf:.1,ru:.75,rs:.28,af:.12,as:-.16,bf:-.14,bs:.18,mo:.8,br:-.6}),
 SOOT=PO({hu:.82,hy:.6,cy:.1,cp:.05,ny:.8,lf:.05,lu:.85,ls:-.3,rf:.02,ru:.85,rs:.32,af:.05,as:-.15,bf:-.05,bs:.15,mo:.6,br:-.8}),RIDE=PO({hu:.9,hy:0,cy:0,cp:.3,np:-.4,lf:.4,lu:1.0,ls:-.16,rf:.4,ru:1.0,rs:.16,af:.1,au:.4,as:-.4,bf:.1,bu:.4,bs:.4,mo:1,br:-1}),FLAT=PO({hu:.86,lf:.1,lu:1.2,ls:-.7,rf:.1,ru:1.2,rs:.7,af:0,as:-.4,bf:0,bs:.4,mo:1,br:-1});
function ease(x){x=sat(x);return x*x*(3-2*x)}
function finaleEnd(s){if(s&&s.g){world.scene.remove(s.g);s.g=null}if(s){for(let k of ['over','rx','ryy','rz','ly','jx','glow','post'])s.b[k]=s.w[k]=undefined;s.b.scale=1}}
