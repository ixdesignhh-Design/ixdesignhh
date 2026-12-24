// IX Ekran: rozpoznaje płytkę z ekranem, sprawdza kolory i dotyk, potem pokazuje zegar. © 2026 IX AI Software
#include "net.h"
#include <Wire.h>
#define LGFX_USE_V1
#define LGFX_AUTODETECT
#include <LovyanGFX.hpp>
#include <LGFX_AUTODETECT.hpp>
#include <time.h>
class Oled:public lgfx::LGFX_Device{lgfx::Panel_SSD1306 p;lgfx::Bus_I2C b;public:void pins(int sda,int scl,int addr,int rst){auto c=b.config();c.i2c_port=0;c.freq_write=400000;c.freq_read=400000;c.pin_sda=sda;c.pin_scl=scl;c.i2c_addr=addr;b.config(c);p.setBus(&b);auto d=p.config();d.pin_rst=rst;d.memory_width=d.panel_width=128;d.memory_height=d.panel_height=64;p.config(d);setPanel(&p);}};
static LGFX lcd;static Oled oled;static lgfx::LGFX_Device*g=nullptr;static bool mono=false;
static const int8_t I2C[][4]={ // sda, scl, reset, zasilanie (0 = włączone)
#if CONFIG_IDF_TARGET_ESP32S3
 {17,18,21,36},{41,42,-1,-1},{8,9,-1,-1},{5,6,-1,-1},{4,5,-1,-1}
#elif CONFIG_IDF_TARGET_ESP32C3
 {3,4,-1,-1},{5,6,-1,-1},{8,9,-1,-1},{4,5,-1,-1},{6,7,-1,-1}
#else
 {21,22,-1,-1},{5,4,-1,-1},{4,15,16,21}
#endif
};
static bool findOled(){for(auto&p:I2C){if(p[3]>=0){pinMode(p[3],OUTPUT);digitalWrite(p[3],LOW);delay(30);}if(p[2]>=0){pinMode(p[2],OUTPUT);digitalWrite(p[2],LOW);delay(20);digitalWrite(p[2],HIGH);delay(20);}
  for(int k=0;k<2;k++){int sda=p[k],scl=p[1-k];Wire.begin(sda,scl,100000);Wire.setTimeOut(20);for(int a=0x3C;a<=0x3D;a++){Wire.beginTransmission(a);if(Wire.endTransmission()==0){Wire.end();con.printf("OLED 0x%02X  SDA %d  SCL %d\n",a,sda,scl);oled.pins(sda,scl,a,p[2]);if(oled.init()){g=&oled;mono=true;return true;}}}Wire.end();}
  if(p[2]>=0)pinMode(p[2],INPUT);if(p[3]>=0)pinMode(p[3],INPUT);}return false;}
static void center(const String&s,int y,const lgfx::IFont*f,uint32_t c){g->setFont(f);g->setTextColor(c,TFT_BLACK);g->setTextDatum(textdatum_t::middle_center);g->drawString(s.c_str(),g->width()/2,y);}
static void test(){int w=g->width(),h=g->height();if(!mono){const uint32_t c[]={0xFF0000u,0x00FF00u,0x0000FFu,0xFFFFFFu};for(auto x:c){g->fillScreen(g->color888(x>>16,x>>8&255,x&255));delay(700);}for(int x=0;x<w;x++){uint8_t v=x*255/w;g->drawFastVLine(x,0,h/2,g->color888(v,v,v));g->drawFastVLine(x,h/2,h-h/2,g->color888(255,v/2+60,43));}delay(1200);}
 else{g->fillScreen(TFT_WHITE);delay(700);g->fillScreen(TFT_BLACK);}
 g->fillScreen(TFT_BLACK);g->drawRect(0,0,w,h,TFT_WHITE);center("IX",h/2-(mono?10:18),mono?(const lgfx::IFont*)&fonts::FreeSansBold12pt7b:&fonts::FreeSansBold24pt7b,g->color888(255,106,43));center(String(w)+" x "+h,h/2+(mono?14:26),&fonts::Font2,TFT_WHITE);delay(1600);g->fillScreen(TFT_BLACK);}
static esp_err_t index_(httpd_req_t*r){httpd_resp_set_type(r,"text/html");String h=net::HEAD;h+="<h1><b>IX</b> Ekran</h1><div class=r><a class=b href=/wifi>Wi-Fi</a></div>";return httpd_resp_send(r,h.c_str(),h.length());}
void setup(){con.begin(115200);delay(400);con.println("\nIX Ekran 1.0");
 if(lcd.init()&&lcd.getBoard()!=lgfx::board_t::board_unknown&&lcd.width()>0){g=&lcd;con.printf("Display: %d x %d, board %d\n",(int)lcd.width(),(int)lcd.height(),(int)lcd.getBoard());}else if(!findOled())con.println("Display: -");
 if(g){if(g->width()<g->height()&&!mono)g->setRotation(1);g->setBrightness(200);test();center("Wi-Fi ...",g->height()/2,&fonts::Font2,TFT_WHITE);}
 net::begin("IX-Ekran");net::on("/",index_);configTzTime("CET-1CEST,M3.5.0,M10.5.0/3","pool.ntp.org","time.cloudflare.com");if(g)g->fillScreen(TFT_BLACK);net::info();}
void loop(){net::loop();if(!g){delay(50);return;}static int last=-1;static bool drawn=false;int h=g->height();const lgfx::IFont*small=&fonts::Font2;
 if(g->touch()){lgfx::touch_point_t p;if(g->getTouch(&p)){g->fillCircle(p.x,p.y,4,g->color888(255,106,43));static uint32_t s;if(millis()-s>400){s=millis();con.printf("Touch: %d,%d\n",(int)p.x,(int)p.y);}delay(8);return;}}
 struct tm t;if(getLocalTime(&t,5)){if(t.tm_sec!=last){if(last<0||t.tm_sec==0)g->fillScreen(TFT_BLACK);last=t.tm_sec;char b[12];strftime(b,sizeof b,mono?"%H:%M":"%H:%M:%S",&t);
   center(b,h/2-(mono?8:14),mono?(const lgfx::IFont*)&fonts::FreeSansBold18pt7b:g->width()>=300?(const lgfx::IFont*)&fonts::Font7:&fonts::FreeSansBold24pt7b,TFT_WHITE);strftime(b,sizeof b,"%d.%m.%Y",&t);center(b,h/2+(mono?22:36),small,g->color888(255,140,90));}}
 else if(!drawn&&net::ap){drawn=true;center("Wi-Fi: "+net::apName,h/2-(mono?22:30),small,TFT_WHITE);center(net::apPass,h/2-(mono?4:6),small,g->color888(255,140,90));center("http://"+net::ip+"/wifi",h/2+(mono?16:22),small,TFT_WHITE);}
 delay(30);}
