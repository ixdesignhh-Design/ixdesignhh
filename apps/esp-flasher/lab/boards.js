/* Płytki. Kolejność pinów: dokumentacja Espressif, Seeed, WEMOS, LilyGO, Freenove oraz definicje wokwi-boards. Funkcje pinów: nagłówki ESP-IDF.
   l/r = lewy i prawy rząd od góry, USB na dole (o ile usb nie mówi inaczej). Zapis pinu: "nazwa" lub "nazwa=GPIO"; P3, P5, G to zasilanie i masa. */
export const CHIP={
 esp32:{n:'ESP32',cpu:'2 × Xtensa LX6, 240 MHz',ram:'520 KB',radio:'Wi-Fi 4, Bluetooth 4.2 + BLE',usb:0,adc1:[36,37,38,39,32,33,34,35],adc2:[4,0,2,15,13,12,14,27,25,26],touch:[4,0,2,15,13,12,14,27,33,32],dac:[25,26],inOnly:[34,35,36,37,38,39],strap:{0:'boot',2:'low',5:'hi',12:'v',15:'hi'},never:[6,7,8,9,10,11],uart:[1,3],usbp:[],i2s:2,uarts:3,mA:380,fqbn:'esp32:esp32:esp32'},
 s3:{n:'ESP32-S3',cpu:'2 × Xtensa LX7, 240 MHz',ram:'512 KB',radio:'Wi-Fi 4, BLE 5',usb:1,adc1:[1,2,3,4,5,6,7,8,9,10],adc2:[11,12,13,14,15,16,17,18,19,20],touch:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],dac:[],inOnly:[],strap:{0:'boot',3:'jtag',45:'v',46:'low'},never:[26,27,28,29,30,31,32],uart:[43,44],usbp:[19,20],i2s:2,uarts:3,mA:340,fqbn:'esp32:esp32:esp32s3'},
 c3:{n:'ESP32-C3',cpu:'1 × RISC-V, 160 MHz',ram:'400 KB',radio:'Wi-Fi 4, BLE 5',usb:1,adc1:[0,1,2,3,4],adc2:[5],touch:[],dac:[],inOnly:[],strap:{2:'hi',8:'hi',9:'boot'},never:[12,13,14,15,16,17],uart:[20,21],usbp:[18,19],i2s:1,uarts:2,mA:335,fqbn:'esp32:esp32:esp32c3'},
 c6:{n:'ESP32-C6',cpu:'1 × RISC-V, 160 MHz',ram:'512 KB',radio:'Wi-Fi 6, BLE 5, Zigbee, Thread',usb:1,adc1:[0,1,2,3,4,5,6],adc2:[],touch:[],dac:[],inOnly:[],strap:{4:'jtag',5:'jtag',8:'hi',9:'boot',15:'jtag'},never:[24,25,26,27,28,29,30],uart:[16,17],usbp:[12,13],i2s:1,uarts:2,mA:380,fqbn:'esp32:esp32:esp32c6'},
 s2:{n:'ESP32-S2',cpu:'1 × Xtensa LX7, 240 MHz',ram:'320 KB',radio:'Wi-Fi 4',usb:1,adc1:[1,2,3,4,5,6,7,8,9,10],adc2:[11,12,13,14,15,16,17,18,19,20],touch:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],dac:[17,18],inOnly:[46],strap:{0:'boot',45:'v',46:'low'},never:[26,27,28,29,30,31,32],uart:[],usbp:[19,20],i2s:1,uarts:2,mA:310,fqbn:'esp32:esp32:esp32s2'},
 e8:{n:'ESP8266',cpu:'1 × Xtensa L106, 80/160 MHz',ram:'80 KB',radio:'Wi-Fi 4',usb:0,adc1:['A0'],adc2:[],touch:[],dac:[],inOnly:[],strap:{0:'boot',2:'hi',15:'low'},never:[6,7,8,9,10,11],uart:[1,3],usbp:[],i2s:0,uarts:1,mA:350,no:[16],fqbn:'esp8266:esp8266:d1_mini'}};
const P=s=>s.trim().split(/\s+/).map(x=>{const[n,g]=x.split('=');if(n==='P3')return{n:'3V3',p:'3v3'};if(n==='P5')return{n:g||'5V',p:'5v'};if(n==='G')return{n:'GND',p:'gnd'};if(g==='x')return{n,p:'x'};const v=g??n;return{n,g:/^\d+$/.test(v)?+v:v}});
const T=(pl,de,en)=>({pl,de,en});
export const BOARDS=[
{id:'devkit30',chip:'esp32',name:'ESP32 DevKit V1',sub:'30 pin',size:'28 × 53 mm',flash:'4 MB',psram:'',usb:'CP2102 / CH340',i2c:[21,22],spi:[18,19,23],reg:600,led:2,
 l:P('EN=x VN=39 VP=36 D34=34 D35=35 D32=32 D33=33 D25=25 D26=26 D27=27 D14=14 D12=12 D13=13 G P5=VIN'),r:P('D23=23 D22=22 TX0=1 RX0=3 D21=21 D19=19 D18=18 D5=5 TX2=17 RX2=16 D4=4 D2=2 D15=15 G P3'),
 d:T('Najpopularniejsza płytka na początek. Dużo pinów, mieści się na płytce stykowej.','Die beliebteste Platine für den Einstieg. Viele Pins, passt aufs Steckbrett.','The most popular starter board. Plenty of pins, fits a breadboard.')},
{id:'devkitc',chip:'esp32',name:'ESP32-DevKitC V4',sub:'38 pin',size:'28 × 55 mm',flash:'4 MB',psram:'WROVER: 8 MB',usb:'CP2102N',i2c:[21,22],spi:[18,19,23],reg:600,
 l:P('P3 EN=x VP=36 VN=39 34 35 32 33 25 26 27 14 12 G 13 D2=9 D3=10 CMD=11 P5'),r:P('G 23 22 TX=1 RX=3 21 G 19 18 5 17 16 4 0 2 15 D1=8 D0=7 CLK=6'),
 d:T('Oryginał Espressif. Piny D0–D3, CMD i CLK należą do pamięci, nie podłączaj ich.','Das Original von Espressif. D0–D3, CMD und CLK gehören zum Speicher und bleiben frei.','The Espressif original. D0–D3, CMD and CLK belong to the flash memory, leave them alone.')},
{id:'esp32cam',chip:'esp32',name:'ESP32-CAM',sub:'AI-Thinker',size:'27 × 40 mm',flash:'4 MB',psram:'4 MB',usb:'–',i2c:[14,15],spi:[14,2,15],reg:500,led:33,used:{16:'psram'},cond:{12:'sd',13:'sd',14:'sd',15:'sd',2:'sd',4:'flash'},
 l:P('P5 G 12 13 15 14 2 4'),r:P('P3 16 0 G P5=VCC RX=3 TX=1 G'),
 d:T('Mała kamera z czytnikiem kart. Nie ma USB, a wolnych pinów jest niewiele i tylko bez karty SD.','Kleine Kamera mit Kartenleser. Kein USB, wenige freie Pins und die nur ohne SD-Karte.','Small camera with a card reader. No USB, few free pins, and only without an SD card.')},
{id:'cyd',chip:'esp32',name:'ESP32-2432S028 (CYD)',sub:'2,8″ 320 × 240',size:'86 × 50 mm',flash:'4 MB',psram:'',usb:'CH340',i2c:[27,22],spi:[],reg:500,used:{},cond:{21:'bl'},
 l:P('P5=VIN TX=1 RX=3 G'),r:P('G 35 22 21 G 22 27 P3'),capL:[[0,'P1']],capR:[[0,'P3'],[4,'CN1']],screen:1,
 d:T('Gotowy ekran dotykowy. Na złączach P3 i CN1 zostały tylko piny 22, 27 i 35 (sam odczyt).','Fertiges Touchdisplay. An P3 und CN1 sind nur 22, 27 und 35 (nur Eingang) frei.','Ready-made touch display. Only 22, 27 and 35 (input only) are free on P3 and CN1.')},
{id:'tdisplay',chip:'esp32',name:'LilyGO T-Display',sub:'1,14″ 240 × 135',size:'25 × 51 mm',flash:'4 / 16 MB',psram:'',usb:'CH9102F',i2c:[21,22],spi:[25,27,26],reg:500,screen:1,
 l:P('G G 21 22 17 2 15 13 12 G G P3'),r:P('P3 36 37 38 39 32 33 25 26 27 G P5'),
 d:T('Mały kolorowy ekran i złącze akumulatora. Piny 4, 5, 16, 18, 19 i 23 zajmuje ekran.','Kleines Farbdisplay und Akkuanschluss. 4, 5, 16, 18, 19 und 23 belegt das Display.','Small colour screen and battery socket. Pins 4, 5, 16, 18, 19 and 23 are used by the screen.')},
{id:'s3devkit',chip:'s3',name:'ESP32-S3-DevKitC-1',sub:'44 pin',size:'26 × 63 mm',flash:'8 / 16 MB',psram:'0 / 2 / 8 MB',usb:'2 × USB',i2c:[8,9],spi:[12,13,11],reg:700,led:48,rgb:1,used:{35:'psram',36:'psram',37:'psram'},cond:{38:'rgb',48:'rgb'},
 l:P('P3 P3 RST=x 4 5 6 7 15 16 17 18 8 3 46 9 10 11 12 13 14 P5 G'),r:P('G TX=43 RX=44 1 2 42 41 40 39 38 37 36 35 0 45 48 47 21 20 19 G G'),
 d:T('Szybka płytka z USB i kolorową diodą. W wersji R8 piny 35–37 zajmuje pamięć PSRAM.','Schnelle Platine mit USB und RGB-LED. Bei R8 belegt das PSRAM die Pins 35–37.','Fast board with USB and an RGB LED. On R8 versions pins 35–37 belong to the PSRAM.')},
{id:'s3cam',chip:'s3',name:'ESP32-S3 CAM',sub:'Freenove, N16R8',size:'28 × 57 mm',flash:'8 / 16 MB',psram:'8 MB',usb:'2 × USB-C',i2c:[41,42],spi:[21,47,14],reg:600,led:48,rgb:1,used:{4:'cam',5:'cam',6:'cam',7:'cam',15:'cam',16:'cam',17:'cam',18:'cam',8:'cam',9:'cam',10:'cam',11:'cam',12:'cam',13:'cam',35:'psram',36:'psram',37:'psram'},cond:{38:'sd',39:'sd',40:'sd',48:'rgb'},
 l:P('P3 EN=x 4 5 6 7 15 16 17 18 8 3 46 9 10 11 12 13 14 P5'),r:P('TX=43 RX=44 1 2 42 41 40 39 38 37 36 35 0 45 48 47 21 20 19 G'),
 d:T('Kamera, karta SD i kolorowa dioda. Większość lewego rzędu zajmuje kamera, wolne są m.in. 1, 2, 14, 21, 41, 42 i 47.','Kamera, SD-Karte und RGB-LED. Links belegt fast alles die Kamera, frei sind u. a. 1, 2, 14, 21, 41, 42 und 47.','Camera, SD card and RGB LED. The camera takes most of the left row; 1, 2, 14, 21, 41, 42 and 47 are free.')},
{id:'xiaos3',chip:'s3',name:'Seeed XIAO ESP32S3',sub:'Sense',size:'21 × 18 mm',flash:'8 MB',psram:'8 MB',usb:'USB-C',i2c:[5,6],spi:[7,8,9],reg:500,led:21,cond:{7:'sds',8:'sds',9:'sds'},
 l:P('D0=1 D1=2 D2=3 D3=4 D4=5 D5=6 D6=43'),r:P('P5 G P3 D10=9 D9=8 D8=7 D7=44'),
 d:T('Wielkości znaczka, z ładowaniem akumulatora. Wersja Sense ma kamerę, mikrofon i kartę SD.','Briefmarkengroß mit Akkuladung. Die Version Sense hat Kamera, Mikrofon und SD-Karte.','Stamp-sized with battery charging. The Sense version has a camera, microphone and SD card.')},
{id:'c3mini',chip:'c3',name:'ESP32-C3 SuperMini',sub:'16 pin',size:'18 × 25 mm',flash:'4 MB',psram:'',usb:'USB-C',i2c:[5,6],spi:[4,10,7],reg:400,led:8,
 l:P('5 6 7 8 9 10 RX=20 TX=21'),r:P('P5 G P3 4 3 2 1 0'),usbTop:1,
 d:T('Tania i malutka. Piny 2, 8 i 9 decydują o starcie, a dioda jest na 8.','Günstig und winzig. 2, 8 und 9 bestimmen den Start, die LED liegt an 8.','Cheap and tiny. Pins 2, 8 and 9 decide how it boots, the LED is on 8.')},
{id:'xiaoc3',chip:'c3',name:'Seeed XIAO ESP32C3',sub:'14 pin',size:'21 × 18 mm',flash:'4 MB',psram:'',usb:'USB-C',i2c:[6,7],spi:[8,9,10],reg:500,
 l:P('D0=2 D1=3 D2=4 D3=5 D4=6 D5=7 D6=21'),r:P('P5 G P3 D10=10 D9=9 D8=8 D7=20'),
 d:T('Małe urządzenia na baterię. Ma ładowanie akumulatora i zewnętrzną antenę.','Für kleine Akkugeräte. Mit Ladeschaltung und externer Antenne.','For small battery devices. Has charging and an external antenna.')},
{id:'c6devkit',chip:'c6',name:'ESP32-C6-DevKitC-1',sub:'32 pin',size:'26 × 52 mm',flash:'8 MB',psram:'',usb:'2 × USB-C',i2c:[6,7],spi:[21,20,19],reg:600,led:8,rgb:1,cond:{8:'rgb'},
 l:P('P3 RST=x 4 5 6 7 0 1 8 10 11 2 3 P5 G NC=x'),r:P('G TX=16 RX=17 15 23 22 21 20 19 18 9 G 13 12 G NC=x'),
 d:T('Najnowsze radio: Wi-Fi 6, Zigbee i Thread. Dobra do inteligentnego domu.','Neuester Funk: Wi-Fi 6, Zigbee und Thread. Gut fürs Smart Home.','The newest radio: Wi-Fi 6, Zigbee and Thread. Good for smart homes.')},
{id:'s2mini',chip:'s2',name:'LOLIN S2 Mini',sub:'32 pin',size:'25 × 34 mm',flash:'4 MB',psram:'2 MB',usb:'USB-C',i2c:[33,35],spi:[7,9,11],reg:500,led:15,
 l:P('EN=x 3 5 7 9 11 13 P3 1 2 4 6 8 10 12 14'),r:P('39 37 35 33 18 16 G P5 40 38 36 34 21 17 G 15'),capL:[[0,'①'],[8,'②']],capR:[[0,'①'],[8,'②']],
 d:T('Może udawać klawiaturę lub mysz przez USB. Nie ma Bluetooth. Każda strona ma dwa rzędy pinów.','Kann per USB Tastatur oder Maus sein. Kein Bluetooth. Jede Seite hat zwei Pinreihen.','Can act as a USB keyboard or mouse. No Bluetooth. Each side has two rows of pins.')},
{id:'nodemcu',chip:'e8',name:'NodeMCU V2',sub:'ESP8266, 30 pin',size:'26 × 48 mm',flash:'4 MB',psram:'',usb:'CP2102 / CH340',i2c:[4,5],spi:[14,12,13],reg:500,led:2,
 l:P('A0=A0 RSV=x RSV=x SD3=10 SD2=9 SD1=8 CMD=11 SD0=7 CLK=6 G P3 EN=x RST=x G P5=VIN'),r:P('D0=16 D1=5 D2=4 D3=0 D4=2 P3 G D5=14 D6=12 D7=13 D8=15 RX=3 TX=1 G P3'),
 d:T('Starsza i tania, tylko Wi-Fi. Opisy D0–D8 to nie numery GPIO.','Älter und günstig, nur WLAN. D0–D8 sind keine GPIO-Nummern.','Older and cheap, Wi-Fi only. Labels D0–D8 are not GPIO numbers.')},
{id:'d1mini',chip:'e8',name:'D1 Mini',sub:'ESP8266, 16 pin',size:'26 × 34 mm',flash:'4 MB',psram:'',usb:'CH340',i2c:[4,5],spi:[14,12,13],reg:500,led:2,
 l:P('RST=x A0=A0 D0=16 D5=14 D6=12 D7=13 D8=15 P3'),r:P('TX=1 RX=3 D1=5 D2=4 D3=0 D4=2 G P5'),
 d:T('Mała płytka do prostych czujników Wi-Fi. Najpewniejsze piny to D1, D2, D5, D6 i D7.','Klein, für einfache WLAN-Sensoren. Am sichersten sind D1, D2, D5, D6 und D7.','Small, for simple Wi-Fi sensors. The safest pins are D1, D2, D5, D6 and D7.')}];
export const pins=b=>[...b.l.map(p=>({...p,side:'l'})),...b.r.map(p=>({...p,side:'r'}))];
/* ocena pinu: 0 najlepszy, 9 zakazany */
export function rate(b,g){const c=CHIP[b.chip];if(c.never.includes(g)||b.used?.[g])return 9;let s=0;if(c.strap[g])s=c.strap[g]==='v'?6:4;if(b.cond?.[g])s=Math.max(s,3);if(c.uart.includes(g))s=Math.max(s,5);if(c.usbp.includes(g))s=Math.max(s,5);if(c.no?.includes(g))s=Math.max(s,3);if(b.led===g)s=Math.max(s,2);return s}
export const analog=(b,g)=>CHIP[b.chip].adc1.includes(g)?1:CHIP[b.chip].adc2.includes(g)?2:0;
