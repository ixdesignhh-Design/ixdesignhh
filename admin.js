/* IX Panel – dodaje i zmienia treści strony przez GitHub API. Każdy zapis to jeden commit na gałęzi main. */
{
const REPO='ixdesignhh-Design/ixdesignhh',BRANCH='main',JSON_PATH='data/content.json',KEY='ix-gh-token';
const MAXFILE=50*1024*1024; /* limit panelu; większe pliki: link do GitHub Releases */
const $=i=>document.getElementById(i);
const CATPL={rlcd:'RLCD',prototype:'Prototypy',software:'Oprogramowanie',electronics:'Elektronika',print3d:'Druk 3D',laser:'Laser i drewno',web:'Strony WWW',print:'Nadruki i reklama',other:'Inne'};
const STPL={'':'Bez oznaczenia',done:'Działa, dalej rozwijany',wip:'W toku',plan:'Plan'};
let token='',data=null,tab='projects',keep=[],files=[],edit=null,busy=false;
/* Wyczyść klucze zapisane przez starsze wersje panelu; token pozostaje tylko w pamięci. */
for(const s of[()=>localStorage,()=>sessionStorage])try{s().removeItem(KEY)}catch(e){}

/* ---------- GitHub ---------- */
class ApiError extends Error{constructor(s,m){super(m);this.status=s}}
async function api(path,opt={}){
 let r;try{r=await fetch(`https://api.github.com/repos/${REPO}${path}`,{...opt,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(opt.body?{'Content-Type':'application/json'}:{})}})}
 catch(e){throw new ApiError(0,'Brak połączenia z GitHubem. Sprawdź internet i spróbuj ponownie.')}
 if(!r.ok){const j=await r.json().catch(()=>({}));throw new ApiError(r.status,r.status===401?'Klucz jest nieprawidłowy albo wygasł. Wyloguj się i wklej nowy.':r.status===403||r.status===404?'Klucz nie ma dostępu do repozytorium ixdesignhh. Sprawdź uprawnienie Contents: Read and write.':`GitHub odpowiedział błędem ${r.status}: ${j.message||''}`)}
 return r.json()}
const post=(p,b,m='POST')=>api(p,{method:m,body:JSON.stringify(b)});
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(new Error('Nie udało się odczytać pliku.'));r.readAsDataURL(blob)});
const utf=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function head(){const ref=await api(`/git/ref/heads/${BRANCH}`),commit=await api(`/git/commits/${ref.object.sha}`),f=await api(`/contents/${JSON_PATH}?ref=${ref.object.sha}`);
 const d=JSON.parse(utf(f.content));for(const k of ['projects','gallery','apps','downloads'])if(!Array.isArray(d[k]))d[k]=[];d.contact=d.contact||{};return{sha:ref.object.sha,tree:commit.tree.sha,d}}
const paths=d=>new Set([...d.gallery.flatMap(g=>[g.src,g.thumb]),...d.projects.flatMap(p=>(p.media||[]).flatMap(m=>[m.src,m.thumb])),...d.apps.map(a=>a.img),...d.downloads.flatMap(x=>[x.url,...(x.parts||[])])].filter(p=>/^(media|files)\//.test(p||'')));
/* uploads: [{path,blob}]; change(d) zmienia świeżo pobrane dane. Przy równoległej zmianie próbuje jeszcze raz. */
async function commit(msg,uploads,change){
 const tree=[];progress(3);
 for(const[i,u]of uploads.entries()){const b=await post('/git/blobs',{content:await b64(u.blob),encoding:'base64'});tree.push({path:u.path,mode:'100644',type:'blob',sha:b.sha});progress(5+80*(i+1)/uploads.length)}
 for(let n=0;;n++){
  const h=await head(),before=paths(h.d);change(h.d);const after=paths(h.d);
  /* pliki, których nic już nie używa, znikają razem z wpisem */
  const gone=[...before].filter(p=>!after.has(p)).map(path=>({path,mode:'100644',type:'blob',sha:null}));
  const body=[...tree,{path:JSON_PATH,mode:'100644',type:'blob',content:JSON.stringify(h.d,null,1)+'\n'}];
  let t;try{t=await post('/git/trees',{base_tree:h.tree,tree:[...body,...gone]})}catch(e){if(e.status!==422||!gone.length)throw e;t=await post('/git/trees',{base_tree:h.tree,tree:body})}
  const c=await post('/git/commits',{message:msg,tree:t.sha,parents:[h.sha]});progress(95);
  try{await post(`/git/refs/heads/${BRANCH}`,{sha:c.sha,force:false},'PATCH')}catch(e){if((e.status===422||e.status===409)&&n<3)continue;throw e}
  data=h.d;progress(100);return}}

/* ---------- pliki ---------- */
const slug=s=>(s||'').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'plik';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const jpg=(src,w,h,max,q)=>new Promise((ok,no)=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error('Nie udało się zmniejszyć zdjęcia.')),'image/jpeg',q)});
const loadImg=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(`Tego zdjęcia nie da się otworzyć w przeglądarce: ${f.name}. Zapisz je jako JPG.`));i.src=URL.createObjectURL(f)});
/* klatka z filmu jako okładka */
const frame=f=>new Promise((ok,no)=>{const v=document.createElement('video'),bad=()=>no(new Error(`Przeglądarka nie otwiera tego filmu: ${f.name}. Zapisz go jako MP4 (H.264).`)),tm=setTimeout(bad,15000);v.muted=true;v.playsInline=true;v.preload='auto';v.onerror=()=>{clearTimeout(tm);bad()};v.onloadeddata=()=>{v.currentTime=Math.min(1,(v.duration||2)/2)};v.onseeked=()=>{clearTimeout(tm);if(!v.videoWidth)return bad();jpg(v,v.videoWidth,v.videoHeight,720,.78).then(ok,no)};v.src=URL.createObjectURL(f);v.load()});
const isVid=f=>/^video\//.test(f.type)||/\.(mp4|mov|webm|m4v)$/i.test(f.name);
async function photo(f,base,phone){const s=await loadImg(f),i=phone&&s.naturalHeight>s.naturalWidth*1.4?IXFrame.one(s):s,w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,r=[{path:`media/${base}.jpg`,blob:await jpg(i,w,h,1800,.82)},{path:`media/${base}-t.jpg`,blob:await jpg(i,w,h,640,.76)}];URL.revokeObjectURL(s.src);return r}
const mb=n=>n>1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
function big(f){if(f.size>MAXFILE)throw new Error(`${f.name} ma ${mb(f.size)}. Panel przyjmuje do 50 MB. Film wrzuć na YouTube i wklej link, a program dodaj jako link.`)}

/* ---------- formularze ---------- */
const field=(id,l,e)=>el('div',{class:'f'},el('label',{class:'fl',for:id},l),e);
const inp=(id,v='',a={})=>{const i=el('input',{class:'in',id,...a});i.value=v||'';return i};
const area=(id,v='')=>{const i=el('textarea',{class:'in',id});i.value=v||'';return i};
const tx=(o,l)=>typeof o==='string'?(l==='pl'?o:''):(o&&o[l])||'';
const val=i=>$(i)?$(i).value.trim():'';
function langs(hasTitle,o={}){return[
 hasTitle?field('t_pl','Tytuł',inp('t_pl',tx(o.title,'pl'))):null,field('x_pl','Opis',area('x_pl',tx(o.text,'pl'))),
 el('details',{open:!!edit},el('summary',{},'Niemiecki i angielski (opcjonalnie)'),...['de','en'].flatMap(l=>{const n={de:'po niemiecku',en:'po angielsku'}[l];return[hasTitle?field('t_'+l,'Tytuł '+n,inp('t_'+l,tx(o.title,l))):null,field('x_'+l,'Opis '+n,area('x_'+l,tx(o.text,l)))]}),el('p',{class:'note'},'Puste pola: na stronie pokaże się polski tekst.'))]}
const multi=p=>{const o={};for(const l of ['pl','de','en']){const v=val(p+'_'+l);if(v)o[l]=v}return o};
function drop(label,accept,many){
 const i=el('input',{type:'file',id:'file',accept,multiple:many}),d=el('label',{class:'drop'},svg('<path d="M12 16V5M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>'),label,i),p=el('div',{class:'prev'});
 const add=l=>{files=many?[...files,...l]:[...l].slice(0,1);show()};
 function show(){p.replaceChildren(...files.map((f,n)=>el('figure',{},f.type.startsWith('image/')?el('img',{src:URL.createObjectURL(f),alt:f.name}):el('span',{class:'n'},`${f.name} (${mb(f.size)})`),el('button',{type:'button','aria-label':'Usuń '+f.name,class:'x',onclick(){files.splice(n,1);show()}}))))}
 i.addEventListener('change',()=>{add(i.files);i.value='';FX.feel('click')});
 for(const e of['dragenter','dragover'])d.addEventListener(e,x=>{x.preventDefault();d.classList.add('on')});
 for(const e of['dragleave','drop'])d.addEventListener(e,x=>{x.preventDefault();d.classList.remove('on')});
 d.addEventListener('drop',x=>add(x.dataTransfer.files));
 return el('div',{},d,p)}
/* zdjęcia projektu: pierwsze to okładka */
function shelf(){const p=el('div',{class:'prev'});const show=()=>p.replaceChildren(...keep.map((m,n)=>el('figure',{},m.thumb||m.type==='image'?el('img',{src:safeUrl(m.thumb||m.src),alt:'',onerror(e){e.target.replaceWith(el('span',{class:'n'},'Podgląd za chwilę'))}}):el('span',{class:'n'},NAMES[m.type]||'Film'),n?el('button',{type:'button',class:'cov',onclick(){keep.unshift(...keep.splice(n,1));show()}},'Okładka'):el('span',{class:'cov on'},'Okładka'),el('button',{type:'button',class:'x','aria-label':'Usuń zdjęcie '+(n+1),onclick(){keep.splice(n,1);show()}}))));show();return p}
/* zrzut ekranu telefonu → ramka i tło IX (frame.js) */
const phoneCk=()=>el('label',{class:'ck f'},'Zrzuty ekranu telefonu: dodaj ramkę telefonu',el('input',{type:'checkbox',id:'phone'}));
const phoneOn=()=>$('phone')&&$('phone').checked;
const lines=(id,o,l)=>area(id,tx(o,l).split('|').join('\n'));
function plangs(o){const one=(l,n)=>[field('t_'+l,'Nazwa'+n,inp('t_'+l,tx(o.title,l))),field('k_'+l,'Podtytuł, co to jest'+n,inp('k_'+l,tx(o.kind,l))),field('x_'+l,'Opis'+n,area('x_'+l,tx(o.text,l))),field('p_'+l,'Najważniejsze cechy, każda w nowej linii'+n,lines('p_'+l,o.points,l))];
 return[...one('pl',''),el('details',{},el('summary',{},'Niemiecki i angielski (opcjonalnie)'),...one('de',' po niemiecku'),...one('en',' po angielsku'),el('p',{class:'note'},'Puste pola: na stronie pokaże się polski tekst.'))]}
const sel=(id,o,v)=>{const s=el('select',{class:'in',id},Object.entries(o).map(([k,n])=>el('option',{value:k},n)));if(v)s.value=v;return s};
function form(){
 files=[];const o=edit||{},box=$('formbox');let f=[];
 if(tab==='projects'){keep=[...(o.media||[])];f=[edit&&keep.length?shelf():null,drop(edit?'Dodaj zdjęcia lub filmy':'Wybierz zdjęcia lub filmy','image/*,video/*',true),phoneCk(),field('g_url','Link z YouTube, Instagrama lub TikToka (opcjonalnie)',inp('g_url','',{type:'url',inputmode:'url',placeholder:'https://'})),
  ...plangs(o),field('g_cat','Kategoria',sel('g_cat',CATPL,o.cat)),field('p_st','Status',sel('p_st',STPL,o.status)),field('p_app','Aplikacja z zakładki Aplikacje',sel('p_app',{'':'Brak',...Object.fromEntries(data.apps.map(x=>[x.id,x.name]))},o.app)),field('p_site','Adres strony projektu (opcjonalnie)',inp('p_site',o.site,{type:'url',inputmode:'url',placeholder:'https://'}))]}
 if(tab==='gallery')f=[edit?null:drop('Wybierz zdjęcia lub filmy','image/*,video/*',true),
   !edit||o.url?field('g_url',edit?'Link':'Albo wklej link z YouTube, Instagrama lub TikToka',inp('g_url',o.url,{type:'url',inputmode:'url',placeholder:'https://'})):null,
   ...langs(true,o),field('g_cat','Kategoria',sel('g_cat',CATPL,o.cat))];
 if(tab==='apps')f=[field('a_name','Nazwa',inp('a_name',o.name)),field('a_url','Adres aplikacji',inp('a_url',o.url,{type:'url',inputmode:'url',placeholder:'https://ixdesignhh-design.github.io/…'})),field('a_dl','Albo plik z zakładki Do pobrania (aplikacja na telefon lub komputer)',sel('a_dl',{'':'Brak',...Object.fromEntries(data.downloads.map(x=>[x.id,x.name+' · '+(x.os||[]).map(k=>OS[k]).join(', ')]))},o.dl)),drop(edit?'Zmień zrzut ekranu':'Zrzut ekranu (opcjonalnie)','image/*',false),phoneCk(),el('label',{class:'ck f'},'To gra: pokaż w zakładce Gry',el('input',{type:'checkbox',id:'a_game',checked:!!o.game})),...langs(false,o)];
 if(tab==='downloads')f=[field('d_name','Nazwa',inp('d_name',o.name)),el('h3',{},'System'),el('div',{class:'oss'},Object.entries(OS).map(([k,n])=>el('label',{class:'ck'},n,el('input',{type:'checkbox',name:'os',value:k,checked:(o.os||[]).includes(k)})))),
   drop(edit?'Podmień plik':'Wybierz plik (APK, ZIP, DMG, EXE, STL…)','',false),field('d_url','Albo link do pobrania',inp('d_url',o.url,{inputmode:'url',placeholder:'https://'})),field('d_ver','Wersja',inp('d_ver',o.version,{placeholder:'1.0'})),
   field('d_pass',o.kind==='lock'?'Hasło (plik jest już na hasło; żeby je zmienić, wybierz plik jeszcze raz)':'Hasło (opcjonalnie, plik zostanie zaszyfrowany)',inp('d_pass','',{autocomplete:'off',spellcheck:'false'})),el('button',{class:'btn gh c',type:'button',onclick(){$('d_pass').value=randPass()}},'Wylosuj hasło'),el('p',{class:'note'},'Zapisz hasło u siebie. Nie da się go później odczytać ze strony.'),
   el('label',{class:'ck f'},'To aplikacja do zainstalowania z przeglądarki',el('input',{type:'checkbox',id:'d_inst',checked:o.kind==='install'})),...langs(false,o)];
 if(tab==='contact')f=[field('c_mail','E-mail na stronie',inp('c_mail',data.contact.email,{type:'email',autocomplete:'email'})),field('c_tel','Telefon i WhatsApp',inp('c_tel',data.contact.phone,{type:'tel',placeholder:'+49 163 …'})),field('c_adr','Adres',inp('c_adr',data.contact.address)),field('c_geo','Pinezka na mapie (szerokość, długość)',inp('c_geo',[data.contact.lat,data.contact.lng].filter(Boolean).join(', '),{placeholder:'np. 53.55, 10.00 (opcjonalnie)'})),field('c_yt','ID kanału YouTube, zaczyna się od UC',inp('c_yt',data.contact.youtube,{placeholder:'UC…'})),field('c_kofi','Ko-fi (wsparcie)',inp('c_kofi',data.contact.kofi,{type:'url',placeholder:'https://ko-fi.com/…'})),el('p',{class:'note'},'ID kanału zobaczysz po zalogowaniu na komputerze pod adresem youtube.com/account_advanced. Dzięki niemu najnowsze filmy pokażą się na stronie same. Pusty e-mail: na stronie zostają WhatsApp i telefon.')];
 box.replaceChildren(el('h2',{},edit?(tab==='projects'?'Zmień projekt':'Zmień wpis'):{projects:'Dodaj projekt',gallery:'Dodaj do galerii',apps:'Dodaj aplikację',downloads:'Dodaj plik do pobrania',contact:'Kontakt'}[tab]),...f.filter(Boolean),
  el('p',{class:'err',id:'err',role:'alert'}),el('div',{id:'bar',hidden:true},el('i')),el('button',{class:'btn',id:'save',onclick:save},edit||tab==='contact'?'Zapisz':'Opublikuj',el('span',{},'→')),edit?el('button',{class:'btn gh',onclick(){edit=null;form()}},'Anuluj'):'');
 FX.arm(box)}
function progress(n){const b=$('bar');if(!b)return;b.hidden=false;b.firstChild.style.width=n+'%'}
const need=(c,m)=>{if(!c)throw new Error(m)};
const web=(u,m)=>{let x;try{x=new URL(u)}catch(e){}need(x&&x.protocol==='https:',m)};

/* wybrane pliki → wpisy i pliki do wysłania */
async function media(name,up){const out=[];for(const f of files){const base=name+'-'+uid();
  if(isVid(f)){big(f);const e=(f.name.match(/\.(mp4|mov|webm|m4v)$/i)||[,'mp4'])[1].toLowerCase(),th=await frame(f);up.push({path:`media/${base}.${e}`,blob:f},{path:`media/${base}-t.jpg`,blob:th});out.push({type:'video',src:`media/${base}.${e}`,thumb:`media/${base}-t.jpg`})}
  else{const p=await photo(f,base,phoneOn());up.push(...p);out.push({type:'image',src:p[0].path,thumb:p[1].path})}}
 return out}
const social=url=>{const l=parseSocial(url);need(l,/vm\.tiktok|vt\.tiktok|tiktok\.com\/t\//.test(url)?'To skrócony link TikToka. Otwórz go w przeglądarce i skopiuj pełny adres z numerem filmu.':'Nie rozpoznaję linku. Wklej adres konkretnego filmu lub posta z YouTube, Instagrama albo TikToka.');return l};
/* zwraca {msg,uploads,change} */
async function build(){
 const old=edit&&edit.id,put=(k,items)=>d=>{if(old){const i=d[k].findIndex(x=>x.id===old);need(i>=0,'Tego wpisu już nie ma. Odśwież panel.');d[k][i]={...d[k][i],...items[0]}}else d[k].unshift(...items)};
 if(tab==='contact'){const m=val('c_mail');need(!m||/^\S+@\S+\.\S+$/.test(m),'Sprawdź adres e-mail.');const tel=val('c_tel'),geo=val('c_geo').match(/^(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)$/),yt=(val('c_yt').match(/UC[\w-]{22}/)||[''])[0];
  need(/^\+\d[\d ]{7,}$/.test(tel),'Wpisz telefon z kierunkowym, na przykład +49 163 …');need(!val('c_geo')||geo,'Pinezka: wpisz dwie liczby lub pozostaw puste pole');need(!val('c_yt')||yt,'ID kanału YouTube zaczyna się od UC i ma 24 znaki.');
  const kofi=val('c_kofi').replace(/\/$/,'');need(!kofi||/^https:\/\/ko-fi\.com\/\w+$/.test(kofi),'Ko-fi: wklej pełny adres, na przykład https://ko-fi.com/nazwa');
  const adr=val('c_adr'),[lat,lng]=geo?geo.slice(1).map(x=>+x.replace(',','.')):[null,null];
  return{msg:'Panel: kontakt',uploads:[],change:d=>{const moved=lat!==d.contact.lat||lng!==d.contact.lng;d.contact={...d.contact,email:m,phone:tel,address:adr,lat,lng,youtube:yt,kofi,...(moved?{plus:''}:{})}}}}
 const text=multi('x'),title=multi('t');
 if(tab==='projects'){
  const n=title.pl||title.de||title.en,url=val('g_url'),site=val('p_site');need(n,'Wpisz nazwę projektu.');if(site)web(site,'Adres strony musi zaczynać się od https://');const link=url?social(url):null;
  const points=multi('p');for(const l in points)points[l]=points[l].split('\n').map(x=>x.replace(/\|/g,'/').trim()).filter(Boolean).join('|');
  const up=[],add=await media(slug(n),up);if(link)add.push({type:link.type,url});
  const p={title,kind:multi('k'),text,points,cat:val('g_cat'),status:val('p_st'),app:val('p_app'),site,media:[...keep,...add]};if(!old)p.id=slug(n)+'-'+uid();
  return{msg:'Panel: projekt '+n,uploads:up,change:put('projects',[p])}}
 if(tab==='gallery'){
  const url=val('g_url'),cat=val('g_cat');let link=null;
  if(url)link=social(url);
  need(Object.keys(title).length,'Wpisz tytuł.');
  if(edit)return{msg:'Panel: zmiana w galerii',uploads:[],change:put('gallery',[{title,text,cat,...(link?{url,type:link.type}:{})}])};
  need(files.length||link,'Wybierz zdjęcie albo film, lub wklej link.');
  const up=[],items=[];
  if(link){/* pierwsze zdjęcie = okładka linku */const g={id:uid(),type:link.type,cat,url,title,text};if(files.length){need(files.length===1&&!isVid(files[0]),'Do linku można dodać jedno zdjęcie jako okładkę.');const p=(await photo(files[0],slug(title.pl||title.de||title.en)+'-'+g.id))[1];up.push(p);g.thumb=p.path}items.push(g)}
  else for(const m of await media(slug(title.pl||title.de||title.en),up))items.push({id:uid(),cat,...m,title,text})
  return{msg:'Panel: galeria, '+(title.pl||title.de||title.en),uploads:up,change:put('gallery',items)}}
 if(tab==='apps'){
  const name=val('a_name'),url=val('a_url');need(name,'Wpisz nazwę aplikacji.');const dl=val('a_dl');if(!dl&&!(edit&&url===edit.url&&/^apps\//.test(url)))web(url,'Wpisz pełny adres aplikacji, zaczynający się od https://, albo wybierz plik do pobrania.');
  const a={id:old||uid(),name,url,dl,text,game:$('a_game').checked||undefined},up=[];if(files[0]){const s=await loadImg(files[0]),i=phoneOn()?IXFrame.set([s]):s,p={path:`media/app-${slug(name)}-${uid()}.jpg`,blob:await jpg(i,i.naturalWidth||i.width,i.naturalHeight||i.height,1280,.82)};up.push(p);a.img=p.path}
  return{msg:'Panel: aplikacja '+name,uploads:up,change:put('apps',[a])}}
 const name=val('d_name'),os=[...document.querySelectorAll('[name=os]:checked')].map(i=>i.value),kind=$('d_inst').checked?'install':edit&&['ask','lock'].includes(edit.kind)?edit.kind:'file',pass=val('d_pass');let url=val('d_url');
 need(name,'Wpisz nazwę.');need(os.length,'Zaznacz co najmniej jeden system.');const x={id:old||uid(),name,os,kind,version:val('d_ver'),text},up=[];
 if(pass){need(files[0],'Hasło działa tylko z plikiem. Wybierz plik jeszcze raz.');need(passNorm(pass).length>=10,'Hasło musi mieć co najmniej 10 znaków. Najlepiej je wylosuj.');need(kind!=='install','Aplikacji z przeglądarki nie można zamknąć na hasło.')}
 else if(edit&&edit.kind==='lock'&&(files[0]||url!==edit.url))need(0,'Ten wpis jest na hasło. Wpisz hasło dla nowego pliku.');
 if(edit&&edit.kind==='lock'){x.file=edit.file;x.size=edit.size;if(edit.hint)x.hint=edit.hint}
 if(files[0]&&pass){if(edit?.parts){x.parts=[];x.sha256=null}const f=files[0];big(f);url=`files/${slug(name+' '+x.version)}-${uid()}.ixlock`;up.push({path:url,blob:await lockFile(await f.arrayBuffer(),pass)});x.size=mb(f.size);x.kind='lock';x.file=f.name}
 else if(files[0]){const f=files[0];big(f);const e=(f.name.match(/\.[a-z0-9]{1,8}$/i)||[''])[0].toLowerCase();url=`files/${slug(name+' '+x.version)}-${uid()}${e}`;up.push({path:url,blob:f});x.size=mb(f.size)}
 else{need(url,'Wybierz plik albo wklej link.');if(!/^files\//.test(url))web(url,'Link musi zaczynać się od https://');if(edit&&url!==edit.url)x.size=''}
 x.url=url;return{msg:'Panel: plik '+name,uploads:up,change:put('downloads',[x])}}

async function save(){if(busy)return;busy=true;const b=$('save');b.disabled=true;b.firstChild.textContent='Zapisuję…';$('err').textContent='';
 try{const j=await build();await commit(j.msg,j.uploads,j.change);edit=null;form();list();FX.feel('done');IX.toast('Zapisane. Na stronie pojawi się za około minutę.')}
 catch(e){$('err').textContent=e.message;$('bar').hidden=true;b.disabled=false;b.firstChild.textContent=edit||tab==='contact'?'Zapisz':'Opublikuj'}
 busy=false}
async function quick(msg,change){if(busy)return;busy=true;$('list').style.opacity=.5;try{await commit(msg,[],change);FX.feel('done');IX.toast('Zapisane.')}catch(e){IX.toast(e.message)}busy=false;$('list').style.opacity='';$('bar').hidden=true;list()}

/* ---------- lista ---------- */
const ico=(p,label,fn,c='')=>el('button',{class:'ib '+c,title:label,'aria-label':label,onclick:fn},svg(p));
function list(){
 $('listbox').hidden=tab==='contact';if(tab==='contact')return;
 const k=tab,l=data[k];$('lh').textContent=`Na stronie: ${l.length}`;
 $('list').replaceChildren(...l.map((x,i)=>{const im=safeUrl(x.thumb||x.img||(x.type==='image'?x.src:'')||((x.media||[])[0]||{}).thumb||''),name=x.name||pickText(x.title,'pl')||'Bez tytułu';
  const move=n=>quick('Panel: kolejność',d=>{const a=d[k].findIndex(y=>y.id===x.id),b=a+n;if(a<0||b<0||b>=d[k].length)return;[d[k][a],d[k][b]]=[d[k][b],d[k][a]]});
  return el('div',{class:'item'},im?el('img',{src:im,alt:'',loading:'lazy',onerror(e){e.target.replaceWith(el('div',{class:'n'},svg(BRAND.video)))}}):el('div',{class:'n'},svg(BRAND[x.type]||'<path d="M12 3v11l4-4 1.4 1.4L11 18l-6.4-6.6L6 10l4 4V3zM4 19h16v2H4z"/>')),
   el('div',{},el('b',{},name),el('small',{},k==='projects'?[CATPL[x.cat],x.status&&STPL[x.status],(x.media||[]).length?`zdjęcia: ${x.media.length}`:'bez zdjęć'].filter(Boolean).join(' · '):k==='gallery'?`${CATPL[x.cat]||''}${NAMES[x.type]?' · '+NAMES[x.type]:x.type==='video'?' · film':''}`:k==='downloads'?(x.os||[]).map(o=>OS[o]).join(', '):x.url)),
   el('div',{class:'a'},i?ico('<path d="m6 14 6-6 6 6"/>','Wyżej',()=>move(-1)):null,i<l.length-1?ico('<path d="m6 10 6 6 6-6"/>','Niżej',()=>move(1)):null,
    ico('<path d="M4 20h4L19 9l-4-4L4 16z"/>','Zmień',()=>{edit=x;form();$('formbox').scrollIntoView({block:'start'})}),
    ico('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>','Usuń',e=>{const b=e.currentTarget;if(b.dataset.ok){quick('Panel: usunięcie, '+name,d=>{d[k]=d[k].filter(y=>y.id!==x.id)});return}b.dataset.ok=1;b.classList.add('sure');b.textContent='Usunąć?';setTimeout(()=>{if(b.isConnected&&!busy)list()},4000)},'del')))}));
 FX.arm($('list'))}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;tab=b.dataset.tab;edit=null;form();list()});

/* ---------- logowanie ---------- */
async function start(){
 $('login').hidden=!!token;$('work').hidden=true;$('logout').hidden=!token;if(!token)return;
 try{data=(await head()).d;$('work').hidden=false;form();list()}
 catch(e){$('login').hidden=false;IX.toast(e.message);if(e.status===401){forget();$('logout').hidden=true}}}
function forget(){token='';for(const s of[()=>localStorage,()=>sessionStorage])try{s().removeItem(KEY)}catch(e){}}
$('dologin').onclick=async()=>{const v=$('tok').value.trim();if(!v){IX.toast('Wklej klucz.');return}token=v;$('tok').value='';await start()};
$('tok').addEventListener('keydown',e=>{if(e.key==='Enter')$('dologin').click()});
$('logout').onclick=()=>{forget();data=null;start()};
/* ostrzeżenie przy zamknięciu w trakcie zapisu */
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
start();
}
