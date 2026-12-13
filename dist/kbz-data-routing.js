/* SPDX-License-Identifier: GPL-3.0-or-later
 * KBZ migration contribution: rectangular data-chain planner.
 * Written for the documented routing preferences, with compatibility testing
 * against the existing application. Not a certified clean-room implementation.
 * No equipment ratings or electrical assumptions are supplied by this module.
 */
(function(root){'use strict';
const prefs=['Fewest ports','Whole rows or columns','One continuous path','Horizontal','Vertical'];
const corners=['Top-left','Top-right','Bottom-left','Bottom-right'];
function partitions(total,count){const quotient=Math.floor(total/count),extra=total%count;return Array.from({length:count},(_,i)=>({start:i*quotient+Math.min(i,extra),size:quotient+Number(i<extra)}));}
function chunks(sequence,size){const result=[];for(let i=0;i<sequence.length;i+=size)result.push(sequence.slice(i,i+size));return result;}
function precedes(a,b){return !b||a.some((v,i)=>v!==b[i]&&a.slice(0,i).every((x,j)=>x===b[j])&&v<b[i]);}
function plan(config,capacity){const {cols,rows,wdir,wcorner,wmode}=config;const cap=Math.floor(capacity);if(!Number.isSafeInteger(cols)||!Number.isSafeInteger(rows)||cols<1||rows<1||!Number.isSafeInteger(cols*rows)||cols*rows>1000000||!Number.isFinite(capacity)||cap<1||!['Linear','Snake'].includes(wmode)||!['Vertical','Horizontal'].includes(wdir)||!corners.includes(wcorner))return [];
 const vertical=wdir==='Vertical',length=vertical?rows:cols,lines=vertical?cols:rows,reverseX=wcorner.endsWith('right'),reverseY=wcorner.startsWith('Bottom'),fill=prefs.includes(config.wfill)?config.wfill:prefs[0];
 const point=(along,across)=>{const x=vertical?across:along,y=vertical?along:across;return [reverseX?cols-1-x:x,reverseY?rows-1-y:y];};
 function rectangle(along,across,width,height){return Array.from({length:width*height},(_,index)=>{const line=Math.floor(index/width),step=index%width;return point(along+(line%2&&wmode==='Snake'?width-1-step:step),across+line);});}
 if(wmode==='Linear')return Array.from({length:lines},(_,i)=>chunks(rectangle(0,i,length,1),cap)).flat();
 if(fill===prefs[2])return chunks(rectangle(0,0,length,lines),cap);
 const crossing=(fill==='Horizontal'&&vertical)||(fill==='Vertical'&&!vertical);let partsAlong,partsAcross;
 if(crossing){partsAcross=Math.ceil(lines/cap);const widest=Math.ceil(lines/partsAcross);partsAlong=Math.ceil(length/Math.floor(cap/widest));}
 else {let best=null;const whole=fill!==prefs[0],minimum=Math.ceil(length/cap);for(let n=minimum;n<=length;n++){if(whole&&n!==minimum)break;const width=Math.ceil(length/n),m=Math.ceil(lines/Math.floor(cap/width));const rank=[Number(n>1&&length<=cap),n*m,Number(Math.ceil(lines/m)<2),n];if(precedes(rank,best)){best=rank;partsAlong=n;partsAcross=m;}}}
 const along=partitions(length,partsAlong),across=partitions(lines,partsAcross),result=[];
 const append=(a,b)=>result.push(rectangle(a.start,b.start,a.size,b.size));
 if(crossing){for(const a of along)for(const b of across)append(a,b);}else{for(const b of across)for(const a of along)append(a,b);}return result;
}
const api=Object.freeze({plan});if(typeof module==='object'&&module.exports&&typeof window==='undefined')module.exports=api;else root.KBZDataRouting=api;
})(typeof window==='undefined'?globalThis:window);
