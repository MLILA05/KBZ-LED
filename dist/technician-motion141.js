/* KBZ technician choreography, GPL-3.0-or-later. Canvas coordinates; no hardware actions. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZTechnician141=api})(globalThis,()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)},mix=(a,b,f)=>a+(b-a)*f;
function pose(B,r,phase,p,rear=true){
 p=clamp(p,0,1);const width=B.R0-B.L0,height=B.B0-B.T0;
 const h=Math.min(B.h,width*.30,height*.73),rh=h,dir=B.mid<(B.L0+B.R0)/2?1:-1;
 const gap=Math.min(width/2-h*.34,Math.max(h*.43,Math.min(r.w*.5+h*.17,width*.33)));
 const margin=gap+h*.34,center=clamp(B.mid,B.L0+margin,B.R0-margin),stop=center-dir*gap;
 const edge=dir>0?B.L0-h*.62:B.R0+h*.62;
 const ground=B.B0-h*.035,carryY=clamp(ground-h*.60,B.T0+r.h/2,B.B0-r.h/2);
 const approach=phase==='walkin'?ease(p*.8/1.9):phase==='move'?ease((.8+1.1*p)/1.9):1;
 const seat=phase==='place'?ease(p):['lock','walkout','hoist'].includes(phase)?1:0;
 const depart=phase==='walkout'?ease(p):0;
 const withdraw=phase==='place'?.55*ease((p-.55)/.45):['lock','walkout','hoist'].includes(phase)?.55:0;
 const rest=mix(stop,edge,withdraw),exitStart=mix(stop,edge,.55);
 const x=phase==='walkout'?mix(exitStart,edge,depart):phase==='place'||phase==='lock'?rest:mix(edge,stop,approach);
 const px=phase==='walkin'||phase==='move'?clamp(x+dir*gap,B.L0-r.w/2,B.R0+r.w/2):mix(center,B.mid,seat);
 const py=mix(carryY,B.cy,seat);
 const desired=clamp(mix(center,B.mid,seat)+dir*gap,B.L0+h*.34,B.R0-h*.34);
 const rx=dir>0?Math.max(desired,x+h*.70):Math.min(desired,x-h*.70);
 const floor=clamp(py+h*.59,B.T0+h*1.12,B.B0-h*.18);
 const receiverAlpha=phase==='walkin'?ease(p*4):phase==='walkout'?1-ease((p-.65)/.35):phase==='hoist'?Math.sin(Math.PI*p):1;
 const carrierGrip=phase==='walkin'||phase==='move'||phase==='place'&&p<.55;
 const receiverGrip=phase==='place'&&p>=.22||phase==='lock';
 const carrierBlend=phase==='place'?1-ease((p-.22)/.33):carrierGrip?1:0;
 const receiverBlend=phase==='place'?ease((p-.18)/.30):phase==='lock'?1-ease((p-.72)/.28):0;
 const backing=phase==='place'&&withdraw>0,walking=phase==='walkin'||phase==='move'||phase==='walkout'||backing,progress=backing?withdraw/.55:phase==='walkout'?depart:approach;
 const walk=walking?Math.abs(x-(backing?stop:phase==='walkout'?exitStart:edge))/h*Math.PI*3.4:0;
 const amp=walking?Math.min(1,progress*7,(1-progress)*7):0;
 // One payload. The carrier withdraws before a new tile starts. Receiver stays on its own side of the transfer point.
 return {x,y:ground,h,rh,dir:phase==='walkout'?-dir:dir,approachDir:dir,walk,amp,px,py,rx,ry:floor,rd:-dir,receiverAlpha:rear?receiverAlpha:0,carrierGrip:rear?carrierGrip:phase!=='walkout'&&phase!=='hoist',receiverGrip,carrierBlend:rear?carrierBlend:1,receiverBlend,carry:!['walkout','hoist'].includes(phase),carrierAlpha:phase==='hoist'?0:1,phase};
}
function repair(B,r,t){const stages=[[.35,'walkin'],[1.1,'move'],[3.05,'place'],[4.75,'lock'],[5.55,'walkout'],[7,'done']];if(t<.35){const q=pose(B,r,'walkin',0);return {...q,carry:false,carrierAlpha:0,receiverAlpha:ease(t/.35),label:'Inspect fault'}}for(let i=0;i<stages.length-1;i++){const [a,ph]=stages[i],b=stages[i+1][0];if(t<b){const q=pose(B,r,ph,(t-a)/(b-a));return {...q,receiverAlpha:ph==='walkin'?1:q.receiverAlpha,label:ph==='walkin'||ph==='move'?'Bring replacement':ph==='place'?'Handover / fit':ph==='lock'?'Lock / verify':'Restored'}}}return {...pose(B,r,'walkout',1),carrierAlpha:0,receiverAlpha:0,label:'Restored'};}
// Advance a timed phase without discarding leftover frame time. Transition callbacks may finish a sequence.
function advance(state,delta,duration,transition,onProgress){let left=Math.max(0,delta);for(let guard=0;!state.done&&guard<10000;guard++){const end=Math.max(0,duration(state));const step=Math.min(left,Math.max(0,end-state.t));state.t+=step;left-=step;onProgress?.(state);if(state.t+1e-9<end)break;state.t=0;transition(state);if(left<=1e-9&&duration(state)>0)break;}return state;}
return {pose,repair,advance};});
