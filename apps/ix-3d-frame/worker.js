/* IX 3D Frame © 2027 IX DESIGN Hamburg */
import{compute as r}from"./compute.js?v=0c848d48";onmessage=async({data:{id:s,P:t}})=>{try{const e=await r(t);postMessage({id:s,...e},e.parts.flatMap(a=>[a.v.buffer,a.t.buffer,a.pv.buffer]))}catch(e){postMessage({id:s,error:String(e?.message||e)})}};
