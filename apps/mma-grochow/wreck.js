'use strict';
// Rozbijane wyposażenie baru: stoły, krzesła i butelki. Całe meble to jedna siatka, a kawałki powstają dopiero po rozbiciu.
// Część: [x, y, z, promień przy leżeniu, obrót leżącej części, rysunek, drobna]
const WOOD='#a8662f',WOOD2='#8a4d2a',BOTTLE=['#3f8f4a','#c9702a','#8ec6d6','#e8c04a','#2f5a4a'];
const PARTS={
 table:[...[-.36,-.12,.12,.36].map((z,i)=>[0,.74,z,.03,0,(M,x,y,z)=>M.box(x,y,z,.98,.055,.225,i%2?WOOD:'#b8763a')]),
  ...[[-.38,-.36],[.38,-.36],[-.38,.36],[.38,.36]].map(([x,z])=>[x,.36,z,.035,1,(M,x,y,z)=>M.cyl(x,y,z,.04,.03,.71,WOOD2,7)]),
  [-.2,.89,.1,.08,1,(M,x,y,z)=>{M.cyl(x,y,z,.08,.07,.22,'#f3ac25',10);M.cyl(x,y+.13,z,.088,.082,.05,'#fff8e2',10)},1],
  [.22,.9,-.12,.05,1,(M,x,y,z)=>{M.cyl(x,y,z,.05,.055,.26,BOTTLE[0],8);M.cyl(x,y+.18,z,.018,.03,.11,BOTTLE[0],6)},1]],
 chair:[[0,.45,0,.03,0,(M,x,y,z)=>M.box(x,y,z,.42,.05,.4,'#c33b2c')],[0,.8,-.19,.03,2,(M,x,y,z)=>M.box(x,y,z,.42,.36,.045,WOOD)],
  ...[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].map(([x,z])=>[x,z<0?.4:.22,z,.03,1,(M,x,y,z)=>M.cyl(x,y,z,.028,.022,z<0||y>.3?.8:.44,WOOD2,6),1])],
 bottles:[0,1,2,3,4].map(i=>[-.4+i*.2,1.34,(i%2)*.1,.05,1,(M,x,y,z)=>{M.cyl(x,y,z,.05,.058,.26,BOTTLE[i],8);M.cyl(x,y+.18,z,.018,.032,.12,BOTTLE[i],6);M.box(x,y,z+.05,.06,.09,.02,paper)},1])
};
// rodzaj, x, z, obrót, oraz miejsce uderzenia tx, tz i promień; solid: stoi na arenie i zagradza drogę
const FURNITURE=[
 {k:'table',x:-2.5,z:-1.8,a:.06,r:.5,solid:1},{k:'table',x:2.5,z:-1.8,a:-.08,r:.5,solid:1},
 {k:'table',x:-5.52,z:-.1,a:1.5,tx:-5.2,r:.55},{k:'table',x:5.52,z:.1,a:1.62,tx:5.2,r:.55},
 {k:'chair',x:-5.4,z:1.05,a:2.4,tx:-5.1,r:.4},{k:'chair',x:5.4,z:-1.05,a:-.7,tx:5.1,r:.4},{k:'chair',x:-4.55,z:-2.35,a:.9,tz:-2.1,r:.4},{k:'chair',x:4.55,z:-2.35,a:-.9,tz:-2.1,r:.4},{k:'chair',x:-1.35,z:-2.45,a:.2,tz:-2.1,r:.4},{k:'chair',x:1.45,z:-2.45,a:-.3,tz:-2.1,r:.4},
 {k:'bottles',x:-1.05,z:-3.42,a:0,tz:-1.9,r:.45},{k:'bottles',x:1.35,z:-3.42,a:0,tz:-1.9,r:.45},{k:'bottles',x:3.6,z:-3.42,a:0,tz:-1.9,r:.45}];
let wrecks=[],debris=[],wreckKit=null;
function kit(){
 if(wreckKit)return wreckKit;let whole={},bits={};
 for(let k in PARTS){let M=new Mold();for(let p of PARTS[k])p[5](M,p[0],p[1],p[2]);whole[k]=M.build();
  bits[k]=PARTS[k].map(p=>{let m=new Mold();if(k==='chair'&&p[4]===1)m.cyl(0,0,0,.028,.022,p[1]>.3?.8:.44,WOOD2,6);else p[5](m,0,0,0);return m.build()})}
 return wreckKit={whole,bits,skin:toon(),line:outline(.012)}
}
function wreckReset(){
 for(let d of debris)d.m.removeFromParent();for(let w of wrecks)w.g.removeFromParent();debris=[];wrecks=[];if(!bar)return;
 let K=kit();for(let f of FURNITURE){let g=new THREE.Group(),m=new THREE.Mesh(K.whole[f.k],K.skin);m.castShadow=f.k!=='bottles';g.add(m,new THREE.Mesh(K.whole[f.k],K.line));g.position.set(f.x,0,f.z);g.rotation.y=f.a;world.scene.add(g);wrecks.push({...f,tx:f.tx??f.x,tz:f.tz??f.z,g,broken:false})}
}
// Rozbija wszystko w zasięgu. Zwraca liczbę rozbitych rzeczy.
function smash(x,z,R,vx=0,vz=0){
 if(!bar)return 0;let n=0;for(let w of wrecks)if(!w.broken&&Math.hypot(w.tx-x,w.tz-z)<R+w.r){netRec(['w',wrecks.indexOf(w),r3(vx),r3(vz)],()=>shatterOne(w,vx,vz));n++}
 if(n){camS.zoom=Math.max(camS.zoom,.6);crowdU.value=1}return n
}
function shatterOne(w,vx,vz){
 w.broken=true;w.g.visible=false;let K=kit(),s=Math.sin(w.a),c=Math.cos(w.a),glass=w.k==='bottles';
 PARTS[w.k].forEach((p,i)=>{
  let x=w.x+p[0]*c+p[2]*s,z=w.z-p[0]*s+p[2]*c;
  if(glass&&i%2){world.fx.puff(V3(x,p[1],z),6,[BOTTLE[i],'#e9fbff'],2,2,.035,.8);return}
  let m=new THREE.Group();m.add(new THREE.Mesh(K.bits[w.k][i],K.skin));if(!p[6])m.add(new THREE.Mesh(K.bits[w.k][i],K.line));world.scene.add(m);m.position.set(x,p[1],z);m.rotation.y=w.a;
  let R=Math.random;debris.push({m,vx:vx*.35+(R()-.5)*3.2,vz:vz*.35+(R()-.5)*2.6+(w.z<-1.5?.5:0),vy:1.6+R()*2.9,wx:(R()-.5)*16,wz:(R()-.5)*16,r:p[3],flat:p[4],small:!!p[6],t:0,rest:false})});
 let at=V3(w.x,glass?1.3:.6,w.z);world.fx.puff(at,glass?10:16,glass?['#e9fbff','#8ec6d6','#c9702a']:[WOOD,'#d99a56',WOOD2],3.2,2.4,.04,.8);
 if(!glass)for(let i=0;i<3;i++)world.fx.cloud(V3(w.x+(i-1)*.35,.25+.1*i,w.z+.15),.75,.55);
 if(w.k!=='chair'){fx(0,6500,.24,.4);fx(2700,1900,.16,.1,.03);fx(3300,2300,.12,.07,.09)}
 if(!glass){fx(0,1500,.16,.9);fx(230,64,.13,.6);fx(310,120,.06,.3,.09);fx(260,100,.06,.25,.17)}
}
// Mebel na arenie zagradza drogę; zawodnik lecący po ciosie rozbija go sobą.
function wreckTouch(f){
 if(!bar)return 0;let n=0;
 let flung=!f.rolled&&(f.hurt>0||f.down>0||f.falling)&&Math.hypot(f.vx,f.vz)>1.5&&!f.lifted;
 for(let w of wrecks)if(!w.broken&&!w.solid&&flung&&w.k!=='bottles'&&Math.hypot(w.tx-f.x,w.tz-f.z)<w.r+.3)n+=smash(w.tx,w.tz,-w.r+.05,f.vx,f.vz);
 for(let w of wrecks)if(!w.broken&&w.solid){let dx=f.x-w.x,dz=f.z-w.z,d=Math.hypot(dx,dz)||.01,v=Math.hypot(f.vx,f.vz);if(d>1.25||f.lifted)continue;
  if(!f.rolled&&(v>2.1||f.falling))n+=smash(w.x,w.z,-.4,f.vx,f.vz);else if(d<.78&&f.y<.6){let k=(.78-d)/d;f.x+=dx*k;f.z+=dz*k}}
 return n
}
function wreckStep(dt){
 if(!bar||!wrecks.length)return;
 // nic nie zasłania walki, gdy kamera patrzy zza mebla
 let cx=cam.position.x-camS.l.x,cz=cam.position.z-camS.l.z,l=Math.hypot(cx,cz)||1;
 for(let w of wrecks)if(!w.broken)w.g.visible=((w.x-camS.l.x)*cx+(w.z-camS.l.z)*cz)/l<1.5;
 for(let d of debris){let m=d.m,p=m.position;d.t+=dt;m.visible=((p.x-camS.l.x)*cx+(p.z-camS.l.z)*cz)/l<2.6;
  if(!d.rest){d.vy-=11*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;m.rotation.x+=d.wx*dt;m.rotation.z+=d.wz*dt;
   if(Math.abs(p.x)>6){p.x=Math.sign(p.x)*6;d.vx*=-.4}if(p.z<-2.85&&p.y<1.15){p.z=-2.85;d.vz=Math.abs(d.vz)*.4}if(p.z>3.3){p.z=3.3;d.vz*=-.4}
   if(p.y<d.r&&d.vy<0){p.y=d.r;d.vx*=.55;d.vz*=.55;d.wx*=.45;d.wz*=.45;d.hit=true;if(d.vy<-1.6)d.vy*=-.32;else{d.vy=0;if(Math.hypot(d.vx,d.vz)<.25)d.rest=true}}
   if(d.hit){let k=1-Math.exp(-dt*9),tx=d.flat===2?Math.PI/2:0,tz=d.flat===1?Math.PI/2:0,to=(a,b)=>{let e=b-a;return a+(e-Math.PI*Math.round(e/Math.PI))*k};m.rotation.x=to(m.rotation.x,tx);m.rotation.z=to(m.rotation.z,tz)}}
  if(d.small&&d.t>7){let s=Math.max(0,1-(d.t-7)*1.5);m.scale.setScalar(s||.001);if(!s){m.removeFromParent();d.gone=true}}}
 debris=debris.filter(d=>!d.gone)
}
