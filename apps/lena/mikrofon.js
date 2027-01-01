/* iX Remote Mic | the Mac side. Calls Lena by her code and keeps calling until she answers. */
'use strict';
const LANG=(/[?&]lang=(pl|de|en)\b/.exec(location.search)||[])[1]||((navigator.language||'').slice(0,2).match(/^(pl|de)$/)||['en'])[0];
const T={
h:['Mikrofon dla Leny','Mikrofon für Lena','Microphone for Lena'],
how:['Lena na iPadzie usłyszy Cię przez ten komputer. Oba urządzenia muszą być w tej samej sieci Wi-Fi.','Lena auf dem iPad hört dich über diesen Computer. Beide Geräte müssen im selben WLAN sein.','Lena on the iPad hears you through this computer. Both devices must be on the same Wi-Fi.'],
code:['Kod z ekranu Leny','Code von Lenas Bildschirm','Code from Lena’s screen'],
mic:['Mikrofon','Mikrofon','Microphone'],def:['Domyślny mikrofon','Standardmikrofon','Default microphone'],
go:['Włącz mikrofon','Mikrofon einschalten','Turn on microphone'],end:['Wyłącz mikrofon','Mikrofon ausschalten','Turn off microphone'],
priv:['Dźwięk idzie bezpośrednio do iPada, jest szyfrowany i nie jest zapisywany.','Der Ton geht direkt zum iPad, ist verschlüsselt und wird nicht gespeichert.','The sound goes straight to the iPad, is encrypted and is not saved.'],
ask:['Zezwól na mikrofon w oknie przeglądarki.','Erlaube das Mikrofon im Browserfenster.','Allow the microphone in the browser prompt.'],
wait:['Szukam Leny. Na iPadzie naciśnij „Słuchaj mnie”.','Ich suche Lena. Tippe auf dem iPad auf „Hör mir zu“.','Looking for Lena. On the iPad, tap “Listen to me”.'],
on:['Połączono. Lena Cię słyszy. Zostaw tę kartę otwartą.','Verbunden. Lena hört dich. Lass diesen Tab offen.','Connected. Lena hears you. Keep this tab open.'],
short:['Kod ma 8 znaków. Sprawdź go na iPadzie.','Der Code hat 8 Zeichen. Sieh auf dem iPad nach.','The code has 8 characters. Check it on the iPad.'],
denied:['Przeglądarka nie ma dostępu do mikrofonu. Zezwól na niego w ustawieniach strony oraz w macOS: Prywatność i ochrona → Mikrofon.','Der Browser darf das Mikrofon nicht nutzen. Erlaube es in den Website-Einstellungen und in macOS: Datenschutz & Sicherheit → Mikrofon.','The browser cannot use the microphone. Allow it in the site settings and in macOS: Privacy & Security → Microphone.'],
nomic:['Nie udało się włączyć tego mikrofonu. Wybierz inny.','Dieses Mikrofon ließ sich nicht einschalten. Wähle ein anderes.','This microphone could not be turned on. Choose another one.'],
gone:['Mikrofon został odłączony.','Das Mikrofon wurde getrennt.','The microphone was disconnected.'],
net:['Brak połączenia z internetem potrzebnego do znalezienia iPada. Próbuję ponownie.','Keine Internetverbindung, um das iPad zu finden. Ich versuche es weiter.','No internet connection to find the iPad. Trying again.'],
far:['Widzę Lenę, ale Wi-Fi nie przepuszcza dźwięku. Sprawdź, czy oba urządzenia są w tej samej sieci i czy nie jest to sieć dla gości.','Lena ist da, aber das WLAN lässt den Ton nicht durch. Prüfe, ob beide Geräte im selben Netz sind und es kein Gastnetz ist.','Lena is there, but the Wi-Fi does not let the sound through. Check that both devices are on the same network and that it is not a guest network.']};
const $=id=>document.getElementById(id),t=k=>T[k][{pl:0,de:1,en:2}[LANG]],OPT=window.PEEROPT||{config:{iceServers:[]}};
document.documentElement.lang=LANG;document.title='Lena · '+t('h');for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),pretty=s=>s.toUpperCase().replace(/^(.{4})(?=.)/,'$1 ');
const get=k=>{try{return localStorage.getItem('ixlena.'+k)||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem('ixlena.'+k,v)}catch{}};
let run=null;
const say=k=>{$('state').textContent=k?t(k):''};
function ui(){const on=!!run;$('go').textContent=t(on?'end':'go');$('go').classList.toggle('on',on);$('code').disabled=$('device').disabled=on}
async function list(){const el=$('device'),old=el.value||get('sendmic');el.replaceChildren(new Option(t('def'),''));
 try{for(const d of await navigator.mediaDevices.enumerateDevices())if(d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default')el.add(new Option(d.label||t('mic')+' '+el.length,d.deviceId))}catch{}
 if([...el.options].some(o=>o.value===old))el.value=old}
function stop(msg){const r=run;run=null;if(r){clearInterval(r.timer);r.stream?.getTracks().forEach(x=>{x.onended=null;x.stop()});r.ctx?.close().catch(()=>{});r.lock?.release?.().catch(()=>{});try{r.conn?.close()}catch{}r.peer?.destroy()}$('bar').firstChild.style.transform='';ui();say(msg)}
async function start(code){
 const r=run={code,seen:0,since:performance.now()},mine=()=>run===r,dev=$('device').value;ui();say('ask');
 try{r.stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false,...(dev?{deviceId:{exact:dev}}:{})}})}
 catch(e){if(mine())stop(e.name==='NotAllowedError'?'denied':'nomic');return}
 if(!mine())return r.stream.getTracks().forEach(x=>x.stop());
 r.stream.getTracks()[0].onended=()=>{if(mine())stop('gone')};put('sendcode',code);put('sendmic',dev);list();say('wait');
 meter(r);wake();r.timer=setInterval(()=>tick(r),1000);connect(r)
}
function connect(r){
 const p=r.peer=new Peer({...OPT}),mine=()=>run===r&&r.peer===p;
 p.on('open',()=>{if(mine())dial(r)});
 p.on('error',e=>{if(!mine())return;if(e.type==='peer-unavailable'){drop(r);say('wait');r.next=performance.now()+2500}else if(!r.on){say('net');r.fresh=performance.now()+3000}})
}
function dial(r){
 drop(r);const c=r.conn=r.peer.connect('ix-lena-'+r.code,{reliable:true});if(!c)return;r.tried=performance.now();const mine=()=>run===r&&r.conn===c;
 c.on('open',()=>{if(!mine())return;r.seen=performance.now();r.call=r.peer.call('ix-lena-'+r.code,r.stream);r.on=true;r.fail=0;say('on')});
 c.on('data',d=>{if(!mine())return;r.seen=performance.now();if(d==='bye'){drop(r);say('wait');r.next=performance.now()+1500}});
 c.on('close',()=>{if(mine()){drop(r);say('wait');r.next=performance.now()+1500}});c.on('error',()=>{})
}
function drop(r){const c=r.conn,m=r.call;r.conn=r.call=null;r.on=false;r.tried=0;try{m?.close()}catch{}try{c?.close()}catch{}}
function tick(r){
 const now=performance.now(),p=r.peer;if(run!==r)return;
 if(r.on){if(r.conn?.open)r.conn.send('ping');if(now-r.seen>7000){drop(r);say('wait');r.next=now}return}
 if(r.fresh&&now>r.fresh||p.destroyed){r.fresh=0;r.peer=null;p.destroy();return connect(r)}
 if(r.tried&&now-r.tried>12000){drop(r);r.fail=(r.fail||0)+1;say('far');r.next=now+2000}
 if(r.next&&now>r.next){if(p.disconnected){r.next=0;r.fresh=now;return}r.next=0;dial(r)}
}
function meter(r){const c=r.ctx=new AudioContext(),a=c.createAnalyser(),w=new Float32Array(1024),i=$('bar').firstChild;a.fftSize=1024;c.createMediaStreamSource(r.stream).connect(a);c.resume().catch(()=>{});let v=0;
 (function draw(){if(run!==r)return;requestAnimationFrame(draw);a.getFloatTimeDomainData(w);let e=0;for(const x of w)e+=x*x;const l=Math.max(0,Math.min(1,(10*Math.log10(e/1024+1e-10)+60)/45));v+=(l-v)*(l>v?.5:.12);i.style.transform='scaleX('+v.toFixed(3)+')'})()}
async function wake(){const r=run;if(r&&document.visibilityState==='visible')try{const l=await navigator.wakeLock.request('screen');run===r?r.lock=l:l.release()}catch{}}
document.onvisibilitychange=wake;
$('code').oninput=()=>{const e=$('code');if(e.selectionStart===e.value.length)e.value=pretty(clean(e.value).slice(0,8));say('')};
$('form').onsubmit=e=>{e.preventDefault();if(run)return stop('');const code=clean($('code').value);if(code.length!==8){say('short');$('code').focus();return}start(code)};
window.onpagehide=()=>stop('');
$('code').value=pretty(get('sendcode'));if(!navigator.mediaDevices)say('nomic');ui();list();
