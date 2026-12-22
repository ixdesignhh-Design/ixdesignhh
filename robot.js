/* IX · robot.js – ekran „Robot X na żywo”. Model: apps/robot-x/index.html (nowy wstawia tools/robot-model.py).
   Tu są panel, oczy na ekranie głowy oraz gesty; ruchy liczy sam model. */
window.ROBOT=(()=>{
const $=i=>document.getElementById(i),SRC='apps/robot-x/index.html';
const HIDE='#hud,#views,#ctl,#load{display:none!important}#app{grid-template:minmax(0,1fr)/minmax(0,1fr)!important}body{background:radial-gradient(ellipse at 50% 35%,#3a444e,#12161a 78%)!important}';
const AX=['nod','tilt','yaw','dz','arm'],MOVE=[['nod',-30,30,'°'],['tilt',-30,30,'°'],['yaw',-135,135,'°'],['dz',-40,40,' mm'],['arm',0,120,'°']];
/* oczy: o = otwarcie, r = rozmiar, s = skos powieki (+ złość, − smutek), h = uśmiech, x = spojrzenie */
const E0={o:1,r:1,s:0,h:0,x:0},HAPPY={h:1},SAD={o:.7,s:-1,r:.95},ANGRY={o:.72,s:1},SLEEP={o:.28},BIG={r:1.28};
/* gest = kroki [sekundy, ruch, oczy]; brak wartości = zero */
const G={hi:[[.5,{arm:95,tilt:8},HAPPY],[.28,{arm:45,tilt:8},HAPPY],[.28,{arm:105,tilt:8},HAPPY],[.28,{arm:45,tilt:8},HAPPY],[.4,{arm:95,nod:6},HAPPY]],
 joy:[[.35,{dz:22,nod:8,arm:80},HAPPY],[.28,{dz:4,tilt:10,arm:40},HAPPY],[.28,{dz:22,tilt:-10,arm:100},HAPPY],[.28,{dz:4,tilt:10,arm:40},HAPPY],[.5,{dz:18,arm:90},HAPPY]],
 curious:[[.6,{tilt:16,dz:12,yaw:28},{r:1.12,x:.4}],[.8,{tilt:16,dz:16,yaw:28},{r:1.12,x:-.3}],[.7,{tilt:-14,dz:10,yaw:-30},{r:1.12,x:-.4}],[.6,{tilt:-14,dz:14,yaw:-30},{r:1.12,x:.3}]],
 wow:[[.22,{dz:28,nod:12,arm:70},BIG],[1.1,{dz:28,nod:12,arm:75},BIG]],
 sad:[[1,{dz:-9,nod:-14},SAD],[.7,{dz:-9,nod:-14,tilt:5},SAD],[.8,{dz:-9,nod:-14,tilt:-5},SAD]],
 angry:[[.3,{nod:-10,dz:-6,arm:25},ANGRY],[.14,{nod:-10,dz:-6,yaw:9,arm:35},ANGRY],[.14,{nod:-10,dz:-6,yaw:-9,arm:15},ANGRY],[.14,{nod:-10,dz:-6,yaw:9,arm:35},ANGRY],[.7,{nod:-13,dz:-4,arm:30},ANGRY]],
 sleepy:[[1.2,{nod:-8,dz:-8},SLEEP],[.9,{nod:-15,dz:-8},{o:.08}],[.25,{nod:-3,dz:-6},{o:.6}],[1,{nod:-15,dz:-8},{o:.08}]],
 dance:[[.32,{tilt:15,yaw:30,arm:90},HAPPY],[.32,{tilt:-15,yaw:-30,arm:20,dz:12},HAPPY],[.32,{tilt:15,yaw:30,arm:90},HAPPY],[.32,{tilt:-15,yaw:-30,arm:20,dz:12},HAPPY],[.5,{yaw:90,arm:100,dz:10},HAPPY],[.8,{yaw:-90,arm:100,dz:10},HAPPY]],
 yes:[[.25,{nod:-12},E0],[.25,{nod:9},E0],[.25,{nod:-12},E0],[.25,{nod:9},HAPPY]],
 no:[[.25,{yaw:22},E0],[.32,{yaw:-22},E0],[.32,{yaw:22},E0],[.32,{yaw:-22},E0]]};
const NAMES_=Object.keys(G),END=[.55,{},E0],WOW=['hi','curious','wow','joy','dance','sad','sleepy'],CALM=['curious','yes','hi','sleepy','joy','no'];
let fr=null,R=null,doc=null,lang='',shell=true,boom=false,live=false,shown=false,raf=0,face=null;
let seq=null,at=0,from=null,t0=0,eye={...E0},want={...E0},blink=0,nextBlink=2e3,ex=0,prev=0;
const t=()=>T[document.documentElement.lang]||T.de;
const chain=l=>l.flatMap(n=>[...G[n],END,[.35,{},E0]]);
function play(l,isLive){if(!R)return;live=!!isLive;seq=chain(l);at=0;step0();marks()}
function step0(){from={};for(const k of AX)from[k]=R.S[k];t0=performance.now();want={...E0,...seq[at][2]}}
function stop(){seq=null;live=false;want={...E0};marks()}
function show1(k){const r=$('rx_'+k),m=MOVE.find(m=>m[0]===k);if(!r)return;const v=Math.round(R?R.S[k]:0);if(+r.value===v&&r.dataset.v===String(v))return;r.value=v;r.dataset.v=v;r.closest('.rxm').lastChild.textContent=v+m[3];IX.fill(r)}
function tick(now){raf=requestAnimationFrame(tick);if(!R)return;let ch=false;const dt=Math.min(.12,(now-prev)/1e3);prev=now;
 if(seq){const[d,p]=seq[at],u=Math.min(1,(now-t0)/1e3/d),s=u*u*(3-2*u);for(const k of AX)R.S[k]=from[k]+((p[k]||0)-from[k])*s;ch=true;
  if(u===1){if(++at<seq.length)step0();else if(live){at=0;step0()}else{seq=null;want={...E0}}}}
 const e=boom?1:0;if(Math.abs(ex-e)>.002){ex=e?Math.min(1,ex+dt/1.4):Math.max(0,ex-dt/1.4);R.S.ex=ex*ex*(3-2*ex);ch=true;if(!grabbed)fit()}
 if(ch){R.update();AX.forEach(show1)}
 eyes(now,1-Math.exp(-dt*13))}
function eyes(now,f){if(now>nextBlink){blink=now;nextBlink=now+2200+Math.random()*3200}
 const b=Math.min(1,Math.abs((now-blink)/90-1)),n={};let d=0;for(const k in E0){const v=eye[k]+(want[k]-eye[k])*f;d+=Math.abs(v-eye[k]);n[k]=v}eye=n;
 const key=(b<1?b.toFixed(1):'')+Object.values(eye).map(v=>v.toFixed(2)).join();if(key===face.key)return;face.key=key;
 const c=face.c,W=600,H=280;c.fillStyle='#05080b';c.fillRect(0,0,W,H);
 for(const q of[-1,1]){const x=W/2+q*130+eye.x*26,y=H/2+4,r=74*eye.r;c.save();c.lineWidth=16;c.strokeStyle='#e9f7ff';c.shadowColor='#22b8ff';c.shadowBlur=22;
  if(eye.h>.5){c.lineWidth=24;c.lineCap='round';c.strokeStyle='#35c9ff';c.beginPath();c.arc(x,y+34,r*.86,Math.PI*1.12,Math.PI*1.88);c.stroke();c.restore();continue}
  const o=Math.max(.04,eye.o*b),top=y-r-12+(1-o)*(2*r+20),k=eye.s*q*34;
  c.beginPath();c.moveTo(x-r-30,top-k*-1);c.lineTo(x+r+30,top-k);c.lineTo(x+r+30,y+r+30);c.lineTo(x-r-30,y+r+30);c.clip();
  c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.fillStyle='#1fb6ff';c.beginPath();c.arc(x+eye.x*16,y,r*.62,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#04131d';c.beginPath();c.arc(x+eye.x*20,y,r*.27,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+eye.x*20-r*.2,y-r*.26,r*.11,0,7);c.fill();c.restore()}
 face.tex.needsUpdate=true}
function screen(){const cv=el('canvas',{width:600,height:280}),tex=new R.THREE.CanvasTexture(cv);tex.colorSpace=R.THREE.SRGBColorSpace;tex.center.set(.5,.5);tex.rotation=Math.PI;tex.anisotropy=4;
 const m=new R.THREE.MeshBasicMaterial({map:tex}),k=new R.THREE.MeshBasicMaterial({color:0x05080b});R.eyes.material=[k,k,m,k,k,k];face={c:cv.getContext('2d'),tex,key:''}}
/* cały robot w kadrze przy każdym kształcie okna */
let grabbed=false,side=1;
function fit(){if(!R)return;const w=fr.clientWidth,h=fr.clientHeight;if(!w||!h)return;const lo=-46-60*ex,hi=440+80*ex,z=(lo+hi)/2,tan=Math.tan(R.cam.fov*Math.PI/360),d=Math.max((hi-lo)/2/tan,(215+50*ex)/tan/(w/h))*1.24+90;
 const v=side>0?[.46,.86,.2]:[.6,-.76,.3],n=Math.hypot(...v);R.ctl.target.set(0,0,z);R.cam.position.set(...v.map((c,i)=>c/n*d+(i===2?z:0)));R.ctl.update()}
function marks(){const x=t().rx;for(const[i,on,a]of[['shell',!shell,shell?x.open:x.close],['boom',boom,boom?x.join:x.boom],['live',live,live?x.stop:x.live]]){$('rx_'+i).setAttribute('aria-pressed',String(on));$('rx_'+i).firstChild.textContent=a}}
function panel(){const x=t().rx;if(lang===x.h)return;lang=x.h;
 $('rx_moves').replaceChildren(...MOVE.map(([k,a,b,u],i)=>{const v=R?Math.round(R.S[k]):0,r=el('input',{type:'range',id:'rx_'+k,min:a,max:b,step:1,value:v,'aria-label':x.m[i]});
  r.oninput=()=>{if(!R)return;if(seq)stop();R.S[k]=+r.value;R.update();show1(k)};
  IX.fill(r);return el('div',{class:'rxm'},el('span',{},x.m[i]),el('div',{class:'rg'},r),el('b',{},v+u))}));
 $('rx_pre').replaceChildren(...NAMES_.map((n,i)=>el('button',{class:'pill','data-g':n,onclick(){play([n])}},x.p[i])));
 marks()}
function load(){if(fr)return;shell=true;boom=live=grabbed=false;ex=0;side=1;seq=null;eye={...E0};want={...E0};marks();
 const wait=el('p',{class:'rxl'},t().rx.wait),f=fr=el('iframe',{src:SRC,title:'Robot X 3D'});fr.style.opacity=0;
 fr.onload=()=>{doc=fr.contentDocument;const s=doc.createElement('style');s.textContent=HIDE;doc.head.append(s);let n=0;
  const go=()=>{if(fr!==f)return;const w=f.contentWindow.ROBOX;if((!w||doc.getElementById('load'))&&n++<200)return void setTimeout(go,100);
   if(!w||doc.getElementById('load')){wait.textContent=t().rx.fail;return} /* np. brak WebGL */
   R=w;R.eyes.position.y+=.3;screen();fit();doc.querySelector('canvas').addEventListener('pointerdown',()=>{grabbed=true;$('rx_stage').classList.add('used')});f.contentWindow.addEventListener('resize',()=>{if(!grabbed)fit()});
   f.style.opacity=1;wait.remove();raf=requestAnimationFrame(tick);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>{if(R===w&&!seq)play(['hi'])},600)};go()};
 $('rx_stage').prepend(wait,fr)}
$('rx_shell').onclick=()=>{if(!R)return;shell=!shell;R.shell.forEach(m=>{m.visible=shell});marks()};
$('rx_boom').onclick=()=>{if(!R)return;boom=!boom;marks()};
$('rx_live').onclick=()=>{if(!R)return;live?(seq=[END],at=0,live=false,step0(),marks()):play(CALM,true)};
$('rx_wow').onclick=()=>play(WOW);
$('rx_turn').onclick=()=>{side=-side;grabbed=false;fit()};
$('rx_zero').onclick=()=>{if(!R)return;boom=false;grabbed=false;side=1;fit();live=false;seq=[END];at=0;step0();marks()};
return{show(v){if(v)panel();if(v===shown)return;shown=v;if(v)load();else if(fr){cancelAnimationFrame(raf);fr.remove();fr=doc=R=null;seq=null;$('rx_stage').querySelector('.rxl')?.remove();MOVE.forEach(m=>show1(m[0]))}}}
})();
