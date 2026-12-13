/* KBZ Phase 11 frame orchestration. GPL-3.0-or-later. Compatibility-informed. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZFrame=api})(globalThis,function(){'use strict';
// Read-only scene inputs; painting and app-specific effects enter through explicit callbacks.
function compose(scene,paint){const {context:c,width,height,walls,sims,layer,wallIndex,background,blank}=scene;
 if(background){c.fillStyle='#050608';c.fillRect(0,0,width,height)}else c.clearRect(0,0,width,height);
 if(blank||layer==='bg')return;
 const active=[];
 for(let i=0;i<walls.length;i++){if(wallIndex!=null&&Number(wallIndex)!==i)continue;const sim=sims[i]||{done:true,inst:0,sp:[]};paint.wall(walls[i],i,sim);if(!sim.done&&sim.ph!=='wait')active.push(i)}
 if(layer)return;
 paint.wiring();
 for(let i=0;i<sims.length;i++)if(walls[i]&&sims[i].sp.length)paint.locks(walls[i],sims[i]);
 for(const i of active)paint.crew(walls[i],sims[i]);
 for(const wall of walls)paint.repair(wall);
}
function wallGroups({separate,needRoutes,pattern},paint){if(!separate){paint.layer('AB',true,c=>{paint.labels(c);paint.routes(c)});return}paint.layer('A',true,paint.labels);if(pattern())paint.faults();paint.layer('B',needRoutes,paint.routes)}
function lockRings(ctx,wall,sim,geometry){ctx.save();try{ctx.beginPath();ctx.rect(wall.ox,wall.oy,geometry.width(wall),geometry.height(wall));ctx.clip();for(const ring of sim.sp){if(ring.t>1)continue;const tile=geometry.sequence(wall)[ring.i];if(!tile)continue;const opacity=1-ring.t;ctx.strokeStyle=`rgba(255,255,200,${opacity})`;ctx.lineWidth=6*opacity+1;ctx.beginPath();ctx.arc(wall.ox+tile.x+tile.w/2,wall.oy+tile.y+tile.h/2+geometry.lift(wall,sim),ring.t*Math.max(wall.tw,wall.th)*.9,0,7);ctx.stroke()}}finally{ctx.restore()}}
function clock(now,previous,recording){return {dt:Math.min(.1,Math.max(0,(now-previous)/1000)),time:recording&&recording.ph==='hold'?recording.tf:now/1000}}
function cycles(time,previous,previousShade,period,shadePeriod,slide){const normal=Math.floor(time/period),shade=Math.floor(time/shadePeriod);return {normal,shade,normalChanged:normal!==previous,shadeChanged:shade!==previousShade||time-shade*shadePeriod>shadePeriod-slide-.02}}
function periodic(now,last,nativeClock){return now-last>=(nativeClock?250:1000)}
// Predicate callbacks are deliberately lazy to preserve inexpensive static frames.
function needsRaster({forced,dirty,periodic:due,cycle,shade},checks){return !!(forced||dirty||due||checks.busy()||cycle&&checks.hasCycle()||shade&&checks.hasShade())}
function allowsRaster({live,sameCanvas,forced,periodic:due},checks){return !!(!live||!sameCanvas||forced||due||checks.mediaFrame()||checks.recording())}
function advance(hooks){let drawn=false;hooks.each(()=>{hooks.prepare();if(hooks.needs()){hooks.draw();drawn=true}hooks.publish()});hooks.prune();return drawn}
function frameDue(now,next,fps){const interval=1000/fps;return now>=next-interval*.25?{due:true,interval}:{due:false,interval}}
function deadline(now,next,interval){const proposed=next+interval;return proposed<now?now+interval:proposed}
function idle({busy,dirty,outputs,recording,loopRecording}){return !busy&&!dirty&&!outputs&&!recording&&!loopRecording}
// One owner of the RAF/timer pair. Tokens invalidate callbacks that arrive after cancellation.
function createPump({requestFrame,cancelFrame,setTimer,clearTimer,run,onError=()=>{}}){let pending=null,kind=null,generation=0,enabled=false;
 function enqueue(delay=0){if(!enabled||kind!==null)return;const token=++generation;kind=delay>0?'timer':'frame';const callback=()=>{if(!enabled||generation!==token)return;const type=kind;pending=null;kind=null;if(type==='timer'){enqueue();return}let wait=0;try{wait=run()||0}catch(e){onError(e)}enqueue(wait)};pending=delay>0?setTimer(callback,delay):requestFrame(callback)}
 function cancel(){if(kind==='timer')clearTimer(pending);else if(kind==='frame')cancelFrame(pending);generation++;pending=null;kind=null}
 return {start(){enabled=true;enqueue()},wake(){if(enabled&&kind==='timer'){cancel();enqueue()}},stop(){enabled=false;cancel()},state(){return {enabled,pending:kind}}};
}
return {compose,wallGroups,lockRings,clock,cycles,periodic,needsRaster,allowsRaster,advance,frameDue,deadline,idle,createPump};
});
