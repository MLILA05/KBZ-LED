/* SPDX-License-Identifier: GPL-3.0-or-later
 * Phase 23: rate-gated, rotating, bounded dispatch; no frame queue. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZOutputScheduler=api})(globalThis,()=>{
'use strict';
const POLL_MS=250;
function rate(fps){if(!Number.isFinite(fps)||fps<1||fps>60)throw Error('Invalid output cadence');return fps;}
function createCadence(){let next=null,lastRate=null,last=null;
 function take(now,fps){rate(fps);if(!Number.isFinite(now)||now<0)throw Error('Invalid clock');const step=1000/fps;if(next===null||fps!==lastRate||now<last){next=now;lastRate=fps}last=now;
  // Fractional deadline retained; late ticks collapse to a single dispatch. No catch-up burst.
  if(now+2<next)return 0;const slots=Math.max(1,Math.floor((now+2-next)/step)+1);next+=slots*step;return slots;
 }
 return {take};
}
function createSession(kind){const clock=createCadence();let first=null,active=true,rows=new Map(),fps=0,stats=fresh(),epoch=0;
 function fresh(){return {due:0,coalesced:0,busy:0,batches:0,attempts:0,acknowledged:0,notSent:0,statusQueries:0,errors:0};}
 function canvas(cv){if(!rows.has(cv))rows.set(cv,{attempts:0,acknowledged:0,notSent:0});return rows.get(cv)}
 function begin(now,requested,busy,canvases){if(!active)return null;fps=rate(requested);const live=new Set(canvases);for(const k of rows.keys())if(!live.has(k))rows.delete(k);const slots=clock.take(now,fps);if(!slots)return null;stats.due++;stats.coalesced+=slots-1;if(busy){stats.busy++;return null}const list=[...live];if(!list.length)return null;
  // Advance the first canvas once per dispatch. Work for later canvases is not queued.
  const idx=list.indexOf(first),i=idx<0?0:(idx+1)%list.length;first=list[i];stats.batches++;return list.slice(i).concat(list.slice(0,i));}
 function count(cv,key){if(!active)return;if(cv)canvas(cv)[key]++;stats[key]++}
 function snapshot(){return {kind,active,requestedFps:fps,...stats,canvases:[...rows].map(([cv,r])=>({name:String(cv?.name||'Canvas').slice(0,100),...r}))}}
 let final=null;return {begin,attempt:cv=>{count(cv,'attempts');return epoch},result:(cv,sent,ticket)=>{if(ticket===epoch)count(cv,sent?'acknowledged':'notSent')},status:()=>count(null,'statusQueries'),error:()=>count(null,'errors'),snapshot:()=>final?{...final,canvases:final.canvases.map(c=>({...c}))}:snapshot(),reset(){epoch++;stats=fresh();for(const r of rows.values())Object.assign(r,{attempts:0,acknowledged:0,notSent:0});if(!active){final={kind,active:false,requestedFps:fps,...stats,canvases:[]}}},stop(){if(!active)return;active=false;final=snapshot();rows.clear();first=null}};
}
// Connected changing output receives client status with the frame acknowledgement.
// Idle/disconnected senders poll periodically to detect reconnect, without flooding IPC.
function needsStatus(record,now,idleSame){return (!record.clients||idleSame)&&(!Number.isFinite(record.statusAt)||now-record.statusAt>=POLL_MS)}
function reusableReadback(image,generation,current,width,height){return !!(image&&generation===current&&image.width===width&&image.height===height&&image.data?.byteLength===width*height*4)}
return Object.freeze({POLL_MS,createCadence,createSession,needsStatus,reusableReadback});});
