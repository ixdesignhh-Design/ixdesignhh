/* Strona prawna: język, kotwice (#impressum, #datenschutz, #agb, #widerruf) i cofnięcie zgody na osadzone treści. */
{
const S={get(k){try{return localStorage.getItem(k)}catch{return null}}};
const OK=['de','pl','en'],DONE={de:'Widerrufen. Inhalte laden erst wieder nach Ihrem Klick.',pl:'Cofnięto. Treści załadują się dopiero po Twoim kliknięciu.',en:'Withdrawn. Content loads again only after you click.'};
let q=new URLSearchParams(location.search).get('lang');
let lang=OK.includes(q)?q:OK.includes(S.get('ix-lang'))?S.get('ix-lang'):OK.includes((navigator.language||'').slice(0,2))?navigator.language.slice(0,2):'de';
const sec=()=>location.hash.slice(1).replace(/-(pl|en)$/,'');
function show(l,jump){
 lang=l;document.documentElement.lang=l;
 document.querySelectorAll('article').forEach(a=>a.hidden=a.lang!==l);
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===l)));
 if(jump)document.querySelector(`article[lang=${l}] [data-s="${CSS.escape(sec())}"]`)?.scrollIntoView({behavior:'instant'});
}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('ix-lang',b.dataset.lang)}catch{}show(b.dataset.lang,true)});
document.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=()=>{try{localStorage.removeItem('ix-embed')}catch{}b.nextElementSibling.textContent=DONE[lang]});
show(lang,!!location.hash);
}
