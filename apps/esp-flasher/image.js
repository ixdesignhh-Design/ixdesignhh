/* Rozpoznaje plik .bin po zawartości i podaje, pod jaki adres go wgrać. */
export const CHIPS={0:'ESP32',2:'ESP32-S2',5:'ESP32-C3',9:'ESP32-S3',12:'ESP32-C2',13:'ESP32-C6',16:'ESP32-H2',18:'ESP32-P4',20:'ESP32-C61',23:'ESP32-C5'};
const BOOT={'ESP32':0x1000,'ESP32-S2':0x1000,'ESP32-P4':0x2000,'ESP32-C5':0x2000};
export const bootAddr=c=>BOOT[c]||0;
const u16=(d,o)=>d[o]|d[o+1]<<8,u32=(d,o)=>(u16(d,o)|u16(d,o+2)<<16)>>>0,isPart=(d,o)=>d[o]===0xaa&&d[o+1]===0x50;
export function parts(d){const r=[];for(let o=0;o+32<=d.length&&isPart(d,o);o+=32)r.push({type:d[o+2],sub:d[o+3],at:u32(d,o+4),size:u32(d,o+8)});return r}
export function identify(name,d){
 const n=name.toLowerCase();
 for(const o of [0,0x1000,0x2000])if(d[o]===0xe9&&d.length>0x8000&&isPart(d,0x8000)&&(o===0||d[0]===0xff))return{kind:'merged',chip:CHIPS[u16(d,o+12)]};
 if(d[0]===0xe9){
  if(/esp8266|d1_mini|nodemcuv2/.test(n))return{kind:'merged',chip:'ESP8266'};
  const chip=CHIPS[u16(d,12)];
  if(d.length>0x24&&u32(d,0x20)===0xabcd5432)return{kind:'app',chip};
  if(/merged|factory|full/.test(n))return{kind:'merged',chip};
  return d.length<0x10000?{kind:'boot',chip}:{kind:'app',chip}}
 if(isPart(d,0))return{kind:'part'};
 if(d.length===8192&&u32(d,0)===1)return{kind:'ota'};
 if(/spiffs|littlefs|fatfs|ffat/.test(n))return{kind:'fs'};
 return{kind:'other'}}
/* adres domyślny; tablica partycji z tego samego zestawu ma pierwszeństwo */
export function address(f,all,chip){
 const t=all.find(x=>x.kind==='part'),p=t?parts(t.data):[],find=q=>{const x=p.find(q);return x&&x.at};
 switch(f.kind){
  case'merged':return 0;case'part':return 0x8000;
  case'boot':return bootAddr(f.chip||chip);
  case'app':return find(x=>x.type===0&&x.sub===0)??find(x=>x.type===0&&x.sub===16)??0x10000;
  case'ota':return find(x=>x.type===1&&x.sub===0)??0xe000;
  case'fs':return find(x=>x.type===1&&x.sub>=0x81&&x.sub<=0x83)??null}
 return null}
/* "ESP32-D0WD-V3", "ESP32-S3 (QFN56)" → rodzina */
export function family(s){const m=/ESP8285|ESP8266|ESP32-(?:S2|S3|C2|C3|C5|C6(?!1)|C61|H2|P4)/.exec(s||'');return m?m[0].replace('8285','8266'):/ESP32/.test(s)?'ESP32':s}
