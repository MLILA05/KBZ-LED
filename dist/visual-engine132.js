/* GPL-3.0-or-later; see LICENSE and NOTICE. Layout preferences only. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZVisual132=api})(typeof globalThis==='object'?globalThis:this,function(){'use strict';
const defaults={left:260,right:290,custom:false,expanded:false,accent:'cyan'};
function width(v,min,max,fallback){return typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):fallback}
function prefs(p){p=p&&typeof p==='object'?p:{};return {left:width(p.left,200,420,260),right:width(p.right,220,440,290),custom:p.custom===true,expanded:p.expanded===true,accent:['cyan','blue','violet'].includes(p.accent)?p.accent:'cyan'}}
return {defaults,prefs};});
