/* iX Mind | behaviour of Lena in a live conversation. No network, no model files.
   Two channels run at once: what the person says (ear) and what Lena says (voice).
   The ear follows loudness, pitch and pauses while the sentence is still going on,
   so nods, looks and the "I am about to answer" face come before the person finishes. */
'use strict';
class Ear { // prosody of the person's voice, updated every frame
 constructor(){this.reset()}
 reset(){Object.assign(this,{noise:-62,db:-90,loud:0,peak:-34,on:false,above:0,quiet:0,speech:0,pause:9e3,f0:0,pitches:[],mean:0,sd:.12,rel:0,low:0,trail:[],slope:0,emphasis:0,slow:0,active:false})}
 pitch(w,sr){ // autocorrelation on a signal reduced to about 8 kHz
 const D=Math.round(sr/8000),r=sr/D,n=Math.floor(w.length/D),x=this.buf&&this.buf.length===n?this.buf:(this.buf=new Float32Array(n));let m=0;
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<D;j++)s+=w[i*D+j];x[i]=s/D;m+=x[i]}m/=n;
 for(let i=0;i<n;i++)x[i]-=m;
 const a=Math.floor(r/420),b=Math.min(n>>1,Math.ceil(r/75)),c=[];let best=0,at=0;
 for(let k=a;k<=b;k++){let s=0,e=1e-9,g=1e-9;for(let i=0;i<n-k;i++){s+=x[i]*x[i+k];e+=x[i]*x[i];g+=x[i+k]*x[i+k]}c[k]=s/Math.sqrt(e*g);if(c[k]>best){best=c[k];at=k}}
 if(best<.55)return 0;
 for(let k=a+1;k<at;k++)if(c[k]>best*.9&&c[k]>=c[k-1]&&c[k]>=c[k+1]){at=k;break} // shortest period, avoids octave errors
 return r/at
 }
 hear(w,sr,dt,guard=0){ // guard raises the threshold while Lena herself is audible
 let e=0;const from=Math.max(0,w.length-1024);for(let i=from;i<w.length;i++)e+=w[i]*w[i];
 const db=this.db=10*Math.log10(e/(w.length-from)+1e-10);
 this.noise+=(db-this.noise)*(db<this.noise?.08:Math.min(.02,dt*.000025));
 this.noise=Math.max(-78,Math.min(-38,this.noise));
 const gate=Math.max(-56,this.noise+11)+guard,hit=db>gate;
 this.above=hit?this.above+dt:0;this.quiet=hit?0:this.quiet+dt;
 const was=this.on;
 if(!this.on&&this.above>70){this.on=true;if(this.pause>900){this.speech=0;this.trail=[]}}
 if(this.on&&this.quiet>120)this.on=false;
 if(this.on){this.speech+=dt;this.pause=0;this.peak=Math.max(db,this.peak-dt*.003)}else this.pause+=dt;
 this.loud=this.on?Math.max(0,Math.min(1,(db-this.peak+24)/24)):0;
 const lift=this.loud-this.slow;this.slow+=(this.loud-this.slow)*(1-Math.exp(-dt/420));
 this.emphasis=Math.max(this.emphasis*Math.exp(-dt/170),this.on?Math.max(0,lift*1.9-.25):0);
 const f=hit?this.pitch(w,sr):0;
 if(f){
 this.f0=f;const l=Math.log2(f);this.pitches.push(l);if(this.pitches.length>420)this.pitches.shift();
 const n=this.pitches.length;let m=0,v=0;for(const q of this.pitches)m+=q;m/=n;for(const q of this.pitches)v+=(q-m)**2;
 this.mean=m;this.sd=Math.max(.07,Math.sqrt(v/n));
 const rel=Math.max(-2.5,Math.min(3,(l-m)/this.sd));this.rel+=(rel-this.rel)*.25;
 this.trail.push([this.speech,l]);while(this.trail.length&&this.trail[0][0]<this.speech-420)this.trail.shift();
 if(this.trail.length>6){let a=0,b=0,c=0,d=0,k=this.trail.length;for(const [t,y] of this.trail){a+=t;b+=y;c+=t*y;d+=t*t}this.slope=(k*c-a*b)/(k*d-a*a+1e-6)*1000}
 }else this.rel*=Math.exp(-dt/300);
 this.low=this.on&&f&&this.rel<-.35?this.low+dt:Math.max(0,this.low-dt*2);
 return {start:this.on&&!was,stop:!this.on&&was}
 }
}
const spring=(o,k,to,hz,damp,dt)=>{ // damped spring, so the head has weight and settles
 const w=6.283*hz,h=Math.min(dt,50)/1000,s=o[k]||(o[k]={x:0,v:0}),n=Math.ceil(h/.008);
 for(let i=0;i<n;i++){const q=h/n;s.v+=(w*w*(to-s.x)-2*damp*w*s.v)*q;s.x+=s.v*q}return s.x};
class Mind {
 constructor(){this.ear=new Ear();this.s={};this.reset(0)}
 reset(now){
 this.state='idle';this.since=now;this.alone=now;this.bored=0;this.gestures=[];this.events=[];this.lastNod=-9e3;this.lastSpeech=0;
 this.gaze={x:0,y:0,until:0};this.blinkAt=now+1800;this.blinkLen=200;this.feel=null;this.tilt=0;this.tiltAt=0;this.anticipated=false;this.sigh=-1;this.voiceOn=0;this.surprise=-9e3;this.seen='';
 }
 go(state,now){if(this.state!==state){this.state=state;this.since=now;this.log(now,state)}}
 log(now,what){this.events.push([now,what]);if(this.events.length>200)this.events.shift()}
 act(type,now,amp=1,len){this.gestures.push({type,at:now,amp,len:len||{nod:560,nods:980,shake:900,lift:520,tip:900}[type]});this.log(now,type)}
 nod(now,double){if(now-this.lastNod<1500)return;this.lastNod=now;this.act(double?'nods':'nod',now,.75+Math.random()*.5)}
 blink(now,len=200){if(this.blinkAt>now+60||this.blinkAt+this.blinkLen<now){this.blinkAt=now;this.blinkLen=len}}
 look(now,x,y,ms){if(Math.abs(x-this.gaze.x)>5&&Math.random()<.65)this.blink(now);this.gaze={x,y,until:now+ms}}
 words(text,now){ // optional: partial speech recognition gives meaning before the sentence ends
 const t=text.toLowerCase();if(t===this.seen)return;const fresh=t.startsWith(this.seen)?t.slice(this.seen.length):t;this.seen=t;
 const set=(k,ms)=>{this.feel={k,until:now+ms};this.log(now,'słowo:'+k)};
 if(/(problem|zepsu|nie działa|awari|boli|smut|źle|niestety|umar|chor|kłopot|strach|martwi)/.test(fresh))set('worry',4200);
 else if(/(super|świetn|udało|haha|śmiesz|ciesz|dzięk|fajn|kocham|brawo|pięk|cześć|hej)/.test(fresh))set('warm',3600);
 else if(/(dlaczego|czemu|jak |co |czy |ile |gdzie|kiedy|który|wyobraź|ciekaw)/.test(fresh))set('wonder',3000);
 }
 // heard: result of ear.hear or null; voice: loudness of Lena 0..1; busy: 'thinking' while a reply is prepared
 update(now,dt,heard,voice,busy){
 const e=this.ear,ear=!!heard,talking=voice>.04;
 this.voiceOn=talking?now:this.voiceOn;const speaking=now-this.voiceOn<420&&this.voiceOn>0;
 // --- what is going on
 if(heard?.start){
 if(speaking){this.go('interrupted',now);this.act('lift',now,1.2);this.surprise=now;this.look(now,0,0,2600)}
 else if(this.state!=='listening'){
 if(this.bored>.45){this.surprise=now;this.act('lift',now,1.4);this.blink(now,150)}else this.act('lift',now,.6);
 this.go('listening',now);this.look(now,0,0,2200);this.tilt=(Math.random()<.5?-1:1)*(.02+Math.random()*.025);this.tiltAt=now;
 }
 this.anticipated=false;this.lastSpeech=now;
 }
 if(e.on&&ear)this.lastSpeech=now;
 if(this.state==='listening'||this.state==='interrupted'){
 // Low pitch held for ~110 ms invites a nod; a short pause invites one as well (after Ward and Tsukahara, 2000)
 if(e.low>110&&e.speech>900){this.nod(now,Math.random()<.3);e.low=0}
 if(heard?.stop&&e.speech>1300&&Math.random()<.85)this.nod(now,e.speech>5000);
 if(e.emphasis>.6&&e.speech>500&&now-this.lastNod>800&&now-(this.lastTip||0)>1500){this.lastTip=now;this.act('tip',now,.55)}
 if(e.on&&now-this.tiltAt>4300){this.tiltAt=now+Math.random()*2500;this.tilt=-Math.sign(this.tilt||1)*(.015+Math.random()*.04)}
 // End of the turn is predicted from the pitch movement at the pause, not from a long silence
 const turn=Math.abs(e.slope)>.35||e.rel<-.4;
 if(!e.on&&e.speech>450&&!this.anticipated&&e.pause>(turn?210:420)){
 this.anticipated=true;this.question=e.slope>.35;this.log(now,this.question?'przewiduje: pytanie':'przewiduje: koniec');
 this.act('lift',now,this.question?1:.5);if(Math.random()<.7)this.look(now,(Math.random()<.5?-1:1)*(6+Math.random()*3),-4,650+Math.random()*500);
 }
 if(e.on)this.anticipated=false;
 if(e.pause>1100&&!speaking){this.go(busy==='thinking'?'thinking':'waiting',now);this.alone=now;this.seen=''}
 }
 if(busy==='thinking'&&!e.on&&this.state!=='thinking'&&!speaking)this.go('thinking',now);
 if(speaking&&this.state!=='speaking'&&!(this.state==='interrupted'&&now-this.since<900)&&!e.on){this.go('speaking',now);this.blink(now);this.look(now,0,0,1800)}
 if(!speaking&&this.state==='speaking'){this.go('waiting',now);this.alone=now;this.act('nod',now,.45)}
 if(this.state==='waiting'&&now-this.since>5200)this.go('idle',now);
 // --- boredom grows in silence and disappears when somebody speaks
 const free=this.state==='idle'?now-this.alone:0;
 const wish=clamp((free-(this.patience||12000))/9000);
 this.bored+=(wish-this.bored)*(1-Math.exp(-dt/(wish<this.bored?260:1300)));
 const B=this.bored;
 if(B>.35&&now>(this.nextBored||0)){
 this.nextBored=now+4200+Math.random()*4600;const q=Math.random();
 if(q<.3){this.sigh=now;this.log(now,'westchnienie')}else if(q<.75)this.look(now,(Math.random()<.5?-1:1)*(8+Math.random()*3),Math.random()<.5?-4.5:3,2300+Math.random()*1700);
 else{this.act('tip',now,1.2,1600);this.blink(now,520)}
 this.sway=(Math.random()-.5);
 }
 // --- gaze: mostly on the person, short looks away while thinking and speaking
 const S=this.state;
 if(now>this.gaze.until){
 const r=Math.random();
 if(S==='listening'||S==='interrupted')r<.82?this.look(now,(Math.random()-.5)*2.4,(Math.random()-.5)*1.6,700+Math.random()*1300):this.look(now,(Math.random()-.5)*8,1.5,350);
 else if(S==='thinking')this.look(now,(Math.random()<.5?-1:1)*(5+Math.random()*5),-3-Math.random()*2,700+Math.random()*900);
 else if(S==='speaking')r<.62?this.look(now,(Math.random()-.5)*2,(Math.random()-.5)*1.5,900+Math.random()*1500):this.look(now,(Math.random()-.5)*15,(Math.random()-.6)*5,350+Math.random()*500);
 else r<.6-.3*B?this.look(now,0,0,1300+Math.random()*2300):this.look(now,(Math.random()-.5)*15,(Math.random()-.5)*6,600+Math.random()*1300);
 }
 if(now>this.blinkAt+this.blinkLen){const slow=S==='listening'?1.35:S==='speaking'?.8:1;this.blinkLen=190+230*B+Math.random()*50;this.blinkAt=now+(1300+Math.random()*3900)*slow}
 // --- pose of the head and face
 const t=now/1000,noise=(a,b,c)=>Math.sin(t*a)*.5+Math.sin(t*b+1.7)*.32+Math.sin(t*c+4.1)*.18;
 const live=.55+.45*(S==='speaking'),v=this.vs=(this.vs||0)+(voice-(this.vs||0))*(1-Math.exp(-dt/260));
 const beat=this.beat=Math.max((this.beat||0)*Math.exp(-dt/210),clamp((voice-v)*2.2-.12));
 let yaw=noise(.41,.93,1.7)*.062*live+this.gaze.x*.0085,pitch=noise(.53,1.07,2.1)*.03*live+this.gaze.y*.0055,roll=noise(.31,.71,1.3)*.032*live;
 let lean=0,brow=1+noise(.7,1.3,2.3)*1.4,inner=0,smile=.1,squint=.02,frown=0,skew=0,part=0,press=0,shift=noise(.23,.61,1.1)*7;
 if(S==='listening'||S==='interrupted'){
 lean=.03;roll+=this.tilt*1.5;pitch+=.012;smile+=.12;brow+=1.5+Math.max(0,e.rel)*2.6+e.emphasis*5;squint+=.06;
 if(e.peak<-46){lean+=.018;frown+=.18} // quiet voice: comes closer
 if(this.anticipated){part=.12;brow+=this.question?5:2;pitch-=.016;squint-=.08}
 }else if(S==='waiting'){lean=.014;smile+=.2;brow+=2;roll+=this.tilt*.6;part=.03}
 else if(S==='thinking'){squint+=.13;frown+=.32;press=.35;roll+=.025;skew=.35;brow-=1}
 else if(S==='speaking'){
 yaw+=noise(1.1,2.3,3.7)*.095*(.4+v);roll+=noise(.8,1.9,2.9)*.05*(.4+v);pitch+=beat*.085+noise(1.4,2.7,3.3)*.032;brow+=beat*9+v*2;inner+=beat*3;smile+=.16+.2*v;lean=.008+.012*beat;
 }
 if(B>.01){yaw+=B*(.07*Math.sin(t*.29)+(this.sway||0)*.12);roll+=B*(.07*Math.sign((this.sway||.1)));pitch+=.035*B;squint+=.5*B;brow-=3*B;smile-=.42*B;skew+=B*(.55+.45*Math.sin(t*.37));press+=.3*B;shift+=B*7*(this.sway||0)}
 const jolt=Math.exp(-(now-this.surprise)/420)*(now>=this.surprise);
 brow+=9*jolt;squint-=.2*jolt;part+=.08*jolt;lean+=.012*jolt;
 let breath=Math.sin(t*(1.35-.35*B))*.5+.5;
 const sg=(now-this.sigh)/2600;if(this.sigh>0&&sg<1){const q=sg<.38?smooth(sg/.38):1-smooth((sg-.38)/.62);breath+=1.9*q;pitch-=.03*q;part+=sg>.36?.13*q:0;brow+=3*q}
 // --- gestures laid over the pose
 this.gestures=this.gestures.filter(g=>now-g.at<g.len);
 for(const g of this.gestures){const u=(now-g.at)/g.len,env=Math.sin(Math.PI*u),a=g.amp;
 if(g.type==='nod')pitch+=a*.115*Math.sin(Math.PI*u)*(1-.25*u);
 if(g.type==='nods')pitch+=a*.1*Math.sin(2*Math.PI*u)**2*(1-.45*u);
 if(g.type==='shake')yaw+=a*.07*Math.sin(4*Math.PI*u)*env;
 if(g.type==='lift'){brow+=a*7*env;pitch-=a*.02*env}
 if(g.type==='tip'){pitch+=a*.03*env;roll+=a*.02*env;brow+=a*3*env}}
 const f=this.feel&&now<this.feel.until?this.feel.k:null;
 if(f==='worry'){inner+=9;smile-=.6;frown+=.35;brow-=1}if(f==='warm'){smile+=.75;squint+=.16;brow+=2}if(f==='wonder'){brow+=6;squint-=.1;roll+=.02}
 const o=this.s;
 return {yaw:spring(o,'yaw',yaw,1.5,.72,dt),pitch:spring(o,'pitch',pitch,2.3,.68,dt),roll:spring(o,'roll',roll,1,.8,dt),lean:spring(o,'lean',lean,.8,.95,dt),shift:spring(o,'shift',shift,.7,.9,dt),
 breath,look:this.gaze.x,glance:this.gaze.y,brow,inner,smile,squint,frown,skew,part,press,blinkAt:this.blinkAt,blinkLen:this.blinkLen}
 }
}
