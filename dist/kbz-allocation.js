/* SPDX-License-Identifier: GPL-3.0-or-later
 * KBZ migration contribution. Pure allocation arithmetic; no equipment ratings.
 * Compatibility-informed implementation, not certified clean-room code.
 */
(function(root){'use strict';
function capacity(budget,unit){return Number.isFinite(budget)&&budget>=0&&Number.isFinite(unit)&&unit>0?Math.floor(budget/unit):0;}
function portRecords(walls,budget){let number=0;return walls.map(({chains,unitLimit,mixed,pixels})=>chains.filter(c=>c.length).map(tiles=>{const px=tiles.reduce((sum,t)=>sum+pixels(t),0);return {p:++number,tiles,px,half:mixed,over:mixed?px>budget:tiles.length>unitLimit};}));}
function circuitBudget(voltage,amps,derating,pf){return voltage*amps*derating*pf;}
function chainLimit(budget,watts,published,entered){const bounds=[capacity(budget,Math.max(1,watts))];if(published>0)bounds.push(published);if(entered>0)bounds.push(entered);return Math.min(...bounds);}
function circuitRecords({chains,start,unitLimit,mixed,watts,voltage,budget,loadFactor,wallIndex,cableCount,legs,linkLimit}){const limit=cableCount>0?cableCount*legs:Infinity;let index=0;return chains.filter(c=>c.length).map(tiles=>{const W=tiles.reduce((sum,t)=>sum+watts(t),0);const nocab=index>=limit;return {k:start+(++index),tiles,watts:W,dw:W*loadFactor,half:mixed,V:voltage,cw:budget,wi:wallIndex,nocab,over:nocab||(mixed?W>budget+1e-6||(linkLimit>0&&tiles.length>linkLimit):tiles.length>unitLimit)};});}
function linkVerified(run){return run.count<=1||run.linkKnown===true;}
const api=Object.freeze({capacity,portRecords,circuitBudget,chainLimit,circuitRecords,linkVerified});if(typeof module==='object'&&module.exports&&typeof window==='undefined')module.exports=api;else root.KBZAllocation=api;
})(typeof window==='undefined'?globalThis:window);
