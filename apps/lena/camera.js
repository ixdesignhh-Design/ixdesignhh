/* iX Sight | Lena looks at the person in front of the screen. Rules taken over from Robot X 0.41 (Vision.kt):
   real angles instead of pixels, one chosen person, dead zone, 1.2 s of patience when the face is lost. */
'use strict';
class Sight{
 constructor(){this.on=false;this.fov=66;this.reset()}
 reset(){this.lock=null;this.seen=0;this.rival=0;this.zero=null;this.first=[];this.ang=null;this.people=0;this.rate=0;this.ms=0;this.stamp=0;this.away=0;this.faces=[]}
 async start(device,onEvent){
  if(this.on)return;this.on=true;this.reset();this.event=onEvent;const run=this.run=Symbol();
  let s=null;
  try{
   s=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30},...(device?{deviceId:{exact:device}}:{facingMode:'user'})}});
   if(run!==this.run){s.getTracks().forEach(t=>t.stop());return}
   this.stream=s;s.getVideoTracks()[0].onended=()=>{if(run===this.run){this.stop();onEvent('ended')}};
   const v=this.video=document.createElement('video');v.muted=v.playsInline=true;v.srcObject=s;await v.play();
   if(run!==this.run)return;
   const w=this.worker=new Worker(new URL('camera/worker.js?v=553',document.baseURI),{type:'module'});
   await new Promise((ok,no)=>{const late=setTimeout(()=>no(Error('camera-model')),40000);w.onerror=()=>{clearTimeout(late);no(Error('camera-model'))};w.onmessage=({data})=>{clearTimeout(late);data.ready?ok():no(Error('camera-model'))};w.postMessage({init:true})});
   if(run!==this.run)return;
   this.busy=false;w.onmessage=({data})=>{this.busy=false;if(data.error){if(++this.bad>20){this.stop();onEvent('failed')}return}this.bad=0;this.take(data)};this.bad=0;
   this.timer=setInterval(()=>this.grab(),66);onEvent('on');
  }catch(e){if(run===this.run){this.stop();throw e}else s?.getTracks().forEach(t=>t.stop())}
 }
 stop(){this.on=false;this.run=null;clearInterval(this.timer);this.worker?.terminate();this.worker=null;for(const t of this.stream?.getTracks()||[]){t.onended=null;t.stop()}this.stream=null;if(this.video)this.video.srcObject=null;this.video=null;this.reset()}
 async grab(){
  const v=this.video,run=this.run;if(this.busy||document.hidden||!v||v.readyState<2)return;this.busy=true;
  try{const W=320,H=Math.round(W*v.videoHeight/v.videoWidth),frame=await createImageBitmap(v,{resizeWidth:W,resizeHeight:H,resizeQuality:'low'});
   if(run!==this.run){frame.close();return}this.worker.postMessage({frame,at:performance.now()},[frame])}catch{this.busy=false}
 }
 take(d){
  const now=performance.now();this.ms+=(d.ms-this.ms)*(this.ms?.1:1);if(this.stamp)this.rate+=(1000/Math.max(1,now-this.stamp)-this.rate)*.08;this.stamp=now;
  this.faces=d.faces;this.people=d.faces.length;const f=this.pick(d.faces,now);if(!f)return;
  // stay on the same person: the frame is smoothed, a new one is taken over at once
  const k=this.lock&&!f.fresh?.6:1,o=this.lock||f;this.lock={ex:o.ex+(f.ex-o.ex)*k,ey:o.ey+(f.ey-o.ey)*k,w:o.w+(f.w-o.w)*k};
  if(!this.seen||now-this.seen>6000)this.event(this.seen||this.away?'back':'found');this.seen=now;
  const T=Math.tan(this.fov*Math.PI/360)/Math.max(1,d.ratio),q=this.lock,deg=180/Math.PI;
  const a=[-Math.atan((q.ex*2-1)*T)*deg,Math.atan((q.ey*2-1)*T*d.ratio)*deg]; // mirrored: the person's right is the right of the screen
  this.dist=Math.min(5,Math.max(.25,.16/(2*T*q.w)));
  if(!this.zero){this.first.push(a);if(this.first.length>=9){const m=i=>this.first.map(z=>z[i]).sort((x,y)=>x-y)[4];this.zero=[m(0),m(1)]}}
  this.raw=a;const z=this.zero||a;this.ang=[a[0]-z[0],a[1]-z[1]];
 }
 pick(F,now){
  if(!F.length)return null;const big=F.reduce((a,b)=>b.w*b.h>a.w*a.h?b:a),L=this.lock;
  if(!L||now-this.seen>1200)return{...big,fresh:true};
  const near=F.reduce((a,b)=>Math.hypot(b.ex-L.ex,b.ey-L.ey)<Math.hypot(a.ex-L.ex,a.ey-L.ey)?b:a);
  if(Math.hypot(near.ex-L.ex,near.ey-L.ey)>.3)return null; // somebody else, wait for the old one
  if(big!==near&&big.w>near.w*1.35){if(!this.rival)this.rival=now;if(now-this.rival>1200){this.rival=0;return{...big,fresh:true}}}else this.rival=0;
  return near
 }
 centre(){if(this.raw)this.zero=[...this.raw]}
 // direction for the eyes in degrees, or null when nobody is there
 target(now){return this.on&&this.ang&&now-this.seen<1200?this.ang:null}
 draw(c){const g=c.getContext('2d'),v=this.video;if(!v||v.readyState<2)return;const w=c.width,h=c.height=Math.round(w*v.videoHeight/v.videoWidth);g.save();g.scale(-1,1);g.drawImage(v,-w,0,w,h);g.lineWidth=2;
  for(const f of this.faces){const me=this.lock&&Math.hypot(f.ex-this.lock.ex,f.ey-this.lock.ey)<.15;g.strokeStyle=me?'#7eeaf2':'#ffffff88';g.strokeRect(f.x*w-w,f.y*h,f.w*w,f.h*h)}g.restore()}
}
