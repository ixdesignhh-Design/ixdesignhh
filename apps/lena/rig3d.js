/* iX Face | Lena 3D. A rigid head on a neck: skull, skin, eyeballs, teeth, tongue, lashes and hair are separate parts.
   34 facial muscle movements deform the skin. Head form derived from MakeHuman / MPFB (CC0). Units are portrait pixels. */
'use strict';
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),lerp=(a,b,u)=>a+(b-a)*u;
const CX=836,CY=470,DIST=2600,PIVOT=[848,592,-55];
const VS=`attribute vec3 pos;attribute vec2 uv;attribute vec4 shade;uniform vec4 view;uniform float dist;varying vec2 t;varying vec4 s;
void main(){t=uv;s=shade;float w=dist-pos.z;gl_Position=vec4((pos.xy-vec2(${CX}.,${CY}.))*dist*view.xy+view.zw*w,(w-2600.)/1200.*w,w);}`;
const FS={
 flat:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;void main(){vec4 c=texture2D(tex,t);gl_FragColor=vec4(c.rgb*s.x*s.w,c.a*s.w);}`,
 skin:`precision highp float;uniform sampler2D tex,side,smile,open,lids,portrait,closed;uniform float blink;varying vec2 headUV;uniform vec3 jawPose;uniform vec2 expr;uniform float awake,turn;varying vec2 t;varying vec4 s,e0,e1;void main(){float cut=1.-smoothstep(2.04,3.04,s.w);if(cut<.02)discard;vec4 c=texture2D(tex,t);vec2 lq=(t*vec2(1672.,941.)-vec2(640.,290.))/vec2(420.,150.);if(awake>0.&&lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.)c.rgb=mix(c.rgb,texture2D(lids,lq).rgb,awake);c.rgb=mix(c.rgb,texture2D(side,e0.xy).rgb,e1.z*smoothstep(.0,.15,t.x<.505?turn:-turn));
 vec2 w=expr*e1.w;c.rgb=mix(c.rgb,texture2D(smile,e0.zw).rgb,w.x);c.rgb=mix(c.rgb,texture2D(open,e1.xy).rgb,w.y);if(gl_FrontFacing==false&&s.w>1.5)discard;float a=cut;c.rgb*=1.-.19*smoothstep(2.,2.52,s.w);
 float neck=clamp(2.-s.w,0.,1.);float sideX=abs(t.x*1672.-845.);float along=t.y*941.+sideX*sideX*.00312;neck=max(neck,smoothstep(686.,703.,along)*(1.-smoothstep(122.,163.,sideX)));
 if(neck>.001){
  vec2 at=t*vec2(1672.,941.);
  float off=at.x-845.;
  float u=abs(off);
  float limit=max(17.,min(133.,139.-max(0.,at.y-693.)*.79));
  float dx=clamp(off,-limit,limit);dx=mix(dx,off*.68,smoothstep(773.,833.,at.y)*(.96-smoothstep(29.,53.,u)*.96));
  float y0=704.-.00325*dx*dx;
  float sy=max(at.y,y0+.20*(y0-at.y));
  vec3 skinN=texture2D(portrait,vec2(845.+dx,min(870.,sy))/vec2(1672.,941.)).rgb;
  float edge=smoothstep(121.,158.,u);
  float under=1.-smoothstep(-20.,55.,at.y-y0-jawPose.x*22.-jawPose.y*70.-jawPose.z*off);
  skinN*=mix(1.,.91,under)*mix(1.,.79,edge);
  skinN+=edge*(off<0.?vec3(.00,.09,.13):vec3(.035,.025,.06));
  c.rgb=mix(c.rgb,skinN,neck);
 }
 float lidMix=smoothstep(.56,.96,blink)*(1.-smoothstep(25.,52.,abs(headUV.y-365.)))*(1.-smoothstep(130.,172.,abs(headUV.x-845.)));
 if(lidMix>.001)c.rgb=mix(c.rgb,texture2D(closed,headUV/vec2(1672.,941.)).rgb,lidMix);
 vec3 k=c.rgb*mix(s.x,1.,lidMix)+vec3(.10,.42,.46)*s.y+vec3(.34,.27,.52)*s.z;gl_FragColor=vec4(k*c.a*a,c.a*a);}`,
 // Per-fragment light from the aperture of the current lip mesh. Texture is premultiplied.
 enamel:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;
 void main(){
  vec4 raw=texture2D(tex,t);
  float nearEdge=smoothstep(-1.8,9.,s.y);
  float spill=smoothstep(-2.,4.,s.z);
  float lit=(.66+.34*nearEdge)*(.91+.09*spill)*s.x;
  vec3 ivory=raw.rgb*vec3(1.034,1.04,1.05);
  vec3 light=ivory*lit+raw.a*vec3(.043,.014,.009)*(1.-lit);
  float incisal=smoothstep(78.,94.,120.*t.y);
  light=mix(light,light*vec3(.972,.99,1.012),incisal);
  gl_FragColor=vec4(light,raw.a)*s.w;
 }`,
 oral:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;
 void main(){
  vec4 raw=texture2D(tex,t);
  float u=abs(t.x-.5)*2.;
  float wall=1.-smoothstep(.41,.70,u);
  float floorLight=smoothstep(.22,.54,t.y);
  float shadow=(.70+.30*smoothstep(-1.,7.,s.y))*(.50+.50*smoothstep(1.,16.,s.z));
  float a=raw.a*wall*s.w;
  vec3 light=raw.rgb*vec3(1.065,1.026,1.033)*s.x*shadow;
  light+=raw.a*(1.-floorLight)*vec3(.04,.009,.014);
  gl_FragColor=vec4(light*wall*s.w,a);
 }`,
 throat:`precision highp float;varying vec2 t;varying vec4 s;
 void main(){
  float x=abs(2.*t.x-1.);
  vec3 deep=vec3(.122,.032,.043),bounce=vec3(.34,.122,.133);
  vec3 c=mix(deep,bounce,smoothstep(.22,.94,t.y)*.86);
  c*=1.-smoothstep(.35,.76,x)*.41;
  c+=vec3(.12,.039,.024)*smoothstep(.62,.85,x);
  gl_FragColor=vec4(c,1.);
 }`,
 plain:`precision highp float;varying vec2 t;varying vec4 s;void main(){gl_FragColor=vec4(s.rgb*s.a,s.a);}`,
 eye:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;uniform vec4 gaze;uniform vec2 lidY;
 void main(){vec2 q=(t*gaze.z-gaze.xy-vec2((.5-gaze.w)*2.1,3.0))*.936;q=clamp(q,vec2(-63.),vec2(63.));vec3 k=texture2D(tex,vec2((q.x+64.)/256.+gaze.w*.5,(q.y+64.)/128.)).rgb;
 float up=t.y-lidY.x-.15*t.x*t.x;
 float rim=smoothstep(17.,22.,length(q)),canthus=smoothstep(.29,.83,abs(t.x));
 float occlusion=1.-smoothstep(-.045,.39,up);
 k*=1.-occlusion*mix(.32,.54,lidY.y);
 k*=1.-.26*canthus;k+=vec3(.034,.032,.031)*rim*(1.-canthus)*(1.-occlusion);
 k+=rim*mix(vec3(.019,.011,.008),vec3(.073,.017,.011),canthus);
 k*=mix(1.024,.98,rim);
 gl_FragColor=vec4(k,1.);}`};
class Portrait{
 constructor(canvas,data,images){
 this.canvas=canvas;const g=this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:"high-performance"});if(!g)throw Error('WebGL');
 const n=new DataView(data).getUint32(0,true),J=this.info=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n))),base=4+n;
 const A=k=>{const [o,c,t]=J.meta[k];return new({f:Float32Array,H:Uint16Array,h:Int16Array,B:Uint8Array}[t])(data,base+o,c)};
 this.rest=A('pos');this.uv=A('uv');this.w=A('w');this.localVBO=g.createBuffer();this.ex=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ex);g.bufferData(g.ARRAY_BUFFER,A('ex'),g.STATIC_DRAW);this.tri=A('tri');this.ton=A('ton');this.N=this.rest.length/3;this.inner=A('inner');this.tint=A('tint');this.rims=[A('rimA'),A('rimB')];
 this.units={};for(const u of J.units){this.units[u]={i:A('i:'+u),d:A('d:'+u)}}
 // Malar fat pads lift into the lower eyelids during a smile.
 this.cheeks=[];this.corners=[];this.lipSeal=[];
 for(let i=0;i<this.N;i++){
  const a=this.uv[i*2]-845,b=this.uv[i*2+1]-472;
  const g=Math.exp(-(((Math.abs(a)-125)/60)**2+(b/61)**2))*smooth((this.rest[3*i+2]+45)/55);
  if(g>.005)this.cheeks.push([i*3,g,Math.sign(a)])
 }
 // Scale the opening about each eye independently, keeping pupil spacing fixed.
 this.lidZone=[];
 for(const {c:[cx,cy,cz]} of this.info.eyes){
  for(let i=0;i<this.N*3;i+=3){
   const dx=this.rest[i]-cx,dy=this.rest[i+1]-cy-5;
   if(this.rest[i+2]<cz-3)continue;
   const a=1-smooth((Math.hypot(dx/46,dy/21)-.88)/.87);
   if(a>0)this.lidZone.push([i,cx,cy+6,a]);
  }
 }
 for(let i=0;i<this.N;i++){
  const u=this.uv[i*2]-846,v=this.uv[i*2+1]-570;
  if(v>=3.65&&Math.abs(u)<78&&v<62&&this.rest[3*i+2]>64){
   const below=smooth((v-3.65)/1.55)*(1-smooth((v-9)/53));
   this.lipSeal.push([i,6*below*(1-smooth((Math.abs(u)-23)/55))])
  }
  const amount=smooth((Math.abs(u)-54)/25)*(1-smooth((Math.abs(u)-79)/28))*(1-smooth((Math.abs(v)-6)/21));
  if(amount>.001&&this.rest[3*i+2]>54)this.corners.push([3*i,amount,u>0]);
 }
 // Neck follows head at the jaw and jacket at its base. Keep the two borders in the same frame.
 this.neck=new Float32Array(this.N);
 for(let i=0;i<this.N;i++){
  const y=this.uv[i*2+1],z=this.rest[i*3+2],x=Math.abs(this.uv[i*2]-845);
  this.neck[i]=smooth((y-565)/88)*smooth((65-z)/92);
  this.w[i]=lerp(this.w[i],1-smooth((y-568)/205),this.neck[i]*.80);
 }
 this.x=new Float32Array(this.rest.length);this.nor=new Float32Array(this.rest.length);this.nor0=null;
 this.prog={};for(const k in FS)this.prog[k]=this.program(k==='skin'?VS.replace('uniform vec4 view','attribute vec3 localPoint;attribute vec4 a0,a1;varying vec4 e0,e1;varying vec2 headUV;uniform vec4 view').replace('t=uv;','t=uv;e0=a0;e1=a1;headUV=vec2(836.,470.)+(localPoint.xy-vec2(836.,470.))*dist/(dist-localPoint.z);'):VS,FS[k]);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 this.tex={};for(const k in images)this.tex[k]=this.texture(images[k]);
 g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 this.build();this.resize()
 }
 program(v,f){const g=this.gl,p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
 ['pos','uv','shade','a0','a1','localPoint'].forEach((a,i)=>g.bindAttribLocation(p,i,a));g.linkProgram(p);const u={};for(const k of ['view','dist','tex','gaze','lidY','side','smile','open','expr','lids','awake','turn','portrait','jawPose','closed','blink'])u[k]=g.getUniformLocation(p,k);return {p,u}}
 texture(im){const g=this.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);return t}
 part(prog,tex,verts,idx,opt={}){const g=this.gl,p={prog,tex,n:verts,data:new Float32Array(verts*9),idx:new Uint16Array(idx),vb:g.createBuffer(),ib:g.createBuffer(),...opt};
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,p.ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,p.idx,g.STATIC_DRAW);return p}
 static quads(nx,ny){const o=[];for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const a=y*nx+x;o.push(a,a+1,a+nx,a+1,a+nx+1,a+nx)}return o}
 build(){
 const J=this.info,q=Portrait.quads;
 this.skin=this.part('skin','skin',this.N,this.tri);this.tongue=null;
 this.plate=this.part('flat','bg',4,[0,1,2,1,3,2]);this.bun=this.part('flat','bun',4,[0,1,2,1,3,2]);this.body=this.part('flat','body',9*24,q(24,9));
 // hair sheet over the skull
 const [hx,hy]=J.hair,[o,c]=J.meta.hair;this.hairRest=new Float32Array(this.rest.buffer,this.rest.byteOffset-J.meta.pos[0]+o,c);this.hair=this.part('flat','hair',hx*hy,q(hx,hy));
 this.ears=[0,1].map(()=>this.part('flat','ears',9*5,q(9,5)));
 // eyeballs
 this.eyeUnit=[];
 for(let b=0;b<20;b++)for(let a=0;a<28;a++){
  const u=(a/27*2-1)*1.35,v=(b/19*2-1)*1.25;
  this.eyeUnit.push([Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)])
 }
 this.eyeN=[28,20];this.eyes=J.eyes.map(()=>this.part('eye','eyes',28*20,q(28,20)));
 // teeth and tongue: photographed, on curved sheets behind the lips
 this.teeth=this.part('enamel','teeth',23*7,q(23,7));this.mouth=this.part('oral','mouth',23*15,q(23,15));
 this.cave=this.part('throat',null,4,[0,1,2,1,3,2]);
 // lashes
 this.lash=J.eyes.map((e,ei)=>{const L=[];const rnd=(a)=>Math.abs(Math.sin(a*91.7+ei*13.1))%1;for(let i=0;i<88;i++){const u=(i+.5*rnd(i))/88;L.push({u,len:(7+11*smooth(1.25-u*1.1)+5*rnd(i*3))*(u>.93?.5:1),fan:(.62-u)*1.25+(rnd(i*7)-.5)*.35,w:.42+.3*rnd(i*5)})}
 const idx=[];for(let i=0;i<L.length;i++){const b=i*7;idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4,b+4,b+5,b+6)}
 const rb=L.length*7;for(const k of q(26,2))idx.push(rb+k);return this.part('plain',null,rb+52,idx,{L})});
 }
 resize(){
 const cap=this.pixelBudget||1650000;
 const r=Math.min(devicePixelRatio||1,2.4,Math.sqrt(cap/(innerWidth*innerHeight)),2400/Math.max(innerWidth,innerHeight));
 const w=Math.max(1,Math.round(innerWidth*r)),h=Math.max(1,Math.round(innerHeight*r));
 if(this.canvas.width!==w)this.canvas.width=w;
 if(this.canvas.height!==h)this.canvas.height=h;
 this.gl.viewport(0,0,w,h)
 }
 add(name,k,side){if(Math.abs(k)<.002)return;const {i,d}=this.units[name],x=this.x,R=this.rest;k/=50;
 if(side===undefined)for(let a=0;a<i.length;a++){const v=i[a]*3;x[v]+=d[a*3]*k;x[v+1]+=d[a*3+1]*k;x[v+2]+=d[a*3+2]*k}
 else for(let a=0;a<i.length;a++){const v=i[a]*3,m=k*smooth(.5+side*(R[v]-848)/90);x[v]+=d[a*3]*m;x[v+1]+=d[a*3+1]*m;x[v+2]+=d[a*3+2]*m}}
 muscles(p){
 if(p.raw){for(const k in p.raw)this.add(k,p.raw[k]);return}
 const both=(n,k)=>{this.add(n.replace('*','left'),k);this.add(n.replace('*','right'),k)};
 const o=clamp(p.open,0,1.15),r=clamp(p.round),s=p.smile,wide=clamp(p.wide),teeth=clamp(p.teeth);
 // photographed shapes carry open vowels and the real smile, muscles do the rest
 const grin=smooth((s-.30)/.88),ow=o*(1-.85*r)*(1-.25*wide)*.72,sw=clamp(grin*.72+wide*.13*(1-r)+teeth*.05*(1-r))*(1-.35*ow);
 this.ow=ow*(1-.4*sw);this.sw=sw;this.add('photo-open',ow);this.add('photo-smile',sw);
 const mo=o*r*.42+o*wide*.10;this.add('mouth-open',mo);this.jaw=ow*.6+mo;
 this.add('mouth-pursing',r*.55);this.add('mouth-protusion',r*.28);
 this.add('mouth-parling',teeth*.16*(1-r*.6));this.add('mouth-corner-puller',clamp(s,0,.6)*.5*(1-grin));this.add('mouth-depression',Math.max(0,-s)*.42);
 this.add('mouth-compression',p.tuck*.42);
 if(p.skew)this.add('mouth-corner-puller',p.skew*.3,p.skew>0?1:-1),this.add('mouth-retraction',Math.abs(p.skew)*.25,p.skew>0?1:-1);
 both('eyebrows-*-up',Math.max(0,p.brow)/19);both('eyebrows-*-down',Math.max(0,-p.brow)/24+p.frown*.22);both('eyebrows-*-inner-up',p.inner/13);
 both('nose-*-elevation',Math.max(0,s)*.12+p.frown*.12);both('nose-*-dilatation',(p.breathe<-5?.25:0)+p.open*.12);
 this.add('neck-platysma',o*.1);
 for(const [j,g,side] of this.cheeks){
  const k=g*clamp(s+side*p.skew*.48)*(1-.28*o);
  this.x[j]+=side*2.7*k;this.x[j+1]-=8.5*k;this.x[j+2]+=5*k;
 }
 const sq=clamp(p.squint+.106*clamp(s),-.22,.48);if(sq>0)both('eye-*-slit',sq*1.15);else both('eye-*-opened-up',-sq*1.1);
 const b=p.blink;if(b>0)both('eye-*-closure',b*(this.close||1)*(1-.2*Math.max(0,sq)));
 }
 normals(out){const x=this.x,t=this.tri,n=out;n.fill(0);
 for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],vx=x[c]-x[a],vy=x[c+1]-x[a+1],vz=x[c+2]-x[a+2];
 const p=uz*vy-uy*vz,q=ux*vz-uz*vx,r=uy*vx-ux*vy;n[a]+=p;n[a+1]+=q;n[a+2]+=r;n[b]+=p;n[b+1]+=q;n[b+2]+=r;n[c]+=p;n[c+1]+=q;n[c+2]+=r}
 for(let i=0;i<n.length;i+=3){const l=Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}}
 draw(p){
 const g=this.gl,W=this.canvas.width,H=this.canvas.height,fit=Math.min(H/1085,W/640),scale=fit*(p.zoom||1),lift=-(H/scale-1085)*.42-78,x=this.x,N=this.N;
 x.set(this.rest);this.jaw=0;this.muscles(p);
 const inset=1-clamp(p.eyeSize??.95,.86,1);
 if(inset)for(const [i,cx,cy,w] of this.lidZone){
  const k=w*inset;
  x[i]+=(cx-x[i])*k;
  x[i+1]+=(cy-x[i+1])*(2.45*k);
 }
 // Narrow the buccal commissures gradually, keeping a soft taper at the corners.
 const smileSeal=smooth((p.smile-.43)/.60)*(1-smooth(p.open/.32));
 if(smileSeal>0)for(const [id,k] of this.lipSeal)x[id*3+1]-=smileSeal*k;
 const pocket=clamp((x[493*3+1]-x[474*3+1]-2)/24);
 for (const [j,amount,right] of this.corners){
  const axis=right?x[2615*3+1]:x[418*3+1];
  x[j+1]+=(axis+5.4-x[j+1])*amount*pocket*.52;
  x[j]+=(right?-1:1)*amount*pocket*3.1;
 }
 // lids and skin slide over the eyeballs and never cut them
 this.info.eyes.forEach((e,k)=>{const [cx,cy,cz]=e.c,R=this.eyeR(k)+1.1,set=this.near||(this.near=this.info.eyes.map(q=>{const o=[];for(let i=0;i<N;i++)if(Math.hypot(this.rest[i*3]-q.c[0],this.rest[i*3+1]-q.c[1],this.rest[i*3+2]-q.c[2])<q.r*1.7&&this.rest[i*3+2]>q.c[2]-8)o.push(i*3);return o}));
 for(const i of set[k]){const a=x[i]-cx,b=x[i+1]-cy,c=x[i+2]-cz,l=Math.hypot(a,b,c);if(l<R){const f=R/l;x[i]=cx+a*f;x[i+1]=cy+b*f;x[i+2]=cz+c*f}}});
 if(!this.nor0){const save=x.slice();x.set(this.rest);this.nor0=new Float32Array(x.length);this.normals(this.nor0);x.set(save)}
 this.normals(this.nor);
 this.awake=1-smooth(Math.max(p.blink*4.5,(p.squint-.12)*3.2,-p.squint*2));
 // rigid head motion about the neck, fading out down the neck
 const Y=p.yaw,P=.122*Math.tanh(p.pitch/.122),Z=.116*Math.tanh(p.roll/.116),cyw=Math.cos(Y),syw=Math.sin(Y),cp=Math.cos(P),sp=Math.sin(P),cr=Math.cos(Z),sr=Math.sin(Z);
 const rot=(a,b,c)=>{let X=a*cyw+c*syw,C=c*cyw-a*syw;let B=b*cp-C*-sp;C=C*cp-b*sp;return [X*cr-B*sr,X*sr+B*cr,C]};
 const sh=p.shift||0,nod=p.nod||0,br=p.breathe||0,bodyX=sh*.68+Y*21,[Px,Py,Pz]=PIVOT;
 // Same transform for skin, lashes, hair, jaw, neck and clothing.
 const xx=cyw*cr+syw*sp*sr,xy=-cp*sr,xz=syw*cr-cyw*sp*sr;
 const yx=cyw*sr-syw*sp*cr,yy=cp*cr,yz=syw*sr+cyw*sp*cr;
 const zx=-syw*cp,zy=-sp,zz=cyw*cp;
 const liftY=p.rise||0,tilt=p.shoulder||0,breath=br*.82+liftY*.62;
 const place=(a,b,c,w)=>{const q=rot(a-Px,b-Py,c-Pz);return [lerp(a,q[0]+Px,w)+lerp(bodyX,sh,w),lerp(b,q[1]+Py,w)+breath+((a-846)*tilt)*(1-w)+liftY*.38*w,lerp(c,q[2]+Pz,w)]};
 const put=(d,i,v,u,t,s0,s1,s2,s3)=>{i*=9;d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2];d[i+3]=u;d[i+4]=t;d[i+5]=s0;d[i+6]=s1;d[i+7]=s2;d[i+8]=s3};
 const lip=this.info.lip,mx=(lip[2][0]+lip[3][0])/2,ly=lip[0][1];
 const S=this.skin.data,n=this.nor,n0=this.nor0;
 // Hot loop writes interleaved vertices directly without per-vertex objects.
 for(let i=0;i<N;i++){
  const j=i*3,h=i*9,w=this.w[i],a=x[j]-Px,b=x[j+1]-Py,c=x[j+2]-Pz;
  S[h]=x[j]+(a*(xx-1)+b*xy+c*xz)*w+bodyX+(sh-bodyX)*w;
  S[h+1]=x[j+1]+(a*yx+b*(yy-1)+c*yz)*w+breath+(x[j]-846)*tilt*(1-w)+liftY*.38*w;
  S[h+2]=x[j+2]+(a*zx+b*zy+c*(zz-1))*w;
  S[h+3]=this.uv[i*2]/1672;S[h+4]=this.uv[i*2+1]/941;
  const A=n[j],B=n[j+1],C=n[j+2];
  const nx=A+(A*(xx-1)+B*xy+C*xz)*w,ny=B+(A*yx+B*(yy-1)+C*yz)*w,nz=C+(A*zx+B*zy+C*(zz-1))*w;
  const e=clamp(1-nz),e0=clamp(1-n0[j+2]);
  S[h+5]=clamp(1+.69*(-.10*(nx-n0[j])-.34*(ny-n0[j+1])+.93*(nz-n0[j+2])),.35,1.52);
  S[h+6]=.55*Math.max(0,clamp(-nx-.45)*e-clamp(-n0[j]-.45)*e0);
  S[h+7]=.45*Math.max(0,clamp(nx-.45)*e-clamp(n0[j]-.45)*e0);
  S[h+8]=this.inner[i]?3.4:2-this.neck[i]
 }

 // Project selected vertices of this specific Lena rig before head rotation.
 // The lower edge follows the mandible, even with no sound (smiling or laughing).
 const lipY=i=>CY+(x[3*i+1]-CY)/(1-x[3*i+2]/DIST);
 const top=lipY(474),bottom=lipY(493),gap=Math.max(0,bottom-top-2.6);
 const light=smooth((gap-2)/24),tip=clamp((p.tongue||0)+.76*(p.th||0));
 const lz=this.info.lipz[0],W3=(X,y,z)=>[CX+(X-CX)*(1-z/DIST),CY+(y-CY)*(1-z/DIST),z];
 const upper=[418,469,470,472,474,2665,2663,2662,2615].map(lipY);
 const lower=[437,476,481,517,493,2701,2673,2668,2634].map(lipY);
 const at=(row,u)=>{const a=clamp(4+4*u,0,7.999),i=Math.floor(a);return lerp(row[i],row[i+1],a-i)};
 // Fixed upper arch. The exposed area comes from the lip shape, not jaw-driven transparency.
 const reveal=smooth((gap-.6)/7);
 const arch=this.teeth.data;
 for(let c=0;c<23;c++){
  const X=736+c*10,q=(X-846)/118,z=lz-21-(1-Math.sqrt(Math.max(0,1-q*q)))*105;
  const u=(X-846)/(71+24*this.sw),side=smooth((Math.abs(X-846)-39)/49);
  const k=(.89+.095*light)*(1-.38*side)*(1-.066*p.round)*(1-.15*Y*q);
  const upperY=at(upper,u),lowerY=at(lower,u);
  for(let r=0;r<7;r++){
   const y=500+r*20-6.5;
   put(arch,r*23+c,place(...W3(846+(X-846)*1.075,y,z),1),c/22,r/6,k,y-upperY,lowerY-y,reveal*(1-smooth((Math.abs(X-846)-58)/20)));
  }
 }
 // The atlas has the moist anterior surface at rows 88..105 and the lower incisors at 106..114.
 // Attach the anterior edge to the lower lip and curl the tip independently on lingual sounds.
 const mouth=this.mouth.data;
 const grin=smooth((p.smile-.36)/.64)*(1-smooth(p.open/.49));
 const edge=bottom+lerp(11,-5.7,smooth((gap-16)/41))+grin*15+1.6*p.round;
 const depth=clamp((edge-575)/55);
 for(let c=0;c<23;c++){
  const u=c/11-1,side=u*u,X=846+u*115,center=1-smooth(Math.abs(u)*1.62);
  for(let r=0;r<15;r++){
   const row=14+r*9,anterior=smooth((row-49)/49)*(1-smooth((row-105)/5));
   const rise=tip*center*anterior*Math.min(14,gap*.53);
   const y=edge+(row-105)*(.56+.42*depth)-rise-6*side;
   const z=lz-43-68*side-(116-row)*.74+rise*.85-15*depth;
   const k=(.77+.225*smooth((gap-16)/34))*(1-.41*side)*(1-.4*grin)*(1-.055*p.round);
   put(mouth,r*23+c,place(...W3(X,y,z),1),c/22,row/190,k,bottom-y,y-581+rise*.66,smooth((gap-3)/10));
  }
 }
 const cave=this.cave.data;
 for(let i=0;i<4;i++){
  const u=i%2,v=i>>1;
  put(cave,i,place(...W3(716+260*u,510+(bottom-465)*v,-28),1),u,v,1,1,1,1)
 }
 // eyes
 const lid=this.info.eyes.map((e,k)=>{const r=this.rims[k],m=r[Math.floor(r.length*.5)]*3;return (x[m+1]-e.c[1])/this.eyeR(k)});
 this.info.eyes.forEach((e,k)=>{const d=this.eyes[k].data,[nx,ny]=this.eyeN,R=this.eyeR(k);for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const q=this.eyeUnit[b*nx+a];
 put(d,b*nx+a,place(e.c[0]+q[0]*R,e.c[1]+q[1]*R,e.c[2]+q[2]*R,1),q[0],q[1],q[2],1,0,0)}});
 const lashFade=(1-this.awake)*(1-smooth((p.blink-.4)/.55));
 // lashes rooted on the lid edge
 this.lash.forEach((part,k)=>{const r=this.rims[k],e=this.info.eyes[k],d=part.data,R=this.eyeR(k),out=k?1:-1;
 const at=u=>{const f=u*(r.length-1),i=Math.min(r.length-2,f|0),a=r[i]*3,b=r[i+1]*3,t=f-i;return [lerp(x[a],x[b],t),lerp(x[a+1],x[b+1],t),lerp(x[a+2],x[b+2],t)]};
 part.L.forEach((h,i)=>{const o=at(h.u);let a=o[0]-e.c[0],b=o[1]-e.c[1],c=o[2]-e.c[2];const l=Math.hypot(a,b,c);a/=l;b/=l;c/=l;
 const open=clamp((e.c[1]-o[1])/R*3+.35),L=h.len;const dir=[a*.5+out*h.fan*.75,b*.35+lerp(.62,-.30,open),c*.75],curl=lerp(-.10,-.95,open);
 const P=[0,.4,.75,1].map(t=>[o[0]+a*1.2+dir[0]*L*t,o[1]+b*.5+dir[1]*L*t+curl*L*t*t*.62,o[2]+c*1.6+dir[2]*L*t]);
 [0,1,2].forEach(m=>{const q=P[m],ww=h.w*(1-m*.27);put(d,i*7+m*2,place(q[0]-ww,q[1],q[2],1),0,0,.05,.035,.032,.82*lashFade);put(d,i*7+m*2+1,place(q[0]+ww,q[1],q[2],1),0,0,.05,.035,.032,.82*lashFade)});put(d,i*7+6,place(...P[3],1),0,0,.05,.035,.03,.5*lashFade)});
 const rb=part.L.length*7;for(let i=0;i<26;i++){const u=i/25,o=at(u),t=2.9*smooth(u<.5?1.6:(1-u)*3.2);const a=(o[0]-e.c[0])/R,c=(o[2]-e.c[2])/R;put(d,rb+i,place(o[0]+a*1.6,o[1]-t*.75,o[2]+c*1.8,1),0,0,.05,.032,.03,0);put(d,rb+26+i,place(o[0]+a*1.4,o[1]+t*.35,o[2]+c*1.8,1),0,0,.05,.032,.03,.95*smooth(Math.min(u,1-u)*12)*lashFade)}});
 // photographed ears, angled back from the cheek
 this.ears.forEach((part,k)=>{const d=part.data,x0=k?1005:575,z0=this.info.earz[k];for(let r=0;r<5;r++)for(let c=0;c<9;c++){const X=x0+c*110/8,Yy=305+r*50,out=k?(X-1034):(656-X),z=z0+34-Math.max(0,out)*.7;
 put(d,r*9+c,place(CX+(X-CX)*(1-z/DIST),CY+(Yy-CY)*(1-z/DIST),z,1),(c/8*110+k*110)/220,r/4,1,0,0,1)}});
 // hair, bun, clothes, background
 {const h=this.hairRest,d=this.hair.data;for(let i=0;i<h.length/5;i++){const a=i*5;put(d,i,place(h[a],h[a+1],h[a+2],1),h[a+3]/1672,(h[a+4]+60)/1001,1,0,0,1)}}
 const flat=(part,x0,y0,x1,y1,z,w)=>{const u=(X,z)=>CX+(X-CX)*(1-z/DIST),v=(Yy,z)=>CY+(Yy-CY)*(1-z/DIST);[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].forEach(([a,b],i)=>put(part.data,i,w?place(u(a,z),v(b,z),z,w):[u(a,z)-(sh*.0),v(b,z),z],a/1672,b/941,1,0,0,1))};
 flat(this.plate,0,0,1672,941,0,0);{const d=this.plate.data;for(const i of [0,1])d[i*9+1]=-900;for(const i of [2,3])d[i*9+1]=1900}flat(this.bun,600,470,712,616,-120,.9);
 {const d=this.body.data;for(let r=0;r<9;r++)for(let i=0;i<24;i++){const a=240+i/23*1200,b=r?937+(r-1)*36:630,v=r?(r%2?937:923):630;put(d,r*24+i,[a+bodyX+(r>1?(a-846)*(b-937)*.0011:0),r===8?1900:b+breath+tilt*(a-846)+br*(r?.31:0)+(p.sigh||0)*1.5,0],a/1672,v/941,[1,1,.80,.62,.46,.33,.23,.15,.08][r],0,0,1)}}
 // paint
 g.depthMask(true);g.clearColor(.012,.035,.055,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 const vx=2*scale/W,view=[vx,-2*scale/H,(CX-(p.center||841))*vx,1-2*(CY-lift)*scale/H];
 const paint=(part,depth,write=depth)=>{const pr=this.prog[part.prog];g.useProgram(pr.p);g.uniform4fv(pr.u.view,view);g.uniform1f(pr.u.dist,DIST);
 if(part.tex){g.bindTexture(g.TEXTURE_2D,this.tex[part.tex]);g.uniform1i(pr.u.tex,0)}
 if(part===this.skin){g.uniform3f(pr.u.jawPose,this.jaw,P,Z);g.uniform1f(pr.u.blink,p.blink);['side','smile','open','lids','portrait','closed'].forEach((k,i)=>{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,this.tex[k]);g.uniform1i(pr.u[k],i+1)});g.activeTexture(g.TEXTURE0);g.uniform2f(pr.u.expr,this.sw||0,this.ow||0);g.uniform1f(pr.u.awake,this.awake);g.uniform1f(pr.u.turn,Y);
 g.bindBuffer(g.ARRAY_BUFFER,this.localVBO);g.bufferData(g.ARRAY_BUFFER,x,g.DYNAMIC_DRAW);g.enableVertexAttribArray(5);g.vertexAttribPointer(5,3,g.FLOAT,false,12,0);g.bindBuffer(g.ARRAY_BUFFER,this.ex);for(const [a,o] of [[3,0],[4,16]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,4,g.FLOAT,false,32,o)}}else{g.disableVertexAttribArray(3);g.disableVertexAttribArray(4);g.disableVertexAttribArray(5)}
 depth?g.enable(g.DEPTH_TEST):g.disable(g.DEPTH_TEST);g.depthMask(write);
 g.bindBuffer(g.ARRAY_BUFFER,part.vb);g.bufferData(g.ARRAY_BUFFER,part.data,g.DYNAMIC_DRAW);for(const [a,s,o] of [[0,3,0],[1,2,12],[2,4,20]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,s,g.FLOAT,false,36,o)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,part.ib);g.drawElements(g.TRIANGLES,part.idx.length,g.UNSIGNED_SHORT,0)};
 this.plateWide(view,scale);
 paint(this.plate,false);paint(this.bun,false);
 const pe=this.prog.eye;this.eyes.forEach((e,k)=>{g.useProgram(pe.p);const E=this.info.eyes[k];g.uniform4f(pe.u.gaze,clamp(p.look*1.14-p.yaw*(p.free===undefined?1:p.free)*46,-13,13),clamp(p.glance*.96-p.pitch*(p.free===undefined?1:p.free)*40,-7,6),this.eyeR(k)*DIST/(DIST-E.c[2])/(1-inset*.56),k);g.uniform2f(pe.u.lidY,lid[k],Math.max(.49,smooth(p.blink*2.5+Math.max(0,p.squint)*.85)));paint(e,true)});
 paint(this.cave,false);paint(this.mouth,false);paint(this.teeth,false);paint(this.skin,true);for(const e of this.ears)paint(e,true,false);
 this.lash.forEach(l=>paint(l,true,false));paint(this.hair,true,false);paint(this.body,false);
 }
 plateWide(){const d=this.plate.data,W=this.canvas.width/this.canvas.height*941;{const w=Math.max(1672,W*2.2);d[0]=d[18]=CX-w/2;d[9]=d[27]=CX+w/2}}
 eyeR(k){return this.info.eyes[k].r}
}
