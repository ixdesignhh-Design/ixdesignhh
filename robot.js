/* IX · robot.js – ekran „Robot X na żywo”. Ładuje apps/robot-x/index.html (oryginał bez zmian),
   chowa jego panel i steruje nim z naszego panelu. Nowa wersja modelu: podmień tylko tamten plik. */
window.ROBOT=(()=>{
const $=i=>document.getElementById(i),SRC='apps/robot-x/index.html';
const HIDE='.top,.panel,.joy,.hud,#map,#lim,.view>button{display:none!important}.app{grid-template:minmax(0,1fr)/minmax(0,1fr)!important}';
const MOVE=[['s0',-35,35,'°'],['s1',-35,35,'°'],['s3',-170,170,'°'],['s2',-70,40,' mm']];
const PRE=['Cześć','Radość','Ciekawość','Zdziwienie','Smutek','Złość','Senność','Taniec','Tak','Nie'];
let fr=null,doc=null,lang='',shell=true,live=false,shown=false;
const t=()=>T[document.documentElement.lang]||T.de;
const q=s=>doc&&doc.querySelector(s);
const zero=()=>{for(const[k]of MOVE){const r=$('rx_'+k);if(!r)continue;r.value=0;r.oninput(true)}};
const preset=n=>{const b=doc&&[...doc.querySelectorAll('#pre button')].find(b=>b.textContent.trim()===n);if(!b)return;live=false;zero();b.click();marks()};
function marks(){$('rx_shell').setAttribute('aria-pressed',String(!shell));$('rx_live').setAttribute('aria-pressed',String(live));
 $('rx_shell').firstChild.textContent=shell?t().rx.open:t().rx.close;$('rx_live').firstChild.textContent=live?t().rx.stop:t().rx.live}
function panel(){const x=t().rx;if(lang===x.h)return;lang=x.h;
 $('rx_moves').replaceChildren(...MOVE.map(([k,a,b,u],i)=>{const old=$('rx_'+k),v=old?+old.value:0,out=el('b',{},v+u),r=el('input',{type:'range',id:'rx_'+k,min:a,max:b,step:1,value:v,'aria-label':x.m[i]});
  r.oninput=quiet=>{out.textContent=r.value+u;IX.fill(r);if(quiet===true)return;const s=q('#'+k);if(!s)return;if(live){live=false;q('#bAnim').click();marks()}s.value=r.value;s.dispatchEvent(new Event('input',{bubbles:true}))};
  IX.fill(r);return el('div',{class:'rxm'},el('span',{},x.m[i]),el('div',{class:'rg'},r),out)}));
 $('rx_pre').replaceChildren(...PRE.map((n,i)=>el('button',{class:'pill',onclick(){preset(n)}},x.p[i])));
 marks()}
function load(){if(fr)return;shell=true;live=false;
 const wait=el('p',{class:'rxl'},t().rx.wait);fr=el('iframe',{src:SRC,title:'Robot X 3D'});fr.style.opacity=0;
 fr.onload=()=>{try{doc=fr.contentDocument;if(!doc.querySelector('#pre'))throw 0;const s=doc.createElement('style');s.textContent=HIDE;doc.head.append(s);
   const view=()=>{fr.contentWindow.dispatchEvent(new Event('resize'));[...doc.querySelectorAll('.view>button')].at(-1)?.click()};
   setTimeout(()=>{view();fr.style.opacity=1;wait.remove();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>preset('Cześć'),500)},350)}
  catch(e){doc=null;fr.style.opacity=1;wait.remove()}};
 $('rx_stage').prepend(wait,fr)}
$('rx_shell').onclick=()=>{if(!doc)return;q('#bShell').click();shell=!shell;marks()};
$('rx_live').onclick=()=>{if(!doc)return;zero();q('#bAnim').click();live=!live;marks()};
$('rx_wow').onclick=()=>preset('Pokaz WOW');
$('rx_zero').onclick=()=>{if(!doc)return;q('#bReset').click();live=false;zero();marks()};
return{show(v){if(v)panel();if(v===shown)return;shown=v;if(v)load();else if(fr){fr.remove();fr=doc=null;$('rx_stage').querySelector('.rxl')?.remove();zero()}}}
})();
