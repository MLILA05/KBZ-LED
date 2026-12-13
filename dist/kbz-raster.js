/* KBZ Phase 8 raster primitives. GPL-3.0-or-later in the combined edition.
 * Compatibility-informed replacement; no independent-licensing determination. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.KBZRaster=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const colors={white:'#fff',red:'#f00',green:'#0f0',blue:'#00f',black:'#000',gray50:'#808080'};
function cacheSize(w,h,budget=25000000){if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw RangeError('Invalid raster dimensions');const scale=Math.min(1,Math.sqrt(budget/(w*h)));return {scale,width:Math.max(1,Math.ceil(w*scale)),height:Math.max(1,Math.ceil(h*scale))}}
function imageFit(mode,cw,ch,iw,ih,scale=1,ox=0,oy=0){let width=cw,height=ch,x=0,y=0;if(mode===1||mode===2){const k=(mode===1?Math.min:Math.max)(cw/iw,ch/ih);width=iw*k;height=ih*k;x=(cw-width)/2;y=(ch-height)/2}else if(mode>=3){width=iw*scale;height=ih*scale;if(mode===3){x=-ox*scale;y=-oy*scale}}return {x,y,width,height,smoothing:mode<3||scale<1}}
function downsize(w,h,max){const k=Math.min(1,max/Math.max(w,h));return {scale:k,width:Math.max(1,Math.round(w*k)),height:Math.max(1,Math.round(h*k))}}
function scrollOffset(direction,speed,time,w,h){const rate=speed*Math.min(w,h)*.2;const wrap=(v,n)=>((v%n)+n)%n;return [wrap(direction[0]*time*rate,w),wrap(direction[1]*time*rate,h)]}
function wrapImage(ctx,image,w,h,[x,y]){for(const dx of [-w,0])for(const dy of [-h,0])ctx.drawImage(image,x+dx,y+dy,w,h)}
function gradient(ctx,x,y,stops){const g=ctx.createLinearGradient(0,0,x,y);for(const [at,col] of stops)g.addColorStop(at,col);return g}
function drawPattern(ctx,name,w,h,time,pixel){const fill=(style,x=0,y=0,width=w,height=h)=>{ctx.fillStyle=style;ctx.fillRect(x,y,width,height)};
if(Object.hasOwn(colors,name)){fill(colors[name]);return}
switch(name){
case 'ramp':for(let i=0;i<16;i++){const n=Math.round(255*i/15);fill(`rgb(${n},${n},${n})`,i*w/16,0,w/16+1,h)}break;
case 'sweep':fill(gradient(ctx,w,0,Array.from({length:7},(_,i)=>[i/6,`hsl(${(i*60+time*60)%360},100%,50%)`])));fill(gradient(ctx,0,h,[[0,'rgba(255,255,255,.7)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.6)']]));break;
case 'pixel1':fill(ctx.createPattern(pixel,'repeat'));break;
case 'gradH':case 'gradV':fill(gradient(ctx,name==='gradH'?w:0,name==='gradV'?h:0,[[0,'#000'],[1,'#fff']]));break;
case 'rgbramp':['#f00','#0f0','#00f','#fff'].forEach((color,i)=>fill(gradient(ctx,w,0,[[0,'#000'],[1,color]]),0,i*h/4,w,h/4+1));break;
case 'cycle':fill(['#f00','#0f0','#00f','#fff','#000','#ff0','#0ff','#f0f'][Math.floor(time/1.5)%8]);break;
case 'circles':{fill('#1c1c1c');ctx.strokeStyle='#fff';ctx.lineWidth=3;const m=Math.min(w,h);ctx.beginPath();ctx.arc(w/2,h/2,m*.45,0,7);for(const [u,v] of [[.12,.18],[.88,.18],[.12,.82],[.88,.82]]){ctx.moveTo(w*u+m*.12,h*v);ctx.arc(w*u,h*v,m*.12,0,7)}for(const [x,y,x2,y2] of [[0,h/2,w,h/2],[w/2,0,w/2,h],[0,0,w,h],[w,0,0,h]]){ctx.moveTo(x,y);ctx.lineTo(x2,y2)}ctx.stroke();break}
case 'zone':{fill('#000');ctx.strokeStyle='#fff';ctx.lineWidth=1;const limit=Math.hypot(w,h)/2,step=Math.max(6,limit/45);ctx.beginPath();for(let i=1;Math.sqrt(i)*step<=limit;i++){const r=Math.sqrt(i)*step;ctx.moveTo(w/2+r,h/2);ctx.arc(w/2,h/2,r,0,7)}ctx.stroke();break}
default:fill('#000');
}}
function alphaPlanes(data,w,h){let left=w,top=h,right=0,bottom=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1)}if(right<=left||bottom<=top)return null;const width=right-left,height=bottom-top,planes=Array.from({length:4},()=>new Uint8Array(width*height));for(let y=0;y<height;y++)for(let x=0;x<width;x++){const src=((top+y)*w+left+x)*4,dst=y*width+x;for(let k=0;k<4;k++)planes[k][dst]=data[src+k]}return {left,top,right,bottom,width,height,planes}}
// A mirror accepts a finished canvas; native window creation is outside this module.
function mirror(target,source,generation,force=false){if(target.win.closed)return 'closed';const dpr=target.win.devicePixelRatio||1,w=source.width,h=source.height;const resize=target.cv.width!==w||target.cv.height!==h||target.dpr!==dpr;if(!force&&!resize&&target.g===generation)return 'unchanged';if(resize){target.cv.width=w;target.cv.height=h;target.cv.style.width=w/dpr+'px';target.cv.style.height=h/dpr+'px';target.dpr=dpr}target.x.imageSmoothingEnabled=false;target.x.drawImage(source,0,0);target.g=generation;return 'drawn'}
return {cacheSize,imageFit,downsize,scrollOffset,wrapImage,drawPattern,alphaPlanes,mirror};
});
