/* IX Design Hamburg – strona. Treści galerii, aplikacji i pobierania: data/content.json (edycja w admin.html). */
{
const $=i=>document.getElementById(i);
const TEL=()=>data.contact.phone||'+49 163 3909541',MAIL=()=>(data.contact&&data.contact.email||'').trim();
const SOCIAL=[ /* feed: ramka z profilem. YouTube bierze ID kanału z panelu (Kontakt) */
 {k:'instagram',name:'@ixdesign.studio',url:'https://www.instagram.com/ixdesign.studio',feed:'https://www.instagram.com/ixdesign.studio/embed/'},
 {k:'tiktok',name:'@ixdesignhh',url:'https://www.tiktok.com/@ixdesignhh',feed:'https://www.tiktok.com/embed/@ixdesignhh'},
 {k:'youtube',name:'IX Design',url:'https://www.youtube.com/@patrykvega-g7d',feed:''}];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const nav=(navigator.language||'de').slice(0,2);
const dlLang=location.hash.startsWith('#download-')&&new URLSearchParams(location.search).get('lang');
let lang=(['de','pl','en'].includes(dlLang)&&dlLang)||store.get('ix-lang')||(T[nav]?nav:'de');if(!T[lang])lang='de';
let data={contact:{},projects:[],gallery:[],apps:[],downloads:[]},failed=false;
/* licznik odwiedzin i pobrań: count.js */
const CNT={de:['Besuche','Downloads'],pl:['Odwiedziny','Pobrania'],en:['Visits','Downloads']};
const num=n=>n.toLocaleString({de:'de-DE',pl:'pl-PL',en:'en-GB'}[lang]);
let visits;
async function counts(){
 const[v,d]=await Promise.all([visits||(visits=IXCOUNT.visit()),IXCOUNT.get('downloads')]);
 const s=[v!=null&&CNT[lang][0]+': '+num(v),d!=null&&CNT[lang][1]+': '+num(d)].filter(Boolean).join(' · ');
 document.querySelectorAll('[data-count]').forEach(e=>{e.textContent=s;e.hidden=!s});
}
const dlCount=d=>{const e=el('span',{class:'dlc','data-dlc':d.id});dlFill(e);return e};
const dlFill=e=>IXCOUNT.get('dl-'+e.dataset.dlc).then(n=>{e.textContent=n==null?'':CNT[lang][1]+': '+num(n)});
addEventListener('ix-count',()=>{counts();document.querySelectorAll('[data-dlc]').forEach(dlFill)});
const LEGAL={de:{impressum:'Impressum',datenschutz:'Datenschutz',agb:'AGB'},pl:{impressum:'Impressum',datenschutz:'Prywatność',agb:'Regulamin'},en:{impressum:'Impressum',datenschutz:'Privacy',agb:'Terms'}};
let svc=0,app=0,running=false,os='all',cat='all',pcat='all',proj=null;
const t=()=>T[lang],still=matchMedia('(prefers-reduced-motion:reduce)');
const wa=m=>'https://wa.me/'+TEL().replace(/\D/g,'')+'?text='+encodeURIComponent(m);
const small=matchMedia('(max-width:980px)');
/* zapytanie: WhatsApp i e-mail obok siebie (e-mail, gdy adres jest wpisany w panelu) */
const KOFI=()=>{const u=(data.contact&&data.contact.kofi||'').trim();return/^https:\/\/ko-fi\.com\/\w+$/.test(u)?u:''};
const mailto=(s,m)=>`mailto:${MAIL()}?subject=${encodeURIComponent('IX Design: '+s)}&body=${encodeURIComponent(m)}`;
const askRow=(label,s,m,c='')=>el('div',{class:'askrow'},
 el('a',{class:'btn'+c,href:wa(m),target:'_blank',rel:'noopener','aria-label':label+': WhatsApp','data-ix-click':true},c&&MAIL()?'WhatsApp':label,el('span',{},c&&MAIL()?'→':'WhatsApp →')),
 MAIL()?el('a',{class:'btn gh',href:mailto(s,m),'aria-label':label+': E-Mail','data-ix-click':true},'E-Mail',el('span',{},'→')):null);
/* Chrome na iPadzie po obrocie potrafi zostawić układ dla starej szerokości: najpierw odświeżamy stronę, a jeśli to nie pomoże, wymuszamy szerokość */
if(navigator.maxTouchPoints){
 const meta=document.querySelector('meta[name=viewport]'),base=meta.content,vv=window.visualViewport,cw=()=>document.documentElement.clientWidth;let forced=0,bad=0;
 const land=()=>{const o=window.orientation,so=screen.orientation;return o!=null?Math.abs(o)===90:so&&so.type?so.type.startsWith('landscape'):screen.width>screen.height};
 const want=()=>{if(vv&&Math.abs(vv.scale-1)>.02)return 0;const w=cw(),a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);
  if(vv&&vv.width-w>24)return Math.round(vv.width);
  if(b>900&&land()&&Math.abs(w-a)<3&&innerHeight>innerWidth)return b;
  if(b>900&&!land()&&Math.abs(w-b)<3&&innerWidth>innerHeight)return a;
  return 0};
 const check=()=>{const w=want();if(!w){bad=0;return}
  if(++bad<2)return;bad=0; /* dwa razy z rzędu, żeby nie reagować w trakcie obrotu */
  let last=0,cnt=0;try{[last,cnt]=(sessionStorage.getItem('ix-rot')||'0,0').split(',').map(Number)}catch(e){}
  if(cnt<4&&Date.now()-last>15000&&!running){try{sessionStorage.setItem('ix-rot',Date.now()+','+(cnt+1));location.reload();return}catch(e){}}
  forced=w;meta.content=base.replace('device-width',w);if(w>980)document.body.style.height=Math.min(screen.width,screen.height)-84+'px'};
 const turn=()=>{if(forced){forced=0;meta.content=base;document.body.style.height=''}bad=0};
 addEventListener('orientationchange',turn);if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',turn);
 setInterval(()=>{if(!document.hidden)check()},700);
 /* ?ekran: podgląd wymiarów do szukania błędów, nic nie wysyła */
 if(/[?&]ekran/.test(location.search)){const d=el('pre',{style:'position:absolute;left:8px;top:70px;z-index:99;margin:0;padding:12px;background:#000;color:#6f6;font:700 15px/1.5 monospace;border-radius:10px;white-space:pre-wrap;max-width:560px'});document.body.append(d);
  setInterval(()=>{d.textContent=[`strona ${cw()} x ${document.documentElement.clientHeight}`,`inner ${innerWidth} x ${innerHeight}`,`outer ${outerWidth} x ${outerHeight}`,vv?`visual ${Math.round(vv.width)} x ${Math.round(vv.height)} skala ${vv.scale.toFixed(2)}`:'',`screen ${screen.width} x ${screen.height}`,`obrot ${window.orientation} / ${screen.orientation&&screen.orientation.type}`,`wymuszone ${forced} chce ${want()}`,(navigator.userAgent.match(/(OS [\d_]+|CriOS\/[\d.]+|Version\/[\d.]+|Macintosh)/g)||[]).join(' ')].filter(Boolean).join('\n')},500)}}

/* ---------- język ---------- */
function texts(){
 document.documentElement.lang=lang;counts();document.querySelectorAll('[data-legal]').forEach(a=>{a.textContent=LEGAL[lang][a.dataset.legal];a.href='recht.html?lang='+lang+'#'+a.dataset.legal});
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t()[e.dataset.t]});
 document.querySelectorAll('[data-tl]').forEach(e=>{e.setAttribute('aria-label',t()[e.dataset.tl]);if(e.matches('.ib'))e.title=t()[e.dataset.tl]});
 document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang))}
function all(){texts();window.HERO&&HERO.set(data.projects,lang);window.ROBOT&&$('v-robot').hidden===false&&ROBOT.show(true);services();apps();projTabs();projects();if(proj)project();osTabs();downloads();catTabs();gallery();dims();steps();colors();printer();socials();contact();FX.arm()}
$('lang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lang=b.dataset.lang;store.set('ix-lang',lang);all()});

/* ---------- widoki: jeden na ekran, adres po # ---------- */
const views=[...document.querySelectorAll('main>.view')];let cur='';
function route(){let h=location.hash.slice(1)||'start',id=h;proj=null;
 const direct=h.startsWith('download-')&&data.downloads.find(d=>d.kind==='lock'&&h==='download-'+d.id);
 if(direct){id='downloads';os=direct.os?.[0]||'all';osTabs();downloads()}
 if($('pw').open)$('pw').close();
 if(h.startsWith('projekt-')){proj=data.projects.find(p=>'projekt-'+p.id===h)||null;id=proj||!loaded?'projekt':'projekte'}
 if(!views.some(v=>v.id==='v-'+id))id='start';
 if(full())setFull(false);
 const first=!cur,moved=cur!==h;cur=h;
 for(const v of views)v.hidden=v.id!=='v-'+id;
 const tab=id==='projekt'||id==='robot'?'projekte':id;
 document.querySelectorAll('#rail button').forEach(b=>{const on=b.dataset.go===tab;b.setAttribute('aria-pressed',on);if(on&&small.matches)$('rail').scrollTo({left:b.offsetLeft-$('rail').clientWidth/2+40,behavior:first?'instant':'smooth'})});
 if(id!=='apps'&&running){running=false;stage()}
 document.querySelectorAll('main video').forEach(v=>v.pause());
 if(proj)project();else if(id==='projekt')$('pinfo').replaceChildren();
 for(const p of pagers)p.fit();
 window.HERO&&HERO.show(id==='start');window.ROBOT&&ROBOT.show(id==='robot');
 if(direct)askPass(direct);
 if(moved&&!first)scrollTo({top:0,behavior:'instant'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&location.hash!=='#'+b.dataset.go)location.hash=b.dataset.go});
addEventListener('hashchange',route);
/* strony kart: tyle, ile mieści ekran; przesuwanie palcem, strzałki */
const pagers=[];
function pager(id,{minW,minH,ratio=0,maxH=1e9,card,empty}){
 const box=$(id),tr=el('div',{class:'ptrack',tabindex:0}),nav=el('div',{class:'pnav'}),lbl=el('span',{class:'pill'}),
  arrow=(d,k)=>el('button',{class:'ib','data-tl':k,onclick(){go(at+d)}},svg(d<0?'<path d="m15 5-7 7 7 7"/>':'<path d="m9 5 7 7-7 7"/>')),L=arrow(-1,'prev'),R=arrow(1,'next');
 let items=[],at=0,n=0,sig='';nav.append(L,lbl,R);box.append(tr,nav);
 const go=i=>{i=Math.max(0,Math.min(n-1,i));tr.scrollTo({left:i*tr.clientWidth,behavior:still.matches?'instant':'smooth'})};
 function mark(){lbl.textContent=t().page(at+1,n);L.disabled=!at;R.disabled=at>=n-1;for(const b of[L,R]){b.title=t()[b.dataset.tl];b.setAttribute('aria-label',b.title)}nav.hidden=n<2}
 tr.addEventListener('scroll',()=>{if(!tr.clientWidth)return;const i=Math.round(tr.scrollLeft/tr.clientWidth);if(i!==at&&i<n){at=i;mark();FX.feel('tick')}},{passive:true});
 tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(at+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(at-1)}});
 const o={set(l){items=l;at=0;sig='';o.fit()},fit(){
  if(box.closest('.view').hidden)return;const w=box.clientWidth,h=box.clientHeight-70,g=16;
  const big=innerWidth>640&&innerHeight>500,mw=big&&minW<250?ratio?232:180:minW;
  let c=Math.max(small.matches&&minW<250?2:1,Math.floor((w+g)/(mw+g)));
  const rows=()=>Math.max(1,Math.floor((h+g)/((big&&ratio?Math.max(150,((w+g)/c-g)*ratio+58):minH)+g)));
  while(big&&ratio&&rows()<2&&(w+g)/(c+1)-g>170)c++; /* niski ekran: węższe karty zamiast jednego rzędu */
  const r=rows(),s=[c,r,items.length,lang,Math.round(w)].join();if(s===sig)return;
  const keep=at*(o.per||1);sig=s;o.per=c*r;n=Math.max(1,Math.ceil(items.length/o.per));at=Math.min(n-1,Math.floor(keep/o.per));
  tr.replaceChildren(...(items.length?Array.from({length:n},(_,i)=>el('div',{class:'page',style:`grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${r},minmax(0,${maxH<1e9?maxH+'px':'1fr'}))`},items.slice(i*o.per,(i+1)*o.per).map((x,k)=>card(x,i*o.per+k)))):[el('div',{class:'page one'},empty())]));
  tr.scrollTo({left:at*tr.clientWidth,behavior:'instant'});mark();FX.arm(box)}};
 pagers.push(o);return o}
let rz=0;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>pagers.forEach(p=>p.fit()))});
/* poziome listy: „tyk” przy każdej kolejnej karcie */
function detents(box){let last=0;box.addEventListener('scroll',()=>{const c=box.firstElementChild;if(!c)return;const n=Math.round(box.scrollLeft/(c.offsetWidth+12));if(n!==last){last=n;FX.feel('tick')}},{passive:true})}

/* ---------- kolor akcentu (accent.js) ---------- */
const ACCS=['#ff6a2b','#e5322d','#f0388b','#9b45e4','#5a5ff0','#1f8fff','#12b3b8','#23a559','#8bc926','#ffc400','#9a5b34','#4a5060'];
$('accbtn').onclick=()=>{const x=t().acc,d=$('accdlg'),now=()=>ACCENT.get()||ACCS[0];
 const hue=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),m=Math.max(r,g,b),c=m-Math.min(r,g,b);return c?Math.round(60*(m===r?((g-b)/c+6)%6:m===g?(b-r)/c+2:(r-g)/c+4)):0};
 const hex=h=>'#'+[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(.55-.43*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('');
 const sw=el('div',{class:'sws'},ACCS.map((c,i)=>el('button',{type:'button',style:'--c:'+c,title:x.n[i],'aria-label':x.n[i],onclick(){pick(i?c:null)}}))),
  sl=el('input',{type:'range',id:'acc_h',min:0,max:359,class:'hue',oninput(){pick(hex(+sl.value),sl)}}),any=el('input',{type:'color',id:'acc_c',oninput(){pick(any.value,any)}});
 function pick(c,from){ACCENT.set(c);const h=now();[...sw.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(ACCS[i]===h)));if(from!==sl)sl.value=hue(h);if(from!==any)any.value=h}
 d.setAttribute('aria-label',x.h);d.replaceChildren(el('h2',{},x.h),sw,el('label',{class:'fl',for:'acc_h'},x.hue),sl,el('label',{class:'anyc',for:'acc_c'},x.any,any),
  el('div',{class:'accb'},el('button',{class:'btn gh c',type:'button',onclick(){pick(null)}},x.reset),el('button',{class:'btn c',type:'button',onclick(){d.close()}},x.ok)));
 pick(ACCENT.get());d.showModal()};
$('accdlg').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});

/* ---------- usługi ---------- */
function services(){
 $('svc').replaceChildren(...SERVICES.map((s,i)=>el('button',{class:'card','aria-pressed':String(i===svc),onclick(){svc=i;mk();press('svc',i)}},svg(s.ic),el('b',{},s[lang][0]))));
 function mk(){const s=SERVICES[svc],[a,b,c]=s[lang];
  $('svcstage').replaceChildren(el('div',{class:'tx'},el('h3',{},a),el('p',{},b),el('ul',{},c.split('|').map(x=>el('li',{},x))),
   askRow(t().ask,a,t().askmsg(a))),el('div',{class:'im'},el('img',{class:'bl',src:s.img,alt:''}),el('img',{src:s.img,alt:a})))}
 mk()}
const press=(id,i)=>[...$(id).children].forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));

/* ---------- aplikacje ---------- */
/* nazwa w języku strony, a aplikacje wielojęzyczne dostają język w adresie */
const appName=a=>a.names?pickText(a.names,lang):a.name;
const appUrl=a=>{const u=safeUrl(a.url);return u&&a.i18n?u+(u.includes('?')?'&':'?')+'lang='+lang:u};
function apps(){
 $('applist').replaceChildren(...data.apps.map((a,i)=>el('button',{class:'card','aria-pressed':String(i===app),onclick(){go(i)}},safeUrl(a.img||'')?el('img',{src:a.img,alt:'',loading:'lazy'}):null,el('b',{},appName(a)))));
 stage()}
function go(i,run){const n=data.apps.length;if(!n)return;app=(i+n)%n;running=!!run;press('applist',app);const c=$('applist').children[app];if(small.matches&&!full())$('applist').scrollTo({left:c.offsetLeft-20,behavior:'smooth'});stage()}
/* aplikacja na telefon lub komputer: zamiast uruchamiania w ramce jest pobieranie */
const dlOf=a=>a&&a.dl?data.downloads.find(d=>d.id===a.dl):null;
const unlockLabel=d=>d.id==='lena-mac'?({pl:'Bezpłatny kod',de:'Kostenloser Code',en:'Free code'})[lang]:t().unlock;
const dlBtn=(d,c='')=>d.kind==='lock'?el('button',{class:'btn gh '+c,onclick(){askPass(d)}},unlockLabel(d),el('span',{},d.id==='lena-mac'?'Mac Intel · '+d.version:[(d.os||[]).map(k=>OS[k]).join(', '),d.size].filter(Boolean).join(' · '))):el('a',{class:'btn '+c,href:safeUrl(d.url)||'#',download:!/^https?:/.test(d.url),rel:'noopener','data-ix-click':true,onclick(){IXCOUNT.download(d.id)}},t().get,el('span',{},[(d.os||[]).map(k=>OS[k]).join(', '),d.size].filter(Boolean).join(' · ')));
/* AR działa tylko poza ramką: na telefonie i tablecie główny przycisk otwiera aplikację osobno */
const arBtn=(a,c='')=>a.ar&&navigator.maxTouchPoints>0?el('a',{class:'btn '+c,href:appUrl(a)||'#',target:'_blank',rel:'noopener','data-ix-click':true},t().run_ar,el('span',{},'→')):null;
let shown='';
function stage(){const a=data.apps[app];$('appstage').hidden=!a;if(!a)return;
 $('app_n').textContent=appName(a);$('app_tab').href=appUrl(a)||'#';
 const d=dlOf(a);for(const i of['app_tab','app_full'])$(i).hidden=!!d;if(d)running=false;
 const b=$('app_body'),key=a.id+running;if(running&&shown===key&&b.querySelector('iframe'))return;shown=key; /* zmiana języka nie restartuje aplikacji */
 if(running)b.replaceChildren(el('iframe',{src:appUrl(a),title:appName(a),allow:'camera; microphone; fullscreen; accelerometer; gyroscope; magnetometer; geolocation; clipboard-write; autoplay; web-share'}));
 else b.replaceChildren(safeUrl(a.img||'')?el('img',{src:a.img,alt:appName(a),loading:'lazy'}):'',el('div',{class:'alaunch'},el('p',{},pickText(a.text,lang)),arBtn(a,'c'),d?dlBtn(d,'c'):el('button',{class:'btn c'+(arBtn(a)?' gh':''),onclick(){running=true;if(small.matches)setFull(true);stage()}},a.ar?t().pre3d:t().run)));
 FX.arm(b)}
const full=()=>$('appstage').classList.contains('full');
function setFull(v){$('appstage').classList.toggle('full',v);document.body.classList.toggle('lock',v);$('app_full').setAttribute('aria-pressed',String(v));if(!v&&small.matches&&running){running=false;stage()}}
$('app_prev').onclick=()=>go(app-1,running);$('app_next').onclick=()=>go(app+1,running);
$('app_full').onclick=()=>{if(!full())running=true;setFull(!full());stage()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&full())setFull(false)});

/* ---------- projekty ---------- */
const chip=s=>s&&t().st[s]?el('span',{class:'st '+s},t().st[s]):null;
const cover=p=>(p.media||[]).find(m=>safeUrl(m.thumb||m.src||''));
const tile=(p,big)=>el('span',{class:'img none'+(big?' big':'')},svg(CATI[p.cat]||CATI.other),big?el('em',{},t().photos):null);
const pp=pager('ppager',{minW:small.matches?150:210,minH:small.matches?138:178,ratio:.58,card:p=>{const c=cover(p);return el('button',{class:'card pc','data-go':'projekt-'+p.id},c?el('img',{class:'img',src:c.thumb||c.src,alt:'',loading:'lazy'}):tile(p),el('b',{},pickText(p.title,lang)),el('span',{class:'k'},pickText(p.kind,lang)),p.status?el('span',{class:'corner'},chip(p.status)):null)},empty:()=>el('div',{class:'empty'},failed?t().err:t().g_none)});
function projTabs(){const l=data.projects;$('pcount').textContent=l.length?t().nproj(l.length):'→';seg('pseg',[['all',t().all,l.length],...CATS.filter(c=>l.some(p=>p.cat===c)).map(c=>[c,t().cats[c],l.filter(p=>p.cat===c).length])],pcat,k=>{pcat=k;projects()})}
const plist=()=>data.projects.filter(p=>pcat==='all'||p.cat===pcat);
function projects(){pp.set(plist())}
/* etapy budowy: zdjęcia z polem „step” tworzą listę, dotknięcie pokazuje dane zdjęcie */
function buildSteps(p){const l=(p.media||[]).map((m,k)=>[m,k]).filter(([m])=>m.step);if(l.length<2)return null;
 return el('div',{class:'steps'},el('h3',{},t().built),el('ol',{},l.map(([m,k],i)=>el('li',{},el('button',{onclick(){const x=$('pmedia').querySelector('.mtrack');x.scrollTo({left:k*x.clientWidth,behavior:still.matches?'instant':'smooth'});if(small.matches)$('pmedia').scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})}},el('i',{},String(i+1)),pickText(m.step,lang))))))}
function project(){const p=proj;$('v-projekt').dataset.tone=p.tone||'';let l=plist();if(!l.includes(p))l=data.projects;const i=l.indexOf(p),n=l.length,name=pickText(p.title,lang),to=d=>'projekt-'+l[(i+d+n)%n].id;
 const ar=(d,k)=>el('button',{class:'ib','data-go':to(d),title:t()[k],'aria-label':t()[k]},svg(d<0?'<path d="m15 5-7 7 7 7"/>':'<path d="m9 5 7 7-7 7"/>'));
 const a=data.apps.findIndex(x=>x.id===p.app);
 $('pinfo').replaceChildren(el('div',{class:'ptop'},el('button',{class:'pill','data-go':'projekte'},svg('<path d="m15 5-7 7 7 7"/>'),t().list),ar(-1,'prev'),ar(1,'next')),
  el('div',{class:'pbody'},el('h2',{},el('small',{},pickText(p.kind,lang)),name),chip(p.status),el('p',{},pickText(p.text,lang)),buildSteps(p),el('ul',{class:'dots'},(pickText(p.points,lang)||'').split('|').filter(Boolean).map(x=>el('li',{},x))),(p.more||[]).map(s=>el('details',{class:'more'},el('summary',{},pickText(s.h,lang)),el('ul',{class:'dots'},pickText(s.p,lang).split('|').map(x=>el('li',{},x))))),p.credit?el('p',{class:'credit'},p.credit):null),
  el('div',{class:'pact'},p.live?el('button',{class:'btn','data-go':p.live},t().see3d,el('span',{},'3D →')):null,a>=0&&!p.live?dlOf(data.apps[a])?dlBtn(dlOf(data.apps[a])):[arBtn(data.apps[a]),el('button',{class:'btn'+(arBtn(data.apps[a])?' gh':''),onclick(){app=a;running=!small.matches;press('applist',a);location.hash='apps';stage()}},data.apps[a].ar?t().pre3d:t().run,el('span',{},'→'))]:null,
   p.dl&&data.downloads.some(d=>d.id===p.dl)?dlBtn(data.downloads.find(d=>d.id===p.dl)):null, /* pole „dl”: plik z „Do pobrania” wprost na stronie projektu */
   safeUrl(p.site||'')&&p.site?el('a',{class:'btn',href:p.site,target:'_blank',rel:'noopener','data-ix-click':true},/^https:\/\/github\.com\//.test(p.site)?'GitHub':pickText(p.siteText,lang)||t().site,el('span',{},'→')):null,
   askRow(t().ask2,name,t().askmsg(name),' gh')));
 $('pinfo').scrollTop=0;
 const ms=(p.media||[]),v=ms.map(m=>({...m,title:p.title,text:m.cap||p.kind,cat:p.cat}));
 if(!ms.length){$('pmedia').replaceChildren(tile(p,true));FX.arm($('pinfo'));return}
 const tr=el('div',{class:'mtrack',tabindex:0},v.map((m,k)=>el('div',{},m.type==='image'?el('button',{class:'zoom','aria-label':t().full,onclick(){view=v;openLb(k)}},el('img',{src:safeUrl(m.src),alt:name,loading:k?'lazy':'eager'})):slide(m,true),m.cap?el('p',{class:'mcap'},pickText(m.cap,lang)):null)));
 const th=el('div',{class:'mthumb',hidden:ms.length<2},v.map((m,k)=>el('button',{class:'th','aria-pressed':String(!k),'aria-label':`${k+1} / ${v.length}`,onclick(){tr.scrollTo({left:k*tr.clientWidth,behavior:still.matches?'instant':'smooth'})}},m.thumb?el('img',{src:safeUrl(m.thumb),alt:''}):svg(BRAND[m.type]||BRAND.video),m.type!=='image'?el('i',{},svg(BRAND[m.type]||BRAND.video)):null)));
 let q=0;tr.addEventListener('scroll',()=>{const k=Math.round(tr.scrollLeft/tr.clientWidth);if(k===q||!th.children[k])return;q=k;FX.feel('tick');tr.querySelectorAll('video').forEach(x=>x.pause());[...th.children].forEach((c,x)=>c.setAttribute('aria-pressed',String(x===k)));const c=th.children[k];th.scrollTo({left:c.offsetLeft-th.clientWidth/2+36,behavior:'smooth'})},{passive:true});
 tr.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&e.target===tr){e.preventDefault();tr.scrollTo({left:(q+d)*tr.clientWidth,behavior:'smooth'})}});
 $('pmedia').replaceChildren(tr,th);FX.arm($('pinfo'))}

/* ---------- pobieranie ---------- */
const osName=k=>k==='files'?t().files+' (STL, SVG)':OS[k];
function seg(id,opts,val,set){$(id).replaceChildren(...opts.map(([k,n,c])=>el('button',{'aria-pressed':String(k===val),onclick(){set(k)}},n,c==null?null:el('sup',{},String(c)))));FX.arm($(id).parentElement)}
function osTabs(){const n=k=>data.downloads.filter(d=>(d.os||[]).includes(k)).length;
 const keys=Object.keys(OS).filter(k=>n(k)||['android','ios','windows','macos'].includes(k));
 seg('osseg',[['all',t().all,data.downloads.length],...keys.map(k=>[k,osName(k),n(k)])],os,k=>{os=k;downloads()})}
const dp=pager('dpager',{minW:small.matches?300:430,minH:small.matches?118:112,maxH:150,card:d=>{const ask=d.kind==='ask',inst=d.kind==='install',local=!/^https?:/.test(d.url),k=os==='all'?(d.os||[])[0]:os;
  const meta=[d.version&&t().ver+' '+d.version,d.size,os==='all'&&(d.os||[]).map(osName).join(', ')].filter(Boolean).join(' · ');
  return el('article',{},el('div',{class:'os'},svg(OSI[k]||OSI.files)),el('div',{class:'dt'},el('b',{},d.name),el('span',{},meta),el('p',{},pickText(d.text,lang)),ask||inst?null:dlCount(d)),
   d.kind==='lock'?el('button',{class:'btn gh',onclick(){askPass(d)}},unlockLabel(d)):ask?el('div',{class:'ask2'},el('a',{class:'btn gh',href:wa(t().srcmsg),target:'_blank',rel:'noopener','data-ix-click':true},'WhatsApp'),MAIL()?el('a',{class:'btn gh',href:mailto(d.name,t().srcmsg),'data-ix-click':true},'E-Mail'):null):el('a',{class:'btn'+(inst?' gh':''),href:safeUrl(d.url)||'#',download:local&&!inst,target:inst?'_blank':null,rel:'noopener','data-ix-click':true,onclick(){inst||IXCOUNT.download(d.id)}},inst?t().install:t().get))},
 empty:()=>failed?el('div',{class:'empty'},t().err):el('div',{class:'empty'},el('p',{},t().dl_none(os==='all'?'':osName(os))),el('a',{class:'btn gh c',href:wa(t().askmsg('App '+(os==='all'?'':osName(os)))),target:'_blank',rel:'noopener','data-ix-click':true},t().dl_ask))});
/* plik na hasło */
/* Each part is a complete .ixlock. Authenticate the first before fetching the rest.
   Check the ordered ZIP against its release digest before offering it to the user. */
async function unlockedBlob(d,pass,signal,progress){
 const paths=[d.url,...(d.parts||[])],out=[];
 for(const [i,path] of paths.entries()){
  if(signal.aborted)throw signal.reason;
  const r=await fetch(path,{signal});
  if(!r.ok)throw Error('network');
  const buf=await r.arrayBuffer();
  let plain;
  try{plain=await openFile(buf,pass)}
  catch(e){throw Error(!i&&e.name==='OperationError'?'password':'file')}
  out.push(new Blob([plain]));
  if(paths.length>1)progress(Math.floor((i+1)*100/paths.length));
 }
 const blob=new Blob(out,{type:d.file?.toLowerCase().endsWith('.zip')?'application/zip':'application/octet-stream'});
 if(d.sha256){
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
  if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==d.sha256)throw Error('file');
 }
 return blob
}
function askPass(d){
 const x=t(),dlg=$('pw'),coffee=d.coffee&&KOFI(),mac=d.id==='lena-mac';
 const copy={
  pl:['Bezpłatny kod','Kod dostępu','Postaw kawę na Ko-fi','Dzień dobry, proszę o kod dostępu do ','Pobieram','Nie udało się pobrać pliku. Spróbuj ponownie.','Mac Intel · macOS 13+ · wersja testowa bez podpisu Apple Developer ID'],
  de:['Kostenloser Code','Zugangscode','Kaffee auf Ko-fi spendieren','Hallo, ich hätte gern den Zugangscode für ','Download','Download fehlgeschlagen. Bitte erneut versuchen.','Intel-Mac · macOS 13+ · Testversion ohne Apple Developer ID-Signatur'],
  en:['Free code','Access code','Buy a coffee on Ko-fi','Hello, please send me the access code for ','Downloading','Download failed. Please try again.','Intel Mac · macOS 13+ · test build without an Apple Developer ID signature']
 }[lang];
 const inp=el('input',{class:'in',id:'pw_in',type:'password',autocomplete:'off',spellcheck:'false','aria-describedby':'pw_err',required:true}),
 err=el('p',{class:'err',id:'pw_err',role:'alert'}),
 go=el('button',{class:'btn',type:'submit','aria-live':'polite'},x.pw_go,el('span',{},d.size||''));
 const f=el('form',{method:'dialog'},
  el('h2',{},el('small',{},mac?copy[0]:x.unlock),d.name),
  mac?el('p',{class:'compat'},copy[6]):null,
  el('p',{},pickText(d.hint,lang)||x.pw_p),
  coffee?el('a',{class:'btn gh',href:coffee,target:'_blank',rel:'noopener','data-ix-click':true},copy[2],el('span',{},'↗')):null,
  el('label',{class:'fl',for:'pw_in'},mac?copy[1]:x.pw_l),inp,err,go,
  askRow(x.pw_ask,d.name,copy[3]+d.name+'.',' gh'),
  el('button',{class:'btn gh c',type:'button',onclick(){dlg.close()}},x.pw_x));
 const ctl=new AbortController();
 dlg.onclose=()=>{ctl.abort();inp.value=''};
 f.onsubmit=async e=>{
  e.preventDefault();
  if(go.disabled||!passNorm(inp.value)){inp.focus();return}
  err.textContent='';go.disabled=inp.disabled=true;go.firstChild.textContent=x.pw_w;
  try{
   const blob=await unlockedBlob(d,inp.value,ctl.signal,p=>{go.firstChild.textContent=copy[4]+' '+p+'%'});
   if(ctl.signal.aborted||!dlg.open||!f.isConnected)return;
   const u=URL.createObjectURL(blob),a=el('a',{href:u,download:d.file||'download.zip'});
   document.body.append(a);a.click();a.remove();IXCOUNT.download(d.id);setTimeout(()=>URL.revokeObjectURL(u),60000);FX.feel('done');dlg.close()
  }catch(e){
   if(ctl.signal.aborted)return;
   err.textContent=e.message==='password'?x.pw_bad:copy[5];
   go.disabled=inp.disabled=false;go.firstChild.textContent=x.pw_go;inp.select()
  }
 };
 dlg.dataset.tone=d.coffee?'blue':'';dlg.setAttribute('aria-label',d.name);dlg.replaceChildren(f);dlg.showModal();if(!mac)inp.focus();FX.arm(dlg)
}
function downloads(){document.querySelectorAll('[data-kofi]').forEach(a=>{a.hidden=!KOFI();a.href=KOFI()||'#'});dp.set(data.downloads.filter(d=>os==='all'||(d.os||[]).includes(os)))}

/* ---------- galeria ---------- */
let view=[];
/* galeria = pojedyncze wpisy + zdjęcia i filmy ze wszystkich projektów (bez powtórek), najpierw okładki) */
function shots(){const seen=new Set();return[...data.gallery,...data.projects.flatMap(p=>(p.media||[]).map((m,n)=>({...m,n,cat:p.cat,title:p.title,text:m.cap||p.kind,go:'projekt-'+p.id}))).sort((a,b)=>a.n-b.n)].filter(g=>{const k=g.src||g.url;if(seen.has(k))return false;seen.add(k);return true})}
const cats=()=>CATS.filter(c=>shots().some(g=>g.cat===c));
function catTabs(){const s=shots();seg('catseg',[['all',t().all,s.length],...cats().map(c=>[c,t().cats[c],s.filter(g=>g.cat===c).length])],cat,k=>{cat=k;gallery()})}
const gp=pager('gpager',{minW:small.matches?108:180,minH:small.matches?118:150,card:(g,i)=>{const th=safeUrl(g.thumb||(g.type==='image'?g.src:'')||'');
  return el('button',{class:'card pc gc','aria-label':pickText(g.title,lang),onclick(){view=glist();openLb(i)}},th?el('img',{class:'img',src:th,alt:'',loading:'lazy'}):el('span',{class:'img none'},svg(BRAND[g.type]||BRAND.video)),g.type!=='image'?el('span',{class:'badge'},svg(BRAND[g.type]||BRAND.video)):null,el('b',{},pickText(g.title,lang)))},
 empty:()=>el('div',{class:'empty'},failed?t().err:t().g_none)});
const glist=()=>shots().filter(g=>cat==='all'||g.cat===cat);
function gallery(){gp.set(glist())}
/* rolka z Instagrama: widać sam film 9:16, bez białego nagłówka i stopki; link do posta zostaje w rogu */
function framed(s,url,a){const f=el('iframe',a);if(s.type!=='instagram'||!/\/reel\//.test(s.embed))return f;f.setAttribute('scrolling','no');
 return el('div',{class:'ig'},f,el('a',{href:safeUrl(url)||s.embed.replace('embed/',''),target:'_blank',rel:'noopener','aria-label':t().openat(NAMES.instagram),title:t().openat(NAMES.instagram)},svg(BRAND.instagram)))}
/* zgoda na treści z serwisów, zapamiętana na urządzeniu */
const ok={};for(const k of(store.get('ix-embed')||'').split(','))if(k)ok[k]=1;
const saveOk=()=>store.set('ix-embed',Object.keys(ok).join());
function allow(l){for(const k of l)ok[k]=1;saveOk();socials()}
const lb=$('lb'),tr=$('lbtrack');let at=0;
function slide(g,inline){
 if(g.type==='image')return el('img',{src:safeUrl(g.src),alt:pickText(g.title,lang),loading:'lazy'});
 if(g.type==='anim')return el('iframe',{class:'anim',src:(safeUrl(g.src)||'')+'?lang='+lang,title:pickText(g.title,lang),loading:'lazy'}); /* animacja z apps/, w języku strony */
 if(g.type==='video')return el('video',{src:safeUrl(g.src),poster:g.thumb||null,controls:true,playsinline:true,preload:'none'});
 const s=parseSocial(g.url||'');if(!s)return el('p',{},'–');
 const n=NAMES[s.type],box=el('div',{class:'consent'},svg(BRAND[s.type]),el('p',{},t().consent(n)),el('button',{class:'btn c',onclick(){allow([s.type]);if(tr.contains(box))fillFrames();else box.replaceWith(box.frame())}},t().load),el('br'),el('a',{href:safeUrl(g.url),target:'_blank',rel:'noopener'},t().openat(n)));
 box.frame=()=>framed(s,g.url,{class:s.type,src:s.embed,title:pickText(g.title,lang)||n,allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'});box.kind=s.type;return inline&&ok[s.type]?box.frame():box}

function fillFrames(){[...tr.children].forEach((d,i)=>{const c=d.firstChild;if(c&&c.frame&&ok[c.kind]&&i===at){const f=c.frame();f.box=c;d.replaceChildren(f)}else if(c&&c.box&&i!==at)d.replaceChildren(c.box)})}
function openLb(i){tr.replaceChildren(...view.map(g=>el('div',{},slide(g))));lb.showModal();document.body.classList.add('lock');at=i;tr.scrollTo({left:i*tr.clientWidth,behavior:'instant'});cap();fillFrames()}
function cap(){const g=view[at];$('lbn').textContent=`${at+1} / ${view.length}`;$('lbcap').replaceChildren(el('b',{},pickText(g.title,lang)),el('p',{},pickText(g.text,lang)),g.go?el('button',{class:'btn gh c',onclick(){lb.close();location.hash=g.go}},t().more):'');$('lbprev').disabled=!at;$('lbnext').disabled=at===view.length-1}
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
const DSTEP={w:1,d:1,h:1,lh:2,prog:2,qty:3};let pstep=1;
function dims(){for(const s of[1,2,3])$('pdims'+s).replaceChildren(...DIM.filter(d=>DSTEP[d[0]]===s).map(([k,a,b,st,u])=>{
 const put=v=>{v=Math.min(b,Math.max(a,Math.round(v/st)*st));P[k]=+v.toFixed(2);r.value=P[k];n.value=P[k];IX.fill(r);printer()};
 const r=el('input',{type:'range',id:'p_'+k,min:a,max:b,step:st,value:P[k],'aria-label':t()[k]}),n=el('input',{type:'number',id:'pn_'+k,inputmode:'decimal',min:a,max:b,step:st,value:P[k],'aria-label':t()[k]});
 const pm=(d,s,k2)=>el('button',{class:'ib',title:t()[k2],'aria-label':t()[k]+', '+t()[k2],onclick(){put(P[k]+d*st*(b-a>=100&&k!=='qty'?5:1))}},svg(s));
 r.addEventListener('input',()=>{P[k]=+r.value;n.value=P[k];printer()});
 n.addEventListener('input',()=>{const v=+n.value;if(!(v>=a&&v<=b))return;P[k]=v;r.value=v;IX.fill(r);printer()});
 n.addEventListener('change',()=>put(+n.value||a));
 IX.fill(r);return el('div',{class:'f'},el('div',{class:'fl'},t()[k],el('span',{class:'nv'},n,el('i',{},u==='pcs'?t().pcs:u))),el('div',{class:'sl'},pm(-1,'<path d="M6 12h12"/>','less'),el('div',{class:'rg'},r),pm(1,'<path d="M6 12h12M12 6v12"/>','plus')))}))}
function steps(){document.querySelectorAll('[data-step]').forEach(e=>{e.hidden=+e.dataset.step!==pstep});$('pst').textContent=t().stp(pstep,3);$('pst_h').textContent=t().sth[pstep-1];$('pnext').hidden=pstep===3;$('pback').hidden=pstep===1;$('pnext').replaceChildren(t().next,el('span',{},(t().sth[pstep]||'')+' →'));FX.arm($('ppanel'))}
$('pnext').onclick=()=>{pstep++;steps()};$('pback').onclick=()=>{pstep--;steps()};
function colors(){$('pcol').replaceChildren(...COL.map((c,i)=>el('button',{style:'--c:'+c,'aria-label':t().colors[i],title:t().colors[i],'aria-pressed':String(i===P.col),onclick(){P.col=i;press('pcol',i);printer()}})))}
$('pshape').addEventListener('click',e=>{const b=e.target.closest('button');if(b){P.shape=b.dataset.v;printer()}});
for(const i of ['pmat','pfile'])$(i).addEventListener('change',()=>links());
function links(){const x=t(),m=$('pmat').value,s=[x.hello,`${x.w} ${P.w} mm, ${x.d} ${P.d} mm, ${x.h} ${P.h} mm`,`${x.lh}: ${P.lh} mm`,`${x.qty}: ${P.qty}`,`${x.pr_mat}: ${x['mat_'+m]}`,`${x.pr_col}: ${x.colors[P.col]}`,`${x.pr_file}: ${$('pfile').checked?x.yes:x.no}`].join('\n');
 $('psum').textContent=s.split('\n').slice(1).join(' · ');$('psend').href=wa(s);$('pmail').hidden=!MAIL();$('pmail').href=`mailto:${MAIL()}?subject=${encodeURIComponent(x.subj)}&body=${encodeURIComponent(s)}`}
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
 if(P.prog<100){const k=o[Math.floor(o.length*.12)],[x,y]=pr(k,z);g.fillStyle=ACCENT.get()||'#ff6a2b';g.beginPath();g.moveTo(x,y);g.lineTo(x-9,y-14);g.lineTo(x+9,y-14);g.closePath();g.fill();g.fillStyle=dark?'#c9ccd4':'#4a4e58';g.beginPath();g.roundRect(x-14,y-42,28,28,5);g.fill()}
}
{const st=$('pstage');let px=null,py=0,on=false,acc=0;st.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;on=e.pointerType==='mouse'});
 addEventListener('pointermove',e=>{if(px==null)return;const dx=e.clientX-px;if(!on){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-py)*1.3)return;on=true;px=e.clientX;return}const d=dx*.01;px=e.clientX;P.yaw-=d;acc+=Math.abs(d);if(acc>.2618){acc=0;FX.feel('tick')}if(!raf)raf=requestAnimationFrame(draw)});
 for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{px=null})}
const ro=new ResizeObserver(()=>draw());ro.observe(cv);
const mo=new MutationObserver(()=>draw());mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-acc','style']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>draw());

/* ---------- social: trzy kanały obok siebie ---------- */
const ytFeed=()=>{const c=(data.contact.youtube||'').trim();return/^UC[\w-]{22}$/.test(c)?'https://www.youtube-nocookie.com/embed/videoseries?list=UU'+c.slice(2):''};
function socials(){const all3=SOCIAL.every(s=>ok[s.k]),x=t(),b=$('socall');$('socnote').textContent=all3?'':x.so_note;
 b.className='btn c'+(all3?' gh':'');b.textContent=all3?x.so_off:x.so_all;b.onclick=()=>{if(all3){for(const k in ok)delete ok[k];saveOk();socials()}else allow(SOCIAL.map(s=>s.k))};
 FX.arm($('v-social'));
 for(const s of SOCIAL){const n=NAMES[s.k],feed=s.k==='youtube'?ytFeed():s.feed,
   posts=shots().filter(g=>g.type===s.k).map(g=>({...parseSocial(g.url||''),url:g.url,title:pickText(g.title,lang),date:g.date||'9'})).filter(p=>p.embed).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,24),
   sig=[lang,!!ok[s.k],feed,posts.map(p=>p.key)].join('|');
  let box=$('soc-'+s.k);if(box&&box.dataset.sig===sig)continue; /* bez przeładowania już otwartych ramek */
  const nb=el('article',{class:'soc',id:'soc-'+s.k,'data-sig':sig},
   el('header',{},svg(BRAND[s.k]),el('div',{},el('b',{},n),el('span',{},s.name)),el('a',{class:'ib',href:s.url,target:'_blank',rel:'noopener','data-ix-click':true,title:x.profile,'aria-label':`${n}: ${x.profile}`},svg('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>'))));
  const fr=(src,title,c,p)=>framed(p||{},p&&p.url,{src,title,class:c,loading:'lazy',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true,referrerpolicy:'strict-origin-when-cross-origin'});
  if(!feed&&!posts.length)nb.append(el('div',{class:'sbody off'},svg(BRAND[s.k]),el('p',{},x.so_yt),el('a',{class:'btn c',href:s.url,target:'_blank',rel:'noopener','data-ix-click':true},x.profile)));
  else if(ok[s.k])nb.append(el('div',{class:'sbody'},feed&&!(s.k==='instagram'&&posts.length)?fr(feed,n+' '+s.name,'feed '+s.k):null,posts.map(p=>fr(p.embed,p.title||n,'post '+s.k,p))));
  else nb.append(el('div',{class:'sbody off'},svg(BRAND[s.k]),el('p',{},x.consent(n)),el('button',{class:'btn c',onclick(){allow([s.k])}},x.feed)));
  box?box.replaceWith(nb):$('socs').append(nb)}
 FX.arm($('socs'))}

/* ---------- kontakt, dojazd ---------- */
const LL=()=>[+data.contact.lat||53.52091,+data.contact.lng||10.258532];
let mode='driving',mapOn=false;
function contact(){const x=t(),c=data.contact,L=(h,a,b,o)=>el('a',{href:h,'data-ix-click':true,...(o?{target:'_blank',rel:'noopener'}:{})},el('span',{},a),el('b',{},b)),[la,ln]=LL();
 $('contact').replaceChildren(L('https://wa.me/'+TEL().replace(/\D/g,''),'WhatsApp',TEL(),1),L('tel:'+TEL().replace(/[^\d+]/g,''),x.ct_call,TEL()),MAIL()?L('mailto:'+MAIL(),'E-Mail',MAIL()):'',KOFI()?L(KOFI(),x.kofi,'Ko-fi',1):'',L(omap(),x.ct_adr,c.address||'Reinbek bei Hamburg',1));
 if(!street()&&c.plus)$('contact').lastChild.append(el('span',{},c.plus));$('rt_copy').textContent=x.rt_cp;
 $('rt_from').placeholder=x.rt_from;
 $('rt_mode').replaceChildren(...Object.entries(x.rt_m).map(([k,n])=>el('button',{type:'button','aria-pressed':String(k===mode),onclick(){mode=k;[...$('rt_mode').children].forEach(b=>b.setAttribute('aria-pressed',String(b===this)));mapLinks()}},n)));
 $('rt_apple').hidden=!/iPhone|iPad|Macintosh/.test(navigator.userAgent);mapLinks();
 if(mapOn&&$('map').querySelector('iframe'))return;
 $('map').replaceChildren(el('div',{class:'sketch',role:'img','aria-label':`${x.map_l}: ${c.address||''}, Goetheallee, Schönningstedter Straße`,html:SKETCH}),
  el('div',{class:'over b'},el('div',{class:'mapbar'},el('span',{},x.consent('OpenStreetMap')),el('button',{class:'btn gh c',onclick(){mapOn=true;const f=el('iframe',{title:x.map_l,src:`https://www.openstreetmap.org/export/embed.html?bbox=${ln-.008}%2C${la-.0035}%2C${ln+.008}%2C${la+.0035}&layer=mapnik&marker=${la}%2C${ln}`,referrerpolicy:'strict-origin-when-cross-origin'});$('map').replaceChildren(f)}},x.map_go))))}
/* mapa bez konta: OpenStreetMap. Google i Apple tylko jako dodatkowe linki. Ulica z numerem w adresie zastępuje współrzędne. */
const ADR=()=>(data.contact.address||'').trim(),street=()=>/\d/.test(ADR()),dest=()=>street()?ADR():LL().join(',');
const omap=()=>{const[a,o]=LL();return`https://www.openstreetmap.org/?mlat=${a}&mlon=${o}#map=18/${a}/${o}`};
const oroute=f=>`https://www.openstreetmap.org/directions?engine=${{driving:'fossgis_osrm_car',bicycling:'fossgis_osrm_bike',walking:'fossgis_osrm_foot'}[mode]}&from=${encodeURIComponent(f)}&to=${encodeURIComponent(LL().join(', '))}`;
const from=()=>$('rt_from').value.trim();
const groute=()=>`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest())}${from()?'&origin='+encodeURIComponent(from()):''}&travelmode=${mode}`;
function mapLinks(){$('rt_google').href=groute();$('rt_google').hidden=mode==='transit';$('rt_via').textContent=(mode==='transit'?'Google Maps':'OpenStreetMap')+' →';
 $('rt_apple').href=`https://maps.apple.com/?daddr=${encodeURIComponent(dest())}${from()?'&saddr='+encodeURIComponent(from()):''}&dirflg=${{driving:'d',transit:'r',bicycling:'b',walking:'w'}[mode]}`}
$('rt_from').addEventListener('input',mapLinks);
$('rt_copy').onclick=async()=>{const b=$('rt_copy'),x=street()?ADR():`${ADR()} (${LL().join(', ')})`;try{await navigator.clipboard.writeText(x);b.textContent=t().rt_ok;setTimeout(()=>{b.textContent=t().rt_cp},1800)}catch(e){prompt(t().rt_cp,x)}};
$('route').addEventListener('submit',e=>{e.preventDefault();if(mode==='transit'){open(groute(),'_blank','noopener');return}
 if(from()||!navigator.geolocation){open(oroute(from()),'_blank','noopener');return}
 /* puste pole: karta otwiera się od razu (inaczej blokuje ją przeglądarka), start wpisuje się po zgodzie na lokalizację */
 const w=open('','_blank');if(w)w.opener=null;const go=f=>{const u=oroute(f);w?w.location.replace(u):location.assign(u)};
 navigator.geolocation.getCurrentPosition(p=>go(p.coords.latitude.toFixed(5)+', '+p.coords.longitude.toFixed(5)),()=>go(''),{timeout:9000,maximumAge:300000})});
/* własny szkic okolicy, działa bez wysyłania danych */
const SKETCH=`<svg viewBox="60 215 940 880"><path class="g" d="M600 285 985 315 900 510 850 700 805 975 360 895 395 780 545 800 520 640 560 460z"/>
<g class="r"><path d="M570-700 395 0 330 260 185 600 110 850 60 1040-60 1500"/><path d="M-900 0 320 250 620 280 1090 320 1900 390"/><path d="M-900 620 130 850 450 920 830 995 1900 1200"/><path d="M1400-500 985 320 900 510 850 700 740 1500"/><path d="M845 872 1900 960"/><path d="M-900 240 190 600"/></g>
<g class="d"><path d="M345 890 380 780 394 768 412 690 416 640 434 593 446 545 526 549 526 580"/><path d="M400 768 540 800"/></g>
<path class="h" d="M450 565 500 575 490 700 540 725 530 765 425 745z"/>
<path class="w" d="M345 893 380 780 394 768 412 690 416 640 434 593 446 543 526 549 526 580 510 582"/>
<g class="t"><text transform="translate(162 775) rotate(-68)">Schönningstedter Str.</text><text transform="translate(690 292) rotate(4)">Reuterweg</text><text transform="translate(560 950) rotate(11)">Goetheallee</text><text transform="translate(868 690) rotate(-76)">Schillerstraße</text></g>
<g class="p" transform="translate(498 584) scale(.85)"><path d="M0 0C-9-30-40-46-40-82a40 40 0 1 1 80 0C40-46 9-30 0 0z"/><circle cy="-82" r="15"/></g><text class="n" x="546" y="526">iX Studio</text></svg>`;
$('yr').textContent=new Date().getFullYear();
detents($('svc'));detents($('applist'));
let loaded=false;all();route();
fetch('data/content.json?v=554',{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{for(const k of ['projects','gallery','apps','downloads'])data[k]=Array.isArray(d[k])?d[k]:[];data.contact=d.contact||{}}).catch(()=>{failed=true}).finally(()=>{loaded=true;all();route()});
}
