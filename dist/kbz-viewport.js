/* Phase 31 viewport transform utilities; compatibility-informed GPL-3.0-or-later edition. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZViewport=api})(globalThis,function(){'use strict';
const finite=(n,f=0)=>Number.isFinite(n)?n:f;
function size(r){return {width:Math.max(0,finite(r.width)),height:Math.max(0,finite(r.height))}}
function extent(b){const [x0,y0,x1,y1]=b.map(n=>finite(n));return {x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)}}
function center(r,b,z,{top=0,bottom=0}={}){const {width,height}=size(r),e=extent(b);z=Math.max(.001,finite(z,1));top=Math.max(0,finite(top));bottom=Math.max(0,finite(bottom));return {z,x:(width-e.w*z)/2-e.x*z,y:top+(Math.max(0,height-bottom-top)-e.h*z)/2-e.y*z}}
function fit(r,b,{top=0,bottom=0}={}){const {width,height}=size(r),e=extent(b),margin=Math.min(60,width*.1,height*.1);const z=Math.max(.001,Math.min((width-margin)/e.w,(height-margin-Math.max(0,finite(bottom))-Math.max(0,finite(top)))/e.h));return center(r,b,z,{top,bottom})}
function minimum(r,b){const {width,height}=size(r),e=extent(b);return Math.max(.001,Math.min(.25,.8*Math.min(width/e.w,height/e.h)))}
function world(v,x,y){const z=Math.max(.001,finite(v.z,1));return [(x-finite(v.x))/z,(y-finite(v.y))/z]}
function zoomAt(v,from,to,z){const [x,y]=world(v,from.x,from.y);z=Math.max(.001,finite(z,v.z));return {z,x:to.x-x*z,y:to.y-y*z}}
function zoomLevel(current,factor,min,max=5){return Math.max(Math.min(min,current),Math.min(max,current*factor))}
function surface(r,dpr){const {width,height}=size(r),d=Math.max(.1,finite(dpr,1));return {width:Math.max(1,Math.round(width*d)),height:Math.max(1,Math.round(height*d)),dpr:d}}
return {center,fit,minimum,world,zoomAt,zoomLevel,surface};});
