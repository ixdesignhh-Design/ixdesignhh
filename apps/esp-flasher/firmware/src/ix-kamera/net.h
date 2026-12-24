// IX · wspólna obsługa Wi-Fi: ustawienie przez konsolę USB ("wifi NAZWA|HASLO") albo przez własną sieć płytki.
#pragma once
#include <Arduino.h>
#include <WiFi.h>
#include <Preferences.h>
#include <esp_http_server.h>
// konsola na obu złączach naraz: układ USB-UART i USB wbudowane w układ
struct Dual:Stream{
#if ARDUINO_USB_CDC_ON_BOOT
 HardwareSerial&u=Serial0;
 void begin(long b){u.begin(b);
#if CONFIG_IDF_TARGET_ESP32S2
  Serial.begin(b);
#else
  Serial.setTxBufferSize(4096);Serial.begin(b);
#endif
  Serial.setTxTimeoutMs(0);}
 size_t write(uint8_t c)override{Serial.write(c);return u.write(c);}
 size_t write(const uint8_t*b,size_t n)override{Serial.write(b,n);return u.write(b,n);}
 int available()override{return u.available()+Serial.available();}
 int read()override{return u.available()?u.read():Serial.read();}
 int peek()override{return u.available()?u.peek():Serial.peek();}
#else
 void begin(long b){Serial.begin(b);}
 size_t write(uint8_t c)override{return Serial.write(c);}
 size_t write(const uint8_t*b,size_t n)override{return Serial.write(b,n);}
 int available()override{return Serial.available();}
 int read()override{return Serial.read();}
 int peek()override{return Serial.peek();}
#endif
};
static Dual con;
namespace net {
inline Preferences prefs; inline String apName, apPass, ip; inline bool ap=false; inline httpd_handle_t srv=nullptr; inline String line;
inline bool(*guard)(httpd_req_t*)=nullptr;
inline bool denied(httpd_req_t*r){if(!guard||guard(r))return false;httpd_resp_set_status(r,"403 Forbidden");httpd_resp_sendstr(r,"403");return true;}
inline String unhex(const String&s){String o;for(size_t i=0;i<s.length();i++){if(s[i]=='+')o+=' ';else if(s[i]=='%'&&i+2<s.length()){char h[3]={s[i+1],s[i+2],0};o+=(char)strtol(h,0,16);i+=2;}else o+=s[i];}return o;}
inline String field(const String&b,const char*k){String key=String(k)+"=";int i=b.startsWith(key)?0:b.indexOf("&"+key);if(i<0)return "";if(i)i++;i+=key.length();int e=b.indexOf('&',i);return unhex(b.substring(i,e<0?b.length():e));}
inline String esc(String s){s.replace("&","&amp;");s.replace("<","&lt;");s.replace("\"","&quot;");return s;}
inline void save(const String&s,const String&p){prefs.putString("ssid",s);prefs.putString("pass",p);con.println("OK, restart...");delay(600);ESP.restart();}
static const char HEAD[]="<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><style>body{margin:0;background:#17191d;color:#eef0f4;font:16px/1.5 system-ui,sans-serif}main{max-width:760px;margin:auto;padding:18px}h1{font-size:21px;margin:0 0 14px}h1 b{color:#ff7a3d}input,select,button,a.b{font:inherit;box-sizing:border-box;min-height:46px;border-radius:12px;border:0;padding:0 14px;background:#2a2e36;color:#fff}button,a.b{background:#ff6a2b;color:#1b1206;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}form input,form button{width:100%;margin:0 0 10px;justify-content:center}img{width:100%;border-radius:14px;background:#000;display:block}.r{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}pre{white-space:pre-wrap;background:#0d0e10;padding:14px;border-radius:12px;font-size:14px}</style><main>";
inline esp_err_t wifiPage(httpd_req_t*r){if(denied(r))return ESP_OK;httpd_resp_set_type(r,"text/html");String h=HEAD;h+="<h1><b>IX</b> Wi-Fi</h1><form method=post action=/wifi><input name=s list=n placeholder='Wi-Fi' required maxlength=32 autocapitalize=off><datalist id=n>";int n=WiFi.scanNetworks();for(int i=0;i<n&&i<20;i++)h+="<option value=\""+esc(WiFi.SSID(i))+"\">";h+="</datalist><input name=p type=password maxlength=63 placeholder='Passwort / Has&#322;o / Password'><button>OK</button></form>";return httpd_resp_send(r,h.c_str(),h.length());}
inline esp_err_t wifiPost(httpd_req_t*r){if(denied(r))return ESP_OK;char b[400];int n=min((int)r->content_len,(int)sizeof b-1),g=0;while(g<n){int k=httpd_req_recv(r,b+g,n-g);if(k<=0)return ESP_FAIL;g+=k;}b[g]=0;String s=field(b,"s"),p=field(b,"p");if(!s.length()||s.length()>32||p.length()>63){httpd_resp_set_status(r,"400 Bad Request");return httpd_resp_sendstr(r,"400");}
 httpd_resp_set_type(r,"text/html");String h=HEAD;h+="<h1><b>IX</b> OK</h1><p>Restart &hellip; &rarr; "+esc(s)+"</p>";httpd_resp_send(r,h.c_str(),h.length());delay(300);save(s,p);return ESP_OK;}
inline void on(const char*u,esp_err_t(*f)(httpd_req_t*),httpd_method_t m=HTTP_GET){httpd_uri_t x={};x.uri=u;x.method=m;x.handler=f;httpd_register_uri_handler(srv,&x);}
inline void begin(const char*name){prefs.begin("ix",false);uint8_t m[6];esp_efuse_mac_get_default(m);char t[8];snprintf(t,sizeof t,"%02X%02X",m[4],m[5]);apName=String(name)+"-"+t;
 String s=prefs.getString("ssid",""),p=prefs.getString("pass","");WiFi.persistent(false);WiFi.setHostname(apName.c_str());
 if(s.length()){WiFi.mode(WIFI_STA);WiFi.setSleep(false);WiFi.begin(s.c_str(),p.c_str());con.printf("Wi-Fi: %s ",s.c_str());for(int i=0;i<40&&WiFi.status()!=WL_CONNECTED;i++){delay(500);con.print('.');}con.println();}
 if(WiFi.status()==WL_CONNECTED)ip=WiFi.localIP().toString();
 else{ap=true;apPass=prefs.getString("appw","");if(apPass.length()<8){static const char C[]="abcdefghjkmnpqrstuvwxyz23456789";apPass="";for(int i=0;i<10;i++)apPass+=C[esp_random()%(sizeof C-1)];prefs.putString("appw",apPass);}
  WiFi.mode(WIFI_AP_STA);WiFi.softAP(apName.c_str(),apPass.c_str());ip=WiFi.softAPIP().toString();}
 httpd_config_t c=HTTPD_DEFAULT_CONFIG();c.lru_purge_enable=true;c.stack_size=8192;c.max_uri_handlers=12;c.max_open_sockets=6;if(httpd_start(&srv,&c)==ESP_OK){on("/wifi",wifiPage);on("/wifi",wifiPost,HTTP_POST);}}
inline void info(){con.println();if(ap)con.printf("Wi-Fi: %s\nPassword: %s\nhttp://%s/\nHome Wi-Fi: http://%s/wifi  |  USB: wifi NAME|PASSWORD\n",apName.c_str(),apPass.c_str(),ip.c_str(),ip.c_str());else con.printf("OK  http://%s/\n",ip.c_str());}
// komendy z konsoli: wifi NAZWA|HASLO, info, reset
inline void loop(){
 // własna sieć czeka na pierwsze połączenie: dane powtarzane, bo konsola mogła otworzyć się po starcie
 static uint32_t t0;static bool seen=false;if(ap&&!seen){if(WiFi.softAPgetStationNum()>0)seen=true;else if(millis()-t0>12000){t0=millis();info();}}
 while(con.available()){char c=con.read();if(c=='\r')continue;if(c!='\n'){if(line.length()<120)line+=c;continue;}String l=line;line="";l.trim();
  if(l.startsWith("wifi ")){int b=l.indexOf('|');String s=b<0?l.substring(5):l.substring(5,b),p=b<0?String(""):l.substring(b+1);if(s.length())save(s,p);}
  else if(l=="reset"){prefs.clear();ESP.restart();}else if(l.length())info();}}
}
