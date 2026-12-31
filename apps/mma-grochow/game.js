'use strict';
const ui=document.querySelector('#ui'), ring=document.querySelector('#ring'),box=document.querySelector('#box');
let lang=0,sound=true,record=[0,0,0],level=1;
try{let n=['pl','de','en'].indexOf((navigator.language||'').slice(0,2));lang=n<0?2:n}catch{}
try{[lang,sound,record,level]=JSON.parse(localStorage.getItem('ix-grochow-1'))||[lang,true,record,1]}catch{}
try{let n=['pl','de','en'].indexOf(new URLSearchParams(location.search).get('lang'));if(n>=0)lang=n}catch{} // ?lang=pl|de|en ze strony ma pierwszeństwo
function save(){try{localStorage.setItem('ix-grochow-1',JSON.stringify([lang,sound,record,level]))}catch{}}
const L=()=>['pl','de','en'][lang],T=s=>{let r=s.split('|')[lang]||s.split('|')[0];if(rec){recT.push([r,s]);if(recT.length>8)recT.shift()}return r};
let commentary=true;
try{commentary=localStorage.getItem('ix-grochow-voice')!=='off'}catch{}
let ctx,master,voice=new Audio(),voiced=-10,noise;
function initSound(){
 if(!window.AudioContext)return;
 if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});master=ctx.createGain();master.connect(ctx.destination);master.gain.value=sound?.52:0;
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let v=noise.getChannelData(0);for(let n=0;n<v.length;n++)v[n]=Math.random()*2-1}
 if(ctx.state==='suspended')ctx.resume()
}
function fx(f,end,h,vol=.3,delay=0){
 if(recOn())rec.push(['f',r3(f),r3(end),r3(h),r3(vol),r3(delay)]);
 if(!ctx||!sound)return;
 let t=ctx.currentTime+delay,b=ctx.createGain(),a;
 if(f){a=ctx.createOscillator();a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+h)}
 else{a=ctx.createBufferSource();a.buffer=noise;let z=ctx.createBiquadFilter();z.type='lowpass';z.frequency.value=end;a.connect(z);z.connect(b)}
 if(f)a.connect(b);b.connect(master);b.gain.setValueAtTime(.0001,t);b.gain.exponentialRampToValueAtTime(vol,t+.008);b.gain.exponentialRampToValueAtTime(.0001,t+h);a.start(t);a.stop(t+h)
}
function say(n,force=false){if(recOn())rec.push(['y',n,force]);if(!commentary||!sound||!ctx||(!force&&(!voice.paused||ctx.currentTime-voiced<3)))return;voiced=ctx.currentTime;voice.src='audio/'+L()+'/'+n+'.mp3';voice.volume=.91;voice.play().catch(()=>{})}
function gong(){[660,970,1340,1890].forEach((f,i)=>fx(f,f*.98,1.3,.24/(1+i)));fx(0,2000,1.8,.24)}
const symbols={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1 -6 0ZM5 11a7 7 0 0 0 14 0M12 19v3M8 22h8',mutemic:'M9 5a3 3 0 0 1 6 0v5M9 10v2a3 3 0 0 0 5 2M5 11a7 7 0 0 0 12 5M12 19v3M4 3l16 17',on:'M3 9h4l5 -5v16l-5 -5H3z M16 8q4 4 0 8M19 4q8 8 0 16',off:'M3 9h4l5 -5v16l-5 -5H3z M16 9l6 6M16 15l6 -6',full:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',pause:'M8 5v14M16 5v14',cup:'M6 4h12v5q0 7 -6 7t-6 -7z M6 6H2q0 7 6 7M18 6h4q0 7 -6 7M12 16v4M8 21h8',left:'M15 5l-7 7 7 7',right:'M9 5l7 7 -7 7',fist:'M4 14L2 8l5 -3 4 -1 5 -1 4 2 2 6 -4 5 1 4 -12 1 -1 -5 -2 -2ZM7 5l1 5M11 4l1 5M16 4l1 5M6 16l12 -1M3 10l7 -1 1 3 -4 2'};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[k]+'"/></svg>';
const btn=(a,s,cl='btn',icon='')=>'<button class="'+cl+'" data-a="'+a+'">'+(icon?svg(icon):'')+T(s)+'</button>';
const icon=(a,s,k)=>'<button class="icon '+a+'" aria-label="'+T(s)+'" data-a="'+a+'">'+svg(k)+'</button>';
const back='Wstecz|Zurück|Back',menuText='Menu główne|Hauptmenü|Main menu',helpText='Jak grać?|Spielhilfe|How to play',quick='Szybka walka|Schnellkampf|Quick fight',tour='Turniej|Turnier|Tournament';
function topbar(home=false){return '<div class="bar">'+(home?'<div class="brand"><b>iX</b> DESIGN</div><div class="purse">'+T(RANKS[rank()][1])+' · '+meta.cash+' zł</div>':btn('back',back,'back'))+'<div class="tools">'+'<div class="langs" role="group" aria-label="Język · Sprache · Language">'+['PL','DE','EN'].map((s,i)=>'<button data-a="lang'+i+'" class="'+(lang===i?'sel':'')+'" aria-pressed="'+(lang===i)+'">'+s+'</button>').join('')+'</div>'+icon('mic',commentary?'Wycisz lektora|Sprecher aus|Mute announcer':'Włącz lektora|Sprecher ein|Enable announcer',commentary?'mic':'mutemic')+icon('sound',sound?'Wycisz|Stumm|Mute':'Włącz dźwięk|Ton an|Unmute',sound?'on':'off')+(document.fullscreenEnabled?icon('full','Pełny ekran|Vollbild|Full screen','full'):'')+'</div></div>'}
let faces=[],liveBio=[],view='home',mode=0,hero=0,enemy=1,stage=0,opponents=[],paused=false;
let names=['Iskra|Funke|Spark','Hydraulik|Klempner|Plumber','Kanarek|Kontrolleur|Inspector'],profiles=['Elektryk • szybkie pięści|Elektriker • schnelle Fäuste|Electrician • fast hands','Fachowiec • obalenia|Klempner • Würfe|Plumber • takedowns','Kontroler • kopnięcia|Kontrolleur • Kicks|Ticket inspector • kicks'];
let jokes=['„Ja tylko na chwilę. Mam licznik do zdjęcia.”|„Bin gleich weg. Muss noch ’nen Zähler abmontieren.“|“Make it quick. I’ve got a meter to pull.”','„Dojazd gratis. Za wyjście policzę.”|„Anfahrt gratis. Rückweg kostet extra.“|“Free call-out. Getting out costs extra.”','„Bileciki do kontroli. Zęby też.”|„Fahrscheine und Zähne vorzeigen.“|“Tickets, please. Teeth, too.”'];
names.push('Żmija|Viper|Viper','Żelazo|Eisen|Iron','Bosman|Bootsmann|Bosun','Rakieta|Rakete|Rocket','Prezes|Boss|Boss','Babcia|Oma|Granny','Patelnia|Pfanne|Skillet','Decybel|Dezibel|Decibel','Robot X|Robot X|Robot X')
profiles.push('Muay thai • wysokie kopnięcia|Muay Thai • hohe Kicks|Muay Thai • high kicks','Bokser • podbródkowe|Boxer • Aufwärtshaken|Boxer • uppercuts','Zapaśnik • mocna garda|Ringer • starke Deckung|Wrestler • strong guard','Kurierka • niskie kopnięcia|Kurierin • Lowkicks|Courier • low kicks','Ochroniarz • ciosy na korpus|Türsteher • Körpertreffer|Bouncer • body shots')
jokes.push('„Mój trener mówi, że jesteś dobry. Na rozgrzewkę.”|„Du bist gut. Zum Aufwärmen.“|“You’re good. For a warm-up.”','„Karnet na siłkę mam od komunii. A ty?”|„Ich pumpe seit der Erstkommunion. Und du?“|“I’ve lifted since first communion. You?”','„Położę cię szybciej niż kafelki u szwagra.”|„Dich leg ich schneller als Fliesen.“|“I’ll floor you faster than my kitchen.”','„Paczka dla pana. Odbiór osobisty, na szczękę.”|„Paket für Sie. Direkt aufs Kinn.“|“Special delivery. Straight to your chin.”','„Na listę gości cię wpiszę. Na jutro.”|„Gästeliste? Morgen vielleicht.“|“You’re on the guest list. For tomorrow.”')
const nm=i=>T(names[i]);
profiles.push('Emerytka • łapie wszystko|Rentnerin • fängt alles|Pensioner • catches everything','Kucharz • mocniejsze rzuty|Koch • härtere Würfe|Chef • harder throws','DJ-ka • szybki pasek|DJane • Spezial lädt schnell|DJ • fast special meter','Maszyna iX • twardy pancerz|iX-Maschine • harter Panzer|iX machine • heavy armour')
jokes.push('„Chudy jesteś. Zaraz ci dołożę.”|„Zu dünn, Kind. Ich gebe dir Nachschlag.“|“You’re too thin, dear. Have seconds.”','„Dziś w karcie: ty, na ostro.”|„Heute auf der Karte: du, scharf.“|“Today’s special: you, extra spicy.”','„Nie słyszę cię. Zaraz będzie głośniej.”|„Ich hör dich nicht. Gleich wird’s lauter.“|“Can’t hear you. Let me turn it up.”','„Błąd 404: litości nie znaleziono.”|„Fehler 404: Gnade nicht gefunden.“|“Error 404: mercy not found.”')
const roster=[
 [78,329,'j','jjju','Zwarcie|Kurzschluss|Short circuit'],
 [124,246,'l','dl','Pęknięta rura|Rohrbruch|Burst pipe'],
 [91,290,'k','ikh','Bez biletu|Ohne Fahrschein|No ticket'],
 [69,317,'h','dhh','Ukąszenie|Schlangenbiss|Snakebite'],
 [111,261,'u','du','Młot z Grochowa|Hammer von Grochów|Grochów hammer'],
 [97,270,'b','il','Kotwica|Anker|Anchor'],
 [64,351,'i','iik','Ekspres|Express|Express'],
 [88,303,'d','ddu','Eksmisja|Rauswurf|Eviction'],
 [62,300,'u','jju','Obiad na stole|Essen ist fertig|Dinner’s ready'],
 [104,278,'j','jdu','Smażone na ostro|Scharf angebraten|Flash fried'],
 [66,336,'k','kkh','Drop basu|Bassdrop|Bass drop'],
 [140,252,'d','ddj','Aktualizacja|Systemupdate|System update']
].map(([kg,speed,skill,seq,title],i)=>({kg,speed,skill,seq,title,color:['#bd4228','#177ca0','#814399','#9a326b','#9e5e2a','#426097','#ca5324','#257567','#7a4aa5','#b5473a','#c22f7e','#4a525c'][i]}));
const barName='Bójka w barze|Kneipenschlägerei|Bar brawl',career='Kariera|Karriere|Career',barLabel='Bar pod Blokiem|Kneipe am Block|Bar by the Blocks',sponsors=['Kebab u Szwagra|Kebab beim Schwager|Brother-in-law’s Kebab','Prostowniki Zdzicha|Zdzichs Ladegeräte|Zdzich’s Chargers','Pierogi na Raty|Pierogi auf Raten|Pierogi on Credit','Komis Bez Pytań|Gebrauchtes ohne Fragen|No-Questions Pawnshop'],survival='Przetrwanie|Überleben|Survival',training='Trening|Training|Training',goalsText='Wyzwania|Aufgaben|Challenges',lockerText='Szatnia|Umkleide|Locker room',duoName='We dwoje|Zu zweit|Two players',modes=[quick,tour,barName,career,survival,training,duoName,onlineName];
let duoBar=true,duoScore=[0,0];
let run=null,bar=false,bonus=0,course=0,progressKey='grochow-career-2',helpPage=0;
try{run=JSON.parse(localStorage.getItem(progressKey))}catch{}
function persist(){try{localStorage.setItem(progressKey,JSON.stringify(run))}catch{}}
const actions={j:'Cios|Schlag|Punch',u:'Podbródkowy|Aufwärtshaken|Uppercut',d:'Korpus|Körper|Body',k:'Kop|Kick|Kick',h:'Wysoki kop|Hoher Kick|High kick',i:'Niski kop|Lowkick|Low kick',l:'Obal|Wurf|Throw',b:'Garda|Block|Guard',z:'Specjalny|Spezial|Special',f:'Podnieś|Nimm|Pick up',n:'Unik|Ausweichen|Dodge',v:'Skok|Sprung|Jump',o:'Obrót|Drehung|Spin',m:'Faul|Foul|Foul',t:'Prowokuj|Provozieren|Taunt'};
const deck=[['jju','Przepięcie|Kurzschluss|Short circuit'],['dik','Podcięcie|Feger|Sweep'],['jdh','Dobranoc|Gute Nacht|Good night'],['jjk','Z buta|Volltreffer|Boot out'],['du','Schody|Treppe|Staircase'],['iih','Winda|Aufzug|Elevator']];
const keyText={j:'J',u:'↑J',d:'↓J',k:'K',h:'↑K',i:'↓K',l:'L',z:'U',f:'F',b:'B',v:'V',o:'O',m:'M',n:'N',t:'T'};
function label(v){return v.split('').map(a=>keyText[a]).join(' + ')}
function stageName(){return mode===1?T(['Ćwierćfinał|Viertelfinale|Quarterfinal','Półfinał|Halbfinale|Semi-final','Finał|Finale|Final'][stage]):mode===3?T(career)+' '+(stage+1)+'/7':mode===4?T('Runda|Runde|Round')+' '+(stage+1):mode===5?T(training):mode===6?T(duoName):mode===7?T(onlineName):bar?T(barLabel):'MMA Grochów'}
function choose(i){return '<button data-a="pick'+i+'" class="cell '+(i===course?'chosen':'')+'" aria-pressed="'+(i===course)+'"><canvas data-id="'+i+'" style="--c:'+roster[i].color+'" width="360" height="270"></canvas><span>'+nm(i)+'</span></button>'}
function profile(i,cl=''){return '<div class="bio '+cl+'"><canvas data-id="'+i+'" width="544" height="408" style="--c:'+roster[i].color+'"></canvas><h2>'+nm(i)+' <em>'+roster[i].kg+' KG</em></h2><p>'+T(profiles[i])+'</p><strong>★ '+T(roster[i].title)+'</strong></div>'}
function help(){
 let pages=[
 [['A / D','Ruch • dwa razy: doskok / odskok|Bewegen • doppelt: Sprint / Rückzug|Move • double tap: dash / backdash'],['W W / S S','Krok w głąb areny|Seitschritt in die Tiefe|Sidestep into the scene'],['N','Unik • z kierunkiem: zejście lub krok|Ausweichen • mit Richtung variieren|Dodge • add a direction'],['B / SPACE','Garda • tuż przed ciosem: kontra|Block • kurz vor dem Treffer: Konter|Guard • just in time: parry'],['S + B','Niska garda|Tiefe Deckung|Low guard'],['T · P / ESC','Prowokacja • pauza|Provokation • Pause|Taunt • pause']],
 [['J J J','Lewy, prawy, sierp|Links, rechts, Haken|Jab, cross, hook'],['↑J · ↓J','Podbródkowy • korpus|Aufwärtshaken • Körper|Uppercut • body'],['→J · ←J','Cep z dystansu • łokieć|Schwinger • Ellbogen|Overhand • elbow'],['K K','Okrężne, boczne • z bliska kolano|Rundkick, Seitkick • nah: Knie|Roundhouse, side kick • close: knee'],['↑K · ↓K','Wysokie • niskie|Hoch • tief|High • low'],['→K · ←K','Kop na wprost • tylne z obrotu|Frontkick • Drehkick nach hinten|Push kick • spinning back kick']],
 [['L · ←L','Rzut nad głową • śmigło|Überkopfwurf • Propeller|Press slam • airplane spin'],['↑L · ↓L','Z dyńki • podcinka|Kopfstoß • Feger|Headbutt • sweep'],['→→ + J / K / L','Superman • latające kolano • szarża|Superman • Flugknie • Sturm|Superman • flying knee • tackle'],['J / K','Gdy rywal leży: dobitka, tupnięcie|Am Boden: Faust, Stampfer|On a downed rival: pound, stomp'],['A / D + …','Gdy leżysz: przetoczenie i szybkie wstanie|Am Boden: wegrollen, schnell aufstehen|When down: roll away, get up fast'],['U','Seria specjalna przy 100%|Spezialserie bei 100 %|Special string at 100%']],
 [['F','Podnieś • rzuć prosto|Aufheben • gerade werfen|Pick up • straight throw'],['F !','Łap, gdy przedmiot leci w ciebie|Fangen, wenn etwas auf dich zufliegt|Catch what flies at you'],['↑F · ↓F','Lob nad gardą • po nogach|Heber • Flachwurf|Lob • low throw'],['→F','Petarda: wolniejsza, powala|Vollwurf: langsamer, wirft um|Power throw: slower, knocks down'],['J','Uderz trzymanym przedmiotem|Mit dem Gegenstand zuschlagen|Swing the item you hold'],['V → F','Rzut z wyskoku|Sprungwurf|Jump throw']],
 trickManual(),
 deck.map(([a,s])=>[label(a),T(s)+'  +'+(a.length===2?3:6)]),
 [[T(player(0))+' / '+T(player(1))+' / Pad','&nbsp;'],...DUOWHAT.map((s,i)=>[DUOKEYS[0][i]+' &nbsp;/&nbsp; '+DUOKEYS[1][i]+' &nbsp;/&nbsp; '+PADKEYS[i],s])]];
 let notes=['Trzymaj kierunek i naciśnij atak. Żółty pasek to kondycja. Wygrywasz przez nokaut lub większy zapas zdrowia po minucie.|Richtung halten und angreifen. Gelb ist Ausdauer. Sieg durch K. o. oder mehr Gesundheit nach einer Minute.|Hold a direction and attack. Yellow is stamina. Win by KO or more health after one minute.','Nie czekaj na koniec animacji. Następny cios możesz wcisnąć od razu po trafieniu, a gra połączy ruchy.|Nicht auf das Ende warten: Der nächste Schlag geht direkt nach dem Treffer.|Don’t wait for the animation. Press the next attack right after a hit and it links.','Rzut omija gardę. Po powaleniu naciśnij lub przytrzymaj dowolny przycisk, a wstaniesz szybciej. Wciśnięty atak wyjdzie zaraz po wstaniu.|Würfe brechen den Block. Am Boden hilft jede Taste beim Aufstehen. Ein Angriff startet direkt danach.|Throws beat guard. When you’re down, any button gets you up faster, and an attack comes out right away.','Złapany przedmiot odrzucisz mocniej. Lob zatrzymuje wysoka garda, rzut po nogach niska. Publiczność i barman dorzucają nowe rzeczy.|Gefangenes fliegt härter zurück. Heber: hohe Deckung, Flachwurf: tiefe Deckung. Publikum und Wirt werfen Nachschub.|A caught item flies back harder. Block lobs high and low throws low. The crowd and the bartender keep the items coming.','Drugi przycisk wciśnij w locie albo w trakcie obrotu. Za trafiony faul w klatce tracisz 20 punktów paska specjalnego.|Zweite Taste in der Luft oder während der Drehung. Foul im Käfig kostet 20 Spezialpunkte.|Press the second button in the air or mid-spin. A landed foul in the cage costs 20 special points.','Trafiaj co 1,3 s lub szybciej. J to każdy cios prosty i sierpowy, K to każdy kop. Blok przerywa serię.|Treffer innerhalb von 1,3 s. Ein Block stoppt die Kombo.|Land hits within 1.3 s. A block stops the combo.','Pad działa w każdym trybie. We dwoje jedyny pad przejmuje gracz 2, a przy dwóch padach pierwszy należy do gracza 1.|Das Gamepad geht in jedem Modus. Zu zweit steuert ein einzelnes Pad Spieler 2, bei zwei Pads gehört das erste Spieler 1.|A gamepad works in every mode. With two players a single pad controls player 2; with two pads, the first one is player 1.'];
 return '<h1>'+T(helpText)+'</h1><div class="row">'+['Ruch|Bewegung|Movement','Ciosy|Schläge|Strikes','Chwyty|Griffe|Grapples','Przedmioty|Gegenstände|Items','Akrobacje|Akrobatik|Tricks','Combo|Kombos|Combos','Pad i 2 graczy|Pad & 2 Spieler|Pad & 2 players'].map((s,i)=>btn('help'+i,s,'chip '+(i===helpPage?'sel':''))).join('')+'</div><div class="info p'+helpPage+'">'+pages[helpPage].map(([k,s])=>'<div><b>'+k+'</b>'+T(s)+'</div>').join('')+'<p>'+T(notes[helpPage])+'</p></div>'+btn('back',back,'btn')
}
function show(v){
 if(v!==view)viewAt=performance.now();faces=[];view=v;box.dataset.view=v;box.dataset.duo=local2()?'1':'';paused=v==='pause';resetKeys();
 if(v!=='home'&&['offer','match'].includes(v)===false&&finale&&v!=='finale'&&v!=='pause'&&v!=='end'){finaleEnd(finale);finale=null}
 if(!['pause','match'].includes(v))ring.getContext('2d').clearRect(0,0,1280,720);
 document.documentElement.lang=L();
 let html='',nav=topbar(),dim=true;
 if(v==='home'){voice.pause();nav=topbar(true);dim=false;
 html='<div class="poster"></div><div class="menu">'+btn('quick',quick,'btn hot','fist')+'<div class="row six">'+btn('survive',survival)+btn('career',career)+btn('tour',tour)+btn('bar',barName)+btn('two',duoName)+btn('own',ownText)+'</div><div class="row six">'+btn('grow',growText).replace('</button>',badge(growOf(hero).pts)+'</button>')+btn('boxes',boxText).replace('</button>',badge(boxCount())+'</button>')+btn('locker',lockerText)+btn('goals',goalsText)+btn('train',training)+btn('help',helpText)+'</div></div>'}
 if(v==='goals')html='<h1>'+T(goalsText)+' '+meta.done.length+'/'+GOALS.length+'</h1><div class="goals">'+GOALS.map(([id,g,rw,val,s])=>{let ok=meta.done.includes(id);return '<div class="'+(ok?'ok':'')+'"><b>'+(ok?'★':Math.min(g,val())+'/'+g)+'</b><span>'+T(s)+'</span><i>'+rw+' zł</i></div>'}).join('')+'</div><p class="stats">'+T('Rekord Przetrwania|Rekord Überleben|Survival record')+': '+meta.best+' · '+meta.cash+' zł</p>';
 if(v==='locker'){course=hero;let own=meta.owned[hero]||[0],on=meta.worn[hero]||0;html='<h1>'+T(lockerText)+' · '+meta.cash+' zł</h1><div class="picker"><div class="cells">'+names.map((n,i)=>choose(i)).join('')+ownCell()+'</div>'+profile(hero)+'</div><div class="row wear">'+SKIN.map(([s,c],i)=>{let has=own.includes(i);return '<button data-a="wear'+i+'" class="chip '+(on===i?'sel':'')+(has||meta.cash>=c?'':' poor')+'" style="--s:'+(skins[i]||baseLooks[hero]).cloth+';--g:'+(skins[i]||baseLooks[hero]).glove+'"><i></i>'+T(s)+(has?'':' · '+c+' zł')+'</button>'}).join('')+'</div>'}
 if(v==='boost'){nav='';html='<div class="gold">'+T('Runda|Runde|Round')+' '+stage+' ✓ · +'+payday+' zł</div><h1>'+T('Wybierz wzmocnienie|Wähle eine Verstärkung|Pick a boost')+'</h1><p>'+T('Zdrowie|Gesundheit|Health')+' '+carryHp+'/100</p><div class="row boosts">'+offerB.map(i=>'<button data-a="boost'+i+'" class="btn"><b>'+T(BOOSTS[i][0])+'</b><small>'+T(BOOSTS[i][1])+'</small></button>').join('')+'</div>'}
 if(v==='grow')html=growView();if(v==='boxes')html=boxView();if(v==='loot')html=lootView();
 if(v==='two')html=twoView();if(v==='net')html=netView();
 if(v==='own')html=ownView();if(v==='face')html=faceView();
 if(v==='help')html=help();
 if(v==='pick'||v==='rival'){
 let own=v==='pick';course=own?hero:enemy;
 html='<h1>'+(local2()?T(player(own?0:1))+': ':'')+T(local2()?'wybór|Auswahl|your pick':own?'Wybierz zawodnika|Wähle deinen Kämpfer|Pick your fighter':'Wybierz rywala|Wähle den Gegner|Choose a rival')+'</h1><div class="picker"><div class="cells">'+names.slice(0,RIVAL).map((n,i)=>own||hero!==i?choose(i):'<div class="mine">'+T(duo()?player(0):'Ty|Du|You')+'<br>'+T(n)+'</div>').join('')+(own?ownCell():'')+'</div>'+profile(course)+'</div><div class="quote">'+T(jokes[course])+'</div><div class="foot"><div class="row">'+(online()?'':duo()?arenaChips():['Łatwy|Leicht|Easy','Normalny|Normal|Normal','Trudny|Schwer|Hard'].map((s,i)=>btn('level'+i,s,'chip '+(level===i?'sel':''))).join(''))+'</div>'+btn('go',online()?'Wybieram|Auswählen|Choose':duo()&&own?'Teraz gracz 2|Jetzt Spieler 2|Now player 2':own&&[0,2].includes(mode)?'Wybierz rywala|Gegner wählen|Choose a rival':mode===3?'Konferencja|Pressekonferenz|Press conference':mode===4?'Zaczynamy!|Los geht’s!|Let’s go!':mode===5?'Zacznij trening|Training starten|Start training':mode===1?'Zacznij turniej|Turnier starten|Start tournament':'Walcz!|Kämpfen!|Fight!','btn hot')+'</div>'
 }
 if(v==='career'){
 html='<h1>'+T(career)+'</h1>'+profile(run.id)+'<p>'+T('Sezon|Saison|Season')+' '+(run.season||1)+' · '+(run.stage<7?T('Etap|Etappe|Stage')+' '+(run.stage+1)+'/7':T('Mistrz!|Meister!|Champion!'))+' · '+run.money+' zł · '+run.fans+' '+T('fanów|Fans|fans')+'</p>'+(run.stage<7?btn('continue','Kontynuuj|Fortsetzen|Continue','btn hot'):btn('season','Następny sezon|Nächste Saison|Next season','btn hot'))+'<div class="row stack">'+btn('grow',growText).replace('</button>',badge(growOf(run.id).pts)+'</button>')+btn('fresh','Nowa kariera|Neue Karriere|New career')+'</div>'
 }
 if(v==='press'){
 html='<h1>'+T('Konferencja|Pressekonferenz|Press conference')+'</h1><p>'+stageName()+' • '+(bar?T(barLabel):T('Klatka|Käfig|Cage'))+' • '+T('Sponsor|Sponsor|Sponsor')+' — '+T(sponsors[stage%4])+'</p><div class="pair">'+profile(hero)+'<b>VS</b>'+profile(enemy,'right')+'</div><div class="quote">'+nm(enemy)+' — '+T(jokes[enemy])+'</div><div class="row replies">'+btn('taunt','„Zaraz cię zgaszę!”<small>+25% do paska specjalnego</small>|„Gleich ist Schluss!“<small>+25% Spezial</small>|“Lights out!”<small>+25% special meter</small>')+btn('deal','„Po walce stawiasz!”<small>+150 zł za wygraną</small>|„Du zahlst die Runde!“<small>+150 zł bei Sieg</small>|“Next round is on you!”<small>+150 zł on a win</small>')+'</div>'}
 if(v==='duo'){let two=padOrder.length>1,one=padOrder.length===1,side=n=>'<div class="side">'+profile(n?enemy:hero,n?'right':'')+'<div class="legend"><b>'+T(player(n))+(two||one&&n?' · Pad ✓':'')+'</b>'+DUOWHAT.map((s,i)=>'<span><i>'+(two||one&&n?PADKEYS:DUOKEYS[n])[i]+'</i>'+T(s)+'</span>').join('')+'</div></div>';
 html='<h1>'+T(duoName)+'</h1><div class="pair duo">'+side(0)+'<b class="vs">VS</b>'+side(1)+'</div><p class="hint">'+T(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?'Na telefonie: gracz 1 gra na ekranie, gracz 2 na padzie.|Am Handy: Spieler 1 am Bildschirm, Spieler 2 mit Gamepad.|On a phone: player 1 uses the screen, player 2 a gamepad.':'Pad: naciśnij dowolny przycisk, żeby dołączyć.|Gamepad: beliebige Taste drücken, um beizutreten.|Gamepad: press any button to join.')+'</p><div class="foot"><div class="row">'+arenaChips()+'</div>'+btn('duogo','Walcz!|Kämpfen!|Fight!','btn hot')+'</div>'}
 if(v==='pause')html='<h1>'+T('Pauza|Pause|Pause')+'</h1><div class="quote">'+deck.map(([a,s])=>label(a)).join('  ·  ')+'</div>'+btn('resume','Wznów|Weiter|Resume','btn hot')+(online()?'':btn('again','Od nowa|Neustart|Restart'))+btn('home',menuText)+'<div class="row">'+(canVibe()?btn('vibe',vibe?'Wibracje: tak|Vibration: an|Vibration: on':'Wibracje: nie|Vibration: aus|Vibration: off','chip '+(vibe?'sel':'')):'')+btn('perf',perf.on?'Pomiar FPS: tak|FPS-Messung: an|FPS meter: on':'Pomiar FPS: nie|FPS-Messung: aus|FPS meter: off','chip '+(perf.on?'sel':''))+'</div>';
 if(v==='match'){
 dim=false;nav='';let key=k=>'<button aria-label="'+T(actions[k])+'" class="key" data-k="'+k+'"><span>'+T(actions[k])+'</span><small>'+keyText[k]+'</small></button>';
 html=icon('pause','Pauza|Pause|Pause','pause')+'<div id="pad"><div id="stick" aria-label="Joystick"><i></i><b></b></div><div class="stunts">'+key('v')+key('n')+key('o')+key('m')+'</div><div class="keys">'+key('f')+key('l')+key('z')+key('b')+key('k')+key('j')+'</div></div>'
 }
 if(v==='offer'||v==='finale'){
 nav='';dim=false;
 html=v==='offer'&&online()&&finale.w!==P?'<div class="finalBtns">'+btn('skip','Pomiń|Überspringen|Skip','btn')+'<div class="timerfill"></div></div>':v==='offer'?'<div class="finalBtns">'+btn('finish','Fatality <small> T </small>','btn hot')+btn('skip','Pomiń|Überspringen|Skip','btn')+'<div class="timerfill"></div></div>':btn('skip','Pomiń|Überspringen|Skip','back finalSkip')
 }
 if(v==='end'){
 let won=outcome===1&&mode!==4,ladder=mode===1||mode===3,next=ladder&&won&&stage<opponents.length-1,champ=ladder&&won&&!next;
 nav='';html='<div class="gold">'+stageName()+' · '+T(how)+'</div><h1>'+T(local2()&&outcome?'Wygrywa |Sieg für |Winner: ':mode===4?'Koniec na rundzie |Schluss in Runde |Out in round ':champ?'Mistrz Grochowa!|Meister von Grochów!|Grochów champion!':outcome===0?'Remis|Unentschieden|Draw':won?'Wygrana!|Gewonnen!|You win!':'Przegrana|Verloren|You lose')+(mode===4?stage+1:local2()&&outcome?nm(outcome===1?hero:enemy)+'!':'')+'</h1><p>'+T('Trafienia|Treffer|Hits')+' · '+nm(hero)+' '+P.hits+' – '+Q.hits+' '+nm(enemy)+'</p><p class="stats">'+(duo()?(online()?T('Ty|Du|You'):T(player(0)))+'  '+duoScore[0]+' : '+duoScore[1]+'  '+(online()?T('Rywal|Gegner|Rival'):T(player(1))):T('Bilans|Bilanz|Record')+'   '+record[0]+' W  /  '+record[1]+' L  /  '+record[2]+' D')+'</p>'+(perf.on?'<p class="perf">'+perfText()+'</p>':'')+(mode===3?'<p>'+run.money+' zł  ·  '+run.fans+' '+T('fanów|Fans|fans')+'</p>':'')+(mode===4?'<p>'+T('Rekord|Rekord|Record')+': '+meta.best+'</p>':'')+(duo()?'':'<p class="gold">+'+payday+' zł</p>'+gainView())+(online()&&net?.ready?'<div class="btn wait">'+T(netWait)+'</div>':btn(next?'next':champ?(mode===1?'tour':'career'):'again',next?'Dalej|Weiter|Next':champ?modes[mode]:mode===4?'Jeszcze raz|Nochmal|Try again':'Rewanż|Revanche|Rematch','btn hot'))+'<div class="row stack">'+(online()?btn('netlobby','Zmień zawodnika|Kämpfer wechseln|Change fighter'):'')+(!duo()&&mode!==5&&growOf(hero).pts?btn('grow',growText).replace('</button>',badge(growOf(hero).pts)+'</button>'):'')+btn('home',menuText)+'</div>'
 }
 ui.innerHTML=nav+(dim?'<section class="dim '+(v==='end'?'result':'')+'">'+html+'</section>':html);
 ui.querySelectorAll('canvas[data-id]').forEach(c=>{let b=!!c.closest('.bio');if(b)portrait(c,+c.dataset.id,.02,true);else faces.push(c)});liveBio=[...ui.querySelectorAll('.bio canvas')];ownWire();padFocus()
}
const player=n=>n?'Gracz 2|Spieler 2|Player 2':'Gracz 1|Spieler 1|Player 1';
const arenaChips=()=>['Klatka|Käfig|Cage',barLabel].map((s,i)=>btn('arena'+i,s,'chip '+(+duoBar===i?'sel':''))).join('');
function prep(){
 enemy=opponents[stage%opponents.length];bar=mode===2||duo()&&duoBar||mode===3&&[0,2,5].includes(stage)||mode===4&&stage%2===1;
 bonus=0;
 if(duo()){show('duo');return}
 if(mode===3){show('press');say('conf1',true)}else start()
}
function act(a){
 initSound();fx(260,90,.12,.19)
 switch(a){
 case 'quick':case 'bar':case 'tour':case 'career':case 'fresh':case 'survive':case 'train':case 'duo':
 mode={quick:0,tour:1,bar:2,career:3,fresh:3,survive:4,train:5,duo:6}[a];duoScore=[0,0];stage=0;bar=mode===2;boost=boost0();carryHp=100;if(a==='career'&&run)hero=run.id;show(a==='career'&&run?'career':'pick');break;
 case 'two':show('two');break;
 case 'go':
 if(online()){if(net?.conn?.open)netHello();show('net');break}
 if(view==='pick'){
 opponents=names.map((_,i)=>i).filter(i=>i!==hero&&i!==OWN);
 for(let i=opponents.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[opponents[i],opponents[j]]=[opponents[j],opponents[i]]}
 if(mode===0||mode===2||mode===6){enemy=opponents[0];show('rival');break}
 if(mode===1)opponents.length=3;
 if(mode===3){let last=hero===11?opponents[7]:11;opponents=opponents.filter(i=>i!==last).slice(0,6).concat(last);run={id:hero,stage:0,opponents,money:0,fans:0,level,season:1};persist()}
 }else opponents=[enemy];prep();break;
 case 'season':{let o=names.map((_,i)=>i).filter(i=>i!==run.id&&i!==OWN),last=run.id===11?7:11;o=o.filter(i=>i!==last);for(let i=o.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}run.opponents=o.slice(0,6).concat(last);run.stage=0;run.season=(run.season||1)+1;persist();act('continue');break}
 case 'grow':growFrom=['career','end'].includes(view)?view:view==='boxes'||view==='loot'?growFrom:'home';show('grow');break;
 case 'boxes':show('boxes');break;
 case 'heroprev':case 'heronext':case 'respec':growAct(a);break;
 case 'continue':hero=run.id;stage=run.stage;opponents=run.opponents;level=run.level;prep();break;
 case 'duogo':start();break;
 case 'vibe':vibe=!vibe;try{localStorage.setItem('ix-grochow-vibe',vibe?'on':'off')}catch{}show('pause');break;
 case 'perf':perf.on=!perf.on;perfReset();show('pause');break;
 case 'taunt':case 'deal':bonus=a==='taunt'?1:2;start();break;
 case 'next':stage++;prep();break;
 case 'again':if(online()){netReady(true);break}if(mode===4){stage=0;boost=boost0();carryHp=100;prep();break}start();break;
 case 'goals':case 'locker':show(a);break;
 case 'back':if(view==='pause')act('resume');else if(online()&&view==='pick'){act('go')}else if(view==='rival')show('pick');else if(view==='duo')show('rival');else if(view==='loot')show('boxes');else if(view==='grow'&&growFrom!=='home'){if(growFrom==='career'){hero=run.id;show('career')}else show('end')}else if(view==='press')show('career');else if(view==='own'||view==='face')ownBack();else act('home');break;
 case 'pause':if(online()){if(!ending&&view==='match'){netSend({t:'z',on:1});voice.pause();show('pause')}break}if(ending){ending=0;after();break}voice.pause();show('pause');break;
 case 'resume':if(online())netSend({t:'z',on:0});show('match');break;
 case 'home':if(online()){netClose();mode=0}show('home');break;
 case 'help':helpPage=0;show('help');break;
 case 'mic':
 commentary=!commentary;voice.pause();
 try{localStorage.setItem('ix-grochow-voice',commentary?'on':'off')}catch{}
 if(commentary)say('fight',true);show(view);break;
 case 'finish':if(online()){if(finale?.w!==P)break;netSend({t:'fin'})}launchFinish();break;
 case 'skip':if(net)net.skip=true;voice.pause();show('end');break;
 case 'sound':sound=!sound;if(master)master.gain.value=sound?.52:0;voice.pause();save();show(view);if(sound)gong();break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():box.requestFullscreen()).catch(()=>{});break;
 default:if(/^net/.test(a)){netAct(a);return}if(/^(own|face)/.test(a)){ownAct(a);return}if(/^(trait|power|open)\d$/.test(a)){growAct(a);return}if(a.startsWith('arena')){duoBar=a==='arena1';if(online())netSend({t:'bar',b:duoBar})}else if(a.startsWith('lang')){lang=+a.slice(-1);save()}else if(a.startsWith('boost')){BOOSTS[+a.slice(5)][2](boost);prep();return}else if(a.startsWith('wear')){wear(+a.slice(-1))}else if(a.startsWith('level')){level=+a.slice(-1);save()}else if(a.startsWith('help'))helpPage=+a.slice(-1);else if(a.startsWith('pick')){if(view==='rival')enemy=+a.slice(4);else hero=+a.slice(4)}show(view)
 }
}
function wear(i){
 let own=meta.owned[hero]||(meta.owned[hero]=[0]),c=SKIN[i][1];
 if(!own.includes(i)){if(meta.cash<c){toasts.push(T('Brakuje|Es fehlen|You need')+' '+(c-meta.cash)+' zł'+T('| |  more'));return}meta.cash-=c;own.push(i);gong()}
 meta.worn[hero]=i;dress(hero,i);keep()
}
// po walce: Przetrwanie idzie dalej, reszta trybów kończy się ekranem wyniku
function after(){
 if(mode===4&&outcome===1){carryHp=Math.min(100,Math.max(1,P.hp)+20);stage++;meta.best=Math.max(meta.best,stage);checkGoals();
  let a=BOOSTS.map((_,i)=>i);offerB=[];while(offerB.length<3)offerB.push(a.splice(Math.floor(Math.random()*a.length),1)[0]);show('boost');return}
 if(online()){netAfter();return}
 if(how==='K.O.'&&outcome&&(outcome===1?Q:P).id<OWN)offerFinish();else show('end')
}
ui.onclick=e=>{let b=e.target.closest('[data-a]');if(b)act(b.dataset.a)};


// ---------- STEROWANIE ----------
let stickId=null,sx=0,sy=0;
function resetKeys(){pointers.clear();for(let c of ctls){c.keys.clear();c.pending=null}sx=sy=0;stickId=null}
// Cios startuje w chwili zdarzenia, bez czekania na kolejną klatkę. Zbyt wczesne wciśnięcie czeka najwyżej 0,3 s.
function press(k,c=ctls[0]){
 if(view!=='match')return;if(isGuest()){netPress(k);return}let f=c.i?Q:P;
 if(f.down>0&&!f.lifted&&!ending&&'wasdjklzfvomnb'.includes(k))getUp(k,c);
 if('wasd'.includes(k)){let n=performance.now(),t=c.taps;if(t.k===k&&n-t.t<250){t.k='';doubleTap(k,c)}else c.taps={k,t:n};return}
 if(!'jklzfvomnt'.includes(k))return;
 c.pending={k,v:vertical(c),h:horizontal(c),until:performance.now()+300+(f.down>0?f.down*1000+150:0)};flush()
}
// Każdy przycisk skraca leżenie i nigdy go nie wydłuża. Kierunek to przetoczenie, atak wychodzi zaraz po wstaniu.
function getUp(k,c){
 let f=c.i?Q:P,o=c.i?P:Q,m=c.i?-1:1;if(f.ko)return;
 if(f.down>.34)f.down=Math.max(.34,f.down-.24);
 if('wasd'.includes(k)&&!f.rolled){f.rolled=true;let dx=o.x-f.x,dz=o.z-f.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,u=(k==='d'?1:k==='a'?-1:0)*m,q=(k==='s'?1:k==='w'?-1:0)*(c.net?1:m);f.vx+=(nx*u-nz*q)*4.6;f.vz+=(nz*u+nx*q)*4.6;f.inv=Math.max(f.inv,.3);world.fx.dust(f.x,f.z,6)}
 fx(200,320,.06,.08)
}
function flush(){for(let c of ctls){
 if(!c.pending||c.i&&!duo())continue;if(c.pending.until<performance.now()){c.pending=null;continue}
 let f=c.i?Q:P,b=c.i?P:Q;if(intro>.25||ending||f.down>0||f.lifted)continue;
 let q=c.pending;if(command(f,b,q.k,q.v,q.h))c.pending=null
}}
function doubleTap(k,c){
 let f=c.i?Q:P;if(intro>0||ending||!free(f)||f.air)return;
 if(k==='w'||k==='s')start_(f,k==='w'?'nu':'nd');
 else{let on=k===(c.i?'a':'d');f.dash=.27;f.dashDir=on?1:-1;f.move='';fx(0,1500,.14,.13);world.fx.dust(f.x,f.z,5);if(!on)f.inv=.13}
}
function stick(e){
 let st=ui.querySelector('#stick'),r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,len=Math.max(1,Math.hypot(x,y));
 x/=len;y/=len;let ox=sx,oy=sy;sx=Math.abs(x)>.36?Math.sign(x):0;sy=Math.abs(y)>.42?Math.sign(y):0;
 if(sx&&sx!==ox)press(sx>0?'d':'a');if(sy&&sy!==oy)press(sy>0?'s':'w');
 st.querySelector('b').style.transform='translate('+x*68+'%,'+y*68+'%)'
}
ui.onpointerdown=e=>{
 padMenu=false;setFocus(null);box.dataset.pad='';ctls[0].dev=e.pointerType==='mouse'?'key':'touch';
 let b=e.target.closest('[data-k],#stick');if(!b)return;e.preventDefault();
 if(b.id==='stick'){if(stickId!==null)return;stickId=e.pointerId;b.setPointerCapture(stickId);stick(e);return}
 b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.k);press(b.dataset.k);b.classList.add('down')
};
ui.onpointermove=e=>{if(e.pointerId===stickId)stick(e)};
ui.onpointerup=ui.onpointercancel=ui.onlostpointercapture=e=>{
 if(stickId===e.pointerId){stickId=null;sx=sy=0;let b=ui.querySelector('#stick b');if(b)b.style.transform=''}
 pointers.delete(e.pointerId);e.target.closest('.key')?.classList.remove('down')
};
const code=e=>({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s',Space:'b',KeyU:'z'})[e.code]||e.key.toLowerCase();
window.onkeydown=e=>{
 if(local2()&&view==='match'&&DUO[e.code]){e.preventDefault();if(!e.repeat){let c=ctls[+DUO[e.code][0]],k=DUO[e.code][1];c.dev='key';c.keys.add(k);press(k,c)}return}
 let k=code(e);
 if(view==='offer'||view==='finale'){
 if(!e.repeat&&view==='offer'&&(k==='t'||k==='enter')){e.preventDefault();act('finish')}
 else if(k==='escape')act('skip');return}
 if(k==='escape'||k==='p'&&!(local2()&&view==='match')&&view!=='net'){if(e.repeat)return;if(view==='match')act('pause');else if(view==='pause'||k==='escape'&&['help','pick','rival','goals','locker','duo','grow','boxes','loot','career','own','face','net','two'].includes(view))act('back');return}
 if(view==='match'&&!local2()&&'wasdjklbfzvomnt'.includes(k)&&k.length===1){e.preventDefault();if(!e.repeat){ctls[0].dev='key';keys.add(k);press(k)}}
 else if(view!=='match'&&e.key==='Enter'&&document.activeElement===document.body&&!e.repeat)ui.querySelector('.hot')?.click()
};
window.onkeyup=e=>{keys.delete(code(e));let d=DUO[e.code];if(d)ctls[+d[0]].keys.delete(d[1])};
window.onblur=()=>{resetKeys();if(view==='match')act('pause')};
document.onvisibilitychange=()=>{if(document.hidden&&view==='match')act('pause')};
window.oncontextmenu=e=>e.preventDefault();

// ---------- RUCHY ----------
// hit: chwila trafienia, t: cały ruch (s), r: zasięg (m), p: siła, b: litera do combo, l: wysokość h/m/l, k: odrzut, fx: rodzaj wychylenia
const MV={
 j1:{n:'Lewy prosty|Jab|Jab',c:4,hit:.07,t:.27,r:1.42,p:5,b:'j',l:'m',k:.7,fx:'jab'},
 j2:{n:'Prawy prosty|Rechte Gerade|Cross',c:6,hit:.09,t:.32,r:1.5,p:7,b:'j',l:'m',k:1.1,fx:'jab'},
 j3:{n:'Sierp|Haken|Hook',c:8,hit:.12,t:.42,r:1.3,p:10,b:'j',l:'h',k:2.4,fx:'hookL'},
 jf:{n:'Cep|Schwinger|Overhand',c:12,hit:.17,t:.5,r:1.55,p:13,b:'j',l:'h',k:2.8,fx:'hookR'},
 jb:{n:'Łokieć|Ellbogen|Elbow',c:9,hit:.1,t:.36,r:1.12,p:11,b:'j',l:'h',k:1.6,fx:'hookR'},
 u:{n:'Podbródkowy|Aufwärtshaken|Uppercut',c:12,hit:.125,t:.46,r:1.24,p:12,b:'u',l:'h',k:1.8,fx:'up'},
 d:{n:'Na korpus|Körper|Body shot',c:8,hit:.1,t:.35,r:1.32,p:8,b:'d',l:'l',k:.9,fx:'body'},
 k:{n:'Okrężne|Rundkick|Roundhouse',c:12,hit:.155,t:.5,r:1.6,p:12,b:'k',l:'m',k:2.3,fx:'body'},
 k2:{n:'Boczne|Seitkick|Side kick',c:13,hit:.16,t:.5,r:1.68,p:12,b:'k',l:'m',k:3.4,fx:'body'},
 kf:{n:'Kop na wprost|Frontkick|Push kick',c:11,hit:.145,t:.46,r:1.7,p:9,b:'k',l:'m',k:4.6,fx:'body'},
 kb:{n:'Tylne z obrotu|Drehkick|Spinning back kick',c:18,hit:.24,t:.66,r:1.68,p:17,b:'k',l:'m',k:4.6,fx:'body',yaw:1},
 kn:{n:'Kolano|Knie|Knee',c:11,hit:.12,t:.4,r:1.14,p:12,b:'k',l:'m',k:1.4,fx:'body'},
 h:{n:'Wysokie|Hoher Kick|High kick',c:17,hit:.19,t:.6,r:1.55,p:16,b:'h',l:'h',k:3,fx:'hookR'},
 i:{n:'Niskie|Lowkick|Low kick',c:8,hit:.115,t:.4,r:1.48,p:7,b:'i',l:'l',k:.6,fx:'leg'},
 l:{n:'Rzut nad głową|Überkopfwurf|Press slam',c:22,hit:.13,t:.5,r:1.22,p:17,b:'l',l:'t',k:2.4,fx:'body',grab:.72},
 lb:{n:'Śmigło|Propeller|Airplane spin',c:27,hit:.14,t:.5,r:1.22,p:20,b:'l',l:'t',k:6.4,fx:'body',grab:1.02,pose:'l',spin:1},
 lu:{n:'Z dyńki|Kopfstoß|Headbutt',c:10,hit:.11,t:.4,r:1.05,p:12,b:'l',l:'h',k:1.9,fx:'jab'},
 ld:{n:'Podcinka|Feger|Sweep',c:14,hit:.16,t:.52,r:1.5,p:8,b:'i',l:'l',k:.8,fx:'leg',fell:.85},
 dl:{n:'Szarża|Sturm|Tackle',c:22,hit:.17,t:.6,r:1.35,p:14,b:'l',l:'t',k:4.2,fx:'body',fell:1,run:4.4},
 dj:{n:'Superman|Superman|Superman',c:15,hit:.18,t:.56,r:1.6,p:14,b:'j',l:'h',k:3.6,fx:'jab',run:4.8},
 dk:{n:'Latające kolano|Flugknie|Flying knee',c:18,hit:.2,t:.6,r:1.3,p:17,b:'k',l:'h',k:3.6,fx:'up',run:5},
 A:{n:'Pięść z lotu|Flugschlag|Flying punch',c:12,hit:.13,t:.4,r:1.55,p:15,b:'j',l:'h',k:2.8,fx:'jab',run:3},
 H:{n:'Lot na głowę|Flugkick|Flying kick',c:16,hit:.14,t:.42,r:1.7,p:18,b:'k',l:'h',k:4,fx:'hookR',run:3},
 X:{n:'Podwójne salto|Doppelsalto|Double flip',c:32,hit:.62,t:.95,r:1.75,p:28,b:'k',l:'a',k:5,fx:'hookR',fell:1.1,run:2.4,wk:.8},
 o:{n:'Obrót|Drehung|Spin',c:6,hit:.26,t:.46,r:0,p:0,b:'',inv:[.05,.26],yaw:1},
 R:{n:'Pięść z obrotu|Drehschlag|Backfist',c:12,hit:.17,t:.46,r:1.5,p:15,b:'j',l:'h',k:2.8,fx:'hookL',yaw:1},
 S:{n:'Kop z półobrotu|Drehkick|Spin kick',c:17,hit:.2,t:.56,r:1.65,p:19,b:'h',l:'h',k:4,fx:'hookR',yaw:1},
 m:{n:'Poniżej pasa|Tiefschlag|Low blow',c:15,hit:.16,t:.5,r:1.45,p:12,b:'',l:'l',k:.4,fx:'body',foul:1},
 N:{n:'Gardło|Kehle|Throat',c:14,hit:.12,t:.42,r:1.35,p:10,b:'',l:'h',k:.8,fx:'up',foul:1},
 E:{n:'Oczy|Augen|Eyes',c:12,hit:.11,t:.42,r:1.35,p:8,b:'',l:'h',k:.6,fx:'jab',foul:1},
 G1:{n:'Dobitka|Nachschlag|Ground pound',c:9,hit:.19,t:.5,r:1.5,p:7,b:'',l:'g',k:0,fx:'body'},
 G2:{n:'Tupnięcie|Stampfer|Stomp',c:10,hit:.18,t:.48,r:1.5,p:8,b:'',l:'g',k:0,fx:'body'},
 w:{n:'Bęc przedmiotem|Zuschlagen|Swing',c:10,hit:.16,t:.48,r:1.6,p:14,b:'',l:'h',k:3.4,fx:'hookR'},
 r:{n:'Rzuć|Wirf|Throw',c:6,hit:.13,t:.38,r:0,p:0,b:'',l:'m',k:2.8,fx:'hookR',toss:1},
 ru:{n:'Lob|Heber|Lob',c:7,hit:.16,t:.42,r:0,p:0,b:'',l:'h',k:1.8,fx:'hookR',toss:1,pose:'r'},
 rd:{n:'Po nogach|Flachwurf|Low throw',c:7,hit:.14,t:.4,r:0,p:0,b:'',l:'l',k:1.2,fx:'leg',toss:1,pose:'r'},
 rf:{n:'Petarda|Vollwurf|Power throw',c:14,hit:.25,t:.54,r:0,p:0,b:'',l:'m',k:4.6,fx:'hookR',toss:1,pose:'r'},
 c:{n:'Łap!|Fang!|Catch!',c:2,hit:.03,t:.34,r:0,p:0,b:'',hold:.16},
 p:{n:'Podnieś|Nimm|Pick up',c:0,hit:.1,t:.3,r:0,p:0,b:''},
 n0:{n:'Odchylenie|Zurücklehnen|Lean back',c:5,hit:.08,t:.36,r:0,p:0,b:'',inv:[0,.27],step:[-1.1,0]},
 nf:{n:'Zejście|Abtauchen|Weave',c:6,hit:.09,t:.38,r:0,p:0,b:'',inv:[0,.26],step:[1.9,0]},
 nu:{n:'Krok w głąb|Seitschritt|Sidestep',c:6,hit:.08,t:.32,r:0,p:0,b:'',inv:[.02,.2],step:[.2,-4.1]},
 nd:{n:'Krok do przodu|Seitschritt|Sidestep',c:6,hit:.08,t:.32,r:0,p:0,b:'',inv:[.02,.2],step:[.2,4.1]},
 t:{n:'Prowokuj|Provokation|Taunt',c:0,hit:.34,t:.95,r:0,p:0,b:'',hold:.34}
};
const SEQ=[['j1','j2','j1','u'],['d','l'],['i','k','h'],['d','kn','h'],['d','jf','u'],['i','jb','l'],['i','k2','S'],['d','d','jf'],['j1','jb','lu','u'],['jf','d','u','jf'],['k','k2','h','S'],['d','j1','j2','j3','jf']];
const flavour={j:'j',u:'u',d:'d',k:'k',h:'h',i:'i',l:'l',b:'b'};
const illegal=m=>!!(MV[m]&&MV[m].foul);
let P,Q,time=0,clock=60,intro=0,ending=0,how='',outcome=0,shake=0,freeze=0,sparks=[],plan=[],think=0,defend=0,retreat=0,strafe=0,last=0,items=[],shots=[],banner='',bt=0,slow=0,slowRate=1,serial=0,koT=0,comboShow=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const gapOf=()=>Math.hypot(Q.x-P.x,Q.z-P.z);
function fighter(id,dir){return {id,catchT:0,uses:1,pow:1,ret:false,pounds:0,rolled:false,dir,mir:dir,x:-dir*1.35,z:0,y:0,yaw:dir*Math.PI/2,vx:0,vz:0,hp:100,shown:100,st:100,guard:false,guardAge:9,low:false,move:'',def:null,age:0,contact:false,landed:false,serial:0,hitSerial:0,hurt:0,down:0,air:null,inv:0,dash:0,dashDir:1,hits:0,combo:0,chain:0,taken:0,flash:0,item:null,history:'',meter:dir===1&&bonus===1?50:25,seq:null,lifted:false,carry:null,slowed:0,string:0,stringT:0,cringe:'',mv:0}}
function start(){
 finaleEnd(finale);finale=null;let w=useWorld(bar?'bar':'cage');
 P=fighter(hero,1);Q=fighter(enemy,-1);clock=60;intro=1.25;ending=0;shake=freeze=slow=koT=0;time=0;sparks=[];plan=[];think=.5;defend=retreat=strafe=0;
 for(let f of [P,Q]){let m=f===Q&&online()&&f.id<OWN?netModel(f.id,net.rv.s):model(f.id);m.owner='match';m.anim.reset();f.anim=m.anim;if(f.held)f.held=null}
 place([P.anim.m,Q.anim.m]);
 w.props.clear();items=bar?[[-4.3,.9,2],[-1.5,-1.65,0],[.3,-1.75,1],[1.5,-1.6,3],[4.3,1,4]].map(([x,z,id])=>({x,z,id,rest:0,mesh:null})):[[-1.9,-1.9,5],[2.1,-1.5,7]].map(([x,z,id])=>({x,z,id,rest:0,mesh:null,once:true}));shots=[];wreckReset();perfReset();bt=0;gift=mode===5?2:5;payday=0;dummyT=3;if(mode===4){P.hp=P.shown=carryHp;P.meter=Math.min(100,25+boost.meter)}growStart();
 camReset();for(let f of [P,Q])f.anim.update(f,f===P?Q:P,.016);
 show('match');voice.pause();gong();last=performance.now()
}
function msg(s,period=1){if(recOn())rec.push(['m',recText(s),period]);banner=s;bt=period}
function near(f){return items.filter(a=>a.rest<=0&&Math.hypot(a.x-f.x,a.z-f.z)<1.05).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0]}
// Kiedy można zacząć nowy ruch: od razu po trafieniu, a po pudle nieco wcześniej niż koniec animacji.
function free(f){
 if(f.hurt>0||f.down>0||f.lifted||f.carry||f.seq)return false;if(!f.move)return true;
 let d=f.def;return f.age>=(f.landed?d.hit+.05:d.r?d.t*.76:d.t*.8)
}
// Zamiana przycisku i kierunku na ruch zależnie od sytuacji
function resolve(f,b,k,v,h){
 let gap=Math.hypot(b.x-f.x,b.z-f.z);
 if(k==='m')return v<0?'E':v>0?'N':'m';
 if(k==='n')return v<0?'nu':v>0?'nd':h>0?'nf':'n0';
 if(k==='f')return f.item!==null?(v<0?'ru':v>0?'rd':h>0?'rf':'r'):incoming(f)?'c':near(f)&&!f.air?'p':f.air?'':'t';
 if(f.air)return k==='j'?'A':k==='k'?'H':k==='v'?'X':'';
 if(f.move==='o')return k==='j'?'R':k==='k'?'S':'';
 if(k==='z'||k==='v'||k==='o'||k==='t')return k;
 if(f.item!==null&&k==='j')return 'w';
 if(b.down>.45&&gap<1.75&&!b.lifted&&(k==='j'||k==='k'))return k==='j'?'G1':'G2';
 if(f.dash>0&&f.dashDir>0)return 'd'+k;
 if(k==='j')return v<0?'u':v>0?'d':h<0?'jb':h>0&&gap>1.55&&f.stringT<=0?'jf':f.stringT>0&&f.last==='j1'?'j2':f.stringT>0&&f.last==='j2'?'j3':'j1';
 if(k==='k')return v<0?'h':v>0?'i':h<0?'kb':gap<1.02?'kn':h>0&&gap>1.55&&f.stringT<=0?'kf':f.stringT>0&&f.last==='k'?'k2':'k';
 if(k==='l')return v<0?'lu':v>0?'ld':h<0?'lb':'l';
 return ''
}
function command(f,b,k,v,h){
 let m=resolve(f,b,k,v,h);if(!m)return false;
 return strike(f,m)
}
function strike(f,m){
 let b=f===P?Q:P;if(ending)return false;
 if(m==='v'){if(!free(f)||f.air)return false;if(f.st<8){tired(f);return true}f.st-=8;f.move='';f.guard=false;f.air={t:0,T:.8,H:.95};fx(120,420,.16,.2);world.fx.dust(f.x,f.z,6);return true}
 if('AHX'.includes(m)){if(!f.air||f.move||f.hurt>0)return false;if(m==='X'&&f.air.t>.45)m='H'}
 else if('RS'.includes(m)){if(f.move!=='o'||f.hurt>0)return false}
 else if(!free(f)||f.air&&!MV[m].toss&&m!=='c')return false;
 if(m==='z'){
 if(f.meter<100){if(f===P||duo())tell(f,T('Specjalny|Spezial|Special')+' '+Math.floor(f.meter)+'%',.65);return true}
 f.meter=0;f.seq=[...SEQ[f.id]];f.special=true;msg(T(roster[f.id].title).toUpperCase(),1.1);say('special1');fx(100,510,.31,.4);slow=.2;slowRate=.3;camS.zoom=1;world.fx.ring(V3(f.x,1,f.z),1.6,false,looks[f.id].trim);
 f.move='';start_(f,f.seq.shift());return true
 }
 if(m==='p'){let o=near(f);if(!o||f.item!==null)return true;f.item=o.id;f.uses=o.uses??ITEMS[o.id].u;f.pow=1;f.ret=false;if(o.once){items=items.filter(a=>a!==o);if(o.mesh)world.props.remove(o.mesh)}else{o.rest=6;o.id=Math.floor(Math.random()*ITEMS.length)}fx(580,940,.11)}
 if(MV[m].toss&&f.item===null)return true;
 if(f.st<MV[m].c){tired(f);return true}
 start_(f,m);return true
}
// w walce przez internet podpowiedź widzi tylko ten, kogo dotyczy
function tell(f,s,t){if(!online())msg(s,t);else if(f===P){quiet++;msg(s,t);quiet--}else if(rec)rec.push(['m',recText(s),t])}
function tired(f){if(f===P||duo())tell(f,T('Brak kondycji|Keine Ausdauer|Out of stamina'),.5)}
function start_(f,m){
 let d=MV[m],b=f===P?Q:P;f.st=Math.max(0,f.st-(f.special?0:d.c));f.move=m;f.def=d;f.pose=m==='t'?'t'+f.id%3:d.pose||m;f.age=0;f.contact=f.landed=false;f.serial=++serial;f.guard=false;f.low=false;f.wind=false;f.last=m;f.stringT=.62;
 if(m==='X'){f.air={t:.06,T:1.0,H:1.45};msg(T(d.n).toUpperCase()+'!',.8);fx(0,1700,.29,.29,.31)}
 if('AH'.includes(m)&&f.air)f.air.T=Math.max(f.air.T,f.air.t+.34);
 // doskok: ruch sam domyka brakujący dystans
 let gap=Math.hypot(b.x-f.x,b.z-f.z),want=gap-(d.r-.28);f.lunge=d.r?clamp(want/d.hit,0,d.run||(f.air?3.4:3.1)):0;if(d.r&&gap>d.r+1.1&&!d.run)f.lunge=Math.min(f.lunge,1.5);
 if(m==='c')f.catchT=.27+(f.id===8?.09:0);
 f.dash=0;f.aimYaw=Math.atan2(b.x-f.x,b.z-f.z);
 if(m!=='t'&&m!=='p')fx(0,d.p>11?700:1100,.15,d.p>11?.22:.15)
}
function level_(f){return f===P||duo()?1:rivalUp()+[.64,.84,.94][level]+(mode===1?stage*.035:mode===3?stage*.013+Math.min(.36,((run?.season||1)-1)*.06):mode===4?stage*.045-.08:0)}
function hit(f,b,m,o={}){
 let d=MV[m],special=f.special,air=(b.y||0)>.38,dx=b.x-f.x,dz=b.z-f.z,dist=Math.hypot(dx,dz),thrown=o.item!==undefined,lv=o.kind==='rd'?'l':o.kind==='ru'?'h':d.l;
 if(ending||b.lifted)return false;
 if(!thrown){
  if(dist>d.r+.16+(special?.25:0))return false;
  // krok w bok naprawdę schodzi z linii ciosu
  let off=Math.abs(Math.sin(Math.atan2(dx,dz)-f.aimYaw))*dist;if(off>.44&&!d.yaw&&!special)return false;
  if(d.l==='g'?!(b.down>.42)||(b.pounds||0)>1:b.down>0)return false;
  if(b.inv>0&&!special){dodged(f,b);return false}
  if(air&&(d.l==='t'||d.l==='l'||d.l==='m'&&b.y>.6))return false;
  if(d.l==='h'&&b.low&&!b.move&&!special)return false
 }else if(b.inv>0||b.down>0)return false;
 let blocked=b.guard&&d.l!=='t'&&d.l!=='g'&&b.st>=4&&(thrown&&lv==='m'||(lv==='l'?b.low:lv==='h'||lv==='a'?!b.low:true));
 let nx=dx/(dist||1),nz=dz/(dist||1),at=contactPoint(f,b,m,thrown),tier=0;
 if(blocked&&b.guardAge<.15&&!thrown&&!special){ // kontra
  f.move='';f.hurt=.5;f.hitSerial=++serial;f.cringe='';f.seq=null;f.vx-=nx*2;f.vz-=nz*2;if(b===P&&gr.p.riposte)f.hp=Math.max(Math.min(1,f.hp),f.hp-gr.p.riposte);b.meter=Math.min(100,b.meter+15);b.guardAge=1;f.anim.kick('up',.8,f.mir);slow=.22;slowRate=.35;freeze=.05;
  world.fx.ring(at,.9,false,'#7ff5e6');world.fx.star(at,.7,'#7ff5e6');spark(at,T('KONTRA!|KONTER!|PARRY!'),'#7ff5e6',0,f);fx(1400,2600,.12,.25);fx(300,90,.16,.4);if(b===P){say('conf1');count('parry')};return false}
 let dmg=thrown?ITEMS[o.item].d*(o.pow||1)*(f.id===9?1.25:1)*(o.kind==='rf'?1.3:1):m==='w'&&f.item!==null?ITEMS[f.item].d*1.35:d.p*(special?.85:1)+(roster[f.id].skill===d.b?3:0);if(!thrown&&!special)dmg*=.47;
 if(blocked){
  b.st=Math.max(0,b.st-(b.id===5?3:6));b.meter+=b.id===5?16:9;dmg=special?2:1;fx(180,53,.13,.3);f.chain=f.combo=0;f.history='';b.anim.kick('block',d.p/9,b.mir);b.vx+=nx*(1+d.k*.4);b.vz+=nz*(1+d.k*.4);
  if(b.st<=0){b.guard=false;b.hurt=.6;b.hitSerial=++serial;b.cringe='';msg(T('Garda złamana!|Deckung gebrochen!|Guard broken!'),.8)}
 }else{
  f.hits++;f.landed=true;f.combo=f.chain>0?f.combo+1:1;if(f===P){if(f.combo>meta.n.combo)count('combo',f.combo,true);if(thrown){count('thrown');if(o.ret)count('ret')}if(mode===4&&boost.leech)f.hp=Math.min(100,f.hp+boost.leech)}f.chain=1.3;b.taken=b.takenT>0?b.taken+1:1;b.takenT=.7;
  if(b.move&&b.move!=='t'&&!thrown&&b.age<(b.def.hit||0)&&b.def.p){dmg*=1.25;spark(V3(at.x,at.y+.35,at.z),T('W TEMPO!|KONTER!|COUNTER!'),'#fff4d8',0,f)}
  dmg*=Math.max(.5,1-.09*(f.combo-1));
  if(!special&&d.b){f.history=((f.combo>1?f.history:'')+d.b).slice(-3);let pair=deck.find(([s])=>f.history.endsWith(s));
   if(pair){let e=pair[0].length===2?3:6;dmg+=e;f.meter+=12;msg(T(pair[1])+'  +'+e);say('combo1');f.history='';shake=Math.max(shake,.05)}}
  if(!special&&!d.foul)f.meter+=(5+(thrown?8:d.p)*.42)*(f.id===10?1.35:1)*(f===P?gr.met:1);b.meter+=6;b.combo=0;b.chain=0;b.history='';
  b.cringe='';b.guard=false;b.seq=null;b.special=false;b.move='';b.dash=0;b.wind=false;if(b===Q)plan=[];
  b.hurt=d.l==='g'?0:(d.p<8?.23:.31)*(special?1.25:1);if(d.l==='g')b.pounds=(b.pounds||0)+1;b.flash=.07;b.hitSerial=++serial;b.anim.kick(thrown?'hookR':d.fx,.6+d.p/15,b.mir);
  let kb=d.k;if(b.taken>5&&!special&&!d.fell){kb+=3.5;b.inv=.45;b.hurt=.2} // koniec nieskończonych serii
  b.vx+=nx*kb;b.vz+=nz*kb;
  if(d.l==='l')b.st=Math.max(0,b.st-7);if(m==='i')b.slowed=1;
  if(air&&!d.fell){b.down=.95;b.vx+=nx*1.4;b.vz+=nz*1.4;b.pop=.35}
  if(d.fell||m==='kb'&&f.landed&&Math.random()<.35||m==='w'){b.down=d.fell||.8;b.pop=m==='X'?.9:.3;if(m==='dl')say('takedown1')}
  if(special&&!f.seq?.length&&!d.grab){b.down=1.05;b.pop=.8;kb*=1.4}
  if(thrown&&(lv!=='m'||o.kind==='rf'||ITEMS[o.item].big&&o.pow>1)){b.down=.85;b.pop=.35}
  if(b.item!==null&&(b.down>0||d.p>13))dropItem(b);
  let big=d.p>11||thrown;tier=d.p>12||thrown||d.fell||m==='w'?2:d.p>7?1:0;
  world.fx.star(at,[.55,.85,1.25][tier]);if(tier===2){world.fx.cloud(at,.5,.4,nx*1.6,nz*1.6);world.fx.cloud(at,.38,.34,nx*.8-nz,nz*.8+nx)}b.sq=[.05,.1,.2][tier];world.fx.ring(at,big?.85:.5,false,big?'#ffcf00':'#ffffff');world.fx.puff(at,big?11:5,['#dff6ff','#ffffff',b.id%2?'#fff3cf':'#aee3ff'],big?3:2,1.7,.022,.45);if(d.p>14&&Math.random()<.5)world.fx.puff(at,2,['#fff8e0'],1.4,3,.034,1.1);
  if(m==='k'&&Math.random()<.25)say('kick1');else if('AH'.includes(m))say('air');else if('RS'.includes(m)||m==='kb')say('spin');else if(m==='X')say('flip');
  camS.zoom=Math.max(camS.zoom,big?.8:.25);crowdU.value=Math.min(1,crowdU.value+(big?.4:.15));
  if(d.foul){msg(T(d.n).toUpperCase()+(bar?'!':T(' • FAUL −20 ★| • FOUL −20 ★| • FOUL −20 ★')),1);if(!bar)f.meter=Math.max(0,f.meter-20);b.st=Math.max(0,b.st-22);b.hurt=.75;b.cringe=m==='m'?'m':'E';say('foul');fx(1390,1700,.15,.08)}
  if(m==='w'&&f.item!==null){if(--f.uses<=0)shatter(f,at);else fx(f.item===4?760:260,f.item===4?690:120,f.item===4?.5:.12,.5)}
 }
 f.meter=Math.min(100,f.meter);b.meter=Math.min(100,b.meter);if(mode===4)dmg*=f===P?boost.pow*(thrown?boost.item:1):boost.def;if(!duo())dmg=growHit(f,b,dmg,blocked,thrown);if(b.id===11)dmg*=.9;dmg=Math.max(1,Math.round(dmg*level_(f)));b.hp=Math.max(mode===5?1:0,b.hp-dmg);growSave(b);
 if(!b.hp&&!blocked)tier=3;
 // cztery stopnie siły: dźwięk, zatrzymanie, pchnięcie kamery, wibracje i napis rosną razem
 if(blocked){shake=Math.max(shake,.012);freeze=.022;rumble(b,0,.8)}
 else{shake=Math.max(shake,[.01,.028,.062,.1][tier]);freeze=special&&f.seq?.length?Math.min(.05,STOPS[tier]):STOPS[tier];thud(tier);
  let k=[.025,.07,.16,.26][tier];camS.push.x+=nx*k;camS.push.z+=nz*k;camS.push.y+=d.fx==='up'?k*.6:-k*.2;rumble(b,tier);rumble(f,tier,.55)}
 let hs=blocked?0:WORDS[tier],w=blocked?T('BLOK|BLOCK|BLOCK'):d.l==='t'?T('ŁUP!|RUMMS!|SLAM!'):T(hs[serial%hs.length]);
 spark(at,w,blocked?paper:tier>1?paper:yellow,f.combo,f,blocked?-1:tier);
 if(!b.hp)finish(nx,nz,d);return !blocked
}
const STOPS=[.028,.055,.1,.15],WORDS=[['PAC!|PATSCH!|BAP!','PYK!|TACK!|TAP!'],['BĘC!|BAMM!|BAM!','TRACH!|ZACK!|SMACK!'],['BACH!|RUMMS!|POW!','ŁUP!|WUMMS!|WHAM!','TRZASK!|KRACH!|CRACK!'],['GRUCHOT!|KAWUMM!|KABOOM!']];
// Uderzenie z kilku warstw: im cięższe, tym niższe i dłuższe
function thud(t){
 let v=.94+Math.random()*.12;
 if(t===0){fx(230*v,70,.08,.42);fx(0,3600,.045,.42)}
 else if(t===1){fx(168*v,36,.17,.62);fx(0,2700,.08,.5)}
 else{fx(124*v,28,.32,.85);fx(62,25,.3,.62);fx(0,5600,.035,.5);fx(0,1800,.17,.55,.01)}
 if(t===3){fx(48,20,.9,.85,.03);fx(0,700,.6,.5,.05)}
}
function dodged(f,b){if(b.praise===f.serial)return;b.praise=f.serial;b.meter=Math.min(100,b.meter+10);spark(b.anim.pts.head.clone(),T('UNIK!|VORBEI!|DODGE!'),'#aefaff',0,f);if(b===P||duo()){slow=.2;slowRate=.4}fx(0,3200,.16,.2)}
function contactPoint(f,b,m,thrown){let q=b.anim.pts,d=MV[m],y=q[thrown||d.l==='h'||d.fx==='jab'||d.fx==='up'?'head':d.fx==='leg'?'knee':m==='m'?'groin':'chest'].clone();let l=Math.hypot(b.x-f.x,b.z-f.z)||1;y.x-=(b.x-f.x)/l*.2;y.z-=(b.z-f.z)/l*.2;let c=cam.position;y.addScaledVector(V3(c.x-y.x,0,c.z-y.z).normalize(),.22);return y}
function spark(v,str,color,combo,f,tier=-1){if(recOn())rec.push(['p',[r3(v.x),r3(v.y),r3(v.z)],recText(str),color,combo,tier,f===Q?1:0,0]);sparks.push({p:v.clone(),t:.42,tier,rot:(Math.random()-.5)*.3,str,color,combo,dir:f===P?1:-1});if(sparks.length>5)sparks.shift()}
function shatter(f,at){world.fx.puff(at,22,ITEMS[f.item??0].c,3.4,2.6,.05,.9);f.item=null;fx(0,5200,.26,.5);fx(900,260,.12,.15)}
// ---------- PRZEDMIOTY ----------
const GR=9.5,pick_=a=>a[Math.floor(Math.random()*a.length)];
// Czy coś leci do zawodnika na tyle blisko, że warto łapać?
function incoming(f){return shots.find(s=>{let d=Math.hypot(s.x-f.x,s.z-f.z);if(s.from===f&&s.t<.35)return false;if(s.hot)return s.to===f&&d<3.6;return s.y>.45&&d<1.35})}
function toss(f,b,id,kind,o={}){
 let I=ITEMS[id],dx=b.x-f.x,dz=b.z-f.z,l=Math.hypot(dx,dz)||1,x=f.x+dx/l*.45,z=f.z+dz/l*.45,y=(f.y||0)+(kind==='rd'?1.0:1.55);
 let sp=(kind==='rf'?12.5:kind==='rd'?8.4:9.4)*I.w*(f===Q&&!duo()?[.74,.84,.95][level]:1),T1=kind==='ru'?.62+l*.07:Math.max(.07,(l-.45)/sp),tx=b.x+clamp(b.wx||0,-3,3)*T1*.55,tz=b.z+clamp(b.wz||0,-3,3)*T1*.55,ty=(kind==='rd'?.14:kind==='ru'?1.5:1.25)+(kind==='rd'?0:(b.y||0)*.7);
 shots.push({serial:++serial,from:f,to:b,id,kind,x,y,z,vx:(tx-x)/T1,vz:(tz-z)/T1,vy:(ty-y)/T1+.5*GR*T1,t:0,spin:0,hot:true,pow:o.pow||1,ret:!!o.ret,uses:o.uses??I.u})
}
function dropItem(f){let a=Math.random()*6.28;shots.push({from:f,to:null,id:f.item,kind:'drop',x:f.x,y:(f.y||0)+1.1,z:f.z,vx:Math.cos(a)*1.3,vz:Math.sin(a)*1.3,vy:2.4,t:0,spin:0,hot:false,pow:1,uses:f.uses});f.item=null}
// Publiczność albo barman dorzuca przedmiot. Można go podnieść albo złapać w powietrzu.
let gift=6;
function supply(dt){
 gift-=dt;if(gift>0||items.filter(a=>a.once).length+shots.length>3)return;gift=mode===5?5:8+Math.random()*5;
 let a=bar?Math.PI+(Math.random()-.5)*1.6:Math.random()*6.283,R0=bar?3.6:6.4,x=Math.sin(a)*R0*(bar?1.3:1),z=Math.cos(a)*R0,m=.5+Math.random()*.9,b=Math.random()*6.283,tx=(P.x+Q.x)/2+Math.cos(b)*m,tz=clamp((P.z+Q.z)/2+Math.sin(b)*m,-1.8,2.1),T1=1.25,id=Math.floor(Math.random()*ITEMS.length);
 shots.push({from:null,to:null,id,kind:'gift',x,y:2.5,z,vx:(tx-x)/T1,vz:(tz-z)/T1,vy:(.2-2.5)/T1+.5*GR*T1,t:0,spin:0,hot:false,pow:1,uses:ITEMS[id].u,tx,tz,T1});
 msg((bar?T('Barman podaje|Der Wirt wirft|From the bar'):T('Od publiczności|Aus dem Publikum|From the crowd'))+': '+T(ITEMS[id].n)+'!',1.2);fx(400,700,.2,.15)
}
function caught(f,s){
 let q=f.catchT>(f.id===8?.24:.17),p=V3(s.x,s.y,s.z);f.item=s.id;f.uses=s.uses;f.pow=s.hot?Math.min(2.2,s.pow*1.3):1.1;f.ret=!!s.hot;f.catchT=0;f.move='';f.hurt=0;f.meter=Math.min(100,f.meter+(q?22:12));
 spark(p,T(q?'IDEALNIE!|PERFEKT!|PERFECT!':'ZŁAPANE!|GEFANGEN!|CAUGHT!'),'#7ff5e6',0,f);world.fx.ring(p,q?1.1:.8,false,'#7ff5e6');fx(520,1240,.13,.32);fx(180,90,.1,.4);crowdU.value=1;if(s.hot){slow=.2;slowRate=.4}
 rumble(f,1);if(f===P)count('catch');else{plan=[];think=.28}
}
function burst(s){world.fx.puff(V3(s.x,Math.max(.1,s.y),s.z),18,ITEMS[s.id].c,3,2.4,.045,.8);fx(0,4300,.3,.45);if(s.id===4)fx(760,690,.4,.3)}
function settle(s){let old=items.filter(a=>a.once);if(old.length>4){let o=old[0];items=items.filter(a=>a!==o);if(o.mesh)world.props.remove(o.mesh)}items.push({x:s.x,z:s.z,id:s.id,rest:0,mesh:null,once:true,uses:s.uses})}
function fly(dt){
 for(let i=0;i<shots.length;i++)for(let j=i+1;j<shots.length;j++){let a=shots[i],b=shots[j];if(a.hot&&b.hot&&a.from!==b.from&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.62){for(let s of [a,b]){s.hot=false;s.vx*=-.3;s.vz*=-.3;s.vy=3}let p=V3((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);world.fx.star(p,.9);spark(p,T('ZDERZENIE!|KRACH!|CLASH!'),yellow,0,P);fx(300,80,.2,.6)}}
 let keepS=[];for(let s of shots){
  let I=ITEMS[s.id],gone=false;s.t+=dt;s.vy-=GR*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.spin+=dt*(s.hot?16:9);
  for(let f of [P,Q])if(!gone&&f.catchT>0&&f.item===null&&!(s.from===f&&s.t<.35)&&Math.hypot(s.x-f.x,s.z-f.z)<(f.id===8?1.12:.92)&&s.y-f.y<2.5){caught(f,s);gone=true}
  if(!gone&&s.hot&&!ending){let b=s.to,h=s.y-(b.y||0),d=Math.hypot(b.x-s.x,b.z-s.z);
   if(d<.4&&!b.lifted&&(s.kind==='rd'?h<.5&&h>-.12:h>.1&&h<1.98)&&!(b.low&&!b.guard&&s.kind!=='rd'&&s.kind!=='ru'&&h>.95)){
    if(b.inv>0||b.down>0){if(b.inv>0&&!(b.down>0)&&!b.rolled)dodged(s,b);s.hot=false}
    else{let ok=hit(s.from,b,s.kind,{item:s.id,kind:s.kind,pow:s.pow,ret:s.ret});s.hot=false;if(I.brk&&ok){burst(s);gone=true}else{s.vx*=-.28;s.vz*=-.28;s.vy=2.7;if(!I.brk)s.uses--;if(s.uses<=0)gone=true}}}}
  if(!gone&&(s.kind!=='gift'||s.t>1)&&s.y<2.3){let n=world.bound(s);if(n){let v=s.vx*n.nx+s.vz*n.nz;if(v<0){s.vx-=1.6*v*n.nx;s.vz-=1.6*v*n.nz;if(n.i!==undefined)netRec(['b',n.i||0],()=>world.bump(n.i));fx(420,120,.15,.2);if(bar&&v<-4)smash(s.x,s.z,.2,s.vx,s.vz);if(!I.b)s.hot=false}}}
  if(!gone&&s.y<I.y&&s.vy<0){s.y=I.y;
   if(s.kind==='rd'&&s.hot&&s.t<1.3){s.vy=0;s.vx*=1-dt*.6;s.vz*=1-dt*.6}
   else if(I.brk&&s.hot){burst(s);gone=true}
   else{s.hot=false;let k=I.b||.36;if(-s.vy*k>.9&&s.t<3.5){s.vy*=-k;s.vx*=.62;s.vz*=.62;fx(s.id===4?700:190,s.id===4?600:90,.09,.22)}else{settle(s);gone=true}}}
  if(s.t>5)gone=true;if(gone){if(s.mesh)world.props.remove(s.mesh)}else keepS.push(s)
 }shots=keepS
}
// Zawodnik wpada na mebel: dodatkowe obrażenia, ale nigdy nokaut
function furniture(f,n){
 if(!n||ending)return;let o=f===P?Q:P;f.hp=Math.max(Math.min(f.hp,1),f.hp-5);o.meter=Math.min(100,o.meter+8);f.hurt=Math.max(f.hurt,.3);freeze=Math.max(freeze,.06);shake=Math.max(shake,.07);rumble(f,2);
 msg(T('Prosto w meble!|Ab in die Möbel!|Into the furniture!'),.9)
}
// Chwyt: rywal trafia nad głowę i dopiero potem na matę
function grab(f,b){let d=f.def;f.carry={t:0,T:d.grab,spin:d.spin,m:f.move,yaw:f.yaw};b.lifted=true;b.move='';b.guard=false;b.seq=null;b.hurt=0;b.air=null;b.vx=b.vz=0;if(b===Q)plan=[];f.landed=true;fx(160,330,.3,.3);msg(T(d.n).toUpperCase()+'!',.9);say('takedown1');camS.zoom=.5}
function carry(f,b,dt){
 let c=f.carry;c.t+=dt;let u=c.t/c.T,s=Math.sin(f.yaw),k=Math.cos(f.yaw),up=ease(u/.36),out=u>.74?(u-.74)/.26:0;
 f.spinYaw=c.spin?TAU*1.999*ease((u-.2)/.6):0;f.carryU=u;
 let fw=lerp(.75,.12,up)+out*1.15,x=f.x+s*fw,z=f.z+k*fw;b.x=x;b.z=z;b.y=0;b.ly=up*(1.18)*looks[f.id].hs*(1-out*out);b.yaw=f.yaw+Math.PI+(c.spin?f.spinYaw+1.57*up:0);
 world.bound(b);
 if(u>=1){let d=MV[c.m];f.carry=null;f.spinYaw=0;b.lifted=false;b.ly=0;b.y=0;b.yaw=f.yaw+Math.PI;f.aimYaw=f.yaw;b.inv=0;f.move='';let sp=f.special;f.def=d;b.down=0;
  let r=d.r;d.r=9;hit(f,b,c.m);d.r=r;f.special=false;b.hurt=0;b.down=c.spin?1.35:1.15;b.pop=c.spin?.5:.16;b.vx=s*d.k;b.vz=k*d.k;shake=.1;freeze=.12;camS.push.y-=.16;rumble(b,2);rumble(f,2,.6);furniture(b,smash(b.x,b.z,.45,b.vx,b.vz));for(let i=0;i<4;i++)world.fx.cloud(V3(b.x,.16,b.z),.6,.5,Math.cos(i*1.57+.6)*1.7,Math.sin(i*1.57+.6)*1.7);world.fx.ring(V3(b.x,.05,b.z),1.9,true);world.fx.dust(b.x,b.z,18);fx(58,24,.4,.8)}
}
function finish(nx=0,nz=0,d){
 if(ending)return;outcome=Math.sign(P.hp-Q.hp);how=outcome===0?'60 s':!P.hp||!Q.hp?'K.O.':'Na punkty|Punktsieg|On points';
 ending=how==='K.O.'?1.9:1.84;koT=0;
 if(duo()){if(outcome)duoScore[outcome===1?0:1]++}else{record[outcome===1?0:outcome===0?2:1]++;save()}
 if(duo());else if(outcome===1){earn(mode===4?40+stage*10:80+level*40+(how==='K.O.'?20:0)+(mode===3?60:0));meta.n.wins++;if(P.hp>75&&mode!==4)meta.n.clean++;if(!meta.n.heroes.includes(hero))meta.n.heroes.push(hero);if(stage===opponents.length-1){if(mode===1){meta.n.tour++;earn(150)}if(mode===3)meta.n.career++}}else earn(20);if(!duo())checkGoals();growFinish();
 if(mode===3&&outcome===1){run.money+=250+stage*100+(bonus===2?150:0);run.fans+=75+P.hits*3+(Q.hp===0?50:0);run.stage=stage+1;persist()}
 for(let f of [P,Q]){f.guard=f.wind=f.low=false;f.seq=null;f.mv=0;if(!f.hp&&!f.lifted){f.move='';f.down=9;f.ko=true;f.pop=.95;f.vx+=nx*2.2;f.vz+=nz*2.2}else if(f.hp&&how!=='K.O.')f.sad=outcome!==(f===P?1:-1)&&outcome!==0}
 if(how==='K.O.'){slow=.85;slowRate=.22;crowdU.value=1}
 gong();if(outcome)say(outcome===1&&(mode===3||mode===1)&&stage===opponents.length-1?'champ1':how==='K.O.'?Math.random()>.5?'ko1':'ko2':'decision1',true)
}
// ---------- PRZECIWNIK ----------
function ai(dt){
 if(mode===5)return dummy(dt);
 // lecący przedmiot: rywal łapie, schodzi z linii albo zasłania się
 let s=shots.find(s=>s.hot&&s.to===Q&&!s.seen&&Math.hypot(s.x-Q.x,s.z-Q.z)<Math.hypot(s.vx,s.vz)*.2+.4);
 if(s){s.seen=1;let r=Math.random(),c=[.08,.2,.34][level]+(Q.id===8?.25:0);if(free(Q)||!Q.move){if(r<c&&Q.item===null)strike(Q,'c');else if(r<c+.16+.05*level)strike(Q,pick_(['nu','nd']));else if(r<c+.42){defend=.3;Q.dl=s.kind==='rd';plan=[]}}}
 let gap=gapOf();think-=dt;defend-=dt;retreat-=dt;strafe=Math.abs(strafe)<=dt?0:strafe-Math.sign(strafe)*dt;Q.guard=false;Q.low=false;
 if(Q.hurt>0||Q.down>0||Q.lifted||Q.carry||Q.seq){plan=[];Q.wind=false;return 0}
 let hard=level+(mode===1?stage*.18:mode===3?stage*.09+Math.min(1,((run?.season||1)-1)*.2):mode===4?stage*.14:0),R=Math.random;
 // reakcja na atak gracza, raz na każdy ruch
 if(P.move&&P.def.p&&!P.contact&&Q.seen!==P.serial&&gap<2.2&&!Q.move){
  let react=.05+(.09-.03*Math.min(2,hard));if(P.age>react){Q.seen=P.serial;let same=P.repeats>2?.16:0,c=.10+.13*hard+same;
   if(R()<c){if(P.def.l==='t'||R()<.3){plan=[];Q.wind=false;strike(Q,P.def.l==='t'?'n0':R()<.5?'nu':R()<.5?'nd':'n0')}else{defend=.34;Q.dl=P.def.l==='l'&&R()<.6+.15*hard;plan=[];Q.wind=false}}}}
 if(Q.move&&!free(Q))return 0;
 if(Q.air){if(gap<1.9&&Q.air.t>.16&&!Q.move)strike(Q,R()<.6?'H':'A');return 0}
 if(plan.length&&think<=0){
  let m=plan[0],d=MV[m]||{r:1.5};if(gap<=(d.r||1.5)+.25||m==='z'||'vop'.includes(m)){Q.wind=false;if(strike(Q,m)){plan.shift();think=plan.length?.02:.5-.13*Math.min(2.5,hard)+R()*.45}return 0}
  if((Q.wait=(Q.wait||0)+dt)>.7){plan=[];Q.wait=0;Q.wind=false}return 1
 }else Q.wait=0;
 if(defend>0){Q.guard=true;Q.low=!!Q.dl;return 0}
 if(think<=0&&!plan.length){
  let pick=a=>a[Math.floor(R()*a.length)],sk={j:['j1','j2','j3'],u:['d','u'],d:['d','d','jf'],k:['k','k2'],h:['i','h'],i:['i','i','h'],l:['l'],b:['jb','l']}[roster[Q.id].skill];
  if(P.down>.5){if(gap<1.7&&(P.pounds||0)<1&&R()<.2+.2*hard)plan=[pick(['G1','G2'])];else retreat=.35;think=.1}
  else if(Q.st<16){retreat=.5;defend=R()<.5?.5:0;think=.6}
  else if((Q.item!==null||near(Q))&&R()<.6){plan=[Q.item===null?'p':gap<1.7?'w':pick(['r','r','ru','rd','rf'])];think=.12;if(plan[0][0]==='r'||plan[0]==='p'){strike(Q,plan.shift());think=.45}return 0}
  else if(Q.meter>=100&&gap<1.8){plan=['z'];think=.22;Q.wind=true}
  else if(gap>2.5){let r=R();if(r<.12+.05*hard)plan=[pick(['dj','dk','dl'])];else if(r<.17)strike(Q,'t');else if(r<.3)strafe=(R()<.5?-1:1)*.5;think=.25}
  else if(gap>1.75){let r=R();if(r<.13+.03*hard){strike(Q,'v');think=.3}else if(r<.27)plan=[pick(['dj','dk','kf','jf'])];else if(r<.5)strafe=(R()<.5?-1:1)*(.3+R()*.5);else if(r<.62)strike(Q,pick(['nu','nd']));else plan=[pick(['j1','kf','k','i'])];Q.wind=!!plan.length;think=plan.length?.17-.04*Math.min(2,hard):.22}
  else{let r=R();
   if(P.guard&&r<.45)plan=[P.low?pick(['h','u']):pick(['l','i','lb','ld'])];
   else if(r<.32)plan=[...sk];else if(r<.42)retreat=.35;else if(r<.5)defend=.4;
   else plan=[...pick([['j1','j2'],['j1','j2','j3'],['j1','j2','k'],['d','u'],['i','jf'],['kn'],['jb','kn'],['l'],['k'],['h'],['ld'],['kb'],['j1','i'],['lu'],['lb'],['j1',bar?'m':'j2','h'],['u']])].slice(0,1+Math.round(R()*(1+hard*.7)));
   Q.wind=!!plan.length;think=plan.length?.2-.045*Math.min(2.4,hard)+R()*.1:.2}
 }
 if(retreat>0)return -1;return gap>1.62?1:gap<1.0&&!plan.length?-.6:0
}
// Trening: rywal nie atakuje, tylko co chwilę rzuca przedmiotem do złapania
function dummy(dt){
 dummyT-=dt;Q.guard=Q.low=false;let g=gapOf();
 if(dummyT<0&&!Q.move&&!Q.down&&Q.hurt<=0&&!Q.lifted&&!P.down&&!shots.some(s=>s.hot)){dummyT=4;if(g>1.7){Q.item=pick_([1,3,4,5,7]);Q.uses=9;Q.pow=.5;Q.ret=false;strike(Q,'r')}}
 if(bt<=0&&time%9<dt)msg(T(pick_(['F tuż przed trafieniem: łapiesz przedmiot|F kurz vor dem Treffer: fangen|F just before impact: catch it','J J J: szybka seria|J J J: schnelle Serie|J J J: quick string','W + F lob, S + F po nogach, D + F petarda|W + F Heber, S + F flach, D + F Vollwurf|W + F lob, S + F low, D + F power throw','B tuż przed ciosem: kontra|B kurz vor dem Schlag: Konter|B just before a strike: parry'])),4);
 return 0
}
// ---------- KROK SYMULACJI ----------
function locomote(f,b,h,side,guard,dt){
 let ok=f.hurt<=0&&f.down<=0&&!f.lifted&&!f.carry,dx=b.x-f.x,dz=b.z-f.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,sp=roster[f.id].speed/300*(duo()?1:f===Q?[.75,.88,1][level]:(mode===4?boost.fast:1)*gr.fast),v=0,s=0;
 f.guard=!!(ok&&guard&&(!f.move||free(f)&&f.landed)&&!f.air&&f.st>0&&!f.seq);if(f.guard&&f.move)f.move='';f.guardAge=f.guard?f.guardAge+dt:0;
 if(ok){
  if(f.dash>0){f.dash-=dt;v=5.4*f.dashDir*sp;if(f.dashDir>0&&l<.95)v=0}
  else if(!f.move||f.move==='o'||f.age>f.def.t*.76)v=h*(h>0?2.25:1.9)*sp*(f.guard?.42:1)*(f.low?.4:1)*(f.slowed>0?.6:1);
  if(!f.move&&!f.guard)s=side*1.5*sp;
  if(f.air)v=h*2.6;
  if(f.move){let d=f.def;if(f.age<d.hit){if(f.lunge&&l>.86)v=Math.max(v,f.lunge)}if(d.step&&f.age<.24){v=d.step[0]*1.4;s=d.step[1]*(f===P||duo()?1:-1)}}
 }
 // przyspieszenie zamiast skoku prędkości
 let k=1-Math.exp(-dt*(f.dash>0||f.move?40:17));f.wv=(f.wv||0)+(v-(f.wv||0))*k;f.ws=(f.ws||0)+(s-(f.ws||0))*k;f.mv=Math.abs(f.wv)>.25&&!f.move?Math.sign(f.wv):0;
 // „w głąb” zawsze względem kamery
 let cs=f===P||online()?1:-1,px=-nz*cs,pz=nx*cs;let sd=f===P?1:-1;
 f.x+=(nx*f.wv+px*f.ws*sd*sd)*dt+f.vx*dt;f.z+=(nz*f.wv+pz*f.ws*sd*sd)*dt+f.vz*dt;let fr=Math.exp(-(f.down>0?3.4:6.2)*dt);f.vx*=fr;f.vz*=fr;
 if(!f.move&&f.hurt<=0)f.st=Math.min(100,f.st+dt*(f.guard?12:34)*(f===P?gr.st*(mode===4?boost.st:1):1));
 // obrót w stronę rywala
 if(!f.lifted&&!(f.down>0)&&!f.carry){let w=Math.atan2(dx,dz),d=w-f.yaw;d-=TAU*Math.round(d/TAU);let lock=f.move&&f.def.r&&f.age>f.def.hit*.55;f.yaw+=d*(1-Math.exp(-dt*(lock?2:22)));if(!lock&&f.move)f.aimYaw=w}
}
function advance(f,b,dt){
 for(let k of ['hurt','flash','chain','inv','slowed','takenT','stringT'])f[k]=Math.max(0,(f[k]||0)-dt);
 if(!f.chain)f.combo=0;f.shown+=(f.hp-f.shown)*(1-Math.exp(-dt*3.2));
 if(f.down>0){let c=ctlOf(f),any=c&&!ending&&busy(c);if(!f.ko)f.down=Math.max(0,f.down-dt*(any?1.7:1));if(f.down===0){f.inv=.5;f.hurt=0;f.rolled=false;f.pounds=0}}
 if(f.pop){f.popV=f.pop*4.3;f.pop=0;f.y=Math.max(f.y,.02);f.air=null;f.falling=true}
 if(f.falling){f.y+=f.popV*dt;f.popV-=11*dt;if(f.y<=0){f.y=0;if(f.popV<-2&&!f.bounced){f.popV*=-.34;f.bounced=true;world.fx.dust(f.x,f.z,9);world.fx.cloud(V3(f.x-.25,.14,f.z),.5,.45,-1.2);world.fx.cloud(V3(f.x+.25,.14,f.z),.5,.45,1.2);furniture(f,smash(f.x,f.z,.35,f.vx,f.vz));rumble(f,1);fx(70,30,.18,.45);f.anim.kick('body',.5,f.mir);shake=Math.max(shake,.03)}else{f.falling=f.bounced=false}}}
 if(f.air){f.air.t+=dt;let u=f.air.t/f.air.T;f.y=4*u*(1-u)*f.air.H;if(u>=1){f.y=0;f.air=null;if(f.move&&'AHX'.includes(f.move))f.move='';world.fx.dust(f.x,f.z,8);fx(86,37,.12,.26);f.anim.sv[7]-=2.2}}
 if(f.carry){carry(f,b,dt);return}
 if(f.move){
  let d=f.def;f.age+=dt;if(d.inv&&f.age>=d.inv[0]&&f.age<d.inv[1])f.inv=Math.max(f.inv,.02);
  if(!f.contact&&f.age>=d.hit){f.contact=true;
   if(!ending){
    if(d.toss){if(f.item!==null){toss(f,b,f.item,f.move,{pow:f.pow,ret:f.ret,uses:f.uses});f.item=null;say('throw1')}}
    else if(f.move==='t'){f.meter=Math.min(100,f.meter+14);crowdU.value=1;fx(300,520,.2,.18);if(f===P&&Math.random()<.4)say('conf1')}
    else if(d.grab){let gap=Math.hypot(b.x-f.x,b.z-f.z);if(gap<=d.r+.18&&!b.down&&!b.lifted&&!b.carry&&(b.inv<=0||f.special)&&b.y<.38)grab(f,b);else if(b.inv>0&&gap<d.r+.2)dodged(f,b)}
    else if(d.p){hit(f,b,f.move);if(bar&&d.p>11&&d.l!=='g')smash(f.x+Math.sin(f.yaw)*.9,f.z+Math.cos(f.yaw)*.9,-.1,Math.sin(f.yaw)*3,Math.cos(f.yaw)*3)}
   }}
  if(f.seq&&!f.carry&&f.contact&&f.age>=d.hit+.1){if(f.seq.length){let m=f.seq.shift();start_(f,m);f.lunge=Math.max(f.lunge,2.2)}else{f.seq=null}}
  if(f.age>=d.t&&!f.carry){f.move='';if(!f.seq)f.special=false}
 }else if(f.seq&&!f.seq.length)f.seq=null
}
let dummyT=3;
function drive(f,b,c,dt){f.low=vertical(c)>0&&!f.move&&!f.air&&f.down<=0&&f.hurt<=0;locomote(f,b,horizontal(c),0,held('b',c),dt)}
function tick(dt){
 if(freeze>0){freeze-=dt;return false}
 time+=dt;bt-=dt;shake=Math.max(0,shake-dt*.22);crowdU.value+=(.22-crowdU.value)*dt*.5;
 sparks=sparks.filter(s=>(s.t-=dt)>0);
 if(intro>0){intro-=dt;if(intro<=.46&&intro+dt>.46)say(bar?'brawl1':Math.random()>.5?'fight':'start2',true);if(intro>.25)return true}
 if(ending){ending-=dt;koT+=dt;if(ending<1.1&&outcome){let w=outcome===1?P:Q;if(!w.carry&&!w.air&&!w.move)w.win=true}if(ending<=0){after();return true}
  for(let f of [P,Q])locomote(f,f===P?Q:P,0,0,false,dt)
 }else{
  if(mode!==5)clock=Math.max(0,clock-dt);if(mode!==5&&clock<=10&&clock+dt>10)say('last10');if(!clock){finish();return true}
  flush();drive(P,Q,ctls[0],dt);
  if(duo())drive(Q,P,ctls[1],dt);else{let h=ai(dt);locomote(Q,P,h,Math.sign(strafe),defend>0,dt)}
  for(let it of items)it.rest-=dt;
  if(mode!==5||!shots.length)supply(dt)
 }
 fly(dt);advance(P,Q,dt);advance(Q,P,dt);
 for(let f of [P,Q]){f.catchT=Math.max(0,(f.catchT||0)-dt);f.wx=(f.x-(f.ox??f.x))/dt;f.wz=(f.z-(f.oz??f.z))/dt;f.ox=f.x;f.oz=f.z}
 if(mode===5)for(let f of [P,Q]){f.st=Math.max(f.st,60);if(!f.takenT&&!f.chain)f.hp=Math.min(100,f.hp+dt*45)}
 let dx=Q.x-P.x,dz=Q.z-P.z,d=Math.hypot(dx,dz)||.001,min=P.lifted||Q.lifted?0:P.down>0||Q.down>0?.62:.8;
 if(d<min&&!(P.y>.75||Q.y>.75)){let k=(min-d)/2/d;P.x-=dx*k;P.z-=dz*k;Q.x+=dx*k;Q.z+=dz*k}
 for(let f of [P,Q]){furniture(f,wreckTouch(f));let v=Math.hypot(f.vx,f.vz),n=world.bound(f);if(n&&v>2.6&&!(f.bump>time)&&f.vx*n.nx+f.vz*n.nz<0){f.bump=time+.6;f.vx=n.nx*v*.55;f.vz=n.nz*v*.55;f.hurt=Math.max(f.hurt,.3);furniture(f,smash(f.x,f.z,.3,-n.nx*v,-n.nz*v));rumble(f,1);netRec(['b',n.i||0],()=>world.bump(n.i));fx(420,90,.3,.35);fx(0,1500,.24,.4);shake=Math.max(shake,.045);if(!bar)msg(T('Siatka!|Ins Gitter!|Into the fence!'),.6)}}
 return true
}
// ---------- OBRAZ ----------
let g;const names2D=null;
function p2(d,c,w=0,s=ink){let q=new Path2D(d);if(c){g.fillStyle=c;g.fill(q)}if(w){g.lineWidth=w;g.strokeStyle=s;g.stroke(q)}}
function at(x,y,r=0,a=1,b=a){g.save();g.translate(x,y);g.rotate(r);g.scale(a,b)}
function end(){g.restore()}
function word(s,x,y,size,color=paper,align='center',border=0){
 g.textAlign=align;g.textBaseline='middle';g.font=size+'px Gro, sans-serif';g.lineJoin='round';
 if(border){g.lineWidth=border;g.strokeStyle=ink;g.strokeText(s,x,y)}
 g.fillStyle=color;g.fillText(s,x,y)
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function hud(f){
 let a=f===P,dir=f.dir,c=f.hp<25&&Math.sin(time*12)>0?'#ffcf00':a?'#fa4835':'#3aa6ff';
 at(a?40:1240,22,0,dir,1);g.transform(1,0,-.17,1,0,0);
 rect(0,-6,521,89,'#07101bf2');rect(5,37,511,23,'#442d38');rect(5,37,511*f.shown/100,23,'#fff0c4');rect(5,37,511*f.hp/100,23,c);rect(5,37,511*f.hp/100,5,'#fff6');rect(5,65,511,11,'#403939');rect(5,65,511*f.st/100,11,yellow);rect(0,81,521,16,ink);rect(5,84,f.meter*5.11,9,f.meter>=100?(Math.sin(time*14)>0?paper:'#35e4cf'):'#35e4cf');end();
 word((local2()?a?'1P  ':'2P  ':'')+nm(f.id).toUpperCase(),a?52:1228,38,32,paper,a?'left':'right');
 word(f.hp,a?541:739,38,31,c,a?'right':'left');
 if(f.combo>1)word(f.combo+' '+T('TRAFIENIA|TREFFER|HITS'),a?46:1234,150,44+Math.min(20,f.combo*3),yellow,a?'left':'right',9)
}
function animate(dt){for(let f of [P,Q])f.anim.update(f,f===P?Q:P,dt)}
function syncProps(){
 for(let it of items){if(!it.mesh||it.shown!==it.id){if(it.mesh)world.props.remove(it.mesh);it.mesh=itemMesh(it.id);it.shown=it.id;world.props.add(it.mesh)}it.mesh.visible=it.rest<=0;let on=P.item===null&&near(P)===it||local2()&&Q.item===null&&near(Q)===it;it.mesh.position.set(it.x,ITEMS[it.id].y+(on?.08+.05*Math.sin(time*7):0),it.z);it.mesh.rotation.y=it.x+(on?time*2:0);it.mesh.scale.setScalar(on?1.18:1.08)}
 for(let s of shots){if(!s.mesh){s.mesh=itemMesh(s.id);world.props.add(s.mesh)}s.mesh.position.set(s.x,s.y,s.z);s.mesh.rotation.set(s.spin,.4,s.spin*.4)}
 for(let f of [P,Q]){if(f.item!==null&&(!f.held||f.heldId!==f.item)){if(f.held)world.props.remove(f.held);f.held=itemMesh(f.item);f.heldId=f.item;world.props.add(f.held)}if(f.item===null&&f.held){world.props.remove(f.held);f.held=null}if(f.held){f.held.position.copy(f.anim.pts.handR);f.held.position.y+=.1;f.held.rotation.set(-.3,f.yaw,0)}}
}
const LIMB={j1:'handL',j3:'handL',N:'handL',E:'handL',k2:'footA'},KICK=['k','kf','kb','h','i','ld','H','X','S','m','G2','kn','dk'];
function trails(){
 [P,Q].forEach((f,k)=>{let d=f.def,on=f.move&&d&&d.p&&!d.grab&&f.age>d.hit*.35&&f.age<d.hit+.09,l=LIMB[f.move]||(KICK.includes(f.move)?'footB':'handR');world.fx.trail(k,f.anim.pts[l],on,f.special?looks[f.id].trim:d&&d.p>11?'#ffcf00':'#ffffff',d&&d.p>11?.12:.075)})
}
function draw(dt=0,o={}){
 camera(dt,P,Q,Object.assign({intro,shake,ko:how==='K.O.'&&ending?sat(koT/1.5):0},o));if(!o.quiet){syncProps()}wreckStep(slow>0?dt*slowRate:dt);[P,Q].forEach((f,k)=>world.fx.dizzy(k,f.anim.pts.head,f.down>.15&&!f.lifted&&!f.falling||f.cringe==='E'&&f.hurt>0||f.hurt>.35));render(dt);
 g=ring.getContext('2d');g.clearRect(0,0,1280,720);g.lineCap='round';g.lineJoin='round';if(o.clean)return;
 controls();
 // linie prędkości przy zwolnieniach i dużych trafieniach
 let sl=Math.max(slow>0?.55:0,camS.zoom*.45);if(sl>.12){g.globalAlpha=Math.min(.5,sl);let n=30,sd=Math.floor(uTime.value*24);for(let i=0;i<n;i++){let a=i/n*6.283+((sd*7+i*13)%9)*.02,r=470+((i*37+sd*11)%130);at(640,370,a);p2('M'+r+' 0L1100 -'+(5+i%4*4)+'V'+(5+i%3*4)+'Z','#fff8dd');end()}g.globalAlpha=1}
 for(let f of humans()){let nearest=near(f);if(nearest&&f.item===null&&!ending&&!incoming(f)&&!(f.down>0)){let [x,y]=toScreen(V3(nearest.x,.75,nearest.z));y+=Math.sin(time*7)*4;cap(itemKey(f),x,y,20,yellow,4)}}
 // lecący przedmiot: F z domykającym się pierścieniem, a dla rzutu z trybun cień w miejscu lądowania
 for(let s of shots)if(s.kind==='gift'&&s.t<s.T1){let [x,y]=toScreen(V3(s.tx,.03,s.tz)),u=s.t/s.T1;g.beginPath();g.ellipse(x,y,62-26*u,20-8*u,0,0,7);g.lineWidth=6;g.strokeStyle=ink;g.stroke();g.lineWidth=3;g.strokeStyle='#7ff5e6';g.stroke()}
 for(let f of humans()){
  let inc=f.item===null&&!ending&&!(f.down>0)&&incoming(f);if(inc){let [x,y]=toScreen(V3(f.x,1.95+f.y,f.z)),d=Math.hypot(inc.x-f.x,inc.z-f.z);cap(itemKey(f),x,y,24,d<1.9?'#7ff5e6':paper,5);g.beginPath();g.arc(x,y,28+d*20,0,7);g.lineWidth=5;g.strokeStyle='#7ff5e6';g.stroke()}
  if(f.down>.1&&!f.ko&&!ending&&!f.lifted){let [x,y]=toScreen(V3(f.x,1.05,f.z));word(T('WSTAWAJ!|AUFSTEHEN!|GET UP!'),x,y,38+4*Math.sin(time*18),yellow,'center',9)}
  if(f.st<10&&!ending){let [x,y]=toScreen(V3(f.x,2.25,f.z));word(T('ODSAPNIJ!|LUFT HOLEN!|BREATHE!'),x,y,26,yellow,'center',6)}
 }
 for(let s of sparks){let [x,y]=toScreen(s.p),u=1-s.t/.42,big=s.tier>=0?[36,48,70,104][s.tier]:46,pop=Math.min(1.12,.5+u*5)*(s.t<.1?s.t/.1:1);
  at(x+s.dir*((s.tier>1?70:34)+34*u),y-40-(s.tier>1?34:70)*u,-.12*s.dir+(s.tier>0?s.rot:0),pop);
  if(s.tier>0){g.font=big+'px Gro, sans-serif';let w=g.measureText(s.str).width/2+big*.55,h=big*.95;splat(w+9,h+9,s.rot,ink);splat(w,h,s.rot,s.tier>1?'#ff4326':'#fff4d8');if(s.tier>1)splat(w*.8,h*.76,s.rot+.4,'#ffcf00')}
  word(s.str,0,0,big,s.color,'center',big*.24);if(s.combo>1)word('×'+s.combo,80,s.tier>1?-58:-38,36,paper,'center',7);end()}
 hud(P);hud(Q);
 p2('M579 16H701L690 86H590Z',ink);word(mode===5?'∞':String(Math.ceil(clock)).padStart(2,'0'),640,47,56,clock<=10?'#ff5443':paper);
 if(intro>.42||ending&&ending<(how==='K.O.'?1.46:1.7)&&ending>.35){
 let s=ending?(how==='K.O.'?'K.O.':T('CZAS!|ZEIT!|TIME!')):stageName().toUpperCase();
 at(640,300,-.06,ending?1+Math.max(0,ending-(how==='K.O.'?1.26:1.5))*5:1);word(s,0,0,ending?150:84,yellow,'center',18);end()
 }else if(intro>0){at(640,300,0,1+(.42-intro)*.8);word(T('WALCZ!|LOS!|FIGHT!'),0,0,110,paper,'center',18);end()}
 if(perf.on){if(perf.n%30===0||!perfLine)perfLine=perfText();word(perfLine,640,704,20,paper,'center',5)}
 if(intro<=0&&!ending&&bt>0)word(banner,640,664,36,yellow,'center',8)
}
const humans=()=>local2()?[P,Q]:[P];
function cap(k,x,y,r,c,w){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=w;g.strokeStyle=ink;g.stroke();word(k,x,y+1,k.length>1?r*1.05:r*1.42,ink)}
// komiksowy wybuch pod napisem
function splat(w,h,s,c){g.beginPath();for(let i=0;i<26;i++){let a=i*Math.PI/13,k=i%2?.74:1+.16*Math.sin(i*2.7+s*40);g[i?'lineTo':'moveTo'](Math.cos(a)*w*k,Math.sin(a)*h*k)}g.closePath();g.fillStyle=c;g.fill()}
// Pomiar płynności: ?fps=1 w adresie albo przełącznik w pauzie. Dane zostają na urządzeniu.
const perf={on:false,ms:[],js:0,n:0};try{perf.on=new URLSearchParams(location.search).get('fps')==='1'}catch{}
function perfReset(){perf.ms=[];perf.js=perf.n=0}
function perfText(){
 let a=perf.ms;if(a.length<30)return 'FPS …';let s=[...a].sort((x,y)=>y-x),q=s.slice(0,Math.max(1,Math.ceil(s.length*.01))),sum=v=>v.reduce((x,y)=>x+y,0);
 return Math.round(1000*a.length/sum(a))+' FPS · 1%: '+Math.round(1000*q.length/sum(q))+' · JS '+(perf.js/perf.n).toFixed(1)+' ms · '+stageEl.width+'×'+stageEl.height+(noShadow?' · −'+T('cień|Schatten|shadow'):'')
}
let perfLine='';
function loop(ms){
 requestAnimationFrame(loop);let raw=ms-last,real=Math.min(.1,Math.max(0,raw/1000));last=ms;pollPads();toastStep(real);
 if(view==='offer'||view==='finale'){updateFinal(real);return}
 if(view==='match'){
  governor(raw);if(isGuest()){netFrame(real);return}
  let t0=performance.now(),dt=real;if(online())rec=net.ev;if(slow>0){slow-=real;dt*=slowRate}
  let left=dt,moved=0;while(left>0&&view==='match'){let step=Math.min(1/120,left);if(tick(step))moved+=step;left-=step}
  rec=null;if(view!=='match')return;if(online())netPush();
  // podczas zatrzymania po trafieniu drży tylko trafiony
  for(let f of [P,Q])f.jx=freeze>0&&f.flash>0?Math.sin(ms*.3)*.022:0;
  for(let f of [P,Q])f.sq=(f.sq||0)*Math.exp(-real*13);
  animate(moved);trails();draw(real);if(raw<1000&&intro<=0){perf.ms.push(raw);if(perf.ms.length>12000)perf.ms.shift();perf.js+=performance.now()-t0;perf.n++}return
 }
 if(view==='end'&&P){let o=Math.sin(ms*.0003)*.3,a=camS.ang+o,f=outcome===-1?Q:P;for(let f of [P,Q])f.jx=0;animate(real);trails();draw(real,{clean:true,orbit:o,dist:3.7,h:1.0,ly:1.15,x:f.x+Math.cos(a)*1.2,z:f.z-Math.sin(a)*1.2});return}
 if(faces.length){let c=faces.shift();portrait(c,+c.dataset.id,.02,false);return}
 if(liveBio.length&&['pick','rival','career','press','locker','duo','grow','own','net'].includes(view))for(let c of liveBio)portrait(c,+c.dataset.id,real,true)
}
function trickManual(){return [
 ['V','Wysoki skok • kierunek w locie|Hochsprung • in der Luft lenken|Jump • steer midair'],
 ['V → V','Podwójne salto z wykopem|Doppelsalto mit Kick|Double flip kick'],
 ['V → J / K','Pięść z lotu / kop w głowę|Flugschlag / Kopfkick|Flying fist / head kick'],
 ['O → J / K','Obrót z pięścią / kop z półobrotu|Drehschlag / Drehkick|Spinning fist / roundhouse'],
 ['M • ↑M • ↓M','Krocze • oczy • gardło|Tiefschlag • Augen • Kehle|Groin • eyes • throat']]}
function controls(){
 let focus=near(P),v=vertical(),h=horizontal();
 for(let b of ui.querySelectorAll('.key')){
 let k=b.dataset.k,hot=false,label;
 if(k==='z')label=P.meter<100?'★ '+Math.floor(P.meter)+'%':T(actions.z);
 else if(k==='b')label=T(actions.b);
 else{let m=resolve(P,Q,k,v,h),plain=!P.air&&P.move!=='o'&&P.item===null&&!(Q.down>.45);hot=!!((P.air||P.move==='o')&&'jkv'.includes(k)&&m);
  label=T(!v&&!h&&plain&&actions[k]&&k!=='f'?actions[k]:MV[m]?MV[m].n:actions[k])}
 let a=b.querySelector('span');if(a.textContent!==label){a.textContent=label;b.setAttribute('aria-label',label)}
 b.classList.toggle('ready',hot||k==='z'&&P.meter>=100||k==='f'&&(P.item!==null||!!focus||!!incoming(P)));b.classList.toggle('down',held(k))
 }
 let st=ui.querySelector('#stick');if(st&&st.dataset.dir!==''+v)st.dataset.dir=v
}

// ---------- ZAKOŃCZENIA ----------
const finalNames=['Awaria na osiedlu|Stromausfall|Blackout','Pęknięty pion|Rohrbruch|Burst pipe','Bilet na Księżyc|Mondticket|Moon ticket','Wir Grochowa|Wirbelsturm|Whirlwind','Koniec remontu|Baustopp|Demolition','Kotwica w dół|Anker ab|Anchors away','Paczka ekspresowa|Expresspaket|Express delivery','Eksmisja|Rauswurf|Eviction','Do słoika|Ab ins Glas|Pickled','Naleśnik|Pfannkuchen|Pancake','Drop basu|Bassdrop|Bass drop','Chwytak|Greifarm|Claw machine'];
let finale=null;
function offerFinish(){
 let w=P.win||outcome===1?P:Q,b=w===P?Q:P;
 finale={t:0,w,b,id:w.id>=OWN?ownStyle(w.id):w.id,started:false,dir:w===P?1:-1};
 if(lang===0&&voice.paused)say('lastmove',true);show('offer')
}
function launchFinish(){
 let s=finale;if(!s||s.started)return;s.t=0;s.started=true;let {w,b}=s;
 // ustawienie na środku areny, zwycięzca naprzeciw oszołomionego rywala
 let c=camS.ang,ax=Math.cos(c)*s.dir,az=-Math.sin(c)*s.dir;s.ax=ax;s.az=az;w.x=-ax*.95;w.z=-az*.95;b.x=ax*.55;b.z=az*.55;s.bx=b.x;s.bz=b.z;
 w.yaw=Math.atan2(ax,az);b.yaw=w.yaw+Math.PI;for(let f of [w,b]){f.y=0;f.vx=f.vz=0;f.falling=false;f.down=0;f.ko=false;f.hurt=0;f.move='';f.air=null;f.item=null;f.win=false;f.lifted=false;f.carry=null;f.jx=0}
 finaleBuild(s);world.fx.puff(V3(b.x,1,b.z),12,['#fff','#ffcf00'],3,2,.05,.5);
 show('finale');fx(90,340,.56,.27);fx(0,480,.74,.36)
}
function updateFinal(dt){
 if(document.hidden)return;let s=finale;s.t+=dt;
 if(!s.started){
  if(s.t>=4){show('end');return}
  ui.querySelector('.timerfill')?.style.setProperty('transform','scaleX('+(1-s.t/4)+')');
  advance(s.b,s.w,dt);animate(dt);draw(dt,{clean:true,ko:1,quiet:true});overlay(s);return
 }
 let {w,b}=s;
 if(s.t<.95&&!s.hitDone){if(!w.move&&s.t>.3){let m=['h','u','kf','S','G1','kb','kf','jf','lu','u','S','jf'][s.id];w.move=m;w.def=MV[m];w.pose=m;w.serial=++serial;w.age=0;w.noAim=false;w.special=true;s.hitAt=.3+MV[m].hit}}
 if(w.move){w.age+=dt;if(w.age>w.def.t)w.move=''}else if(s.t>1.2)w.win=true;
 if(s.t>=.62&&!s.boom){
  s.boom=true;fx(151,28,.55,.72);fx(0,2500,.3,.43);let pitch=[930,430,330,640,77,120,760,270,900,520,66,700][s.id];fx(pitch,s.id===2||s.id===6?1300:46,.85,.14);fx(0,s.id===1?1500:700,1.52,.23,.18);
  let q=V3(b.x,1.4,b.z);world.fx.star(q,1.3);world.fx.ring(q,1.6);camS.shakeAdd=.08;crowdU.value=1
 }
 if(s.boom&&!s.spoken&&(voice.paused||s.t>1.35)){s.spoken=true;say(lang===0?(s.id<8?'fin'+s.id:'finish'):s.id===2?'air':s.id===3?'spin':'champ1',true)}
 if(s.t>=3.9){show('end');return}
 finaleStep(s,dt);w.flash=0;animate(dt);trails();
 let sh=camS.shakeAdd||0;camS.shakeAdd=Math.max(0,sh-dt*.25);let up=s.far?2.7*Math.sin(Math.PI*sat((s.t-1)/2.1)):[1,3,9,11].includes(s.id)?Math.min(2.6,b.ly):0,wide=s.id===7?1.2:s.id===6||s.id===10?.5:0,fc=s.far?0:up;
 draw(dt,{clean:true,quiet:true,shake:sh,orbit:.32-s.t*.16,dist:4.1+fc*.75+wide,h:.95+fc*.2,ly:1.15+(s.far?up*.62:up*.42),x:s.bx*.35+s.ax*wide*.8,z:s.bz*.35+s.az*wide*.8});overlay(s)
}
function overlay(s){
 let t=s.started?s.t:0,id=s.id;
 if(s.started&&id===0&&t>1.75&&t<2.8){g.globalAlpha=.55*(Math.sin(t*50)>-.3?1:.4);rect(0,0,1280,720,'#040814');g.globalAlpha=1}
 if(s.started){let x=640-248*ease(t/.58);word('FATALITY',x,51,86,yellow,'center',14);word(T(finalNames[id]).toUpperCase(),x,111,41,paper,'center',9)}
 else{word('K.O.',640,73,109,yellow,'center',16);word(nm(s.w.id).toUpperCase(),640,144,43,paper,'center',9)}
 if(t>2.3)word(nm(s.w.id).toUpperCase()+'!',640,600,73,yellow,'center',13)
}
function boot(){
 if(!initGL()){ui.innerHTML='<section class="dim"><h2>'+T('Ta gra potrzebuje WebGL. Włącz akcelerację sprzętową w przeglądarce.|Das Spiel braucht WebGL. Bitte Hardwarebeschleunigung aktivieren.|This game needs WebGL. Turn on hardware acceleration in your browser.')+'</h2></section>';return}
 last=performance.now();ownInit();show('home');netInvite();requestAnimationFrame(loop)
}
if(document.fonts&&document.fonts.load)document.fonts.load('30px Gro').then(boot,boot);else boot()
