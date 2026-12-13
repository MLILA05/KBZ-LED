/* KBZ 10.4 media geometry helpers. GPL-3.0-or-later. */
(function(root){'use strict';
const finite=(v)=>Number.isFinite(+v), clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function resolution(w,h){w=Number(w);h=Number(h);if(!Number.isInteger(w)||!Number.isInteger(h)||w<16||h<16||w>8192||h>8192||w*h>33177600)throw Error('Unsupported canvas resolution');return [w,h]}
function fit(sw,sh,w,h,mode){if(![sw,sh,w,h].every(v=>finite(v)&&v>0))return null;if(mode==='stretch')return [0,0,w,h];let k=mode==='cover'?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh);return [(w-sw*k)/2,(h-sh*k)/2,sw*k,sh*k]}
function crop(x,y,w,h,W,H){const a=[x,y,w,h].map(Number);if(!a.every(Number.isInteger)||a[0]<0||a[1]<0||a[2]<1||a[3]<1||a[0]+a[2]>W||a[1]+a[3]>H)throw Error('Output region is outside the canvas');return a}
function budget(regions,next){return regions.length<4&&regions.reduce((n,r)=>n+r[2]*r[3],0)+next[2]*next[3]<=33177600}
const api={resolution,fit,crop,budget,clamp};if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;root.KBZMedia104=api;
})(globalThis);
