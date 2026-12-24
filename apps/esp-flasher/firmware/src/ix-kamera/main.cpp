// IX Kamera Mini / Pro. Jeden kod, Pro włącza IX_PRO=1. © 2026 IX AI Software
#ifndef IX_PRO
#define IX_PRO 0
#endif
#include "net.h"
#include "esp_camera.h"
#include "ui.h"
#include "avi.h"
#include <ESPmDNS.h>
#include <lwip/sockets.h>
#include <sys/time.h>
#include <vector>
#include <algorithm>
#if IX_PRO
#include <SD_MMC.h>
#include <SD.h>
#include <SPI.h>
#endif
#define VER "2.0"
struct Pins{const char*n;int8_t pwdn,rst,xclk,sda,scl,d7,d6,d5,d4,d3,d2,d1,d0,vs,hr,pc;int8_t led,ledType;/*0 brak,1 biała PWM,2 RGB*/int8_t sd;/*0 brak,1 SDMMC,2 SPI*/bool turn;/*moduł zamontowany do góry nogami*/};
static const Pins P[]={
#if CONFIG_IDF_TARGET_ESP32S3
 {"ESP32-S3 CAM",-1,-1,15,4,5,16,17,18,12,10,8,9,11,6,7,13,48,2,1,true},
 {"XIAO ESP32S3 Sense",-1,-1,10,40,39,48,11,12,14,16,18,17,15,38,47,13,-1,0,2,false},
#else
 {"ESP32-CAM",32,-1,0,26,27,35,34,39,36,21,19,18,5,25,23,22,4,1,1,false},
 {"WROVER CAM",-1,-1,21,26,27,35,34,39,36,19,18,5,4,25,23,22,-1,0,0,false},
 {"ESP-EYE",-1,-1,4,18,23,36,37,38,39,35,14,13,34,5,27,25,-1,0,0,false},
 {"M5Camera",-1,15,27,25,23,19,36,18,39,5,34,35,32,22,26,21,-1,0,0,false},
 {"M5Camera B",-1,15,27,22,23,19,36,18,39,5,34,35,32,25,26,21,-1,0,0,false},
#endif
};
/* ---------- ustawienia ---------- */
struct Def{const char*k;int16_t d,lo,hi;};
enum{SIZE,Q,FPS,ROT,MIR,BRI,CON,SAT,SHP,DEN,AEC,AEL,EXP,AGC,GAIN,CEIL,NIGHT,AWB,WB,FX,LENC,BPC,WPC,GMA,LED,LR,LG,LB,LI,LPIN,ECO,MOT,SENS,MPHOTO,MVIDEO,MLED,MSEC,LAPSE,LOOP,SEG,N};
static const Def D[N]={{"size",9,5,13},{"q",10,6,40},{"fps",15,1,30},{"rot",0,0,3},{"mir",0,0,1},{"bri",0,-2,2},{"con",0,-2,2},{"sat",0,-2,2},{"shp",0,-2,2},{"den",4,0,8},{"aec",1,0,1},{"ael",0,-2,2},{"exp",300,0,1200},{"agc",1,0,1},{"gain",0,0,30},{"ceil",1,0,6},{"night",1,0,1},{"awb",1,0,1},{"wb",0,0,4},{"fx",0,0,6},{"lenc",1,0,1},{"bpc",1,0,1},{"wpc",1,0,1},{"gma",1,0,1},
 {"led",0,0,4},{"lr",255,0,255},{"lg",106,0,255},{"lb",43,0,255},{"li",40,1,100},{"lpin",-1,-1,48},{"eco",1,0,2},{"mot",0,0,1},{"sens",60,1,100},{"mphoto",1,0,1},{"mvideo",1,0,1},{"mled",0,0,1},{"msec",15,5,120},{"lapse",0,0,3600},{"loop",1,0,1},{"seg",5,1,15}};
static int16_t V[N];static uint32_t saveAt=0;static volatile bool dirty=true;static Preferences q;
static void load(){for(int i=0;i<N;i++)V[i]=constrain((int)q.getShort(D[i].k,D[i].d),D[i].lo,D[i].hi);}
static bool setv(const char*k,int v){for(int i=0;i<N;i++)if(!strcmp(k,D[i].k)){V[i]=constrain(v,(int)D[i].lo,(int)D[i].hi);saveAt=millis()+1500;if(i<LED||i==ECO)dirty=true;return true;}return false;}
/* ---------- klatki ---------- */
struct Slot{uint8_t*b=nullptr;size_t len=0;int ref=0;int w=0,h=0;uint32_t seq=0;};
static Slot slot[4];static int slots=0,latest=-1;static size_t cap=0;static SemaphoreHandle_t mx;static uint32_t seq=0;
static const Pins*cam=nullptr;static uint16_t pid=0;static volatile uint32_t wantAt=0;static volatile bool asleep=false;static float fps=0;static volatile int viewers=0;
static volatile bool recording=false,recManual=false;static volatile uint32_t recUntil=0,photoReq=0,motionAt=0,motionCount=0;static volatile int motionLevel=0;static float temp=0;static bool hot=false;
static void want(){wantAt=millis()|1;}
static Slot*take(uint32_t after,uint32_t ms){uint32_t t=millis();for(;;){want();xSemaphoreTake(mx,portMAX_DELAY);if(latest>=0&&slot[latest].seq>after){Slot*s=&slot[latest];s->ref++;xSemaphoreGive(mx);return s;}xSemaphoreGive(mx);if(millis()-t>ms)return nullptr;delay(4);}}
static void give(Slot*s){xSemaphoreTake(mx,portMAX_DELAY);s->ref--;xSemaphoreGive(mx);}
static bool initCam(const Pins&p){camera_config_t c={};c.ledc_channel=LEDC_CHANNEL_0;c.ledc_timer=LEDC_TIMER_0;c.pin_d0=p.d0;c.pin_d1=p.d1;c.pin_d2=p.d2;c.pin_d3=p.d3;c.pin_d4=p.d4;c.pin_d5=p.d5;c.pin_d6=p.d6;c.pin_d7=p.d7;c.pin_xclk=p.xclk;c.pin_pclk=p.pc;c.pin_vsync=p.vs;c.pin_href=p.hr;c.pin_sscb_sda=p.sda;c.pin_sscb_scl=p.scl;c.pin_pwdn=p.pwdn;c.pin_reset=p.rst;c.xclk_freq_hz=20000000;c.pixel_format=PIXFORMAT_JPEG;
 bool ps=psramFound();c.frame_size=ps?FRAMESIZE_UXGA:FRAMESIZE_VGA;c.jpeg_quality=ps?8:12;c.fb_count=ps?2:1;c.fb_location=ps?CAMERA_FB_IN_PSRAM:CAMERA_FB_IN_DRAM;c.grab_mode=ps?CAMERA_GRAB_LATEST:CAMERA_GRAB_WHEN_EMPTY;
 if(esp_camera_init(&c)!=ESP_OK){esp_camera_deinit();return false;}pid=esp_camera_sensor_get()->id.PID;return true;}
static int maxSize(){return psramFound()?FRAMESIZE_UXGA:FRAMESIZE_VGA;}
static void apply(){sensor_t*s=esp_camera_sensor_get();if(!s)return;static int xc=20;int x=V[ECO]?20:10;/* wolniejszy zegar czujnika: mniej ciepła, dłuższa ekspozycja */if(x!=xc){xc=x;s->set_xclk(s,LEDC_TIMER_0,x);delay(30);}s->set_framesize(s,(framesize_t)min((int)V[SIZE],maxSize()));s->set_quality(s,psramFound()?V[Q]:max((int)V[Q],12));
 bool up=pid==OV3660_PID,half=V[ROT]==2;s->set_vflip(s,up!=cam->turn!=half);s->set_hmirror(s,(cam->turn!=half)!=(V[MIR]==1));
 s->set_brightness(s,V[BRI]);s->set_contrast(s,V[CON]);s->set_saturation(s,V[SAT]);if(pid!=OV2640_PID){s->set_sharpness(s,V[SHP]);s->set_denoise(s,V[DEN]);}
 s->set_special_effect(s,V[FX]);s->set_whitebal(s,V[AWB]);s->set_awb_gain(s,1);s->set_wb_mode(s,V[WB]);
 s->set_exposure_ctrl(s,V[AEC]);s->set_aec2(s,V[NIGHT]);s->set_ae_level(s,V[AEL]);if(!V[AEC])s->set_aec_value(s,V[EXP]);
 s->set_gain_ctrl(s,V[AGC]);if(!V[AGC])s->set_agc_gain(s,V[GAIN]);s->set_gainceiling(s,(gainceiling_t)(int)V[CEIL]);
 s->set_lenc(s,V[LENC]);s->set_bpc(s,V[BPC]);s->set_wpc(s,V[WPC]);s->set_raw_gma(s,V[GMA]);}
static void standby(bool on){sensor_t*s=esp_camera_sensor_get();if(s){if(pid==OV2640_PID)s->set_reg(s,0x109,0x10,on?0x10:0);else if(pid==OV3660_PID||pid==OV5640_PID)s->set_reg(s,0x3008,0x40,on?0x40:0);}asleep=on;}
static bool busyCam(){uint32_t n=millis();return(wantAt&&n-wantAt<8000)||recording||recManual||recUntil>n||photoReq
#if IX_PRO
 ||V[MOT]||V[LAPSE]
#endif
 ;}
static void clock_(bool act){static int cur=0;int f=!act?80:V[ECO]==2?240:V[ECO]==1?160:80;if(act&&V[ECO]==0)f=160;if(f!=cur){cur=f;setCpuFrequencyMhz(f);}static int ps=-1;int w=act&&V[ECO]?0:1;if(w!=ps){ps=w;WiFi.setSleep(w?WIFI_PS_MIN_MODEM:WIFI_PS_NONE);}}
static void capture(void*){int bad=0;uint32_t next=0,win=millis();int cnt=0;for(;;){bool act=busyCam();clock_(act);
  if(!act){if(!asleep){standby(true);fps=0;}delay(60);win=millis();cnt=0;continue;}
  if(asleep){standby(false);delay(120);dirty=true;next=0;}
  if(dirty){dirty=false;apply();delay(60);}
  uint32_t now=millis();int lim=V[FPS];if(V[ECO]==0)lim=min(lim,10);if(hot)lim=min(lim,5);
#if IX_PRO
  if(!viewers&&!recording&&!recManual&&recUntil<now)lim=min(lim,4);
#endif
  if((int32_t)(next-now)>0){delay(min((uint32_t)10,next-now));continue;}next=now+1000/max(lim,1);
  camera_fb_t*f=esp_camera_fb_get();
  if(!f){if(++bad>=2){bad=0;esp_camera_deinit();delay(200);if(!initCam(*cam)){delay(2000);}dirty=true;}continue;}bad=0;
  if(f->len>100&&f->len<=cap&&f->buf[0]==0xFF&&f->buf[1]==0xD8){int k=-1;xSemaphoreTake(mx,portMAX_DELAY);for(int i=0;i<slots;i++)if(i!=latest&&slot[i].ref==0){k=i;slot[i].ref=1;break;}xSemaphoreGive(mx);
   if(k>=0){memcpy(slot[k].b,f->buf,f->len);slot[k].len=f->len;slot[k].w=f->width;slot[k].h=f->height;xSemaphoreTake(mx,portMAX_DELAY);slot[k].ref=0;slot[k].seq=++seq;latest=k;xSemaphoreGive(mx);cnt++;}}
  esp_camera_fb_return(f);if(millis()-win>2000){fps=cnt*1000.f/(millis()-win);cnt=0;win=millis();}}}
/* ---------- karta pamięci, nagrywanie, ruch ---------- */
#if IX_PRO
static fs::FS*sd=nullptr;static uint64_t sdTotal=0,sdUsed=0;static String recName;static uint32_t recStart=0;static volatile bool sdBusy=false;
static bool mountSd(){sd=nullptr;if(cam&&cam->sd==1){
#if CONFIG_IDF_TARGET_ESP32S3
  SD_MMC.setPins(39,38,40);
#endif
  if(SD_MMC.begin("/sdcard",true,false,SDMMC_FREQ_DEFAULT,4)&&SD_MMC.cardType()!=CARD_NONE)sd=&SD_MMC;}
 else if(cam&&cam->sd==2){SPI.begin(7,8,9,21);if(SD.begin(21,SPI,20000000,"/sd",4)&&SD.cardType()!=CARD_NONE)sd=&SD;}
 if(sd){sd->mkdir("/ix");sdTotal=sd==(fs::FS*)&SD_MMC?SD_MMC.totalBytes():SD.totalBytes();sdUsed=sd==(fs::FS*)&SD_MMC?SD_MMC.usedBytes():SD.usedBytes();}con.printf("SD: %s\n",sd?"OK":"-");return sd;}
static bool okName(const String&n){if(n.length()<5||n.length()>40)return false;for(char c:n)if(!isalnum(c)&&c!='_'&&c!='-'&&c!='.')return false;return n.indexOf("..")<0&&(n.endsWith(".avi")||n.endsWith(".jpg"));}
static String stamp(){time_t t=time(nullptr);struct tm m;char b[40];localtime_r(&t,&m);if(m.tm_year>124)strftime(b,sizeof b,"%Y-%m-%d_%H-%M-%S",&m);else{static int boot=-1;if(boot<0){boot=q.getInt("boot",0)+1;q.putInt("boot",boot);}snprintf(b,sizeof b,"0000-%05d_%07lu",boot,(unsigned long)(millis()/1000));}return b;}
static std::vector<String> names(){std::vector<String>v;if(!sd)return v;File d=sd->open("/ix");if(!d)return v;for(File f=d.openNextFile();f;f=d.openNextFile()){String n=f.name();int i=n.lastIndexOf('/');if(i>=0)n=n.substring(i+1);if(okName(n))v.push_back(n);f.close();if(v.size()>=3000)break;}std::sort(v.begin(),v.end(),[](const String&a,const String&b){return strcmp(a.c_str(),b.c_str())<0;});return v;}
static bool room(){if(!sd)return false;uint64_t need=150ULL<<20;if(sdTotal-sdUsed>need)return true;if(!V[LOOP])return false;for(auto&n:names()){if(sdTotal-sdUsed>need)break;String p="/ix/"+n;if(n==recName)continue;File f=sd->open(p);size_t z=f?f.size():0;f.close();if(sd->remove(p))sdUsed-=min((uint64_t)z,sdUsed);}return sdTotal-sdUsed>need;}
static void photo(const char*tag){if(!room())return;Slot*s=take(seq,3000);if(!s)return;File f=sd->open("/ix/"+stamp()+tag+".jpg",FILE_WRITE);if(f){if(f.write(s->b,s->len)==s->len)sdUsed+=s->len;f.close();}give(s);}
static void recorder(void*){static uint8_t hd[AVI_HDR];const int MAXF=9000;AviIdx*ix=(AviIdx*)(psramFound()?ps_malloc(MAXF*sizeof(AviIdx)):malloc(600*sizeof(AviIdx)));int cap_=psramFound()?MAXF:600;uint32_t lapseAt=0;
 for(;;){delay(15);if(!sd||!ix){photoReq=0;recManual=false;recUntil=0;continue;}
  if(photoReq){int p=photoReq;photoReq=0;photo(p==2?"_ruch":"");}
  if(V[LAPSE]&&millis()-lapseAt>=(uint32_t)V[LAPSE]*1000){lapseAt=millis();photo("_seria");}
  if(!recManual&&recUntil<millis())continue;
  if(!room()){recManual=false;recUntil=0;con.println("SD: full");continue;}
  bool mo=!recManual;recName=stamp()+(mo?"_ruch":"")+".avi";File f=sd->open("/ix/"+recName,FILE_WRITE);if(!f){recManual=false;recUntil=0;sd=nullptr;continue;}
  recording=true;recStart=millis();aviHeader(hd,640,480,66666,0,0,0);f.write(hd,AVI_HDR);uint32_t movi=0,last=0;int n=0,w=0,h=0;bool err=false;
  while((recManual||recUntil>millis())&&n<cap_&&millis()-recStart<(uint32_t)V[SEG]*60000&&movi<1800000000UL){Slot*s=take(last,3000);if(!s)continue;last=s->seq;if(!w){w=s->w;h=s->h;}if(s->w!=w||s->h!=h){give(s);break;}
   uint32_t L=s->len,pad=L&1;uint8_t c[8]={'0','0','d','c'};le32(c+4,L);err=f.write(c,8)!=8||f.write(s->b,L)!=L;give(s);if(!err&&pad){uint8_t z=0;err=f.write(&z,1)!=1;}if(err)break;ix[n].off=4+movi;ix[n].len=L;n++;movi+=8+L+pad;if(photoReq){int p=photoReq;photoReq=0;photo(p==2?"_ruch":"");}}
  uint32_t ms=max((uint32_t)1,(uint32_t)(millis()-recStart));if(!err){uint8_t t[8]={'i','d','x','1'};le32(t+4,n*16);f.write(t,8);static uint8_t e[16*32];int k=0;for(int i=0;i<n;i++){uint8_t*p=e+k*16;memcpy(p,"00dc",4);le32(p+4,0x10);le32(p+8,ix[i].off);le32(p+12,ix[i].len);if(++k==32||i==n-1){f.write(e,k*16);k=0;}}
   aviHeader(hd,w,h,n?ms*1000ULL/n:66666,n,movi,8+n*16);f.seek(0);f.write(hd,AVI_HDR);}
  sdUsed+=AVI_HDR+movi+n*16+8;f.close();if(!n)sd->remove("/ix/"+recName);recName="";recording=false;if(err){recManual=false;recUntil=0;con.println("SD: write error");sd=nullptr;}}}
static void motion(void*){static Motion M;uint16_t*buf=nullptr;size_t bz=0;int hits=0;uint32_t last=0;for(;;){delay(300);if(!V[MOT]){M.ready=false;motionLevel=0;continue;}
  Slot*s=take(last,3000);if(!s)continue;last=s->seq;int w=s->w/8,h=s->h/8;size_t z=w*h*2+64;if(z>bz){free(buf);buf=(uint16_t*)(psramFound()?ps_malloc(z):malloc(z));bz=buf?z:0;M.ready=false;}bool ok=buf&&jpg2rgb565(s->b,s->len,(uint8_t*)buf,JPG_SCALE_8X);give(s);if(!ok)continue;
  static uint8_t g[Motion::W*Motion::H];for(int y=0;y<Motion::H;y++)for(int x=0;x<Motion::W;x++){uint32_t sum=0,n=0;for(int j=y*h/Motion::H;j<(y+1)*h/Motion::H;j++)for(int i=x*w/Motion::W;i<(x+1)*w/Motion::W;i++){uint16_t c=buf[j*w+i];c=(c>>8)|(c<<8);sum+=((c>>11)*8*77+((c>>5)&63)*4*150+(c&31)*8*29)>>8;n++;}g[y*Motion::W+x]=n?sum/n:0;}
  int thr=4+(100-V[SENS])*30/100;motionLevel=M.feed(g,thr);int need=V[SENS]>80?1:V[SENS]>40?2:4;
  if(motionLevel>=need&&motionLevel<85){if(++hits>=2){uint32_t n=millis();bool fresh=!motionAt||n-motionAt>5000;motionAt=n|1;if(fresh){motionCount=motionCount+1;con.println("Motion");if(V[MPHOTO]&&sd)photoReq=2;}if(V[MVIDEO]&&sd)recUntil=n+(uint32_t)V[MSEC]*1000;}}else hits=0;}}
#endif
/* ---------- światło ---------- */
static int ledPin(){return V[LPIN]>=0?V[LPIN]:cam?cam->led:-1;}
static int ledType(){return cam?(V[LPIN]>=0&&V[LPIN]!=cam->led?2:cam->ledType):0;}
static bool pinOk(int p){if(p<0||!cam)return false;const int8_t*c=&cam->pwdn;for(int i=0;i<16;i++)if(c[i]==p)return false;
#if CONFIG_IDF_TARGET_ESP32S3
 return !(p>=26&&p<=40)&&p!=19&&p!=20&&p!=43&&p!=44&&p<=48;
#else
 return p==4||p==2||(p>=12&&p<=15)||p==32||p==33;
#endif
}
static void light(){static uint32_t t;static int lp=-2;static uint32_t was=1;if(millis()-t<30)return;t=millis();int p=ledPin(),ty=ledType();if(!ty||!pinOk(p))return;
 if(p!=lp){lp=p;was=1;if(ty==1){ledcSetup(6,5000,8);ledcAttachPin(p,6);}}
 int m=V[LED];float k=V[LI]/100.f;int r=V[LR],g=V[LG],b=V[LB];
#if IX_PRO
 if(V[MOT]&&V[MLED]&&motionAt&&millis()-motionAt<(uint32_t)V[MSEC]*1000){m=1;r=g=b=255;k=1;}
#endif
 if(m==0)k=0;if(m==2)k*=0.08f+0.92f*(0.5f+0.5f*sinf(millis()/700.f));
 if(m==3){float h=fmodf(millis()/40.f,360)/60;float x=1-fabsf(fmodf(h,2)-1);float R=h<1||h>=5?1:h<2||h>=4?x:0,G=h<1?x:h<3?1:h<4?x:0,B=h<2?0:h<3?x:h<5?1:x;r=R*255;g=G*255;b=B*255;}
 if(m==4)k=millis()/120%8<1?k:0;
 k*=k;int a=r*k,c=g*k,d=b*k;if(m&&k>0&&!(a|c|d))a=c=d=1;uint32_t v=ty==1?(uint32_t)(255*k):(uint32_t)a<<16|c<<8|d;if(v==was)return;was=v;if(ty==1)ledcWrite(6,v);else neopixelWrite(p,a,c,d);}
/* ---------- dostęp ---------- */
static String token,pass;static bool eq(const String&a,const String&b){if(a.length()!=b.length())return false;uint8_t x=0;for(size_t i=0;i<a.length();i++)x|=a[i]^b[i];return !x;}
static bool authed(const char*cookie){if(!pass.length())return true;const char*p=strstr(cookie,"ixk=");return p&&eq(String(p+4).substring(0,32),token);}
static bool gate(httpd_req_t*r,bool change){char c[300]="",x[4]="";httpd_req_get_hdr_value_str(r,"Cookie",c,sizeof c);if(!authed(c)){httpd_resp_set_status(r,"401 Unauthorized");httpd_resp_sendstr(r,"{}");return false;}if(change&&httpd_req_get_hdr_value_str(r,"X-IX",x,sizeof x)!=ESP_OK){httpd_resp_set_status(r,"403 Forbidden");httpd_resp_sendstr(r,"{}");return false;}return true;}
static bool wifiGate(httpd_req_t*r){char c[300]="",o[80]="",h[64]="";httpd_req_get_hdr_value_str(r,"Cookie",c,sizeof c);httpd_req_get_hdr_value_str(r,"Host",h,sizeof h);bool cross=httpd_req_get_hdr_value_str(r,"Origin",o,sizeof o)==ESP_OK&&String(o)!="http://"+String(h);return authed(c)&&!cross;}
static String body(httpd_req_t*r){String s;int n=r->content_len;if(n<=0||n>900)return s;std::vector<char>b(n+1,0);int g=0;while(g<n){int k=httpd_req_recv(r,b.data()+g,n-g);if(k<=0)return "";g+=k;}return b.data();}
static String esj(const String&s){String o;for(char c:s){if(c=='"'||c=='\\')o+='\\';if((uint8_t)c>=32)o+=c;}return o;}
/* ---------- strona i polecenia (port 80) ---------- */
static esp_err_t hIndex(httpd_req_t*r){httpd_resp_set_type(r,"text/html; charset=utf-8");httpd_resp_set_hdr(r,"Content-Encoding","gzip");httpd_resp_set_hdr(r,"Cache-Control","no-cache");return httpd_resp_send(r,(const char*)UI,sizeof UI);}
static esp_err_t hState(httpd_req_t*r){if(!gate(r,false))return ESP_OK;String j="{\"v\":{";j.reserve(1300);for(int i=0;i<N;i++){if(i)j+=',';j+="\"";j+=D[i].k;j+="\":";j+=V[i];}
 char b[700];snprintf(b,sizeof b,"},\"pro\":%d,\"ver\":\"%s\",\"board\":\"%s\",\"pid\":%u,\"ps\":%u,\"max\":%d,\"fps\":%.1f,\"temp\":%.0f,\"hot\":%d,\"rssi\":%d,\"ap\":%d,\"up\":%lu,\"led\":%d,\"lpin\":%d,\"view\":%d,\"mhz\":%d,\"heap\":%u,\"lock\":%d,\"time\":%ld,\"ip\":\"%s\",\"name\":\"%s\"",IX_PRO,VER,cam?cam->n:"",pid,(unsigned)(ESP.getPsramSize()>>20),maxSize(),fps,temp,hot,(int)WiFi.RSSI(),net::ap,(unsigned long)(millis()/1000),pinOk(ledPin())?ledType():0,ledPin(),(int)viewers,(int)getCpuFrequencyMhz(),(unsigned)(ESP.getFreeHeap()>>10),pass.length()>0,(long)time(nullptr),net::ip.c_str(),net::apName.c_str());j+=b;
#if IX_PRO
 snprintf(b,sizeof b,",\"sd\":%d,\"slot\":%d,\"tot\":%u,\"used\":%u,\"rec\":%d,\"rs\":%lu,\"man\":%d,\"ml\":%d,\"mc\":%lu,\"ma\":%ld",sd!=nullptr,cam&&cam->sd,(unsigned)(sdTotal>>20),(unsigned)(sdUsed>>20),(int)recording,recording?(unsigned long)((millis()-recStart)/1000):0UL,(int)recManual,(int)motionLevel,(unsigned long)motionCount,motionAt?(long)((millis()-motionAt)/1000):-1L);j+=b;
#endif
 j+="}";httpd_resp_set_type(r,"application/json");httpd_resp_set_hdr(r,"Cache-Control","no-store");return httpd_resp_send(r,j.c_str(),j.length());}
static esp_err_t hSet(httpd_req_t*r){String b=body(r);if(!gate(r,true))return ESP_OK;int i=0;while(i<(int)b.length()){int e=b.indexOf('&',i);if(e<0)e=b.length();int k=b.indexOf('=',i);if(k>i&&k<e)setv(b.substring(i,k).c_str(),b.substring(k+1,e).toInt());i=e+1;}return httpd_resp_sendstr(r,"{}");}
static esp_err_t hLogin(httpd_req_t*r){String p=net::field(body(r),"p");static uint32_t block=0;if(millis()<block||!eq(p,pass)){block=millis()+1500;httpd_resp_set_status(r,"401 Unauthorized");return httpd_resp_sendstr(r,"{}");}static String c;c="ixk="+token+"; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict";httpd_resp_set_hdr(r,"Set-Cookie",c.c_str());return httpd_resp_sendstr(r,"{}");}
static void newToken(){token="";for(int i=0;i<4;i++){char t[9];snprintf(t,sizeof t,"%08x",(unsigned)esp_random());token+=t;}q.putString("tok",token);}
static esp_err_t hCmd(httpd_req_t*r){String b=body(r);if(!gate(r,true))return ESP_OK;String c=net::field(b,"c");bool ok=true;
 if(c=="time"){long t=net::field(b,"t").toInt();if(t>1700000000L&&time(nullptr)<1700000000L){struct timeval v={t,0};settimeofday(&v,nullptr);}}
 else if(c=="reboot"){httpd_resp_sendstr(r,"{}");delay(300);ESP.restart();}
 else if(c=="reset"){for(int i=0;i<N;i++)V[i]=D[i].d;dirty=true;saveAt=millis()+100;}
 else if(c=="pass"){String p=net::field(b,"p");if(p.length()&&(p.length()<6||p.length()>40))ok=false;else{pass=p;q.putString("pw",p);newToken();static String k;k="ixk="+token+"; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict";httpd_resp_set_hdr(r,"Set-Cookie",k.c_str());}}
#if IX_PRO
 else if(c=="photo"){ok=sd;if(ok)photoReq=1;}
 else if(c=="rec"){ok=sd;recManual=ok;}
 else if(c=="stop"){recManual=false;recUntil=0;}
 else if(c=="sd"){ok=recording?true:mountSd();}
 else if(c=="del"){String n=net::field(b,"n");ok=sd&&okName(n)&&n!=recName;if(ok){File f=sd->open("/ix/"+n);size_t z=f?f.size():0;f.close();ok=sd->remove("/ix/"+n);if(ok)sdUsed-=min((uint64_t)z,sdUsed);}}
#endif
 else ok=false;if(!ok)httpd_resp_set_status(r,"409 Conflict");return httpd_resp_sendstr(r,"{}");}
static esp_err_t hJpg(httpd_req_t*r){if(!gate(r,false))return ESP_OK;if(!cam)return httpd_resp_send_500(r);uint32_t s0=asleep?seq:(seq?seq-1:0);Slot*s=take(s0,4000);if(!s)return httpd_resp_send_500(r);httpd_resp_set_type(r,"image/jpeg");httpd_resp_set_hdr(r,"Cache-Control","no-store");esp_err_t e=httpd_resp_send(r,(char*)s->b,s->len);give(s);return e;}
#if IX_PRO
static esp_err_t hFiles(httpd_req_t*r){if(!gate(r,false))return ESP_OK;httpd_resp_set_type(r,"application/json");auto v=names();String j="[";int from=max(0,(int)v.size()-300);for(int i=v.size()-1;i>=from;i--){if(v[i]==recName)continue;File f=sd->open("/ix/"+v[i]);if(j.length()>1)j+=',';j+="[\""+v[i]+"\","+String((unsigned)(f?f.size():0))+"]";f.close();if(j.length()>1000){httpd_resp_send_chunk(r,j.c_str(),j.length());j=" ";}}j+="]";httpd_resp_send_chunk(r,j.c_str(),j.length());return httpd_resp_send_chunk(r,nullptr,0);}
#endif
/* ---------- obraz i pliki (port 81), każdy klient we własnym zadaniu ---------- */
static bool out(int s,const void*d,size_t n){const uint8_t*p=(const uint8_t*)d;while(n){int k=send(s,p,n>4096?4096:n,0);if(k<=0)return false;p+=k;n-=k;}return true;}
static String hdr(const String&h,const char*k){String l=h;l.toLowerCase();String f=String("\n")+k+":";int i=l.indexOf(f);if(i<0)return "";i+=f.length();int e=h.indexOf('\r',i);String v=h.substring(i,e<0?h.length():e);v.trim();return v;}
static volatile int clients=0;
static void client(void*a){int s=(int)(intptr_t)a;struct timeval tv={6,0};setsockopt(s,SOL_SOCKET,SO_SNDTIMEO,&tv,sizeof tv);tv.tv_sec=4;setsockopt(s,SOL_SOCKET,SO_RCVTIMEO,&tv,sizeof tv);int one=1;setsockopt(s,IPPROTO_TCP,TCP_NODELAY,&one,sizeof one);
 {String h;char b[257];while(h.length()<2500&&h.indexOf("\r\n\r\n")<0){int n=recv(s,b,256,0);if(n<=0)break;b[n]=0;h+=b;}
 String path=h.substring(4,max(4,h.indexOf(' ',4))),origin=hdr(h,"origin"),host=hdr(h,"host");int c=host.indexOf(':');if(c>0)host=host.substring(0,c);
 String cors=origin=="http://"+host?"Access-Control-Allow-Origin: "+origin+"\r\nAccess-Control-Allow-Credentials: true\r\nVary: Origin\r\n":String("");String base="Cache-Control: no-store\r\nConnection: close\r\n"+cors;
 if(!h.startsWith("GET "))out(s,"HTTP/1.1 405 X\r\n\r\n",18);
 else if(!authed(hdr(h,"cookie").c_str())){String m="HTTP/1.1 401 Unauthorized\r\n"+base+"\r\n";out(s,m.c_str(),m.length());}
 else if((path=="/live"||path=="/stream")&&cam&&viewers<3){viewers=viewers+1;bool mj=path=="/stream";String m="HTTP/1.1 200 OK\r\n"+base+"Content-Type: "+(mj?"multipart/x-mixed-replace;boundary=ix":"application/octet-stream")+"\r\n\r\n";bool ok=out(s,m.c_str(),m.length());uint32_t last=0;int miss=0;
  while(ok){Slot*f=take(last,3000);if(!f){if(++miss>4)break;continue;}miss=0;last=f->seq;if(mj){char x[90];int n=snprintf(x,sizeof x,"--ix\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",(unsigned)f->len);ok=out(s,x,n)&&out(s,f->b,f->len)&&out(s,"\r\n",2);}else{uint8_t x[4];le32(x,f->len);ok=out(s,x,4)&&out(s,f->b,f->len);}give(f);}
  viewers=viewers-1;}
#if IX_PRO
 else if(path.startsWith("/f?n=")){String n=net::unhex(path.substring(5));bool dl=false;int k=n.indexOf('&');if(k>=0){dl=true;n=n.substring(0,k);}File f;if(sd&&okName(n)&&n!=recName)f=sd->open("/ix/"+n);
  if(f){String m="HTTP/1.1 200 OK\r\n"+base+"Content-Length: "+String((unsigned)f.size())+"\r\nContent-Type: "+(n.endsWith(".jpg")?"image/jpeg":"video/x-msvideo")+(dl?"\r\nContent-Disposition: attachment; filename=\""+n+"\"":String(""))+"\r\n\r\n";bool ok=out(s,m.c_str(),m.length());uint8_t*x=(uint8_t*)malloc(8192);while(ok&&x){int g=f.read(x,8192);if(g<=0)break;ok=out(s,x,g);}free(x);f.close();}
  else{String m="HTTP/1.1 404 Not Found\r\n"+base+"\r\n";out(s,m.c_str(),m.length());}}
#endif
 else{String m="HTTP/1.1 503 Busy\r\n"+base+"\r\n";out(s,m.c_str(),m.length());}}
 shutdown(s,SHUT_RDWR);close(s);clients=clients-1;vTaskDelete(nullptr);}
static void server(void*){int l=socket(AF_INET,SOCK_STREAM,0),one=1;setsockopt(l,SOL_SOCKET,SO_REUSEADDR,&one,sizeof one);struct sockaddr_in a={};a.sin_family=AF_INET;a.sin_port=htons(81);a.sin_addr.s_addr=INADDR_ANY;if(bind(l,(sockaddr*)&a,sizeof a)<0||listen(l,3)<0){con.println("port 81: error");vTaskDelete(nullptr);}
 for(;;){int s=accept(l,nullptr,nullptr);if(s<0){delay(50);continue;}if(clients>=5){close(s);continue;}clients=clients+1;if(xTaskCreatePinnedToCore(client,"cl",7168,(void*)(intptr_t)s,4,nullptr,1)!=pdPASS){clients=clients-1;close(s);}}}
/* ---------- start ---------- */
void setup(){con.begin(115200);delay(300);con.printf("\nIX Kamera %s " VER "\n",IX_PRO?"Pro":"Mini");q.begin("ixcam2",false);load();pass=q.getString("pw","");token=q.getString("tok","");if(token.length()!=32)newToken();mx=xSemaphoreCreateMutex();
 int n=sizeof P/sizeof*P,last=q.getInt("pins",0);for(int i=0;i<n&&!cam;i++){int k=(last+i)%n;con.printf("%s: ",P[k].n);if(initCam(P[k])){cam=&P[k];if(k!=last)q.putInt("pins",k);con.printf("OK (OV%x)\n",pid);}else con.println("-");}
 bool ps=psramFound();con.printf("PSRAM: %u MB\n",(unsigned)(ESP.getPsramSize()>>20));slots=ps?4:2;cap=ps?min((size_t)400000,(size_t)(ESP.getFreePsram()/6)):36000;for(int i=0;i<slots;i++){slot[i].b=(uint8_t*)(ps?ps_malloc(cap):malloc(cap));if(!slot[i].b){slots=i;break;}}
#if IX_PRO
 mountSd();
#endif
 net::guard=wifiGate;net::begin("IX-Kamera");if(net::ap){WiFi.mode(WIFI_AP);}configTzTime("CET-1CEST,M3.5.0,M10.5.0/3","pool.ntp.org","time.cloudflare.com");if(MDNS.begin("ix-kamera"))MDNS.addService("http","tcp",80);
 net::on("/",hIndex);net::on("/api/state",hState);net::on("/api/set",hSet,HTTP_POST);net::on("/api/cmd",hCmd,HTTP_POST);net::on("/api/login",hLogin,HTTP_POST);net::on("/jpg",hJpg);
#if IX_PRO
 net::on("/api/files",hFiles);
#endif
 if(cam){want();xTaskCreatePinnedToCore(capture,"cap",6144,nullptr,6,nullptr,1);
#if IX_PRO
  xTaskCreatePinnedToCore(recorder,"rec",7168,nullptr,3,nullptr,0);xTaskCreatePinnedToCore(motion,"mot",7168,nullptr,2,nullptr,0);
#endif
 }xTaskCreatePinnedToCore(server,"srv",4096,nullptr,5,nullptr,0);net::info();}
void loop(){net::loop();light();if(saveAt&&(int32_t)(millis()-saveAt)>0){saveAt=0;for(int i=0;i<N;i++)if(q.getShort(D[i].k,D[i].d)!=V[i])q.putShort(D[i].k,V[i]);}
 static uint32_t t;if(millis()-t>3000){t=millis();
#if CONFIG_IDF_TARGET_ESP32S3
  temp=temperatureRead();hot=temp>(hot?72:80);
#endif
  static uint32_t w;if(!net::ap&&WiFi.status()!=WL_CONNECTED&&millis()-w>15000){w=millis();WiFi.reconnect();}}
 delay(10);}
