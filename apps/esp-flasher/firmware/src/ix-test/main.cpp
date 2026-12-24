// IX Test płytki: układ, pamięć, sieci Wi-Fi, urządzenia I2C i mruganie diodą. © 2026 IX AI Software
#include "net.h"
#include <Wire.h>
static String rep;
#if CONFIG_IDF_TARGET_ESP32C3
static const int LED=8,SDA_=5,SCL_=6;
#elif CONFIG_IDF_TARGET_ESP32S3
static const int LED=48,SDA_=8,SCL_=9;
#elif CONFIG_IDF_TARGET_ESP32S2
static const int LED=18,SDA_=8,SCL_=9;
#else
static const int LED=2,SDA_=21,SCL_=22;
#endif
static void out(const char*f,...){char b[160];va_list a;va_start(a,f);vsnprintf(b,sizeof b,f,a);va_end(a);rep+=b;rep+='\n';con.println(b);}
static void led(bool on){
#if CONFIG_IDF_TARGET_ESP32
 digitalWrite(LED,on);
#else
 neopixelWrite(LED,on?24:0,on?8:0,0);
#endif
}
static void scan(){rep="";out("Chip: %s rev %d, %d x %d MHz",ESP.getChipModel(),ESP.getChipRevision(),ESP.getChipCores(),(int)ESP.getCpuFreqMHz());out("Flash: %u MB",(unsigned)(ESP.getFlashChipSize()>>20));out("PSRAM: %u KB",(unsigned)(ESP.getPsramSize()>>10));out("RAM: %u KB",(unsigned)(ESP.getFreeHeap()>>10));out("MAC: %s",WiFi.macAddress().c_str());
 Wire.begin(SDA_,SCL_,100000);Wire.setTimeOut(20);int c=0;for(int a=8;a<120;a++){Wire.beginTransmission(a);if(Wire.endTransmission()==0){out("I2C: 0x%02X (SDA %d, SCL %d)",a,SDA_,SCL_);c++;}}Wire.end();if(!c)out("I2C: - (SDA %d, SCL %d)",SDA_,SCL_);
 int n=WiFi.scanNetworks();out("Wi-Fi: %d",max(n,0));for(int i=0;i<n&&i<15;i++)out("  %4d dBm  ch %2d  %s",(int)WiFi.RSSI(i),(int)WiFi.channel(i),WiFi.SSID(i).c_str());}
static esp_err_t index_(httpd_req_t*r){httpd_resp_set_type(r,"text/html");String h=net::HEAD;h+="<h1><b>IX</b> Test</h1><pre>"+net::esc(rep)+"</pre><div class=r><a class=b href=/wifi>Wi-Fi</a></div>";return httpd_resp_send(r,h.c_str(),h.length());}
void setup(){con.begin(115200);delay(400);con.println("\nIX Test 1.0");
#if CONFIG_IDF_TARGET_ESP32
 pinMode(LED,OUTPUT);
#endif
 net::begin("IX-Test");scan();net::on("/",index_);net::info();}
void loop(){net::loop();static uint32_t t;static bool on;if(millis()-t>500){t=millis();led(on=!on);}delay(10);}
