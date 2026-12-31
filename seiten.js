/* Strony projektów: licznik i język przy przejściu na stronę główną */
window.IXCOUNT&&IXCOUNT.visit();
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 if(a.dataset.dl&&window.IXCOUNT)IXCOUNT.download(a.dataset.dl);
 if('home'in a.dataset)try{localStorage.setItem('ix-lang',document.documentElement.lang)}catch(x){}
});
