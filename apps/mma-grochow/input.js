'use strict';
// Sterowanie: dwóch graczy, klawiatura, pady i wibracje. Dotyk i klawisze jednego gracza obsługuje game.js.
const newCtl=i=>({i,keys:new Set(),pad:new Set(),pending:null,taps:{k:'',t:0},dev:'key',gp:null});
const ctls=[newCtl(0),newCtl(1)],keys=ctls[0].keys,pointers=new Map();
const duo=()=>mode===6||mode===7,local2=()=>mode===6;
const held=(k,c=ctls[0])=>c.net?k==='b'&&c.net.b:c.keys.has(k)||c.pad.has(k)||!c.i&&[...pointers.values()].includes(k);
const vertical=(c=ctls[0])=>c.net?c.net.v:Math.sign((c.i?0:sy)+(held('s',c)?1:0)-(held('w',c)?1:0));
// Dodatnia wartość to zawsze „do rywala”. Drugi gracz stoi po prawej, więc jego strony są odwrócone.
const horizontal=(c=ctls[0])=>c.net?c.net.h:clamp((c.i?0:sx)+Number(held('d',c))-Number(held('a',c)),-1,1)*(c.i?-1:1);
const busy=c=>c.net?c.net.y:c.keys.size>0||c.pad.size>0||!c.i&&(pointers.size>0||stickId!==null);
const ctlOf=f=>f===P?ctls[0]:duo()?ctls[1]:null;

// Dwóch graczy na jednej klawiaturze. Położenie klawisza (e.code), więc układ QWERTZ niczego nie zmienia.
const DUO={KeyW:'0w',KeyA:'0a',KeyS:'0s',KeyD:'0d',KeyF:'0j',KeyG:'0k',KeyH:'0l',KeyT:'0z',KeyR:'0f',KeyQ:'0n',KeyE:'0v',Space:'0b',KeyX:'0o',KeyC:'0m',KeyV:'0t',
 ArrowUp:'1w',ArrowLeft:'1a',ArrowDown:'1s',ArrowRight:'1d',KeyJ:'1j',KeyK:'1k',KeyL:'1l',KeyU:'1z',KeyI:'1f',KeyO:'1n',KeyP:'1v',KeyM:'1b',Comma:'1o',Period:'1m',
 Numpad1:'1j',Numpad2:'1k',Numpad3:'1l',Numpad4:'1f',Numpad5:'1z',Numpad6:'1n',Numpad7:'1o',Numpad8:'1v',Numpad9:'1m',Numpad0:'1b'};
const DUOKEYS=[['WASD','F','G','H','R','T','Q','E','SPACE'],['← ↑ ↓ →','J','K','L','I','U','O','P','M']],PADKEYS=['Stick','X','Y','B','RT','LT','LB','A','RB'],
 DUOWHAT=['Ruch|Bewegen|Move','Cios|Schlag|Punch','Kop|Kick|Kick','Chwyt|Griff|Grapple','Przedmiot|Gegenstand|Item','Specjalny|Spezial|Special','Unik|Ausweichen|Dodge','Skok|Sprung|Jump','Garda|Block|Guard'];
// Napis na podpowiedzi „weź / złap”
const itemKey=f=>{let c=ctlOf(f)||ctls[0];return c.dev==='pad'?'RT':local2()?(c.i?'I':'R'):'F'};

// ---------- PADY ----------
// Układ standardowy: A skok, B chwyt, X cios, Y kop, LB unik, RB garda, LT specjalny, RT przedmiot, Back prowokacja, Start pauza, L3 faul, R3 obrót
const PADMAP=['v','l','j','k','n','b','z','f','t','+','m','o','w','s','a','d'];
let padOrder=[],padWas={},padMenu=false,lastFocus='',viewAt=0;
function padsNow(){try{return [...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>9)}catch{return []}}
function padState(p,was){
 let s=new Set();p.buttons.forEach((b,i)=>{if(PADMAP[i]&&(b.pressed||b.value>.45))s.add(PADMAP[i])});
 let ax=(v,neg,pos)=>{if(v<-(was.has(neg)?.35:.5))s.add(neg);if(v>(was.has(pos)?.35:.5))s.add(pos)};ax(p.axes[0]||0,'a','d');ax(p.axes[1]||0,'w','s');return s
}
function pollPads(){
 let list=padsNow(),seen=list.map(p=>p.index),old=padOrder.length;
 padOrder=padOrder.filter(i=>seen.includes(i));if(padOrder.length<old)padChanged(false);
 let edges=[];
 for(let p of list){let was=padWas[p.index]||new Set(),s=padState(p,was);padWas[p.index]=s;
  if(s.size&&!padOrder.includes(p.index)){padOrder.push(p.index);padChanged(true)}
  for(let k of s)if(!was.has(k))edges.push([p.index,k])}
 // jeden gracz: każdy pad steruje nim; dwóch graczy: pierwszy pad to gracz 1, a jedyny pad przejmuje gracz 2
 let own=local2()?(padOrder.length>1?[[padOrder[0]],[padOrder[1]]]:[[],padOrder.slice()]):[padOrder.slice(),[]];
 ctls.forEach((c,n)=>{c.pad=new Set(own[n].flatMap(i=>[...padWas[i]||[]]));c.gp=list.find(p=>p.index===own[n][0])||null});
 edges.sort((a,b)=>'wasd'.includes(b[1])-'wasd'.includes(a[1]));
 for(let [i,k] of edges){let c=ctls[own[1].includes(i)?1:0];
  if(view==='match'){c.dev='pad';if(!local2())box.dataset.pad='1';c.gp=list.find(p=>p.index===i);if(k==='+')act('pause');else press(k,c)}
  else padMenuKey(k)}
}
function padChanged(on){
 toasts.push(T(on?'Pad podłączony|Gamepad verbunden|Gamepad connected':'Pad odłączony|Gamepad getrennt|Gamepad disconnected'));
 if(!on){box.dataset.pad='';if(view==='match')act('pause')}if(view==='duo')show('duo')
}
// Menu na padzie: krzyżak przesuwa zaznaczenie, A wybiera, B wraca, Start to główny przycisk
function padMenuKey(k){
 padMenu=true;initSound();
 if('wasd'.includes(k)){navMove(k);return}
 if(performance.now()-viewAt<450)return; // żeby przycisk z walki nie wybrał czegoś na nowym ekranie
 if(k==='v'){let e=focused();if(e)e.click()}
 else if(k==='+')(view==='pause'?ui.querySelector('[data-a=resume]'):ui.querySelector('.hot'))?.click();
 else if(k==='l'){if(view==='offer'||view==='finale')act('skip');else if(['pause','help','pick','rival','goals','locker','duo','career','grow','boxes','loot','own','face','net','two'].includes(view))act('back')}
}
const focused=()=>ui.querySelector('[data-a].pf');
function setFocus(e){ui.querySelectorAll('.pf').forEach(x=>x.classList.remove('pf'));if(e){e.classList.add('pf');lastFocus=e.dataset.a}}
function padFocus(){if(padMenu)setFocus(ui.querySelector('[data-a="'+lastFocus+'"]')||ui.querySelector('.hot')||ui.querySelector('[data-a]'))}
function navMove(k){
 let cur=focused();if(!cur){padFocus();return}
 let r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=k==='d'?1:k==='a'?-1:0,dy=k==='s'?1:k==='w'?-1:0,best=null,bs=1e9;
 for(let e of ui.querySelectorAll('[data-a]')){if(e===cur)continue;let q=e.getBoundingClientRect();if(!q.width)continue;
  let x=q.left+q.width/2-cx,y=q.top+q.height/2-cy,al=x*dx+y*dy,ac=Math.abs(x*dy)+Math.abs(y*dx);if(al<6)continue;let s=al+ac*2.2;if(s<bs){bs=s;best=e}}
 if(best){setFocus(best);fx(420,520,.05,.08)}
}

// ---------- WIBRACJE ----------
let vibe=true;try{vibe=localStorage.getItem('ix-grochow-vibe')!=='off'}catch{}
const canVibe=()=>ctls.some(c=>c.gp?.vibrationActuator)||typeof navigator!=='undefined'&&!!navigator.vibrate&&typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
// t: 0 lekki, 1 średni, 2 ciężki, 3 nokaut
function rumble(f,t,k=1){
 if(recOn()&&f===Q)rec.push(['v',t,k]);let c=ctlOf(f);if(c?.net)return;if(!vibe||!c||view!=='match')return;
 if(c.dev==='pad'){try{c.gp?.vibrationActuator?.playEffect?.('dual-rumble',{duration:[50,90,170,420][t],strongMagnitude:[.15,.4,.9,1][t]*k,weakMagnitude:[.35,.5,.7,1][t]*k})?.catch?.(()=>{})}catch{}}
 else if(c.dev==='touch'){try{navigator.vibrate?.(t===3?[70,40,120]:Math.round([10,20,45][t]*k))}catch{}}
}
