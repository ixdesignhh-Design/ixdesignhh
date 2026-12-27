/* IX · accent.js – kolor akcentu wybrany przez odwiedzającego (zapamiętany na urządzeniu, klucz „ix-accent”).
   Wczytywany w <head>, żeby strona nie mignęła pomarańczem. Bez wyboru zostają kolory z ix-ui.css.
   Jasność tekstów i napisów na przyciskach dobiera się sama, żeby każdy kolor był czytelny.
   API: ACCENT.get(), ACCENT.set('#1f8fff' | null) */
window.ACCENT=(()=>{
 const KEY='ix-accent',R=document.documentElement,LIGHT=[228,230,235],DARK=[31,33,39],INK=[21,23,28],WHITE=[255,255,255];
 const V=['--acc','--acc2','--accg','--accglow','--onacc','--acc-d','--accg-d','--onacc-d'];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=c=>'rgb('+c.map(Math.round).join(' ')+')',mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
 const lum=c=>{const[r,g,b]=c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
 const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 /* przyciemnia (jasne tło) lub rozjaśnia (ciemne tło) aż do wymaganego kontrastu */
 const fit=(c,bg,min)=>{const to=lum(bg)>.4?[0,0,0]:WHITE;for(let k=0;k<=1;k+=.04){const m=mix(c,to,k);if(con(m,bg)>=min)return m}return to};
 const valid=h=>typeof h==='string'&&/^#[0-9a-f]{6}$/i.test(h);
 let cur=null;
 function paint(h){cur=valid(h)?h.toLowerCase():null;
  if(!cur){V.forEach(v=>R.style.removeProperty(v));delete R.dataset.acc;return}
  const c=rgb(cur),side=bg=>{const f=fit(c,bg,1.12),hi=mix(f,WHITE,.22),mid=mix(f,WHITE,.11);return{t:css(fit(c,bg,3)),f:css(f),hi:css(hi),on:css(con(WHITE,mid)>=2.6?WHITE:INK)}},l=side(LIGHT),d=side(DARK),ld=k=>`light-dark(${l[k]},${d[k]})`;
  const s={'--acc':ld('t'),'--acc2':ld('hi'),'--accg':`linear-gradient(135deg,${ld('hi')},${ld('f')})`,'--accglow':`0 6px 18px rgb(${c.join(' ')} / .35)`,'--onacc':ld('on'),'--acc-d':d.t,'--accg-d':`linear-gradient(135deg,${d.hi},${d.f})`,'--onacc-d':d.on};
  for(const k in s)R.style.setProperty(k,s[k]);R.dataset.acc=''}
 function set(h){paint(h);try{cur?localStorage.setItem(KEY,JSON.stringify(cur)):localStorage.removeItem(KEY)}catch(e){}}
 const load=()=>{let h=null;try{h=JSON.parse(localStorage.getItem(KEY))}catch(e){}paint(h)};
 /* miejsca, w których ix-ui.css ma kolor wpisany na stałe; #hero i #pmedia są zawsze ciemne */
 const st=document.createElement('style'),A=':root[data-acc] ',th='background:var(--accg)!important;box-shadow:0 0 0 5px var(--bg),0 3px 10px rgba(0,0,0,.35)!important';
 st.textContent=`${A}:is(#hero,#pmedia){--acc:var(--acc-d);--accg:var(--accg-d);--onacc:var(--onacc-d)}${A}.btn:not(.gh),${A}.seg button[aria-pressed=true],${A}.prev button.x::after{color:var(--onacc)}${A}.seg button[aria-pressed=true]{box-shadow:var(--accglow)}${A}input[type=range]::-webkit-slider-thumb{${th}}${A}input[type=range]::-moz-range-thumb{${th}}`;
 document.head.append(st);load();
 addEventListener('storage',e=>{if(e.key===KEY||e.key===null)load()}); /* inne karty i aplikacje w ramce */
 return{get:()=>cur,set}})();
