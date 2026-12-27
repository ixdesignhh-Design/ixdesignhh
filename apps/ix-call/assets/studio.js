/* iX Call • original 3D models. Orthographic camera, local coordinates in millimetre-like scene units. */
window.Studio=(canvas,phone,mark)=>{
 const c=canvas.getContext('2d',{alpha:false}),T=2*Math.PI,{sin,cos,abs,pow}=Math;
 const col=['#f6f7fa','#ff6b25','#ffb18a'],name=['Dot X','Claude','ChatGPT Voice'];
 function frame(origin,az=0,el=0,roll=0){
  return (x,y,z=0)=>{
    let a=x*cos(roll)-y*sin(roll),b=y*cos(roll)+x*sin(roll);
    let u=b*cos(el)-z*sin(el),v=z*cos(el)+b*sin(el);
    return [origin[0]+a*cos(az)+v*sin(az),origin[1]+u,origin[2]+v*cos(az)-a*sin(az)]
  }
 }
 function flat(f,z,fn){
   let a=f(0,0,z),b=f(1,0,z),d=f(0,1,z);
   c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);fn();c.restore()
 }
 function grad(x,y,X,Y,...colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function box(x,y,w,h,r,fill,line,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}}
 function label(s,x,y,size,color='#edf1fa',align='center',weight=750){
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px Manrope,Arial,sans-serif';c.fillText(s,x,y)
 }
 function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 function solid(f,w,h,d,r,front,light=1){
  let metal=grad(-w/2,-h/2,w/2,h/2,'#30353d','#c3cbd6','#606775','#343942','#7b8592','#343944','#c0c6d0');
  for(let i=0;i<Math.ceil(d);i++)flat(f,i-d,()=>box(-w/2,-h/2,w,h,r,i===0?'#151619':metal,i===0?'#aab0bb':null));
  flat(f,0,()=>{
   box(-w/2,-h/2,w,h,r,front,light?'#b8c2d0':'#474c57',1.7)
   box(-w/2+2,-h/2+2,w-4,h-4,r-2,null,'#ffffff2c')
  })
 }
 function wave(t,w,h,n){
   c.save();c.shadowColor='#ff5600';c.shadowBlur=10
   for(let i=0;i<65;i++){
     let u=i/64,x=u*w-w/2,m=.5+.5*sin(u*20-t*3),a=2+pow(sin(Math.PI*u),1.2)*h*(.2+.8*m)*(.36+.64*abs(cos(i*1.72+t*4+n)));
     box(x-1.6,-a,3.2,2*a,1.6,grad(0,-a,0,a,'#ffd7af','#ff762a','#eb4417'))
   } c.restore()
 }
 function orbit(x,y,rx,ry,t,angle){
   c.save();c.translate(x,y);c.rotate(angle);
   for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,rx+12*i,ry+9*i,0,0,T);c.strokeStyle=['#ffffff22','#ffffff0e','#ff863213'][i];c.lineWidth=1.5;c.stroke()}
   for(let i=0;i<4;i++){let p=t+i*1.57,dx=rx*cos(p),dy=ry*sin(p);glow(dx,dy,27,'#ff6303dc');box(dx-3,dy-3,6,6,3,'#ffdaac')}
   c.restore()
 }
 function shadow(x,y,w,h){c.save();c.translate(x,y);c.scale(1,h/w);glow(0,0,w,'#000000fe');c.restore()}
 function mobile(t,x,y,az,el){
   let f=frame([x,y,180],az,el,.07+.035*cos(t));
   solid(f,254,524,27,30,'#0b0c0f');
   flat(f,1,()=>{
    box(-124,-259,248,518,28,'#07080a','#444951',2)
    c.save();box(-119,-252,238,505,24,'#1f2127');c.clip();c.drawImage(phone,-119,-244,238,505);c.fillStyle=grad(-110,-90,105,155,'#e1eaff11','#ffffff04','#0000');c.fillRect(-119,-252,238,505);c.restore();
    box(-22,-253,44,4,2,'#08090d');box(-30,242,60,2,1,'#f3f5ff88')
   });
   for(let j=0;j<2;j++){flat(f,-12,()=>{box(126,-171+j*88,4,68-j*24,2,'#979da9','#141519')})}
 }
 function notebook(t,az,active=0){
   const f=frame([775,468,-100],az,-.34);
   const screen=(x,y,z)=>f(x,(y-151)*cos(.10),z+(y-151)*sin(.10));
   solid(screen,500,310,10,16,'#08090b');
   flat(screen,1,()=>{
     let bg=grad(-240,-135,190,154,'#262930','#191b20','#191b21');
     box(-240,-145,480,281,9,bg,'#3b3e46');c.save();box(-240,-145,480,281,9,null);c.clip();glow(-160,90,178,'#ff6a2b11');
     c.drawImage(mark,-212,-119,31,31);label('iX Call',-172,-104,17,'white','left');label('SIP    /    TLS',205,-104,12,'#bac0cd','right',650)
     box(-214,-73,428,1,0,'#ffffff15');
     c.save();c.translate(0,-7);wave(t,352,48,active);c.restore();
     for(let i=0;i<3;i++){let x=i*141-141;box(x-67,70,134,41,12,i===active?'#ff6a2b':'#30333a',i===active?'#ffb08d':'#444852');label((i+1)+'   '+name[i],x,91,14,i===active?'#151619':'#e5e9f0')}
     c.restore();box(-2,-151,4,4,2,'#495267');label('iX    /    06',0,145,7,'#959eaf')
   })
   const deck=(x,y,z)=>f(x,-z,y+154);
   solid(deck,505,311,15,16,grad(-260,-160,155,134,'#4e5562','#a5abb4','#555b66','#858c99'));
   flat(deck,0,()=>{
     box(-207,-135,414,166,9,'#292c33','#20232a',3);
     for(let i=0;i<6;i++)for(let j=0;j<14;j++){
       let x=-202+j*29;if(i===5&&j>=4&&j<10)continue;
       box(x,-132+i*27,(i===5&&j===3)?200:26,24,4,'#101114','#727886');
       if(i!==5)box(x+8,-120+i*27,6,1,0,'#848894')
     }
     box(-93,44,186,101,8,'#777e8a','#3e424b',1.7);
     for(let x of [-229,214])for(let i=0;i<5;i++)box(x+i*3,-130,1,159,0,'#333844')
   })
   let a=deck(0,155,-8);box(a[0]-28,a[1]-4,56,6,3,'#363943')
 }
 function stream(t,fn,w=2){
   c.save();c.lineCap='round';
   for(let k=0;k<3;k++){
     c.beginPath();for(let j=0;j<=104;j++){const v=fn(j/104,k);c.lineTo(v[0],v[1])}
     c.strokeStyle=['#ff7737a8','#ff803b42','#ff9a582b'][k];c.lineWidth=k?1.6:w;c.stroke()
   }
   for(let i=0;i<3;i++){let u=(t/T*2+i/3)%1;let [x,y]=fn(u,0);glow(x,y,32,'#ff6000ef');box(x-4,y-4,8,8,4,'#fff6dc')}
   c.restore()
 }
 function render(phase,mode,tilt=0,select=-1){
   let t=phase*T;
   c.setTransform(canvas.width/1200,0,0,canvas.height/720,0,0);
   c.fillStyle='#0f1115';c.fillRect(0,0,1200,720);
   glow(600,265,580,'#53607775');glow(385,399,340,'#ff622416');
   for(let i=0;i<60;i++)for(let j=0;j<32;j++){let v=sin(Math.PI*i/60)*sin(Math.PI*j/32);c.globalAlpha=.15*v;box(i*20,j*22,1.5,1.5,0,'#adb5c8')}c.globalAlpha=1;
   let a=select>=0?select:Math.floor(phase*3)%3;
   if(!mode){
     orbit(584,350,502,169,t,-.23);shadow(723,600,390,108);shadow(282,654,192,42);
     notebook(t,-.26+.105*sin(t)+tilt,a)
     stream(t,(u,k)=>[292+244*u,339+52*sin(u*T+t+k*.42)+k*10-45*u],3)
     mobile(t,252+20*cos(t),345+12*sin(t),.41+.23*sin(t)+tilt,-.08+.07*cos(t))
   }else{
     orbit(603,326,465,202,-t,.08);
     const f=frame([600,195+sin(t)*15,0],.21*sin(t)+tilt,.13,-.04*cos(t));
     solid(f,574,218,24,38,'#1a1d23');
     flat(f,0,()=>{c.drawImage(mark,-248,-72,45,45);label('iX Call',-189,-52,25,'white','left');label('DTMF   /   0'+(a+1),244,-52,20,'#ff9b67','right');c.save();c.translate(0,32);wave(t,461,53,a);c.restore()})
     for(let i=0;i<3;i++){
       let x=600+(i-1)*300,z=i===a?1:0,y=502+sin(t*2+i)*10+20*z;
       let p=f((i-1)*85,106);
       if(z)stream(t,(u,k)=>[x+(p[0]-x)*u+sin(u*Math.PI)*k*9,y-61+(p[1]-y+61)*u]);
       else{c.strokeStyle='#ffffff3d';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-48);c.lineTo(...p.slice(0,2));c.stroke()}
       let key=frame([x,y,180],(1-i)*.32+.14*cos(t)+tilt,.49+.07*sin(t),0)
       shadow(x,y+98,172,46);
       if(z)glow(x,y,232,'#ff600099')
       solid(key,244,161,z?18:33,29,z?grad(-80,-60,90,66,'#ffae79','#ff6827'):'#30343d',z);
       flat(key,1,()=>{label(i+1,0,-20,62,z?'#211812':'white');label(name[i],0,39,23,z?'#211812':'#e4e6eb')})
     }
   }
 }
 return render
}
