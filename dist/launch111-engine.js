/* KBZ 11.1 release tools. GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;root.KBZLaunch111=api})(globalThis,()=>{
'use strict';
const DEMOS=[{name:'Rental wall — 4 × 3 m',cols:8,rows:6,wmm:500,hmm:500,tw:192,th:192,watts:110,kg:8.5},{name:'Conference wall — 6 × 3 m',cols:12,rows:6,wmm:500,hmm:500,tw:128,th:128,watts:200,kg:8},{name:'Small stage — 3 × 2 m',cols:6,rows:4,wmm:500,hmm:500,tw:192,th:192,watts:110,kg:8.5}];
function demo(i){const d=DEMOS[i];if(!d)throw Error('Unknown demo');const w={name:d.name,cols:d.cols,rows:d.rows,preset:'Custom',wmm:d.wmm,hmm:d.hmm,tw:d.tw,th:d.th,pitch:d.wmm/d.tw,wmax:d.watts,kg:d.kg,dmm:75,ox:0,oy:0};return {name:d.name,data:{sv:24,S:{...w,cw:d.cols*d.tw,ch:d.rows*d.th},walls:[w],cur:0}}}
function appendDemo(workspace,i){if(!workspace||!Array.isArray(workspace.tabs)||workspace.tabs.length<1||workspace.tabs.length>=8)throw Error('No free mapping tab');const tabs=JSON.parse(JSON.stringify(workspace.tabs));tabs.push(demo(i));return {...workspace,tabs,active:tabs.length-1}}
const MAX_IMPORT=20*1024*1024;function parseBackup(text,validator){if(typeof text!=='string'||text.length*2>MAX_IMPORT)throw Error('Backup exceeds limit');const o=JSON.parse(text);if(!validator(o)||o.tabs.some(t=>!t.data.S||typeof t.data.S!=='object'||Array.isArray(t.data.S)||t.data.walls.some(w=>!w||typeof w!=='object'||Array.isArray(w))))throw Error('Invalid mapping backup');return o}
function catalogueCoverage(families,profiles){return families.map(f=>({family:f.name,category:f.category,profiles:profiles.filter(p=>p.family===f.name).length,source:f.source}));}
return {DEMOS,demo,appendDemo,parseBackup,catalogueCoverage,MAX_IMPORT};});
