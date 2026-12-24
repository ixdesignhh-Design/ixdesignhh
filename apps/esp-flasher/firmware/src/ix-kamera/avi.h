// Zapis AVI (MJPEG) i wykrywanie ruchu bez zależności od Arduino, żeby dało się je sprawdzić na komputerze.
#pragma once
#include <stdint.h>
#include <string.h>
struct AviIdx{uint32_t off,len;};
static inline void le32(uint8_t*p,uint32_t v){p[0]=v;p[1]=v>>8;p[2]=v>>16;p[3]=v>>24;}
// nagłówek 224 B: RIFF, hdrl (avih, strl), początek movi. frames/fps/movi uzupełniane na końcu.
static const int AVI_HDR=224;
static inline void aviHeader(uint8_t*h,int w,int ht,uint32_t usPerFrame,uint32_t frames,uint32_t moviBytes,uint32_t idxBytes){memset(h,0,AVI_HDR);auto T=[&](int o,const char*s){memcpy(h+o,s,4);};
 T(0,"RIFF");le32(h+4,AVI_HDR-8+moviBytes+idxBytes);T(8,"AVI ");T(12,"LIST");le32(h+16,192);T(20,"hdrl");
 T(24,"avih");le32(h+28,56);le32(h+32,usPerFrame);le32(h+44,0x10);le32(h+48,frames);le32(h+56,1);le32(h+64,w);le32(h+68,ht);
 T(88,"LIST");le32(h+92,116);T(96,"strl");T(100,"strh");le32(h+104,56);T(108,"vids");T(112,"MJPG");le32(h+128,usPerFrame);le32(h+132,1000000);le32(h+140,frames);le32(h+148,0xffffffff);h[160]=w;h[161]=w>>8;h[162]=ht;h[163]=ht>>8;
 T(164,"strf");le32(h+168,40);le32(h+172,40);le32(h+176,w);le32(h+180,ht);h[184]=1;h[186]=24;T(188,"MJPG");le32(h+192,w*ht*3);
 T(212,"LIST");le32(h+216,4+moviBytes);T(220,"movi");}
// siatka 16×12 średnich jasności; zwraca procent pól, które się zmieniły (0–100)
struct Motion{static const int W=16,H=12;float bg[W*H];bool ready=false;uint8_t hot[W*H];
 int feed(const uint8_t*cur,int thr){if(!ready){for(int i=0;i<W*H;i++)bg[i]=cur[i];ready=true;memset(hot,0,sizeof hot);return 0;}
  float shift=0;for(int i=0;i<W*H;i++)shift+=cur[i]-bg[i];shift/=W*H;int n=0;
  for(int i=0;i<W*H;i++){float d=cur[i]-bg[i]-shift;hot[i]=d>thr||d<-thr;n+=hot[i];bg[i]+=(cur[i]-bg[i])*0.18f;}return (n*100+W*H-1)/(W*H);}};
