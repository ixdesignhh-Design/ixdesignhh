/* IX · fx.js – wibracje (haptyka) dopasowane do dźwięków z ix-ui.js.
   Android: navigator.vibrate. iPhone: systemowy przełącznik <input switch>, bo Safari nie ma vibrate().
   Od iOS 26.5 działa tylko prawdziwe dotknięcie przełącznika, dlatego przyciski dostają niewidoczny przełącznik. */
window.FX=(()=>{
 const KEY='ix-haptic';
 let on=true,last=0,touched=false,lab=null;
 try{on=localStorage.getItem(KEY)!=='false'}catch(e){}
 const vib=typeof navigator.vibrate==='function';
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 const PAT={tick:7,click:14,toggle:[12,45,20],done:[18,60,18,60,30]};
 const mkSwitch=()=>{const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;i.dataset.fx='';i.setAttribute('aria-hidden','true');return i};
 function iosTap(){
  if(!lab){lab=document.createElement('label');lab.setAttribute('aria-hidden','true');lab.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';lab.append(mkSwitch());document.body.append(lab)}
  lab.click()}
 function buzz(k){
  if(!on||!touched)return;
  const n=performance.now();if(k==='tick'&&n-last<38)return;last=n;
  if(vib)navigator.vibrate(PAT[k]||14);else if(ios)iosTap()}
 /* dźwięk + wibracja razem, dla zdarzeń, których ix-ui.js sam nie obsługuje */
 function feel(k){if(!touched)return;window.IX&&IX.sfx(k==='done'?'toggle':k);buzz(k)}
 function mark(){document.querySelectorAll('[data-fx-haptic]').forEach(b=>{b.hidden=!(vib&&navigator.maxTouchPoints>0||ios);b.setAttribute('aria-pressed',!on)});document.documentElement.classList.toggle('fx-off',!on)}
 function set(v){on=v;try{localStorage.setItem(KEY,v)}catch(e){}mark();buzz('toggle')}
 /* iPhone: niewidoczny przełącznik na małych przyciskach (nie na kartach, żeby nie blokować przewijania) */
 function arm(root=document){if(!ios)return;root.querySelectorAll('button.ib,button.btn,.seg button').forEach(b=>{
   if(b.querySelector('[data-fx]'))return;const i=mkSwitch();i.className='fx-sw';b.append(i)})}
 const own=e=>e.target.dataset&&'fx' in e.target.dataset;
 addEventListener('pointerdown',()=>{touched=true},{capture:true,passive:true});
 addEventListener('keydown',()=>{touched=true},true);
 /* pomocnicze przełączniki nie mogą wywoływać zdarzeń formularza */
 for(const t of ['input','change'])document.addEventListener(t,e=>{if(own(e))e.stopImmediatePropagation()},true);
 addEventListener('click',e=>{if(lab&&lab.contains(e.target))e.stopImmediatePropagation()},true);
 document.addEventListener('input',e=>{const t=e.target;if(t.type==='range')buzz('tick');else if(t.type==='checkbox')buzz('toggle')});
 document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')buzz('click')});
 document.addEventListener('click',e=>{const b=e.target.closest('button,.card,[data-ix-click]');if(!b)return;
  if(b.matches('[data-fx-haptic]')){set(!on);return}
  if(!own(e))buzz('click')});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();
 return{buzz,feel,arm};
})();
