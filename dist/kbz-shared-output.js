/* KBZ Phase 17 shared texture sender lifecycle. GPL-3.0-or-later.
 * Native bindings remain in the renderer; this module manages ownership and scheduling.
 * No native ABI or cross-process compatibility is implied. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;root.KBZSharedOutput=api})(globalThis,()=>{
'use strict';
const LIMIT=32;
function createPool(allocate,reset,limit=LIMIT){
 if(!Number.isSafeInteger(limit)||limit<1||limit>LIMIT)throw Error('Invalid sender pool limit');
 const slots=[];
 function release(handle){
  const s=slots.find(x=>x.handle===handle&&x.state==='leased');
  if(!s)return false;
  s.state='resetting';
  try{reset(handle);s.state='free';return true}catch(e){s.state='quarantined';throw e}
 }
 function acquire(prepare){
  let s=slots.find(x=>x.state==='free');
  if(!s){if(slots.length>=limit)throw Error('Shared texture sender pool exhausted; stop other canvases or restart the app');s={handle:allocate(),state:'free'};slots.push(s)}
  s.state='leased';
  try{prepare(s.handle);return s.handle}catch(e){try{release(s.handle)}catch{}throw e}
 }
 return {acquire,release,stats:()=>({allocated:slots.length,leased:slots.filter(s=>s.state==='leased').length,free:slots.filter(s=>s.state==='free').length,quarantined:slots.filter(s=>s.state==='quarantined').length})}
}
function createSession(kind,name,open,close,limit=LIMIT){
 const per=new Map(),s={kind,name,n:0,tot:0,per,stopped:false};
 function dispose(r){try{close(r);return null}catch(e){return e}}
 s.ensure=(canvas,i)=>{if(s.stopped)throw Error('Shared texture output is stopped');if(per.has(canvas))return per.get(canvas);if(per.size>=limit)throw Error('Shared texture sender limit reached');const r={sent:-1,fail:0,tot:0,...open(i)};per.set(canvas,r);return r};
 s.prune=canvases=>{const keep=new Set(canvases),errors=[];for(const [cv,r] of per)if(!keep.has(cv)){per.delete(cv);const e=dispose(r);if(e)errors.push(e)}return errors};
 s.stop=()=>{if(s.stopped)return [];s.stopped=true;const values=[...per.values()];per.clear();return values.map(dispose).filter(Boolean)};
 s.primary=canvases=>per.get(canvases[0])||per.values().next().value;
 return s;
}
function shouldSend(r,{kind,clients=true,idle=false,generation}){
 if(kind==='Syphon'&&!clients&&r.tot>0){r.sent=-1;return false}
 return !(idle&&r.sent===generation);
}
function recordFrame(r,ok,generation){
 if(!ok){r.fail++;return {sent:false,fatal:r.fail>=(r.tot?120:3)}}
 r.fail=0;r.tot++;r.sent=generation;return {sent:true,fatal:false};
}
return Object.freeze({LIMIT,createPool,createSession,shouldSend,recordFrame});
});
