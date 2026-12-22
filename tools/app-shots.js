#!/usr/bin/env node
/* Zrzuty ekranu aplikacji → grafiki na stronę (ramka telefonu, tło IX).
   node tools/app-shots.js NAZWA ekran1.png ekran2.png:0.74 ekran3.png
   Pierwszy ekran jest w środku okładki. „:0.74” pokazuje tylko górne 74% ekranu.
   Wynik: media/p/NAZWA-0.jpg (okładka), -1, -2… i miniatury -t.jpg. Wymaga Playwright. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
(async()=>{const[name,...a]=process.argv.slice(2);if(!name||!a.length)throw new Error('Podaj nazwę i zrzuty ekranu.');
 const l=a.map(x=>{const m=x.match(/^(.*?)(?::([\d.]+))?$/);return{src:`data:image/${/png$/i.test(m[1])?'png':'jpeg'};base64,`+fs.readFileSync(m[1],'base64'),cut:+m[2]||1}});
 const b=await chromium.launch(),p=await b.newPage();await p.addScriptTag({path:path.join(root,'frame.js')});
 const out=await p.evaluate(async l=>{const im=await Promise.all(l.map(async x=>{const i=new Image();i.src=x.src;await i.decode();return i}));
  const c=[IXFrame.set(im,l.map(x=>x.cut)),...im.map((i,k)=>IXFrame.one(i,l[k].cut))];
  return c.map(c=>{const t=document.createElement('canvas'),k=560/Math.max(c.width,c.height);t.width=c.width*k;t.height=c.height*k;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,t.width,t.height);return[c.toDataURL('image/jpeg',.86),t.toDataURL('image/jpeg',.8)]})},l);
 out.forEach((o,i)=>o.forEach((d,k)=>fs.writeFileSync(path.join(root,`media/p/${name}-${i}${k?'-t':''}.jpg`),Buffer.from(d.split(',')[1],'base64'))));await b.close();console.log('gotowe:',out.length)})()
