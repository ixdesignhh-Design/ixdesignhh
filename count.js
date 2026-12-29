/* Licznik odwiedzin i pobrań. Liczby trzyma darmowa usługa Abacus (bez konta i bez ciasteczek).
   Wysyłamy tylko nazwę licznika. Gdy usługa nie odpowiada, liczby się nie pokazują, a strona działa dalej. */
{
const API='https://abacus.jasoncameron.dev/',NS='ix-studio.de',cache={};
const live=/(^|\.)ix-studio\.de$|^ixdesignhh-design\.github\.io$/.test(location.hostname);
const call=async(m,k)=>{
 const r=await fetch(API+m+'/'+NS+'/'+k,{credentials:'omit',referrerPolicy:'no-referrer',keepalive:m==='hit',cache:'no-store'});
 if(r.status===404)return 0;
 if(!r.ok)throw new Error(r.status);
 return (await r.json()).value;
};
const get=k=>cache[k]||(cache[k]=call('get',k).catch(()=>{delete cache[k];return null}));
const hit=async k=>{
 if(!live)return get(k);
 const p=call('hit',k).catch(()=>null),v=await p;
 if(v!=null)cache[k]=Promise.resolve(v);
 return v;
};
window.IXCOUNT={get,
 /* odświeżenie strony i powrót z podstrony nie liczą się jako nowe odwiedziny */
 visit(){
  const n=performance.getEntriesByType('navigation')[0],own=document.referrer.startsWith(location.origin+'/');
  return n&&n.type!=='navigate'||own||self!==top?get('visits'):hit('visits');
 },
 download(id){return Promise.all([hit('downloads'),hit('dl-'+id)]).then(v=>{dispatchEvent(new CustomEvent('ix-count',{detail:id}));return v})}
};
}
