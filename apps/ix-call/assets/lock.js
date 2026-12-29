/* Pliki na hasło. Ten sam format .ixlock co w shared.js strony (AES-GCM, klucz przez PBKDF2). Hasła nie ma w plikach strony. */
const LOCKED={
 "apk": [
  "files/ix-call-apk-b998a821.ixlock",
  "IX-Call-Android-0.6.apk"
 ],
 "mac": [
  "files/ix-call-mac-8b77344e.ixlock",
  "IX-Call-Mac-0.7.5.zip"
 ],
 "set": [
  "files/ix-call-set-bec925a8.ixlock",
  "IX-Call-0.7.5-Mac-Android.zip"
 ]
};
async function openLocked(buf,pass){
 const b=new Uint8Array(buf),c=crypto.subtle,p=pass.normalize('NFC').toUpperCase().replace(/[\s\-–—]/g,'');
 const k=await c.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);
 const key=await c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b.slice(0,16),iterations:600000},k,{name:'AES-GCM',length:256},false,['decrypt']);
 return c.decrypt({name:'AES-GCM',iv:b.slice(16,28)},key,b.slice(28))
}
function askPass(id){
 const [url,file]=LOCKED[id],dlg=$('#pw');
 dlg.innerHTML='<form><h2 id="pw_t">'+file+'</h2><p>'+tr('pw_p')+'</p><label for="pw_in">'+tr('pw_l')+'</label><input id="pw_in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="pw_err"><p id="pw_err" role="alert"></p><button class="btn c" type="submit">'+tr('pw_go')+'</button><a class="btn gh c" target="_blank" rel="noopener" href="https://wa.me/491633909541?text='+encodeURIComponent(tr('pw_msg')+file)+'">'+tr('pw_ask')+'</a><button class="btn gh c" type="button" id="pw_x">'+tr('pw_x')+'</button></form>';
 const inp=$('#pw_in'),err=$('#pw_err'),go=dlg.querySelector('[type=submit]');
 $('#pw_x').onclick=()=>dlg.close();
 dlg.querySelector('form').onsubmit=async e=>{
  e.preventDefault();if(go.disabled)return;if(!inp.value.trim()){inp.focus();return}
  err.textContent='';go.disabled=true;go.textContent=tr('pw_w');
  const fail=k=>{err.textContent=tr(k);go.disabled=false;go.textContent=tr('pw_go');inp.select()};
  let buf,out;
  try{const r=await fetch('../../'+url);if(!r.ok)throw 0;buf=await r.arrayBuffer()}catch{return fail('pw_net')}
  try{out=await openLocked(buf,inp.value)}catch{return fail('pw_bad')}
  const u=URL.createObjectURL(new Blob([out])),a=document.createElement('a');
  a.href=u;a.download=file;document.body.append(a);a.click();a.remove();IXCOUNT.download('ixcall-'+id);setTimeout(()=>URL.revokeObjectURL(u),60000);dlg.close()
 };
 dlg.showModal();inp.focus()
}
