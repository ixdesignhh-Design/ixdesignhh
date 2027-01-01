/* iX Remote Mic | Lena on the iPad hears through the microphone of a Mac (mikrofon.html) on the same Wi-Fi.
   The sound goes straight from one device to the other (WebRTC, encrypted). PeerJS only introduces them.
   The Mac calls Lena by her code and never the other way round, so a guessed code cannot listen in. */
'use strict';
class MacMic{
 static OPT=window.PEEROPT||{config:{iceServers:[]}}; // same network only, no relay in between
 static load(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.js?v=1';s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)})}
 static random(n){return [...crypto.getRandomValues(new Uint8Array(n))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join('')}
 static keep(k,n,fresh){let v=null;try{v=localStorage.getItem('ixlena.'+k)}catch{}if(!v||v.length!==n||fresh){v=MacMic.random(n);try{localStorage.setItem('ixlena.'+k,v)}catch{}}return v}
 // ctx must be created inside the tap, Safari keeps it silent otherwise. node stays the same when the Mac comes back.
 // lips: optional second context for the sound of the computer (the voice of an AI), kept apart from the microphone
 constructor(ctx,tell,lips){
  this.node=ctx.createGain();this.ctx=ctx;this.lips=lips||ctx;this.sysNode=lips?lips.createGain():this.node;this.tell=tell;this.on=false;this.code=MacMic.keep('maccode',8);
  this.first=new Promise((ok,no)=>{this.ok=ok;this.no=no});this.first.catch(()=>{});
  this.beat=setInterval(()=>this.check(),1000);tell('wait',this.code);this.open()
 }
 async open(){
  try{await MacMic.load()}catch{return this.retry()}
  if(this.closed)return;
  const p=this.peer=new Peer('ix-lena-'+this.code,{...MacMic.OPT,token:MacMic.keep('mactoken',16)}),mine=()=>!this.closed&&p===this.peer;
  p.on('open',()=>{if(mine()){this.fails=0;if(!this.on)this.tell('wait',this.code)}});
  p.on('connection',c=>{if(!mine())return;
   c.on('data',d=>{if(c===this.conn)this.seen=performance.now();if(d==='sysoff')this.sysOff();if(d==='ping'&&c.open)c.send('pong')});
   c.on('close',()=>{if(c===this.conn)this.lost()});this.conn=c;this.seen=performance.now()});
  p.on('call',m=>{if(!mine())return m.close();if(m.metadata==='system')return this.system(m,mine);this.call?.close();this.call=m;
   m.on('stream',s=>{if(mine()&&m===this.call)this.take(s)});m.on('close',()=>{if(m===this.call)this.lost()});m.on('error',()=>{});m.answer()});
  p.on('error',e=>{if(!mine())return;
   if(e.type==='unavailable-id'&&(this.taken=(this.taken||0)+1)>4){this.taken=0;this.code=MacMic.keep('maccode',8,true);MacMic.keep('mactoken',16,true)}
   if(e.type==='browser-incompatible')return this.no(e);
   if(p.destroyed||['unavailable-id','network','server-error','socket-error','socket-closed'].includes(e.type))this.retry()});
 }
 retry(){ // the sound may still be running without the introduction service, so leave it alone
  if(this.closed||this.later)return;if(!this.on&&(this.fails=(this.fails||0)+1)>1)this.tell('offline',this.code);
  this.later=setTimeout(()=>{this.later=0;if(this.closed||this.on)return;const old=this.peer;this.peer=null;old?.destroy();this.open()},2500)
 }
 check(){
  const p=this.peer;if(p&&!p.destroyed&&p.disconnected&&!this.later)try{p.reconnect()}catch{this.retry()}
  if(this.on&&performance.now()-this.seen>7000)this.lost()
 }
 take(s){
  if(s===this.stream)return;this.source?.disconnect();this.stream=s;
  // Chrome feeds a remote stream into Web Audio only when an element plays it as well
  const a=this.el||=new Audio();a.muted=true;a.setAttribute('playsinline','');a.srcObject=s;a.play().catch(()=>{});
  this.source=this.ctx.createMediaStreamSource(s);this.source.connect(this.node);this.seen=performance.now();this.on=true;this.tell('on',this.code);this.ok()
 }
 system(m,mine){
  this.sysCall?.close();this.sysCall=m;const end=()=>{if(m===this.sysCall)this.sysOff()};
  m.on('stream',s=>{if(!mine()||m!==this.sysCall||s===this.sysStream)return;this.sysStream=s;this.sysSource?.disconnect();
   const a=this.sysEl||=new Audio();a.muted=true;a.setAttribute('playsinline','');a.srcObject=s;a.play().catch(()=>{});
   this.sysSource=this.lips.createMediaStreamSource(s);this.sysSource.connect(this.sysNode);this.tell('system',this.code)});
  m.on('close',end);m.on('error',()=>{});m.answer()
 }
 sysOff(){this.sysSource?.disconnect();const m=this.sysCall;this.sysSource=this.sysStream=this.sysCall=null;if(this.sysEl)this.sysEl.srcObject=null;try{m?.close()}catch{}}
 lost(){if(this.closed||!this.on)return;this.on=false;this.sysOff();this.source?.disconnect();this.source=this.stream=null;const c=this.call,d=this.conn;this.call=this.conn=null;try{c?.close()}catch{}try{d?.close()}catch{}this.tell('lost',this.code);if(!this.peer||this.peer.destroyed)this.retry()}
 close(){
  if(this.closed)return;this.closed=true;clearInterval(this.beat);clearTimeout(this.later);this.sysOff();this.source?.disconnect();if(this.el)this.el.srcObject=null;
  const p=this.peer;try{if(this.conn?.open)this.conn.send('bye')}catch{}this.tell('off');this.no(Error('closed'));setTimeout(()=>p?.destroy(),120)
 }
}
