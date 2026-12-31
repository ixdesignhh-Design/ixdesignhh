'use strict';
// Scenografia 3D: klatka między blokami i bar. Wszystko powstaje w kodzie, bez plików graficznych.
const glowTex=canvasTex(64,64,g=>{let r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffff88');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)});
const basic=o=>new THREE.MeshBasicMaterial(o);
function glow(c,s,x,y,z,o=.8){let m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));m.scale.setScalar(s);m.position.set(x,y,z);return m}
function solid(mold,parent,{ink:w=.018,basicMat=false,map=null,shadow=false}={}){
 let g=mold.build(),m=new THREE.Mesh(g,basicMat?basic({vertexColors:true,map}):toon({map},'#6fb4ff',.18));m.receiveShadow=shadow;parent.add(m);
 if(w){let o=new THREE.Mesh(g,outline(w));parent.add(o)}return m}
const seeded=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
function scratch(g,w,h,n,c,r=seeded(5)){g.strokeStyle=c;for(let i=0;i<n;i++){let x=r()*w,y=r()*h,l=8+r()*46;g.lineWidth=1+r()*2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-l*.13+r()*4);g.stroke()}}

function facade(kind){
 return canvasTex(512,512,(g,w,h)=>{let r=seeded(31+kind*77),tone=['#51718a','#5f7486','#466a86'][kind];g.fillStyle=tone;g.fillRect(0,0,w,h);
  let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0a1a3a55');gr.addColorStop(1,'#ffdc8a22');g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(kind===1){g.fillStyle='#b9683a55';g.fillRect(170,0,86,h)}if(kind===2){g.fillStyle='#3aa39444';g.fillRect(0,0,85,h);g.fillRect(427,0,85,h)}
  scratch(g,w,h,170,'#0c182855',r);let nx=6,ny=5,cw=w/nx,ch=h/ny;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let x=i*cw,y=j*ch;g.strokeStyle='#122334';g.lineWidth=3;g.strokeRect(x,y,cw,ch);
   let lit=r()<.4,ww=i%3===1?56:40,wx=x+(cw-ww)/2,wy=y+26,wh=50;g.fillStyle=ink;g.fillRect(wx-5,wy-5,ww+10,wh+12);g.fillStyle=lit?(r()<.25?'#ffeaa0':r()<.2?'#8fd8ff':'#ffc53a'):'#1c3650';g.fillRect(wx,wy,ww,wh);
   if(lit&&r()<.5){g.fillStyle='#e0762088';g.fillRect(wx,wy,11,wh);g.fillRect(wx+ww-11,wy,11,wh)}
   if(lit&&r()<.35){g.fillStyle='#2a1a22';g.beginPath();g.arc(wx+ww/2,wy+28,8,0,7);g.fill();g.fillRect(wx+ww/2-13,wy+36,26,14)}
   if(!lit){g.strokeStyle='#5f8fb088';g.lineWidth=3;g.beginPath();g.moveTo(wx+6,wy+24);g.lineTo(wx+22,wy+6);g.stroke()}
   g.fillStyle=ink;g.fillRect(wx+ww/2-2,wy,4,wh);g.fillStyle='#9fb4bd';g.fillRect(wx-7,wy+wh+3,ww+14,5)}
 })}
// Kibice: jedna siatka powielona wiele razy, ruch liczony na karcie graficznej
const crowdU={value:.3},crowdLines=[];
function crowd(parent,spots,mug=false,look=[0,0]){
 let G=new Mold();G.blob(0,.62,0,.24,.5,.16,{e:.8,nu:9,nv:6});G.blob(0,1.27,.01,.135,.165,.14,{nu:10,nv:7,c:'#ffd9bb'});G.blob(0,1.36,-.025,.145,.11,.145,{nu:9,nv:5,c:'#4a3a3a'});
 for(let s of [-1,1]){G.blob(s*.29,1.12,.05,.06,.26,.06,{nu:7,nv:5,r:[.1,0,s*-.2]});G.blob(s*.34,1.42,.08,.065,.075,.065,{nu:7,nv:5,c:'#ffd9bb'})}
 if(mug)G.blob(.34,1.57,.1,.055,.08,.055,{e:.5,nu:8,nv:5,c:'#ffd257'});
 let geo=G.build(),n=spots.length,ph=new Float32Array(n),r=seeded(91);for(let i=0;i<n;i++)ph[i]=r()*6.28;geo.setAttribute('ph',new THREE.InstancedBufferAttribute(ph,1));
 let move=m=>{let old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);s.uniforms.uT=uTime;s.uniforms.uH=crowdU;s.vertexShader='uniform float uT,uH;attribute float ph;\n'+s.vertexShader.replace('#include <project_vertex>',`
  float jump=abs(sin(uT*(2.+fract(ph*3.)*2.)+ph)),arm=step(.225,abs(position.x))*smoothstep(.8,1.3,position.y);
  transformed.y+=jump*(.04+.26*uH*step(.35,fract(ph*7.3)+uH*.5));
  transformed.y+=arm*(-.5+.75*uH+.22*sin(uT*6.+ph*3.+sign(position.x)*1.3)*(.2+uH));transformed.x+=sin(uT*1.7+ph)*.05*position.y;
  #include <project_vertex>`)};let k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+'crowd';return m};
 let cols=['#4a6b8c','#7a3b4c','#3d5a50','#6b5a3a','#4f4a7a','#2f4f6f','#8a5030'];
 let A=new THREE.InstancedMesh(geo,move(toon({},'#8fd0ff',.55)),n),O=new THREE.InstancedMesh(geo,move(outline(.017)),n);
 spots.forEach(([x,y,z,s=1,dim=1],i)=>{let m=mat(x,y,z,0,Math.atan2(look[0]-x,look[1]-z),0,s*(.94+r()*.14));A.setMatrixAt(i,m);O.setMatrixAt(i,m);A.setColorAt(i,new THREE.Color(cols[Math.floor(r()*7)]).multiplyScalar(dim*1.25))});
 crowdLines.push(O);if(typeof lite!=='undefined'&&lite)O.visible=false;O.count=n>40?Math.ceil(n*.42):n;A.frustumCulled=O.frustumCulled=false;parent.add(A,O)
}
function cone(h,r,c,o){let g=new THREE.ConeGeometry(r,h,20,1,true);g.translate(0,-h/2,0);
 return new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(c)},o:{value:o}},
  vertexShader:'varying float v;varying vec3 n,e;void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 c;uniform float o;varying float v;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c,o*v*v*smoothstep(0.,.7,f));}'}))}
function sky(scene){
 let t=canvasTex(1024,512,(g,w,h)=>{let r=seeded(12),a=g.createLinearGradient(0,0,0,h*.56);a.addColorStop(0,'#071433');a.addColorStop(.6,'#0f3a63');a.addColorStop(.86,'#2a6a8e');a.addColorStop(1,'#e08a4a');g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let i=0;i<240;i++){g.fillStyle='rgba(255,248,220,'+(.3+r()*.7)+')';let s=r()<.1?2.4:1.2;g.fillRect(r()*w,r()*h*.42,s,s)}
  for(let i=0;i<11;i++){let x=r()*w,y=h*(.3+r()*.14);g.fillStyle='#4f8fb044';for(let k=0;k<7;k++){g.beginPath();g.ellipse(x+k*17-50,y+Math.sin(k*1.7)*4,26,7+r()*6,0,0,7);g.fill()}}});
 let m=new THREE.Mesh(new THREE.SphereGeometry(170,28,16),basic({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-9;scene.add(m);
 let moon=new THREE.Mesh(new THREE.CircleGeometry(4.2,30),basic({fog:false,map:canvasTex(128,128,g=>{g.fillStyle='#fff0c4';g.fillRect(0,0,128,128);g.fillStyle='#d9c48f';for(let [x,y,r] of [[40,44,15],[78,36,9],[82,80,18],[46,88,8],[62,62,6]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}})}));moon.position.set(19,25,-104);moon.lookAt(0,0,0);scene.add(moon,glow('#ffe9ac',26,18.8,24.8,-103,.42))
}
function tree(M,x,y,z,s,r){M.cyl(x,y+s*.6,z,.12*s,.2*s,1.3*s,'#3a2b2c',7);for(let i=0;i<6;i++){let a=i*1.1;M.add(new THREE.IcosahedronGeometry((.62+r()*.3)*s,1),i%2?'#1d5a4e':'#174a48',mat(x+Math.cos(a)*.55*s,y+(1.5+i*.24)*s,z+Math.sin(a)*.55*s))}}

function buildCage(){
 let S=new THREE.Scene(),r=seeded(8);S.fog=new THREE.Fog('#23587e',26,150);sky(S);
 S.add(new THREE.HemisphereLight('#a9d4ff','#40466a',1.75));
 let key=new THREE.DirectionalLight('#ffe9c0',2.9);S.add(key,key.target);
 // mata
 let R=4.75,oct=(rad,h)=>{let g=new THREE.CylinderGeometry(rad/Math.cos(Math.PI/8),rad/Math.cos(Math.PI/8),h,8,1);g.rotateY(Math.PI/8);return g};
 let floor=canvasTex(1024,1024,(g,w)=>{let gr=g.createRadialGradient(512,512,60,512,512,540);gr.addColorStop(0,'#b9d9e0');gr.addColorStop(.7,'#86b0c0');gr.addColorStop(1,'#557f97');g.fillStyle=gr;g.fillRect(0,0,w,w);
  scratch(g,w,w,260,'#22405077');let poly=(k,c,lw)=>{g.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4+Math.PI/8;g[i?'lineTo':'moveTo'](512+Math.cos(a)*k,512+Math.sin(a)*k)}g.closePath();g.strokeStyle=c;g.lineWidth=lw;g.stroke()};
  poly(436,'#2f5a70',22);poly(410,'#ffcf00aa',6);g.save();g.translate(512,512);g.fillStyle='#c33b2c';g.strokeStyle='#fff1d2';g.lineWidth=9;g.beginPath();g.roundRect(-222,-62,444,124,16);g.fill();g.stroke();g.fillStyle='#fff1d2';g.font='italic bold 92px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GROCHÓW',0,5);g.font='italic bold 54px Gro,Impact,sans-serif';g.fillStyle='#2f5a70';g.fillText('MMA',0,-112);g.fillText('iX DESIGN',0,118);g.restore();
  for(let i=0;i<26;i++){g.fillStyle='#3f667a55';g.beginPath();g.ellipse(r()*w,r()*w,6+r()*30,4+r()*13,r()*3,0,7);g.fill()}});
 let mg=new THREE.CircleGeometry(R/Math.cos(Math.PI/8),8,Math.PI/8);mg.rotateX(-Math.PI/2);mg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(mg.attributes.position.count*3).fill(1),3));
 let fl=new THREE.Mesh(mg,toon({map:floor},'#fff',0));fl.receiveShadow=true;S.add(fl);
 let base=new Mold();base.add(oct(R+.35,.85),'#24344a',mat(0,-.44,0));base.add(oct(R+.42,.1),'#c33b2c',mat(0,-.06,0));
 for(let i=0;i<8;i++){let a=i*Math.PI/4;base.box(Math.sin(a)*(R+.36),-.5,Math.cos(a)*(R+.36),2.4,.42,.06,i%2?yellow:paper,a)}solid(base,S);
 // siatka
 let link=canvasTex(128,128,g=>{g.lineWidth=9;for(let [c,w] of [['#0b1420',9],['#a9c3cf',4]]){g.strokeStyle=c;g.lineWidth=w;for(let i=-1;i<3;i++){g.beginPath();g.moveTo(i*64-10,-10);g.lineTo(i*64+138,138);g.moveTo(i*64+138-64,-10);g.lineTo(i*64-10-64,138);g.stroke()}}},[17,8]);
 let sign=canvasTex(512,128,g=>{g.fillStyle='#b32a22';g.fillRect(0,0,512,128);g.strokeStyle='#fff1d2';g.lineWidth=8;g.strokeRect(12,12,488,104);g.fillStyle='#fff1d2';g.font='bold 82px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GROCHÓW',256,70)});
 let ads=['KEBAB U SZWAGRA','PROSTOWNIKI ZDZICHA','PIEROGI NA RATY','KOMIS BEZ PYTAŃ'],panels=[],w=2*R*Math.tan(Math.PI/8);
 for(let i=0;i<8;i++){let G=new THREE.Group(),a=i*Math.PI/4+Math.PI;G.position.set(Math.sin(a)*R,0,Math.cos(a)*R);G.rotation.y=a+Math.PI;
  let M=new Mold();M.box(0,1.86,0,w,.13,.15,'#3d3b45');M.box(0,1.925,.0,w,.03,.11,'#d9a441');M.box(0,.11,0,w,.22,.16,'#3d3b45');
  M.cyl(-w/2,.98,0,.11,.12,2.05,i%2?'#c33b2c':'#2f5fae',10);M.cyl(-w/2,2.03,0,.13,.13,.07,ink,10);solid(M,G,{ink:.014});
  let n=new THREE.Mesh(new THREE.PlaneGeometry(w,1.62),basic({map:link,transparent:true,depthWrite:false,side:THREE.DoubleSide}));n.position.y=1.01;n.renderOrder=2;G.add(n);
  let sg=new THREE.Mesh(new THREE.PlaneGeometry(i%2?1.7:1.35,.34),basic({map:i%2?canvasTex(512,103,g=>{g.fillStyle=['#f5b81c','#fff1d2','#2f9c8c','#e4572e'][(i-1)/2];g.fillRect(0,0,512,103);g.strokeStyle=ink;g.lineWidth=10;g.strokeRect(5,5,502,93);g.fillStyle=ink;g.font='bold 58px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ads[(i-1)/2],256,56,470)}):sign}));sg.position.set(0,1.62,.09);sg.renderOrder=3;G.add(sg);
  S.add(G);panels.push({g:G,n,dir:V3(Math.sin(a),0,Math.cos(a)),w:0})}
 // trybuny i kibice
 let spots=[],st=new Mold();for(let row=0;row<4;row++){let rad=6.7+row*1.05,y=-.75+row*.42;for(let k=0,n=Math.floor(rad*6.28/.86);k<n;k++){let a=k/n*6.283+row*.3;if(r()<.9)spots.push([Math.sin(a)*(rad+r()*.25),y,Math.cos(a)*(rad+r()*.25),1,1-row*.13])}let g=new THREE.CylinderGeometry(rad+.55,rad+.55,.4,28,1,true);st.add(g,'#1c2c40',mat(0,y-.2,0));let t=new THREE.RingGeometry(rad-.5,rad+.55,28);t.rotateX(-Math.PI/2);st.add(t,'#2b4058',mat(0,y,0))}
 solid(st,S,{ink:0});crowd(S,spots);
 // plac, bloki, balkony
 let gd=new THREE.CircleGeometry(165,28);gd.rotateX(-Math.PI/2);let gm=new THREE.Mesh(gd,basic({color:'#1c3a4c'}));gm.position.y=-1;S.add(gm);
 let fac=[0,1,2].map(facade),B=[new Mold(),new Mold(),new Mold()],E=new Mold();
 for(let i=0;i<15;i++){let a=i/15*6.283+(r()-.5)*.12,d=46+(i%3)*12+r()*4,wd=13+r()*4,ht=9.8+(i%3)*2.7+(i%5===0?1.5:0),k=i%3,x=Math.sin(a)*d,z=-Math.cos(a)*d,ry=-a+(r()-.5)*.5,m=mat(x,ht/2-1,z,0,ry,0),dp=8;
  B[k].add(new THREE.BoxGeometry(wd,ht,dp),'#ffffff',m);
  let put=(lx,ly,lz,w,h,dd,c)=>E.add(new THREE.BoxGeometry(w,h,dd),c,m.clone().multiply(mat(lx,ly,lz)));
  put(0,ht/2+.15,0,wd+.3,.35,dp+.3,'#2c4256');for(let c of [-.31,.27]){put(wd*c,ht/2+.8,0,1.1,1.2,1.4,'#6e4438');put(wd*c+1.5,ht/2+1.5,0,.07,2.6,.07,ink);for(let q=0;q<4;q++)put(wd*c+1.5,ht/2+1.7+q*.32,0,1.5-q*.25,.06,.06,ink)}
  for(let f=0;f<5;f++)for(let c of [1,4]){let lx=(c+.5)/6*wd-wd/2,ly=ht/2-(f+.93)*ht/5,cw=wd/6*1.15;put(lx,ly,dp/2+.5,cw,.14,1.05,'#8fa6b2');put(lx,ly+.42,dp/2+1,cw,.72,.07,['#c9583f','#3f8f8a','#c9a23f','#5f7f9f'][(f+c+i)%4]);if((f*3+c+i)%5===0)for(let q=0;q<4;q++)E.add(new THREE.IcosahedronGeometry(.2,0),q%2?'#ff5a46':'#3f9a56',m.clone().multiply(mat(lx-cw*.33+q*cw*.22,ly+.88,dp/2+1)));if((f*7+c+i)%9===0)put(lx,ly+.2,dp/2+1.08,.95,1.25,.05,'#c1443a')}
 }
 B.forEach((m,k)=>solid(m,S,{basicMat:true,map:fac[k],ink:.09}));
 // trzepak, maluch, kiosk, latarnie i drzewa
 for(let i=0;i<22;i++){let a=i/22*6.283+.1,d=17+r()*7;tree(E,Math.sin(a)*d,-1,Math.cos(a)*d,1.0+r()*.75,r)}
 let lamps=[];for(let i=0;i<8;i++){let a=i/8*6.283+.35,x=Math.sin(a)*15.5,z=Math.cos(a)*15.5;E.cyl(x,1.6,z,.06,.1,5.2,'#4b5a66',7);E.box(x-Math.sin(a)*.5,4.2,z-Math.cos(a)*.5,.3,.14,1.1,'#ffd98a',a);S.add(glow('#ffc65c',3.4,x-Math.sin(a)*.6,4.1,z-Math.cos(a)*.6,.75))}
 let car=(x,z,ry,c)=>{let m=mat(x,-1,z,0,ry,0,1.5),b=(X,Y,Z,w,h,d,c,k=0)=>E.add(new THREE.BoxGeometry(w,h,d),c,m.clone().multiply(mat(X,Y,Z,0,0,k)));b(0,.48,0,3,.52,1.35,c);b(-.12,.95,0,1.75,.5,1.2,c);b(-.12,.96,0,1.55,.34,1.23,'#9fd6e6');b(1.52,.42,0,.08,.12,1.3,paper);b(1.51,.58,.45,.06,.2,.24,'#ffe9a0');b(1.51,.58,-.45,.06,.2,.24,'#ffe9a0');for(let X of [-.95,.95])for(let Z of [-.62,.62])E.add(new THREE.CylinderGeometry(.29,.29,.16,12),ink,m.clone().multiply(mat(X,.28,Z,Math.PI/2)))};
 car(-9.5,-13.5,.5,'#e4442f');car(11,-12.6,2.7,'#f0b429');car(3.5,-15.5,3.3,'#3f9a8a');car(-13,8,1.4,'#e8e2cf');car(12,10,-.8,'#4a7fc0');
 let kx=-3.5,kz=-17;E.box(kx,.6,kz,4.6,3,2.4,'#d9482f');E.box(kx,.9,kz+1.22,3.6,1.2,.06,'#ffd978');E.box(kx,.2,kz+1.4,4,.12,.5,paper);for(let i=0;i<8;i++)E.box(kx-2.1+i*.6,1.85,kz+1.55,.6,.1,.9,i%2?'#fff1d2':'#c33b2c',0,0,.35);
 let ks=new THREE.Mesh(new THREE.PlaneGeometry(4.8,.95),basic({map:canvasTex(512,100,g=>{g.fillStyle='#1b1030';g.fillRect(0,0,512,100);g.shadowColor='#ff5a2a';g.shadowBlur=16;g.fillStyle='#ffd27a';g.font='bold 66px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('KEBAB U SZWAGRA',256,54)})}));ks.position.set(kx,2.75,kz+1.3);S.add(ks,glow('#ff7a3a',7,kx,2,kz+2,.5));
 solid(E,S,{ink:.03});
 // kratownice i reflektory
 let T=new Mold(),cones=[];for(let sx of [-1,1])for(let sz of [-1,1]){let x=sx*7.6,z=sz*5.9;for(let [a,b] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])T.box(x+a,2.4,z+b,.06,6.8,.06,'#9b6a44');for(let k=0;k<11;k++){T.box(x,-.8+k*.62,z+.2,.55,.05,.05,'#9b6a44',0,k%2?.8:-.8);T.box(x+.2*-sx,-.8+k*.62,z,.05,.05,.55,'#9b6a44',0,0,k%2?.8:-.8)}
  let lx=x-sx*.5,ly=5.3,lz=z-sz*.4,yw=Math.atan2(-lx,-lz);T.box(lx,ly,lz,1.5,.95,.4,'#2b2f3a',yw,0,.55);for(let i=0;i<6;i++){let q=V3((i%3-1)*.44,(i<3?.22:-.22),.24).applyMatrix4(mat(lx,ly,lz,.55,yw,0));S.add(glow('#fff0b4',1.0,q.x,q.y,q.z,.95))}
  let c=cone(9.5,2.6,'#ffd98a',.17);c.position.set(lx,ly,lz);c.quaternion.setFromUnitVectors(V3(0,-1,0),V3(-lx,-ly+.2,-lz).normalize());S.add(c);cones.push(c)}
 for(let s of [-1,1]){T.box(0,5.9,s*5.9,15.4,.07,.07,'#9b6a44');T.box(0,5.5,s*5.9,15.4,.07,.07,'#9b6a44');for(let k=0;k<24;k++)T.box(-7.4+k*.64,5.7,s*5.9,.6,.045,.045,'#9b6a44',0,k%2?.75:-.75)}
 solid(T,S,{ink:.016});
 let beams=[0,1,2].map(i=>{let c=cone(70,5,'#8fd4ff',.13);c.rotation.x=Math.PI;c.position.set(-40+i*38,-1,-85);S.add(c);return c});
 // błyski telefonów
 let fl2=[];for(let i=0;i<12;i++){let a=r()*6.28,g=glow('#ffffff',1.1,Math.sin(a)*8,1,Math.cos(a)*8,0);g.userData.p=r()*9;S.add(g);fl2.push(g)}
 return {scene:S,key,bound:f=>{let d=Math.hypot(f.x,f.z),m=4.12;for(let i=0;i<8;i++){let a=i*Math.PI/4,k=f.x*Math.sin(a)+f.z*Math.cos(a);if(k>m){f.x-=(k-m)*Math.sin(a);f.z-=(k-m)*Math.cos(a);return {nx:-Math.sin(a),nz:-Math.cos(a),i:(i+4)%8}}}return null},
  bump(i){panels[i].w=1},
  update(dt,t,cam,tx,tz){let cx=cam.position.x-tx,cz=cam.position.z-tz,l=Math.hypot(cx,cz)||1;for(let p of panels){let d=(p.dir.x*cx+p.dir.z*cz)/l;p.g.visible=d<.2||cam.position.x*p.dir.x+cam.position.z*p.dir.z<R-.5;if(p.w>0){p.w=Math.max(0,p.w-dt*2);let k=Math.sin(p.w*26)*p.w*.09;p.g.position.set(p.dir.x*(R+k),0,p.dir.z*(R+k))}}
   beams.forEach((b,i)=>{b.rotation.z=Math.sin(t*.35+i*2)*.4});fl2.forEach(g=>{let q=(t*.8+g.userData.p)%5;g.material.opacity=q<.12?1-q/.12:0;if(q>4.95){let a=Math.random()*6.28;g.position.set(Math.sin(a)*8.2,.9+Math.random()*.7,Math.cos(a)*8.2)}})}}
}

function buildBar(){
 let S=new THREE.Scene(),r=seeded(19);S.fog=new THREE.Fog('#152a40',20,80);sky(S);S.add(new THREE.HemisphereLight('#ffe3bd','#3a3f60',1.75));
 let key=new THREE.DirectionalLight('#ffe0a6',2.8);S.add(key,key.target);
 let X=7.2,Z=4.7,H=4.4;
 let ft=canvasTex(512,512,g=>{for(let j=0;j<8;j++)for(let i=0;i<8;i++){g.fillStyle=(i+j)%2?'#7fa5b1':'#3f6478';g.fillRect(i*64,j*64,64,64);g.strokeStyle='#1c3646';g.lineWidth=2;g.strokeRect(i*64,j*64,64,64)}scratch(g,512,512,90,'#12283866');for(let i=0;i<9;i++){g.fillStyle='#2a1c1a33';g.beginPath();g.ellipse(r()*512,r()*512,14+r()*26,8+r()*16,0,0,7);g.fill()}},[3.2,2.1]);
 let fg=new THREE.PlaneGeometry(X*2,Z*2);fg.rotateX(-Math.PI/2);fg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(12).fill(1),3));let fm=new THREE.Mesh(fg,toon({map:ft},'#fff',0));fm.receiveShadow=true;S.add(fm);
 let wt=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#24566c';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=32){g.fillStyle=i%64?'#2a6079':'#1f4d63';g.fillRect(i,0,16,h)}g.fillStyle='#5b3322';g.fillRect(0,h*.68,w,h);for(let i=0;i<w;i+=26){g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(i,h*.7,26,h)}g.fillStyle='#8a5230';g.fillRect(0,h*.665,w,10);scratch(g,w,h,90,'#0d1c2855');for(let i=0;i<6;i++){g.fillStyle='#8fa39a66';g.beginPath();g.ellipse(r()*w,r()*h*.6,9+r()*18,7+r()*11,0,0,7);g.fill()}},[3,1]);
 let walls=[],wall=(w,x,z,ry)=>{let G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;S.add(G);walls.push({g:G,dir:V3(-Math.sin(ry),0,-Math.cos(ry))});return G},pane=(G,w,h,x,y,m,z=0)=>{let p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic({map:m}));p.position.set(x,y,z);G.add(p);return p};
 let back=wall(0,0,-Z,0),front=wall(0,0,Z,Math.PI),left=wall(0,-X,0,Math.PI/2),right=wall(0,X,0,-Math.PI/2);
 // okna z widokiem na osiedle w głębi
 let hole=(G,L,wins)=>{let xs=[-L],M=[];wins.forEach(([a,b])=>{M.push([xs[xs.length-1],a]);pane(G,b-a,1.15,(a+b)/2,.575,wt);pane(G,b-a,H-3.2,(a+b)/2,3.2+(H-3.2)/2,wt);xs.push(b)});M.push([xs[xs.length-1],L]);M.forEach(([a,b])=>pane(G,b-a,H,(a+b)/2,H/2,wt));
  let F=new Mold();wins.forEach(([a,b])=>{let c=(a+b)/2,w=b-a;for(let [x,y,ww,hh] of [[c,1.15,w+.2,.14],[c,3.2,w+.2,.14],[a,2.17,.14,2.1],[b,2.17,.14,2.1],[c,2.17,.08,2.1],[c,2.6,w,.07]])F.box(x,y,.02,ww,hh,.16,'#5b3322');for(let s of [-1,1])for(let k=0;k<3;k++)F.cyl(c+s*(w/2-.08-k*.13),2.3,.14,.075,.11,2.2,k%2?'#a83a30':'#d9643c',7);F.cyl(c,3.42,.14,.03,.03,w+.5,yellow,6,0,Math.PI/2)});solid(F,G,{ink:.012})};
 hole(left,Z,[[-3.1,-.6],[.6,3.1]]);hole(right,Z,[[-3.1,-.6],[.6,3.1]]);pane(back,X*2,H,0,H/2,wt);pane(front,X*2,H,0,H/2,wt);
 let fac=facade(0),BL=new Mold();for(let i=0;i<10;i++){let s=i%2?1:-1;BL.add(new THREE.BoxGeometry(7,12,9),'#fff',mat(s*(24+r()*9),4.5,-18+i*4,0,s*.2,0))}solid(BL,S,{basicMat:true,map:fac,ink:.06});
 // kontuar i regał
 let C=new Mold();C.box(0,.55,1.25,9.2,1.1,.7,'#6b3b22');C.box(0,1.14,1.28,9.6,.12,.95,'#c47a35');C.box(0,.07,1.62,9.3,.14,.06,ink);for(let i=0;i<9;i++){C.box(-4.1+i*1.025,.56,1.62,.8,.72,.05,'#8a4d2a');C.box(-4.1+i*1.025,.56,1.65,.6,.5,.03,'#5b301d')}C.cyl(0,.24,1.85,.04,.04,9.2,'#e8b23c',8,0,Math.PI/2);
 C.box(0,1.75,.16,7.4,3.1,.1,'#3a2018');for(let y of [1.35,1.95,2.55,3.2])C.box(0,y,.3,7.4,.08,.42,'#9a5a30');for(let x of [-3.7,-1.25,1.25,3.7])C.box(x,1.8,.3,.12,3,.44,'#9a5a30');
 let bc=['#3f8f4a','#c9702a','#8ec6d6','#a8322c','#e8c04a','#2f5a4a','#e9e2cf'];for(let j=0;j<3;j++)for(let i=0;i<34;i++){let x=-3.52+i*.214,y=1.39+j*.6;if(Math.abs(Math.abs(x)-1.25)<.12||r()<.08)continue;let c=bc[Math.floor(r()*7)],h=.24+r()*.09;C.cyl(x,y+h/2,.34,.055,.06,h,c,7);C.cyl(x,y+h+.05,.34,.02,.035,.12,c,6);C.box(x,y+h*.45,.4,.08,.09,.02,paper)}
 C.cyl(-.35,1.42,1.2,.05,.06,.5,'#e8b23c',8);C.cyl(.35,1.42,1.2,.05,.06,.5,'#e8b23c',8);C.cyl(0,1.66,1.2,.06,.06,.9,'#e8b23c',8,0,Math.PI/2);for(let x of [-.28,0,.28]){C.cyl(x,1.82,1.24,.025,.025,.22,ink,6);C.cyl(x,1.95,1.24,.05,.05,.08,'#d23a2c',8)}
 C.box(2.6,1.4,1.15,.62,.4,.45,'#5d6b74');C.box(2.6,1.68,1.05,.5,.2,.25,'#9ed3a8',0,0,-.3);for(let i=0;i<5;i++){C.cyl(-2.4+i*.2,1.3,1.2+(i%2)*.14,.06,.05,.2,'#d8eef2',8)}C.cyl(-3.6,1.42,1.2,.16,.16,.44,'#7fa03c',10);C.cyl(-3.6,1.67,1.2,.14,.14,.07,paper,10);C.cyl(-3.15,1.36,1.2,.13,.13,.32,'#d9583a',10);C.cyl(-3.15,1.55,1.2,.12,.12,.06,paper,10);
 for(let i=0;i<4;i++){let x=5.35,y=.55;C.cyl(-5.7+i*.0,.4,1.6,.3,.34,.8,'#8a4d2a',10)}C.cyl(-5.7,.86,1.6,.36,.36,.08,'#c47a35',10);
 solid(C,back,{ink:.012});
 let neon=pane(back,4.2,.82,0,3.78,canvasTex(1024,200,g=>{g.fillStyle='#2a0f16';g.beginPath();g.roundRect(8,8,1008,184,60);g.fill();g.shadowColor='#ff3a2a';g.shadowBlur=30;g.strokeStyle='#ff5a48';g.lineWidth=12;g.beginPath();g.roundRect(26,26,972,148,50);g.stroke();g.fillStyle='#ffe9bd';g.font='bold 128px Gro,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BAR POD BLOKIEM',512,110,900)}),.45);neon.material.transparent=true;let ng=glow('#ff4a34',6.5,0,3.75,.6,.5);back.add(ng);for(let x of [-2.4,0,2.4])back.add(glow('#ffb84a',3.2,x,2.1,.55,.35));
 // tarcza, obrazy, radio, jukebox, stoły
 let dart=canvasTex(256,256,g=>{for(let i=0;i<20;i++){g.beginPath();g.moveTo(128,128);g.arc(128,128,120,i*.314,(i+1)*.314);g.fillStyle=i%2?ink:'#f3e6c4';g.fill()}for(let [q,a] of [[112,'#b8322a'],[66,'#2f8a4a']]){g.strokeStyle=a;g.lineWidth=9;g.beginPath();g.arc(128,128,q,0,7);g.stroke()}g.fillStyle='#b8322a';g.beginPath();g.arc(128,128,12,0,7);g.fill()});
 let dm=new THREE.Mesh(new THREE.CircleGeometry(.5,28),basic({map:dart}));dm.position.set(5.4,2.4,.12);back.add(dm);let pic=(G,x,y,w,h,k)=>{pane(G,w+.16,h+.16,x,y,canvasTex(8,8,g=>{g.fillStyle='#b5792f';g.fillRect(0,0,8,8)}),.06);pane(G,w,h,x,y,canvasTex(128,96,g=>{g.fillStyle=['#7fb6c4','#d98a4a','#94b06a'][k];g.fillRect(0,0,128,96);g.fillStyle=['#4a5f6a','#5a3040','#3a5a4a'][k];g.fillRect(20,30,36,60);g.fillRect(66,44,44,46);g.fillStyle=yellow;for(let i=0;i<8;i++)g.fillRect(26+i%2*14,36+i*6,6,5)}),.08)};
 pic(back,-5.5,2.6,1.3,.95,0);pic(front,-3,2.5,1.4,1,1);pic(front,3.2,2.5,1.2,.9,2);pic(front,0,2.6,1,1.2,0);
 let J=new Mold();J.box(-5.6,.85,.5,1.1,1.7,.7,'#a8322c');J.cyl(-5.6,1.7,.5,.55,.55,.7,'#e8b23c',14,Math.PI/2);J.cyl(-5.6,1.7,.55,.4,.4,.72,'#7fe0d0',14,Math.PI/2);J.box(-5.6,.7,.87,.8,.7,.04,'#ffd978');J.box(5.2,1.1,.12,1.2,2.2,.12,'#7a4426');J.cyl(4.75,1.1,.22,.05,.05,.08,yellow,8);solid(J,front,{ink:.014});front.add(glow('#7fffe0',3,-5.6,1.6,1.1,.5));
 for(let G of [left,right]){let Q=new Mold();for(let x of [-2.6,0,2.6]){Q.box(x,.34,.55,2.1,.4,.75,'#7c2a2a');Q.box(x,.92,.2,2.1,.95,.24,'#9c3630');for(let k=-3;k<4;k++)Q.box(x+k*.28,.92,.335,.03,.8,.03,'#5a1c20')}solid(Q,G,{ink:.014})}
 let D=new Mold();for(let i=-3;i<4;i++)D.box(i*2.1,H-.12,0,.22,.26,Z*2,'#4a2c20');D.box(0,H+.06,0,X*2,.05,Z*2,'#1a2c3c');solid(D,S,{ink:.014});
 let lamps=[];for(let x of [-3,0,3]){let G=new THREE.Group();G.position.set(x,H,-.9);let L=new Mold();L.cyl(0,-.45,0,.018,.018,.9,ink,5);L.cyl(0,-.98,0,.09,.5,.3,'#e0a232',16);solid(L,G,{ink:.014});G.add(glow('#ffdf8a',1.6,0,-1.12,0,.95));let c=cone(3.1,1.7,'#ffd27a',.2);c.position.y=-1.05;G.add(c);S.add(G);lamps.push(G)}
 let sp=[[-5.2,0,-3.3],[5.4,0,-3.25],[5.9,0,-2.6],[-6,0,-2.7],[-2.9,.4,-4.1,.95],[1.7,.42,-4.1,.95],[-4.4,0,3.9],[-2.6,0,4.05],[-1.2,0,3.85],[1,0,4],[2.4,0,3.85],[3.9,0,4]];for(let z of [-1.9,-.7,.5,1.7,2.8])sp.push([-6.4,.05,z],[6.4,.05,z+.2]);let wallsp=sp.map(a=>a);
 let groups=[back,front,left,right],near=[g=>g[2]<-3,g=>g[2]>3.4,g=>g[0]<-6.1,g=>g[0]>6.1];crowd(S,wallsp.filter(g=>g[2]<=3.4),true);let fr=new THREE.Group();S.add(fr);crowd(fr,wallsp.filter(g=>g[2]>3.4),true);
 return {scene:S,key,bar:true,bound:f=>{let n=null;if(f.x>4.9){f.x=4.9;n={nx:-1,nz:0}}if(f.x<-4.9){f.x=-4.9;n={nx:1,nz:0}}if(f.z<-1.9){f.z=-1.9;n={nx:0,nz:1}}if(f.z>2.3){f.z=2.3;n={nx:0,nz:-1}}return n},bump(){lamps.forEach(l=>l.userData.v=(l.userData.v||0)+1.6)},
  update(dt,t,cam,tx,tz){let cx=cam.position.x-tx,cz=cam.position.z-tz,l=Math.hypot(cx,cz)||1;for(let p of walls)p.g.visible=(p.dir.x*cx+p.dir.z*cz)/l<.12;fr.visible=front.visible;lamps.forEach((g,i)=>{let u=g.userData;u.a=(u.a??.05);u.v=((u.v||0)-u.a*9*dt)*Math.exp(-dt*.5);u.a+=u.v*dt;g.rotation.z=u.a+Math.sin(t*1.1+i)*.03});ng.material.opacity=.45+.12*Math.sin(t*7)*Math.sin(t*2.3)}}
}
