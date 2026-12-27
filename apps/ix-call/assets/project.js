'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],langs=['de','pl','en'],views=['start','app','flow','demo','guide','files'];
let lang=0,mode=0,graph=0,shot=0,view='start',selected='0',phase=.08,angle=0,drawer,last=0;
try{lang=Math.max(0,langs.indexOf(new URLSearchParams(location.search).get('lang')||localStorage.getItem('ix-call-lang')||navigator.language.slice(0,2)))}catch{}
const tr=k=>copy[k][lang],icons={
 start:'M3 10L12 3 21 10V21H15V14H9V21H3Z',flow:'M9 3H15V8H9ZM2 16H8V21H2ZM16 16H22V21H16ZM12 8V12M5 16V12H19V16',
 app:'M3 4H21V17H3ZM3 8H21M8 21H16M12 17V21',
 demo:[5,12,19].flatMap(x=>[5,12,19].map(y=>'M'+x+' '+y+'a1 1 0 1 0 .1 0')).join(' '),
 guide:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 down:'M12 3V15M7 10L12 15 17 10M3 15V20H21V15',
 sound:'M11 4L6 8H2V16H6L11 20ZM15 8Q19 12 15 16M18 5Q25 12 18 19',
 mute:'M11 4L6 8H2V16H6L11 20ZM15 9L21 15M21 9L15 15',
 vibrate:'M7 3H17V21H7ZM3 7V17M21 7V17',theme:'M12 3A9 9 0 1 0 12.01 3M12 3V21M15 7V17M18 10V14',
 play:'M6 4V20L19 12Z',pause:'M8 5V19M16 5V19'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#nav').innerHTML=views.map(v=>'<button data-go="'+v+'">'+ico(v==='files'?'down':v)+'<span data-i="'+v+'"></span></button>').join('');
all('[data-icon]').forEach(x=>x.innerHTML=ico(x.dataset.icon));
function selectScene(){
 all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.mode===mode));
 $('#film').href='media/'+(mode?'keys':'call')+'.mp4';
 $('#fallback').src='media/'+(mode?'keys':'call')+'.jpg';
 $('#render').setAttribute('aria-label',tr('scene'+mode)+' · 3D');
 $('#pause').innerHTML=ico(paused?'play':'pause');
 $('#pause').setAttribute('aria-label',tr(paused?'play':'pause'));
 if(drawer)drawer(phase,mode,angle)
}
function sceneLoop(now){
 if(!paused&&drawer&&view==='start'&&!document.hidden&&now-last>=32){
  phase=(phase+Math.min(90,now-last)/9000)%1;last=now;
  drawer(phase,mode,angle)
 }
 requestAnimationFrame(sceneLoop)
}
const cnv=$('#render');
let drag;
cnv.onpointerdown=e=>{drag=[e.clientX,angle];cnv.setPointerCapture(e.pointerId)};
cnv.onpointermove=e=>{if(drag){angle=Math.max(-.39,Math.min(.38,drag[1]+(e.clientX-drag[0])*.003));if(drawer)drawer(phase,mode,angle)}};
cnv.onlostpointercapture=()=>drag=null;
function chart(){
 all('[data-graph]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.graph===graph));
 $('#nodes').innerHTML=[0,1,2].map(n=>'<p>'+tr('flow'+(n+graph*3))+'</p>').join('');
 $('#map').src=$('#svgfile').href='media/'+(graph?'audio':'route')+'-'+langs[lang]+'.svg';
 $('#map').alt=tr(graph?'audiopath':'callpath');
}
function shots(){
 all('[data-shot]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.shot===shot));
 $('#shot').src='media/mac-'+(shot?'agents':'call')+'-'+langs[lang]+'.jpg';$('#shot').alt='iX Call · '+tr('app_s'+shot);
 $('#feats').innerHTML=tr('app_l').split('|').map(x=>'<li>'+x+'</li>').join('')
}
function simulate(){
 const names={'1':'Dot X','2':'Claude','3':'ChatGPT Voice','0':tr('menu'),'*':tr('end')};
 $('#keyset').innerHTML=['1','2','3','0','*'].map(k=>'<button data-key="'+k+'" class="btn '+(selected===k?'':'gh')+'" aria-pressed="'+(selected===k)+'"><span>'+k+'</span><b>'+names[k]+'</b></button>').join('');
 $('#active').textContent=names[selected];
 $('#action').textContent=tr(selected==='0'?'standby':selected==='*'?'stopped':'selected');
 $('#pulse').innerHTML=Array.from({length:43},(_,i)=>'<b style="height:'+(selected==='*'?2:5+85*Math.abs(Math.sin(.37*i+(+selected)*4))*Math.sin(i/43*Math.PI))+'%"></b>').join('')
}
function show(){
 view=views.includes(location.hash.slice(1))?location.hash.slice(1):'start';
 all('.view').forEach(e=>e.hidden=e.id!==view);
 all('[data-go]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===view));
 window.scrollTo(0,0);$('#'+view).scrollTop=0
}
function buttons(){
 const e=$('[data-ix-sound]');e.innerHTML=ico(e.getAttribute('aria-pressed')==='true'?'mute':'sound');
}
function translate(){
 document.documentElement.lang=langs[lang];
 all('[data-i]').forEach(e=>e.textContent=tr(e.dataset.i));
 all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===langs[lang]));
 all('[data-go]').forEach(b=>b.setAttribute('aria-label',tr(b.dataset.go)));
 all('button[data-icon]').forEach(b=>b.title=tr(b.dataset.icon));
 $('#accent').setAttribute('aria-label',tr('accent'));
 $('#steps').innerHTML=[1,2,3,4,5,6].map((n)=>'<details '+(n===1?'open':'')+'><summary>'+n+' · '+tr('g'+n)+'</summary><p>'+tr('p'+n)+'</p></details>').join('');
 $('#phone').src='media/'+(lang===1?'PL':'Dark')+'.png';
 const files=[['Mac Intel · 0.7.5','ZIP · '+tr('locked'),'mac'],['Android · 0.6','APK · '+tr('locked'),'apk'],[tr('src'),'APK + Mac · ZIP · '+tr('locked'),'set'],[tr('guide'),langs[lang].toUpperCase()+' · TXT','Guide-'+langs[lang].toUpperCase()+'.txt'],[tr('scene0')+' 3D','MP4','../media/call.mp4'],[tr('scene1')+' 3D','MP4','../media/keys.mp4']];
 $('#list').innerHTML=files.map(([name,ext,path],i)=>(LOCKED[path]?'<button type="button" class="btn '+(i?'gh':'')+'" data-lock="'+path+'" data-ix-click>':'<a class="btn gh" download data-ix-click href="files/'+path+'">')+'<b>'+name+'<small>'+ext+'</small></b><i>'+ico('down')+'</i>'+(LOCKED[path]?'</button>':'</a>')).join('');
 chart();shots();simulate();selectScene();buttons();show()
}
addEventListener('hashchange',show);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.lang){lang=langs.indexOf(d.lang);try{localStorage.setItem('ix-call-lang',d.lang)}catch{}translate()}
 if(d.lock)askPass(d.lock);
 if(d.go)location.hash=d.go;
 if(d.mode!==undefined){mode=+d.mode;angle=0;selectScene()}
 if(d.graph!==undefined){graph=+d.graph;chart()}
 if(d.shot!==undefined){shot=+d.shot;shots()}
 if(d.key){selected=d.key;simulate();$('#keyset [aria-pressed=true]').focus({preventScroll:true})}
 if(b.id==='pause'){paused=!paused;selectScene()}
 if('ixSound' in d)requestAnimationFrame(buttons)
});
$('#accent').value=ACCENT.get()||'#ff6a2b';
$('#accent').oninput=e=>ACCENT.set(e.target.value==='#ff6a2b'?null:e.target.value);
document.addEventListener('DOMContentLoaded',async()=>{
 translate();
 try{
  await Promise.all([$('#phone').decode(),$('#logo').decode(),document.fonts.ready]);
  drawer=Studio(cnv,$('#phone'),$('#logo'));selectScene();requestAnimationFrame(sceneLoop)
 }catch{drawer=null;cnv.hidden=$('#pause').hidden=true;$('#fallback').hidden=false}
});
