/* =========================================================
   IX Design System · ix-ui.js  (v1.0)
   Dźwięki kliknięć, motyw jasny/ciemny, suwaki, komunikaty.
   Podłącz na końcu <body>: <script src="ix-ui.js"></script>
   API: IX.sfx('click'|'toggle'|'tick'), IX.toast('tekst'),
        IX.setSound(true/false), IX.setTheme('auto'|'light'|'dark')
   ========================================================= */
window.IX=(()=>{
 const st={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
 /* --- dźwięki: krótki mechaniczny „klik” syntezowany w Web Audio (bez plików) --- */
 let AC=null,NB=null,SND=st.get('ix-snd',true),last=0;
 function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();NB=AC.createBuffer(1,AC.sampleRate*.06,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*.006))}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
 function snap(t,f,g,q){const a=AC,s=a.createBufferSource(),bp=a.createBiquadFilter(),v=a.createGain();s.buffer=NB;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(bp).connect(v).connect(a.destination);s.start(t);s.stop(t+.06)}
 function thump(t,f,g){const a=AC,o=a.createOscillator(),v=a.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.04);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(v).connect(a.destination);o.start(t);o.stop(t+.07)}
 function sfx(k){if(!SND)return;const a=ac();if(!a)return;const t=a.currentTime+.005;
  if(k==='tick'){const n=performance.now();if(n-last<38)return;last=n;snap(t,4200,.05,6);return}   // suwak
  if(k==='toggle'){snap(t,1900,.28,3);thump(t,180,.18);snap(t+.055,2600,.18,4);return}            // przełącznik
  snap(t,2300,.3,2.5);thump(t,150,.22)}                                                              // przycisk
 function setSound(on){SND=!!on;st.set('ix-snd',SND);document.querySelectorAll('[data-ix-sound]').forEach(b=>b.setAttribute('aria-pressed',!SND))}
 /* --- motyw --- */
 let TH=st.get('ix-theme','auto');
 function setTheme(t){TH=t;st.set('ix-theme',t);if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;document.querySelectorAll('[data-ix-theme]').forEach(b=>b.setAttribute('aria-pressed',t!=='auto'))}
 /* --- suwaki: pomarańczowe wypełnienie do gałki --- */
 const fill=el=>el.style.setProperty('--p',(el.value-el.min)/((el.max-el.min)||1)*100+'%');
 /* --- komunikat --- */
 function toast(t){let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
 /* --- automatyczne podpięcie --- */
 function init(){
  setTheme(TH);setSound(SND);
  document.querySelectorAll('input[type=range]').forEach(fill);
  document.addEventListener('input',e=>{const t=e.target;if(t.type==='range'){fill(t);sfx('tick')}else if(t.type==='checkbox')sfx('toggle')});
  document.addEventListener('click',e=>{const b=e.target.closest('button,.card,[data-ix-click]');if(!b)return;
   if(b.matches('[data-ix-theme]')){setTheme({auto:'dark',dark:'light',light:'auto'}[TH])}
   if(b.matches('[data-ix-sound]')){setSound(!SND);if(SND)sfx('toggle');return}
   const sg=b.closest('.seg');if(sg&&b.parentElement===sg){sg.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
   sfx('click')});
  document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')sfx('click')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 return{sfx,toast,setSound,setTheme,fill};
})();
