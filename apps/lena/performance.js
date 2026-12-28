/* iX Face 5 · same controls for the real-time avatar and pose preview */
const tints={auto:[0,0,0,0,0,0],calm:[-.04,0,0,0,0,0],warm:[.78,1.2,.059,0,.4,.026],focus:[-.22,-3,.055,.52,-1,0],wonder:[.16,7.8,-.091,0,2.1,-.068],worry:[-.66,0,.035,.43,9,.03],bored:[-.03,0,0,0,0,0],doubt:[-.18,1,.03,.24,.3,-.094],surprise:[0,12,-.22,0,4,.02],laugh:[1.02,2,.08,0,2,.05]};
function performancePose(p,m,now,dt,level,voice,shape,poseId,mood,a,zoom,hd,elapsed){
 const approach=(k,v,tau)=>p[k]=lerp(p[k]||0,v,1-Math.exp(-dt/tau));
 const gain=clamp(level*3.35),v=clamp(.24+level*.64)*gain;
 const bilabial=poseId===5,labial=poseId===9;
 approach('seal',bilabial?gain:0,bilabial?12:26);approach('bite',labial?gain:0,26);
 approach('tongue',[8,11,12].includes(poseId)?gain:0,32);approach('th',poseId===7?gain:0,28);
 approach('open',Math.max(shape[0]*v*(1-p.seal),m.part),bilabial?16:level>0?34:52);
 approach('round',shape[1]*gain*.9,42);approach('wide',shape[2]*gain*.8,38);
 approach('teeth',shape[3]*gain*.7,39);approach('tuck',Math.max(shape[4]*gain,level>.03?0:m.press),level>0?25:85);
 const c=tints[mood]||tints.auto, laugh=mood==='laugh'?Math.sin(now*.023)*.5+.5:0;
 approach('smile',(m.smile+c[0])*a,228);approach('brow',(m.brow+c[1])*a,106);approach('squint',Math.min(.2,(m.squint+c[2])*a),136);
 approach('frown',(m.frown+c[3])*a,216);approach('inner',(m.inner+c[4])*a,160);approach('skew',(m.skew+(mood==='doubt'?.245:0))*a,266);
 approach('look',m.look,39);approach('glance',m.glance,47);
 const q=(now-m.blinkAt)/m.blinkLen;p.blink=q<0||q>1?0:q<.36?smooth(q/.36):q<.46?1:1-smooth((q-.46)/.54);
 const limit=hd?.4:.12;
 p.yaw=limit*Math.tanh(m.yaw*a*1.14/limit);p.free=1;
 approach('addPitch',mood==='laugh'?-.078-laugh*.04:mood==='surprise'?-.076:mood==='focus'?.045:0,220);
 p.pitch=clamp((m.pitch+p.addPitch)*a,-.17,.23);approach('roll',(m.roll+c[5])*a,155);
 p.shift=m.shift*a*.94;p.nod=0;p.breathe=-5.6*m.breath*a;
 approach('shoulder',p.roll*.19+p.yaw*.037,285);
 approach('rise',(-m.lean*129+m.pitch*19+m.sigh*3.1)*a,170);
 approach('part',m.part+(mood==='surprise'?.51:mood==='laugh'?.48+laugh*.31:0),180);
 p.voice=voice;p.press=m.press;p.bored=m.bored*a;p.sigh=m.sigh*a;p.lean=m.lean*a;
 if(!hd){
  // Separate lid closure and tired eyes so the eyelash texture stays in place.
  p.open=Math.max(p.open*(1-.12*p.wide),p.part*.32);
  p.squint=Math.max(-.112,p.squint+p.bored*.008);
  p.blink=Math.max(p.blink,p.bored*.016)
 }
 p.dt=dt;p.elapsed=elapsed;p.zoom=zoom*(hd?1:1+m.lean*a*.79);return p
}
