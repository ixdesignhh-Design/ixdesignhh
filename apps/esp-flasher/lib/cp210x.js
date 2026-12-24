/* Sterownik WebUSB dla mostków Silicon Labs CP2102 / CP2104 (Android). Interfejs jak SerialPort. Komendy wg noty AN571. */
export class CP210xPort{
 constructor(d){this.d=d;this.dtr=false;this.rts=false;this.r=this.w=null}
 getInfo(){return{usbVendorId:this.d.vendorId,usbProductId:this.d.productId}}
 async cmd(request,value,data){const s={requestType:'vendor',recipient:'interface',request,value,index:this.n};
  const x=data?await this.d.controlTransferOut(s,data):await this.d.controlTransferOut(s);if(x.status!=='ok')throw new Error('CP210x: '+x.status)}
 async open(o={}){const d=this.d;await d.open();try{if(!d.configuration)await d.selectConfiguration(1);
   const i=d.configuration.interfaces.find(i=>i.alternate.interfaceClass===255);if(!i)throw new Error('CP210x: no interface');
   this.n=i.interfaceNumber;await d.claimInterface(this.n);const ep=k=>i.alternate.endpoints.find(e=>e.type==='bulk'&&e.direction===k);
   this.i=ep('in');this.o=ep('out');
   await this.cmd(0x00,1);await this.cmd(0x03,0x0800);await this.setBaudRate(o.baudRate||115200);await this.setSignals({dataTerminalReady:false,requestToSend:false});await this.cmd(0x12,0x0f)}
  catch(e){await d.close().catch(()=>{});throw e}}
 async setBaudRate(b){const v=new DataView(new ArrayBuffer(4));v.setUint32(0,b,true);await this.cmd(0x1e,0,v.buffer);await new Promise(r=>setTimeout(r,30))}
 async setSignals(s){let v=0;
  if(s.dataTerminalReady!==undefined){this.dtr=s.dataTerminalReady;v|=0x100|(this.dtr?1:0)}
  if(s.requestToSend!==undefined){this.rts=s.requestToSend;v|=0x200|(this.rts?2:0)}
  if(v)await this.cmd(0x07,v)}
 get readable(){if(!this.r&&this.d.opened&&this.i){const d=this.d,e=this.i;let stop=false;
   this.r=new ReadableStream({pull:async c=>{try{for(;;){const x=await d.transferIn(e.endpointNumber,e.packetSize*16);if(stop)return;
      if(x.status==='stall'){await d.clearHalt('in',e.endpointNumber);continue}
      if(x.status!=='ok')throw new Error('USB '+x.status);
      if(x.data&&x.data.byteLength){c.enqueue(new Uint8Array(x.data.buffer,x.data.byteOffset,x.data.byteLength));return}}}
     catch(err){this.r=null;if(!stop)c.error(err)}},cancel:()=>{stop=true;this.r=null}})}
  return this.r}
 get writable(){if(!this.w&&this.d.opened&&this.o)this.w=new WritableStream({write:async b=>{const x=await this.d.transferOut(this.o.endpointNumber,b);if(x.status!=='ok')throw new Error('USB '+x.status)}});return this.w}
 async close(){this.r=this.w=null;if(this.d.opened)await this.d.close()}
}
