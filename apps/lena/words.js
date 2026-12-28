/* iX Words | tells speech from music and singing. Own algorithm, no model files, no network.
   Speech glides all the time and has nothing below the voice. Music and singing hold their notes, have bass and are wide.
   Every spectral line is followed and timed, the weighted sum decides. */
'use strict';
class Words{
 constructor(){const N=this.N=2048;this.win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));this.re=new Float32Array(N);this.im=new Float32Array(N);
  this.rev=new Uint16Array(N);for(let i=0;i<N;i++){let r=0;for(let b=0;b<11;b++)r|=(i>>b&1)<<(10-b);this.rev[i]=r}
  this.co=Float32Array.from({length:N/2},(_,i)=>Math.cos(2*Math.PI*i/N));this.si=Float32Array.from({length:N/2},(_,i)=>-Math.sin(2*Math.PI*i/N));this.reset()}
 reset(){this.lines=[];this.m=new Float64Array(8);this.w=0;this.n=0;this.quiet=9e3;this.wait=0;this.music=false;this.open=1;this.score=0}
 fft(){const {re,im,N,co,si}=this;for(let s=2;s<=N;s*=2){const h=s/2,k=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const a=i+j,b=a+h,c=co[j*k],d=si[j*k],x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
 // mid: last 2048 samples, side: left minus right or null for a microphone. Returns 0..1, how much of the sound may move her.
 hear(mid,side,sr,dt){
  this.wait+=dt;
  if(this.wait>=30){const step=Math.min(90,this.wait);this.wait=0;this.look(mid,side,sr,step)}
  this.open+=((this.music?0:1)-this.open)*(1-Math.exp(-dt/(this.music?45:60)));return this.open<.02?0:this.open
 }
 look(w,side,sr,dt){
  const {N,re,im,win,rev}=this,o=w.length-N;let e=0,z=0;for(let i=0;i<N;i++){const v=w[o+i];e+=v*v;re[rev[i]]=v*win[i];im[i]=0}
  if(side)for(let i=0;i<N;i++)z+=side[o+i]*side[o+i];
  const db=10*Math.log10((e+z)/N+1e-10);
  if(db<-58){this.quiet+=dt;this.lines=[];
   if(this.quiet>350)this.n=0;
   // after a pause speech may start at once, unless music was playing a moment ago
   if(this.quiet>700){this.m.fill(0);this.w=0}
   if(this.quiet>20000)this.music=false;
   return}
  this.quiet=0;this.n+=dt;this.fft();
  const hz=sr/N,P=this.P||(this.P=new Float32Array(N/2));for(let i=0;i<N/2;i++)P[i]=re[i]*re[i]+im[i]*im[i]+1e-12;
  const band=(a,b)=>{let s=0;for(let i=Math.max(1,Math.round(a/hz));i<=b/hz;i++)s+=P[i];return s};
  const all=band(30,6000),low=10*Math.log10(band(32,66)/all),wide=10*Math.log10((z+1e-12)/(e+1e-12));
  // spectral lines and how long each one holds its pitch
  const old=this.lines,lines=[];let sumE=0;const hs=[0,0,0,0,0];
  for(let i=Math.round(130/hz);i<3200/hz;i++){const p=P[i];if(p<P[i-1]||p<=P[i+1])continue;
   const base=(P[i-4]+P[i-5]+P[i+4]+P[i+5])/4;if(p<base*5||p<all*.0012)continue;
   const a=Math.log(P[i-1]),b=Math.log(p),c=Math.log(P[i+1]),f=(i+.5*(a-c)/(a-2*b+c))*hz,l=12*Math.log2(f);
   let best=null,d=.34;for(const q of old){const g=Math.abs(q.l-l);if(g<d){d=g;best=q}}
   const L=best&&Math.abs(best.from-l)<.62?{l,from:best.from+(l-best.from)*.12,age:best.age+dt}:{l,from:l,age:0};lines.push(L);
   const E=Math.sqrt(p);sumE+=E;const r=(a,b)=>E*Math.max(0,Math.min(1,(L.age-a)/(b-a)));hs[0]+=r(80,160);hs[1]+=r(150,250);hs[2]+=r(220,320);hs[3]+=r(320,480);if(l>84)hs[4]+=r(150,250)}
  this.lines=lines;
  // running mean of the cues, honest from the first moment after a pause
  const k=1-Math.exp(-dt/700),v=hs.map(x=>sumE?x/sumE:0);v.push(lines.length/10,low,wide);this.w+=(1-this.w)*k;
  const u=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));let s=-1.72;
  for(let i=0;i<8;i++){this.m[i]+=(Math.max(-60,v[i])-this.m[i])*k;const x=this.m[i]/this.w;s+=Words.W[i]*(i<6?x:i<7?u(x,-27,-13):u(x,-24,-10))}
  this.score=s;
  if(!this.music&&s>.9+4*(1-this.w)&&this.n>240)this.music=true;else if(this.music&&s<-.9&&this.n>380)this.music=false
 }
}
// weights learned from own speech clips in three languages and synthetic songs
Words.W=[26.43, 11.05, 5.52, 2.69, 11.0, -8.02, 4.17, 0.3];
if(typeof module!=='undefined')module.exports=Words;
