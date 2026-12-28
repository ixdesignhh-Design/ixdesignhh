/* iX Face | Lena 3D. A rigid head on a neck: skull, skin, eyeballs, teeth, tongue, lashes and hair are separate parts.
   34 facial muscle movements deform the skin. Head form derived from MakeHuman / MPFB (CC0). Units are portrait pixels. */
'use strict';
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),lerp=(a,b,u)=>a+(b-a)*u;
const CX=836,CY=470,DIST=2600,PIVOT=[848,592,-55];
const VS=`attribute vec3 pos;attribute vec2 uv;attribute vec4 shade;uniform vec4 view;uniform float dist;varying vec2 t;varying vec4 s;
void main(){t=uv;s=shade;float w=dist-pos.z;gl_Position=vec4((pos.xy-vec2(${CX}.,${CY}.))*dist*view.xy+view.zw*w,(w-2600.)/1200.*w,w);}`;
// The mouth moves on the graphics card: jaw about its hinge, tongue tip, then the head.
const VM=`attribute vec4 pos;attribute vec4 uv;attribute vec4 shade;uniform vec4 view;uniform float dist,open;uniform highp mat3 head;uniform vec3 move,pivot;uniform vec4 jaw,tip;uniform vec3 lips[9];varying vec3 rest,nor,look;varying vec4 c,o;varying float kind;
void main(){vec3 p=pos.xyz/64.+vec3(846.,580.,20.),n=uv.xyz;rest=p;kind=pos.w;c=vec4(shade.xyz,uv.w);
 if(pos.w==99.){float f=smoothstep(-10.,88.,p.z),f2=f*f;p.y+=tip.z;p.y-=tip.x*f2;p.z+=tip.y*f2;p.z-=tip.w*f;}
 float w=shade.w;vec2 q=p.yz-jaw.zw;vec2 t=vec2(q.x*jaw.x+q.y*jaw.y,q.y*jaw.x-q.x*jaw.y)+jaw.zw;
 p.yz=mix(p.yz,t,w);n.yz=mix(n.yz,vec2(n.y*jaw.x+n.z*jaw.y,n.z*jaw.x-n.y*jaw.y),w);
 float s=dist/(dist-p.z),X=836.+(p.x-836.)*s,Y=470.+(p.y-470.)*s,k=clamp((X-lips[0].x)/(lips[8].x-lips[0].x)*8.,0.,7.999);int i=int(k);
 vec3 a=lips[i],b=lips[i+1];float g=fract(k);
 o=vec4(Y-mix(a.y,b.y,g),mix(a.z,b.z,g)-Y,tip.w+118.-p.z,(X-lips[4].x)/(lips[8].x-lips[0].x)*2.);
 vec3 r=head*(p-pivot)+pivot+move;nor=n;look=normalize((vec3(836.,470.,dist)-r)*head);
 float d=dist-r.z;gl_Position=vec4((r.xy-vec2(836.,470.))*dist*view.xy+view.zw*d,(d-2600.)/1200.*d,d);}`;
// The studio stays where it is while she moves: key window front left, card front right, teal and violet strips.
const STUDIO=`
 float pane(vec3 r,vec2 at,vec2 size,float soft){vec2 q=abs(r.xy/max(r.z,.05)-at)-size;return r.z<.05?0.:(1.-smoothstep(-soft,soft,q.x))*(1.-smoothstep(-soft,soft,q.y));}
 vec3 studio(vec3 r,float soft){return vec3(1.,.97,.92)*pane(r,vec2(-.52,-.50),vec2(.30,.42),soft)*1.25+vec3(.86,.93,1.)*pane(r,vec2(.74,-.16),vec2(.13,.50),soft)*.60
  +vec3(.08,.62,.72)*smoothstep(.45,.95,-r.x)*.55+vec3(.42,.34,.74)*smoothstep(.50,.95,r.x)*.45+vec3(.10,.11,.12)*smoothstep(.5,-.9,r.y);}
 vec3 sheen(vec3 n,float p){return vec3(1.,.95,.88)*pow(max(dot(n,vec3(-.228,-.238,.944)),0.),p)+vec3(.72,.82,.95)*.5*pow(max(dot(n,vec3(.330,-.10,.939)),0.),p);}
`;
// The jaw throws its shadow on the neck and takes it along. The photograph holds the shadow of the resting head, so only the change is applied.
const JAW=`uniform mat3 head;uniform vec3 move,pivot,jawPose;
 float under(vec3 p,mat3 m,vec3 go,float open){vec3 q=(p-pivot-go)*m+pivot-vec3(845.,548.+open*26.,6.),l=normalize(vec3(-.30,-.92,.46)*m),sz=vec3(116.,152.,104.);
  vec3 a=q/sz,b=l/sz;float miss=length(a+b*max(0.,-dot(a,b)/dot(b,b)));return max((1.-smoothstep(.62,1.20,miss))*.85,(1.-smoothstep(.98,1.50,length(a)))*.75);}
 vec3 jawShade(vec3 p){vec3 deep=vec3(.60,.50,.46);return clamp(mix(vec3(1.),deep,under(p,head,move,jawPose.x))/mix(vec3(1.),deep,under(p,mat3(1.),vec3(0.),0.)),.55,1.45);}
`;
const FS={
 flat:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;void main(){vec4 c=texture2D(tex,t);gl_FragColor=vec4(c.rgb*s.x*s.w,c.a*s.w);}`,
 skin:`precision highp float;${STUDIO}${JAW}uniform sampler2D bust;uniform vec4 crease;varying vec3 N,N0,P;float fold(float d,float w){return -exp(-d*d/(w*w))+.62*exp(-(d-2.*w)*(d-2.*w)/(w*w*1.7));}uniform sampler2D tex,side,smile,open,lids,closed;uniform float blink;varying vec2 headUV;uniform vec2 expr;uniform float awake,turn;varying vec2 t;varying vec4 s,e0,e1;void main(){float cut=1.-smoothstep(2.04,3.04,s.w);if(cut<.02)discard;vec4 c=texture2D(tex,t);vec2 lq=(t*vec2(1672.,941.)-vec2(640.,290.))/vec2(420.,150.);if(awake>0.&&lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.)c.rgb=mix(c.rgb,texture2D(lids,lq).rgb,awake);c.rgb=mix(c.rgb,texture2D(side,e0.xy).rgb,e1.z*smoothstep(.0,.15,t.x<.505?turn:-turn));
 vec2 w=expr*e1.w;c.rgb=mix(c.rgb,texture2D(smile,e0.zw).rgb,w.x);c.rgb=mix(c.rgb,texture2D(open,e1.xy).rgb,w.y);if(gl_FrontFacing==false&&s.w>1.5)discard;float a=cut;c.rgb*=1.-.19*smoothstep(2.,2.52,s.w);
 float neck=clamp(2.-s.w,0.,1.);float sideX=abs(t.x*1672.-845.);float along=t.y*941.+sideX*sideX*.00312;neck=max(neck,smoothstep(686.,703.,along)*(1.-smoothstep(122.,163.,sideX)));neck=max(neck,smoothstep(700.,716.,t.y*941.));
 if(neck>.001){
  vec2 at=t*vec2(1672.,941.);
  // what the photograph hides under the jaw continues the neck below it
  float dx=at.x-845.,y0=712.-.0041*dx*dx,over=max(0.,y0-at.y),pull=1.-.22*smoothstep(0.,60.,over);
  float sy=at.y>y0?at.y:y0+min(34.,over*.30);
  vec3 skinN=texture2D(bust,vec2((845.+clamp(dx*pull,-138.-60.*smoothstep(700.,745.,sy),134.+60.*smoothstep(700.,745.,sy))-236.)/1220.,(sy-620.)/1240.)).rgb*(1.-.22*smoothstep(0.,70.,over));
  c.rgb=mix(c.rgb,skinN,neck);
 }
 float lidMix=smoothstep(.56,.96,blink)*(1.-smoothstep(25.,52.,abs(headUV.y-365.)))*(1.-smoothstep(130.,172.,abs(headUV.x-845.)));
 if(lidMix>.001)c.rgb=mix(c.rgb,texture2D(closed,headUV/vec2(1672.,941.)).rgb,lidMix);
 vec3 k=c.rgb*mix(s.x,1.,lidMix)+(vec3(.10,.42,.46)*s.y+vec3(.34,.27,.52)*s.z)*(1.-.85*neck);
 // Highlights belong to the studio: what the photograph holds at rest is taken away, what the present pose reflects is added.
 vec2 px=vec2(1.4/1672.,1.4/941.);vec3 lw=vec3(.3,.5,.2);float l0=dot(texture2D(tex,t).rgb,lw);
 vec3 pore=vec3(dot(texture2D(tex,t+vec2(px.x,0.)).rgb,lw)-l0,dot(texture2D(tex,t+vec2(0.,px.y)).rgb,lw)-l0,0.)*(1.-neck)*1.25;
 vec3 nr=normalize(N0),nn=normalize(N),now=normalize(nn+(nn-nr)*.8-pore),was=normalize(nr-pore);
 float lip=smoothstep(-.03,.05,c.b-c.g)*(1.-smoothstep(70.,98.,abs(headUV.x-845.)))*smoothstep(520.,540.,headUV.y)*(1.-smoothstep(640.,690.,headUV.y));
 float skinLit=(1.-lidMix*.6)*(1.-neck)*smoothstep(.10,.34,l0);
 vec3 plain=normalize(nn+(nn-nr)*.8);
 vec3 broad=sheen(now,15.)-sheen(was,15.),fine=sheen(now,44.)-sheen(was,44.),calm=min(vec3(0.),sheen(plain,15.)-sheen(nr,15.));
 k+=(max(broad,0.)*.135+max(fine,0.)*.13)*skinLit*(1.-lip)+calm*.085*skinLit*(1.-lip);
 k+=(max(fine,0.)*.26+sheen(plain,30.)*.045+calm*.04)*lip;

 // Skin folds where the muscles push it together. Drawn in the coordinates of the resting face, so they travel with the skin.
 if(crease.x+crease.y+crease.z+crease.w>.01){
  vec2 r=t*vec2(1672.,941.),m=vec2(abs(r.x-845.5),r.y);float w1=sin(r.x*.061+r.y*.013)*2.2+sin(r.x*.143)*.8,f=0.;
  float bend=m.x*m.x*.0011;
  for(int i=0;i<3;i++){float o=float(i),d=r.y-(214.+o*26.)-w1*(1.-.2*o)-bend+o*3.,gap1=.55+.45*sin(r.x*.047+o*2.4);f+=fold(d,4.2)*crease.x*(1.-smoothstep(40.,108.,m.x))*gap1*.42;}
  f-=exp(-pow((m.x-12.-(r.y-318.)*.07-sin(r.y*.11+sign(r.x-845.5))*.9)/3.6,2.))*crease.y*smoothstep(286.,318.,r.y)*(1.-smoothstep(322.,350.,r.y))*(r.x>845.5?.42:.58);
  f+=exp(-pow(m.x/6.,2.))*crease.y*smoothstep(290.,318.,r.y)*(1.-smoothstep(322.,346.,r.y))*.22;
  for(int i=0;i<3;i++){float an=-.46+float(i)*.40;vec2 e=m-vec2(156.,368.),dr=vec2(cos(an),sin(an));float al=dot(e,dr);f+=fold(dot(e,vec2(-dr.y,dr.x))-al*al*.004,1.5)*crease.w*smoothstep(3.,10.,al)*(1.-smoothstep(16.,33.,al))*.9;}
  float sN=clamp((r.y-486.)/100.,0.,1.);f+=fold((m.x-49.-47.*sqrt(sN))*.85,4.4)*crease.z*smoothstep(484.,512.,r.y)*(1.-smoothstep(536.,590.,r.y))*.80;
  float uE=m.x-98.;f+=fold(r.y-404.-(uE*uE)*-.0042,2.3)*(crease.w*.6+crease.z*.3)*(1.-smoothstep(26.,50.,abs(uE)));
  f-=crease.z*.55*exp(-(pow((m.x-96.)/6.,2.)+pow((r.y-566.)/10.,2.)));
  k*=max(vec3(.45),1.+f*vec3(.21,.255,.27)*skinLit*(1.-lip));
 }
 // The jaw throws its shadow on the neck and takes it along.
 if(neck>.001){
  k*=mix(vec3(1.),jawShade(P),neck);
 }
 {float low=t.y*941.+38.*smoothstep(105.,150.,sideX);a*=1.-smoothstep(740.,768.,low);}gl_FragColor=vec4(k*c.a*a,c.a*a);}`,
 // Teeth, gums, tongue and the inside of the mouth: one mesh, lit by what comes in between the lips.
 inside:`precision highp float;${STUDIO}uniform mat3 head;varying vec3 rest,nor,look;varying vec4 c,o;varying float kind;uniform float open,shut;
 float hash(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);}
 void main(){
  vec3 N=normalize(nor),V=normalize(look),alb;float mirror=0.,soft=.1;float gloss,wet,z=max(o.z,1.);
  // share of the outside seen between the lips
  float u=o.x,l=o.y,v=.5*(u/sqrt(u*u+z*z)+l/sqrt(l*l+z*z)),h=.5*((1.-o.w)/sqrt((1.-o.w)*(1.-o.w)+z*z*.00016)+(1.+o.w)/sqrt((1.+o.w)*(1.+o.w)+z*z*.00016));
  float sky=clamp(v,0.,1.)*clamp(h,0.,1.);
  if(kind<29.5){
   float id=floor(kind+.5),a=fract(sin(id*12.7)*437.5),neck=1.-smoothstep(0.,.42,c.y);
   alb=mix(vec3(.80,.755,.69),vec3(.70,.59,.47),neck*.75);
   alb=mix(alb,vec3(.70,.73,.76),smoothstep(.74,.98,c.y)*.55);
   alb*=(.93+.09*a)*(id>13.5?.93:1.)*mix(vec3(.62,.42,.36),vec3(1.),smoothstep(0.,.16,c.x))*(.97+.05*noise(rest*vec3(.55,.12,.3)));
   alb*=mix(vec3(1.),vec3(.72,.60,.50),smoothstep(.80,1.,abs(c.w)));
   // Enamel: faint growth ridges and waves bend the reflection, the edge lets light through.
   vec3 ridge=vec3((noise(rest*vec3(.34,.05,.34)+id*7.)-.5)*.16,(noise(rest*vec3(.10,.42,.10)+id*3.)-.5)*.13,0.);N=normalize(N+ridge);
   mirror=smoothstep(.02,.22,c.x);soft=.10;gloss=1.;wet=0.;
  }else if(kind<40.){
   alb=mix(vec3(.50,.20,.19),vec3(.42,.12,.12),smoothstep(.1,.6,c.x))*(.9+.2*noise(rest*.22));gloss=38.;wet=.20;mirror=.5;soft=.3;
  }else if(kind<99.5){
   float m=noise(rest*.11)*.6+noise(rest*.27)*.4,top=smoothstep(.0,.7,-N.y+.3*N.z),x=rest.x-846.,pap=noise(rest*vec3(.95,.5,.8));
   alb=mix(vec3(.60,.15,.165),vec3(.74,.27,.275),top*(.45+.55*pap))*(.80+.36*m);
   alb*=1.-.34*top*exp(-x*x/34.);alb*=mix(.34,1.,smoothstep(-95.,45.,rest.z));N=normalize(N+vec3(pap-.5,.4*(m-.5),m-.5)*.42);gloss=26.;wet=.40;mirror=.5;soft=.28;
  }else{
   float m=noise(rest*vec3(.05,.09,.05));alb=mix(vec3(.17,.028,.034),vec3(.54,.145,.145),smoothstep(-95.,45.,rest.z))*(.82+.32*m);
   gloss=18.;wet=.10;
  }
  vec3 Nw=normalize(head*N),Vw=normalize(head*V);
  // key light from the front and above, plus light that bounced off the red walls
  float ao=c.z*(.35+.65*clamp(dot(N,V)*.6+.5,0.,1.));
  float key=clamp(dot(Nw,normalize(vec3(-.42,-.40,1.)))*.86+.16,0.,1.);
  float lit=smoothstep(-3.,8.,u)*.62+.38;
  vec3 L=vec3(1.05,1.,.96)*key*lit*(.10+1.02*sky)*mix(ao,1.,.25);
  L+=vec3(.120,.052,.048)*(.45+.55*open)*(.4+.6*c.z);
  float seam=smoothstep(2.,12.,u+l);L*=mix(vec3(.012,.004,.004),vec3(1.),seam);L*=mix(vec3(.50,.30,.27),vec3(1.),smoothstep(-2.,7.,u));if(kind<40.)L*=mix(vec3(.20,.09,.08),vec3(1.),smoothstep(-15.,78.,rest.z));
  vec3 col=alb*L;
  vec3 H=normalize(normalize(vec3(-.42,-.50,1.))+Vw);
  float F=.05+.95*pow(1.-max(dot(Nw,Vw),0.),5.);
  col+=studio(reflect(-Vw,Nw),soft)*mirror*(.30+1.3*F)*(.12+.88*sky)*lit*seam*mix(ao,1.,.4)*(kind<40.?smoothstep(-15.,78.,rest.z):1.);
  col+=wet*pow(max(dot(Nw,H),0.),gloss)*(.10+.90*sky)*lit*seam;
  col+=vec3(.012,.003,.0035)*(1.-seam);col=mix(col,vec3(.020,.0042,.0042),shut);
  gl_FragColor=vec4(pow(col,vec3(.4545)),1.);
 }`,
 // Hair: two shifted highlights along the strands. They stay with the studio lights while the head turns under them.
 hair:`precision highp float;uniform sampler2D tex;uniform mat3 head;varying vec2 t;varying vec4 s;
 float band(vec3 T,vec3 H,float p){float d=dot(T,H);return pow(max(0.,1.-d*d),p);}
 vec3 gloss(vec3 n,vec3 T,float j){vec3 a=normalize(T+n*(-.16+j)),b=normalize(T+n*(.20+j));vec3 H1=normalize(vec3(-.42,-.62,1.)+vec3(0.,0.,1.)),H2=normalize(vec3(.9,-.25,.55)+vec3(0.,0.,1.));
  float f=smoothstep(-.1,.6,n.z);return f*(vec3(1.,.90,.78)*band(a,H1,70.)*.55+vec3(.80,.50,.32)*band(b,H1,22.)*.42+vec3(.62,.60,.95)*band(a,H2,44.)*.34);}
 void main(){vec4 c=texture2D(tex,t);vec2 q=vec2(t.x*1672.,t.y*1001.-60.);float lum=dot(c.rgb,vec3(.3,.5,.2));
  float around=dot(texture2D(tex,t+vec2(5./1672.,3./1001.)).rgb+texture2D(tex,t-vec2(5./1672.,3./1001.)).rgb,vec3(.15,.25,.1));
  vec2 flow=normalize(vec2(q.x-846.+.01,max(8.,(q.y-60.)*.85)+abs(q.x-846.)*.12));vec3 n0=normalize(s.xyz),T0=normalize(vec3(flow,0.)-n0*dot(vec3(flow,0.),n0));
  vec3 n=head*n0,T=head*T0;float strand=clamp((lum-around)*7.+.55,.05,1.7),j=(lum-around)*.9;
  vec3 now=gloss(n,T,j),was=gloss(n0,T0,j);float part=smoothstep(3.,26.,abs(q.x-846.));
  vec3 k=c.rgb*(1.+.35*(n.z-n0.z))+c.a*part*strand*(max(now-was,0.)*.52+now*.085)-c.rgb*max(was-now,0.)*.42;
  gl_FragColor=vec4(max(k,0.),c.a);}`,
 // Neck, shoulders and clothes from the photograph, laid over a relief. s = rest normal and the way down.
 bust:`precision highp float;${JAW}uniform sampler2D tex;uniform vec4 sway;varying vec2 t;varying vec4 s;varying vec3 P;
 void main(){vec2 at=vec2(t.x,t.y*.5);float a=texture2D(tex,at+vec2(0.,.5)).r;vec3 c=texture2D(tex,at).rgb;vec2 q=vec2(236.+t.x*1220.,620.+t.y*620.);vec3 lw=vec3(.3,.5,.2);
  a*=smoothstep(688.,703.,q.y);if(a<.004)discard;
  vec2 e=vec2(2.2/1220.,1.1/620.);float l0=dot(c,lw);vec2 g=vec2(dot(texture2D(tex,at+vec2(e.x,0.)).rgb,lw),dot(texture2D(tex,at+vec2(0.,e.y)).rgb,lw))-l0;
  float cool=smoothstep(-.02,.05,c.b-c.r)*(1.-smoothstep(.17,.30,l0)),gold=smoothstep(.16,.30,c.r-c.b)*smoothstep(.05,.13,abs(g.x)+abs(g.y))*(1.-smoothstep(5.,12.,abs(abs(q.x-841.)-182.*(1.-(q.y-735.)*(q.y-735.)/41600.))))*step(735.,q.y);
  vec3 n0=normalize(vec3(s.xy-g*1.6,s.z));float w=sway.x*2.6,z=sway.w*.5;vec3 n=vec3(n0.x*cos(w)+n0.z*sin(w),n0.y+sway.y*.022,n0.z*cos(w)-n0.x*sin(w));n.xy+=vec2(-n.y,n.x)*z;n=normalize(n);
  vec3 L=normalize(vec3(-.42,-.62,.88)),F=normalize(vec3(.62,-.30,.70)),H=normalize(L+vec3(0.,0.,1.)),G=normalize(F+vec3(0.,0.,1.));
  vec3 k=c*(1.+.85*(dot(n,L)-dot(n0,L))+.30*(dot(n,F)-dot(n0,F)));
  float p=mix(26.,11.,cool);vec3 now=vec3(1.,.95,.88)*pow(max(dot(n,H),0.),p)+vec3(.72,.82,.95)*.6*pow(max(dot(n,G),0.),p),was=vec3(1.,.95,.88)*pow(max(dot(n0,H),0.),p)+vec3(.72,.82,.95)*.6*pow(max(dot(n0,G),0.),p);
  k+=max(now-was,0.)*mix(vec3(.20),c*2.2+.03,cool)-c*max(was-now,0.)*.25;
  k*=mix(jawShade(P),vec3(1.),cool*.6);
  k+=gold*vec3(1.,.80,.48)*pow(.5+.5*sin(q.x*.55+q.y*.35+sway.x*90.+sway.w*40.+sway.y*1.4),9.)*.75;
  k*=mix(1.,.16,smoothstep(975.,1215.,q.y));gl_FragColor=vec4(k*a,a);}`,
 rim:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;void main(){vec3 c=texture2D(tex,t).rgb;c=mix(c,vec3(.60,.27,.29),.35)*s.x;gl_FragColor=vec4(c*s.w,s.w);}`,
 blank:`precision mediump float;void main(){gl_FragColor=vec4(0.);}`,
 plain:`precision highp float;varying vec2 t;varying vec4 s;void main(){gl_FragColor=vec4(s.rgb*s.a,s.a);}`,
 eye:`precision highp float;uniform sampler2D tex;varying vec2 t;varying vec4 s;uniform vec4 gaze;uniform vec2 lidY,glint;
 void main(){vec2 q=(t*gaze.z-gaze.xy-vec2((.5-gaze.w)*2.1,3.0))*.936;q=clamp(q,vec2(-63.),vec2(63.));vec3 k=texture2D(tex,vec2((q.x+64.)/256.+gaze.w*.5,(q.y+64.)/128.)).rgb;
 float up=t.y-lidY.x-.15*t.x*t.x;
 float rim=smoothstep(17.,22.,length(q)),canthus=smoothstep(.29,.83,abs(t.x));
 float occlusion=1.-smoothstep(-.045,.39,up);
 k*=1.-occlusion*mix(.32,.54,lidY.y);
 k*=1.-.26*canthus;k+=vec3(.034,.032,.031)*rim*(1.-canthus)*(1.-occlusion);
 k+=rim*mix(vec3(.019,.011,.008),vec3(.073,.017,.011),canthus);
 k*=mix(1.024,.98,rim);
 vec2 w=(q-glint)*mat2(.985,.17,-.17,.985);float inside1=1.-smoothstep(21.,25.,length(q));
 vec2 b=abs(w)-vec2(2.5,3.3);k+=vec3(.95,.97,1.)*(1.-smoothstep(-.8,1.3,max(b.x,b.y)))*.72*inside1*(1.-.8*occlusion);
 vec2 b2=abs(q-glint-vec2(17.,5.))-vec2(.9,4.);k+=vec3(.55,.70,.80)*(1.-smoothstep(-.8,1.6,max(b2.x,b2.y)))*.26*inside1;
 gl_FragColor=vec4(k,1.);}`};
class Portrait{
 constructor(canvas,data,images){
 this.canvas=canvas;const g=this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,stencil:true,powerPreference:"high-performance"});if(!g)throw Error('WebGL');
 const n=new DataView(data).getUint32(0,true),J=this.info=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n))),base=4+n;
 const A=k=>{const [o,c,t]=J.meta[k];return new({f:Float32Array,H:Uint16Array,h:Int16Array,B:Uint8Array}[t])(data,base+o,c)};
 this.rest=A('pos');this.uv=A('uv');this.w=A('w');this.localVBO=g.createBuffer();this.normalVBO=g.createBuffer();this.restNormalVBO=g.createBuffer();this.ex=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ex);g.bufferData(g.ARRAY_BUFFER,A('ex'),g.STATIC_DRAW);this.tri=A('tri');this.ton=A('ton');this.N=this.rest.length/3;this.inner=A('inner');this.tint=A('tint');this.rims=[A('rimA'),A('rimB')];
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
  this.w[i]=lerp(this.w[i],1-smooth((y-568)/205),this.neck[i]);

 }
 this.x=new Float32Array(this.rest.length);this.nor=new Float32Array(this.rest.length);this.nor0=null;
 this.prog={};for(const k in FS)this.prog[k]=this.program(k==='skin'?VS.replace('uniform vec4 view','attribute vec3 localPoint;attribute vec4 a0,a1;attribute vec3 nrm,nrm0;varying vec3 N,N0,P;varying vec4 e0,e1;varying vec2 headUV;uniform vec4 view').replace('t=uv;','t=uv;N=nrm;N0=nrm0;P=pos;e0=a0;e1=a1;headUV=vec2(836.,470.)+(localPoint.xy-vec2(836.,470.))*dist/(dist-localPoint.z);'):k==='inside'?VM:k==='bust'?VS.replace('uniform vec4 view','varying vec3 P;uniform vec4 view').replace('t=uv;','t=uv;P=pos;'):VS,FS[k]);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const {mouth3d,...pictures}=images;this.loadMouth(mouth3d);
 this.tex={};for(const k in pictures)this.tex[k]=this.texture(pictures[k]);
 g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 this.build();this.resize()
 }
 program(v,f){const g=this.gl,p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
 ['pos','uv','shade','a0','a1','localPoint','nrm','nrm0'].forEach((a,i)=>g.bindAttribLocation(p,i,a));g.linkProgram(p);const u={};for(const k of ['view','dist','tex','gaze','lidY','side','smile','open','expr','lids','awake','turn','bust','jawPose','closed','blink','head','move','pivot','jaw','tip','lips','open','glint','crease','sway','shut'])u[k]=g.getUniformLocation(p,k);return {p,u}}
 texture(im){const g=this.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);return t}
 loadMouth(data){
 const g=this.gl,[nv,ni]=new Uint32Array(data,0,2),m=this.mouth={n:ni,vb:g.createBuffer(),ib:g.createBuffer()};
 g.bindBuffer(g.ARRAY_BUFFER,m.vb);g.bufferData(g.ARRAY_BUFFER,new Uint8Array(data,8,nv*16),g.STATIC_DRAW);
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,m.ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(data,8+nv*16,ni),g.STATIC_DRAW)
 }
 part(prog,tex,verts,idx,opt={}){const g=this.gl,p={prog,tex,n:verts,data:new Float32Array(verts*9),idx:new Uint16Array(idx),vb:g.createBuffer(),ib:g.createBuffer(),...opt};
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,p.ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,p.idx,g.STATIC_DRAW);return p}
 static quads(nx,ny){const o=[];for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const a=y*nx+x;o.push(a,a+1,a+nx,a+1,a+nx+1,a+nx)}return o}
 build(){
 const J=this.info,q=Portrait.quads;
 this.skin=this.part('skin','skin',this.N,this.tri);
 this.plate=this.part('flat','bg',4,[0,1,2,1,3,2]);this.bun=this.part('flat','bun',4,[0,1,2,1,3,2]);

 // Relief under the photograph of neck and shoulders: outline from the picture, depth from the neck and the rib cage.
 {const nx=41,ny=46,T=[[620,695,986,-60],[690,694,989,-68],[720,681,1001,-76],[745,658,1024,-94],[770,620,1064,-106],[800,565,1121,-116],[830,490,1204,-124],[870,358,1329,-122],[900,312,1371,-112],[937,288,1394,-96],[1000,268,1415,-72],[1100,262,1420,-62],[1240,262,1420,-80]];
 const B=this.bustRest=new Float32Array(nx*ny*9),row=y=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const a=T[i],b=T[i+1],k=clamp((y-a[0])/(b[0]-a[0]));return a.map((v,j)=>lerp(v,b[j],k))};
 const Zof=(x,y)=>{const [,a,b,f]=row(y),m=(a+b)/2,h=(b-a)/2,u=Math.min(1,Math.abs(x-m)/h),wide=smooth((h-160)/170);return f-lerp(150,215,wide)*(1-Math.sqrt(1-Math.min(.985,u**lerp(2,2.8,wide))))+7*wide*Math.exp(-(((y-872)/16)**2))*smooth((u-.12)/.2)*(1-smooth((u-.75)/.2))};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=j/(ny-1),y=682+(v<.62?v/.62*258:240+(v-.62)/.38*300),[,a,b]=row(y),o=(i/(nx-1)*2-1),x=(a+b)/2+Math.sin(o*Math.PI/2)*(b-a+14)/2,z=Zof(x,y),q=1-z/DIST,e=6,nX=-(Zof(x+e,y)-Zof(x-e,y))/(2*e),nY=-(Zof(x,y+e)-Zof(x,y-e))/(2*e),l=Math.hypot(nX,nY,1);
  B.set([CX+(x-CX)*q,CY+(y-CY)*q,z,(x-236)/1220,(y-620)/620,nX/l,nY/l,1/l,1-smooth((y-568)/205)],(j*nx+i)*9)}
 this.bust=this.part('bust','bust',nx*ny,q(nx,ny))}
 // hair sheet over the skull
 const [hx,hy]=J.hair,[o,c]=J.meta.hair;this.hairRest=new Float32Array(this.rest.buffer,this.rest.byteOffset-J.meta.pos[0]+o,c);this.hair=this.part('hair','hair',hx*hy,q(hx,hy));
 this.hairN=new Float32Array(hx*hy*3);{const h=this.hairRest,P=(i,j,k)=>h[(clamp(j,0,hy-1)*hx+clamp(i,0,hx-1))*5+k];for(let j=0;j<hy;j++)for(let i=0;i<hx;i++){const a=[0,1,2].map(k=>P(i+2,j,k)-P(i-2,j,k)),b=[0,1,2].map(k=>P(i,j+2,k)-P(i,j-2,k)),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;n.forEach((v,k)=>this.hairN[(j*hx+i)*3+k]=v/l)}}
 this.combStrands();{const t=[];for(const n of [0,42])for(let j=1;j<=20;j++){const a=n+j,b=n+j%20+1;t.push(n,a,b,a,a+21,b,b,a+21,b+21)}this.nook=this.part('plain',null,84,t)}
 this.rim=this.part('rim','skin',49*8,[...q(49,4),...q(49,4).map(v=>v+49*4)]);
 this.ears=[0,1].map(()=>this.part('flat','ears',9*5,q(9,5)));
 // eyeballs
 this.eyeUnit=[];
 for(let b=0;b<20;b++)for(let a=0;a<28;a++){
  const u=(a/27*2-1)*1.35,v=(b/19*2-1)*1.25;
  this.eyeUnit.push([Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)])
 }
 this.eyeN=[28,20];this.eyes=J.eyes.map(()=>this.part('eye','eyes',28*20,q(28,20)));
 // depth only: hides neck and far cheek behind the open lips
 this.veil=this.part('blank',null,18,q(9,2));this.mask=this.part('blank',null,18,q(9,2));
 // lashes
 this.lash=J.eyes.map((e,ei)=>{const L=[];const rnd=(a)=>Math.abs(Math.sin(a*91.7+ei*13.1))%1;for(let i=0;i<88;i++){const u=(i+.5*rnd(i))/88;L.push({u,len:(7+11*smooth(1.25-u*1.1)+5*rnd(i*3))*(u>.93?.5:1),fan:(.62-u)*1.25+(rnd(i*7)-.5)*.35,w:.42+.3*rnd(i*5)})}
 const idx=[];for(let i=0;i<L.length;i++){const b=i*7;idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4,b+4,b+5,b+6)}
 const rb=L.length*7;for(const k of q(26,2))idx.push(rb+k);return this.part('plain',null,rb+52,idx,{L})});
 }
 // Loose hair: a halo of flyaways, short hair along the forehead and a few longer wisps at the temples.
 combStrands(){
 let q=11;const R=()=>(q=(q*16807)%2147483647)/2147483647,L=this.strands=[],[hx,hy]=this.info.hair,h=this.hairRest;
 const spot=(X,Y)=>{const a=clamp((X-536)/600*(hx-1),0,hx-1.001),b=clamp((Y+54)/524*(hy-1),0,hy-1.001),i=a|0,j=b|0,u=a-i,v=b-j,at=(i,j,k)=>h[(j*hx+i)*5+k];return [0,1,2].map(k=>lerp(lerp(at(i,j,k),at(i+1,j,k),u),lerp(at(i,j+1,k),at(i+1,j+1,k),u),v))};
 const push=(X,Y,z,dir,curl,len,wide,alpha,rgb,soft)=>{const o=spot(X,Y);o[2]+=z;L.push({o,dir,curl,len,wide,alpha,rgb,soft,ph:R()*6.3,k:L.length%3})};
 for(let i=0;i<150;i++){const a=Math.PI*(1.06*(i+R())/150-.03),c=-Math.cos(a),s=Math.sin(a),X=842+c*(246+R()*16),Y=246-s*(238+R()*16)+(s<.3?R()*60:0),side=c<0?-1:1,edge=Math.abs(c);
  const n=[c*.85,-s*.85],g=[side*s,Math.abs(c)+.12],m=.22+R()*.75,rgb=c<-.35?[.10,.46,.52]:c>.35?[.33,.29,.50]:[.20,.17,.16];
  push(X,Y,4,[g[0]*(1-m*.4)+n[0]*m,g[1]*(1-m*.4)+n[1]*m,-.25*R()],(R()-.5)*1.3+side*.35*edge,16+R()*R()*52,.42+R()*.22,.30+R()*.40,rgb.map(v=>v*(.65+R()*.65)),1)}
 for(let i=0;i<64;i++){const u=(i+R())/32-1,X=846+u*150,Y=126+Math.abs(u)**2.4*112-R()*5;if(Math.abs(u)<.07)continue;const sd=Math.sign(u);push(X,Y,5,[sd*(.55+R()*.4),.05+R()*.55-Math.abs(u)*.1,.3],-sd*(.5+R()*.9),9+R()*17,.34,.20+R()*.24,[.15,.095,.07],.5)}
 for(const sd of [-1,1])for(let i=0;i<12;i++){const lock=i<(sd<0?7:5)?0:1,x=846+sd*(lock?196:200)+sd*R()*6,y=(lock?250:285)+R()*16,l=(lock?168:112)*(.70+R()*.42);
  push(x,y,20+R()*4,[sd*(lock?.13:.05)+(R()-.5)*.07,1,.36],-sd*(lock?.55:.42)*(.6+R()*.8),l,.46+R()*.22,.40+R()*.36,(sd<0?[.13,.17,.17]:[.17,.13,.14]).map(v=>v*(.7+R()*.7)),1.1)}
 const idx=[];L.forEach((_,i)=>{for(let j=0;j<7;j++){const b=i*16+j*2;idx.push(b,b+1,b+2,b+1,b+3,b+2)}});
 this.loose=this.part('plain',null,L.length*16,idx);this.lag=[0,1,2].map(()=>({x:0,v:0,y:0,w:0}));this.clock=0
 }
 // Springs of three stiffnesses drag behind the head; gravity keeps the wisps upright when it tilts.
 swing(p,Y,P,Z){
 const dt=Math.min(.05,(p.dt||16)/1000);this.clock+=dt;const tx=Y*1.0+(p.shift||0)*.012,ty=P+(p.rise||0)*.01;
 this.lag.forEach((s,i)=>{const k=[95,150,230][i],c=[5.2,7,9][i];if(!s.on){s.on=1;s.x=tx;s.y=ty}for(let n=0;n<3;n++){const h=dt/3;s.v+=((tx-s.x)*k-s.v*c)*h;s.x+=s.v*h;s.w+=((ty-s.y)*k-s.w*c)*h;s.y+=s.w*h}s.dx=clamp((s.x-tx)*2.6,-.5,.5);s.dy=clamp((s.y-ty)*2,-.35,.35)});
 const b=this.torso||(this.torso={y:Y*.2,r:0});b.y+=(Y*.21-b.y)*(1-Math.exp(-dt/.24));b.r+=(Z*.16-b.r)*(1-Math.exp(-dt/.3))
 }
 drawStrands(put,place,Y,Z){
 const d=this.loose.data;this.strands.forEach((s,n)=>{
  const g=this.lag[s.k],wind=(Math.sin(this.clock*1.1+s.ph)+.6*Math.sin(this.clock*2.3+s.ph*2.1))*.028,lx=(g.dx+wind)*s.soft-Z*.75*Math.min(1,s.len/60),ly=g.dy*s.soft,q=Math.hypot(...s.dir)||1,D=s.dir.map(v=>v/q);
  let px=0,py=0;for(let j=0;j<8;j++){const t=j/7,l=s.len*t,b=s.curl*t*t*.5,X=s.o[0]+(D[0]-D[1]*b)*l+lx*l*t,Yy=s.o[1]+(D[1]+D[0]*b)*l+ly*l*t+(1-Math.abs(D[1]))*l*t*.18,z=s.o[2]+D[2]*l;
   let nx=D[1]+D[0]*b*2,ny=-(D[0]-D[1]*b*2);const m=Math.hypot(nx,ny)||1,w=s.wide*(1-.72*t);nx*=w/m;ny*=w/m;
   const shine=1+.9*Math.exp(-(((t-.42-Y*1.6*Math.sign(s.o[0]-846)-s.dir[1]*.1)/.17)**2)),a=s.alpha*smooth(t*7+.15)*(1-smooth((t-.55)/.45)*.9),c=s.rgb;
   put(d,n*16+j*2,place(X-nx,Yy-ny,z,1),0,0,c[0]*shine,c[1]*shine,c[2]*shine,a);put(d,n*16+j*2+1,place(X+nx,Yy+ny,z,1),0,0,c[0]*shine,c[1]*shine,c[2]*shine,a)}
 })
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
 if(!this.nor0){const save=x.slice();x.set(this.rest);this.nor0=new Float32Array(x.length);this.normals(this.nor0);x.set(save);this.turned=new Float32Array(x.length);g.bindBuffer(g.ARRAY_BUFFER,this.restNormalVBO);g.bufferData(g.ARRAY_BUFFER,this.nor0,g.STATIC_DRAW)}
 this.normals(this.nor);
 this.awake=1-smooth(Math.max(p.blink*4.5,(p.squint-.12)*3.2,-p.squint*2));
 // rigid head motion about the neck, fading out down the neck
 const Y=p.yaw,P=.122*Math.tanh(p.pitch/.122),Z=.116*Math.tanh(p.roll/.116),cyw=Math.cos(Y),syw=Math.sin(Y),cp=Math.cos(P),sp=Math.sin(P),cr=Math.cos(Z),sr=Math.sin(Z);
 const rot=(a,b,c)=>{let X=a*cyw+c*syw,C=c*cyw-a*syw;let B=b*cp-C*-sp;C=C*cp-b*sp;return [X*cr-B*sr,X*sr+B*cr,C]};
 const sh=p.shift||0,nod=p.nod||0,br=p.breathe||0,bodyX=sh*.68+Y*17,[Px,Py,Pz]=PIVOT;
 this.swing(p,Y,P,Z);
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
  const M=this.turned;M[j]=nx;M[j+1]=ny;M[j+2]=nz;
  const e=clamp(1-nz),e0=clamp(1-n0[j+2]);
  S[h+5]=clamp(1+.69*(-.10*(nx-n0[j])-.34*(ny-n0[j+1])+.93*(nz-n0[j+2])),.35,1.52);
  S[h+6]=.55*Math.max(0,clamp(-nx-.45)*e-clamp(-n0[j]-.45)*e0);
  S[h+7]=.45*Math.max(0,clamp(nx-.45)*e-clamp(n0[j]-.45)*e0);
  S[h+8]=this.inner[i]?3.4:2-this.neck[i]
 }

 // Project selected vertices of this specific Lena rig before head rotation.
 // The lower edge follows the mandible, even with no sound (smiling or laughing).
 const lipY=i=>CY+(x[3*i+1]-CY)/(1-x[3*i+2]/DIST);
 const top=lipY(474),bottom=lipY(493),gap=this.gap=Math.max(0,bottom-top-2.6);
 const upperIds=[418,469,470,472,474,2665,2663,2662,2615],lowerIds=[437,476,481,517,493,2701,2673,2668,2634];
 const sideX=i=>CX+(x[3*i]-CX)/(1-x[3*i+2]/DIST),lips=this.lips||(this.lips=new Float32Array(27));
 upperIds.forEach((a,i)=>{
  const b=lowerIds[i];lips[i*3]=(sideX(a)+sideX(b))/2;lips[i*3+1]=lipY(a);lips[i*3+2]=Math.max(lipY(a),lipY(b));
  const z=(x[3*a+2]+x[3*b+2])/2-26;
  put(this.veil.data,i,place(x[3*a],x[3*a+1]-3,z,1),0,0,1,1,1,1);
  const out=i===0?-9:i===8?9:0,zm=(x[3*a+2]+x[3*b+2])/2;
  put(this.mask.data,i,place(x[3*a]+out,x[3*a+1]-7,zm,1),0,0,1,1,1,1);put(this.mask.data,9+i,place(x[3*b]+out,x[3*b+1]+7,zm,1),0,0,1,1,1,1);
  put(this.veil.data,9+i,place(x[3*b],x[3*b+1]+3,z,1),0,0,1,1,1,1)
 });
 // The lower row stays with the lower lip and shows its edges only when the mouth is well open.
 const wideOpen=smooth((gap-14)/50),grin=smooth((p.smile-.36)/.64);
 const drop=Math.max(0,bottom-(2+9*wideOpen)*(1-.35*grin)-582),turnJaw=Math.min(.42,drop/232);
 const lift3=clamp(Math.max(p.tongue||0,.55*(p.th||0))),out3=clamp(p.th||0);
 this.gap=gap;this.pose={head:[xx,yx,zx,xy,yy,zy,xz,yz,zz],move:[sh,breath+liftY*.38,0],jaw:[Math.cos(turnJaw),Math.sin(turnJaw),500,-120],
  tip:[lift3*Math.min(22,5+drop*.5),out3*16,-3-5*lift3*(1-wideOpen),0],open:smooth(gap/52)};
 // A smooth, moist edge over the coarse mesh of the opening. It closes the corners to a point.
 {const d=this.rim.data,show=smooth((gap-1.5)/7),pt=(i)=>[x[3*i],x[3*i+1],x[3*i+2],this.uv[2*i],this.uv[2*i+1]],mid=(a,b)=>a.map((v,k)=>(v+b[k])/2);
 const A=upperIds.map(pt),B=lowerIds.map(pt),cL=mid(A[0],B[0]),cR=mid(A[8],B[8]);cL[0]-=1;cR[0]+=1;
 [A,B].forEach((row,lower)=>{
  const S=row.map((v,i)=>i===0?cL:i===8?cR:v.map((c,k)=>.2*(i===1?row[0]:row[i-1])[k]+.6*c+.2*(i===7?row[8]:row[i+1])[k])),dir=lower?-1:1;
  for(let c=0;c<49;c++){const f=c/48*8,i=Math.min(7,f|0),t=f-i,a=S[Math.max(0,i-1)],b=S[i],e=S[i+1],h=S[Math.min(8,i+2)];
   const v=b.map((_,k)=>.5*(2*b[k]+(e[k]-a[k])*t+(2*a[k]-5*b[k]+4*e[k]-h[k])*t*t+(3*b[k]-a[k]-3*e[k]+h[k])*t*t*t));
   const o=Math.min(1,Math.min(c,48-c)/8),edge=1-smooth(o),out=2.6+5.5*edge,inn=1.0+1.4*o,U=v[3]/1672,V=(v[4]-dir*(lower?5:4))/941,sh=(lower?.93:.66)*(1-.42*edge);
   [[-out,0],[-out*.35,.9],[inn*.35,1],[inn+1.3,0]].forEach(([y,al],r)=>put(d,(lower*4+r)*49+c,place(v[0],v[1]+dir*y,v[2]+2.5,1),U,V,sh*(r===3?.6:1),0,0,al*show*smooth(c/4)*smooth((48-c)/4)))}
 });
 // Shade gathers in the corners, where the lips meet.
 const k=this.nook.data;[[cL,A[0],B[0],-1],[cR,A[8],B[8],1]].forEach(([c,a,b,sd],n)=>{const h=Math.max(0,b[1]-a[1]),al=smooth((h-2)/7)*show;for(let j=0;j<=20;j++){const w=j*Math.PI/10,rr=j?1:0,big=rr*(j&1?1:1);for(const q of [0,1]){const R=q?1:.42,e=(n*2+q)*21+j;put(k,e,place(c[0]-sd*1.5+Math.cos(w)*(10+h*.16)*R*big,c[1]+Math.sin(w)*(h*.5+6)*R*big,c[2]+4,1),0,0,.20,.075,.075,(q?0:.88)*al)}}})}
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
 {const h=this.hairRest,d=this.hair.data;for(let i=0;i<h.length/5;i++){const a=i*5;put(d,i,place(h[a],h[a+1],h[a+2],1),h[a+3]/1672,(h[a+4]+60)/1001,this.hairN[i*3],this.hairN[i*3+1],this.hairN[i*3+2],1)}}
 this.drawStrands(put,place,Y,Z);
 const flat=(part,x0,y0,x1,y1,z,w)=>{const u=(X,z)=>CX+(X-CX)*(1-z/DIST),v=(Yy,z)=>CY+(Yy-CY)*(1-z/DIST);[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].forEach(([a,b],i)=>put(part.data,i,w?place(u(a,z),v(b,z),z,w):[u(a,z)-(sh*.0),v(b,z),z],a/1672,b/941,1,0,0,1))};
 flat(this.plate,0,0,1672,941,0,0);{const d=this.plate.data;for(const i of [0,1])d[i*9+1]=-900;for(const i of [2,3])d[i*9+1]=1900}flat(this.bun,600,470,712,616,-120,.9);
 // Neck and shoulders: the neck follows the jaw, the rib cage breathes and turns a little after the head.
 {const B=this.bustRest,d=this.bust.data,tw=this.torso.y*.8,ct=Math.cos(tw),st=Math.sin(tw),lean=this.torso.r*.35;for(let i=0;i<B.length;i+=9){const y=B[i+1],w=B[i+8],k=(1-w)*smooth((y-700)/150),dx=B[i]-846,dz=B[i+2]+150,chest=smooth((y-800)/140)*Math.max(-br,-2),v=place(B[i]+(dx*(ct-1)+dz*st)*k+B[i+5]*chest*.5,y+lean*dx*k+(p.sigh||0)*1.5*k,B[i+2]+(dz*(ct-1)-dx*st)*k+chest*1.3,w);
  d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2];for(let j=3;j<9;j++)d[i+j]=B[i+j]}}
 // paint
 g.depthMask(true);g.clearColor(.012,.035,.055,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT|g.STENCIL_BUFFER_BIT);
 const vx=2*scale/W,view=[vx,-2*scale/H,(CX-(p.center||841))*vx,1-2*(CY-lift)*scale/H];
 const paint=(part,depth,write=depth)=>{const pr=this.prog[part.prog];g.useProgram(pr.p);g.uniform4fv(pr.u.view,view);g.uniform1f(pr.u.dist,DIST);
 if(part.tex){g.bindTexture(g.TEXTURE_2D,this.tex[part.tex]);g.uniform1i(pr.u.tex,0)}
 if(part===this.bust){g.uniform4f(pr.u.sway,this.torso.y,br,Y,Z);g.uniform3f(pr.u.jawPose,this.jaw,P,Z);g.uniformMatrix3fv(pr.u.head,false,this.pose.head);g.uniform3fv(pr.u.move,this.pose.move);g.uniform3fv(pr.u.pivot,PIVOT)}
 if(part===this.hair)g.uniformMatrix3fv(pr.u.head,false,this.pose.head);
 if(part===this.skin){const up=smooth((p.brow+p.inner*.6-1.5)/11),sm=smooth((p.smile-.12)/.9);g.uniform4f(pr.u.crease,up,clamp(p.frown*1.1+Math.max(0,-p.brow)/26),sm*.85,clamp(sm*.55+Math.max(0,p.squint)*1.4));g.uniform3f(pr.u.jawPose,this.jaw,P,Z);g.uniform1f(pr.u.blink,p.blink);['side','smile','open','lids','bust','closed'].forEach((k,i)=>{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,this.tex[k]);g.uniform1i(pr.u[k],i+1)});g.activeTexture(g.TEXTURE0);g.uniform2f(pr.u.expr,this.sw||0,this.ow||0);g.uniform1f(pr.u.awake,this.awake);g.uniform1f(pr.u.turn,Y);
 g.bindBuffer(g.ARRAY_BUFFER,this.localVBO);g.bufferData(g.ARRAY_BUFFER,x,g.DYNAMIC_DRAW);g.enableVertexAttribArray(5);g.vertexAttribPointer(5,3,g.FLOAT,false,12,0);
 g.bindBuffer(g.ARRAY_BUFFER,this.normalVBO);g.bufferData(g.ARRAY_BUFFER,this.turned,g.DYNAMIC_DRAW);g.enableVertexAttribArray(6);g.vertexAttribPointer(6,3,g.FLOAT,false,12,0);g.bindBuffer(g.ARRAY_BUFFER,this.restNormalVBO);g.enableVertexAttribArray(7);g.vertexAttribPointer(7,3,g.FLOAT,false,12,0);
 g.uniformMatrix3fv(pr.u.head,false,this.pose.head);g.uniform3fv(pr.u.move,this.pose.move);g.uniform3fv(pr.u.pivot,PIVOT);g.bindBuffer(g.ARRAY_BUFFER,this.ex);for(const [a,o] of [[3,0],[4,16]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,4,g.FLOAT,false,32,o)}}else for(const i of [3,4,5,6,7])g.disableVertexAttribArray(i);
 depth?g.enable(g.DEPTH_TEST):g.disable(g.DEPTH_TEST);g.depthMask(write);
 g.bindBuffer(g.ARRAY_BUFFER,part.vb);g.bufferData(g.ARRAY_BUFFER,part.data,g.DYNAMIC_DRAW);for(const [a,s,o] of [[0,3,0],[1,2,12],[2,4,20]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,s,g.FLOAT,false,36,o)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,part.ib);g.drawElements(g.TRIANGLES,part.idx.length,g.UNSIGNED_SHORT,0)};
 this.plateWide(view,scale);
 paint(this.plate,false);paint(this.bun,false);paint(this.bust,false);
 this.paintMouth(view);
 const pe=this.prog.eye;this.eyes.forEach((e,k)=>{g.useProgram(pe.p);const E=this.info.eyes[k];g.uniform4f(pe.u.gaze,clamp(p.look*1.14-p.yaw*(p.free===undefined?1:p.free)*46,-13,13),clamp(p.glance*.96-p.pitch*(p.free===undefined?1:p.free)*40,-7,6),this.eyeR(k)*DIST/(DIST-E.c[2])/(1-inset*.56),k);g.uniform2f(pe.u.glint,-7.5-Y*34-p.look*.30,-7+P*30-p.glance*.25);g.uniform2f(pe.u.lidY,lid[k],Math.max(.49,smooth(p.blink*2.5+Math.max(0,p.squint)*.85)));paint(e,true)});
 {g.colorMask(false,false,false,false);paint(this.veil,true);g.colorMask(true,true,true,true)}
 paint(this.skin,true);for(const e of this.ears)paint(e,true,false);
 this.lash.forEach(l=>paint(l,true,false));if(gap>1.5){paint(this.nook,true,false);paint(this.rim,true,false)}paint(this.hair,true,false);paint(this.loose,true,false);
 }
 // Own depth, so teeth, tongue and walls cover each other correctly; the skin is laid over it afterwards.
 paintMouth(view){
 const g=this.gl,a=this.prog.blank;
 for(const i of [3,4,5,6,7])g.disableVertexAttribArray(i);
 // The lips cut the picture out: only what lies behind the opening is drawn.
 g.enable(g.STENCIL_TEST);g.disable(g.DEPTH_TEST);g.colorMask(false,false,false,false);g.stencilFunc(g.ALWAYS,1,255);g.stencilOp(g.KEEP,g.KEEP,g.REPLACE);
 g.useProgram(a.p);g.uniform4fv(a.u.view,view);g.uniform1f(a.u.dist,DIST);
 this.fill(this.mask);g.colorMask(true,true,true,true);g.stencilFunc(g.EQUAL,1,255);g.stencilOp(g.KEEP,g.KEEP,g.KEEP);
 const {p,u}=this.prog.inside,m=this.mouth,q=this.pose;g.useProgram(p);
 g.uniform4fv(u.view,view);g.uniform1f(u.dist,DIST);g.uniformMatrix3fv(u.head,false,q.head);g.uniform3fv(u.move,q.move);g.uniform3fv(u.pivot,PIVOT);
 g.uniform4fv(u.jaw,q.jaw);g.uniform4fv(u.tip,q.tip);g.uniform3fv(u.lips,this.lips);g.uniform1f(u.open,q.open);g.uniform1f(u.shut,1-smooth((this.gap-3)/7));
  g.enable(g.DEPTH_TEST);g.depthMask(true);g.enable(g.CULL_FACE);g.cullFace(g.BACK);
 g.bindBuffer(g.ARRAY_BUFFER,m.vb);for(const [a,n,t,o,f] of [[0,4,g.SHORT,0,false],[1,4,g.BYTE,8,true],[2,4,g.UNSIGNED_BYTE,12,true]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,n,t,f,16,o)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,m.ib);g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0);
 g.disable(g.CULL_FACE);g.clear(g.DEPTH_BUFFER_BIT);g.disable(g.STENCIL_TEST)
 }
 fill(part){
 const g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,part.vb);g.bufferData(g.ARRAY_BUFFER,part.data,g.DYNAMIC_DRAW);
 for(const [a,s,o] of [[0,3,0],[1,2,12],[2,4,20]]){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,s,g.FLOAT,false,36,o)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,part.ib);g.drawElements(g.TRIANGLES,part.idx.length,g.UNSIGNED_SHORT,0)
 }
 plateWide(){const d=this.plate.data,W=this.canvas.width/this.canvas.height*941;{const w=Math.max(1672,W*2.2);d[0]=d[18]=CX-w/2;d[9]=d[27]=CX+w/2}}
 eyeR(k){return this.info.eyes[k].r}
}
