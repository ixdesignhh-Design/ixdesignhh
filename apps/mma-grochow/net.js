'use strict';
// Walka przez internet. Gospodarz liczy całą walkę, gość wysyła przyciski i dostaje stan ~60 razy na sekundę.
// Gracze łączą się bezpośrednio (WebRTC). Serwis PeerJS tylko pomaga im się znaleźć, zdjęcia twarzy nie są wysyłane.
const NETV=1,NETID='mma-grochow-',NETHOME='https://ix-studio.de/apps/mma-grochow/',RIVAL=OWN+1;
const onlineName='Przez internet|Übers Internet|Online',netWait='Czekam na rywala…|Warte auf den Gegner…|Waiting for your rival…';
const online=()=>mode===7,isGuest=()=>online()&&!!net&&!net.host;
let net=null,rec=null,quiet=0,recT=[];
const r3=v=>Math.round((+v||0)*1e3)/1e3,num=(v,a=-1e4,b=1e4,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);

// ---------- POŁĄCZENIE ----------
function netLoad(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{let s=document.createElement('script');s.src='peerjs.js?v=9';s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)})}
const netCode=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join('');
const netLink=()=>(/^https?:$/.test(location.protocol)?location.origin+location.pathname:NETHOME)+'?walka='+net.code;
function netOpen(host,code){netClose();mode=7;duoScore=[0,0];net={host,code:code||netCode(),phase:host?'link':'join',ready:false,rv:null,conn:null,peer:null,last:0,ping:0,ev:[],seq:0,got:-1,game:0};if(host)netPeer();show('net')}
async function netPeer(){
 let n=net;n.phase='link';n.err='';n.tries=0;n.away=false;
 try{await netLoad()}catch{if(n===net)netFail('server');return}
 if(n!==net)return;
 let p=n.peer=n.host?new Peer(NETID+n.code,window.PEEROPT||{}):new Peer(window.PEEROPT||{});
 n.wait=setTimeout(()=>{if(n===net&&!n.conn?.open&&n.phase==='link')netFail(n.host?'server':'peer')},25000);
 p.on('open',()=>{if(n!==net)return;if(n.host){if(n.phase==='link'){n.phase='wait';netShow()}}else netWire(p.connect(NETID+n.code,{serialization:'raw',reliable:false}))});
 p.on('connection',c=>{if(n!==net||!n.host||n.conn){c.on('open',()=>{c.send(JSON.stringify({t:'full'}));setTimeout(()=>c.close(),800)});return}netWire(c)});
 // telefon usypia grę, gdy gospodarz wysyła link w komunikatorze: wracamy do serwisu sami
 if(n.host){let again=setInterval(()=>{if(n!==net||n.conn||p.destroyed){clearInterval(again);return}if(p.disconnected&&n.phase==='wait')try{p.reconnect()}catch{}},2500)}
 p.on('error',e=>{if(n!==net||n.conn?.open)return;if(e.type==='peer-unavailable'){if((n.tries=(n.tries||0)+1)>25)netFail('gone');else{clearTimeout(n.wait);if(!n.away){n.away=true;netShow()}setTimeout(()=>{if(n!==net||n.conn?.open||p.destroyed||n.phase!=='link')return;clearTimeout(n.wait);n.wait=setTimeout(()=>{if(n===net&&!n.conn?.open&&n.phase==='link')netFail('peer')},25000);netWire(p.connect(NETID+n.code,{serialization:'raw',reliable:false}))},3000)}return}else if(n.phase==='link')netFail(e.type==='browser-incompatible'?'browser':'server')})
}
function netWire(c){
 let n=net;n.conn=c;c.on('data',d=>{if(n!==net||typeof d!=='string'||d.length>4e4)return;n.last=performance.now();let m;try{m=JSON.parse(d)}catch{return}if(m&&typeof m==='object')netGot(m)});
 c.on('open',()=>{if(n!==net)return;clearTimeout(n.wait);n.last=performance.now();netHello();clearInterval(n.beat);n.beat=setInterval(()=>{if(n!==net){clearInterval(n.beat);return}netSend({t:'p',i:Math.round(performance.now())});if(performance.now()-n.last>12000)netFail('lost')},1000)});
 c.on('close',()=>{if(n===net&&n.conn===c)netFail(n.rv?'lost':'peer')});c.on('error',()=>{if(n===net&&n.conn===c&&!c.open&&!n.away)netFail('peer')})
}
function netSend(m){let c=net?.conn;if(c?.open)try{c.send(JSON.stringify(m))}catch{}}
function netStop(){let n=net;if(!n)return;clearTimeout(n.wait);clearInterval(n.beat);let c=n.conn,p=n.peer;n.conn=n.peer=null;setTimeout(()=>{try{c?.close()}catch{}try{p?.destroy()}catch{}},150)}
function netClose(){
 if(!net)return;netSend({t:'bye'});netStop();net=null;rec=null;ctls[1].net=null;netRival();
 try{if(new URLSearchParams(location.search).get('walka'))history.replaceState(null,'',location.pathname)}catch{}
}
function netFail(why){if(!net||net.phase==='err')return;netStop();net.phase='err';net.err=why;net.ready=net.rvReady=false;rec=null;ctls[1].net=null;if(why==='lost'&&view!=='net')toasts.push(T(NETERR.lost));if(!['pick','own','face'].includes(view))show('net')}
const NETERR={server:'Nie udało się połączyć z serwisem, który łączy graczy. Sprawdź internet i spróbuj ponownie.|Der Vermittlungsdienst ist nicht erreichbar. Prüfe das Internet und versuche es noch einmal.|The matchmaking service can’t be reached. Check your internet and try again.',
 gone:'To zaproszenie już nie działa. Poproś znajomego o nowy link.|Diese Einladung gilt nicht mehr. Bitte um einen neuen Link.|This invitation has expired. Ask your friend for a new link.',
 peer:'Nie udało się połączyć obu urządzeń. Spróbujcie ponownie, najlepiej przez Wi-Fi.|Die Geräte konnten sich nicht verbinden. Versucht es noch einmal, am besten im WLAN.|The two devices couldn’t connect. Try again, ideally on Wi-Fi.',
 lost:'Połączenie z rywalem zostało przerwane.|Die Verbindung zum Gegner ist abgebrochen.|The connection to your rival was lost.',bye:'Rywal wyszedł z gry.|Der Gegner hat das Spiel verlassen.|Your rival left the game.',
 full:'W tej walce jest już dwóch graczy.|In diesem Kampf sind schon zwei Spieler.|This fight already has two players.',
 old:'Macie różne wersje gry. Odświeżcie stronę na obu urządzeniach.|Ihr habt verschiedene Spielversionen. Ladet die Seite auf beiden Geräten neu.|You have different versions of the game. Refresh the page on both devices.',
 browser:'Ta przeglądarka nie obsługuje walki przez internet.|Dieser Browser unterstützt keine Online-Kämpfe.|This browser doesn’t support online fights.'};

// Przedstawienie się: numer postaci, strój i wygląd własnej postaci bez twarzy ze zdjęcia
function netHello(){
 let o=null;if(hero===OWN&&own){let skin=own.skin;if(own.face&&own.tone){let c=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),t=c(own.tone),d=OSKIN.map(s=>c(s).reduce((a,v,i)=>a+(v-t[i])**2,0));skin=d.indexOf(Math.min(...d))}o={...own,skin,face:'',tone:''}}
 netSend({t:'hi',v:NETV,h:hero,s:meta.worn[hero]||0,o,bar:duoBar})
}
// Postać rywala z własnym wyglądem dostaje osobny numer, żeby nie mieszać się z moją
function netRival(){
 for(let a of [looks,baseLooks,names,profiles,jokes,roster,STYLE,SEQ])a.length=Math.min(a.length,own?RIVAL:OWN);let m=modelCache[RIVAL];if(m){m.root.parent?.remove(m.root);m.mesh.geometry.dispose();m.mat.map.dispose();modelCache[RIVAL]=null}
 if(net?.rv?.o){ownPut(RIVAL,net.rv.o);if(online())enemy=RIVAL}else if(enemy===RIVAL)enemy=hero===1?0:1
}
// Osobny model rywala, bo obaj mogą wybrać tę samą postać
let twin=null;
function netModel(i,s){
 if(twin){twin.root.parent?.remove(twin.root);twin.mesh.geometry.dispose();twin.mat.map.dispose();twin=null}
 if(i===hero&&s===(meta.worn[hero]||0))s=(s+1)%4;
 let keep={...looks[i]};Object.assign(looks[i],baseLooks[i],skins[s]||{});twin=new Model(i);twin.look={...looks[i]};Object.assign(looks[i],keep);return twin
}

// ---------- WIADOMOŚCI ----------
const KEYS='wasdjklzfvomnt',HOWS=['60 s','K.O.','Na punkty|Punktsieg|On points'];
function netGot(m){
 let n=net;
 if(m.t==='p')netSend({t:'q',i:m.i});
 else if(m.t==='q'){let v=performance.now()-num(m.i,0,1e12);if(v>=0&&v<9999)n.ping=n.ping?n.ping*.7+v*.3:v;if(view==='net'){let e=ui.querySelector('.ping');if(e)e.textContent=netPing()}}
 else if(m.t==='hi'){
  if(m.v!==NETV){netSend({t:'old'});setTimeout(()=>{if(n===net)netFail('old')},300);return}
  let h=Number.isInteger(m.h)&&m.h>=0&&m.h<=OWN?m.h:0,o=h===OWN?ownClean({...m.o,face:'',tone:''}):null;if(h===OWN&&!o)h=0;
  n.rv={h,o,s:[0,1,2,3].includes(m.s)?m.s:0};if(!o)enemy=h;netRival();if(!n.host)duoBar=!!m.bar;if(n.phase!=='lobby'){n.phase='lobby';gong()}netShow()}
 else if(m.t==='full'||m.t==='old'||m.t==='bye')netFail(m.t);
 else if(!n.rv)return;
 else if(m.t==='r'){n.rvReady=!!m.r;if(m.r&&view==='end')toasts.push(T('Rywal jest gotowy|Der Gegner ist bereit|Your rival is ready'));netShow();netTry()}
 else if(m.t==='bar'&&!n.host){duoBar=!!m.b;netShow()}
 else if(m.t==='go'&&!n.host){n.game=num(m.g,0,1e6);n.got=-1;netStart()}
 else if(m.t==='z'){if(m.on&&view==='match'){voice.pause();show('pause')}else if(!m.on&&view==='pause')show('match')}
 else if(m.t==='i'&&n.host)ctls[1].net=netAxes(m);
 else if(m.t==='k'&&n.host){if(typeof m.k!=='string'||m.k.length!==1||!KEYS.includes(m.k)||view!=='match')return;ctls[1].net=netAxes(m);press({a:'d',d:'a'}[m.k]||m.k,ctls[1])}
 else if(m.t==='s'&&!n.host){if(m.g!==n.game||view!=='match')return;for(let e of Array.isArray(m.e)?m.e.slice(0,200):[])try{netEvent(e)}catch{}if(m.n>n.got&&Array.isArray(m.f)){n.got=m.n;netTake(m)}}
 else if(m.t==='over'&&!n.host){if(m.g===n.game&&['match','pause'].includes(view))netOver(m)}
 else if(m.t==='fin'&&finale&&!finale.started&&finale.w===Q&&(view==='offer'||view==='end'&&!n.skip))launchFinish()
}
const netAxes=m=>({v:Math.sign(num(m.v)),h:num(m.h,-1,1),b:!!m.b,y:!!m.y});
function netReady(r){net.ready=r;netSend({t:'r',r});netTry();if(['net','end'].includes(view))show(view)}
function netTry(){let n=net;if(n?.host&&n.ready&&n.rvReady&&['net','end'].includes(view)){n.game++;netSend({t:'go',g:n.game});netStart()}}
function netStart(){let n=net;n.ready=n.rvReady=n.skip=false;n.ev=[];n.sent='';n.at=n.sat=0;enemy=n.rv.o?RIVAL:n.rv.h;opponents=[enemy];stage=0;bar=duoBar;bonus=0;ctls[1].net=n.host?{v:0,h:0,b:false,y:false}:null;start();if(!n.host){for(let it of items)if(it.mesh)world.props.remove(it.mesh);items=[];shots=[]}}
function netShow(){if(view==='net'||view==='end')show(view)}

// ---------- GOSPODARZ: ZAPIS WALKI ----------
const NF='x z y ly yaw hp shown st age hurt down meter flash combo mv spinYaw carryU hitSerial serial stringT dash dashDir rx rz sq catchT chain hits'.split(' '),NB='guard low ko win sad lifted wind special falling rolled contact landed'.split(' '),NS=['move','pose','cringe','last'],KIND=['gift','drop','r','ru','rd','rf'];
const packF=f=>[NF.map(k=>r3(f[k])),NB.reduce((a,k,i)=>a|(f[k]?1<<i:0),0),NS.map(k=>f[k]||''),f.item,f.air?r3(f.air.t):null,f.carry?1:0,f.seq?1:0];
let uid=0;const side=f=>f===P?0:f===Q?1:null;
function netPush(force){
 let n=net,t=performance.now();if(!n?.host||!n.conn?.open||!force&&(t-(n.sat||0)<14||(n.conn.dataChannel?.bufferedAmount||0)>3e4))return;n.sat=t;
 netSend({t:'s',g:n.game,n:n.seq++,e:n.ev.splice(0),f:[packF(P),packF(Q)],w:[time,clock,intro,ending,koT,shake,freeze,slow,slowRate,crowdU.value,camS.zoom].map(r3),o:outcome,h:HOWS.indexOf(how),
  i:items.map(a=>[a.u||(a.u=++uid),a.id,r3(a.x),r3(a.z),a.rest<=0?1:0]),q:shots.map(s=>[s.u||(s.u=++uid),s.id,r3(s.x),r3(s.y),r3(s.z),r3(s.spin),r3(s.t),KIND.indexOf(s.kind),s.hot?1:0,side(s.from),side(s.to),r3(s.tx),r3(s.tz),r3(s.T1)])})
}
const recOn=()=>rec&&!quiet;
function netRec(e,fn){if(!recOn())return fn();rec.push(e);quiet++;try{return fn()}finally{quiet--}}
// Napisy powstają w języku gospodarza, więc razem z nimi idą źródła tłumaczeń
function recText(s){let p=recT.filter(([o])=>o.length>1&&(s.includes(o)||s.includes(o.toUpperCase())));recT=[];return [s,p]}
function textOf(a){if(!Array.isArray(a))return '';let s=String(a[0]).slice(0,90);for(let q of Array.isArray(a[1])?a[1].slice(0,8):[]){let o=String(q?.[0]),t=T(String(q?.[1]).slice(0,300));if(o.length<2)continue;s=s.split(o).join(t).split(o.toUpperCase()).join(t.toUpperCase())}return s.slice(0,120)}
for(let k of ['puff','dust','star','cloud','ring']){let o=Effects.prototype[k];Effects.prototype[k]=function(...a){return recOn()?netRec(['e',k,a.map(v=>v?.isVector3?[r3(v.x),r3(v.y),r3(v.z)]:v)],()=>o.apply(this,a)):o.apply(this,a)}}
{let o=Animator.prototype.kick;Animator.prototype.kick=function(type,p,mir){if(recOn())rec.push(['a',this===Q?.anim?1:0,type,r3(p),mir]);return o.call(this,type,p,mir)}}

// ---------- GOŚĆ: ODTWARZANIE ----------
const hue=c=>typeof c==='string'&&/^#[0-9a-f]{3,8}$/i.test(c)?c:'#ffffff';
function netEvent(e){
 let [k,...a]=e,v=q=>V3(num(q?.[0],-20,20),num(q?.[1],-5,20),num(q?.[2],-20,20)),me=n=>n?P:Q;
 if(k==='f')fx(num(a[0],0,2e4),num(a[1],1,2e4,100),num(a[2],.01,3,.1),num(a[3],.0002,1,.1),num(a[4],0,2));
 else if(k==='y'){if(/^[a-z0-9]{1,16}$/i.test(a[0]))say(a[0],!!a[1])}
 else if(k==='m'){banner=textOf(a[0]);bt=num(a[1],0,4)}
 else if(k==='p'){let [x,y,z]=a[0],q=v([x,y,z]);sparks.push({p:q,t:.42,tier:Math.round(num(a[4],-1,3,-1)),rot:num(a[6],-1,1),str:textOf(a[1]),color:hue(a[2]),combo:num(a[3],0,999),dir:a[5]?1:-1});if(sparks.length>5)sparks.shift()}
 else if(k==='a'){if(/^(up|hookL|hookR|body|leg|block|jab|down)$/.test(a[1]))me(a[0]).anim.kick(a[1],num(a[2],0,4),-Math.sign(num(a[3])||1))}
 else if(k==='w'){let w=wrecks[a[0]];if(w&&!w.broken)shatterOne(w,num(a[1],-20,20),num(a[2],-20,20))}
 else if(k==='b')world.bump(num(a[0],0,40)|0);
 else if(k==='v')rumble(P,[0,1,2,3].includes(a[0])?a[0]:0,num(a[1],0,1,1));
 else if(k==='e'&&Array.isArray(a[1])){let q=a[1],F=world.fx,C=c=>Array.isArray(c)?c.slice(0,6).map(hue):hue(c),N=(i,x,y,d)=>num(q[i],x,y,d);
  if(a[0]==='puff')F.puff(v(q[0]),N(1,0,40,8),C(q[2]),N(3,0,9,2.4),N(4,0,9,1.4),N(5,.005,.2,.03),N(6,.05,2,.5));
  if(a[0]==='dust')F.dust(N(0,-20,20,0),N(1,-20,20,0),N(2,0,40,7));if(a[0]==='star')F.star(v(q[0]),N(1,0,4,1),q[2]?hue(q[2]):undefined);
  if(a[0]==='cloud')F.cloud(v(q[0]),N(1,.05,3,.5),N(2,.05,2,.5),N(3,-6,6,0),N(4,-6,6,0));if(a[0]==='ring')F.ring(v(q[0]),N(1,.1,5,1),!!q[2],q[3]?hue(q[3]):undefined)}
}
function takeF(f,d,first){
 if(!Array.isArray(d)||!Array.isArray(d[0]))return;let ox=f.x,oz=f.z,oy=f.yaw;NF.forEach((k,i)=>f[k]=num(d[0][i]));let b=num(d[1],0,65535)|0;NB.forEach((k,i)=>f[k]=!!(b&1<<i));
 let s=Array.isArray(d[2])?d[2]:[];f.move=has(MV,s[0])?s[0]:'';if(f.move)f.def=MV[f.move];f.pose=has(POSES,s[1])?s[1]:f.move;f.cringe=['m','E'].includes(s[2])?s[2]:'';f.last=has(MV,s[3])?s[3]:'';
 f.item=Number.isInteger(d[3])&&ITEMS[d[3]]?d[3]:null;f.air=typeof d[4]==='number'?{t:num(d[4],0,3),T:.8,H:.95}:null;f.carry=d[5]?{}:null;f.seq=d[6]?[]:null;
 // pozycja dogania cel płynnie, chyba że różnica jest duża
 f.to=[f.x,f.z,f.yaw];if(!first&&Math.hypot(f.x-ox,f.z-oz)<1.1){f.x=ox;f.z=oz;f.yaw=oy}
}
function netTake(m){
 let n=net,first=!n.at;n.at=performance.now();takeF(Q,m.f[0],first);takeF(P,m.f[1],first);
 if(Array.isArray(m.w))[time,clock,intro,ending,koT,shake,freeze,slow,slowRate]=m.w.map(v=>num(v)),crowdU.value=num(m.w[9],0,1),camS.zoom=Math.max(camS.zoom,num(m.w[10],0,1));
 outcome=-Math.sign(num(m.o));how=HOWS[m.h]||'';
 let old=new Map([...items,...shots].map(a=>[(a.vx===undefined?'i':'s')+a.u,a])),keepOld=(key,o)=>{let a=old.get(key);old.delete(key);return Object.assign(a||{mesh:null},o)},ok=id=>Number.isInteger(id)&&ITEMS[id];
 items=(Array.isArray(m.i)?m.i:[]).slice(0,30).filter(a=>ok(a?.[1])).map(([u,id,x,z,r])=>keepOld('i'+u,{u,id,x:num(x),z:num(z),rest:r?0:1}));
 shots=(Array.isArray(m.q)?m.q:[]).slice(0,30).filter(a=>ok(a?.[1])).map(a=>keepOld('s'+a[0],{u:a[0],id:a[1],x:num(a[2]),y:num(a[3]),z:num(a[4]),spin:num(a[5]),t:num(a[6]),kind:KIND[a[7]]||'drop',hot:!!a[8],from:[Q,P][a[9]]||null,to:[Q,P][a[10]]||null,tx:num(a[11]),tz:num(a[12]),T1:num(a[13],.1,9,1.25),vx:0}));
 for(let a of old.values())if(a.mesh)world.props.remove(a.mesh)
}
// jedna klatka u gościa: wyślij przyciski, dociągnij pozycje, pokaż
function netFrame(real){
 let n=net,o={v:vertical(),h:horizontal(),b:held('b'),y:busy(ctls[0])},key=JSON.stringify(o),t=performance.now();if(key!==n.sent||t-(n.inAt||0)>250){n.sent=key;n.inAt=t;netSend({t:'i',...o})}
 let late=t-n.at>140,adv=late||freeze>0?0:real*(slow>0?slowRate:1),k=1-Math.exp(-real*32);if(freeze>0)freeze-=real;bt-=adv;sparks=sparks.filter(s=>(s.t-=adv)>0);
 for(let f of [P,Q]){f.mir=f.dir;if(f.to){f.x+=(f.to[0]-f.x)*k;f.z+=(f.to[1]-f.z)*k;let d=f.to[2]-f.yaw;d-=TAU*Math.round(d/TAU);f.yaw+=d*k}if(f.move)f.age+=adv;f.jx=freeze>0&&f.flash>0?Math.sin(t*.3)*.022:0}
 for(let s of shots){s.t+=adv;s.spin+=adv*(s.hot?16:9)}
 animate(adv);trails();draw(real);if(late&&n.at&&t-n.at>900)word(T('Słabe połączenie…|Schwache Verbindung…|Weak connection…'),640,620,30,yellow,'center',7)
}
function netPress(k){if(view==='match'&&KEYS.includes(k))netSend({t:'k',k,v:vertical(),h:horizontal(),b:held('b')})}
function netOver(m){
 outcome=-Math.sign(num(m.o));how=HOWS[m.h]||'60 s';duoScore=[num(m.s?.[1],0,999)|0,num(m.s?.[0],0,999)|0];P.hits=num(m.c?.[1],0,999)|0;Q.hits=num(m.c?.[0],0,999)|0;ending=0;freeze=slow=0;
 if(how==='K.O.'&&outcome){let b=outcome===1?Q:P,w=b===P?Q:P;b.ko=true;b.hp=0;b.down=Math.max(b.down,1);w.win=true}
 if(m.f)offerFinish();else show('end')
}
// koniec walki u gospodarza
function netAfter(){let f=how==='K.O.'&&!!outcome&&(outcome===1?Q:P).id<OWN;netPush(true);rec=null;netSend({t:'over',g:net.game,o:outcome,h:HOWS.indexOf(how),s:duoScore,c:[P.hits,Q.hits],f});if(f)offerFinish();else show('end')}

// ---------- EKRANY ----------
const netPing=()=>net?.ping?Math.round(net.ping)+' ms':'';
function twoView(){return '<h1>'+T(duoName)+'</h1><div class="two">'+[['duo','Na jednym urządzeniu|An einem Gerät|On one device','Wspólna klawiatura albo dwa pady|Eine Tastatur oder zwei Gamepads|One keyboard or two gamepads'],['net',onlineName,'Wyślij znajomemu link i walczcie każdy u siebie|Schick einen Link und kämpft jeder am eigenen Gerät|Send a friend a link and fight on your own devices']].map(([a,n,d])=>'<button data-a="'+a+'" class="btn"><b>'+T(n)+'</b><small>'+T(d)+'</small></button>').join('')+'</div>'}
function netView(){
 let n=net,head='<h1>'+T(onlineName)+'</h1>',spin='<div class="spin" aria-hidden="true"></div>',note='<p class="hint">'+T('Gracie bezpośrednio między urządzeniami, więc rywal może poznać twój adres IP. Znaleźć się pomaga serwis PeerJS. Zdjęcie twarzy nie jest wysyłane.|Ihr spielt direkt von Gerät zu Gerät, daher kann der Gegner deine IP-Adresse sehen. Der Dienst PeerJS hilft beim Verbinden. Ein Gesichtsfoto wird nicht gesendet.|You play directly between devices, so your rival may see your IP address. The PeerJS service helps you connect. A face photo is never sent.')+'</p>',pick=btn('netpick','Zmień zawodnika|Kämpfer wechseln|Change fighter');
 if(!n)return head;
 if(n.phase==='err')return head+'<p class="neterr">'+T(NETERR[n.err]||NETERR.lost)+'</p><div class="row stack">'+btn(n.host||n.err!=='peer'&&n.err!=='server'?'net':'netjoin',n.host||n.err!=='peer'&&n.err!=='server'?'Nowe zaproszenie|Neue Einladung|New invitation':'Spróbuj ponownie|Noch einmal|Try again','btn hot')+btn('home',menuText)+'</div>';
 if(n.phase==='link')return head+spin+'<p>'+T(n.away?'Znajomy musi wrócić do gry. Próbuję dalej…|Dein Freund muss zum Spiel zurückkehren. Ich versuche es weiter…|Your friend needs to return to the game. Still trying…':'Łączę…|Verbinde…|Connecting…')+'</p>';
 if(n.phase==='join')return '<h1>'+T('Znajomy zaprasza cię do walki!|Du wirst herausgefordert!|A friend challenges you!')+'</h1>'+profile(hero)+'<div class="row stack">'+btn('netjoin','Dołącz do walki|Zum Kampf|Join the fight','btn hot')+pick+'</div>'+note;
 if(n.phase==='wait')return head+'<p>'+T('Wyślij znajomemu ten link i zostaw grę otwartą.|Schick deinem Freund diesen Link und lass das Spiel offen.|Send your friend this link and keep the game open.')+'</p><input id="netlink" readonly aria-label="Link" value="'+netLink().replace(/[&"<>]/g,'')+'"><div class="row">'+btn('netcopy','Kopiuj link|Link kopieren|Copy link','btn hot')+(typeof navigator.share==='function'?btn('netshare','Wyślij…|Senden…|Share…'):'')+'</div><div class="row">'+spin+'<p>'+T(netWait)+'</p></div>'+pick+note;
 let tag=r=>'<span class="ready '+(r?'on':'')+'">'+T(r?'Gotowy|Bereit|Ready':'Wybiera…|Wählt…|Choosing…')+'</span>';
 return head+'<div class="pair">'+'<div class="who">'+profile(hero)+tag(n.ready)+'</div><b>VS</b><div class="who">'+profile(enemy,'right')+tag(n.rvReady)+'</div></div><div class="row">'+(n.host?arenaChips():'<p>'+T('Arena|Arena|Arena')+': '+T(duoBar?barLabel:'Klatka|Käfig|Cage')+'</p>')+'<span class="ping">'+netPing()+'</span></div><div class="row stack">'+btn(n.ready?'netunready':'netready',n.ready?netWait:'Gotowy!|Bereit!|Ready!','btn '+(n.ready?'':'hot'))+pick+'</div>'
}
async function netCopy(){let e=ui.querySelector('#netlink'),ok=false;try{await navigator.clipboard.writeText(netLink());ok=true}catch{try{e.focus();e.select();ok=document.execCommand('copy')}catch{}}toasts.push(T(ok?'Link skopiowany|Link kopiert|Link copied':'Zaznacz i skopiuj link|Link markieren und kopieren|Select and copy the link'))}
function netAct(a){
 if(a==='net'){netOpen(true);return}
 if(!net)return;
 if(a==='netjoin'){netPeer();show('net')}
 else if(a==='netcopy')netCopy();
 else if(a==='netshare')navigator.share({title:'MMA Grochów',text:T('Walcz ze mną w MMA Grochów!|Kämpf gegen mich in MMA Grochów!|Fight me in MMA Grochów!'),url:netLink()}).catch(()=>{});
 else if(a==='netpick'){if(net.ready)netReady(false);show('pick')}
 else if(a==='netready')netReady(true);
 else if(a==='netunready')netReady(false);
 else if(a==='netlobby'){net.skip=true;show('net')}
}
function netInvite(){let c=null;try{c=new URLSearchParams(location.search).get('walka')}catch{}if(c&&/^[a-z0-9]{8,20}$/.test(c))netOpen(false,c)}
