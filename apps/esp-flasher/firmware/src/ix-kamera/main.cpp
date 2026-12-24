// IX Kamera: obraz na żywo w przeglądarce. Układ pinów rozpoznawany automatycznie. © 2026 IX AI Software
#include "net.h"
#include "esp_camera.h"
struct Pins{const char*n;int8_t pwdn,rst,xclk,sda,scl,d7,d6,d5,d4,d3,d2,d1,d0,vs,hr,pc,led;};
static const Pins P[]={
#if CONFIG_IDF_TARGET_ESP32S3
 {"ESP32-S3 CAM / S3-EYE",-1,-1,15,4,5,16,17,18,12,10,8,9,11,6,7,13,-1},
 {"XIAO ESP32S3 Sense",-1,-1,10,40,39,48,11,12,14,16,18,17,15,38,47,13,-1},
#else
 {"AI-Thinker ESP32-CAM",32,-1,0,26,27,35,34,39,36,21,19,18,5,25,23,22,4},
 {"WROVER CAM",-1,-1,21,26,27,35,34,39,36,19,18,5,4,25,23,22,-1},
 {"ESP-EYE",-1,-1,4,18,23,36,37,38,39,35,14,13,34,5,27,25,-1},
 {"M5Camera",-1,15,27,25,23,19,36,18,39,5,34,35,32,22,26,21,-1},
 {"M5Camera B",-1,15,27,22,23,19,36,18,39,5,34,35,32,25,26,21,-1},
#endif
};
static const Pins*cam=nullptr;static SemaphoreHandle_t oneStream;
static bool tryCam(const Pins&p){camera_config_t c={};c.ledc_channel=LEDC_CHANNEL_0;c.ledc_timer=LEDC_TIMER_0;c.pin_d0=p.d0;c.pin_d1=p.d1;c.pin_d2=p.d2;c.pin_d3=p.d3;c.pin_d4=p.d4;c.pin_d5=p.d5;c.pin_d6=p.d6;c.pin_d7=p.d7;c.pin_xclk=p.xclk;c.pin_pclk=p.pc;c.pin_vsync=p.vs;c.pin_href=p.hr;c.pin_sscb_sda=p.sda;c.pin_sscb_scl=p.scl;c.pin_pwdn=p.pwdn;c.pin_reset=p.rst;c.xclk_freq_hz=20000000;c.pixel_format=PIXFORMAT_JPEG;
 bool ps=psramFound();c.frame_size=ps?FRAMESIZE_UXGA:FRAMESIZE_VGA;c.jpeg_quality=ps?10:14;c.fb_count=ps?2:1;c.fb_location=ps?CAMERA_FB_IN_PSRAM:CAMERA_FB_IN_DRAM;c.grab_mode=ps?CAMERA_GRAB_LATEST:CAMERA_GRAB_WHEN_EMPTY;
 if(esp_camera_init(&c)!=ESP_OK){esp_camera_deinit();return false;}sensor_t*s=esp_camera_sensor_get();if(ps)s->set_framesize(s,FRAMESIZE_SVGA);if(s->id.PID==OV3660_PID){s->set_vflip(s,1);s->set_brightness(s,1);s->set_saturation(s,-2);}return true;}
static esp_err_t index_(httpd_req_t*r){httpd_resp_set_type(r,"text/html");String h=net::HEAD;h+="<h1><b>IX</b> Kamera</h1>";
 if(!cam){h+="<p>Camera not found / Keine Kamera gefunden / Nie znaleziono kamery</p><div class=r><a class=b href=/wifi>Wi-Fi</a></div>";return httpd_resp_send(r,h.c_str(),h.length());}
 h+="<img id=v><div class=r><select id=f><option value=5>320&times;240<option value=8>640&times;480<option value=9 selected>800&times;600<option value=11>1280&times;720<option value=13>1600&times;1200</select><button id=x>&#8645;</button><button id=y>&#8646;</button>";if(cam->led>=0)h+="<button id=l>&#9728;</button>";
 h+="<a class=b href=/jpg download=ix-kamera.jpg>JPG</a><a class=b href=/wifi>Wi-Fi</a></div><script>const $=i=>document.getElementById(i),s=(k,v)=>fetch('/set?'+k+'='+v);$('v').src='http://'+location.hostname+':81/stream';$('f').onchange=e=>s('size',e.target.value);let X=0,Y=0,Z=0;$('x').onclick=()=>s('vflip',X^=1);$('y').onclick=()=>s('mirror',Y^=1);if($('l'))$('l').onclick=()=>s('led',Z^=1)</script>";return httpd_resp_send(r,h.c_str(),h.length());}
static esp_err_t jpg(httpd_req_t*r){camera_fb_t*f=cam?esp_camera_fb_get():nullptr;if(!f)return httpd_resp_send_500(r);httpd_resp_set_type(r,"image/jpeg");httpd_resp_set_hdr(r,"Cache-Control","no-store");esp_err_t e=httpd_resp_send(r,(char*)f->buf,f->len);esp_camera_fb_return(f);return e;}
static esp_err_t set_(httpd_req_t*r){char q[48]="",v[8];sensor_t*s=cam?esp_camera_sensor_get():nullptr;httpd_req_get_url_query_str(r,q,sizeof q);if(!s)return httpd_resp_send_500(r);
 if(httpd_query_key_value(q,"size",v,sizeof v)==ESP_OK){int n=atoi(v);if(n>=0&&n<=(psramFound()?FRAMESIZE_UXGA:FRAMESIZE_VGA))s->set_framesize(s,(framesize_t)n);}
 if(httpd_query_key_value(q,"vflip",v,sizeof v)==ESP_OK)s->set_vflip(s,atoi(v)!=0);
 if(httpd_query_key_value(q,"mirror",v,sizeof v)==ESP_OK)s->set_hmirror(s,atoi(v)!=0);
 if(cam->led>=0&&httpd_query_key_value(q,"led",v,sizeof v)==ESP_OK)digitalWrite(cam->led,atoi(v)!=0);
 return httpd_resp_sendstr(r,"ok");}
static esp_err_t stream(httpd_req_t*r){if(!cam)return httpd_resp_send_500(r);httpd_resp_set_type(r,"multipart/x-mixed-replace;boundary=ix");char h[80];esp_err_t e=ESP_OK;
 while(e==ESP_OK){camera_fb_t*f=esp_camera_fb_get();if(!f)break;int n=snprintf(h,sizeof h,"--ix\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",(unsigned)f->len);e=httpd_resp_send_chunk(r,h,n);if(e==ESP_OK)e=httpd_resp_send_chunk(r,(char*)f->buf,f->len);if(e==ESP_OK)e=httpd_resp_send_chunk(r,"\r\n",2);esp_camera_fb_return(f);}return ESP_FAIL;}
void setup(){con.begin(115200);delay(400);con.println("\nIX Kamera 1.1");Preferences q;q.begin("ixcam",false);int n=sizeof P/sizeof*P,last=q.getInt("pins",0);
 for(int i=0;i<n&&!cam;i++){int k=(last+i)%n;con.printf("%s: ",P[k].n);if(tryCam(P[k])){cam=&P[k];if(k!=last)q.putInt("pins",k);con.println("OK");}else con.println("-");}
 q.end();if(cam&&cam->led>=0){pinMode(cam->led,OUTPUT);digitalWrite(cam->led,LOW);}con.printf("PSRAM: %s\n",psramFound()?"OK":"-");
 net::begin("IX-Kamera");net::on("/",index_);net::on("/jpg",jpg);net::on("/set",set_);
 httpd_config_t c=HTTPD_DEFAULT_CONFIG();c.server_port=81;c.ctrl_port+=1;httpd_handle_t s2;if(httpd_start(&s2,&c)==ESP_OK){httpd_uri_t u={};u.uri="/stream";u.method=HTTP_GET;u.handler=stream;httpd_register_uri_handler(s2,&u);}net::info();}
void loop(){net::loop();if(!net::ap&&WiFi.status()!=WL_CONNECTED){static uint32_t t;if(millis()-t>15000){t=millis();WiFi.reconnect();}}delay(20);}
