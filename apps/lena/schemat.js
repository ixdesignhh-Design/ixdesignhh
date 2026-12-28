/* Lena · animowane schematy. Używają ich opis.html (cztery w tekście) i schemat.html (jeden naraz).
   SCH(figure, numer) rysuje schemat; kolory: jasny = Twój głos, niebieski = głos agenta i Lena.
   Ujęcia Leny w opis/ to rendery z rig3d.js. */
'use strict';
window.SCH=(()=>{
const LG=['pl','de','en'],li=()=>Math.max(0,LG.indexOf(document.documentElement.lang)),X=a=>Array.isArray(a)?a[li()]:a;
const ICE='#cfe8ff',BL='#2f8cff',MU='#93b4d6',LN='#24507d',DK='#0b2544',INK='#eef6ff',SCR='#081a29';
const still=matchMedia('(prefers-reduced-motion:reduce)');
const el=(n,a={},...c)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);e.append(...c.filter(x=>x!=null));return e};
const tx=(s,x,y,z=20,a={})=>el('text',{x,y,'font-size':z,'font-weight':650,fill:INK,'dominant-baseline':'central',...a},X(s));
const box=(x,y,w,h,r=12,a={})=>el('rect',{x,y,width:w,height:h,rx:r,fill:DK,...a});
const mid={'text-anchor':'middle'};let uid=0;
const flow=(g,d,c)=>{const f=el('path',{d,fill:'none',stroke:c,'stroke-width':7,'stroke-linecap':'round','stroke-dasharray':'.1 21'});g.append(el('path',{d,fill:'none',stroke:LN,'stroke-width':2.5}),f);let o=0;
 return(on,t)=>{o+=((on?1:0)-o)*.2;f.setAttribute('opacity',still.matches?+on:o.toFixed(2));f.setAttribute('stroke-dashoffset',(-t*74%21.1).toFixed(1))}};
const wob=(i,t)=>Math.abs(Math.sin(i*1.9+t*7.3)*.55+Math.sin(i*.73-t*11.1)*.45);
const wave=(g,x,y,w,h,n,c)=>{const s=w/n,b=[];for(let i=0;i<n;i++){const r=el('rect',{x:x+i*s+s*.2,width:s*.6,rx:s*.3,fill:c});b.push(r);g.append(r)}
 return(on,t)=>b.forEach((r,i)=>{const k=on?4+(h-4)*wob(i,t)*(.35+.65*Math.sin(Math.PI*(i+.5)/n)):4;r.setAttribute('height',k.toFixed(1));r.setAttribute('y',(y-k/2).toFixed(1))})};
const POSE=['calm','listen','nod','lift','think','a','e','o'],SAY=['a','e','calm','o','e','a','calm','e','o','calm'];
/* zdjęcie Leny w ramce: wszystkie ujęcia leżą na sobie, widać jedno */
const face=(g,x,y,w,h,r=8)=>{const id='c'+ ++uid,s=Math.max(h*1.06,Math.min(w,h*1.35)),px=x+(w-s)/2,py=y+Math.min(0,(h-s)*.3),im={};
 g.append(el('clipPath',{id},el('rect',{x,y,width:w,height:h,rx:r})));const q=el('g',{'clip-path':`url(#${id})`},el('rect',{x,y,width:w,height:h,fill:SCR}));
 for(const k of POSE){im[k]=el('image',{href:`opis/${k}.jpg?v=5`,x:px,y:py,width:s,height:s,opacity:k==='calm'?1:0});q.append(im[k])}
 if(s<w-1){const e='e'+id;g.append(el('linearGradient',{id:e},...[[0,1],[.12,0],[.88,0],[1,1]].map(([o,a])=>el('stop',{offset:o,'stop-color':SCR,'stop-opacity':a}))));q.append(el('rect',{x:px-1,y,width:s+2,height:h,fill:`url(#${e})`}))}
 g.append(q);let now='calm';return k=>{if(k===now)return;im[k].setAttribute('opacity',1);if(now!=='calm')im[now].setAttribute('opacity',0);now=k}};
const say=t=>SAY[Math.floor(t*7.5)%SAY.length];
const monitor=(g,x,y,w,h)=>g.append(el('path',{d:`M${x+w/2-20} ${y+h+8}h40l6 30h-52z`,fill:LN}),box(x+w/2-62,y+h+36,124,7,3.5,{fill:LN}),box(x-9,y-9,w+18,h+18,14,{fill:'#17395f'}),box(x,y,w,h,7,{fill:SCR}));
const mic=(g,x,y,s=1)=>{const c=el('circle',{cx:x,cy:y,r:34*s,fill:DK,stroke:ICE,'stroke-width':3});g.append(c,el('path',{transform:`translate(${x-15*s} ${y-15*s}) scale(${1.25*s})`,d:'M12 2a3.500 3.500 0 0 0-3.500 3.500V12a3.500 3.500 0 0 0 7 0V5.500A3.500 3.500 0 0 0 12 2ZM5 11a7 7 0 0 0 14 0M12 18v4',fill:'none',stroke:ICE,'stroke-width':2,'stroke-linecap':'round'}));return(on,t)=>c.setAttribute('stroke-width',on?3+4*wob(1,t*.5):3)};
const tab=(g,x,y,w,h)=>{ /* karta przeglądarki z rozmową */
 g.append(box(x+12,y+10,w*.42,20,6,{fill:'#17395f'}),el('circle',{cx:x+25,cy:y+20,r:4,fill:BL}),box(x+36,y+17,w*.26,6,3,{fill:MU}));
 const a=box(x+w*.40,y+h*.24,w*.54,h*.15,10,{fill:ICE}),b=box(x+w*.06,y+h*.46,w*.62,h*.15,10,{fill:BL});g.append(a,b);const v=wave(g,x+w*.06,y+h*.81,w*.88,h*.24,24,BL);
 return(u,s,t)=>{a.setAttribute('opacity',u?1:.22);b.setAttribute('opacity',s?1:.22);v(s,t)}};

const D=[
/* 1: drugi monitor */
{n:['Drugi monitor','Zweiter Monitor','Second monitor'],T:12,at:7.2,
 caps:[[0,['Mówisz. Słyszy Cię agent w swojej karcie i słyszy Cię Lena.','Du sprichst. Der Agent hört dich in seinem Tab, und Lena hört dich auch.','You speak. The agent hears you in its tab, and so does Lena.']],[4,['Agent przygotowuje odpowiedź, a Lena czeka z otwartą, życzliwą twarzą.','Der Agent bereitet die Antwort vor, Lena wartet mit offenem, freundlichem Blick.','The agent prepares its answer while Lena waits with an open, friendly look.']],[5.2,['Agent odpowiada. Dźwięk jego karty trafia do Leny i porusza jej ustami.','Der Agent antwortet. Der Ton seines Tabs geht an Lena und bewegt ihre Lippen.','The agent answers. The sound of its tab goes to Lena and moves her lips.']]],
 size:t=>t?[480,660]:[1200,500],
 make(g,q){const A=q?[96,48,288,172]:[60,62,420,250],B=q?[64,318,352,214]:[720,62,420,250],P=q?[240,614]:[600,442];
  monitor(g,...A);monitor(g,...B);
  g.append(tx(['Karta z Twoim agentem','Tab mit deinem Agenten','Tab with your agent'],q?A[0]-8:A[0],q?22:32,q?19:21),tx(['Lena na całym ekranie','Lena im Vollbild','Lena in full screen'],q?256:B[0],q?290:32,q?19:21));
  const c=tab(g,...A),f=face(g,...B,7),ab=flow(g,q?'M196 272V306':'M492 187H708',BL);
  if(!q)g.append(tx(['dźwięk karty','Ton des Tabs','tab audio'],600,160,18,{...mid,fill:MU}));
  const u1=flow(g,q?'M204 614H28V134H84':'M564 442H270V366',ICE),u2=flow(g,q?'M240 580':'M636 442H930V366',ICE),u3=q?flow(g,'M276 614H440V424H428',ICE):null,m=mic(g,...P,q?.85:1);
  g.append(tx(['Ty','Du','You'],P[0],P[1]+(q?0:0),1,{opacity:0}),q?'':tx(['Twój głos','Deine Stimme','Your voice'],600,392,18,{...mid,fill:MU}));
  return t=>{const u=t<4,s=t>5.2&&t<11.3;c(u||t>4,s||t>11.3,t);u1(u,t);u2(u,t);u3&&u3(u,t);m(u,t);ab(s,t);f(s?say(t):u?(t>1.5&&t<2||t>3.1&&t<3.6?'nod':t>2.3&&t<2.9?'lift':'listen'):t<5.2?'think':'calm')}}},
/* 2: tablet */
{n:['Tablet','Tablet','Tablet'],T:8,at:3,
 caps:[[0,['Głos wychodzi z głośnika komputera lub telefonu. Mikrofon tabletu go słyszy i Lena porusza ustami.','Die Stimme kommt aus dem Lautsprecher von Computer oder Handy. Das Mikrofon des Tablets hört sie, und Lena bewegt die Lippen.','The voice comes from the speaker of a computer or phone. The tablet’s microphone hears it and Lena moves her lips.']],[5.6,['Gdy głos milknie, Lena zamyka usta i patrzy na Ciebie.','Verstummt die Stimme, schließt Lena den Mund und schaut dich an.','When the voice stops, Lena closes her mouth and looks at you.']]],
 size:t=>t?[480,620]:[1200,500],
 make(g,q){const L=q?[104,44,272,162]:[110,110,380,230],B=q?[132,340,216,262]:[800,44,316,412],O=q?[240,232]:[520,232];
  g.append(box(L[0]-9,L[1]-9,L[2]+18,L[3]+18,14,{fill:'#17395f'}),box(...L,7,{fill:SCR}),box(L[0]-(q?28:44),L[1]+L[3]+9,L[2]+(q?56:88),q?11:15,7,{fill:LN}));
  g.append(box(B[0]-12,B[1]-12,B[2]+24,B[3]+24,24,{fill:'#17395f'}),tx(['Agent, lektor lub nagranie','Agent, Sprecher oder Aufnahme','Agent, narrator or recording'],L[0]-(q?28:44),q?18:78,q?19:21),tx(['Tablet z Leną','Tablet mit Lena','Tablet with Lena'],q?364:B[0]-32,q?590:440,q?0:21,{'text-anchor':'end'}));
  const w=wave(g,L[0]+L[2]*.1,L[1]+L[3]/2,L[2]*.8,L[3]*.5,22,BL),f=face(g,...B,14),md=el('circle',{cx:B[0]+B[2]/2,cy:B[1]-6,r:4.5,fill:ICE});g.append(md);
  const n=q?3:6,step=q?26:42,arcs=[];for(let i=0;i<n;i++){const a=el('path',{fill:'none',stroke:BL,'stroke-width':5,'stroke-linecap':'round'});arcs.push(a);g.append(a)}
  return t=>{const s=t<5.6;w(s,t);f(s?say(t):'calm');md.setAttribute('r',s?4.5+4*wob(2,t*.6):4.5);
   arcs.forEach((a,i)=>{const r=(i+(t*1.5)%1)*step+10,k=.62,[x,y]=O,p=(z)=>q?[x+Math.sin(z)*r,y+Math.cos(z)*r-8]:[x+Math.cos(z)*r,y+Math.sin(z)*r];const [x0,y0]=p(-k),[x1,y1]=p(k);
    a.setAttribute('d',`M${x0.toFixed(1)} ${y0.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${q?0:1} ${x1.toFixed(1)} ${y1.toFixed(1)}`);a.setAttribute('opacity',s?Math.max(0,Math.sin(Math.PI*Math.min(1,r/(n*step+10)))).toFixed(2):0)})}}},
/* 3: reakcja w trakcie zdania */
{n:['W trakcie zdania','Mitten im Satz','Mid-sentence'],T:13.6,at:3,
 caps:[[0,['Mówisz, a Lena reaguje od pierwszych słów: kiwa głową i unosi brwi w rytm Twojego głosu.','Du sprichst, und Lena reagiert ab den ersten Worten: Sie nickt und hebt die Brauen im Rhythmus deiner Stimme.','You speak and Lena reacts from the first words: she nods and raises her eyebrows with the rhythm of your voice.']],[4.7,['Po melodii głosu i krótkiej pauzie zgaduje, że kończysz, i szykuje się do odpowiedzi.','An der Sprachmelodie und einer kurzen Pause erkennt sie, dass du fertig bist, und macht sich bereit.','From the melody of your voice and a short pause she guesses you are finishing and gets ready.']],[8.2,['Wchodzisz jej w słowo. Lena od razu podnosi brwi i wraca do słuchania.','Du fällst ihr ins Wort. Lena hebt sofort die Brauen und hört wieder zu.','You cut in. Lena raises her eyebrows at once and goes back to listening.']]],
 size:t=>t?[480,560]:[1200,470],
 make(g,q){const x0=q?22:50,x1=q?458:850,ya=q?92:120,yb=q?236:340,ym=(ya+yb)/2,h=q?62:104,T=13.6,n=q?68:120,px=t=>x0+(x1-x0)*t/T;
  const on=(l,t)=>l.some(([a,b])=>t>=a&&t<b),YOU=[[.4,4.5],[8.2,10]],SHE=[[5.4,8.5],[10.6,13.1]];
  const EV=[[1.5,['kiwa głową','nickt','nods']],[2.8,['unosi brwi','hebt die Brauen','raises her eyebrows']],[3.8,['kiwa głową','nickt','nods']],[4.72,['czuje, że kończysz','spürt, dass du endest','senses you are done']],[5.4,['odpowiada','antwortet','answers']],[8.45,['milknie i słucha','verstummt, hört zu','stops and listens']],[10.6,['odpowiada','antwortet','answers']]];
  g.append(tx(['Ty','Du','You'],x0,ya-h/2-22,q?19:22,{fill:ICE}),tx(['Lena','Lena','Lena'],x0,yb+h/2+24,q?19:22,{fill:'#6fb0ff'}),el('path',{d:`M${x0} ${ym}H${x1}`,stroke:LN,'stroke-width':2.5}));
  const bars=[[YOU,ya,ICE],[SHE,yb,BL]].flatMap(([l,y,c])=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*T,s=(x1-x0)/n,k=on(l,t)?8+(h-8)*(.25+.75*wob(i*1.3,1.7)):4,r=el('rect',{x:x0+i*s+s*.18,y:y-k/2,width:s*.64,height:k,rx:s*.32,fill:c,opacity:.2});g.append(r);return[r,t]}));
  const dots=EV.map(([t])=>{const c=el('circle',{cx:px(t),cy:ym,r:7,fill:DK,stroke:LN,'stroke-width':3});g.append(c);return c});
  const lab=tx('',0,ym-26,q?19:21,mid),head=el('path',{stroke:INK,'stroke-width':2.5,d:`M0 ${ya-h/2-6}V${yb+h/2+6}`});g.append(head,lab);
  const f=face(g,...(q?[140,336,200,200]:[900,80,260,300]),14);
  return t=>{head.setAttribute('transform',`translate(${px(t)} 0)`);bars.forEach(([r,z])=>r.setAttribute('opacity',z<t?1:.2));let e=null;EV.forEach(([z,s],i)=>{const p=t>=z;dots[i].setAttribute('fill',p?BL:DK);dots[i].setAttribute('stroke',p?INK:LN);if(p)e=[z,s,i]});
   const v=e&&t-e[0]<1.6;lab.textContent=v?X(e[1]):'';if(v){const w=q?92:104;lab.setAttribute('x',Math.min(x1-w,Math.max(x0+w,px(e[0]))))}
   f(on(SHE,t)&&t<13.1?say(t):e&&t-e[0]<.55&&(e[2]===0||e[2]===2)?'nod':e&&t-e[0]<.8&&(e[2]===1||e[2]===3||e[2]===5)?'lift':on(YOU,t)?'listen':'calm')}}},
/* 4: od dźwięku do twarzy */
{n:['Od dźwięku do twarzy','Vom Ton zum Gesicht','From sound to face'],T:12,at:2,
 caps:[[0,['Z Twojego głosu powstaje zachowanie. Lena mierzy głośność, wysokość i pauzy, a nasz algorytm zamienia je w ruch głowy, brwi i spojrzenia.','Aus deiner Stimme entsteht Verhalten. Lena misst Lautstärke, Tonhöhe und Pausen, unser Algorithmus macht daraus Bewegungen von Kopf, Brauen und Blick.','Your voice becomes behaviour. Lena measures loudness, pitch and pauses, and our algorithm turns them into movements of head, brows and gaze.']],[6,['Z głosu agenta powstaje ruch ust. Lena rozpoznaje 15 układów i ustawia wargi oraz żuchwę.','Aus der Stimme des Agenten entsteht die Mundbewegung. Lena erkennt 15 Mundformen und stellt Lippen und Kiefer ein.','The agent’s voice becomes mouth movement. Lena recognises 15 shapes and sets lips and jaw.']]],
 size:t=>t?[480,790]:[1200,540],
 make(g,q){const z=q?18:20,Y1=q?0:140,F=q?[140,570,200,204]:[920,120,250,300];
  const c1=q?[14,34,214,64]:[40,96,200,88],m1=q?[14,150,214,176]:[310,48,240,184],b1=q?[14,378,214,150]:[620,76,200,150],c2=q?[252,34,214,64]:[40,366,200,88],m2=q?[252,150,214,176]:[310,330,240,160];
  const t1=q?z:z,la=(s,b)=>g.append(tx(s,b[0],b[1]-16,z));
  la(['Twój głos','Deine Stimme','Your voice'],c1);la(['Głos agenta','Stimme des Agenten','Agent’s voice'],c2);if(!q)la(['Pomiar','Messung','Measuring'],m1);if(!q)la(['Zachowanie','Verhalten','Behaviour'],b1);if(!q)la(['Układ ust','Mundform','Mouth shape'],m2);
  const w1=wave(g,c1[0],c1[1]+c1[3]/2,c1[2],c1[3],20,ICE),w2=wave(g,c2[0],c2[1]+c2[3]/2,c2[2],c2[3],20,BL);
  const P=q?[['M121 104V140',ICE],['M121 336V366',ICE],['M121 538V672H130',ICE],['M359 104V140',BL],['M359 336V672H350',BL]]:[['M252 140H298',ICE],['M562 140H608',ICE],['M832 140H870Q884 140 884 154V220H908',ICE],['M252 410H298',BL],['M562 410H870Q884 410 884 396V320H908',BL]];
  const fl=P.map(([d,c])=>flow(g,d,c));
  /* trzy pomiary */
  const row=i=>m1[1]+24+i*(m1[3]-44)/2,names=[['głośność','Lautstärke','loudness'],['wysokość','Tonhöhe','pitch'],['pauzy','Pausen','pauses']],gx=m1[0]+(q?100:114),gw=m1[2]-(q?100:114);
  names.forEach((s,i)=>g.append(tx(s,m1[0],row(i),q?17:18,{fill:MU}),i===0?box(gx,row(0)-5,gw,10,5):null||''));
  const lv=box(gx,row(0)-5,10,10,5,{fill:ICE}),pc=el('path',{fill:'none',stroke:ICE,'stroke-width':3.5,'stroke-linejoin':'round','stroke-linecap':'round'}),ps=Array.from({length:12},(_,i)=>box(gx+i*gw/12,row(2)-7,gw/12-4,14,3,{fill:ICE}));g.append(lv,pc,...ps);
  const bs=[['kiwnięcie','Nicken','nod'],['brwi','Brauen','eyebrows'],['spojrzenie','Blick','gaze'],['oddech','Atem','breathing']].map((s,i)=>{const y=b1[1]+16+i*(b1[3]-32)/3,d=el('circle',{cx:b1[0]+8,cy:y,r:7}),l=tx(s,b1[0]+28,y,q?18:20);g.append(d,l);return[d,l]});
  /* 15 układów ust */
  const M=[[20,13],[17,9],[21,4],[13,11],[8,8],[19,1.5],[18,3],[20,5],[17,6],[17,2.5],[16,8],[17,7],[15,6],[10,5],[18,1.5]].map(([a,b],i)=>{const x=m2[0]+m2[2]*(.1+.2*(i%5)),y=m2[1]+m2[3]*(.17+.33*(i/5|0)),k=q?.86:1,e=el('ellipse',{cx:x,cy:y,rx:a*k,ry:b*k,fill:SCR,stroke:MU,'stroke-width':3});g.append(e);return e});
  const f=face(g,...F,14),MAP=[0,1,14,3,7,10,5,2,4,8];
  return t=>{const a=t<6,s=!a;w1(a,t);w2(s,t);fl.forEach((k,i)=>k(i<3?a:s,t));lv.setAttribute('width',(a?10+(gw-10)*wob(3,t*.45):10).toFixed(1));
   let d='';for(let i=0;i<=24;i++)d+=(i?'L':'M')+(gx+i*gw/24).toFixed(1)+' '+(row(1)-(a?11*Math.sin(i*.42-t*4)*Math.cos(i*.13+t):0)).toFixed(1);pc.setAttribute('d',d);
   ps.forEach((r,i)=>r.setAttribute('opacity',a&&(Math.floor(i+t*5)%9<6)?1:.2));
   const h=a?(t%3<.8?0:t%3<1.6?1:t%3<2.3?2:3):-1;bs.forEach(([c,l],i)=>{c.setAttribute('fill',i===h?BL:LN);l.setAttribute('fill',i===h?INK:MU)});
   const k=Math.floor(t*7.5)%10;M.forEach((e,i)=>{const o=s&&i===MAP[k];e.setAttribute('stroke',o?'#fff':MU);e.setAttribute('fill',o?BL:SCR)});
   f(s?say(t):h===0?'nod':h===1?'lift':h===2?'think':'listen')}}}
];
const IC={p:'M7 4.500 19 12 7 19.500Z',s:'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'},W=[['Zatrzymaj animację','Animation anhalten','Pause animation'],['Odtwórz animację','Animation abspielen','Play animation']];
return(fig,no)=>{let d,draw,svg,t=0,last=0,raf=0,seen=true,play=!still.matches,ci=-1,tall=null;
 const cap=document.createElement('figcaption'),bt=document.createElement('button'),p=document.createElement('p');bt.type='button';cap.append(bt,p);
 const step=()=>{const i=d.caps.reduce((a,[z],k)=>t>=z?k:a,0);if(i!==ci){ci=i;p.textContent=X(d.caps[i][1])}draw(t)};
 const tick=n=>{raf=0;if(!play||!seen||document.hidden)return;const k=Math.min(60,n-(last||n));last=n;t=(t+k/1000)%d.T;step();raf=requestAnimationFrame(tick)};
 const go=()=>{last=0;if(!raf)raf=requestAnimationFrame(tick)};
 const btn=()=>{bt.setAttribute('aria-label',X(W[play?0:1]));bt.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${play?IC.s:IC.p}"/></svg>`};
 const build=()=>{tall=fig.clientWidth<680;const [w,h]=d.size(tall);svg&&svg.remove();svg=el('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':X(d.n)});draw=d.make(svg,tall);fig.prepend(svg);step()};
 const set=i=>{d=D[i];t=play?0:d.at;ci=-1;build();btn();go()};
 bt.onclick=()=>{play=!play;btn();go()};fig.append(cap);set(no);
 new ResizeObserver(()=>{if((fig.clientWidth<680)!==tall)build()}).observe(fig);
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)go()}).observe(fig);document.addEventListener('visibilitychange',go);
 return{set,lang(){ci=-1;build();btn()},seek(z,stop=true){t=z;if(stop){play=false;btn()}step()},names:()=>D.map(x=>X(x.n))}}
})();
