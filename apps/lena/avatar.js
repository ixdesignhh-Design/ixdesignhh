import {Engine} from './human/core/renderer.js';
import {assemble} from './human/assemble.js';
export async function build(canvas,id,progress){
 const e=new Engine(canvas);
 e.set({env:'office',backdrop:'color',backdropColor:[.009,.026,.041],hairSamples:2,shadowSize:768,grain:.013,aperture:0,vignette:.25,exposure:.96,contrast:1.035,envIntensity:.91,sharpen:.49,rim:{on:true,power:1.55,pitch:18,yaw:218,warm:-.85,size:12}});
 await assemble(e,{person:id,only:['people','skin','eyes','clothes','hair','acting','earrings'],onStage:progress});
 for(const k of ['people','skin','eyes','clothes','hair','acting','person'])if(e.failed[k])throw e.failed[k];
 await e.settled(30000);
 if(!e.clothes.worn.some(g=>g.def.kind==="top"))throw Error("Brak ubioru 3D");
 const eyes=e.human.eyes;
 Object.assign(e.camera,{dist:1.008,target:[0,(eyes[0][1]+eyes[1][1])*.5-.054,.05],yaw:0,pitch:2,fov:22.5});
 return e
}

import {weights} from './human/acting/face.js';
const sat=x=>Math.max(0,Math.min(1,x));
/** Combines iX Mind's two channels with GNM's eyelid, jaw and lip constraints. */
export class Performer {
 constructor(e){
  this.e=e;this.gl=e.gl;this.canvas=e.canvas;
  const act=e.acting;
  this.speech={w:0,e:new Float32Array(68),seal:0,head:[0,0,0],lean:0,breath:null,blink:false,look:null};
  act.talk.update=()=>this.speech;
  this.soft={head:[0,0,0],e:new Float32Array(68),calm:0};
  act.feel.Live=this.soft;e.params.acting.feeling='Live';
  this.orbit=0;this.lastZoom=1;this.step=0;this.cost=0;this.budget=innerPixels();
 }
 resize(){
  const {canvas:c}=this;let scale=Math.min(devicePixelRatio||1,Math.sqrt(this.budget/(innerWidth*innerHeight)));
  c.width=Math.round(innerWidth*scale);c.height=Math.round(innerHeight*scale);this.e.reset=true;
 }
 quality(v){
  this.preset=v;this.budget=({low:330000,high:1650000})[v]||innerPixels();
  this.e.set({shadowSize:v==='high'?1024:v==='low'?512:768,hairSamples:v==='high'?4:2,aoOn:v!=='low'});this.resize();
 }
 drive(p){
  const e=this.e,m=e.human,s=this.speech,dt=p.dt/1000,b=sat(p.bored),joy=sat(p.smile),negative=sat(-p.smile);
  const energy=sat(p.voice),f=sat(p.frown),r=sat(p.round),brow=p.brow/18,arch=sat(brow),soft=this.soft;
  const talking=sat(energy*5),lr=p.skew;
  s.w+=(talking-s.w)*(1-Math.exp(-dt*(talking>s.w?55:15)));
  const tight=sat(p.seal),jaw=sat(p.open)*.425*(1-tight*.9),lipBite=sat(p.bite);
  s.seal=tight;s.e.fill(0);
  weights(m,{
   jaw_drop:jaw+.014*lipBite,lip_stretcher:p.wide*.4,lip_corner_puller:p.wide*.165,
   lip_funneler:r*(.16+p.open*.6),lip_pucker:r*.67,lip_pressor:tight*.28,
   jaw_thrust:r*.095,lip_suck_b:lipBite*.53,chin_raiser_b:lipBite*.21,
   upper_lip_raiser:p.teeth*.42+lipBite*.2+p.open*.22*(1-r)+p.wide*.13,lower_lip_depressor:p.teeth*.21+p.open*.102,
   tongue_up:p.tongue*.58,tongue_out:p.th*.24,dimpler:p.wide*.1
  },s.e);
  soft.e.fill(0);
  weights(m,{
   lip_corner_puller_l:joy*.71+Math.max(0,lr)*.19,lip_corner_puller_r:joy*.65+Math.max(0,-lr)*.24,
   cheek_raiser_l:joy*.58,cheek_raiser_r:joy*.52,dimpler:joy*.075,
   lip_corner_depressor:negative*.37,lip_pressor:p.press*.76,chin_raiser_b:negative*.135,
   upper_lip_raiser:joy**2*.205,jaw_drop:joy**2*.056+p.part*.36,
   brow_lowerer:f*.69+sat(-brow)*.42,outer_brow_raiser_l:arch*1.17,outer_brow_raiser_r:arch*.85,
   inner_brow_raiser:sat(p.inner/13+arch*.48),lid_tightener:sat(p.squint*1.38+joy*.24+f*.08),
   upper_lid_raiser:sat(-p.squint*2+arch*.18),eyes_closed:b*.205,
   mouth_left:Math.max(0,lr),mouth_right:Math.max(0,-lr)
  },soft.e);
  e.params.acting.strength=1;
  e.ix={pitch:p.pitch*.84,yaw:p.yaw,roll:p.roll*.87,lean:p.lean*.73+.005*p.sigh,shoulder:-b*.31+.31*p.sigh+energy*.035,
    gx:p.look*.01745,gy:p.glance*.01745,blink:p.blink};
  e.camera.fov=22.5/p.zoom;e.camera.yaw+=(this.orbit-e.camera.yaw)*(1-Math.exp(-dt*7));
 }
 draw(p){
  this.drive(p);
  this.e.render(Math.min(.09,p.dt/1000));
  if(this.preset==='auto'&&++this.step>20){
   this.cost+=p.elapsed;
   if(this.step>=80){if(this.cost/60>54&&this.budget>365000){this.budget=Math.max(345000,this.budget*.71);this.resize()}
   this.cost=0;this.step=0}
  }
 }
}
function innerPixels(){return (globalThis.innerWidth||1024)<710?480000:1030000}
