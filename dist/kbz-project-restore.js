/* SPDX-License-Identifier: GPL-3.0-or-later
 * Phase 26: staged project restoration; compatibility-informed GPL edition. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZProjectRestore=api})(globalThis,()=>{'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),safeName=n=>typeof n==='string'&&n.length>0&&n.length<=240&&!/[\x00-\x1f\x7f]/.test(n)&&!own(Object.prototype,n)&&n!=='prototype';
const fields=['wmm','hmm','tw','th','pitch','kg','wmax','dmm'];
const MAX=40*1024*1024;
const sameTile=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===8&&b.length===8&&a.every((x,i)=>Math.abs(x-b[i])<1e-9);
const validTile=a=>Array.isArray(a)&&a.length===8&&a.every(x=>typeof x==='number'&&Number.isFinite(x)&&x>0);
const bytesEqual=(a,b)=>a instanceof Uint8Array&&b instanceof Uint8Array&&a.length===b.length&&a.every((v,i)=>v===b[i]);
function mergeCard(existing,next){if(!existing)return next;if(!bytesEqual(existing.data,next.data))throw Error('Receiving card identity conflicts with different bytes: '+next.id);return {...existing,models:[...new Set([...(Array.isArray(existing.models)?existing.models:[]),...next.models])]};}
function prepare(input,{prepareSnapshot,catalogue,userTiles,cards,blockedName=()=>false,decode,now=()=>new Date().toISOString()}){
 const project=prepareSnapshot(input),text=JSON.stringify(project);if(text.length>MAX)throw Error('Project exceeds supported 40 MB text limit');
 const used=Object.assign(Object.create(null),catalogue),tiles=[],remaps=new Map,cardChanges=[];
 if(project.ut!=null&&!record(project.ut))throw Error('Invalid custom tile library');
 for(const [name,a] of Object.entries(project.ut||{})){
  if(!safeName(name)||blockedName(name)||!validTile(a))throw Error('Invalid custom tile: '+name.slice(0,80));
  let target=name;if(own(used,target)&&!sameTile(used[target],a)){target=name+' (from project)';let i=2;while(own(used,target)&&!sameTile(used[target],a))target=name+' (from project '+(i++)+')';if(!safeName(target))throw Error('Custom tile conflict name too long');}
  remaps.set(name,target);if(!own(used,target)){const data=a.slice();used[target]=data;tiles.push({name:target,data});}
  else if(own(userTiles,target)&&!sameTile(userTiles[target],a))throw Error('Inconsistent local tile library: '+target);
 }
 const walls=[project.S,...project.walls,...(project.cvs||[]).flatMap(c=>Array.isArray(c.walls)?c.walls:[])];
 for(const w of walls)if(remaps.has(w.preset))w.preset=remaps.get(w.preset);
 if(project.rc!=null&&!record(project.rc))throw Error('Invalid receiving card library');
 for(const [id,x] of Object.entries(project.rc||{})){
  if(!safeName(id)||!/^[\w-]{1,128}$/.test(id)||!record(x)||typeof x.data!=='string'||!['rcfg','rcfgx'].includes(x.ext)||x.data.length>MAX)throw Error('Invalid receiving card record: '+id.slice(0,80));
  let data;try{data=decode(x.data)}catch{throw Error('Invalid receiving card bytes: '+id)}if(!(data instanceof Uint8Array)||!data.length)throw Error('Empty receiving card file: '+id);
  const models=[...new Set((Array.isArray(x.models)?x.models:[]).filter(safeName).map(n=>remaps.get(n)||n))];
  const next={id,name:String(x.name||'receiving-card.'+x.ext).slice(0,120),ext:x.ext,size:data.length,data,models,vendor:String(x.vendor||'').slice(0,60),revision:String(x.revision||'').slice(0,40),added:String(x.added||now()).slice(0,80)};
  cardChanges.push(mergeCard(cards.get(id),next));
 }
 return {project,tiles,cards:cardChanges,remaps:[...remaps].filter(([a,b])=>a!==b)};
}
function canvasPlan(o,limits){const clamp=(k,v)=>Math.max(limits[k][0],Math.min(limits[k][1],Number.isFinite(+v)?Math.round(+v):1920));const list=Array.isArray(o.cvs)&&o.cvs.length?o.cvs:[{name:'Canvas 1'}];const active=Math.max(0,Math.min(list.length-1,o.ac|0));return {active,list:list.map((x,i)=>({name:String(x.name||'Canvas '+(i+1)).slice(0,40),cw:i===active?null:clamp('cw',x.cw),ch:i===active?null:clamp('ch',x.ch),cur:i===active?o.cur:x.cur,walls:i===active?o.walls:(x.walls?.length?x.walls:null)}))};}
function transaction({prepare,capture,apply,rollback,commit}){let plan,prior;try{plan=prepare();prior=capture()}catch(error){return {ok:false,stage:'preflight',error,rollbackError:null}}try{apply(plan)}catch(error){let rollbackError=null;try{rollback(prior)}catch(e){rollbackError=e}return {ok:false,stage:'apply',error,rollbackError}}let persistenceError=null;try{commit(plan)}catch(e){persistenceError=e}return {ok:true,stage:'committed',persistenceError,tiles:plan.tiles.length,cards:plan.cards.length,remaps:plan.remaps.length};}
return Object.freeze({prepare,canvasPlan,transaction,safeName,validTile,bytesEqual,mergeCard,fields});
});
