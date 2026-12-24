/* Przydział pinów, testy zgodności i generator kodu. Bez dostępu do strony, więc da się sprawdzać w Node. */
import{BOARDS,CHIP,pins,rate,analog}from'./boards.js';
import{byId}from'./modules.js';
export const board=id=>BOARDS.find(b=>b.id===id)||BOARDS[0];
const role=r=>r.replace('5',''),BUS=['sda','scl','sck','miso','mosi'];
export const nm=(x,L)=>typeof x==='object'?x[L]:x;
/* projekt: {board, wifi, ext, items:[{id,uid,addr?,v?,div?,shift?,mux?,pins?}]} -> items z polami res */
export function solve(pr){const b=board(pr.board),c=CHIP[b.chip],hdr=new Set(pins(b).filter(p=>p.g!=null).map(p=>p.g)),taken=new Set();
 const items=pr.items.map(it=>({...it,m:byId[it.id]})).filter(it=>it.m);
 const need=r=>items.some(it=>it.m.p.some(p=>p[1]===r)),bus={};
 if(need('sda')){[bus.sda,bus.scl]=b.i2c;taken.add(bus.sda);taken.add(bus.scl)}
 if(need('sck')||need('mosi')||need('miso')){if(b.spi.length){[bus.sck,bus.miso,bus.mosi]=b.spi;for(const r of['sck','miso','mosi'])if(need(r))taken.add(bus[r])}}
 for(const it of items)for(const[n]of it.m.p){const g=it.pins?.[n];if(g!=null)taken.add(g)}
 const cand=[...hdr].filter(g=>rate(b,g)<9&&!(b.id==='esp32cam'&&g===4));
 const pickPin=(r,it)=>{const R=role(r),ok=cand.filter(g=>!taken.has(g)&&(R==='adc'?analog(b,g)&&!(analog(b,g)===2&&pr.wifi!==false):g!=='A0')&&(R==='in'||R==='adc'||!c.inOnly.includes(g))&&(R==='adc'||!c.aOnly?.includes(g))&&!(it.m.pu&&c.inOnly.includes(g)));
  const w=g=>rate(b,g)+(R==='in'&&!it.m.pu&&c.inOnly.includes(g)?-.5:0)+(R!=='adc'&&analog(b,g)===1?.4:0)+(R==='out'&&it.m.boot&&c.strap[g]?3:0)+(c.avr&&R!=='adc'?g===10||g===53?1:0:0);ok.sort((x,y)=>w(x)-w(y));return ok[0]};
 /* najpierw analogowe, bo mają najmniej możliwości */
 const order=[...items].sort((x,y)=>Number(y.m.p.some(p=>role(p[1])==='adc'))-Number(x.m.p.some(p=>role(p[1])==='adc')));
 /* Mega: porty szeregowe mają stałe piny */
 let hw=0;if(c.hw)for(const it of items)if(it.m.uart&&hw<c.hw.length){it.hw=c.hw[hw];it._hw=++hw;it.hw.forEach(g=>taken.add(g))}
 for(const it of order){it.res={};for(const[n,r]of it.m.p){if(BUS.includes(r)){it.res[n]=bus[r];continue}let g=it.pins?.[n];if(g==null&&it.hw&&(role(r)==='in'||role(r)==='out'))g=it.hw[role(r)==='in'?0:1];if(g==null){g=pickPin(r,it);if(g!=null)taken.add(g)}it.res[n]=g}}
 for(const it of items){it.volt=it.v||(c.v5?(it.m.v.includes(5)||it.m.any5?5:3.3):it.m.v.includes(3.3)&&(it.m.prefer3||it.m.v[0]===3.3)?3.3:it.m.v[0]);it.adr=it.m.i2c?(it.addr??it.m.i2c[0]):null}
 return{b,c,items,bus}}
const hx=a=>'0x'+a.toString(16).toUpperCase().padStart(2,'0');
/* wynik: [{lv:'err'|'warn'|'ok', k:klucz tekstu, a:[argumenty], fix?:{...}}] */
export function check(pr,L='pl'){const s=solve(pr),{b,c,items}=s,out=[],N=it=>nm(it.m.name,L),add=(lv,k,a=[],fix,uids=[])=>out.push({lv,k,a,fix,uids});
 if(!items.length)return{...s,out,power:power(pr,s)};
 /* piny */
 const use={};for(const it of items)for(const[n,r]of it.m.p){const g=it.res[n];if(g==null){if(BUS.includes(r))add('err','nobus',[N(it),n],null,[it.uid]);else add('err',role(r)==='adc'?'noadc':'nopin',[N(it),n],role(r)==='adc'?{add:'ads1115'}:{add:'mcp23017'},[it.uid]);continue}
  (use[g]??=[]).push({it,n,r})}
 const lab=g=>{const p=pins(b).find(p=>p.g===g);return c.avr?String(p?p.n:g):p?(String(p.n)===String(g)?'GPIO'+g:p.n+' (GPIO'+g+')'):'GPIO'+g};
 for(const[gs,u]of Object.entries(use)){const g=isNaN(gs)?gs:+gs,own=u.filter(x=>!BUS.includes(x.r)),f=u[0],ids=u.map(x=>x.it.uid);
  if(own.length&&u.length>1)add('err','dup',[lab(g),[...new Set(u.map(x=>N(x.it)))].join(' + ')],{auto:own.map(x=>[x.it.uid,x.n])},ids);
  if(c.never.includes(g))add('err','flash',[lab(g),N(f.it)],{auto:own.map(x=>[x.it.uid,x.n])},ids);
  else if(b.used?.[g])add('err','used_'+b.used[g],[lab(g),N(f.it)],{auto:own.map(x=>[x.it.uid,x.n])},ids);
  if(b.cond?.[g])add('warn','cond_'+b.cond[g],[lab(g),N(f.it)],null,ids);
  if(c.inOnly.includes(g)&&u.some(x=>['out','io','cs','sck','mosi','sda','scl'].includes(role(x.r))||x.it.m.pu))add('err','inonly',[lab(g),N(f.it)],{auto:own.map(x=>[x.it.uid,x.n])},ids);
  if(c.strap[g]!=null)add('warn','strap_'+c.strap[g],[lab(g),N(f.it)],null,ids);
  if(c.uart.includes(g))add('warn','uart0',[lab(g),N(f.it)],null,ids);if(c.usbp.includes(g))add('warn','usbp',[lab(g),N(f.it)],null,ids);
  if(c.no?.includes(g))add('warn','g16',[lab(g),N(f.it)],null,ids);
  for(const x of u)if(role(x.r)==='adc'){const a=analog(b,g);if(!a)add('err','noadc2',[lab(g),N(x.it)],{auto:[[x.it.uid,x.n]]},ids);else if(a===2&&pr.wifi!==false)add('err','adc2',[lab(g),N(x.it)],{auto:[[x.it.uid,x.n]]},ids)}}
 /* adresy I2C */
 const mux=items.find(i=>i.m.mux),bya={},be=i=>!!(i.mux&&mux&&!i.m.mux);for(const it of items)if(it.m.i2c)for(const a of[it.adr,...(it.m.also||[])])(bya[a]??=[]).push(it);
 /* układy I2C wlutowane na płytce */
 for(const[a,l]of Object.entries(bya)){const o=b.ob?.find(x=>x[0]===+a);if(!o)continue;const it=l.find(i=>!be(i));if(!it)continue;const free=it.adr===+a?it.m.i2c.find(x=>!bya[x]&&!b.ob.some(o=>o[0]===x)):null;add('err','onb',[N(it),hx(+a),o[1]],free?{addr:[it.uid,free]}:{mux:[it.uid],...(mux?{}:{add:'tca9548a'})},[it.uid])}
 /* moduły na osobnych kanałach rozdzielacza nie kolidują ze sobą, ale kolidują z tym, co zostało na głównej magistrali */
 for(const[a,l]of Object.entries(bya))if(l.length>1&&l.some(i=>!be(i))){let fix=null;for(const it of[...l].reverse()){if(it.adr!==+a)continue;const free=it.m.i2c.find(x=>!bya[x]&&!b.ob?.some(o=>o[0]===x));if(free){fix={addr:[it.uid,free]};break}}
   if(!fix){const u=l.filter(i=>!i.m.mux).map(i=>i.uid);fix={mux:u,...(mux?{}:{add:'tca9548a'})}}add('err','i2c',[hx(+a),l.map(N).join(' + ')],fix,l.map(i=>i.uid))}
 const i2=items.filter(i=>i.m.i2c);if(i2.length>1&&!out.some(o=>o.k==='i2c'))add('ok','i2cok',[i2.map(i=>N(i)+' '+hx(i.adr)).join(', ')]);
 if(i2.some(i=>i.m.slow)&&i2.some(i=>i.id==='mlx90640'))add('warn','i2cspeed',[],null,i2.filter(i=>i.m.slow||i.id==='mlx90640').map(i=>i.uid));
 if(i2.length>6)add('warn','i2cmany',[i2.length]);
 /* napięcia */
 for(const it of items){for(const[n,r]of it.m.p)if(r.endsWith('5')&&it.volt===5&&!it.div&&!c.v5)add('err','v5out',[N(it),n],{div:it.uid},[it.uid]);
  if(c.v5&&it.volt===3.3&&!it.m.novcc&&!it.shift){const o=it.m.p.some(p=>['out','cs','sck','mosi','io'].includes(role(p[1])));if(o||it.m.i2c)add(o?'err':'warn',o?'v33in':'i2c5',[N(it)],{shift:it.uid},[it.uid])}
  if(c.avr&&it.m.noavr)add('err','noavr',[N(it),c.n],null,[it.uid]);else if(b.chip==='m328'&&it.m.big)add('err','big',[N(it)],null,[it.uid]);
  if(it.m.bus5&&!it.shift&&!c.v5)add('warn','bus5',[N(it)],{shift:it.uid},[it.uid]);if(it.m.lvl&&!it.shift&&!c.v5)add('warn','lvl',[N(it)],{shift:it.uid},[it.uid]);
  if(it.m.pull)add('warn','pull',[N(it),it.m.pull,it.id==='ds18b20'?'4,7 kΩ':'10 kΩ'],null,[it.uid]);
  if(it.m.ext)add('warn','ext',[N(it)],null,[it.uid]);if(it.m.boot)add('warn','boot',[N(it),lab(it.res[it.m.p[0][0]])],null,[it.uid]);
  if(it.m.i2s&&!c.i2s)add('err','noi2s',[N(it),c.n],null,[it.uid]);
  if(b.chip==='e8'&&['inmp441','max98357','gps','servo','mlx90640','encoder'].includes(it.id)&&!it.m.i2s)add('warn','e8',[N(it)],null,[it.uid])}
 const is=items.filter(i=>i.m.i2s);if(c.i2s&&is.length>c.i2s)add('err','i2s',[c.n,c.i2s,is.map(N).join(' + ')],null,is.map(i=>i.uid));
 const ua=items.filter(i=>i.m.uart);if(ua.length>c.uarts-1&&ua.length)add('err','uart',[c.n,ua.map(N).join(' + ')],null,ua.map(i=>i.uid));
 /* zasilanie */
 const w=power(pr,s);if(w.a33>b.reg)add('err','p33',[Math.round(w.a33),b.reg],null,items.filter(i=>i.volt===3.3).map(i=>i.uid));else if(w.a33>b.reg*.8)add('warn','p33w',[Math.round(w.a33),b.reg]);else add('ok','p33ok',[Math.round(w.a33),b.reg]);
 if(!pr.ext&&w.a5>500)add('err','p5',[Math.round(w.a5)],{ext:1},items.filter(i=>i.volt===5).map(i=>i.uid));else add('ok',pr.ext?'p5ext':'p5ok',[Math.round(w.a5)]);
 if(!pr.ext&&items.some(i=>i.m.noisy)&&w.a5<=500)add('warn','noisy',[],{ext:1});if(pr.ext)add('warn','gnd',[]);
 if(!out.some(o=>o.lv==='err'&&/dup|nopin|noadc|flash|used|inonly/.test(o.k)))add('ok','pinsok',[Object.keys(use).length]);
 const rk={err:0,warn:1,ok:2};out.sort((x,y)=>rk[x.lv]-rk[y.lv]);return{...s,out,power:w,use}}
export function power(pr,s){const v5=s.c.v5;let a33=v5?0:s.c.mA,m5=0,t33=90,t5=0;for(const it of s.items){if(it.m.novcc)continue;if(it.volt===3.3){a33+=it.m.mA[1];t33+=it.m.mA[0]}else{m5+=it.m.mA[1];t5+=it.m.mA[0]}}if(v5)a33=Math.max(a33,0);const base=a33+(v5?s.c.mA:0);return{a33,a5:pr.ext?base:base+m5,t:t33+t5,m5}}
/* poprawka z wyniku testu */
export function repair(pr,f){const g=u=>pr.items.find(i=>i.uid===u);if(!f)return pr;if(f.auto)for(const[u,n]of f.auto){const i=g(u);if(i?.pins)delete i.pins[n]}if(f.addr)g(f.addr[0]).addr=f.addr[1];if(f.add&&!(f.add==='tca9548a'&&pr.items.some(i=>i.id===f.add)))pr.items.push({id:f.add,uid:uid(pr)});if(f.mux)for(const u of f.mux)g(u).mux=1;if(f.div)g(f.div).div=1;if(f.shift)g(f.shift).shift=1;if(f.ext)pr.ext=1;return pr}
export const uid=pr=>Math.max(0,...pr.items.map(i=>i.uid))+1;
/* lista połączeń */
export function wires(pr,L='pl'){const s=solve(pr),out=[],lab=g=>{const p=pins(s.b).find(p=>p.g===g);return p?p.n:'?'},mux=s.items.find(i=>i.m.mux);let ch=0;
 for(const it of s.items){const r=[];if(!it.m.novcc)r.push({n:'VCC',to:it.volt===5?(pr.ext?'ext':'5V'):'3V3',f:it.volt===5?'5v':'3v3'});r.push({n:'GND',to:'GND',f:'gnd'});const m=it.mux&&mux&&!it.m.mux?ch++:-1;if(m>=0)it.ch=m;
  for(const[n,ro]of it.m.p){const g=it.res[n];r.push({n,to:m>=0?(ro==='sda'?'SD':'SC')+m:g==null?'?':lab(g),g,f:role(ro),mux:m>=0,x:[ro.endsWith('5')&&it.volt===5&&!s.c.v5?(it.div?'div':'div!'):'',it.m.pull===n?'pull':'',it.shift?'shift':''].filter(Boolean)})}
  out.push({it,r})}return{...s,list:out}}
/* kod Arduino; rules: [{u,k,op,v,o}] */
export function code(pr,rules=[],L='pl'){const w=wires(pr,L),{b,c,items,bus}=w,inc=new Set(),lib=new Set(),G=[],S=[],R=[],show=[],log=[],mux=items.find(i=>i.m.mux),e8=b.chip==='e8';let i2s=0,ua=1;
 const sub=(t,it,i)=>t.replaceAll('#',i).replaceAll('{ADDR}',it.adr!=null?hx(it.adr):'').replaceAll('{WIRE}','Wire').replaceAll('{I2S}','I2S_NUM_'+it._i).replaceAll('{UART}',it._u).replace(/\{([\w/+]+)\}/g,(m,n)=>n in it.res?(it.res[n]??-1):m);
 const vals=[];items.forEach((it,x)=>{const i=x+1,m=it.m,k=c.avr&&m.av?{...m.c,...m.av}:m.c;it.k=k;it._n=i;if(m.i2s)it._i=i2s++;if(m.uart)it._u=ua++;(k.i||'').split('\n').filter(Boolean).forEach(l=>inc.add(l));((c.avr&&m.avlib)||m.lib||'').split(', ').filter(Boolean).forEach(l=>lib.add(l));if(m.uart&&c.avr&&!it._hw)inc.add('#include <SoftwareSerial.h>');
  const sel=it.ch!=null?`mux(${it.ch});`:'',nam=nm(m.name,L);const vs=(m.val||[]).map(v=>v[0]+i);if(vs.length)G.push('float '+vs.join(',')+';');if(m.id==='irtx')G.push('bool o'+i+'=false;');if(k.g)G.push(sub(k.g,it,i));if(k.s)S.push('  '+sel+sub(k.s,it,i)+'  // '+nam);if(k.l)R.push('  '+sel+sub(k.l,it,i)+'  // '+nam);if(k.show)show.push('  '+sel+sub(k.show,it,i));if(k.log)log.push('  '+sub(k.log,it,i));for(const v of m.val||[])vals.push([v[0]+i,nam+' '+nm(v[1],L),v[2],it])});
 const asc=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/Ł/g,'L').replace(/₂/g,'2').replace(/°/g,'').replace(/[^\x20-\x7e]/g,'').replace(/"/g,'');
 const act=rules.map(r=>{const i=items.find(x=>x.uid===r.u),o=items.find(x=>x.uid===r.o);if(!i||!o||!o.m.c.on)return'';const sel=o.ch!=null?`mux(${o.ch});`:'';return`  if(${r.k}${i._n}${r.op}${r.v}){${sel}${sub(o.k.on,o,o._n)}}else{${sel}${sub(o.k.off,o,o._n)}}`}).filter(Boolean);
 const T={pl:['Płytka','Biblioteki do zainstalowania','wbudowane wystarczą','Połączenia'],de:['Platine','Zu installierende Bibliotheken','keine nötig','Verdrahtung'],en:['Board','Libraries to install','none needed','Wiring']}[L];
 const main=`// IX ESP Lab · © 2026 IX AI Software
// ${T[0]}: ${b.name}
// ${T[1]}: ${[...lib].join(', ')||T[2]}
// ${T[3]}:
${w.list.map(l=>'//   '+nm(l.it.m.name,L)+': '+l.r.map(r=>r.n+' -> '+(r.to==='ext'?'5V ext':r.to)+(r.g!=null&&String(r.to)!==String(r.g)&&!r.mux&&!c.avr?' (GPIO'+r.g+')':'')).join(', ')).join('\n')}
#include <Arduino.h>
${bus.sda!=null?'#include <Wire.h>\n':''}${bus.sck!=null&&![...inc].includes('#include <SPI.h>')?'#include <SPI.h>\n':''}${[...inc].join('\n')}
#define ADCMAX ${e8||c.avr?1023:4095}${c.avr?`
#define IRAM_ATTR
void pf(const char*f,...){char b[64];va_list a;va_start(a,f);vsnprintf(b,sizeof b,f,a);va_end(a);Serial.print(b);}`:''}
${mux?`void mux(uint8_t ch){Wire.beginTransmission(${hx(mux.adr)});Wire.write(1<<ch);Wire.endTransmission();}\n`:''}${G.join('\n')}

void setup(){
  Serial.begin(115200);delay(300);
${bus.sda!=null?`  Wire.begin(${c.avr?'':bus.sda+','+bus.scl});Wire.setClock(${items.some(i=>i.m.slow)?100000:400000});
  for(int a=8;a<120;a++){Wire.beginTransmission(a);if(Wire.endTransmission()==0)Serial.printf("I2C 0x%02X\\n",a);}\n`:''}${bus.sck!=null?(e8||c.avr?'  SPI.begin();\n':`  SPI.begin(${bus.sck},${bus.miso},${bus.mosi});\n`):''}${S.join('\n')}
}

void loop(){
${R.join('\n')}
${act.join('\n')}
  static uint32_t last=0;if(millis()-last>1000){last=millis();
    String text,csv=String(millis()/1000);
${vals.map(v=>`    text+="${asc(v[1])}: "+String(${v[0]},1)+" ${asc(v[2])}\\n";csv+=";"+String(${v[0]},2);`).join('\n')}
    Serial.println(text);
${show.map(x=>'  '+x).join('\n')}
${log.map(x=>'  '+x).join('\n')}
  }
  delay(20);
}
`.replace(/\n{3,}/g,'\n\n');
 if(!c.avr)return main;let t=main.replaceAll('Serial.printf(','pf(');
 for(const it of items)if(it.m.uart){const n=`gser${it._n}`,io=it.m.p.map(p=>[role(p[1]),it.res[p[0]]]),rx=io.find(x=>x[0]==='in')?.[1]??-1,tx=io.find(x=>x[0]==='out')?.[1]??-1;t=t.replace(new RegExp(`HardwareSerial ${n}\\(\\d+\\);`),it._hw?`auto&${n}=Serial${it._hw};`:`SoftwareSerial ${n}(${rx},${tx});`).replace(new RegExp(`(${n}\\.begin\\(\\d+),SERIAL_8N1,[^)]*\\)`),'$1)')}
 return t}
