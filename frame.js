/* Zrzuty ekranu aplikacji w ramce telefonu na tle IX. Używa tego panel, a ręcznie: tools/app-shots.js
   IXFrame.one(img)  → pionowa grafika z jednym telefonem
   IXFrame.set(imgs) → pozioma okładka z trzema telefonami (środkowy na wierzchu)
   Drugi parametr „cut” (0–1): pokaż tylko górną część ekranu, telefon wychodzi poza dolną krawędź. */
{
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function back(g,w,h){
 g.fillStyle='#17181c';g.fillRect(0,0,w,h);
 const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(23,24,28,0)');g.fillStyle=q;g.fillRect(0,0,w,h)};
 glow(w*.5,h*.08,h*.75,'rgba(74,80,96,.55)');glow(w*.88,h*.96,h*.62,'rgba(255,106,43,.5)');glow(w*.06,h*.8,h*.45,'rgba(255,106,43,.14)')}
/* telefon: x,y = lewy górny róg obudowy, w = szerokość obudowy */
function phone(g,img,x,y,w,shade=0){
 const b=w*.026,r=w*.115,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,sw=w-2*b,sh=sw*ih/iw,h=sh+2*b;
 g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=w*.12;g.shadowOffsetY=w*.05;g.fillStyle='#0b0c0f';rr(g,x,y,w,h,r);g.fill();g.restore();
 const m=g.createLinearGradient(x,y,x+w,y+h);m.addColorStop(0,'#6d727d');m.addColorStop(.35,'#2b2e35');m.addColorStop(.7,'#4a4e58');m.addColorStop(1,'#24262c');
 g.fillStyle=m;g.fillRect(x+w-1,y+h*.2,w*.009+1,h*.09);g.fillRect(x+w-1,y+h*.32,w*.009+1,h*.05);
 rr(g,x,y,w,h,r);g.fill();const e=w*.008;g.fillStyle='#07080a';rr(g,x+e,y+e,w-2*e,h-2*e,r-e);g.fill();
 g.save();rr(g,x+b,y+b,sw,sh,r-b);g.clip();g.imageSmoothingQuality='high';g.drawImage(img,x+b,y+b,sw,sh);
 if(shade){g.fillStyle=`rgba(12,13,16,${shade})`;g.fillRect(x,y,w,h)}g.restore();
 return h}
const ratio=(img,w)=>{const b=w*.026;return(w-2*b)*(img.naturalHeight||img.height)/(img.naturalWidth||img.width)+2*b};
function fitW(img,maxW,maxH){let w=maxW;const h=ratio(img,w);return h>maxH?w*maxH/h:w}
function one(img,cut=1){const W=1200,H=1500,c=canvas(W,H),g=c.getContext('2d');back(g,W,H);
 const m=70,w=Math.min(fitW(img,W*.8,(H-(cut<1?m:2*m))/cut),W*.8),h=ratio(img,w);phone(g,img,(W-w)/2,cut<1?m:(H-h)/2,w);return c}
function set(imgs,cut=[]){const W=1600,H=1200,c=canvas(W,H),g=c.getContext('2d');back(g,W,H);
 const at=(i,cx,mh)=>{const im=imgs[i];if(!im)return;const k=cut[i]||1,top=(H-mh)/2,w=fitW(im,W*.38,(k<1?H-top:mh)/k);phone(g,im,cx-w/2,k<1?top:(H-ratio(im,w))/2,w,i?.22:0)};
 at(1,W*.2,H*.78);at(2,W*.8,H*.78);at(0,W*.5,H*.91);return c}
window.IXFrame={one,set}}
