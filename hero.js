/* IX · hero.js – Robot X na stronie głównej: oczy śledzą wskaźnik, głowa się przechyla, robot przedstawia projekty.
   Zdjęcie robota jest prawdziwe (media/hero-body.jpg + hero-head.webp), oczy rysuje ta strona. */
window.HERO=(()=>{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:980px)');
const box=$('hero'),bot=$('bot'),head=$('bothead'),cv=$('eyes'),g=cv.getContext('2d'),W=520,H=312;
const FEAT=['voicedock','touchbar','rlcd-soft','ix-pad','esp-flasher','cyberdeck-soft','cyberdeck','kosmos-ar','jupiter','smart-camera','drill-level','touchdesk','marydex','robot-x'];
let lang='de',items=[],cur=-1,on=false,visible=true,tour=!still.matches,timer=0,typing=0;
const t=()=>T[lang];

/* obraz oczu wpasowany w ekran na zdjęciu (narożniki ekranu względem głowy) */
(()=>{const q=[[40,65],[300,33],[295,205],[50,221]],[a,b,c,d]=q;
 const dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],z=dx1*dy2-dx2*dy1,m=(sx*dy2-dx2*sy)/z,n=(dx1*sy-sx*dy1)/z;
 cv.style.transform=`matrix3d(${[(b[0]-a[0]+m*b[0])/W,(b[1]-a[1]+m*b[1])/W,0,m/W,(d[0]-a[0]+n*d[0])/H,(d[1]-a[1]+n*d[1])/H,0,n/H,0,0,1,0,a[0],a[1],0,1].join()})`})();

/* ---------- oczy z punktów LED, jak na prawdziwym ekranie robota ---------- */
const N=13,P=15;let look={x:0,y:0},aim={x:0,y:0},lid=1,mood='calm',moodEnd=0,blinkAt=0,tilt=0,nod=0,dirty=true;
const HEART=['0011000110000','0111101111000','1111111111100','1111111111100','1111111111100','0111111111000','0011111110000','0001111100000','0000111000000','0000010000000'].map(r=>[...r].map(Number));
function lit(i,j,m){ /* i,j od -6 do 6 */
 if(m==='happy'){const d=Math.hypot(i*.95,(j-3)*1.05);return j<3&&d>4.1&&d<6.7}
 if(m==='love')return(HEART[j+5]||[])[i+5]===1;
 const r=m==='wow'?6:5.6,sq=Math.max(Math.abs(i),Math.abs(j))<=r&&Math.abs(i)+Math.abs(j)<=r*1.75;if(!sq)return false;
 if(Math.abs(j)>6.4*lid)return false;
 const p=m==='wow'?1.1:1.9;return!(Math.abs(i-look.x*3.2)<=p&&Math.abs(j-look.y*3)<=p)}
function paint(){g.clearRect(0,0,W,H);g.fillStyle='#e4f8ff';
 for(const s of[-1,1]){const cx=W/2+s*122+look.x*9,cy=H/2+16+look.y*8,m=mood==='wink'?(s>0?'happy':'calm'):mood;
  g.beginPath();for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(lit(i,j,m)){const x=cx+i*P,y=cy+j*P;g.moveTo(x+5.6,y);g.arc(x,y,5.6,0,7)}g.fill();
  /* brwi */
  const by=cy-(mood==='wow'?122:112)+(1-lid)*18;if(m==='calm'||m==='wow'){g.beginPath();for(let i=-4;i<=4;i++){const y=by+Math.abs(i)*Math.abs(i)*.75;g.moveTo(cx+i*P+5,y);g.arc(cx+i*P,y,5,0,7)}g.fill()}}}
function frame(now){if(!on){raf=0;return}raf=requestAnimationFrame(frame);
 if(mood!=='calm'&&now>moodEnd){mood='calm';dirty=true}
 if(!blinkAt)blinkAt=now+2200;let l=1;if(now>blinkAt){const d=(now-blinkAt)/190;l=d>=1?1:Math.abs(1-d*2);if(d>=1)blinkAt=now+1800+Math.random()*3800}
 if(l!==lid){lid=l;dirty=true}
 const ox=look.x,oy=look.y;look.x+=(aim.x-look.x)*.13;look.y+=(aim.y-look.y)*.13;
 nod*=.93;const want=aim.x*3.4+Math.sin(now/1700)*.5;tilt+=(want-tilt)*.07;
 head.style.transform=`translate(${(look.x*5).toFixed(2)}px,${(look.y*4+Math.abs(Math.sin(nod*9))*nod*9).toFixed(2)}px) rotate(${(tilt+Math.sin(nod*11)*nod*4).toFixed(3)}deg)`;
 if(dirty||Math.abs(ox-look.x)+Math.abs(oy-look.y)>.002){paint();dirty=false}}
let raf=0;
const run=()=>{const v=visible&&!document.hidden;if(v===on)return;on=v;if(on&&!still.matches){if(!raf)raf=requestAnimationFrame(frame)}else if(on)paint();plan()};
function lookAt(x,y){const r=cv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,q=v=>Math.max(-1,Math.min(1,v));aim={x:q((x-cx)/(innerWidth*.34)),y:q((y-cy)/(innerHeight*.45))};if(still.matches){look={...aim};if(on)paint()}}
const feel=(m,ms=1900)=>{mood=m;moodEnd=performance.now()+ms;dirty=true;nod=still.matches?0:1;if(still.matches){paint();setTimeout(()=>{mood='calm';paint()},ms)}};
let seen=0;
addEventListener('pointermove',e=>{if(!on)return;seen=performance.now();lookAt(e.clientX,e.clientY)},{passive:true});
addEventListener('pointerdown',e=>{if(on)lookAt(e.clientX,e.clientY)},{passive:true});

/* ---------- mówienie ---------- */
const line=p=>t().feat[p.id]||pickText(p.kind,lang)||pickText(p.title,lang);
function say(s,p,quick,go){clearInterval(typing);const o=$('say_t'),b=$('say_go');go=go||p&&(p.live||'projekt-'+p.id);b.hidden=!go;b.textContent=p?t().see:'3D →';b.onclick=go?()=>{location.hash=go}:null;
 if(quick||still.matches){o.textContent=s;return}
 /* pełny tekst od razu w układzie, odsłaniany znak po znaku */
 const a=document.createElement('span'),r=document.createElement('span');r.style.opacity=0;let i=0;r.textContent=s;o.replaceChildren(a,r);
 typing=setInterval(()=>{i+=2;a.textContent=s.slice(0,i);r.textContent=s.slice(i);if(i>=s.length)clearInterval(typing)},26)}
function pick(i,user){if(!items.length)return;cur=(i+items.length)%items.length;const p=items[cur],c=$('reel').children[cur];
 [...$('reel').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===cur)));
 if(small.matches&&!user)$('reel').scrollTo({left:c.offsetLeft-16,behavior:'smooth'});
 if(!user||performance.now()-seen>1500){const r=c.getBoundingClientRect();lookAt(r.left+r.width/2,r.top+r.height/2);setTimeout(()=>{if(performance.now()-seen>1500)aim={x:0,y:.05}},1700)}
 say(line(p),p)}
function plan(){clearTimeout(timer);if(on&&tour&&items.length)timer=setTimeout(()=>{pick(cur+1);plan()},cur<0?4200:6200)}
function mark(){const b=$('tour'),l=tour?t().tour_off:t().tour_on;b.title=l;b.setAttribute('aria-label',l);b.setAttribute('aria-pressed',String(tour));b.replaceChildren(svg(tour?'<path d="M9 6v12M15 6v12"/>':'<path d="M8 5.500v13l10-6.500z"/>'))}
$('tour').onclick=()=>{tour=!tour;mark();if(tour)pick(cur+1);plan()};
const MOODS=['happy','wow','wink','love','happy'];let tap=0;
head.onclick=()=>{const k=tap++%MOODS.length;feel(MOODS[k]);say(t().bot_q[k],null,false,'robot');clearTimeout(timer);if(tour)timer=setTimeout(()=>{pick(cur+1);plan()},5200)};

function size(){const w=box.clientWidth,h=box.clientHeight;if(!w)return;box.style.setProperty('--k',(small.matches?innerHeight<=500?.42:Math.min(w>640?.86:.62,w/640):Math.max(.5,Math.min(1.05,h/930,w/1330))).toFixed(3))}
new ResizeObserver(size).observe(box);size();
document.addEventListener('visibilitychange',run);
return{
 set(projects,l){const first=!items.length,chg=l!==lang;lang=l;items=FEAT.map(id=>projects.find(p=>p.id===id)).filter(p=>p&&(p.media||[])[0]);
  $('reel').replaceChildren(...items.map((p,i)=>{const b=el('button',{class:'rc','aria-pressed':String(i===cur),onclick(){if(cur===i){location.hash='projekt-'+p.id;return}tour=false;mark();clearTimeout(timer);pick(i,true)}},el('img',{src:safeUrl(p.media[0].thumb||p.media[0].src),alt:''}),el('b',{},pickText(p.title,lang)));
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&cur!==i){clearTimeout(timer);pick(i,true)}});b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')plan()});return b}));
  mark();if(cur<0||chg&&cur<0)say(t().bot_hi,null,!first);else if(chg)say(line(items[cur]),items[cur],true);if(on)plan()},
 show(v){visible=v;run();if(v)size()}}
})();
