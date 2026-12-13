/* KBZ playlist audio output helpers. GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZPlaylistAudio139=api})(globalThis,()=>{'use strict';
const clamp=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
function kind(file){const type=String(file?.type||'').toLowerCase(),name=String(file?.name||'');if(type.startsWith('audio/'))return 'audio';if(type.startsWith('video/'))return 'video';if(/\.(mp3|wav|m4a|aac|flac|ogg|opus|weba|aif|aiff)$/i.test(name))return 'audio';if(/\.(mp4|mov|m4v|webm|mkv|avi|ogv)$/i.test(name))return 'video';return null;}
function mix(volume,fade,muted){const v=muted?0:clamp(volume),p=fade==null?0:clamp(fade);return {active:v*(1-p),standby:v*p};}
// Both players must route to the same sink. Caller holds both muted during the operation
// and keeps them muted if either rejects, including a partially completed switch.
async function route(players,id){if(typeof id!=='string')throw Error('Invalid output device');const all=players.every(p=>typeof p.setSinkId==='function');if(!all){if(id==='')return;throw Error('Audio output selection unsupported');}const results=await Promise.allSettled(players.map(async p=>p.setSinkId(id)));if(results.some(r=>r.status==='rejected'))throw Error('One or more players could not select the output');}
return {kind,mix,route};});
