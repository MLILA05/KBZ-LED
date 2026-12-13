/* SPDX-License-Identifier: GPL-3.0-or-later
 * Phase 22: bounded worker-owned frame reuse and renderer acknowledgement metrics. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZFrameTransport=api})(globalThis,()=>{
'use strict';
const CACHE_BYTES=64*1024*1024,MAX_SAMPLES=120;
function token(value){if(!Number.isSafeInteger(value)||value<1)throw Error('Invalid frame cache token');return value;}
function dimensions(w,h){if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<16||h<16||w>16384||h>16384||w*h*4>128*1024*1024)throw Error('Invalid cached frame dimensions');return w*h*4;}
// Only worker-owned IPC data may be retained here. Native send is synchronous by contract.
function createCache(limit=CACHE_BYTES){if(!Number.isSafeInteger(limit)||limit<0||limit>CACHE_BYTES)throw Error('Invalid cache budget');const entries=new Map();let used=0;
 function remove(id){const old=entries.get(id);if(!old)return false;entries.delete(id);used-=old.data.byteLength;return true;}
 function put(id,t,w,h,data){token(t);const size=dimensions(w,h);if(!ArrayBuffer.isView(data)||data.BYTES_PER_ELEMENT!==1||data.byteLength!==size)throw Error('Invalid cached frame pixels');remove(id);if(size>limit)return false;
  while(used+size>limit)remove(entries.keys().next().value);
  // A subview may retain unrelated backing bytes. Compact only when necessary.
  if(data.byteOffset!==0||data.buffer.byteLength!==size||Object.prototype.toString.call(data.buffer)!=='[object ArrayBuffer]')data=new Uint8Array(new Uint8Array(data.buffer,data.byteOffset,size));
  entries.set(id,{token:t,w,h,data});used+=size;return true;}
 function get(id,t,w,h){token(t);dimensions(w,h);const e=entries.get(id);if(!e||e.token!==t||e.w!==w||e.h!==h)return null;entries.delete(id);entries.set(id,e);return e.data;}
 return {put,get,remove,clear:()=>{entries.clear();used=0},stats:()=>({entries:entries.size,bytes:used,limit})};
}
function createTracker(now=()=>performance.now()){
 let seq=0;const rows=new Map();function row(kind){if(!rows.has(kind))rows.set(kind,{full:0,repeat:0,miss:0,busy:0,errors:0,bytesSent:0,bytesAvoided:0,samples:[]});return rows.get(kind);}
 function sample(r,t){const n=now()-t;if(Number.isFinite(n)&&n>=0){r.samples.push(n);if(r.samples.length>MAX_SAMPLES)r.samples.shift();}}
 function record(kind){const {samples,...r}=row(kind),s=samples.slice().sort((a,b)=>a-b);return {...r,sampleCount:s.length,medianMs:s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:null,p95Ms:s.length?s[Math.ceil(s.length*.95)-1]:null};}
 async function deliver({kind,record:sender,snapshot,full,repeat,cached,alive=()=>true}){
  const r=row(kind),start=now(),supported=typeof repeat==='function'&&typeof cached==='function';
  let f=null;const release=()=>{if(f?.release){const done=f.release;f.release=null;done()}};const metadata=()=>{const {data,pixels,release,...meta}=f;return meta};
  try{f=snapshot(!supported);if(!f||!alive())return null;const c=sender.frameCache;
   if(supported&&f.cacheable!==false&&c&&c.generation===f.generation&&c.w===f.w&&c.h===f.h){const answer=await repeat(f,c.token);if(!alive())return null;if(answer?.hit===true){r.repeat++;r.bytesAvoided+=f.w*f.h*4;sample(r,start);return {frame:metadata(),value:answer.value};}if(answer?.hit!==false)throw Error('Invalid frame reuse acknowledgement');r.miss++;sender.frameCache=null;}
   // Re-read metadata after an asynchronous miss; never attach old generation to new pixels.
   if(!f.ready&&supported){release();f=snapshot(true)};if(!f||!alive())return null;const t=++seq;sender.frameCache=null;
   let value;if(supported&&f.cacheable!==false){const answer=await cached(f,t);if(!alive())return null;if(typeof answer?.cached!=='boolean')throw Error('Invalid cached frame acknowledgement');value=answer.value;if(answer.cached)sender.frameCache={token:t,generation:f.generation,w:f.w,h:f.h};}else{value=await full(f);if(!alive())return null;}
   r.full++;r.bytesSent+=f.w*f.h*4;sample(r,start);return {frame:metadata(),value};
  }catch(e){r.errors++;sender.frameCache=null;throw e;}finally{release()}
 }
 return {deliver,skip:kind=>{row(kind).busy++},metrics:()=>Object.fromEntries(['NDI','Spout','Syphon'].map(k=>[k,record(k)])),reset:()=>rows.clear()};
}
return Object.freeze({CACHE_BYTES,MAX_SAMPLES,token,dimensions,createCache,createTracker});});
