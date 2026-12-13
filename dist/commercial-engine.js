/* KBZ Commercial Edition recovery helpers; GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;root.KBZCommercial=api})(globalThis,()=>{
'use strict';const MAX=5, LIMIT=20*1024*1024;
const validWorkspace=o=>!!(o&&o.format==='KBZ workspace 6.8'&&Array.isArray(o.tabs)&&o.tabs.length>=1&&o.tabs.length<=8&&Number.isInteger(o.active)&&o.active>=0&&o.active<o.tabs.length&&o.tabs.every(t=>t&&typeof t.name==='string'&&t.data&&t.data.S&&Array.isArray(t.data.walls)&&t.data.walls.length));
const signature=o=>JSON.stringify([o.active,o.tabs]);
function insert(history,workspace,now=new Date().toISOString(),id=now){if(!validWorkspace(workspace))throw Error('Invalid workspace');const copy=JSON.parse(JSON.stringify(workspace));const prior=(Array.isArray(history)?history:[]).filter(x=>x&&typeof x.id==='string'&&validWorkspace(x.workspace));if(prior[0]&&signature(prior[0].workspace)===signature(copy))return prior;const next=[{id,saved:now,workspace:copy},...prior.filter(x=>x.id!==id)].slice(0,MAX);while(next.length>1&&JSON.stringify(next).length*2>LIMIT)next.pop();if(JSON.stringify(next).length*2>LIMIT)throw Error('Recovery snapshot exceeds size limit');return next}
function compare(a,b){const parse=s=>/^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(s));const x=parse(a),y=parse(b);if(!x||!y)return null;for(let i=1;i<=3;i++){const d=Number(x[i])-Number(y[i]);if(d)return Math.sign(d)}return 0}
return {MAX,validWorkspace,insert,compare};});
