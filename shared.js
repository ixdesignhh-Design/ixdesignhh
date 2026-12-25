/* Wspólne dla strony i panelu */
const OS={android:'Android',ios:'iPhone & iPad',windows:'Windows',macos:'macOS',linux:'Linux',esp:'ESP32',html:'HTML / ZIP',files:'STL, SVG, DXF'};
const CATS=['rlcd','prototype','software','electronics','print3d','laser','web','print','other'];
const OSI={android:'<path d="M5 11a7 7 0 0 1 14 0v7H5z"/><path d="m7.5 5.5-1.5-2M16.5 5.500l1.5-2M9.5 9.500h.01M14.5 9.500h.01"/>',ios:'<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',windows:'<path d="M4 6.5 11 5.500v6H4zM13 5.200l7-1v7.300h-7zM4 13.500h7v6l-7-1zM13 13.500h7v7.300l-7-1z"/>',macos:'<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>',linux:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M12 15h5"/>',esp:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.500 6V3M14.500 6V3M9.500 21v-3M14.500 21v-3M6 9.500H3M6 14.500H3M21 9.500h-3M21 14.500h-3"/>',html:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',files:'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.5 8 4.5 8-4.500M12 12v9"/>'};
const BRAND={
 youtube:'<path d="M23.5 6.200a3 3 0 0 0-2.1-2.100C19.5 3.5 12 3.5 12 3.500s-7.5 0-9.4.6A3 3 0 0 0 .5 6.200C0 8.1 0 12 0 12s0 3.9.5 5.800a3 3 0 0 0 2.1 2.100c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.100c.5-1.9.5-5.8.5-5.800s0-3.9-.5-5.800zM9.5 15.600V8.400l6.3 3.600z"/>',
 instagram:'<path fill-rule="evenodd" d="M7 1h10a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6zm0 2.200A3.8 3.8 0 0 0 3.2 7v10A3.8 3.8 0 0 0 7 20.800h10a3.8 3.8 0 0 0 3.8-3.800V7A3.8 3.8 0 0 0 17 3.200zM12 6.200a5.8 5.8 0 1 1 0 11.6 5.8 5.8 0 0 1 0-11.600zm0 2.100a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.400zM18 4.700a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.600z"/>',
 tiktok:'<path d="M12.5 0h4c.1 1.6.6 3.1 1.8 4.2 1.1 1.1 2.7 1.6 4.2 1.800v4a10 10 0 0 1-6-2v8a7.5 7.5 0 1 1-6.5-7.400v4.200a3.4 3.4 0 1 0 2.5 3.200z"/>',
 video:'<path d="M7 4v16l13-8z"/>'};
const NAMES={youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok'};
/* link z YouTube / Instagram / TikTok -> {type,key,embed} albo null */
function parseSocial(s){
 let u;try{u=new URL(s.trim())}catch(e){return null}
 if(!/^https?:$/.test(u.protocol))return null;
 const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname;let m;
 if(h==='youtu.be'||h==='youtube.com'||h==='youtube-nocookie.com'){
  const id=h==='youtu.be'?p.slice(1).split('/')[0]:u.searchParams.get('v')||(m=p.match(/^\/(?:shorts|embed|live)\/([\w-]+)/))&&m[1];
  return /^[\w-]{11}$/.test(id||'')?{type:'youtube',key:id,embed:`https://www.youtube-nocookie.com/embed/${id}`}:null}
 if(h==='instagram.com'&&(m=p.match(/^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/))){const k=m[1]==='reels'?'reel':m[1];return{type:'instagram',key:m[2],embed:`https://www.instagram.com/${k}/${m[2]}/embed/`}}
 if(h==='tiktok.com'&&(m=p.match(/\/(?:video|photo)\/(\d+)/)))return{type:'tiktok',key:m[1],embed:`https://www.tiktok.com/player/v1/${m[1]}`};
 return null}
/* tylko bezpieczne adresy: https albo plik z tej strony */
const safeUrl=s=>{try{const u=new URL(s,location.href);return /^https?:$/.test(u.protocol)?s:''}catch(e){return''}};
/* tekst w wybranym języku, a gdy go brak, w dowolnym wypełnionym */
const pickText=(o,l)=>typeof o==='string'?o:o?(o[l]||o.de||o.pl||o.en||''):'';
/* element: el('a',{class:'x',href:'..'},dzieci…) – teksty zawsze jako tekst */
function el(t,a={},...c){const e=document.createElement(t);for(const k in a){if(a[k]==null||a[k]===false)continue;if(k==='html')e.innerHTML=a[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k]===true?'':a[k])}e.append(...c.flat().filter(x=>x!=null&&x!==''));return e}
const svg=(p,c)=>{const s=document.createElement('span');s.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"${c?` class="${c}"`:''}>${p}</svg>`;return s.firstChild};
/* ikony kategorii dla projektów bez zdjęcia */
const CATI={rlcd:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 9h6M7 12h4M7 15h8"/><circle cx="17" cy="10" r="1.500"/>',prototype:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/>',software:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 13l-2 2 2 2M15 13l2 2-2 2"/>',electronics:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',print3d:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',laser:'<path d="M12 3v9"/><circle cx="12" cy="14" r="2"/><path d="M4 20h16M7 17l-2-2M17 17l2-2"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',print:'<path d="M5 6h11v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M16 9h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-2"/>',other:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>'};
/* pliki na hasło: szyfrowane w przeglądarce (AES-GCM, klucz z hasła przez PBKDF2), na serwerze leży tylko zaszyfrowana wersja.
   Hasła nie ma nigdzie w plikach strony. Wielkość liter, odstępy i myślniki nie mają znaczenia. */
const passNorm=s=>s.normalize('NFC').toUpperCase().replace(/[\s\-–—]/g,'');
async function passKey(pass,salt){const c=crypto.subtle,k=await c.importKey('raw',new TextEncoder().encode(passNorm(pass)),'PBKDF2',false,['deriveKey']);
 return c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function lockFile(buf,pass){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},await passKey(pass,salt),buf);return new Blob([salt,iv,d])}
async function openFile(buf,pass){const b=new Uint8Array(buf);return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(16,28)},await passKey(pass,b.slice(0,16)),b.slice(28))}
const randPass=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',o=[];while(o.length<16){const x=crypto.getRandomValues(new Uint8Array(1))[0];if(x<248)o.push(A[x%31])}return o.join('').replace(/(.{4})(?=.)/g,'$1-')};
