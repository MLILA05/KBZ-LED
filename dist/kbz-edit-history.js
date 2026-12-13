/* SPDX-License-Identifier: GPL-3.0-or-later
 * Phase 10: compatibility-informed edit-history engine. Not clean-room certified.
 * The host supplies immutable snapshots and synchronous capture/restore callbacks.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports&&typeof window==='undefined')module.exports=api;else root.KBZEditHistory=api})(typeof window==='undefined'?globalThis:window,function(){'use strict';
 function create(limit=20){if(!Number.isInteger(limit)||limit<1)throw new RangeError('History limit must be a positive integer');return {st:[],rd:[],last:null,key:'',lbl:'',t:0,MAX:limit,busy:false,dm:''}}
 // Retain the historical comparison contract: selected wall alone is not an edit,
 // canvas handles named "o" are not serialized, and immutable image objects are
 // compared by session-local identity, not by pixels or mutable DOM properties.
 function comparisonKey(isReference=()=>false){const refs=new WeakMap();let next=0;return snapshot=>{const comparable={...snapshot};delete comparable.cur;return JSON.stringify(comparable,(name,value)=>{if(name==='o')return undefined;if(value&&typeof value==='object'&&isReference(value)){if(!refs.has(value))refs.set(value,++next);return 'img'+refs.get(value)}return value})}}
 function baseline(state,snapshot,key){state.last=snapshot;state.key=key;state.lbl='';state.t=0}
 function record(state,snapshot,key,label,now=Date.now()){if(state.busy||!state.last)return false;if(key===state.key){state.last.cur=snapshot.cur;return false}const title=String(label||'Change'),group=String(label||'').split(' \u2192 ')[0];const delta=now-state.t;
  if(!state.rd.length&&state.st.length&&group===state.lbl&&delta>=0&&delta<1500){state.st[state.st.length-1].label=title}else{state.st.push({label:title,snap:state.last});if(state.st.length>state.MAX)state.st.splice(0,state.st.length-state.MAX)}state.rd=[];state.last=snapshot;state.key=key;state.lbl=group;state.t=now;return true}
 // Commit each stack move only after restoration succeeds. On a failed restore,
 // try restoring the captured pre-operation state; do not discard the failed step.
 // Rollback is best-effort because external renderer effects are outside the engine.
 function travel(state,direction,count,capture,restore){if(direction!=='undo'&&direction!=='redo')throw new RangeError('Invalid history direction');if(state.busy)return {count:0,label:'',error:null,rollbackError:null,stage:null};const source=direction==='undo'?state.st:state.rd,target=direction==='undo'?state.rd:state.st;const requested=Number(count);let remaining=Number.isFinite(requested)?Math.max(1,Math.floor(requested)):1;remaining=Math.min(remaining,source.length);let moved=0,label='',error=null,rollbackError=null,stage=null;
  while(remaining--){const entry=source[source.length-1];let current;try{current=capture()}catch(e){error=e;stage='capture';break}try{restore(entry.snap)}catch(e){error=e;stage='restore';try{restore(current)}catch(r){rollbackError=r}break}source.pop();target.push({label:entry.label,snap:current});if(target.length>state.MAX)target.splice(0,target.length-state.MAX);moved++;label=entry.label}return {count:moved,label,error,rollbackError,stage}}
 return {create,comparisonKey,baseline,record,travel};
});
