// Pokaz: nagrana rozmowa trafia do tych samych dwóch kanałów co prawdziwa.
{
 const load=n=>fetch('./voice/'+LANG+'-'+n+'.mp3').then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()});
 let files;
 $('talk').onclick=async()=>{
 stop();const id=generation;mode='dialog';updateUI('Zaczynam…');$('talk').classList.add('on');wake();
 try{
 const c=ctx=new AudioContext();const running=c.resume();
 const [q1,a1,q2,a2]=await Promise.all((await (files||(files=Promise.all(['q1','a1','q2','a2'].map(load))))).map(b=>c.decodeAudioData(b.slice(0))));await running;
 if(id!==generation)return;
 an=c.createAnalyser();an.fftSize=2048;earAn=c.createAnalyser();earAn.fftSize=2048;earCtx={sampleRate:c.sampleRate,close:async()=>{}};
 mind.reset(performance.now());mind.ear.reset();mind.patience=3500;
 const lag=c.createDelay(1);lag.delayTime.value=.05;lag.connect(c.destination);
 const play=(b,to)=>new Promise(r=>{const s=c.createBufferSource();s.buffer=b;s.connect(to);s.connect(lag);s.onended=r;s.start();play.now=s});
 const wait=t=>new Promise(r=>setTimeout(r,t)),alive=()=>id===generation;
 mind.t0=performance.now();
 await wait(1200);if(!alive())return;await play(q1,earAn);await wait(520);if(!alive())return;
 const first=play(a1,an),voiceNode=play.now;await wait(5200);if(!alive())return;
 const cut=play(q2,earAn);await wait(420);if(!alive())return;voiceNode.stop();await cut;await wait(480);if(!alive())return;
 await play(a2,an);await wait(32000);if(alive())stop();
 }catch(e){if(id===generation)fail('Nie udało się odtworzyć pokazu.')}
 };
 new MutationObserver(()=>{if(!mode)$('talk').classList.remove('on')}).observe($('status'),{childList:true,characterData:true,subtree:true});
}
