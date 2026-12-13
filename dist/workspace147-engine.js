/* KBZ 14.7 stage dimensions and mapping projections. GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.KBZWorkspace147=api;})(this,function(){'use strict';
function exact(w,d,h){const a=[w,d,h].map(v=>String(v).trim()===''?NaN:Number(v));if(!a.every(Number.isFinite)||a[0]<.25||a[0]>70||a[1]<.25||a[1]>30||a[2]<.05||a[2]>5)throw Error('Enter valid platform dimensions in metres (width 0.25–70, depth 0.25–30, height 0.05–5).');return {width:a[0],depth:a[1],height:a[2]}}
function platform(v,scale=1){if(v)try{return exact(v.width,v.depth,v.height)}catch{}const s=Math.min(3,Math.max(.5,Number(scale)||1));return {width:2*s,depth:2*s,height:.30*s}}
function projection(x,y,z,angle=.38){return [x*Math.cos(angle)+z*Math.sin(angle),y+x*Math.sin(angle)*.27-(angle===0?0:z*.72)]}
return {exact,platform,projection};});
