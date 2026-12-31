'use strict';
// Własny zawodnik (numer 12). Zdjęcie jest przetwarzane tylko w tej przeglądarce: zapisuje się mały, uproszczony rysunek twarzy, a oryginał nie.
const OWN=12,OWNKEY='grochow-own-1',FW=256,FH=336;
const ownText='Twoja postać|Dein Kämpfer|Your fighter';
const OSKIN=['#ffd9bd','#ffb98c','#e8a06a','#c4744a','#95553a','#6b3b28'],OHAIR=['#2a1c18','#5a3520','#a8682f','#e8c25a','#d9480a','#cfcac0','#ff4fae','#3f7bff'],OGEAR=[['#d8342f','#ffcf00','#15161d','#23263a'],['#2062c5','#f7f0d7','#ee3527','#1b2a4c'],['#1f8f5f','#fff4d8','#f8b718','#17362a'],['#7a4aa5','#69f1cb','#ff3fa4','#2f1f4c'],['#2b2838','#ff6a2b','#ff6a2b','#17161f'],['#f4f1e6','#d8342f','#2062c5','#33456a']];
const OBODY=[
 {n:'Smukła|Schlank|Slim',kg:70,speed:325,k:{cw:.88,bw:.78,bz:0,a:.84,l:.92,hs:1.02,sw:.197}},
 {n:'Sportowa|Sportlich|Athletic',kg:84,speed:300,k:{cw:1.06,bw:.94,bz:0,a:1.04,l:1.02,hs:1.02,sw:.222}},
 {n:'Silna|Kräftig|Strong',kg:104,speed:272,k:{cw:1.28,bw:1.08,bz:0,a:1.32,l:1.14,hs:1.05,sw:.262}},
 {n:'Potężna|Wuchtig|Massive',kg:122,speed:250,k:{cw:1.2,bw:1.52,bz:.09,a:1.18,l:1.12,hs:.99,sw:.248}}];
// styl walki: s to postać, od której pochodzą ruchy, seria specjalna i finał
const OFIGHT=[
 {s:0,n:'Pięści|Fäuste|Fists',d:'szybkie pięści|schnelle Fäuste|fast hands'},{s:2,n:'Kopnięcia|Kicks|Kicks',d:'mocne kopnięcia|harte Kicks|hard kicks'},
 {s:1,n:'Rzuty|Würfe|Throws',d:'rzuty i obalenia|Würfe|throws and takedowns'},{s:4,n:'Haki|Haken|Uppercuts',d:'ciężkie podbródkowe|schwere Aufwärtshaken|heavy uppercuts'},
 {s:5,n:'Zwarcie|Nahkampf|Close range',d:'łokcie i kolana|Ellbogen und Knie|elbows and knees'},{s:9,n:'Korpus|Körper|Body shots',d:'ciosy na korpus|Körpertreffer|body shots'}];
const OHEAD=['Krótkie|Kurz|Short','Bez włosów|Kahl|Bald','Loki|Locken|Curls','Kucyk|Zopf|Ponytail','Bob|Bob|Bob','Czapka|Kappe|Cap','Irokez|Iro|Mohawk'];
const ownNew=()=>({name:'',fem:0,body:1,fight:0,hair:0,hc:0,skin:1,gear:0,tone:'',face:''});
let own=null,ownFace=null,ownSaved=null,ownFrom='home',ownOk=false,ownKill=false,shot=null;
const ownName=s=>String(s??'').replace(/[^\p{L}\p{N} .'\-]/gu,'').replace(/\s+/g,' ').slice(0,12);
const pickN=(v,a)=>Number.isInteger(v)&&v>=0&&v<a.length?v:0;
function ownClean(o){
 if(!o||typeof o!=='object')return null;
 return {name:ownName(o.name).trim(),fem:o.fem?1:0,body:pickN(o.body,OBODY),fight:pickN(o.fight,OFIGHT),hair:pickN(o.hair,OHEAD),hc:pickN(o.hc,OHAIR),skin:pickN(o.skin,OSKIN),gear:pickN(o.gear,OGEAR),tone:/^#[0-9a-f]{6}$/.test(o.tone)?o.tone:'',face:/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.face)?o.face:''}
}
try{own=ownClean(JSON.parse(localStorage.getItem(OWNKEY)))}catch{}
ownSaved=own&&JSON.stringify(own);
const ownStyle=(i=OWN)=>OFIGHT[(i===OWN?own:net.rv.o).fight].s;

// wpisuje własną postać do wspólnych tablic gry albo ją z nich usuwa
function ownApply(){
 let all=[looks,baseLooks,names,profiles,jokes,roster,STYLE,SEQ];
 if(!own){let m=modelCache[OWN];if(m)dress(OWN,0);all.forEach(a=>a.length=OWN);if(hero===OWN)hero=0;if(enemy===OWN)enemy=hero===1?0:1;if(run&&(run.id===OWN||run.opponents?.includes(OWN))){run=null;persist()}if(net)netRival();return}
 ownPut(OWN,own);dress(OWN,meta.worn[OWN]||0)
}
// wygląd i cechy postaci z ustawień kreatora; numer 13 to własna postać rywala z internetu
function ownPut(i,own){
 let B=OBODY[own.body],F=OFIGHT[own.fight],[cloth,trim,glove,pants]=OGEAR[own.gear],skin=own.face&&own.tone||OSKIN[own.skin],hair=OHAIR[own.hc],k={skin,cloth,trim,glove,pants,...B.k,head:own.face?[.16,.225,.175,.88]:[.176,.21,.183,.88],nose:[.046,.046,.085,shade(skin,.9),0],brow:hair,hair,ht:own.hair,ph:own.face?1:0};
 if(own.fem)Object.assign(k,{girl:1,cw:k.cw*.92,bw:k.bw*.92,a:k.a*.88,sw:k.sw*.92,hs:k.hs*.98});
 baseLooks[i]=k;looks[i]={...k};
 names[i]=ownLabel(own);profiles[i]=ownText.split('|').map((s,n)=>s+' • '+F.d.split('|')[n]).join('|');
 jokes[i]='„Znasz mnie. Zaraz poznasz lepiej.”|„Du kennst mich. Gleich noch besser.“|“You know me. You’re about to know me better.”';
 let R=roster[F.s];roster[i]={...R,kg:Math.round(B.kg*(own.fem?.86:1)),speed:B.speed,color:'#2f6f8f'};STYLE[i]=STYLE[F.s];SEQ[i]=SEQ[F.s]
}
const ownLabel=(o=own)=>{let n=o.name.trim();return n?n+'|'+n+'|'+n:ownText};
function shade(c,f){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')}
// odczyt zapisanej twarzy do pikseli
function ownLoad(done){
 ownFace=null;if(!own?.face){done?.();return}
 let src=own.face,im=new Image();im.onload=()=>{if(own?.face!==src)return;let c=document.createElement('canvas');c.width=FW;c.height=FH;let g=c.getContext('2d');g.drawImage(im,0,0,FW,FH);ownFace=g.getImageData(0,0,FW,FH);done?.()};im.onerror=()=>{if(own){own.face='';ownApply()}done?.()};im.src=src
}
function ownInit(){ownApply();if(own?.face)ownLoad(()=>{ownApply();if(!['match','offer','finale'].includes(view))show(view)})}
function ownSave(){try{localStorage.setItem(OWNKEY,JSON.stringify(own));ownSaved=JSON.stringify(own);return true}catch{toasts.push(T('Brak miejsca w przeglądarce|Kein Speicherplatz im Browser|No storage left in the browser'));return false}}

// ---------- GŁOWA ----------
// kształt głowy ze zdjęcia: łagodna wypukłość nosa i policzków zamiast doklejonych części
function ownBump(p,H){if(p.z<=0)return;let y=(p.y-HC[1])/H,x=p.x;p.z+=.034*Math.exp(-(x*x)/.0009-Math.pow((y+.27)/.17,2))+.012*Math.exp(-(x*x)/.0005-Math.pow((y+.02)/.22,2))+.010*Math.exp(-(x*x)/.0022-Math.pow((y+.83)/.12,2))}
// nakłada twarz na teksturę tak, żeby z przodu wyglądała jak na zdjęciu
function ownPaint(g,hx,hy,k){
 if(!ownFace)return;let [W,H]=k.head,w=640,h=576,out=g.getImageData(0,hy,w,h),o=out.data,d=ownFace.data,J=k.head[3];
 for(let j=40;j<h-8;j++){let p=(j/h)*Math.PI,s=Math.pow(Math.sin(p),.86),y=Math.cos(p),nar=lerp(1,J,smooth(.1,.75,sat(-y)));
  for(let i=130;i<510;i++){let t=(i/w-.5)*Math.PI*2,x=Math.sin(t)*s*nar,fx=x/.94,fy=-(y+.13)/.86,r=fx*fx+fy*fy;if(r>=1||Math.cos(t)<=0)continue;
   let a=(1-smooth(.70,.99,r))*smooth(-.97,-.66,fy),px=(fx*.5+.5)*(FW-1),py=(fy*.5+.5)*(FH-1),x0=px|0,y0=py|0,u=px-x0,v=py-y0,q=(y0*FW+x0)*4,x1=x0<FW-1?4:0,y1=y0<FH-1?FW*4:0,z=(j*w+i)*4;
   for(let c=0;c<3;c++){let n=(d[q+c]*(1-u)+d[q+x1+c]*u)*(1-v)+(d[q+y1+c]*(1-u)+d[q+y1+x1+c]*u)*v;o[z+c]=o[z+c]*(1-a)+n*a}}}
 g.putImageData(out,0,hy)
}
function ownHair(M,k,o,ball,hb){
 let [W,H,Z]=k.head,[X0,Y0,Z0]=HC,h=k.hair,d=shade(h,.78),t=k.ht,low=k.ph?1.06:.95;
 let cap=(back,front,b,c)=>M.grid(24,10,(u,v)=>{let a=u*Math.PI*2,fr=Math.max(0,Math.sin(a)),p=v*lerp(back,front,smooth(.3,.72,fr)),s=Math.pow(Math.sin(Math.min(p,1.7)),.84);return V3(X0-Math.cos(a)*s*W*b,Y0+.016+Math.cos(p)*H*(b+.02),Z0+Math.sin(a)*s*Z*b-.008)},{c,b:hb});
 let stripe=u=>Math.floor(u*24)%5===2?d:h;
 if(t===0){cap(1.8,low,1.09,stripe);for(let n=0;n<12;n++){let r=n%2,x=((n>>1)-2.5)/2.5;ball(x*W*.62,H*(1.0-.13*x*x-r*.05),Z*(.12+r*.42),.044,n%3?h:d,hb,{nu:9,nv:7,sy:.72,sz:1.3})}}
 if(t===2)for(let n=0;n<64;n++){let v=1-(n+.5)/64*1.35,r=Math.sqrt(Math.max(0,1-v*v)),a=n*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>.25&&v<.62)continue;ball(x*W*1.12,v*H*1.12+.01,z*Z*1.12-.01,.045+.008*Math.sin(n*2.7),n%4===1?d:h,hb,{nu:8,nv:6})}
 if(t===3){cap(1.85,low,1.08,stripe);ball(0,.13,-Z-.02,.045,k.trim);for(let n=0;n<8;n++)ball(Math.sin(n)*.01,.1-n*.06,-Z-.07-Math.sin(n*.4)*.03,.055-Math.abs(n-3)*.005,n%3===1?d:h,n<4?BI.hair1:BI.hair2,{nu:9,nv:7})}
 if(t===4)M.grid(24,11,(u,v)=>{let a=u*Math.PI*2,fr=Math.max(0,Math.sin(a)),p=v*lerp(2.25,low,smooth(.35,.78,fr)),s=Math.pow(Math.sin(Math.min(p,1.62)),.82);return V3(-Math.cos(a)*s*W*1.17,Y0+.016+Math.cos(p)*H*1.12,Z0+Math.sin(a)*s*Z*1.15-.012)},{c:stripe,b:hb});
 if(t===5){M.grid(22,8,(u,v)=>{let a=u*Math.PI*2,p=v*1.36,s=Math.pow(Math.sin(p),.86);return V3(-Math.cos(a)*s*W*1.12,Y0+.066+Math.cos(p)*H*.86,Z0+Math.sin(a)*s*Z*1.12)},{c:k.cloth,b:hb});M.blob(0,Y0+.105,Z0+Z*1.16,W*.84,.012,.085,o(k.trim,{r:[.2,0,0],nu:16}));M.blob(0,Y0+H*.98+.02,Z0,.02,.012,.02,o(k.trim));for(let s of [-1,1])for(let n=0;n<4;n++)ball(s*W*.97,.035-n*.022,-.035-n*.04,.034,h,hb,{nu:7,nv:5})}
 if(t===6)for(let n=0;n<13;n++){let a=n/12*2.5-.35;ball(0,Math.cos(a)*(H+.035),.02-Math.sin(a)*(Z+.03)+.03,.05,n%2?h:d,hb,{nu:9,nv:7,sx:.62,sy:1.35})}
}

// ---------- ZDJĘCIE ----------
// szuka twarzy: najpierw wbudowany wykrywacz przeglądarki, potem największa plama w kolorze skóry
async function faceFind(c){
 if(typeof FaceDetector==='function')try{let r=(await new FaceDetector({maxDetectedFaces:1,fastMode:false}).detect(c))[0];if(r){let b=r.boundingBox;return {x:b.x+b.width/2,y:b.y+b.height*.46,h:b.height*1.16}}}catch{}
 let n=96,m=Math.max(8,Math.round(n*c.height/c.width)),q=document.createElement('canvas');q.width=n;q.height=m;let g=q.getContext('2d');g.drawImage(c,0,0,n,m);return faceBlob(g.getImageData(0,0,n,m).data,n,m,c.width/n)
}
function faceBlob(d,n,m,k=1){
 let on=new Uint8Array(n*m),best=null,reds=[];
 for(let i=0;i<n*m;i++){let r=d[i*4],g=d[i*4+1],b=d[i*4+2],cb=128-.169*r-.331*g+.5*b,cr=128+.5*r-.419*g-.081*b;if(cr>134&&cr<180&&cb>75&&cb<128&&r>50){on[i]=1;reds.push(r)}}
 reds.sort((a,b)=>a-b);let dark=.52*(reds[reds.length*.8|0]||0);for(let i=0;i<n*m;i++)if(d[i*4]<dark)on[i]=0; // ciemne włosy to nie twarz
 for(let i=0;i<n*m;i++)if(on[i]===1){let st=[i],rows={},c=0;on[i]=2;while(st.length){let p=st.pop(),x=p%n,y=p/n|0;c++;let w=rows[y]||(rows[y]=[x,x]);w[0]=Math.min(w[0],x);w[1]=Math.max(w[1],x);for(let [e,ok] of [[p-1,x>0],[p+1,x<n-1],[p-n,y>0],[p+n,y<m-1]])if(ok&&on[e]===1){on[e]=2;st.push(e)}}if(!best||c>best.c)best={c,rows}}
 if(!best||best.c<n*m*.015)return {x:n*k/2,y:m*k*.45,h:Math.min(m,n*1.2)*k*.62};
 let ys=Object.keys(best.rows).map(Number).sort((a,b)=>a-b),top=ys[0],w=0,mid=n/2,lim=ys.length;
 for(let y of ys.slice(0,Math.ceil(lim*.6))){let [a,b]=best.rows[y];if(b-a>w&&y-top<=Math.max(6,w*1.1)){w=b-a+1;mid=(a+b+1)/2}}
 let h=Math.min(w*1.34,lim*1.05);return {x:mid*k,y:(top+h*.5)*k,h:Math.max(6,h)*k}
}
// upraszcza kolory, wyrównuje światło i rysuje kontur
function cartoon(d,w,h){
 let N=w*h,a=new Float32Array(N*3),L=new Float32Array(N),R=4;
 let S=[0,1,2,3,4].map(()=>new Float64Array((w+1)*(h+1)));
 for(let y=0;y<h;y++){let r=[0,0,0,0,0];for(let x=0;x<w;x++){let i=(y*w+x)*4,l=.299*d[i]+.587*d[i+1]+.114*d[i+2],V=[d[i],d[i+1],d[i+2],l,l*l];L[y*w+x]=l;for(let c=0;c<5;c++){r[c]+=V[c];S[c][(y+1)*(w+1)+x+1]=S[c][y*(w+1)+x+1]+r[c]}}}
 let sum=(s,x0,y0,x1,y1)=>s[y1*(w+1)+x1]-s[y0*(w+1)+x1]-s[y1*(w+1)+x0]+s[y0*(w+1)+x0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let bv=1e12,bx;for(let q=0;q<4;q++){let x0=Math.max(0,q&1?x:x-R),x1=Math.min(w,(q&1?x+R:x)+1),y0=Math.max(0,q&2?y:y-R),y1=Math.min(h,(q&2?y+R:y)+1),n=(x1-x0)*(y1-y0),m=sum(S[3],x0,y0,x1,y1)/n,v=sum(S[4],x0,y0,x1,y1)/n-m*m;if(v<bv){bv=v;bx=[x0,y0,x1,y1,n]}}for(let c=0;c<3;c++)a[(y*w+x)*3+c]=sum(S[c],bx[0],bx[1],bx[2],bx[3])/bx[4]}
 let hist=[];for(let y=h*.2|0;y<h*.85;y+=3)for(let x=w*.2|0;x<w*.8;x+=3)hist.push(L[y*w+x]);hist.sort((p,q)=>p-q);let lo=hist[hist.length*.03|0],hi=Math.max(lo+40,hist[hist.length*.95|0]);
 let box=(x,y,r)=>{let x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);return sum(S[3],x0,y0,x1,y1)/((x1-x0)*(y1-y0))};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,r=a[i*3],g=a[i*3+1],b=a[i*3+2],l=Math.max(1,.299*r+.587*g+.114*b),t=Math.max(0,Math.min(1.08,(l-lo)/(hi-lo))),n=34+t*190,st=n/30,fl=Math.floor(st),po=(fl+smooth(.3,.7,st-fl))*30;n=n*.35+po*.65;
  let e=smooth(3.5,11,box(x,y,6)-box(x,y,1))*.72,m=n/l;for(let c=0;c<3;c++){let v=(l+(a[i*3+c]-l)*1.22)*m;d[i*4+c]=Math.max(0,Math.min(255,v*(1-e)+[38,18,24][c]*e))}d[i*4+3]=255}
 let ck=[[],[],[]];for(let y=h*.5|0;y<h*.66;y+=2)for(let x of [.24,.28,.32,.68,.72,.76]){let i=((y*w)+(x*w|0))*4;for(let c=0;c<3;c++)ck[c].push(d[i+c])}
 return '#'+ck.map(v=>{v.sort((p,q)=>p-q);return Math.round(v[v.length*.55|0]).toString(16).padStart(2,'0')}).join('')
}
function ownPhoto(file){
 if(!file||!own)return;let url=URL.createObjectURL(file),im=new Image(),bad=()=>{URL.revokeObjectURL(url);toasts.push(T('Nie da się otworzyć tego zdjęcia|Dieses Foto lässt sich nicht öffnen|This photo can’t be opened'))};
 im.onerror=bad;im.onload=async()=>{try{let k=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(im.naturalWidth*k));c.height=Math.max(8,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);let f=await faceFind(c);if(view!=='own'||!own)return;shot={c,x:f.x,y:f.y,z:FH/f.h,r:0,min:FH/(Math.max(c.width,c.height)*1.6)};show('face')}catch{bad()}};im.src=url
}
// rysuje wycinek zdjęcia tak, żeby owal wypełnił płótno
function shotDraw(g,w,h,s){g.save();g.fillStyle='#20303c';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(s*shot.z,s*shot.z);g.rotate(shot.r);g.drawImage(shot.c,-shot.x,-shot.y);g.restore()}
const EDW=420,EDH=460;
function shotShow(c){
 let g=c.getContext('2d');shotDraw(g,EDW,EDH,1);g.save();g.fillStyle='#08121dc4';g.beginPath();g.rect(0,0,EDW,EDH);g.ellipse(EDW/2,EDH/2,FW/2,FH/2,0,0,7);g.fill('evenodd');g.strokeStyle='#ffcf00';g.lineWidth=5;g.beginPath();g.ellipse(EDW/2,EDH/2,FW/2,FH/2,0,0,7);g.stroke();
 g.strokeStyle='#ffffffb0';g.lineWidth=2;g.setLineDash([9,9]);g.beginPath();g.moveTo(EDW/2-104,EDH/2-24);g.lineTo(EDW/2+104,EDH/2-24);g.moveTo(EDW/2-46,EDH/2+88);g.lineTo(EDW/2+46,EDH/2+88);g.stroke();g.restore()
}
function shotMove(dx,dy){let k=1/shot.z,c=Math.cos(-shot.r),s=Math.sin(-shot.r);shot.x=Math.max(0,Math.min(shot.c.width,shot.x-(dx*c-dy*s)*k));shot.y=Math.max(0,Math.min(shot.c.height,shot.y-(dx*s+dy*c)*k))}
function shotZoom(f){shot.z=Math.max(shot.min,Math.min(12,shot.z*f))}
function shotTake(){
 let c=document.createElement('canvas');c.width=FW;c.height=FH;let g=c.getContext('2d');shotDraw(g,FW,FH,1);let d=g.getImageData(0,0,FW,FH);own.tone=cartoon(d.data,FW,FH);g.putImageData(d,0,0);own.face=c.toDataURL('image/jpeg',.88);ownFace=d;shot=null;ownApply();show('own')
}

// ---------- EKRANY ----------
const opts=(key,list)=>'<div class="opts">'+list.map((s,i)=>btn('own'+key+i,s,'chip '+(own[key]===i?'sel':''))).join('')+'</div>',dots=(key,list)=>'<div class="opts dots">'+list.map((c,i)=>'<button data-a="own'+key+i+'" class="'+(own[key]===i?'sel':'')+'" aria-pressed="'+(own[key]===i)+'" aria-label="'+T('Kolor|Farbe|Colour')+' '+(i+1)+'" style="--s:'+(Array.isArray(c)?c[0]:c)+';--g:'+(Array.isArray(c)?c[2]:c)+'"></button>').join('')+'</div>';
function ownView(){
 let R=(t,h)=>'<div class="opt"><b>'+T(t)+'</b>'+h+'</div>';
 return '<h1>'+T(ownText)+'</h1><div class="own"><div class="who">'+profile(OWN)+'<div class="shotbox">'+(own.face?btn('ownnoface','Usuń zdjęcie|Foto entfernen|Remove photo','chip'):'<button data-a="ownok" class="tick" role="checkbox" aria-checked="'+ownOk+'"><i>'+(ownOk?'✓':'')+'</i><span>'+T('To moja twarz albo mam zgodę tej osoby. Osoba na zdjęciu jest dorosła.|Das ist mein Gesicht oder die Person hat zugestimmt. Die Person ist volljährig.|This is my face, or I have the person’s consent. The person is an adult.')+'</span></button>')+(own.face?'':btn('ownfile','Dodaj twarz ze zdjęcia|Gesicht aus Foto|Add a face from a photo','btn small'+(ownOk?' hot':' poor')))+'<small>'+T('Zdjęcie zostaje na tym urządzeniu. Gra nigdzie go nie wysyła.|Das Foto bleibt auf diesem Gerät. Das Spiel sendet es nirgendwohin.|The photo stays on this device. The game never sends it anywhere.')+'</small></div></div><div class="opted">'+
 R('Imię|Name|Name','<input id="ownname" maxlength="12" autocomplete="off" spellcheck="false" aria-label="'+T('Imię|Name|Name')+'" placeholder="'+T(ownText)+'" value="'+own.name.replace(/'/g,'&#39;')+'">')+
 R('Sylwetka|Figur|Build',opts('body',OBODY.map(b=>b.n)))+R('Typ|Typ|Type',opts('fem',['Męski|Männlich|Male','Żeński|Weiblich|Female']))+R('Styl|Stil|Style',opts('fight',OFIGHT.map(b=>b.n)))+R('Włosy|Haare|Hair',opts('hair',OHEAD))+
 '<div class="opt two"><b>'+T('Kolory|Farben|Colours')+'</b><div>'+dots('hc',OHAIR)+(own.face?'':dots('skin',OSKIN))+dots('gear',OGEAR)+'</div></div></div></div><div class="row">'+btn('owndone','Gotowe|Fertig|Done','btn hot')+(ownSaved?btn('ownkill',ownKill?'Na pewno usunąć?|Wirklich löschen?|Really delete?':'Usuń postać|Löschen|Delete','btn'):'')+'</div>'
}
function faceView(){
 return '<h1>'+T('Ustaw twarz|Gesicht ausrichten|Line up the face')+'</h1><div class="faced"><canvas id="facepic" width="'+EDW+'" height="'+EDH+'"></canvas><div class="faceside"><p>'+T('Przesuń zdjęcie tak, żeby twarz wypełniła owal: oczy na górnej kresce, usta na dolnej.|Verschiebe das Foto, bis das Gesicht das Oval füllt: Augen auf die obere Linie, Mund auf die untere.|Move the photo until the face fills the oval: eyes on the upper line, mouth on the lower one.')+'</p><div class="row">'+btn('facein','＋','chip')+btn('faceout','−','chip')+btn('faceleft','⟲','chip')+btn('faceright','⟳','chip')+'</div>'+btn('facego','Gotowe|Fertig|Done','btn hot')+'</div></div>'
}
// po narysowaniu ekranu: pole imienia i przesuwanie zdjęcia
function ownWire(){
 let e=ui.querySelector('#ownname');if(e)e.oninput=()=>{own.name=ownName(e.value);if(e.value!==own.name)e.value=own.name;names[OWN]=ownLabel();let h=ui.querySelector('.own .bio h2');if(h)h.firstChild.textContent=nm(OWN)+' '};
 let c=ui.querySelector('#facepic');if(!c||!shot)return;shotShow(c);let pts=new Map(),two=()=>{let [a,b]=[...pts.values()];return [Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],b[0]-a[0])]},at=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left)*EDW/r.width,(e.clientY-r.top)*EDH/r.height]};
 c.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(pts.size<2){pts.set(e.pointerId,at(e));c.setPointerCapture(e.pointerId)}};
 c.onpointermove=e=>{if(!pts.has(e.pointerId)||!shot)return;let o=pts.get(e.pointerId),n=at(e),was=pts.size===2?two():null;pts.set(e.pointerId,n);shotMove((n[0]-o[0])/pts.size,(n[1]-o[1])/pts.size);if(was){let q=two(),turn=q[1]-was[1];if(turn>3)turn-=2*Math.PI;if(turn<-3)turn+=2*Math.PI;shotZoom(q[0]/Math.max(10,was[0]));shot.r+=turn}shotShow(c)};
 c.onpointerup=c.onpointercancel=e=>pts.delete(e.pointerId);
 c.onwheel=e=>{e.preventDefault();shotZoom(e.deltaY<0?1.07:1/1.07);shotShow(c)}
}
function ownAct(a){
 if(a==='own'){ownFrom=['pick','rival','locker'].includes(view)?view:'home';ownKill=false;ownOk=false;if(!own){own=ownNew();ownApply()}show('own');return}
 if(!own)return;
 if(a!=='ownkill')ownKill=false;
 if(a==='ownok')ownOk=!ownOk;
 else if(a==='ownfile'){if(!ownOk)toasts.push(T('Najpierw zaznacz zgodę|Bitte zuerst zustimmen|Tick the consent box first'));else{let i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>ownPhoto(i.files[0]);i.click();return}}
 else if(a==='ownnoface'){own.face=own.tone='';ownFace=null;ownOk=false;ownApply()}
 else if(a==='owndone'){own.name=own.name.trim();ownApply();if(!ownSave()){show('own');return}gong();if(ownFrom==='rival'){if(hero!==OWN)enemy=OWN}else hero=OWN;show(ownFrom==='home'?'grow':ownFrom);if(ownFrom==='home')growFrom='home';return}
 else if(a==='ownkill'){if(!ownKill)ownKill=true;else{own=ownSaved=ownFace=null;try{localStorage.removeItem(OWNKEY)}catch{}for(let k of ['grow','owned','worn','belts'])delete meta[k][OWN];meta.n.heroes=meta.n.heroes.filter(i=>i!==OWN);keep();ownApply();show(ownFrom);return}}
 else if(a==='facego'){shotTake();return}
 else if(a.startsWith('face')){if(!shot)return;if(a==='facein')shotZoom(1.06);if(a==='faceout')shotZoom(1/1.06);if(a==='faceleft')shot.r-=.035;if(a==='faceright')shot.r+=.035;let c=ui.querySelector('#facepic');if(c)shotShow(c);return}
 else{let m=/^own(body|fem|fight|hair|hc|skin|gear)(\d)$/.exec(a);if(m){own[m[1]]=+m[2];ownApply()}}
 show('own')
}
// wyjście bez „Gotowe” przywraca zapisaną postać
function ownBack(){
 if(view==='face'){shot=null;show('own');return}
 let now=own&&JSON.stringify(own);if(now!==ownSaved){let face=own?.face;own=ownSaved?JSON.parse(ownSaved):null;ownApply();if(own?.face&&own.face!==face)ownLoad(()=>{ownApply();show(view)});else if(!own?.face)ownFace=null}show(ownFrom)
}
const ownCell=()=>'<button data-a="own" class="cell plus"><b>'+(own?'✎':'＋')+'</b><span>'+T(own?'Edytuj|Ändern|Edit':'Własna|Eigene|Your own')+'</span></button>';
