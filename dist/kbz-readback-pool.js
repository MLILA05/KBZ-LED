/* SPDX-License-Identifier: GPL-3.0-or-later
 * Phase 24: bounded renderer readback ownership. Leases cover asynchronous native acknowledgements. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZReadbackPool=api})(globalThis,()=>{
'use strict';
const MAX_BYTES=128*1024*1024,MAX_SLOTS=4;
function createPool({limit=MAX_BYTES,maxSlots=MAX_SLOTS}={}){
 if(!Number.isSafeInteger(limit)||limit<0||limit>MAX_BYTES||!Number.isSafeInteger(maxSlots)||maxSlots<1||maxSlots>MAX_SLOTS)throw Error('Invalid readback budget');
 const slots=[],owners=new WeakMap();let ownerSeq=0,clock=0,bytes=0;
 const fresh=()=>({requests:0,hits:0,allocations:0,reuses:0,evictions:0,bypasses:0,readErrors:0,cpuFallbacks:0,cpuShared:0,peakBytes:bytes});let counts=fresh();
 function ownerId(owner){if(!owner||typeof owner!=='object')throw Error('Invalid readback owner');let id=owners.get(owner);if(!id){id=++ownerSeq;owners.set(owner,id)}return id}
 function remove(s){if(s.refs)throw Error('Readback buffer still leased');const i=slots.indexOf(s);if(i>=0){slots.splice(i,1);bytes-=s.u.byteLength;counts.evictions++}}
 function retire(s){s.retired=true;if(!s.refs)remove(s)}
 function lease(s){s.refs++;s.last=++clock;let done=false;return {width:s.w,height:s.h,data:s.data,release(){if(done)return;done=true;s.refs--;s.last=++clock;if(s.retired&&!s.refs)remove(s)}}}
 function acquire(owner,w,h,generation,fill){const id=ownerId(owner),size=w*h*4;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<16||h<16||w>16384||h>16384||!Number.isSafeInteger(size)||size>MAX_BYTES||!Number.isSafeInteger(generation)||generation<0||typeof fill!=='function')throw Error('Invalid readback frame');counts.requests++;
  const hit=slots.find(s=>!s.retired&&s.owner===id&&s.w===w&&s.h===h&&s.generation===generation);if(hit){counts.hits++;return lease(hit)}
  if(size>limit){counts.bypasses++;return null}
  // Reuse any unleased, exact-size storage; otherwise evict only idle slots. Never overwrite a borrowed raster.
  let s=slots.filter(s=>!s.retired&&!s.refs&&s.u.byteLength===size).sort((a,b)=>a.last-b.last)[0];
  if(s){counts.reuses++}else{while(bytes+size>limit||slots.length>=maxSlots){const old=slots.filter(s=>!s.refs).sort((a,b)=>a.last-b.last)[0];if(!old){counts.bypasses++;return null}remove(old)}
   const u=new Uint8Array(size);s={u,data:new Uint8ClampedArray(u.buffer),refs:0,retired:false,last:++clock};slots.push(s);bytes+=size;counts.allocations++;counts.peakBytes=Math.max(counts.peakBytes,bytes)}
  // Invalidate before filling, so a failed or partial read cannot be reused as a valid generation.
  s.owner=0;s.generation=-1;try{fill(s.u)}catch(e){counts.readErrors++;retire(s);throw e}
  s.owner=id;s.w=w;s.h=h;s.generation=generation;return lease(s);
 }
 function stats(){return {...counts,limit,maxSlots,slots:slots.length,retainedBytes:bytes,leasedBytes:slots.reduce((n,s)=>n+(s.refs?s.u.byteLength:0),0),activeLeases:slots.reduce((n,s)=>n+s.refs,0)}}
 return Object.freeze({acquire,clear:()=>{for(const s of [...slots])retire(s)},stats,reset:()=>{counts=fresh()},cpu:shared=>{counts[shared?'cpuShared':'cpuFallbacks']++}});
}
return Object.freeze({MAX_BYTES,MAX_SLOTS,createPool});});
