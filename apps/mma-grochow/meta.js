'use strict';
// Postęp gracza: portfel, ranga, wyzwania, stroje i wzmocnienia z Przetrwania. Wszystko zostaje w tej przeglądarce.
const META='grochow-meta-1';
let meta={cash:0,earned:0,owned:{},worn:{},best:0,done:[],n:{}};
try{let m=JSON.parse(localStorage.getItem(META));if(m&&typeof m==='object')meta=Object.assign(meta,m)}catch{}
const STAT={wins:0,combo:0,catch:0,ret:0,thrown:0,parry:0,clean:0,tour:0,career:0,heroes:[]};
meta.n=Object.assign({},STAT,{heroes:[]},meta.n);
function keep(){try{localStorage.setItem(META,JSON.stringify(meta))}catch{}}
for(let i in meta.worn)if(looks[i]&&skins[meta.worn[i]])dress(+i,meta.worn[i]);

const RANKS=[[0,'Amator|Amateur|Amateur'],[500,'Osiedlowy|Kiezgröße|Local hero'],[1500,'Dzielnicowy|Bezirksliga|District pro'],[3500,'Zawodowiec|Profi|Pro'],[7000,'Gwiazda gali|Star des Abends|Main event star'],[12000,'Legenda Grochowa|Legende von Grochów|Grochów legend']];
const rank=()=>{let r=0;RANKS.forEach(([e],i)=>{if(meta.earned>=e)r=i});return r};
const GOALS=[
 ['win1',1,100,()=>meta.n.wins,'Wygraj pierwszą walkę|Gewinne den ersten Kampf|Win your first fight'],
 ['combo6',6,150,()=>meta.n.combo,'Zrób serię 6 trafień|Lande 6 Treffer in Folge|Land a 6-hit combo'],
 ['catch1',1,100,()=>meta.n.catch,'Złap przedmiot w locie|Fange einen Gegenstand|Catch an item in mid-air'],
 ['ret3',3,200,()=>meta.n.ret,'Traf 3 razy złapanym|Triff 3× mit Gefangenem|Land 3 return throws'],
 ['throw15',15,200,()=>meta.n.thrown,'Traf rzutem 15 razy|Triff 15× mit Würfen|Land 15 throws'],
 ['parry10',10,200,()=>meta.n.parry,'Skontruj gardą 10 razy|Kontere 10 Schläge|Parry 10 strikes'],
 ['clean',1,250,()=>meta.n.clean,'Wygraj, mając ponad 75 zdrowia|Siege mit über 75 Gesundheit|Win with over 75 health'],
 ['heroes6',6,300,()=>meta.n.heroes.length,'Wygraj 6 różnymi postaciami|Siege mit 6 Figuren|Win with 6 different fighters'],
 ['surv5',5,300,()=>meta.best,'Przetrwaj 5 rund|Überlebe 5 Runden|Survive 5 rounds'],
 ['surv10',10,800,()=>meta.best,'Przetrwaj 10 rund|Überlebe 10 Runden|Survive 10 rounds'],
 ['tour',1,400,()=>meta.n.tour,'Wygraj turniej|Gewinne das Turnier|Win the tournament'],
 ['career',1,1000,()=>meta.n.career,'Zostań mistrzem kariery|Werde Karriere-Meister|Finish the career']];
let toasts=[],toastT=0,payday=0;
function earn(v){v=Math.round(v);meta.cash+=v;meta.earned+=v;payday+=v}
// zdarzenie w walce: zwiększa licznik i sprawdza wyzwania
function count(k,v=1,max=false){if(duo())return;if(max)meta.n[k]=Math.max(meta.n[k],v);else meta.n[k]+=v;checkGoals()}
function checkGoals(){
 for(let [id,g,r,v,s] of GOALS)if(!meta.done.includes(id)&&v()>=g){meta.done.push(id);earn(r);toasts.push('★ '+T(s)+' · +'+r+' zł')}
 keep()
}
function toastStep(dt){
 let e=document.querySelector('#toast');if(!e)return;
 if(toastT>0){toastT-=dt;if(toastT<=0)e.dataset.on='';return}
 if(toasts.length){e.textContent=toasts.shift();e.dataset.on='1';toastT=2.6}
}
const SKIN=[['Klasyczny|Klassisch|Classic',0],['Nocny|Nacht|Night',400],['Neon|Neon|Neon',900],['Złoty|Gold|Gold',2000]];

// Wzmocnienia wybierane między rundami Przetrwania
const boost0=()=>({pow:1,def:1,st:1,item:1,meter:0,leech:0,fast:1}),BOOSTS=[
 ['Twarda pięść|Harte Faust|Iron fist','+15% obrażeń|+15 % Schaden|+15% damage',b=>b.pow*=1.15],
 ['Gruba skóra|Dickes Fell|Thick skin','−14% otrzymanych obrażeń|−14 % erlittener Schaden|−14% damage taken',b=>b.def*=.86],
 ['Żelazne płuca|Eisenlunge|Iron lungs','+30% odnowy kondycji|+30 % Ausdauer-Erholung|+30% stamina recovery',b=>b.st*=1.3],
 ['Ręka miotacza|Werferarm|Pitcher’s arm','+40% siły rzutów|+40 % Wurfkraft|+40% throw damage',b=>b.item*=1.4],
 ['Rozgrzewka|Aufgewärmt|Warmed up','+40 do paska na start|+40 Spezial zum Start|+40 special at the start',b=>b.meter+=40],
 ['Drugi oddech|Zweite Luft|Second wind','Trafienie leczy o 1|Treffer heilen 1|Hits heal 1',b=>b.leech+=1],
 ['Lekkie buty|Leichte Schuhe|Light shoes','+10% szybkości ruchu|+10 % Tempo|+10% movement speed',b=>b.fast*=1.1],
 ['Pierogi|Pierogi|Pierogi','+45 zdrowia teraz|+45 Gesundheit sofort|+45 health now',()=>{carryHp=Math.min(100,carryHp+45)}]];
let boost=boost0(),carryHp=100,offerB=[];

// Przedmioty: d siła, y wysokość leżącego, w szybkość lotu, u wytrzymałość, brk pęka, b odbicie, big powala
const ITEMS=[
 {n:'Stołek|Hocker|Stool',d:15,y:.34,w:.92,u:2,brk:1,big:1,c:['#a5602f','#d23f2a']},
 {n:'Kufel|Bierkrug|Mug',d:10,y:.14,w:1.08,u:1,brk:1,c:['#f3ac25','#fff8e2','#cfeaf0']},
 {n:'Skrzynka|Kiste|Crate',d:16,y:.15,w:.84,u:2,brk:1,big:1,c:['#43936f','#7a4a22']},
 {n:'Talerz|Teller|Plate',d:9,y:.05,w:1.2,u:1,brk:1,c:['#fff4d8','#7fb8c8']},
 {n:'Patelnia|Pfanne|Frying pan',d:13,y:.07,w:1,u:5,c:['#39414e','#ffcf00']},
 {n:'Kapeć|Latschen|Slipper',d:7,y:.07,w:1.28,u:9,c:['#d8365e','#ffe08a']},
 {n:'Arbuz|Melone|Watermelon',d:16,y:.2,w:.86,u:1,brk:1,big:1,c:['#e8364a','#3f8f45','#1b1a1c']},
 {n:'Piłka|Fußball|Football',d:8,y:.17,w:1.15,u:9,b:.72,c:['#ffffff','#1b1a1c']}];
