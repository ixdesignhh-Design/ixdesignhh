'use strict';
const $=id=>document.getElementById(id), E=$('settings'), statusText=$('status');
let rig, mode='', generation=0, ctx,stream,audioNode,worklet,an,player,fileURL,lock,seq=0,test,noticeTimer,hideTimer;
const levels=Array.from({length:11},()=> $('meter').appendChild(document.createElement('b')));
const localApp=['127.0.0.1','localhost'].includes(location.hostname);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let localSpeech=false,recognition=null,aborter=null,chatHistory=[],modelName='';
if(localApp&&SR)$('source').add(new Option('Rozmowa z AI · Ollama','chat'));
const prefs=['music','follow','pace','eyeSize','patience','quality','angle','zoom','mood','strength','sensitivity','source','testline','voices'];
function pref(k){try{return localStorage.getItem('ixlena.'+(k==='avatar'?'model51':k))}catch{return null}}
function save(k){try{localStorage.setItem('ixlena.'+(k==='avatar'?'model51':k),$(k).value)}catch{}}
for(const k of prefs){let el=$(k);if(k!=='voices'&&pref(k)!==null)el.value=pref(k);el.onchange=()=>save(k)}
function showMessage(s,delay=6000){clearTimeout(noticeTimer);$('toast').hidden=!s;$('toast').textContent=s;noticeTimer=setTimeout(()=>$('toast').hidden=true,delay)}
function labels(){for(let [k,d] of [['follow','followVal'],['eyeSize','eyeVal'],['strength','exp'],['sensitivity','sens'],['zoom','zoomVal']])$(d).textContent=$(k).value+'%'}
for(const k of ['strength','sensitivity','zoom','eyeSize','follow'])$(k).oninput=labels;
labels();
function updateUI(s){
 statusText.textContent=s;
 $('stop').hidden=!mode; $('demo').hidden=mode==='chat';
 for(let k of ['system','mic','demo']){
  const on=mode===k||(k==='mic'&&mode==='ear');$(k).classList.toggle('on',on);$(k).setAttribute('aria-pressed',on);
  $(k).classList.toggle('primary',!mode&&k===($('source').value==='ear'?'mic':'system'));
 }
}
function controls(show){document.body.classList.toggle('quiet',!show);clearTimeout(hideTimer);
 if(show&&document.fullscreenElement&&!E.open&&mode!=='chat')hideTimer=setTimeout(()=>controls(false),4000)}
$('hide').onclick=()=>controls(false);
$('stage').onclick=()=>controls(document.body.classList.contains('quiet'));
document.onmousemove=ev=>{if(document.fullscreenElement&&ev.movementX**2+ev.movementY**2>6)controls(true)};
async function wake(){if(!lock&&document.visibilityState==='visible'&&(mode||document.fullscreenElement)){try{lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null}catch{}}}
function release(){if(!mode&&!document.fullscreenElement&&lock){lock.release();lock=null}}
document.onvisibilitychange=()=>{wake();if(earCtx?.state==='suspended')earCtx.resume().catch(()=>{});if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})};
document.onfullscreenchange=()=>{controls(true);wake();release()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.documentElement.webkitRequestFullscreen()}catch{controls(false);showMessage('Przeglądarka zablokowała pełny ekran. Otwórz aplikację w osobnym oknie. Na Macu możesz użyć ⌃⌘F.')}};
$('options').onclick=()=>{E.showModal();clearTimeout(hideTimer);listMics();listCams();sourceInfo()};
E.onclose=()=>controls(true);$('close').onclick=()=>E.close();E.onclick=ev=>{if(ev.target===E&&ev.clientX<E.getBoundingClientRect().left)E.close()};
document.onkeydown=e=>{if(E.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;let k=e.key.toLowerCase();if(k==='m')$('showcase').click();if(k==='k')$('camera').click();if(k==='f')$('full').click();if(k==='s')stop();if(k===' '&&!$('ask').hidden){e.preventDefault();ask()}if(k==='h')$('stage').click();if(k==='escape')controls(true)};
async function listMics(){
 try{const a=await navigator.mediaDevices.enumerateDevices(),el=$('devices'),old=el.value;
 el.replaceChildren(new Option('Domyślny mikrofon',''),new Option('MacBook przez Wi-Fi','mac'));
 for(let d of a)if(d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default')el.add(new Option(d.label||'Mikrofon '+el.length,d.deviceId));
 if([...el.options].some(o=>o.value===old))el.value=old;
 }catch{}
}
try{if(localStorage.getItem('ixlena.mic')==='mac')$('devices').value='mac'}catch{}
$('devices').onchange=()=>{try{localStorage.setItem('ixlena.mic',$('devices').value==='mac'?'mac':'')}catch{}sourceInfo()};
// --- microphone of a Mac on the same Wi-Fi (macmic.js, mikrofon.html)
let macLink=null;
const macMic=()=>$('devices').value==='mac',ownMic=()=>macMic()?'':$('devices').value;
function closeMac(){macLink?.close();macLink=null}
async function openMac(ac,id,lips){
 closeMac();
 let link=null;link=macLink=new MacMic(ac,(s,code)=>{
  if(s==='system'){if(lips&&link===macLink&&!an){audioNode=link.sysNode;analyse(lips,id);mind.reset(performance.now())}return}
  if(link!==macLink||s==='off'){$('macbox').hidden=true;return}
  $('macbox').hidden=s==='on';$('maccode').textContent=(code||'').toUpperCase().replace(/^(.{4})/,'$1 ');
  $('macstate').textContent={wait:'Czekam na mikrofon MacBooka',lost:'Przerwane połączenie. Czekam na MacBooka',offline:'Brak internetu do połączenia z MacBookiem'}[s]||'';
  if(s==='lost'){mind.ear.reset();controls(true)}
 },lips);
 updateUI('Czekam na MacBooka');
 await link.first;if(id!==generation)return null;
 return link.node
}
// --- camera: Lena looks at the person in front of the screen (camera.js)
const sight=new Sight();
async function listCams(){try{const el=$('cams'),old=el.value,a=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&d.deviceId);
 el.replaceChildren(new Option('Domyślna kamera',''));a.forEach((d,i)=>el.add(new Option(d.label||'Kamera '+(i+1),d.deviceId)));if([...el.options].some(o=>o.value===old))el.value=old}catch{}}
function sightUI(){const on=sight.on;$('camera').classList.toggle('on',on);$('camera').setAttribute('aria-pressed',on);$('sightOn').hidden=!on}
async function camera(on){
 if(!on){sight.stop();showMessage('');mind.target=null;sightUI();return}
 showMessage('Uruchamiam kamerę…',20000);
 const run=sight.start($('cams').value,e=>{
  if(e==='found'||e==='back'){const now=performance.now();if(!showAt&&mind.state!=='speaking'){mind.act('lift',now,.9,700);mind.feel={k:'hello',until:now+2100}}mind.alone=now}
  if(e==='ended'||e==='failed'){camera(false);showMessage('Kamera została odłączona.')}});
 sightUI();
 try{await run;if(sight.on){showMessage('Kamera działa. Spójrz przez chwilę na Lenę.');listCams()}}
 catch(e){sightUI();showMessage({NotAllowedError:'Zezwól na dostęp do kamery w ustawieniach witryny i systemu.',NotFoundError:'Nie znaleziono kamery.',NotReadableError:'Kamera jest zajęta przez inny program.',OverconstrainedError:'Ta kamera jest niedostępna. Wybierz inną.'}[e.name]||'Nie udało się uruchomić kamery.',9000)}
}
$('camera').onclick=()=>camera(!sight.on);$('sightZero').onclick=()=>{sight.centre();showMessage('Ustawiono środek.')};
$('cams').onchange=async()=>{if(sight.on){await camera(false);camera(true)}};
let sightNext=0;
function sightFrame(now){
 const a=!showAt&&sight.target(now),k=Number($('follow').value)/100;mind.target=a?[a[0]*k,a[1]*k]:null;
 if(E.open&&sight.on&&now>sightNext){sightNext=now+90;sight.draw($('sightView'));const L={pl:['Osoby: ','Widzę Cię','Nikogo nie widzę'],de:['Personen: ','Ich sehe dich','Ich sehe niemanden'],en:['People: ','I can see you','I cannot see anyone']}[LANG],n=mind.target?(sight.people>1?L[0]+sight.people:L[1]):L[2];$('sightRate').textContent=n+' · '+sight.rate.toFixed(0)+'×/s · '+sight.ms.toFixed(0)+' ms'}
}
function sourceInfo(){
 const s=$('source').value;$('models').hidden=s!=='chat';if(s==='chat'&&E.open)loadModels();$('devices').hidden=s!=='mic'&&s!=='ear';
 $('hint').textContent={chat:'Wymaga uruchomionej Ollamy z pobranym modelem. Po kliknięciu zadaj jedno pytanie po polsku do domyślnego mikrofonu. Rozpoznawanie mowy i synteza mogą używać usług online przeglądarki. Pytanie trafi do wybranego modelu.',ear:'Lena słucha Ciebie i reaguje w trakcie zdania. Ustami nie rusza, bo to Ty mówisz.',mic:'Lena porusza ustami do głosu z mikrofonu. Użyj, gdy AI mówi z innego urządzenia.',system:'Udostępnij dźwięk karty AI. Lena używa też mikrofonu do słuchania Ciebie. Dla innych aplikacji wybierz cały ekran z dźwiękiem, jeśli ta opcja jest dostępna.',file:'Wybierz nagranie głosu z urządzenia. Lena odtworzy je i poruszy ustami.'}[s];
 $('start').textContent=s==='file'?'Wybierz plik':s==='chat'?'Zadaj pytanie':'Połącz';
}
$('source').onchange=()=>{save('source');sourceInfo();if(!mode)updateUI('Gotowa')};
if(!$('source').value)$('source').value='system';
if(!navigator.mediaDevices?.getDisplayMedia||self!==top){$('system').hidden=true;$('source').options[0].disabled=true;if($('source').value==='system')$('source').value='ear'}
sourceInfo();updateUI('Gotowa');
function stop(keepChat=false){
 if(recognition){recognition.onend=recognition.onerror=recognition.onresult=null;recognition.abort();recognition=null}if(aborter)aborter.abort();aborter=null;
 if(keepChat!==true){chatHistory=[];modelName='';$('answer').hidden=true;$('ask').hidden=true;document.body.classList.remove('chat')}
 generation++;mode='';test=null;phase='';closeMac();closeEar();mind.ear.reset();voice=energy=0;peakDb=-40;barge=0;if(keepChat!==true){mind.reset(performance.now());endShow()}else if(mind.state==='thinking')mind.go('waiting',performance.now());
 if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)window.speechSynthesis.cancel();
 if(stream){for(let t of stream.getTracks())t.stop();stream=null}
 if(player){player.pause();player.removeAttribute('src');player.load();player=null}
 if(fileURL){URL.revokeObjectURL(fileURL);fileURL=null}
 if(worklet){worklet.stop();worklet.disconnect();worklet.port.onmessage=null;worklet=null}
 if(audioNode){audioNode.disconnect();audioNode=null}an=sideAn=null;voiceWords.reset();
 if(ctx){ctx.close().catch(()=>{});ctx=null}
 updateUI('Gotowa');release();controls(true);showMessage('');
}
window.onpagehide=()=>{stop();camera(false)};
document.addEventListener('webkitfullscreenchange',()=>{if(document.webkitFullscreenElement)controls(false);else controls(true)});
function fail(msg){stop();showMessage(msg,9000)}
// lips follow whatever is connected to audioNode
async function analyse(ac,id){
 an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.32;audioNode.connect(an);
 // left minus right: a voice stands in the middle, music is wide
 const split=ac.createChannelSplitter(2),half=ac.createGain(),minus=ac.createGain();split.channelCount=2;split.channelCountMode='explicit';half.gain.value=.5;minus.gain.value=-.5;
 sideAn=ac.createAnalyser();sideAn.fftSize=2048;audioNode.connect(split);split.connect(half,0);split.connect(minus,1);half.connect(sideAn);minus.connect(sideAn);voiceWords.reset();
 try{
 const [module]=await Promise.all([import('./headaudio.min.mjs'),ac.audioWorklet.addModule('./headworklet.min.mjs')]);
 if(id!==generation)return;
 let node=new module.HeadAudio(ac,{visemeMinMs:38,visemeRampMs:52,parameterData:{vadGateActiveDb:-49,vadGateInactiveDb:-63}});
 await node.loadModel('./model-en-mixed.bin');
 if(id!==generation){node.stop();return}
 worklet=node;audioNode.connect(node);$('engine').textContent='HeadAudio · 15 układów ust · analiza lokalna';
 }catch(err){if(id!==generation)return;$('engine').textContent='Tryb uproszczony · analiza pasm dźwięku';showMessage('Działa uproszczona analiza dźwięku. Pełny model wymaga HTTPS lub localhost.')}
}
async function connect(type,file){
 stop();let id=generation;mode=type;updateUI('Łączenie…');wake();
 $('source').value=type;save('source');sourceInfo();
 try{
 if(!isSecureContext)throw Error('Otwórz aplikację przez HTTPS lub localhost.');
 if(type==='ear'){if(await openEar(id)){mind.reset(performance.now());updateUI('Słucham Cię')}return}
 let ac=ctx=new AudioContext({latencyHint:'interactive'});ac.resume().catch(()=>{});
 if(type!=='file'){
 const device=ownMic();
 if(type==='mic'&&macMic()){audioNode=await openMac(ac,id);if(!audioNode||id!==generation)return}else{
 const media=type==='system'?await navigator.mediaDevices.getDisplayMedia({video:{frameRate:1},audio:{suppressLocalAudioPlayback:false},systemAudio:'include',selfBrowserSurface:'exclude'}):
 await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(device?{deviceId:{exact:device}}:{})}});
 if(id!==generation){media.getTracks().forEach(t=>t.stop());return}
 stream=media;
 if(!media.getAudioTracks().length)throw Error('Brak ścieżki audio. W Chrome wybierz kartę z rozmową i zaznacz „Udostępnij dźwięk karty”.');
 media.getTracks().forEach(t=>t.onended=()=>{if(id===generation)stop()});
 if(type==='mic')listMics();
 audioNode=ac.createMediaStreamSource(new MediaStream(media.getAudioTracks()));
 }}else{
 fileURL=URL.createObjectURL(file);player=new Audio(fileURL);player.onended=()=>{if(id===generation)stop()};
 player.onerror=()=>{if(id===generation)fail('Nie można odtworzyć tego pliku.')};
 audioNode=ac.createMediaElementSource(player);
 const delay=ac.createDelay(1);delay.delayTime.value=.075;audioNode.connect(delay).connect(ac.destination);
 }
 await analyse(ac,id);
 if(id!==generation)return;
 await ac.resume();if(id!==generation)return;
 if(player)await player.play();
 if(id===generation)updateUI({system:'Dźwięk komputera',mic:'Mikrofon',file:'Nagranie'}[type]);
 if(type==='system')openEar(id).then(ok=>{if(ok)updateUI('Rozmowa na żywo')}).catch(()=>{if(id===generation)showMessage('Lena mówi głosem AI, ale nie słyszy Ciebie. Zezwól na mikrofon, aby reagowała także na Twoje słowa.',9000)});
 }catch(e){if(id!==generation)return;fail(({NotAllowedError:'Nie udostępniono dźwięku. Sprawdź uprawnienia przeglądarki i systemu.',NotFoundError:'Brak dostępnego wejścia audio.',NotReadableError:'Nie można odczytać źródła. Sprawdź uprawnienia w ustawieniach systemu.',OverconstrainedError:'Mikrofon jest niedostępny. Wybierz wejście domyślne.',AbortError:'Anulowano połączenie.'})[e.name]||e.message)}
}
$('system').onclick=()=>connect('system');$('mic').onclick=()=>connect('ear');$('stop').onclick=stop;
$('start').onclick=()=>{E.close();let s=$('source').value;if(s==='file')$('file').click();else if(s==='chat')ask();else connect(s)};
$('file').onchange=e=>{let f=e.target.files[0];if(f)connect('file',f);e.target.value=''};
const synth=window.speechSynthesis;
function voices(){let v=$('voices'),old=pref('voices')||v.value;
 v.replaceChildren(new Option('Głos systemowy · PL',''));
 for(let a of (synth?.getVoices()||[]).sort((a,b)=>Number(b.lang.startsWith(LANG))-Number(a.lang.startsWith(LANG))))v.add(new Option(a.name+' · '+a.lang,a.voiceURI));
 if([...v.options].some(o=>o.value===old))v.value=old
}
if(synth){voices();synth.onvoiceschanged=voices}
function demo(reply){
 const answer=typeof reply==='string';stop(answer);let id=generation;if(answer){openEar(id).catch(()=>{});bargeFrom=performance.now();barge=0}mode=answer?'chat':'demo';wake();updateUI(answer?'Odpowiadam…':'Test głosu');
 let finished=false;const finish=()=>{if(id!==generation||finished)return;finished=true;if(answer){test=null;ask()}else stop()};
 let text=answer?reply:$('testline').value.trim()||'Cześć, tu Lena. Jak się masz?';
 const line=speechTimeline(text);
 const begin=()=>{if(id===generation)test={line,time:performance.now(),index:0,cursor:0}};
 function silent(){if(id!==generation)return;begin();showMessage('Brak dostępnego głosu systemowego. Pokazuję samą mimikę.');setTimeout(finish,line[line.length-1].at+450)}
 if(!synth)return silent();
 const u=new SpeechSynthesisUtterance(text),vs=synth.getVoices();
 u.voice=vs.find(v=>v.voiceURI===$('voices').value)||vs.find(v=>v.lang.startsWith(LANG)&&/zofia|ewa|paulina|agnieszka|female|krystyna/i.test(v.name))||vs.find(v=>v.lang.startsWith(LANG))||null;
 u.lang=u.voice?.lang||LANG;u.rate=.96;u.onstart=begin;u.onboundary=e=>{if(id===generation&&test&&e.name==='word'){test.time=performance.now();test.index=e.charIndex}};
 u.onend=finish;u.onerror=silent;synth.speak(u);
 setTimeout(()=>{if(id===generation&&!test&&!finished){u.onerror=u.onend=null;synth.cancel();silent()}},2800);
}
$('demo').onclick=demo;$('say').onclick=()=>{E.close();demo()};
let installEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});
$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$('install').hidden=true}};

const wave=new Float32Array(2048);
// open, round, wide, teeth, tuck (lips pressed or lower lip under the teeth)
const poses=[[1,.04,.1,.2,0],[.56,.02,.66,.5,0],[.3,.01,.96,.72,0],[.72,.8,0,0,0],[.36,1,0,0,0],[0,0,0,0,.6],[.14,0,.5,1,0],[.26,.04,.22,.52,0],[.28,0,.23,.47,0],[.1,0,.22,1,1],[.42,.05,.1,.31,0],[.24,.02,.18,.39,0],[.31,.3,.06,.33,0],[.2,.62,.05,.8,0],[0,0,0,0,0]];
// Mean spectral envelope of Polish vowels and sibilants in five bands (150–450–800–1250–1800–3200 Hz)
const vowelBands=[[[2,10,20,17,6],0],[[1,13,1,4,11],1],[[12,-3,-13,-14,15],2],[[7,19,19,-3,4],3],[[19,18,11,-11,3],4],[[-16,-15,-11,-8,1],6],[[-22,-21,-19,-13,11],13]]
 .map(([b,i])=>{const m=b.reduce((a,x)=>a+x)/5;return [b.map(x=>x-m),i]});
const bandEdges=[150,450,800,1250,1800,3200];
function spectralPose(w,sr){ // linear prediction gives the envelope of the vocal tract, independent of language
 const D=Math.max(1,Math.round(sr/11000)),r=sr/D,n=Math.min(Math.floor(w.length/D),Math.round(r*.034)),from=w.length-n*D,x=new Float32Array(n),P=12;
 let prev=0,zero=0;
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<D;j++)s+=w[from+i*D+j];s/=D;if(i&&s*prev<0)zero++;x[i]=(s-.94*prev)*(.54-.46*Math.cos(2*Math.PI*i/(n-1)));prev=s}
 const R=[];for(let k=0;k<=P;k++){let s=0;for(let i=k;i<n;i++)s+=x[i]*x[i-k];R.push(s)}
 if(R[0]<1e-9)return poses[14];
 let a=[1],e=R[0]*=1.0005;
 for(let i=1;i<=P;i++){let s=0;for(let j=0;j<i;j++)s+=a[j]*R[i-j];const k=-s/e,b=[...a,0];for(let j=1;j<=i;j++)b[j]+=k*a[i-j];a=b;e*=1-k*k}
 const bands=[0,0,0,0,0],count=[0,0,0,0,0];
 for(let f=150,q=0;f<3200;f+=50){if(f>=bandEdges[q+1])q++;let c=0,d=0;for(let j=0;j<=P;j++){const t=2*Math.PI*f*j/r;c+=a[j]*Math.cos(t);d-=a[j]*Math.sin(t)}bands[q]+=1/(c*c+d*d+1e-9);count[q]++}
 const db=bands.map((v,i)=>10*Math.log10(v/count[i])),mean=db.reduce((a,v)=>a+v)/5,noisy=zero/n>.3;
 const out=[0,0,0,0,0];let sum=0;
 for(const [ref,i] of vowelBands){
 let d=0;for(let k=0;k<5;k++)d+=(db[k]-mean-ref[k])**2;
 if((i===6||i===13)!==noisy)d+=500;
 const g=Math.exp(-d/75)+1e-9;sum+=g;for(let k=0;k<5;k++)out[k]+=poses[i][k]*g;
 }
 return out.map(v=>v/sum)
}
let barge=0,bargeFrom=0;
const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
let peakDb=-40;
// The ear: a second audio path that only listens to the person and never moves the lips.
const voiceWords=new Words(),earWords=new Words(),sideWave=new Float32Array(2048),wordsOnly=()=>$('music').value!=='1';let sideAn=null;
const mind=new Mind(),earWave=new Float32Array(2048);
let earStream,earCtx,earAn,earNode,phase='';
function closeEar(){if(earStream)for(const t of earStream.getTracks()){t.onended=null;t.stop()};earStream=null;if(earCtx)earCtx.close().catch(()=>{});earCtx=earAn=earNode=null}
async function openEar(id){
 if(mode==='ear'&&macMic()){
  const c=earCtx=new AudioContext({latencyHint:'interactive'});c.resume().catch(()=>{});
  const talk=ctx=new AudioContext({latencyHint:'interactive'});talk.resume().catch(()=>{});
  const n=await openMac(c,id,talk);if(!n||id!==generation)return false;
  earNode=n;earAn=c.createAnalyser();earAn.fftSize=2048;n.connect(earAn);mind.ear.reset();earWords.reset();return true
 }
 const device=ownMic();
 const s=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false,...(device?{deviceId:{exact:device}}:{})}});
 if(id!==generation){s.getTracks().forEach(t=>t.stop());return false}
 earStream=s;for(const t of s.getAudioTracks())t.onended=()=>{if(id===generation){closeEar();mind.ear.reset();if(mode==='ear')stop();showMessage('Mikrofon odłączony.')}};earCtx=new AudioContext({latencyHint:'interactive'});earCtx.resume().catch(()=>{});
 earAn=earCtx.createAnalyser();earAn.fftSize=2048;earNode=earCtx.createMediaStreamSource(s);earNode.connect(earAn);mind.ear.reset();earWords.reset();listMics();return true
}
function speechTimeline(text){ // approximate Polish letter durations, digraphs count as one sound
 const s=text.toLowerCase(),out=[];let time=0;
 for(let i=0;i<s.length;i++){
 const c=s[i],two=s.slice(i,i+2);let n=1,pose=14,ms=60;
 if(/^(sz|cz|rz|dż|dź)$/.test(two)){n=2;pose=13;ms=95}
 else if(two==='ch'){n=2;pose=10;ms=65}
 else if(two==='dz'){n=2;pose=6;ms=80}
 else if(c==='i'&&/[aąeęoóu]/.test(s[i+1]||'')){pose=2;ms=28}
 else if(/[aą]/.test(c)){pose=0;ms=100}
 else if(/[eę]/.test(c)){pose=1;ms=92}
 else if(/[iyj]/.test(c)){pose=2;ms=78}
 else if(c==='o'){pose=3;ms=95}
 else if(/[uó]/.test(c)){pose=4;ms=85}
 else if(/[łw]/.test(c)){pose=c==='ł'?4:9;ms=62}
 else if(/[bmp]/.test(c)){pose=5;ms=72}
 else if(/[fv]/.test(c)){pose=9;ms=75}
 else if(/[szcx]/.test(c)){pose=6;ms=75}
 else if(/[śćźż]/.test(c)){pose=13;ms=80}
 else if(/[dt]/.test(c)){pose=8;ms=55}
 else if(/[kgqh]/.test(c)){pose=10;ms=58}
 else if(/[nlń]/.test(c)){pose=11;ms=58}
 else if(c==='r'){pose=12;ms=52}
 else if(/\d/.test(c)){pose=1;ms=330}
 else if(/[.!?…]/.test(c))ms=340;
 else if(/[,;:–]/.test(c))ms=190;
 else ms=26;
 for(let j=0;j<n;j++){out.push({at:time,pose});time+=ms/n}
 }
 out.push({at:time,pose:14});return out
}
function audioSample(now,dt){
 let level=0,pose=poses[14],poseId=14;
 if(test){
 const L=test.line,at=L[Math.min(test.index,L.length-1)].at+now-test.time;
 let i=test.cursor;while(i>0&&L[i].at>at)i--;while(i<L.length-1&&L[i+1].at<=at)i++;test.cursor=i;
 poseId=L[i].pose;pose=poses[poseId];
 const next=L[i+1];if(next&&next.pose!==14&&poseId!==14){const anticipation=clamp(1-(next.at-at)/42);pose=mix(pose,poses[next.pose],anticipation*.46)}
 level=L[i].pose===14?0:.8+.14*Math.cos(L[i].at*.0061);
 }else if(an){
 an.getFloatTimeDomainData(wave);let e=0;for(let i=1024;i<2048;i++)e+=wave[i]*wave[i];
 const db=10*Math.log10(e/1024+1e-10),gate=-22-Number($('sensitivity').value)*.52;
 // Loudness is judged against the recent peak, so syllables stay visible at any volume.
 peakDb=Math.max(db,gate+14,peakDb-dt*.0035);
 level=clamp((db-gate)/9)*(.12+.88*clamp((db-peakDb+16)/14)**1.25);
 if(db<=gate)level=0;
 if(sideAn&&mode!=='dialog'){sideAn.getFloatTimeDomainData(sideWave);const g=voiceWords.hear(wave,sideWave,ctx.sampleRate,dt);if(wordsOnly())level*=g}
 if(worklet)worklet.update(dt);
 if(level>0){
 pose=spectralPose(wave,ctx.sampleRate);
 const v=worklet?worklet.visemeActive:-1;
 if(v>=0&&v!==14){poseId=v;pose=mix(pose,poses[v],v===5||v===9?.85:v<5?.31:.58)}
 }}
 return [level,pose,poseId]
}
let windowStart=0,windowCount=0,slowWindows=0,lastSound=0,heldSound=null,earTime=0;
let nextLabel=0,last=0,avg=0,nextMeter=0,energy=0,voice=0;
const p={open:0,round:0,wide:0,teeth:0,tuck:0,inner:0,smile:0,brow:0,frown:0,squint:0,skew:0,blink:0,yaw:0,pitch:0,roll:0,shift:0,nod:0,breathe:0,look:0,glance:0,zoom:1};
let showAt=0,lastCue='',started=false,fatal=false;
const cues=[[0,'wonder','Zaciekawienie'],[.7,'articulation','Artykulacja · bez dźwięku'],[4.25,'warm','Uśmiech'],[5.95,'bored','Znudzenie'],[8.3,'surprise','Zaskoczenie'],[9.9,'doubt','Sceptycyzm'],[11.5,'laugh','Rozbawienie'],[13.3,'calm','Spokój']];
const diction=speechTimeline('Halo, tu Lena. Ładna pogoda!');
// Silent articulation test. The live audio path always takes priority.
function previewSpeech(t){
 let i=0;
 while(i+1<diction.length&&diction[i+1].at<=t)i++;
 const key=diction[i],next=diction[i+1],id=key.pose;
 if(id===14)return [0,poses[14],14];
 const q=next&&next.pose!==14?mix(poses[id],poses[next.pose],.44*smooth(1-(next.at-t)/45)):poses[id];
 return [.85+.13*Math.cos(key.at*.007),q,id]
}
function endShow(){
 if(!showAt)return;
 showAt=0;lastCue='';mind.forceBored=false;mind.alone=performance.now();mind.look(mind.alone,0,0,1600);
 $('showcase').classList.remove('active');$('showcase').querySelector('span').textContent='Mimika';
 if(!mode)statusText.textContent='Gotowa';
}
$('showcase').onclick=()=>{
 if(!started)return;
 if(showAt){endShow();return}
 if(mode){showMessage('Zatrzymaj dźwięk przyciskiem Stop, aby włączyć pokaz.');return}
 const now=performance.now();mind.reset(now);showAt=now;controls(true);
 $('showcase').classList.add('active');$('showcase').querySelector('span').textContent='Zakończ'
};
function showPose(now){
 if(!showAt)return $('mood').value;
 const t=(now-showAt)/1000;if(t>15){endShow();return $('mood').value}
 let cue=cues[0];for(const k of cues)if(k[0]<=t)cue=k;
 const [,name,label]=cue;
 if(name!==lastCue){
 lastCue=name;statusText.textContent=label;
 mind.nextPose=now+90;if(name==='bored'){mind.nextBored=0;mind.look(now,11,4,2200)}
 else {mind.look(now,0,0,1850);if(name==='surprise')mind.act('lift',now,.42);if(name==='warm')mind.nod(now,false);if(name==='doubt')mind.look(now,-6,1,730)}
 }
 return name==='articulation'?'calm':name
}

function frame(now){
 if(!rig||fatal)return;
 requestAnimationFrame(frame);
 const elapsed=now-last;if(elapsed<=0)return;
 const dt=Math.min(90,elapsed);last=now;
 if(!windowStart||elapsed>200){windowStart=now;windowCount=slowWindows=0}
 else if((windowCount+=1)>0 && now-windowStart>=1100){
  const hz=windowCount*1000/(now-windowStart);
  $('rate').textContent=Math.round(hz)+' kl./s';
  if(!rig.drive&&$('pace').value==='auto'){
   slowWindows=hz<48?slowWindows+1:0;
   if(slowWindows>=2&&rig.canvas.width*rig.canvas.height>610000){
    rig.pixelBudget=Math.max(560000,rig.canvas.width*rig.canvas.height*.72);rig.resize();slowWindows=0;
   }
  }
  windowStart=now;windowCount=0
 }
 // Audio analysis needs no more than one sample every 14 ms, even on 120 Hz panels.
 if(!heldSound||now-lastSound>=14||!an){heldSound=audioSample(now,Math.min(90,now-lastSound));lastSound=now}
 const [level,shape,poseId]=heldSound;
 const mood=showPose(now);
 mind.patience=mood==='auto'?Number($('patience').value):0;
 mind.forceBored=mood==='bored';
 energy=lerp(energy,level,1-Math.exp(-dt/47));avg=lerp(avg,level,1-Math.exp(-dt/490));voice=lerp(voice,level,1-Math.exp(-dt/60));
 let heard=null;
 if(earAn&&now-earTime>=14){const earDt=Math.min(75,now-earTime);earTime=now;earAn.getFloatTimeDomainData(earWave);const song=mode!=='dialog'&&wordsOnly()&&(earWords.hear(earWave,null,earCtx.sampleRate,earDt),earWords.music);heard=mind.ear.hear(earWave,earCtx.sampleRate,earDt,song?99:voice>.05||now-mind.voiceOn<350||voiceWords.music&&voiceWords.quiet<350?9:0)}
 if(showAt&&(level>.08||heard?.start))endShow();
 if(earAn&&!heard)heard={};
 sightFrame(now);const m=mind.update(now,dt,heard,voice,phase);
 if(mode==='chat'&&test&&mind.ear.on&&heard&&now-bargeFrom>900){barge+=dt;if(barge>320){barge=0;ask();return}}else barge=Math.max(0,barge-dt);
 if(!showAt&&now>nextLabel&&(earAn||mode==='system'||(!mode&&rig))){nextLabel=now+160;const S=mind.state,t={listening:mind.anticipated?'Czuję, że kończysz':'Słucham',interrupted:'Przerywam, słucham',thinking:'Myślę…',speaking:'Mówię',waiting:'Czekam',idle:m.bored>.4?'Znudzenie':'Gotowa'}[wordsOnly()&&S!=='speaking'&&(voiceWords.music&&voiceWords.quiet<350||earWords.music&&earWords.quiet<350)?'song':S]||'Słyszę muzykę';if(statusText.textContent!==t)statusText.textContent=t}
 const shown=Math.max(energy,mind.ear.loud*(heard?.8:0));
 if(now>nextMeter){levels.forEach((v,i)=>v.style.height=(3+(shown*25)*(.5+.5*Math.sin(i*1.56+now*.001*(shown>.015?17:2.5))))+'px');nextMeter=now+85}
 const hd=!!rig.drive;
 const demo=showAt&&lastCue==='articulation'&&!mode&&!earAn?previewSpeech((now-showAt-700)*.79):null;
 performancePose(p,m,now,dt,demo?demo[0]:level,demo?demo[0]:voice,demo?demo[1]:shape,demo?demo[2]:poseId,mood,Number($('strength').value)/83,Number($('zoom').value)/100,hd,elapsed);
 if(hd)rig.orbit=Number($('angle').value);else p.eyeSize=Number($('eyeSize').value)/100;try{rig.draw(p);if(!started){started=true;$('waiting').hidden=true}}catch(err){failed(err)}
}
async function loadHead(){
 const image=async n=>{const i=new Image();i.src='./head/'+(n==='portrait'?'portrait.webp':n)+'?v=561';await i.decode();return i};
 const names=['skin','bg','hair','bun','bust','side','smile','open','lids','closed'],[bin,mouth3d,eyes,ears,portrait,...pics]=await Promise.all([fetch('./head/lena3d.bin?v=5').then(r=>{if(!r.ok)throw Error('head');return r.arrayBuffer()}),...['mouth3d'].map(n=>fetch('./head/'+n+'.bin?v=560').then(r=>{if(!r.ok)throw Error('head');return r.arrayBuffer()})),image('eyes.png'),image('ears.png'),image('portrait'),...names.map(n=>image(n+'.webp'))]);
 rig=new Portrait($('face'),bin,{eyes,ears,mouth3d,portrait,...Object.fromEntries(names.map((n,i)=>[n,pics[i]]))});
 $('renderer').textContent='Lena iX · model z 4.3 · mimika 5.4';
}
const choice=$('avatar'),override=/^#model=(ingrid|clara|freya|classic)$/.exec(location.hash||'');choice.value=override?.[1]||pref('avatar')||'classic';if(!choice.value)choice.value='classic';
let current=choice.value;
choice.onchange=()=>$('reloadModel').hidden=choice.value===current;
function switchModel(id){
 choice.value=id;save('avatar');stop();
 if(override||pref('avatar')!==id)location.hash='model='+id;
 location.reload()
}
$('reloadModel').onclick=()=>switchModel(choice.value);
$('lite').onclick=()=>switchModel('classic');
$('quality').onchange=()=>{save('quality');rig?.quality?.($('quality').value)};
$('angle').oninput=()=>$('deg').textContent=$('angle').value+'°';$('angle').oninput();
function failed(e){
 if(fatal)return;
 fatal=true;console.error(e);$('waiting').hidden=false;
 $('waitText').textContent='Błąd grafiki 3D. '+(current!=='classic'?'Wybierz lżejszy model lub sprawdź akcelerację sprzętową.':'Włącz WebGL i uruchom ponownie przeglądarkę.');
 $('progress').hidden=true;$('lite').hidden=current==='classic';
}
function pace(){
 if(!rig||rig.drive)return;
 rig.pixelBudget=({light:760000,full:2950000,auto:1650000})[$('pace').value]||1650000;
 slowWindows=0;rig.resize()
}
$('pace').onchange=()=>{save('pace');pace()};
async function boot(){
 $('eyeOptions').hidden=current!=='classic';
 $('proOptions').hidden=current==='classic';
 if(current==='classic'){await loadHead();pace()}
 else {
  const {build,Performer}=await import('./avatar.js?v=5');
  const step={people:'Geometria głowy',skin:'Skóra i światło',eyes:'Oczy i powieki',hair:'Włosy',clothes:'Ubiór',acting:'Mięśnie twarzy',earrings:'Detale',person:'Układanie włosów i pierwszy kadr'};
  const stage=k=>{$('progress').value++;$('waitText').textContent=step[k]||'Model 3D'};
  const e=await build($('face'),current,stage);
  rig=new Performer(e);rig.quality($('quality').value);
  $('renderer').textContent='Model 5.0 · WebGL 2 · 68 ruchów twarzy'
 }
 $('face').addEventListener('webglcontextlost',event=>{event.preventDefault();failed(Error('WebGL context lost'))});
 $('face').addEventListener('webglcontextrestored',()=>location.reload());
 window.addEventListener('resize',()=>rig.resize());rig.resize();mind.reset(performance.now());
 $('progress').value=10;requestAnimationFrame(frame)
}
boot().catch(failed);


async function loadModels(){
 const el=$('models'),previous=el.value;
 el.replaceChildren(new Option('Szukam modeli…',''));
 try{
 const r=await fetch('http://127.0.0.1:11434/api/tags',{signal:AbortSignal.timeout(4200)});
 const {models}=await r.json();el.replaceChildren();
 for(const model of models)if(model.name&&!model.name.includes('cloud')&&!model.remote_host)el.add(new Option(model.name,model.name));
 if(!el.length)throw Error('empty');
 if([...el.options].some(o=>o.value===previous))el.value=previous;
 }catch{el.replaceChildren(new Option('Brak lokalnego modelu',''))}
}
$('ask').onclick=ask;
function ask(){
 const model=$('models').value;
 if(!localApp||!SR||!model){showMessage('Uruchom Ollamę z lokalnym modelem i otwórz ponownie ustawienia.');return}
 if(model!==modelName)chatHistory=[];modelName=model;
 stop(true);const id=generation;mode='chat';wake();controls(true);$('ask').hidden=false;
 document.body.classList.add('chat');$('answer').hidden=true;updateUI('Słucham…');
 const r=recognition=new SR();r.lang='pl-PL';r.interimResults=true;
 openEar(id).catch(()=>{});SR.available?.({langs:['pl-PL'],processLocally:true}).then(a=>{if(a==='available')localSpeech=true}).catch(()=>{});if(localSpeech)r.processLocally=true;r.continuous=false;
 let heard=false;
 r.onerror=e=>{if(e.error==='no-speech')return;if(generation===id&&!heard)fail('Rozpoznawanie mowy nie powiodło się ('+e.error+'). Sprawdź mikrofon, internet i zgodę w Chrome.')};
 r.onend=()=>{if(id===generation&&!heard)setTimeout(()=>{if(id===generation&&!heard)try{r.start()}catch{}},250)};
 r.onresult=async e=>{
 if(id!==generation||heard)return;
 const last=e.results[e.results.length-1],q=last[0].transcript.trim();if(!q)return;
 mind.words(q,performance.now());$('answer').hidden=false;$('answer').textContent=q;if(!last.isFinal)return;heard=true;phase='thinking';
 updateUI('Myślę…');$('answer').hidden=false;$('answer').textContent=q;
 try{
 const ctrl=aborter=new AbortController();let timeout=setTimeout(()=>ctrl.abort(),90000);
 const question={role:'user',content:q},system={role:'system',content:'Jesteś Lena, asystentka iX. Odpowiadaj naturalnie po polsku w maksymalnie trzech krótkich zdaniach, bez formatowania i bez emoji.'};
 const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,messages:[system,...chatHistory,question],options:{num_predict:200}}),signal:ctrl.signal});
 const data=await response.json();clearTimeout(timeout);
 if(id!==generation)return;
 const content=data.message?.content?.trim();if(!content)throw Error('empty');
 chatHistory=[...chatHistory,question,{role:'assistant',content}].slice(-8);
 phase='';$('answer').textContent=content;demo(content)
 }catch{if(id===generation)fail('Nie udało się uzyskać odpowiedzi. Sprawdź lokalny model Ollama i spróbuj ponownie.')}
 };
 try{r.start()}catch{fail('Nie można włączyć rozpoznawania mowy.')}
}

// opis.html shows her without controls (?show=1) and draws both channels from this state
if(/[?&]show=1\b/.test(location.search))document.body.classList.add('show');
document.querySelector('.identity strong').textContent=current==='classic'?'Lena':current[0].toUpperCase()+current.slice(1);
window.lenaState=()=>({ready:started,mode,you:mind.ear.loud,lena:voice,state:mind.state,sight:sight.on?{people:sight.people,rate:sight.rate,ms:sight.ms,ang:sight.ang,dist:sight.dist,target:mind.target}:null,p});
