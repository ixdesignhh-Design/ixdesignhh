import{ESPLoader,Transport,WebUSBSerialPort}from'./lib/esptool-js.js';
import{SerialPort as CdcPort}from'./lib/web-serial-polyfill.js';
import{CP210xPort}from'./lib/cp210x.js';
import{T}from'./texts.js?v=2';
import{identify,address,family}from'./image.js';
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmt=(s,...a)=>s.replace(/\{(\d)\}/g,(_,i)=>a[i]),hex=n=>'0x'+n.toString(16),placed=f=>Number.isInteger(f.at);
const kb=n=>n>=1048576?(n/1048576).toFixed(n%1048576?1:0)+' MB':Math.max(1,Math.round(n/1024))+' KB';
/* ---------- język ---------- */
let L=(()=>{const q=new URLSearchParams(location.search).get('lang');if(T[q])return q;try{const s=localStorage.getItem('ix-lang');if(T[s])return s}catch(e){}const n=navigator.language.slice(0,2);return T[n]?n:'en'})();
let msg=null; /* [klucz, czy błąd] */
const say=(k,err)=>{msg=k?[k,!!err]:null;ready()};
/* stan ekranu: rysunek płytki, komunikat i główny przycisk */
const IC={core:'<rect x="5" y="13" width="14" height="7" rx="2"/><path d="M8.500 16.500h.01M12 16.500h3.500M12 10.500v-.01M9 8a4.500 4.500 0 0 1 6 0M6.500 5a8.500 8.500 0 0 1 11 0"/>',usb:'<path d="M12 21V4M9 6.500 12 3l3 3.500M12 17l-5-3v-3M12 14l5-3V8"/><circle cx="7" cy="10" r="1.300"/><path d="M15.700 6.500h2.600V8h-2.600z"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',go:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.500 6V3M14.500 6V3M9.500 21v-3M14.500 21v-3M6 9.500H3M6 14.500H3M21 9.500h-3M21 14.500h-3"/>',cam:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="m8 7 1.500-3h5L16 7"/><circle cx="12" cy="13.500" r="3.500"/>',lcd:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',led:'<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.6.5-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2z"/>',home:'<path d="m3 11 9-7 9 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>',radio:'<path d="M12 11v10M8 21h8"/><circle cx="12" cy="9" r="2"/><path d="M7.500 13.500a6.300 6.300 0 0 1 0-9M16.500 4.500a6.300 6.300 0 0 1 0 9M4.500 16.500a10.600 10.600 0 0 1 0-15M19.500 1.500a10.600 10.600 0 0 1 0 15"/>',test:'<path d="M9 11.500 11.500 14 21 4.500"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',media:'<path d="M9 18V5.500L19 3.500V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',games:'<rect x="2.500" y="7" width="19" height="11" rx="5"/><path d="M8 10.500v4M6 12.500h4M15 13.500h.01M17.500 11.500h.01"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',add:'<path d="M6 3h8l4 4v14H6z"/><path d="M12 10v7M8.500 13.500h7"/>'};
const icon=n=>{const e=document.createElement('span');e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';return e.firstChild};
let stops=false,loading=0;
function ready(){const t=T[L],k=msg?.[0],err=msg?.[1],step=!port?'conn':files.length&&!stops?'go':picked&&picked.variants&&!files.length?'board':'pick';
 $('msg').textContent=k?t[k]:!ok?t.nosup:step==='conn'?t.rOff:step==='go'?t.rGo:step==='board'?t.rBoard:t.rPick;$('msg').className=err||!ok?'err':'';
 document.body.dataset.s=err&&k==='eConn'?'boot':err?'off':busy?(k==='mWr'||k==='mEr'?'write':'conn'):k==='mDone'?'done':port?'on':'off';
 $('main').replaceChildren(icon(step==='conn'?'usb':step==='go'?'go':'file'),step==='conn'?t.conn:step==='go'?(k==='mDone'?t.again:t.go):step==='board'?t.boardB:t.pickB);$('main').dataset.step=step;$('main').disabled=busy||loading||!ok}
function texts(){const t=T[L];document.documentElement.lang=L;
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.a]));document.querySelectorAll('[data-p]').forEach(e=>{e.placeholder=t[e.dataset.p];e.setAttribute('aria-label',t[e.dataset.p])});
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));
 $('log').dataset.e=t.empty;draw()}
function tab(n){document.body.dataset.tab=n;if(n==='con')$('log').scrollTop=1e9;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tb===n))}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.tb)};
$('lang').onclick=e=>{const b=e.target.closest('button');if(!b)return;L=b.dataset.l;try{localStorage.setItem('ix-lang',L)}catch(e){}texts()};
/* ---------- stan ---------- */
let port=null,tr=null,loader=null,chip='',flash=0,files=[],catalog=[],busy=false,mon=false,fwMiss=false;
/* Android w trybie „strona na komputer” podaje się za Linuksa, stąd sprawdzenie dotyku */
const android=/Android/.test(navigator.userAgent)||(/Linux/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const canUsb=!!navigator.usb,canSer=!!navigator.serial,useUsb=canUsb&&(android||!canSer),ok=canUsb||canSer;
/* ---------- konsola ---------- */
let q=[],raf=0,line=null;
function out(s,cls=''){q.push([s,cls]);if(!raf)raf=requestAnimationFrame(flush)}
function flush(){raf=0;const l=$('log'),end=l.scrollHeight-l.scrollTop-l.clientHeight<40;
 for(const[s,cls]of q)for(const p of s.replace(/\x1b\[[0-9;]*[A-Za-z]/g,'').replace(/\r/g,'').split(/(?<=\n)/)){if(!p)continue;
  if(!line||line.dataset.t!==cls){line=el('span');line.dataset.t=cls;l.append(line)}
  line.textContent+=p;const m=/^([IWE]) \(/.exec(line.textContent);line.className=cls||(m?m[1].toLowerCase():'');if(p.endsWith('\n'))line=null}
 q=[];while(l.childElementCount>1500)l.firstChild.remove();if(end)l.scrollTop=l.scrollHeight}
const term={clean(){},writeLine:s=>out(s+'\n','t'),write:s=>out(s,'t')};
/* ---------- połączenie ---------- */
const VID=[0x1a86,0x303a,0x10c4];let viaUsb=false;
const pickUsb=async()=>wrap(await navigator.usb.requestDevice({filters:VID.map(vendorId=>({vendorId}))}));
function wrap(d){if(d.vendorId===0x10c4)return new CP210xPort(d);
 if(!d.configurations[0].interfaces.some(i=>i.alternates[0].interfaceClass===2))return new WebUSBSerialPort(d);
 const p=new CdcPort(d);p.setBaudRate=b=>p.reconfigure({baudRate:b});return p}
/* USB wbudowane w układ znika przy restarcie i wraca po chwili jako nowe urządzenie */
async function back(id){for(let i=0;i<40;i++){await wait(200);
  if(viaUsb){const d=(await navigator.usb.getDevices()).find(d=>d.vendorId===id.usbVendorId&&d.productId===id.usbProductId);if(d)return wrap(d)}
  else{const p=(await navigator.serial.getPorts()).find(p=>{const n=p.getInfo();return p.connected!==false&&n.usbVendorId===id.usbVendorId&&n.usbProductId===id.usbProductId});if(p)return p}}
 throw new Error('device lost')}
/* Restart do programu. ESP32-S3 i C3 wprowadzone w tryb wgrywania przyciskiem BOOT wychodzą z niego tylko przez watchdog. */
async function boot(){const id=port.getInfo(),w={'ESP32-S3':[0x60008098,0x6000809c,0x600080b0],'ESP32-C3':[0x60008090,0x60008094,0x600080a8]}[chip];
 let held=false;if(w&&id.usbVendorId===0x303a&&id.usbProductId===0x1001)try{held=!(await loader.readReg(0x60004038)&8)}catch(e){}
 if(!held)return loader.after('hard_reset');
 out('Watchdog reset...\n','t');await loader.writeReg(w[2],0x50d83aa1);await loader.writeReg(w[1],2000);
 await loader.writeReg(w[0],0xd0000102).catch(()=>{});await drop();await wait(700);port=await back(id)}
/* USB w układzie: po resecie strażnicy RTC i SWD zostają włączeni i potrafią zrestartować płytkę w trakcie zapisu.
   esptool ich wyłącza, esptool-js dla S3 i C3 nie. Rejestry: WDTCONFIG0, WDTWPROTECT, SWD_CONF, SWD_WPROTECT */
async function calm(l){const id=port.getInfo(),r={'ESP32-S3':[0x60008098,0x600080b0,0x600080b4,0x600080b8],'ESP32-C3':[0x60008090,0x600080a8,0x600080ac,0x600080b0]}[chip];
 if(!r||id.usbVendorId!==0x303a||id.usbProductId!==0x1001)return;
 await l.writeReg(r[1],0x50d83aa1);await l.writeReg(r[0],0);await l.writeReg(r[1],0);
 await l.writeReg(r[3],0x8f1d312a);await l.writeReg(r[2],((await l.readReg(r[2]))|0x80000000)>>>0);await l.writeReg(r[3],0)}
async function drop(){mon=false;loader=null;const t=tr;tr=null;if(t)try{await Promise.race([t.disconnect(),wait(3000)])}catch(e){}}
async function enter(){ /* płytka w tryb wgrywania */
 await drop();say('mConn');tr=new Transport(port,false);
 const l=new ESPLoader({transport:tr,baudrate:+$('speed').value,romBaudrate:115200,terminal:term});
 const name=await l.main();chip=family(name);await calm(l);$('h_chip').textContent=name.replace(/ \(rev.*/,'');$('b_chip').textContent=chip;
 try{$('h_mac').textContent=(await l.chip.readMac(l)).toUpperCase()}catch(e){}
 usb=port.getInfo().usbVendorId;
 /* pamięć PSRAM w układzie: 8 MB i 2 MB wymagają innego programu */
 psram=0;try{psram=+(/PSRAM (\d+)MB/.exec((await l.chip.getChipFeatures(l)).join())||[])[1]||0}catch(e){}
 let s;try{s=await l.detectFlashSize()}catch(e){}
 const m=/^(\d+)(KB|MB)/.exec(s||'');flash=m?m[1]*(m[2]==='MB'?1048576:1024):0;$('h_size').textContent=flash?kb(flash):'–';$('b_mem').textContent=flash?kb(flash):'';
 l.ixSpeed=$('speed').value;loader=l}
let usb=0,psram=0;
function blank(){for(const i of['h_chip','h_size','h_mac'])$(i).textContent='–';$('b_chip').textContent='ESP32';$('b_mem').textContent=''}
function fail(e,key){console.error(e);out((e&&e.message||e)+'\n','e');const s=String(e);
 say(/claim|open serial port|already open|Access denied|SecurityError/i.test(s)?'eBusy':/lost|disconnect|NetworkError|No device/i.test(s)?'eLost':key,true)}
async function run(fn,key){if(busy)return;busy=true;draw();let lock;try{lock=await navigator.wakeLock?.request('screen')}catch(e){}
 try{return await fn()}catch(e){fail(e,key);await drop()}finally{busy=false;lock?.release().catch(()=>{});$('pct').textContent='';$('prg').style.removeProperty('--w');draw()}}
async function choose(usb){let p;try{p=usb?await pickUsb():await navigator.serial.requestPort()}catch(e){if(e.name!=='NotFoundError')fail(e,'eConn');return}
 await run(async()=>{await drop();port=p;viaUsb=!!usb;await enter();if(picked){say('mGet');if(!fits(picked)){picked=null;files=[]}else{if(picked.variants&&variant>=0&&!picked.variants[variant].builds.some(b=>b.chipFamily===chip))variant=-1;await loadFw(picked)}}readdress();say('mOk')},'eConn')}
$('main').onclick=()=>({conn:()=>choose(useUsb),board:()=>{tab('prog');$('var').scrollIntoView({block:'center',behavior:'smooth'});$('var').focus()},pick:()=>{tab('prog');$('files').click()},go:write})[$('main').dataset.step]();
$('conn2').onclick=e=>{e.preventDefault();choose(!useUsb)};
let cut=null; /* przerywa wgrywanie od razu po odłączeniu kabla */
const gone=()=>{if(cut){cut(new Error('device lost'));return}if(!port||busy)return;
 if(mon){const id=port.getInfo();run(async()=>{await drop();port=await back(id);await monitor()},'eLost').then(()=>{if(msg?.[1]){port=null;blank();chip='';flash=0;draw()}});return}
 drop();port=null;blank();chip='';flash=0;say('eLost',true);draw()};
navigator.serial?.addEventListener('disconnect',e=>{if(e.target===port)gone()});navigator.usb?.addEventListener('disconnect',e=>{if(port&&(port.d||port.usbDevice||port.device_)===e.device)gone()});
/* ---------- pliki ---------- */
function readdress(){for(const f of files)if(!f.manual)f.at=address(f,files,chip);draw()}
const add=(name,data,at)=>files.push({name,data,...identify(name,data),manual:at!=null,at});
/* nowa wersja zastępuje starą tego samego rodzaju, a kompletny obraz zastępuje wszystko */
function merge(old){const now=files,full=now.find(f=>f.kind==='merged');files=full?[full]:[...old.filter(o=>o.kind!=='merged'&&!now.some(n=>n.name===o.name||(n.kind===o.kind&&!['fs','other'].includes(n.kind)))),...now]}
async function take(fl){if(busy)return;if(picked){picked=null;files=[];$('erase').checked=false}
 const old=files,got=[];for(const f of fl){if(!/\.bin$/i.test(f.name)){IX.toast(fmt(T[L].eFile,f.name));continue}got.push([f.name,new Uint8Array(await f.arrayBuffer())])}
 files=[];got.forEach(g=>add(...g));merge(old);
 done=null;say();readdress()}
/* kafelek na własne pliki powstaje raz, żeby nie gubić pola wyboru */
const own=el('label',{className:'pg',id:'drop'},icon('add'),el('b'),el('span'),el('input',{type:'file',id:'files',multiple:true}));$('apps').append(own);
$('files').onchange=async e=>{await take([...e.target.files]);e.target.value=''};
for(const n of['dragover','dragleave','drop'])own.addEventListener(n,e=>{e.preventDefault();own.classList.toggle('on',n==='dragover');if(n==='drop')take([...e.dataTransfer.files])});
/* ---------- gotowe programy: firmware/index.json ---------- */
let picked=null;
const tx=v=>v&&typeof v==='object'?v[L]||v.pl||v.en||'':v||'';
const ask=new URLSearchParams(location.search);let cat=ask.get('cat')||'',variant=-1; /* ?cat=rlcd pokazuje jeden rodzaj, ?fw=ix-clock wybiera program */
const fams=c=>[...new Set((c.variants||[c]).flatMap(v=>(v.builds||[]).map(b=>b.chipFamily)))],fits=c=>!!c.link||!chip||fams(c).includes(chip);
function fwList(){const t=T[L];own.children[1].textContent=t.own;own.children[2].textContent=t.ownT;
 const cats=['core','rlcd','cam','lcd','led','home','radio','test'].filter(k=>catalog.some(c=>(c.cat||[]).includes(k)));
 $('cats').hidden=!cats.length;$('cats').replaceChildren(...['',...cats].map(k=>el('button',{className:'cat',ariaPressed:String(k===cat),onclick(){cat=k;fwList();$('cats').children[['',...cats].indexOf(k)].focus()}},k?t.c[k]:t.c.all)));
 const l=catalog.filter(c=>!cat||(c.cat||[]).includes(cat)).sort((a,b)=>fits(b)-fits(a));
 $('apps').replaceChildren(own,...l.map(c=>el('button',{className:'pg',ariaPressed:String(c===picked),disabled:busy||!fits(c),onclick:()=>pick(c)},icon(IC[c.icon]?c.icon:(c.cat||[])[0]||'chip'),el('b',{},tx(c.name)),el('span',{},c.link?t.paid:fits(c)?fams(c).join(', ').replace(/ESP32-/g,''):fmt(t.notFor,chip)))));
 detail()}
function detail(){const t=T[L],c=picked;$('info').hidden=!c;if(!c)return;const row=(h,v)=>v.length?[el('dt',{},h),el('dd',{},...[v].flat())]:[],code=s=>s?s.split('`').map((x,i)=>i%2?el('code',{},x):x):[];
 const kids=[el('h3',{},tx(c.name),c.version?el('small',{},' '+c.version):''),el('p',{},tx(c.text)),c.img?el('img',{className:c.smooth?'scr sm':'scr',src:'firmware/'+tx(c.img),alt:t.scr,width:400,height:300}):'',c.link?el('a',{className:'btn p',href:c.link,target:'_top'},t.getPaid):'',el('dl',{},...row(t.boards,tx(c.boards)||fams(c).join(', ')),...row(t.after,code(tx(c.after))))];
 if(c.variants){const s=el('select',{className:'in',id:'var',disabled:busy,onchange(e){variant=+e.target.value;get(c)}},el('option',{value:-1},t.boardB+'…'),...c.variants.map((v,i)=>!chip||v.builds.some(b=>b.chipFamily===chip)?el('option',{value:i},tx(v.name)):''));s.value=variant;kids.splice(2,0,el('label',{className:'fl',htmlFor:'var'},t.board),s)}
 if(c.src&&/^https:/.test(c.src))kids.push(el('p',{className:'note'},[c.by,c.license].filter(Boolean).join(' · ')+' · ',el('a',{href:c.src,target:'_blank',rel:'noopener'},t.src)));
 $('info').replaceChildren(...kids);$('info').classList.toggle('hot',msg?.[0]==='mDone')}
async function pick(c){picked=c;variant=-1;$('erase').checked=true;await get(c);$('info').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
async function get(c){files=[];fwMiss=false;done=null;loading++;say('mGet');draw();let bad;try{await loadFw(c)}catch(x){bad=x}loading--;if(picked===c){bad?fail(bad,'eFw'):msg?.[0]==='mGet'&&say()}draw()}
async function loadFw(c){fwMiss=false;files=[];const v=variant,bs=(c.variants?c.variants[v]:c)?.builds||[],b=chip?bs.filter(b=>b.chipFamily===chip).sort((a,b)=>(b.psram===psram)-(a.psram===psram))[0]:bs.length===1?bs[0]:null;
 if(!b){fwMiss=!!chip&&bs.length>0;return}
 const got=await Promise.all(b.parts.map(async p=>{const u=/^https:/.test(p.path)?p.path:'firmware/'+p.path,r=await fetch(u);if(!r.ok)throw new Error(p.path+': '+r.status);return{name:p.path.split('/').pop(),data:new Uint8Array(await r.arrayBuffer()),at:p.offset,manual:true}}));
 if(picked!==c||variant!==v)return;
 /* układ podaje katalog; obraz ESP8266 nie ma go w nagłówku */
 files=got.map(f=>{const i=identify(f.name,f.data);return{...f,kind:f.at===0?'merged':i.kind,chip:b.chipFamily}})}
fetch('firmware/index.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{catalog=Array.isArray(d)?d:[];if(cat&&!catalog.some(c=>(c.cat||[]).includes(cat)))cat='';draw();const c=catalog.find(c=>c.id===ask.get('fw'));if(c)pick(c)}).catch(()=>{});
/* ---------- widok ---------- */
let done=null; /* postęp na plik 0–1 */
function check(){const t=T[L],stop=[],soft=[],bad=new Set();
 for(const f of files){
  if(!placed(f)){stop.push(fmt(t.wBad,f.name));continue}
  if(f.at%4096){stop.push(fmt(t.wAl,f.name));bad.add(f)}
  if(flash&&f.at+f.data.length>flash){stop.push(fmt(t.wBig,f.name));bad.add(f)}
  if(chip&&f.chip&&f.chip!==chip){stop.push(fmt(t.wChip,f.name,f.chip,chip));bad.add(f)}}
 const s=files.filter(placed).sort((a,b)=>a.at-b.at);
 /* wgrywanie kasuje całe sektory po 4 KB */
 for(let i=1;i<s.length;i++)if(Math.ceil((s[i-1].at+s[i-1].data.length)/4096)*4096>s[i].at){stop.push(fmt(t.wOv,s[i-1].name,s[i].name));bad.add(s[i])}
 if(fwMiss)stop.push(fmt(t.wFw,chip));
 if(chip!=='ESP8266'&&files.some(f=>f.kind==='app')&&!files.some(f=>f.kind==='boot'||f.kind==='merged'))soft.push(t.wApp);
 return{stop,soft,bad}}
const col=f=>`var(--k-${{merged:'app',app:'app',boot:'boot',part:'part',ota:'ota'}[f.kind]||'fs'})`;
function bar(c){const tot=flash||Math.max(4194304,...files.map(f=>(f.at||0)+f.data.length));$('map').hidden=!files.length;$('maxs').textContent=kb(tot);$('bar').style.setProperty('--mb',100/(tot/1048576)+'%');
 $('bar').replaceChildren(...files.map((f,i)=>{if(!placed(f))return'';const e=el('i',{className:c.bad.has(f)?'bad':'',title:f.name+' '+hex(f.at)});e.style.left=Math.min(99,f.at/tot*100)+'%';e.style.width=Math.min(100,f.data.length/tot*100)+'%';e.style.setProperty('--d',(done?done[i]*100:0)+'%');e.style.setProperty('--c',col(f));return e}))}
function draw(){const t=T[L],c=check();stops=c.stop.length>0;fwList();
 $('h_link').textContent=port&&chip?({0x1a86:'WCH CH34x',0x10c4:'CP210x',0x303a:t.native,0x0403:'FTDI'}[usb]||'USB'):'–';
 $('list').replaceChildren(...files.map(f=>el('div',{className:'file',style:'--c:'+col(f)},el('i'),el('div',{},el('b',{},f.name),el('span',{},[t.k[f.kind],f.chip,kb(f.data.length)].filter(Boolean).join(' · '))),
  el('input',{value:placed(f)?hex(f.at):'',ariaLabel:t.addr+' '+f.name,placeholder:'0x…',disabled:busy,spellcheck:false,onchange(e){const v=e.target.value.trim();f.manual=true;f.at=/^(0x)?[0-9a-f]+$/i.test(v)?parseInt(v,16):null;done=null;draw()}}),
  Object.assign(el('button',{className:'ib',ariaLabel:t.del+' '+f.name,disabled:busy,onclick(){files=files.filter(x=>x!==f);done=null;readdress()}}),{innerHTML:'<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>'}))));
 bar(c);$('warns').replaceChildren(...[...c.stop,...c.soft].map(x=>el('li',{},x)));
 $('alt').hidden=!(android&&canUsb&&canSer);for(const i of['files','erase','speed','baud'])$(i).disabled=busy;
 $('mon').textContent=mon?t.moff:t.mon;$('mon').setAttribute('aria-pressed',mon);$('mon').disabled=busy||!port;$('rst').disabled=busy||!mon;ready()}
/* ---------- wgrywanie ---------- */
/* Zapis po 256 KB. Gdy się przerwie, łączymy się sami jeszcze raz i idziemy dalej od ostatniej sprawdzonej części. */
const PART=262144;
const write=()=>run(async()=>{done=files.map(()=>0);if(!loader||loader.ixSpeed!==$('speed').value)await enter();
 if(check().stop.length){draw();say();return} /* po ponownym połączeniu mogła się okazać inna płytka */
 const list=files.flatMap((f,k)=>Array.from({length:Math.ceil(f.data.length/PART)},(_,n)=>({k,at:f.at+n*PART,off:n*PART,data:f.data.subarray(n*PART,(n+1)*PART)}))),total=files.reduce((s,f)=>s+f.data.length,0);
 let n=0,er=$('erase').checked,tries=3;
 const show=(p,part)=>{done[p.k]=(p.off+p.data.length*part)/files[p.k].data.length;const v=Math.floor(files.reduce((s,f,j)=>s+f.data.length*done[j],0)/total*100)+'%';$('pct').textContent=v;$('prg').style.setProperty('--w',v);$('bar').children[p.k]?.style.setProperty('--d',done[p.k]*100+'%')};
 const race=w=>Promise.race([new Promise((_,no)=>cut=no),w]);
 while(n<list.length)try{
  if(!loader)await enter();tr.setDeviceLostCallback(()=>cut?.(new Error('device lost')));say(er?'mEr':'mWr');
  if(er){await race(loader.eraseFlash());er=false;say('mWr')}
  for(;n<list.length;n++){const p=list[n];await race(loader.writeFlash({fileArray:[{data:p.data,address:p.at}],flashMode:'keep',flashFreq:'keep',flashSize:'keep',eraseAll:false,compress:true,reportProgress:(_,w,all)=>show(p,w/all)}));tries=3}
 }catch(e){if(!tries--)throw e;cut=null;out((e&&e.message||e)+'\n'+T[L].retry+'\n','e');say('mConn');
  const id=port.getInfo();await drop();await wait(1000);if(id.usbVendorId===0x303a)port=await back(id)}finally{cut=null}
 await boot();say('mDone');if(picked?.after)out('\n'+tx(picked.after).replace(/`/g,'')+'\n','n');detail();
 try{await monitor();hush()}catch(e){console.warn(e)}},'eWr');
/* cisza po wgraniu: podpowiedź zamiast pustej konsoli */
let heard=0;const hush=()=>{const n=heard,t=tr;setTimeout(()=>{if(tr===t&&heard===n){out('\n'+T[L].quiet+'\n','n')}},9000)};
/* ---------- podgląd ---------- */
async function monitor(){await drop();const t=new Transport(port,false);tr=t;await t.connect(+$('baud').value);
 if(t!==tr)return;mon=true;const dec=new TextDecoder();out('\n');
 t.rawRead(v=>{heard++;out(dec.decode(v,{stream:true}))},()=>!mon||tr!==t).finally(()=>{if(tr===t&&mon){mon=false;draw()}})}
const pulse=async()=>{await tr.setSignals(false,true);await wait(120);await tr.setSignals(false,false)};
$('mon').onclick=()=>run(async()=>{if(mon){await drop();return}
 if(loader)await boot();say();await monitor()},'eLost');
$('rst').onclick=()=>run(pulse,'eLost');
$('baud').onchange=()=>{if(mon)run(monitor,'eLost')};
$('clr').onclick=()=>{$('log').textContent='';q=[];line=null};
$('copy').onclick=()=>navigator.clipboard.writeText($('log').textContent).then(()=>IX.toast(T[L].copied),()=>{});
$('sendf').onsubmit=async e=>{e.preventDefault();if(!mon||!$('send').value)return;const w=tr.device.writable.getWriter();try{await w.write(new TextEncoder().encode($('send').value+'\n'));$('send').value=''}catch(x){fail(x,'eLost')}finally{w.releaseLock()}};
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
texts();
