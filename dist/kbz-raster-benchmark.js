/* GPL-3.0-or-later. Phase 21: bounded local synthetic canvas benchmark. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KBZRasterBenchmark=api})(globalThis,()=>{
'use strict';
const sizes=Object.freeze([[1920,1080],[3840,2160]].map(Object.freeze));
function summary(samples){if(!Array.isArray(samples)||!samples.length||samples.some(n=>!Number.isFinite(n)||n<0))throw Error('Invalid timing samples');const s=samples.slice().sort((a,b)=>a-b),n=s.length,mean=s.reduce((a,b)=>a+b,0)/n;return {count:n,medianMs:(s[Math.floor((n-1)/2)]+s[Math.floor(n/2)])/2,p95Ms:s[Math.ceil(.95*n)-1],meanMs:mean,minMs:s[0],maxMs:s[n-1]};}
async function run({createCanvas,now=()=>performance.now(),yieldFrame=()=>new Promise(r=>setTimeout(r,0)),signal,onProgress=()=>{},samples=12}={}){
 if(typeof createCanvas!=='function'||!Number.isInteger(samples)||samples<3||samples>24)throw Error('Invalid benchmark configuration');
 const abort=()=>{if(signal?.aborted)throw Error('Benchmark cancelled');};const results=[];
 for(const [width,height] of sizes){abort();let source,target;
  try{source=createCanvas();target=createCanvas();source.width=target.width=width;source.height=target.height=height;const src=source.getContext('2d'),dst=target.getContext('2d',{willReadFrequently:true});if(!src||!dst)throw Error('Canvas 2D unavailable');
   src.fillStyle='#102040';src.fillRect(0,0,width,height);src.fillStyle='#e24c31';src.fillRect(width/4,height/4,width/2,height/2);src.fillStyle='#13cf78';src.fillRect(0,0,32,32);
   const times=[];for(let i=-2;i<samples;i++){abort();await yieldFrame();abort();const start=now();dst.drawImage(source,0,0);const im=dst.getImageData(0,0,width,height);const elapsed=now()-start;const d=im.data,mid=(Math.floor(height/2)*width+Math.floor(width/2))*4;if(d.length!==width*height*4||d[0]!==19||d[1]!==207||d[2]!==120||d[mid]!==226||d[mid+1]!==76||d[mid+2]!==49)throw Error('Raster verification failed');if(i>=0){times.push(elapsed);onProgress({width,height,completed:i+1,total:samples});}}
   results.push({width,height,bytes:width*height*4,...summary(times)});
  }finally{if(source){source.width=source.height=1;}if(target){target.width=target.height=1;}}
 }
 return {format:'KBZ-synthetic-raster-benchmark-v1',method:'Canvas 2D drawImage plus full RGBA readback; generated pixels; 2 warmups per size; sequential timings, not live output FPS',timestamp:new Date().toISOString(),results};
}
return Object.freeze({sizes,summary,run});});
