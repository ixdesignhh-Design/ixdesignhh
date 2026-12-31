'use strict';
// Rozwój zawodnika: doświadczenie, cechy, moce i skrzynki. Zapisuje się razem z portfelem (META), więc stare postępy zostają.
meta.grow=meta.grow||{};meta.power=meta.power||{};meta.box=Array.isArray(meta.box)&&meta.box.length===3?meta.box:[1,0,0];meta.streak=meta.streak||0;meta.belts=meta.belts||{};
const MAXLV=20,MAXTRAIT=8,RESET=300,SLOTLV=[3,8];
const growOf=i=>{let g=meta.grow[i]||(meta.grow[i]={xp:0,lv:1,pts:0,t:[0,0,0,0,0],on:[]});return g};
const needXp=l=>80+40*(l-1);
const TRAITS=[['Siła|Kraft|Strength','+1,5% obrażeń|+1,5 % Schaden|+1.5% damage'],['Twardość|Härte|Toughness','−1,5% otrzymanych obrażeń|−1,5 % erlittener Schaden|−1.5% damage taken'],['Kondycja|Ausdauer|Stamina','+5% odnowy kondycji|+5 % Erholung|+5% recovery'],['Szybkość|Tempo|Speed','+1,5% szybkości ruchu|+1,5 % Lauftempo|+1.5% movement speed'],['Widowisko|Show|Showmanship','+5% paska specjalnego|+5 % Spezial|+5% special meter']];
// Moce: v to siła przy 1, 2 i 3 gwiazdkach, w opisie wstawiana za #
const POWERS=[
 {k:'volt',v:[3,5,7],n:'Prąd w pięściach|Strom in den Fäusten|Live wire',s:'Co 4. trafienie w serii: +# obrażeń|Jeder 4. Treffer der Serie: +# Schaden|Every 4th hit in a string: +# damage',i:'M13 2L5 14h6l-1 8 9-13h-6z'},
 {k:'last',v:[6,11,16],n:'Druga szansa|Zweite Chance|Second chance',s:'Raz na walkę: zamiast nokautu zostaje # zdrowia|Einmal pro Kampf: statt K. o. bleiben # Leben|Once per fight: survive a KO with # health',i:'M12 21C4 15 3 11 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-1 7-9 13z'},
 {k:'soup',v:[7,11,15],n:'Rosół babci|Omas Suppe|Granny’s soup',s:'Raz na walkę, poniżej 30 zdrowia: leczy #|Einmal pro Kampf, unter 30 Leben: heilt #|Once per fight, below 30 health: heals #',i:'M3 11h18c0 6-4 9-9 9s-9-3-9-9zM8 7c-1-2 1-2 0-4M12 7c-1-2 1-2 0-4M16 7c-1-2 1-2 0-4'},
 {k:'warm',v:[20,35,50],n:'Rozgrzewka|Aufgewärmt|Warmed up',s:'+# do paska specjalnego na start|+# Spezial zum Start|+# special at the start',i:'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-9z'},
 {k:'riposte',v:[4,7,10],n:'Ostra kontra|Harter Konter|Sharp parry',s:'Udana kontra zabiera rywalowi #|Ein Konter kostet den Gegner #|A parry deals # damage',i:'M4 4l12 12M16 12l-4 4M18 20l2-2M20 4L8 16M8 12l4 4M6 20l-2-2'},
 {k:'arm',v:[20,35,50],n:'Ręka miotacza|Werferarm|Pitcher’s arm',s:'Rzuty mocniejsze o #%, na start talerz w dłoni|Würfe +# %, Start mit Teller in der Hand|Throws +#%, start with a plate in hand',i:'M12 4a8 8 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M2 12h2M20 12h2'},
 {k:'rage',v:[10,15,20],n:'Furia|Wut|Rage',s:'Poniżej 35 zdrowia: +#% obrażeń|Unter 35 Leben: +# % Schaden|Below 35 health: +#% damage',i:'M4 6l6 3M20 6l-6 3M7 11h1M16 11h1M6 19c2-4 10-4 12 0z'},
 {k:'spike',v:[1,2,3],n:'Kolczasta garda|Stachelblock|Spiked guard',s:'Cios w gardę zabiera bijącemu #|Schläge in den Block kosten den Angreifer #|Hitting your guard costs the attacker #',i:'M12 2l3 5 6-1-2 6 3 5-6 1-4 4-4-4-6-1 3-5-2-6 6 1z'}];
const powerText=(p,l)=>T(p.s).replace('#',p.v[Math.max(0,l-1)]);
const starsOf=l=>'★'.repeat(l)+'☆'.repeat(3-l);

// ---------- WALKA ----------
// Rywale też nabierają doświadczenia, więc rozwój pomaga, ale nie wygrywa sam.
const rivalUp=()=>duo()||mode===5?0:(growOf(hero).lv-1)*.009;
const neutral=()=>({pow:1,def:1,st:1,fast:1,met:1,p:{},used:{}});let gr=neutral();
function growStart(){
 gr=neutral();if(duo())return;let g=growOf(hero),t=g.t;
 gr.pow=1+t[0]*.015;gr.def=1-t[1]*.015;gr.st=1+t[2]*.05;gr.fast=1+t[3]*.015;gr.met=1+t[4]*.05;
 g.on.slice(0,slotsOf(g)).forEach(k=>{let p=POWERS.find(p=>p.k===k),l=meta.power[k];if(p&&l)gr.p[k]=p.v[l-1]});
 if(gr.p.warm)P.meter=Math.min(100,P.meter+gr.p.warm);if(gr.p.arm){P.item=3;P.uses=1}
}
const slotsOf=g=>SLOTLV.filter(l=>g.lv>=l).length;
function growHit(f,b,dmg,blocked,thrown){
 if(f===P){dmg*=gr.pow;if(thrown&&gr.p.arm)dmg*=1+gr.p.arm/100;if(gr.p.rage&&P.hp<35)dmg*=1+gr.p.rage/100;
  if(gr.p.volt&&!blocked&&f.combo>0&&f.combo%4===0){dmg+=gr.p.volt;let c=b.anim.pts.chest;world.fx.puff(c,16,['#7fe9ff','#ffffff','#ffe04a'],3.4,2.4,.035,.5);world.fx.ring(c,1.1,false,'#7fe9ff');fx(1900,240,.16,.22);b.hurt+=.08}
 }else{dmg*=gr.def;if(blocked&&gr.p.spike)f.hp=Math.max(Math.min(1,f.hp),f.hp-gr.p.spike)}
 return dmg
}
// po odjęciu zdrowia: druga szansa i rosół
function growSave(b){
 if(b!==P||duo())return;
 if(!P.hp&&gr.p.last&&!gr.used.last){gr.used.last=1;P.hp=gr.p.last;P.inv=.8;slow=.35;slowRate=.35;msg(T(POWERS[1].n).toUpperCase()+'!',1.4);world.fx.ring(V3(P.x,1,P.z),1.8,false,'#ff5a6a');fx(220,880,.5,.35)}
 else if(P.hp>0&&P.hp<30&&gr.p.soup&&!gr.used.soup){gr.used.soup=1;P.hp=Math.min(100,P.hp+gr.p.soup);msg(T(POWERS[2].n)+' +'+gr.p.soup,1.3);world.fx.ring(V3(P.x,1,P.z),1.5,false,'#8cf29a');fx(520,980,.3,.25)}
}

// ---------- DOŚWIADCZENIE ----------
let gain=null;
function gainXp(i,v){
 let g=growOf(i),up=0;if(g.lv<MAXLV)g.xp+=v;
 while(g.lv<MAXLV&&g.xp>=needXp(g.lv)){g.xp-=needXp(g.lv);g.lv++;g.pts++;up++;if(g.lv%5===0)giveBox(g.lv===MAXLV?2:1);if(SLOTLV.includes(g.lv))toasts.push(T('Nowe miejsce na moc!|Neuer Platz für eine Kraft!|New power slot!'))}
 if(g.lv>=MAXLV)g.xp=0;if(up)toasts.push('▲ '+nm(i)+' · '+T('poziom|Stufe|level')+' '+g.lv);return up
}
function giveBox(t){meta.box[t]++;if(gain)gain.box.push(t);toasts.push(T(BOXES[t].n)+' +1')}
function growFinish(){
 gain=null;if(duo()||mode===5)return;let win=outcome===1,g=growOf(hero),v=win?(mode===4?30+stage*5:60+level*25+stage*8+(how==='K.O.'?15:0)):15+Math.min(15,P.hits);
 gain={xp:g.lv<MAXLV?v:0,up:0,box:[]};gain.up=gainXp(hero,v);
 if(win){if(++meta.streak>=3){meta.streak=0;giveBox(0)}
  if(stage===opponents.length-1&&mode===1)giveBox(1);if(stage===opponents.length-1&&mode===3){giveBox(2);meta.belts[hero]=(meta.belts[hero]||0)+1}}
 keep()
}

// ---------- SKRZYNKI ----------
// Tylko za złote z gry. Szanse są pokazane na ekranie i dokładnie takie, jak tutaj.
const BOXES=[
 {n:'Drewniana skrzynka|Holzkiste|Wooden crate',c:300,col:['#b8763a','#8a4d2a','#5b301d'],num:2,cash:[60,140],xp:60,odds:{cash:50,xp:30,power:20,skin:0}},
 {n:'Srebrna skrzynka|Silberkiste|Silver crate',c:800,col:['#c6d2dc','#8496a6','#4c5c6c'],num:3,cash:[120,280],xp:140,odds:{cash:35,xp:25,power:35,skin:5},sure:1},
 {n:'Złota skrzynka|Goldkiste|Golden crate',c:1800,col:['#ffd23a','#d69a12','#8a5a08'],num:4,cash:[250,550],xp:280,odds:{cash:25,xp:25,power:38,skin:12},sure:1}];
const PRIZE={cash:'Złote|Geld|Cash',xp:'Doświadczenie|Erfahrung|Experience',power:'Moc|Kraft|Power',skin:'Strój|Outfit|Outfit'};
let loot=[],lootBox=0;
function roll(t,force){
 let B=BOXES[t],r=Math.random()*100,k=force||'cash';if(!force)for(let q in B.odds){if(r<B.odds[q]){k=q;break}r-=B.odds[q]}
 if(k==='power'){let p=POWERS[Math.floor(Math.random()*POWERS.length)],l=meta.power[p.k]||0;if(l>=3){meta.cash+=200;return {k:'cash',v:200,note:T(p.n)+' ★★★'}}meta.power[p.k]=l+1;return {k,p,l:l+1}}
 if(k==='skin'){let own=meta.owned[hero]||(meta.owned[hero]=[0]),free=[1,2,3].filter(i=>!own.includes(i));if(!free.length){meta.cash+=400;return {k:'cash',v:400}}let i=free[Math.floor(Math.random()*free.length)];own.push(i);return {k,i}}
 if(k==='xp'&&growOf(hero).lv<MAXLV){gainXp(hero,B.xp);return {k,v:B.xp}}
 let v=Math.round((B.cash[0]+Math.random()*(B.cash[1]-B.cash[0]))/10)*10;meta.cash+=v;return {k:'cash',v}
}
function openBox(t){
 let B=BOXES[t];if(!meta.box[t]){if(meta.cash<B.c){toasts.push(T('Brakuje|Es fehlen|You need')+' '+(B.c-meta.cash)+' zł'+T('| |  more'));return false}meta.cash-=B.c}else meta.box[t]--;
 gain=null;lootBox=t;loot=[];for(let i=0;i<B.num;i++)loot.push(roll(t,B.sure&&i===0?'power':null));keep();return true
}

// ---------- EKRANY ----------
const pic=(d,c='')=>'<svg class="'+c+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
function crateArt(t){let [a,b,c]=BOXES[t].col;return '<svg class="crate" aria-hidden="true" viewBox="0 0 120 100"><g stroke="#100e12" stroke-width="5" stroke-linejoin="round"><path fill="'+b+'" d="M12 42h96v50H12z"/><path fill="'+c+'" d="M12 60h96v12H12z"/><path class="lid" fill="'+a+'" d="M8 42L18 14h84l10 28z"/><path fill="'+c+'" d="M24 42h12v50H24zM84 42h12v50H84z"/><path fill="#ffcf00" d="M50 36h20v24H50z"/><path d="M60 44v8"/></g></svg>'}
const xpBar=g=>'<div class="xp"><i style="width:'+(g.lv>=MAXLV?100:Math.round(100*g.xp/needXp(g.lv)))+'%"></i><span>'+T('Poziom|Stufe|Level')+' '+g.lv+(g.lv>=MAXLV?' · MAX':' · '+g.xp+'/'+needXp(g.lv)+' XP')+'</span></div>';
const boxCount=()=>meta.box[0]+meta.box[1]+meta.box[2];
const badge=n=>n?'<em class="badge">'+n+'</em>':'';
let growFrom='home';
function growView(){
 let g=growOf(hero),slots=slotsOf(g),belts=meta.belts[hero]||0,spent=g.t.reduce((a,b)=>a+b,0);
 return '<h1>'+T(growText)+' · '+nm(hero)+'</h1><div class="grow"><div class="who"><div class="swap">'+icon('heroprev','Poprzedni|Vorige|Previous','left')+profile(hero)+icon('heronext','Następny|Nächste|Next','right')+'</div>'+xpBar(g)+(belts?'<p class="gold">'+T('Pasy mistrza|Meistergürtel|Title belts')+': '+belts+'</p>':'')+'</div>'+
 '<div class="traits"><b class="cap">'+T('Punkty do rozdania|Freie Punkte|Points to spend')+': '+g.pts+'</b>'+TRAITS.map(([n,s],i)=>'<div><span>'+T(n)+'<small>'+T(s)+'</small></span><i>'+[...Array(MAXTRAIT)].map((_,q)=>'<u class="'+(q<g.t[i]?'on':'')+'"></u>').join('')+'</i><button data-a="trait'+i+'" aria-label="'+T(n)+' +1" '+(g.pts&&g.t[i]<MAXTRAIT?'':'disabled')+'>+</button></div>').join('')+(spent?btn('respec','Rozdaj od nowa · 300 zł|Neu verteilen · 300 zł|Reset points · 300 zł','chip'):'')+'</div>'+
 '<div class="powers"><b class="cap">'+T('Moce|Kräfte|Powers')+' '+g.on.length+'/'+slots+(slots<2?' <small>'+T('kolejne miejsce: poziom|nächster Platz: Stufe|next slot: level')+' '+SLOTLV[slots]+'</small>':'')+'</b>'+POWERS.map((p,i)=>{let l=meta.power[p.k]||0,on=g.on.includes(p.k);return '<button data-a="power'+i+'" class="'+(l?on?'on':'':'locked')+'" aria-pressed="'+on+'">'+pic(p.i)+'<span>'+T(p.n)+' <em>'+(l?starsOf(l):T('w skrzynkach|in Kisten|in crates'))+'</em><small>'+powerText(p,l)+'</small></span></button>'}).join('')+'</div></div>'
}
function boxView(){
 return '<h1>'+T(boxText)+' · '+meta.cash+' zł</h1><div class="crates">'+BOXES.map((B,t)=>'<div>'+crateArt(t)+badge(meta.box[t])+'<b>'+T(B.n)+'</b><small>'+B.num+'× · '+Object.keys(B.odds).filter(k=>B.odds[k]).map(k=>T(PRIZE[k])+' '+B.odds[k]+'%').join(' · ')+(B.sure?'<br>'+T('W tym zawsze 1 moc|Davon immer 1 Kraft|Always includes 1 power'):'')+'</small>'+btn('open'+t,meta.box[t]?'Otwórz|Öffnen|Open':['Kup|Kaufen|Buy','Kup|Kaufen|Buy','Kup|Kaufen|Buy'][t],'btn '+(meta.box[t]?'hot':meta.cash<B.c?'poor':''))+(meta.box[t]?'':'<i>'+B.c+' zł</i>')+'</div>').join('')+'</div><p class="hint">'+T('Drewniana co 3 wygrane, srebrna za turniej i co 5 poziomów, złota za sezon kariery. Doświadczenie i strój dostaje|Holz alle 3 Siege, Silber für das Turnier und alle 5 Stufen, Gold für eine Karriere-Saison. Erfahrung und Outfit gehen an|Wooden every 3 wins, silver for the tournament and every 5 levels, gold for a career season. Experience and outfits go to')+': '+nm(hero)+'.</p>'
}
function lootView(){
 return '<h1>'+T(BOXES[lootBox].n)+'</h1><div class="burst">'+crateArt(lootBox)+'</div><div class="loot">'+loot.map((r,i)=>'<div class="'+r.k+'" style="--d:'+(.55+i*.28)+'s">'+(r.k==='power'?pic(r.p.i)+'<b>'+T(r.p.n)+'</b><em>'+starsOf(r.l)+'</em><small>'+powerText(r.p,r.l)+'</small>':r.k==='skin'?'<s style="--s:'+skins[r.i].cloth+';--g:'+skins[r.i].glove+'"></s><b>'+T(SKIN[r.i][0])+'</b><small>'+T(PRIZE.skin)+' · '+nm(hero)+'</small>':'<strong>+'+r.v+'</strong><b>'+(r.k==='xp'?'XP':'zł')+'</b><small>'+(r.k==='xp'?nm(hero):r.note||T(PRIZE.cash))+'</small>')+'</div>').join('')+'</div><div class="row">'+btn('boxes',boxText,'btn hot')+btn('grow',growText)+'</div>'
}
const growText='Rozwój|Aufbau|Build-up',boxText='Skrzynki|Kisten|Crates';
function gainView(){if(!gain)return '';let g=growOf(hero);return '<div class="gain">'+xpBar(g)+'<p>'+(gain.xp?'+'+gain.xp+' XP':'')+(gain.up?' · ▲ '+T('nowy poziom!|neue Stufe!|level up!'):'')+gain.box.map(t=>' · '+T(BOXES[t].n)).join('')+'</p></div>'}
function growAct(a){
 let g=growOf(hero);
 if(a==='heroprev'||a==='heronext'){hero=(hero+(a==='heronext'?1:names.length-1))%names.length;show('grow')}
 else if(a.startsWith('trait')){let i=+a.slice(5);if(g.pts>0&&g.t[i]<MAXTRAIT){g.pts--;g.t[i]++;fx(420,840,.14,.2);keep()}show('grow')}
 else if(a==='respec'){if(meta.cash<RESET)toasts.push(T('Brakuje|Es fehlen|You need')+' '+(RESET-meta.cash)+' zł'+T('| |  more'));else{meta.cash-=RESET;g.pts+=g.t.reduce((x,y)=>x+y,0);g.t=[0,0,0,0,0];keep()}show('grow')}
 else if(a.startsWith('power')){let k=POWERS[+a.slice(5)].k,n=slotsOf(g);
  if(!meta.power[k])toasts.push(T('Tę moc znajdziesz w skrzynkach|Diese Kraft steckt in Kisten|Find this power in crates'));
  else if(g.on.includes(k))g.on=g.on.filter(x=>x!==k);else if(!n)toasts.push(T('Pierwsza moc od poziomu|Erste Kraft ab Stufe|First power at level')+' '+SLOTLV[0]);else{g.on.push(k);if(g.on.length>n)g.on.shift();fx(300,900,.2,.25)}keep();show('grow')}
 else if(a.startsWith('open')){if(openBox(+a.slice(4))){show('loot');fx(0,1500,.2,.7,.3);fx(240,70,.15,.5,.3);gong()}else show('boxes')}
}
