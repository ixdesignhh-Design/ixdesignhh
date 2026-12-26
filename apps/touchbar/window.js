/* Okno ustawień IX AI Software 0.9.3. Grupy, nazwy i pola jak w programie (makeWindow i zakładki w main.m).
   t('polski tekst') bierze niemiecki i angielski z lang.js. Pola, które w przeglądarce nie mają czego zmienić, opisuje krótka uwaga. */
(()=>{
const{CF,A,ORD,PR,G2,V,IC,WAC,DAC,PALC,li,X,$,Q}=IX,t=s=>li?(TT[s]||[])[li-1]||s:s;
const el=(n,a={},...c)=>{const e=document.createElement(n);for(const k in a){if(k.startsWith('on'))e[k]=a[k];else if(a[k]!=null&&a[k]!==false)e.setAttribute(k,a[k]===true?'':a[k])}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const ico=(n,c)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',IC[n]);p.setAttribute('fill-rule','evenodd');if(c)s.style.fill=c;s.append(p);return s};
IC.brush='M20 2l2 2-9 11-3-3zM9 13l3 3c0 4-4 6-9 5 2-1 2-3 2.500-5S7 13 9 13z';IC.rot='M12 4a8 8 0 0 1 7.500 5H22l-4 5-4-5h2.300A5 5 0 0 0 8 8.500L5.900 6.400A8 8 0 0 1 12 4zM6 10l4 5H7.700a5 5 0 0 0 8.300.500l2.100 2.100A8 8 0 0 1 4.500 15H2z';IC.vo='M3 10h2v4H3zM7 7h2v10H7zM11 3h2v18h-2zM15 7h2v10h-2zM19 10h2v4h-2z';IC.tool='M14 3a5 5 0 0 1 6 6.500L10.500 19a3 3 0 0 1-5-4.500L15 9l2 0 0-2z';
const go=(...a)=>{IX.stopTour();IX.show(...a)},did=()=>{IX.stopTour();IX.draw()};
/* pola */
let uid=0;
const row=(l,...c)=>{const f=c.find(x=>x.matches&&x.matches('select,input'));if(f&&!f.id)f.id='f'+uid++;return el('div',{class:'r'},l?el(f?'label':'b',f?{for:f.id,class:'lb'}:{},l):null,c)};
const sel=(o,v,fn,a={})=>{const s=el('select',{...a,onchange(){fn(+s.value);did()}},o.map((x,i)=>el('option',{value:i,selected:i===v},x)));return s};
const rng=(v,a,b,st,fn)=>{const r=el('input',{type:'range',min:a,max:b,step:st,value:v,oninput(){fn(+r.value);did()}});return r};
const chk=(l,v,fn)=>{const c=el('input',{type:'checkbox',checked:v,onchange(){fn(c.checked);did()}});return el('label',{class:'c'},c,el('span',{},l))};
const btn=(l,fn)=>el('button',{class:'b',type:'button',onclick(){IX.click();fn()}},l);
const txt=(v,fn,w)=>{const i=el('input',{type:'text',value:v,style:`flex:1;max-width:${w||400}px`,maxlength:60,oninput(){fn(i.value);did()}});return i};
const p=(s,n)=>el('p',n?{class:'n'}:{},s),h3=s=>el('h3',{},s);
const AN=()=>ORD.map(k=>X(A[k].n));
/* ---------- zakładki ---------- */
const DN={folder:['Finder','Finder','Finder'],globe:['Przeglądarka','Browser','Browser'],memo:['Notatki','Notizen','Notes'],term:['Terminal','Terminal','Terminal'],note:['Muzyka','Musik','Music'],pad:['Gry','Spiele','Games'],cpu:['Edytor kodu','Code-Editor','Code editor']};
let sl0=0;
const TABS=[
 ['Aplikacje','grid','icons',()=>{const d=CF.dock,mv=k=>{const j=sl0+k;if(j<0||j>=d.length)return;[d[sl0],d[j]]=[d[j],d[sl0]];sl0=j;ref()},add=Object.keys(DN).find(k=>!d.includes(k));sl0=Math.min(sl0,Math.max(0,d.length-1));
  return[p(t('Aplikacje — kolejność ikon na Touch Barze')),el('ul',{class:'dk'},d.map((k,i)=>el('li',i===sl0?{style:'background:#0a84ff'}:{},ico(k,i===sl0?'#fff':'#'+DAC[k]),el('span',{},X(DN[k])),btn(i===sl0?'✓':t('Wybierz'),()=>{sl0=i;ref()})))),
   el('div',{class:'r'},add?btn(t('Dodaj aplikację'),()=>{d.push(add);sl0=d.length-1;ref()}):null,btn(t('Usuń'),()=>{if(d.length>1)d.splice(sl0,1);ref()}),btn('↑',()=>mv(-1)),btn('↓',()=>mv(1))),p(t('W programie dodasz dowolną aplikację z Maca i wybierzesz jej własną ikonę.'),1)]}],
 ['Animacje','spark','art',()=>[row(t('Animacja'),sel(AN(),ORD.indexOf(IX.anim()),i=>go('art',ORD[i],1))),row(t('Szybkość'),rng(CF.speed,.25,3,.05,v=>CF.speed=v)),
   row(t('Kolor'),(()=>{const c=el('input',{type:'color',value:CF.tint||'#61e6d5','aria-label':t('Kolor'),oninput(){CF.tint=c.value;did()}});return c})(),btn(t('Kolor IX'),()=>{CF.tint=null;ref();did()})),
   row(t('Tekst'),txt(CF.text,v=>CF.text=v,520)),el('p',{id:'ah'},X(A[IX.anim()].h)),p(t('Wskazówka: klikaj i przeciągaj myszą po podglądzie u góry okna — działa jak palec na Touch Barze.'),1),row(t('Imię zwierzaka'),txt(CF.pet,v=>{CF.pet=v},200))]],
 ['Układ','split','layout',()=>{const P=PR[IX.prof()],n=[1,2,2,2,3][P.sp],re=()=>{IX.show('layout',IX.prof(),1);ref()};
  return[row(t('Profil'),sel(PR.map(x=>X(x.n)),IX.prof(),i=>{go('layout',i,1);ref()}),txt(X(P.n),v=>{P.n=v||'IX';const o=$('pane').querySelector('select');o.options[o.selectedIndex].textContent=P.n;IX.sync(1)},150),
    btn(t('Nowy'),()=>{PR.push({n:t('Mój profil')+' '+(PR.length-5),sp:1,s:[{t:0,m:'pet'},{t:0,m:'clock'},{t:0,m:'wave'}]});go('layout',PR.length-1,1);ref()}),PR.length>1?btn(t('Usuń'),()=>{PR.splice(IX.prof(),1);go('layout',0,1);ref()}):null),
   row(t('Podział'),sel([t('Jeden widok (cały pasek)'),t('Pół na pół'),'⅓ + ⅔','⅔ + ⅓',t('Trzy równe części')],P.sp,i=>{P.sp=i;re()})),
   [0,1,2].slice(0,n).map(i=>row(t('Część %d').replace('%d',i+1),sel([t('Animacja'),t('Skróty aplikacji'),t('Przyciski okien'),t('Widżet systemowy'),t('Teraz gra')],P.s[i].t,v=>{P.s[i].t=v;re()}),P.s[i].t===0?sel(AN(),ORD.indexOf(P.s[i].m),v=>{P.s[i].m=ORD[v];if(/voice|face|vorbit/.test(ORD[v]))CF.voice=1;IX.show('layout',IX.prof(),1)},{'aria-label':t('Animacja')}):null)),
   row(t('Pasek Apple'),sel([t('Ukryty — cała szerokość dla IX'),t('Mini pasek IX: jasność, wycisz, głośność, play/pause')],CF.strip,v=>CF.strip=v)),
   p(t('W programie profil może zmieniać się sam: do każdej aplikacji Maca przypisujesz własny układ.'),1)]}],
 ['Styl','brush','menu',()=>[row(t('Wygląd'),sel(['IX CyberDeck',t('Liquid Glass — przezroczysty (macOS 26)'),t('Liquid Glass — przyciemniony (macOS 26)')],CF.style,v=>{CF.style=v;IX.theme();look()})),
   sz('Przyciski aplikacji','btn',6,16),sz('Przyciski okien','win',6,20),sz('Klawisz pianina','piano',4,10),
   row(t('Dźwięk'),sel([t('Bez dźwięku'),t('IX Klik'),'IX Laser','IX 8-bit'],CF.sound,v=>{CF.sound=v;IX.click()}),btn('▶',()=>{})),row(t('Głośność'),rng(CF.vol,0,1,.05,v=>CF.vol=v)),chk(t('Menu IX: same ikony (bez nazw)'),CF.iconsOnly,v=>{CF.iconsOnly=v;if(IX.view()!=='menu')IX.show('menu',null,1)}),
   p(t('W programie milimetry są prawdziwe: kalibrujesz je linijką na Touch Barze. Tutaj zależą od ekranu.'),1)]],
 ['Narzędzia','tool','esp',()=>[h3('ESP32'),row(t('Animacja'),sel([t('HUD IX (segmenty i procenty)'),t('Rakieta'),t('Transfer bitów Mac → ESP'),t('Robocik nosi dane'),'Matrix'],CF.esp,v=>{CF.esp=v;IX.show('esp',null,1)}),btn(t('▶ Podgląd'),()=>go('esp',null,1))),p(t('Pasek pokazuje postęp, gdy wgrywasz program na płytkę. Działa z PlatformIO, ESP-IDF i z wgrywaniem z Terminala.')),
   h3(t('📋 Schowek')),chk(t('Zapamiętuj 10 ostatnich skopiowanych rzeczy (tylko w pamięci, pomija hasła z menedżerów haseł)'),CF.clip,v=>{CF.clip=v;IX.show('clip',null,1)}),
   h3(t('✈ Radar lotów')),el('div',{class:'r'},btn(t('Radar lotów'),()=>go('radar',null,1)),btn(t('Schowek'),()=>go('clip',null,1)),btn(t('Widżet systemowy'),()=>go('system',null,1)),btn(t('Teraz gra'),()=>go('music',null,1)))]],
 ['Rotacja','rot','art',()=>{CF.rotS=CF.rotS||['runner','wave','orbit','led','eq','works','warp','fire','clock','car','weather','robot','traffic','pet'];return[chk(t('Zmieniaj animacje automatycznie'),CF.rot,v=>{CF.rot=v;CF.rotN=0;if(v)IX.show('art',null,1)}),row(t('co'),sel(['15 s','30 s','1 min','2 min','5 min','10 min','30 min'],CF.rotT,v=>CF.rotT=v),sel([t('Po kolei'),t('Losowo')],CF.rotM,v=>CF.rotM=v,{'aria-label':t('Rotacja')})),p(t('Animacje w rotacji:')),el('div',{class:'g2'},ORD.map(k=>chk(X(A[k].n),CF.rotS.includes(k),v=>{CF.rotS=ORD.filter(o=>o===k?v:CF.rotS.includes(o))}))),p(t('W programie jest też tryb „Inteligentnie”, który dobiera animacje do pory dnia.'),1)]}],
 ['Gry','pad','games',()=>[p(t('W pokazie zagrasz w dwie gry, prosto na pasku pod oknem:')),el('div',{class:'r'},Object.keys(G2).map(k=>btn((k==='pong'?'🏓 ':'🎹 ')+X(G2[k].n),()=>{go('games',k,1);ref()}))),p(X(G2[IX.game()].h)),h3(t('W programie jest ich sześć')),p('🦸 IX Hero · 🏓 Pong · 🏃 IX Run · '+t('🚀 Kosmos')+' · 🧱 Arkanoid · '+t('🎹 Pianino')),p(t('Sterujesz klawiaturą, a Touch Bar jest ekranem, więc palec niczego nie zasłania. Rekordy się zapisują.'),1)]],
 ['Okna','win','win',()=>[p(t('Przyciski okna aktywnej aplikacji na Touch Barze:')),el('div',{class:'g2'},WAC.map(([id],i)=>chk(t(['Zamknij okno','Minimalizuj','Przywróć zminimalizowane','Maksymalizuj / przywróć rozmiar','Pełny ekran','Lewa połowa ekranu','Prawa połowa ekranu','Wyśrodkuj okno','Następne okno aplikacji','Ukryj aplikację','Zakończ aplikację','Mission Control'][i]),CF.wins.includes(id),v=>{CF.wins=v?[...CF.wins,id]:CF.wins.filter(x=>x!==id)}))),p(t('W programie wymaga to uprawnienia „Dostępność”.'),1)]],
 ['Głos AI','vo','voice',()=>[row(t('Źródło dźwięku'),sel([t('Wyłączone'),t('Symulowany głos (tylko w pokazie)')],CF.voice,v=>CF.voice=v)),el('div',{class:'r'},el('b',{},t('Poziom')),el('div',{class:'lv'},el('i',{id:'lv'}))),row(t('Czułość'),rng(CF.gain,.3,2,.05,v=>CF.gain=v)),row(t('Animacja'),sel(['voice','face','vorbit','eq','fire','warp','ball','wave'].map(k=>X(A[k].n)),Math.max(0,['voice','face','vorbit','eq','fire','warp','ball','wave'].indexOf(IX.anim())),i=>go('art',['voice','face','vorbit','eq','fire','warp','ball','wave'][i],1))),p(t('W programie animacje reagują na dźwięk Maca, na przykład głos agenta AI, albo na mikrofon. Gdy AI zaczyna mówić, animacja może włączyć się sama.'))]],
 ['Pogoda','sun','weather',()=>[row(t('Podgląd animacji'),sel([t('Zmienna (pokaz)'),...['Bezchmurnie','Częściowe zachmurzenie','Pochmurno','Mgła','Mżawka','Deszcz','Śnieg','Burza'].map(t)],CF.wx+1,v=>CF.wx=v-1)),chk(t('Noc'),CF.night,v=>CF.night=v),p(t('Dotknij paska, żeby przełączyć prognozę dni i godzin.')),p(t('W programie wybierasz miasto albo swoją lokalizację, a prawdziwa pogoda z Open-Meteo odświeża się co 15 minut.'),1)]],
 ['Odjazdy','tram','board',()=>[chk(t('Pokazuj wszystkie przystanki w okolicy (4 najbliższe, do ~700 m)'),CF.near,v=>CF.near=v),chk(t('Pokazuj przyjazdy zamiast odjazdów'),CF.arr,v=>CF.arr=v),p(t('W programie wyszukujesz własny przystanek. Autobusy, metro, S-Bahn, promy i pociągi mają dane na żywo z Transitous. Tu czasy są przykładowe.'),1)]],
 ['Statki','ship','ships',()=>{const c=CF.shipCats;return[h3(t('Które statki pokazywać')),row(t('Wielkość'),sel(['Wszystkie, także małe łodzie','Od 20 m','Od 50 m — bez łódek i jachtów','Od 100 m — duże statki','Od 200 m — tylko olbrzymy'].map(t),CF.shipMin,v=>CF.shipMin=v)),chk(t('Ukryj stojące w porcie i na kotwicy (poniżej 0,5 węzła)'),CF.shipMove,v=>CF.shipMove=v),p(t('Rodzaje')),el('div',{class:'g2'},['Towarowe i kontenerowce','Tankowce','Pasażerskie i promy','Holowniki i służbowe','Jachty i żaglówki','Rybackie','Inne / nieznany rodzaj'].map((n,i)=>chk(t(n),c.includes(i),v=>{CF.shipCats=v?[...CF.shipCats,i]:CF.shipCats.filter(x=>x!==i)}))),
   el('div',{class:'r'},btn(t('Tylko duże statki'),()=>{CF.shipMin=3;CF.shipCats=[0,1,2];ref();did()}),btn(t('Pokaż wszystkie'),()=>{CF.shipMin=0;CF.shipMove=false;CF.shipCats=[0,1,2,3,4,5,6];ref();did()})),p(t('W programie to prawdziwe statki na Łabie, z darmowym kluczem z aisstream.io.'),1)]}]
];
const VOI=['voice','face','vorbit'],num=v=>String(v).replace('.',li===2?'.':',');
function sz(n,k,a,b){const o=el('span',{},num(CF[k])+' mm');return row(t(n),rng(CF[k],a,b,.5,v=>{CF[k]=v;o.textContent=num(v)+' mm';const w={btn:'menu',win:'win',piano:'games'}[k];if(IX.view()!==w)IX.show(w,k==='piano'?'piano':null,1)}),o)}
/* ---------- okno ---------- */
const GR=[['PASEK',0,2,7],['WYGLĄD',3],['ANIMACJE',1,5,8],['NA ŻYWO',9,10,11],['NARZĘDZIA',4,6]];let tab=2;const SB=[];
for(const[n,...l]of GR){$('side').append(el('h2',{},t(n)));for(const i of l){const b=el('button',{type:'button',onclick(){IX.stopTour();IX.click();tab=i;const v=TABS[i][2];if(v==='voice'){CF.voice=1;IX.show('art',VOI.includes(IX.anim())?null:'voice',1)}else if(v==='esp'&&/esp|clip|radar|system|music/.test(IX.view()));else IX.show(v,null,1);ref()}},ico(TABS[i][1]),t(TABS[i][0]));SB[i]=b;$('side').append(b)}}
function ref(){SB.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));const P=$('pane'),y=P.scrollTop,same=P.dataset.t===String(tab);P.dataset.t=tab;P.replaceChildren(...TABS[tab][3]().flat());P.scrollTop=same?y:0;const s=$('side'),b=SB[tab];if(s.scrollWidth>s.clientWidth)s.scrollTo({left:b.offsetLeft-s.clientWidth/2+b.offsetWidth/2,behavior:IX.still?'auto':'smooth'})}
const look=()=>document.body.classList.toggle('cyber',!CF.style);
const info=()=>$('info').textContent=IX.title()+' · '+IX.hint();
/* pasek zmienił widok: okno przechodzi do pasującej zakładki, chyba że zmiana wyszła z okna */
IX.shown=from=>{info();if(from){const h=$('ah');if(h)h.textContent=X(A[IX.anim()].h);return}const v=IX.view(),m={icons:0,layout:2,win:7,weather:9,board:10,ships:11,games:6,esp:4,clip:4,radar:4,art:VOI.includes(IX.anim())&&tab===8?8:tab===5?5:1}[v];if(m!=null)tab=m;ref()};
IX.sync=only=>{info();if(!only&&tab===10)ref()};IX.tab=i=>{tab=i;ref()};
IX.tick=()=>{const l=$('lv');if(l)l.style.transform='scaleX('+IX.VL().toFixed(2)+')'};
$('by').textContent=t('TOUCH BAR STUDIO   /   Projekt i autor: IX Design   /   v0.9 · IX CyberDeck / Liquid Glass').replace('v0.9 ·','v0.9.3 ·');
$('showl').textContent=t('Pokaż teraz na Touch Barze:');
[['Menu IX','menu'],[t('Ikony'),'icons'],[t('Układ ▦'),'layout'],[t('Animacja'),'art'],['ESP32','esp'],[t('Gry 🎮'),'games'],['Start IX','boot'],[t('Pasek Apple'),'apple']].forEach(([l,v])=>$('show').append(el('button',{type:'button',onclick(){IX.click();go(v)}},l)));
if(Q.has('tab'))tab=+Q.get('tab')||0;look();const tb=tab;IX.start();if(Q.has('tab')){tab=tb;ref()}
})();
