/* Phase 31, GPL-3.0-or-later combined edition. Compatibility-informed implementation.
 * Bounded logical RGBA layer storage; does not represent total GPU/process memory. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZRenderCache=api})(globalThis,function(){'use strict';
const DEFAULT_BYTES=128*1024*1024;
const groups=Object.freeze({W:['W'],AB:['AB'],A:['A','B'],B:['A','B']});
function bounds({x,y,width,height,pad=0,canvasWidth,canvasHeight}){
 if(![x,y,width,height,pad,canvasWidth,canvasHeight].every(Number.isFinite)||width<=0||height<=0||pad<0||canvasWidth<=0||canvasHeight<=0)return null;
 const left=Math.max(0,Math.floor(x-pad)),top=Math.max(0,Math.floor(y-pad)),right=Math.min(Math.floor(canvasWidth),Math.ceil(x+width+pad)),bottom=Math.min(Math.floor(canvasHeight),Math.ceil(y+height+pad));
 return right>left&&bottom>top?{x:left,y:top,w:right-left,h:bottom-top}:null;
}
// Identity/revision is independent of the encoded source length. Unobservable mutable DOM sources bypass caching.
function createSignature(isNode){const identities=new WeakMap();let serial=0;
 function replace(k,v){if(!v||typeof v!=='object'||!isNode(v))return v;
  if(String(v.tagName).toUpperCase()!=='IMG')throw Error('Mutable DOM source');
  const state=[v.src,v.currentSrc,v.complete,v.naturalWidth,v.naturalHeight,v.__src];let prev=identities.get(v);
  if(!prev||state.some((x,i)=>x!==prev.state[i])){prev={id:++serial,state};identities.set(v,prev)}return {imageRevision:prev.id};
 }
 return (...values)=>{try{return JSON.stringify(values,replace)}catch{return null}};
}
function create({makeCanvas,maxBytes=DEFAULT_BYTES,maxEntries=128}={}){
 if(typeof makeCanvas!=='function'||!Number.isSafeInteger(maxBytes)||maxBytes<4||!Number.isSafeInteger(maxEntries)||maxEntries<1)throw new TypeError('Invalid layer cache options');
 const owners=new Map(),lru=new Map();let bytes=0,budget=maxBytes,peak=0;const counts={hits:0,misses:0,bypasses:0,evictions:0,allocationFailures:0,paintFailures:0};
 const release=cv=>{try{cv.width=0;cv.height=0}catch{}};
 function drop(e,eviction=false){if(!lru.delete(e))return;bytes-=e.bytes;const m=owners.get(e.owner);m?.delete(e.group);if(m?.size===0)owners.delete(e.owner);release(e.cv);if(eviction)counts.evictions++}
 function trim(extra=0,entries=0){while(lru.size&&(bytes+extra>budget||lru.size+entries>maxEntries))drop(lru.keys().next().value,true)}
 function setBudget(w,h){const px=Number(w)*Number(h);budget=Number.isFinite(px)&&px>0?Math.min(maxBytes,Math.floor(px*8)):0;trim();return budget}
 function clear(){for(const e of lru.keys())drop(e)}
 function discard(active){for(const owner of active){const m=owners.get(owner);if(m)for(const e of m.values())drop(e)}}
 function retain(active){const live=new Set(active);for(const [owner,m] of owners)if(!live.has(owner))for(const e of m.values())drop(e)}
 function paint(target,{owner,group,key,rect,readFrequently=false,enabled=true},draw){
  const direct=()=>{counts.bypasses++;draw(target);return false};
  if(!enabled||!key||!rect||!groups[group])return direct();
  const {x,y,w,h}=rect,required=w*h*4;if(![x,y,w,h].every(Number.isSafeInteger)||w<=0||h<=0||!Number.isSafeInteger(required))return direct();
  const old=owners.get(owner);if(old)for(const e of old.values())if(!groups[group].includes(e.group))drop(e);
  let e=owners.get(owner)?.get(group);
  if(e&&(e.x!==x||e.y!==y||e.w!==w||e.h!==h||e.rf!==!!readFrequently||e.key!==key)){drop(e);e=null}
  if(e){counts.hits++;lru.delete(e);lru.set(e,true);target.drawImage(e.cv,x,y);return true}
  counts.misses++;if(required>budget)return direct();trim(required,1);
  let cv,cx;try{cv=makeCanvas();cv.width=w;cv.height=h;cx=cv.getContext('2d',{willReadFrequently:!!readFrequently});if(!cx||cv.width!==w||cv.height!==h)throw Error('Layer allocation failed')}catch{if(cv)release(cv);counts.allocationFailures++;return direct()}
  // Draw first and only publish a successfully painted surface. A callback exception is not hidden.
  try{cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,h);cx.save();try{cx.translate(-x,-y);draw(cx)}finally{cx.restore()}}catch(err){release(cv);counts.paintFailures++;throw err}
  e={owner,group,key,x,y,w,h,rf:!!readFrequently,cv,bytes:required};let m=owners.get(owner);if(!m)owners.set(owner,m=new Map());m.set(group,e);lru.set(e,true);bytes+=required;peak=Math.max(peak,bytes);target.drawImage(cv,x,y);return true;
 }
 return {paint,clear,discard,retain,setBudget,get size(){return lru.size},stats:()=>({...counts,entries:lru.size,owners:owners.size,bytes,budgetBytes:budget,peakBytes:peak,maxBytes,maxEntries}),resetStats(){for(const k of Object.keys(counts))counts[k]=0;peak=bytes}};
}
return {create,bounds,createSignature,DEFAULT_BYTES};});
