/* IX Design Hamburg – strona. Treści galerii, aplikacji i pobierania: data/content.json (edycja w admin.html). */
{
const $=i=>document.getElementById(i);
const WA='https://wa.me/4915563951803',MAIL=()=>(data.contact&&data.contact.email||'').trim();
const SOCIAL=[ /* feed: ramka z profilem. YouTube: wpisz 'https://www.youtube-nocookie.com/embed/videoseries?list=UU…' */
 {k:'instagram',name:'@ixdesign.studio',url:'https://www.instagram.com/ixdesign.studio',feed:'https://www.instagram.com/ixdesign.studio/embed/'},
 {k:'tiktok',name:'@ixdesignhh',url:'https://www.tiktok.com/@ixdesignhh',feed:'https://www.tiktok.com/embed/@ixdesignhh'},
 {k:'youtube',name:'IX Design',url:'https://www.youtube.com/@patrykvega-g7d',feed:''}];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const nav=(navigator.language||'de').slice(0,2);
let lang=store.get('ix-lang')||(T[nav]?nav:'de');if(!T[lang])lang='de';
let data={contact:{},gallery:[],apps:[],downloads:[]},failed=false;
let svc=0,app=0,running=false,os='all',cat='all';
const t=()=>T[lang],still=matchMedia('(prefers-reduced-motion:reduce)');
const wa=m=>WA+'?text='+encodeURIComponent(m);
const small=matchMedia('(max-width:980px)');

/* ---------- język ---------- */
function texts(){
 document.documentElement.lang=lang;
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t()[e.dataset.t]});
 document.querySelectorAll('[data-tl]').forEach(e=>{e.setAttribute('aria-label',t()[e.dataset.tl]);if(e.matches('.ib'))e.title=t()[e.dataset.tl]});
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang))}
function all(){texts();hero();services();apps();products();osTabs();downloads();catTabs();gallery();dims();colors();printer();socials();FX.arm()}
$('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lang=b.dataset.lang;store.set('ix-lang',lang);all()});

/* ---------- menu i przewijanie ---------- */
const secs=[...document.querySelectorAll('main>section')];let cur='start',jump=0;
function mark(id,quiet){if(id===cur)return;cur=id;document.querySelectorAll('#rail button').forEach(b=>{const on=b.dataset.go===id;b.setAttribute('aria-pressed',on);
  if(on&&small.matches)$('rail').scrollTo({left:b.offsetLeft-$('rail').clientWidth/2+40,behavior:'smooth'})});if(!quiet)FX.feel('tick')}
$('rail').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;jump=performance.now()+900;mark(b.dataset.go,true);$(b.dataset.go).scrollIntoView()});
addEventListener('scroll',()=>{if(performance.now()<jump)return;const y=innerHeight*.35;let id=secs[0].id;for(const s of secs)if(s.getBoundingClientRect().top<y)id=s.id;
 if(innerHeight+scrollY>document.documentElement.scrollHeight-4)id=secs.at(-1).id;mark(id)},{passive:true});
/* poziome listy: „tyk” przy każdej kolejnej karcie */
function detents(box){let last=0;box.addEventListener('scroll',()=>{const c=box.firstElementChild;if(!c)return;const n=Math.round(box.scrollLeft/(c.offsetWidth+12));if(n!==last){last=n;FX.feel('tick')}},{passive:true})}

/* ---------- start: etapy budowy robota ---------- */
const HS=[1,2,3,4,5].map(n=>`media/robot-${n}.jpg`),hs=$('hs'),himg=[];
function hero(){const n=+hs.value;$('hs_t').textContent=t().steps[n-1];$('hs_n').textContent=t().step(n,HS.length);
 if(!himg.length)HS.forEach((s,i)=>{const im=i===HS.length-1?$('herostage').querySelector('img'):el('img',{src:s,alt:'',loading:'lazy'});himg.push(im);if(i<HS.length-1)$('herostage').prepend(im)});
 himg.forEach((im,i)=>{im.classList.toggle('on',i===n-1);im.alt=i===n-1?'Robot X: '+t().steps[i]:''})}
hs.addEventListener('input',hero);

/* ---------- usługi ---------- */
function services(){
 $('svc').replaceChildren(...SERVICES.map((s,i)=>el('button',{class:'card','aria-pressed':String(i===svc),onclick(){svc=i;mk();press('svc',i)}},svg(s.ic),el('b',{},s[lang][0]))));
 function mk(){const s=SERVICES[svc],[a,b,c]=s[lang];
  $('svcstage').replaceChildren(el('div',{class:'tx'},el('h3',{},a),el('p',{},b),el('ul',{},c.split('|').map(x=>el('li',{},x))),
   el('a',{class:'btn',href:wa(t().askmsg(a)),target:'_blank',rel:'noopener','data-ix-click':true},t().ask,el('span',{},'WhatsApp →'))),el('div',{class:'im'},el('img',{src:s.img,alt:'',loading:'lazy'})))}
 mk()}
const press=(id,i)=>[...$(id).children].forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));

/* ---------- aplikacje ---------- */
function apps(){
 $('applist').replaceChildren(...data.apps.map((a,i)=>el('button',{class:'card','aria-pressed':String(i===app),onclick(){go(i)}},safeUrl(a.img||'')?el('img',{src:a.img,alt:'',loading:'lazy'}):null,el('b',{},a.name))));
 stage()}
function go(i,run){const n=data.apps.length;if(!n)return;app=(i+n)%n;running=!!run;press('applist',app);const c=$('applist').children[app];if(small.matches&&!full())$('applist').scrollTo({left:c.offsetLeft-20,behavior:'smooth'});stage()}
let shown='';
function stage(){const a=data.apps[app];$('appstage').hidden=!a;if(!a)return;
 $('app_n').textContent=a.name;$('app_tab').href=safeUrl(a.url)||'#';
 const b=$('app_body'),key=a.id+running;if(running&&shown===key&&b.querySelector('iframe'))return;shown=key; /* zmiana języka nie restartuje aplikacji */
 if(running)b.replaceChildren(el('iframe',{src:safeUrl(a.url),title:a.name,allow:'camera; microphone; fullscreen; accelerometer; gyroscope; magnetometer; geolocation; clipboard-write; autoplay; web-share'}));
 else b.replaceChildren(safeUrl(a.img||'')?el('img',{src:a.img,alt:a.name,loading:'lazy'}):'',el('div',{class:'alaunch'},el('p',{},pickText(a.text,lang)),el('button',{class:'btn c',onclick(){running=true;if(small.matches)setFull(true);stage()}},t().run)));
 FX.arm(b)}
const full=()=>$('appstage').classList.contains('full');
function setFull(v){$('appstage').classList.toggle('full',v);document.body.classList.toggle('lock',v);$('app_full').setAttribute('aria-pressed',String(v));if(!v&&small.matches&&running){running=false;stage()}}
$('app_prev').onclick=()=>go(app-1,running);$('app_next').onclick=()=>go(app+1,running);
$('app_full').onclick=()=>{if(!full())running=true;setFull(!full());stage()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&full())setFull(false)});
function products(){const j={de:1,pl:2,en:3}[lang];$('prods').replaceChildren(...PRODUCTS.map(p=>el('li',{},el('b',{},p[0]),el('span',{},p[j]))))}

/* ---------- pobieranie ---------- */
const osName=k=>k==='files'?t().files+' (STL, SVG)':OS[k];
function seg(id,opts,val,set){$(id).replaceChildren(...opts.map(([k,n,c])=>el('button',{'aria-pressed':String(k===val),onclick(){set(k)}},n,c==null?null:el('sup',{},String(c)))));FX.arm($(id).parentElement)}
function osTabs(){const n=k=>data.downloads.filter(d=>(d.os||[]).includes(k)).length;
 const keys=Object.keys(OS).filter(k=>n(k)||['android','ios','windows','macos'].includes(k));
 seg('osseg',[['all',t().all,data.downloads.length],...keys.map(k=>[k,osName(k),n(k)])],os,k=>{os=k;downloads()})}
function downloads(){const l=data.downloads.filter(d=>os==='all'||(d.os||[]).includes(os));
 if(failed){$('dl').replaceChildren(el('div',{class:'empty'},t().err));return}
 if(!l.length){const n=os==='all'?'':osName(os);$('dl').replaceChildren(el('div',{class:'empty'},el('p',{},t().dl_none(n)),el('a',{class:'btn gh c',href:wa(t().askmsg('App '+n)),target:'_blank',rel:'noopener','data-ix-click':true},t().dl_ask)));return}
 $('dl').replaceChildren(...l.map(d=>{const inst=d.kind==='install',local=!/^https?:/.test(d.url),k=os==='all'?(d.os||[])[0]:os;
  const meta=[d.version&&t().ver+' '+d.version,d.size,os==='all'&&(d.os||[]).map(osName).join(', ')].filter(Boolean).join(' · ');
  return el('article',{},el('div',{class:'os'},svg(OSI[k]||OSI.files)),el('div',{},el('b',{},d.name),el('span',{},meta),el('p',{},pickText(d.text,lang))),
   el('a',{class:'btn'+(inst?' gh':''),href:safeUrl(d.url)||'#',download:local&&!inst,target:inst?'_blank':null,rel:'noopener','data-ix-click':true},inst?t().install:t().get))}))}

/* ---------- galeria ---------- */
let view=[];
const cats=()=>CATS.filter(c=>data.gallery.some(g=>g.cat===c));
function catTabs(){seg('catseg',[['all',t().all,data.gallery.length],...cats().map(c=>[c,t().cats[c],data.gallery.filter(g=>g.cat===c).length])],cat,k=>{cat=k;gallery()})}
function gallery(){view=data.gallery.filter(g=>cat==='all'||g.cat===cat);
 if(!view.length){$('grid').replaceChildren(el('div',{class:'empty',style:'grid-column:1/-1'},failed?t().err:t().g_none));return}
 $('grid').replaceChildren(...view.map((g,i)=>{const th=safeUrl(g.thumb||(g.type==='image'?g.src:'')||'');
  return el('button',{class:'card',onclick(){openLb(i)}},el('span',{class:'ph'},th?el('img',{class:'img',src:th,alt:'',loading:'lazy'}):el('span',{class:'img none'},svg(BRAND[g.type]||BRAND.video)),
   g.type!=='image'&&th?el('span',{class:'badge'},svg(BRAND[g.type]||BRAND.video)):null),el('b',{},pickText(g.title,lang)),el('span',{class:'k'},t().cats[g.cat]||''))}))}
const lb=$('lb'),tr=$('lbtrack');let at=0;
function slide(g){
 if(g.type==='image')return el('img',{src:safeUrl(g.src),alt:pickText(g.title,lang),loading:'lazy'});
 if(g.type==='video')return el('video',{src:safeUrl(g.src),poster:g.thumb||null,controls:true,playsinline:true,preload:'none'});
 const s=parseSocial(g.url||'');if(!s)return el('p',{},'–');
 const n=NAMES[s.type],box=el('div',{class:'consent'},svg(BRAND[s.type]),el('p',{},t().consent(n)),el('button',{class:'btn c',onclick(){if(ok[s.type])return;ok[s.type]=1;fillFrames()}},t().load),el('br'),el('a',{href:safeUrl(g.url),target:'_blank',rel:'noopener'},t().openat(n)));
 box.frame=()=>el('iframe',{class:s.type,src:s.embed,title:pickText(g.title,lang)||n,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'});box.kind=s.type;return box}
const ok={}; /* zgoda na serwis, do zamknięcia strony */
function fillFrames(){[...tr.children].forEach((d,i)=>{const c=d.firstChild;if(c&&c.frame&&ok[c.kind]&&i===at){const f=c.frame();f.box=c;d.replaceChildren(f)}else if(c&&c.box&&i!==at)d.replaceChildren(c.box)})}
function openLb(i){tr.replaceChildren(...view.map(g=>el('div',{},slide(g))));lb.showModal();document.body.classList.add('lock');at=i;tr.scrollTo({left:i*tr.clientWidth,behavior:'instant'});cap();fillFrames()}
function cap(){const g=view[at];$('lbn').textContent=`${at+1} / ${view.length}`;$('lbcap').replaceChildren(el('b',{},pickText(g.title,lang)),el('p',{},pickText(g.text,lang)));$('lbprev').disabled=!at;$('lbnext').disabled=at===view.length-1}
const step=d=>tr.scrollTo({left:(at+d)*tr.clientWidth,behavior:still.matches?'instant':'smooth'});
tr.addEventListener('scroll',()=>{const n=Math.round(tr.scrollLeft/tr.clientWidth);if(!lb.open||n===at||!view[n])return;at=n;FX.feel('tick');cap();tr.querySelectorAll('video').forEach(v=>v.pause());fillFrames()},{passive:true});
$('lbprev').onclick=()=>step(-1);$('lbnext').onclick=()=>step(1);$('lbclose').onclick=()=>lb.close();
lb.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
lb.addEventListener('close',()=>{document.body.classList.remove('lock');tr.replaceChildren()});
addEventListener('resize',()=>{if(lb.open)tr.scrollTo({left:at*tr.clientWidth,behavior:'instant'})});

/* ---------- druk 3D: ustawienia i podgląd warstw ---------- */
const P={shape:'case',w:90,d:60,h:50,lh:.2,qty:1,prog:100,col:0,yaw:.6};
const COL=['#eceae4','#8b9099','#33363d','#ff6a2b','#2f6fd0','#3f9a5c'];
const DIM=[['w',10,300,1,'mm'],['d',10,300,1,'mm'],['h',5,300,1,'mm'],['lh',.05,.3,.05,'mm'],['qty',1,100,1,'pcs'],['prog',1,100,1,'%']];
function dims(){$('pdims').replaceChildren(...DIM.map(([k,a,b,s,u])=>{
 const r=el('input',{type:'range',id:'p_'+k,min:a,max:b,step:s,value:P[k],'aria-label':t()[k]}),n=el('input',{type:'number',id:'pn_'+k,inputmode:'decimal',min:a,max:b,step:s,value:P[k],'aria-label':t()[k]});
 r.addEventListener('input',()=>{P[k]=+r.value;n.value=P[k];printer()});
 n.addEventListener('input',()=>{const v=+n.value;if(!(v>=a&&v<=b))return;P[k]=v;r.value=v;IX.fill(r);printer()});
 n.addEventListener('change',()=>{const v=Math.min(b,Math.max(a,+n.value||a));P[k]=v;n.value=v;r.value=v;IX.fill(r);printer()});
 IX.fill(r);return el('div',{class:'f'},el('div',{class:'fl'},t()[k],el('span',{class:'nv'},n,el('i',{},u==='pcs'?t().pcs:u))),r)}))}
function colors(){$('pcol').replaceChildren(...COL.map((c,i)=>el('button',{style:'--c:'+c,'aria-label':t().colors[i],title:t().colors[i],'aria-pressed':String(i===P.col),onclick(){P.col=i;press('pcol',i);printer()}})))}
$('pshape').addEventListener('click',e=>{const b=e.target.closest('button');if(b){P.shape=b.dataset.v;printer()}});
for(const i of ['pmat','pfile'])$(i).addEventListener('change',()=>links());
function links(){const x=t(),m=$('pmat').value,s=[x.hello,`${x.w} ${P.w} mm, ${x.d} ${P.d} mm, ${x.h} ${P.h} mm`,`${x.lh}: ${P.lh} mm`,`${x.qty}: ${P.qty}`,`${x.pr_mat}: ${x['mat_'+m]}`,`${x.pr_col}: ${x.colors[P.col]}`,`${x.pr_file}: ${$('pfile').checked?x.yes:x.no}`].join('\n');
 $('psend').href=wa(s);$('pmail').hidden=!MAIL();$('pmail').href=`mailto:${MAIL()}?subject=${encodeURIComponent(x.subj)}&body=${encodeURIComponent(s)}`}
/* obrys warstwy na wysokości z (0..1), jednostki mm */
function outline(z){const a=P.w/2,b=P.d/2,o=[];
 if(P.shape==='case'){const r=Math.min(a,b)*.28;for(const[sx,sy,q]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=6;i++){const g=(q+i/6)*Math.PI/2;o.push([sx*(a-r)+r*Math.cos(g),sy*(b-r)+r*Math.sin(g)])}}
 else if(P.shape==='gear'){const N=14;for(let i=0;i<N;i++)for(const[f,k]of[[0,.84],[.2,.84],[.32,1],[.62,1],[.74,.84]]){const g=(i+f)/N*2*Math.PI;o.push([a*k*Math.cos(g),b*k*Math.sin(g)])}}
 else for(let i=0;i<72;i++){const g=i/72*2*Math.PI,k=(.62+.3*Math.sin(z*Math.PI*1.05+.35))*(1+.07*Math.cos(6*g+z*3.2));o.push([a*k*Math.cos(g),b*k*Math.sin(g)])}
 return o}
const cv=$('pcv');let raf=0;
function printer(){links();const N=Math.max(1,Math.round(P.h/P.lh)),n=Math.max(1,Math.round(N*P.prog/100));
 const W=(v,l)=>el('div',{class:'wg'},el('b',{},v),el('span',{},l));
 $('pstats').replaceChildren(W(N.toLocaleString(lang),t().layers),W(n.toLocaleString(lang),t().layer),W(`${P.w}×${P.d}×${P.h}`,t().size));
 if(!raf)raf=requestAnimationFrame(draw)}
function shade(hex,k){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return`rgb(${c.map(v=>Math.round(k<1?v*k:v+(255-v)*(k-1)))})`}
function draw(){raf=0;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const r=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
 const g=cv.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
 const dark=getComputedStyle(cv).colorScheme.includes('dark')&&(document.documentElement.dataset.theme==='dark'||!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
 const R=Math.hypot(P.w,P.d)/2,sq=.48,up=.88,top=64,bot=96,s=Math.min((w-20)/(3*R),(h-top-bot)/(3*R*sq+P.h*up)),cx=w/2,cy=top+(h-top-bot+P.h*up*s)/2;
 const c=Math.cos(P.yaw),n=Math.sin(P.yaw),pr=([x,y],z)=>[cx+(x*c-y*n)*s,cy+(x*n+y*c)*sq*s-z*up*s];
 const path=(o,z,k=1)=>{g.beginPath();o.forEach((p,i)=>{const[x,y]=pr([p[0]*k,p[1]*k],z);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()};
 /* płyta robocza z siatką */
 const B=R*1.2,bed=[[-B,-B],[B,-B],[B,B],[-B,B]];path(bed,-P.h*.02);g.fillStyle=dark?'#2b2e36':'#cdd0d8';g.fill();
 g.strokeStyle=dark?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)';g.lineWidth=1;g.beginPath();for(let i=0;i<=8;i++){const v=-B+i*B/4;for(const[a,b]of[[[v,-B],[v,B]],[[-B,v],[B,v]]]){g.moveTo(...pr(a,0));g.lineTo(...pr(b,0))}}g.stroke();
 const real=Math.max(1,Math.round(P.h/P.lh)),L=Math.max(3,Math.min(real,Math.round(P.h*up*s/3.2))),upTo=Math.max(1,Math.round(L*P.prog/100)),dz=P.h/L,base=COL[P.col];
 const gr=g.createLinearGradient(cx-R*s,0,cx+R*s,0);gr.addColorStop(0,shade(base,1.12));gr.addColorStop(.45,base);gr.addColorStop(1,shade(base,.55));
 const rim=shade(base,P.col===2?1.18:.72);
 const sub=Math.max(1,Math.ceil(dz*up*s/1.2));
 for(let i=0;i<upTo;i++){const o=outline(i/L);g.fillStyle=gr;for(let j=0;j<=sub;j++){path(o,(i+j/sub)*dz);g.fill()}g.strokeStyle=rim;g.globalAlpha=.5;g.lineWidth=.8;path(o,(i+1)*dz);g.stroke();g.globalAlpha=1}
 /* wierzch */
 const z=upTo*dz,o=outline((upTo-1)/L);path(o,z);g.fillStyle=shade(base,P.col===2?1.12:1.3);g.fill();g.strokeStyle=rim;g.lineWidth=1;g.stroke();
 const hole=P.shape==='gear'?.26:.86,floor=P.prog<8&&P.shape!=='gear';
 if(!floor){path(o,z,hole);g.save();g.clip();g.fillStyle=shade(base,.38);g.fillRect(0,0,w,h);if(P.shape!=='gear'){path(o,Math.max(0,z-P.h*.35),hole);g.fillStyle=shade(base,.5);g.fill()}g.restore();path(o,z,hole);g.strokeStyle=rim;g.stroke()}
 /* dysza */
 if(P.prog<100){const k=o[Math.floor(o.length*.12)],[x,y]=pr(k,z);g.fillStyle='#ff6a2b';g.beginPath();g.moveTo(x,y);g.lineTo(x-9,y-14);g.lineTo(x+9,y-14);g.closePath();g.fill();g.fillStyle=dark?'#c9ccd4':'#4a4e58';g.beginPath();g.roundRect(x-14,y-42,28,28,5);g.fill()}
}
{const st=$('pstage');let px=null,acc=0;st.addEventListener('pointerdown',e=>{px=e.clientX});
 addEventListener('pointermove',e=>{if(px==null)return;const d=(e.clientX-px)*.01;px=e.clientX;P.yaw-=d;acc+=Math.abs(d);if(acc>.2618){acc=0;FX.feel('tick')}if(!raf)raf=requestAnimationFrame(draw)});
 for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{px=null})}
const ro=new ResizeObserver(()=>draw());ro.observe(cv);
const mo=new MutationObserver(()=>draw());mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>draw());

/* ---------- profile ---------- */
const openFeed={};
function socials(){$('socs').replaceChildren(...SOCIAL.map(s=>{const n=NAMES[s.k],box=el('div',{class:'soc'},el('header',{},svg(BRAND[s.k]),el('div',{},el('b',{},n),el('span',{},s.name))),
  el('a',{class:'btn',href:s.url,target:'_blank',rel:'noopener','data-ix-click':true},t().profile,el('span',{},'→')));
 const fr=()=>el('iframe',{src:s.feed,title:n,loading:'lazy',referrerpolicy:'strict-origin-when-cross-origin'});
 if(s.feed)box.append(openFeed[s.k]?fr():el('button',{class:'btn gh',title:t().consent(n),onclick(e){openFeed[s.k]=1;e.currentTarget.nextSibling.remove();e.currentTarget.replaceWith(fr())}},t().feed),...(openFeed[s.k]?[]:[el('small',{class:'note',style:'margin:0 4px'},t().consent(n))]));
 return box}))}

function mail(){if(MAIL())$('contact').append(el('a',{href:'mailto:'+MAIL(),'data-ix-click':true},el('span',{},'E-Mail'),el('b',{},MAIL())))}
$('yr').textContent=new Date().getFullYear();
detents($('svc'));detents($('applist'));detents($('catseg'));
all();
fetch('data/content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{for(const k of ['gallery','apps','downloads'])data[k]=Array.isArray(d[k])?d[k]:[];data.contact=d.contact||{}}).catch(()=>{failed=true}).finally(()=>{mail();links();apps();osTabs();downloads();catTabs();gallery();FX.arm();
 if(location.hash){const s=document.querySelector(location.hash.replace(/[^#\w-]/g,''));s&&s.scrollIntoView({behavior:'instant'})}});
}
