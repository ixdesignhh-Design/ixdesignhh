// Finds faces in its own thread, so the avatar keeps its frame rate. Everything is local: no picture leaves the device.
import {FaceDetector} from './vision_bundle.mjs';
// MediaPipe carries its own usage statistics (odml.pa.googleapis.com). Requests to other hosts are refused here.
const own=u=>{const x=new URL(u,location.href);return x.origin===location.origin||x.protocol==='blob:'||x.protocol==='data:'};
const load=self.fetch.bind(self);self.fetch=(r,o)=>own(r?.url||r)?load(r,o):Promise.reject(new TypeError('blocked'));
const open0=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...a){if(!own(u))throw new TypeError('blocked');return open0.call(this,m,u,...a)};
if(self.navigator?.sendBeacon)self.navigator.sendBeacon=()=>false;
const at=n=>new URL(n,import.meta.url).href;let det;
onmessage=async({data})=>{
 try{
  if(data.init){
   // The compressed WASM stays on this origin and loads only after camera opt-in.
   const response=await fetch(at('runtime.bin'));
   if(!response.ok)throw Error('camera-runtime');
   const bytes=new Uint8Array(await response.arrayBuffer());
   const stream=bytes[0]===31&&bytes[1]===139
    ?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    :new Blob([bytes]).stream();
   const wasm=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:'application/wasm'}));
   try{
   det=await FaceDetector.createFromOptions({wasmLoaderPath:at('vision_wasm_module_internal.js'),wasmBinaryPath:wasm},{baseOptions:{modelAssetPath:at('blaze_face_short_range.tflite'),delegate:'CPU'},runningMode:'VIDEO',minDetectionConfidence:.5});
   }finally{URL.revokeObjectURL(wasm)}
   postMessage({ready:true});return}
  const t=performance.now(),b=data.frame,W=b.width,H=b.height,r=det.detectForVideo(b,data.at);b.close();
  postMessage({at:data.at,ms:performance.now()-t,ratio:H/W,faces:r.detections.map(d=>{const q=d.boundingBox,k=d.keypoints;return{x:q.originX/W,y:q.originY/H,w:q.width/W,h:q.height/H,ex:(k[0].x+k[1].x)/2,ey:(k[0].y+k[1].y)/2,s:d.categories[0].score}})});
 }catch(e){postMessage({error:String(e?.message||e)})}
};
