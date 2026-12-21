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
 /* Suwaki na dotyk: ruch w górę lub w dół przewija stronę, dopiero wyraźny ruch w bok przesuwa gałkę.
    Dotknięcie toru nie zmienia wartości. Suwak musi być w <div class="rg">. */
 let g=null;
 addEventListener('pointerdown',e=>{const box=e.target.closest&&e.target.closest('.rg'),r=box&&box.querySelector('input[type=range]');if(!r||r.disabled||e.target===r||e.button)return;
  g={r,box,x:e.clientX,y:e.clientY,v:+r.value,id:e.pointerId,on:false};if(e.pointerType==='mouse'){const b=r.getBoundingClientRect();g.v=+r.min+(e.clientX-b.left-12)/(b.width-24)*(r.max-r.min);g.on=true;put(g.v)}});
 function put(v){const r=g.r,o=r.value;r.value=v;if(r.value!==o)r.dispatchEvent(new Event('input',{bubbles:true}))}
 addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=Math.abs(e.clientY-g.y);
  if(!g.on){if(dy>10&&dy>Math.abs(dx)){g=null;return}if(Math.abs(dx)<10||Math.abs(dx)<dy*1.5)return;g.on=true;g.x=e.clientX;try{g.box.setPointerCapture(e.pointerId)}catch(_){}return}
  put(g.v+dx/Math.max(1,g.box.clientWidth-24)*(g.r.max-g.r.min))});
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(g&&e.pointerId===g.id){if(g.on&&k==='pointerup')g.r.dispatchEvent(new Event('change',{bubbles:true}));g=null}});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();
 return{buzz,feel,arm};
})();
