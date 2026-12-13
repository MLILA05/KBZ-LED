/* KBZ 11.3: planning only. Never changes an existing active patch or supply settings. */
(function(root){'use strict';
function plan({cables,patch,outputs,check}){
 const next=Object.fromEntries(Object.entries(patch).map(([k,v])=>[k,{...v}]));
 const active=cables.filter(c=>c.runs.length),spare=new Set(cables.filter(c=>!c.runs.length).map(c=>c.key));
 const assigned=[],released=[],blocked=[];
 const order=active.filter(c=>!next[c.key]?.d).sort((a,b)=>b.runs.reduce((s,r)=>s+r.watts,0)-a.runs.reduce((s,r)=>s+r.watts,0));
 for(const c of order){let reason='No compatible free output',best=null;
  const options=outputs(c);for(const o of options){const occupant=Object.keys(next).find(k=>next[k].d===o.d&&next[k].o===o.o);
   if(occupant&&!spare.has(occupant))continue;
   const result=check(c,o,next);if(!result.ok){reason=result.reason;continue;}
   const rank=[occupant?1:0,result.score||0];if(!best||rank[0]<best.rank[0]||rank[0]===best.rank[0]&&rank[1]<best.rank[1])best={o,occupant,rank};
  }
  if(!best){next[c.key]={d:'',o:'',r:0};blocked.push({key:c.key,reason});continue;}
  if(best.occupant){next[best.occupant]={d:'',o:'',r:0};released.push(best.occupant);}
  next[c.key]={...best.o};assigned.push(c.key);
 }
 return {patch:next,assigned,released,blocked};
}
const api={plan};if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZPowerPatch113=api;
})(typeof window==='object'?window:globalThis);
