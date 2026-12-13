/* KBZ event templates and preliminary quotation calculator. GPL-3.0-or-later. */
(function(root,factory){const api=factory(typeof window==='undefined'&&typeof module==='object'&&module.exports?require('./event-auto117.js'):root.KBZEvent117);if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZEventPro118=api})(globalThis,B=>{
'use strict';
const types=['conference','wedding','concert','exhibition','church'];
const infer=s=>/\bweddings?\b|زفاف|शादी/i.test(s)?'wedding':/\bconcerts?\b|حفل موسيقي|कॉन्सर्ट/i.test(s)?'concert':/\b(?:exhibition|expo|trade show)\b|معرض|प्रदर्शनी/i.test(s)?'exhibition':/\b(?:church|worship)\b|كنيسة|चर्च/i.test(s)?'church':'conference';
const round=n=>Math.round(n*100)/100;
function parse(text,profiles,parseDims,options={}){
 const brief=String(text).trim();if(!brief||brief.length>1500)throw Error('Enter an event brief (up to 1500 characters).');
 const type=types.includes(options.type)?options.type:infer(brief),s=brief.toLowerCase();
 // Template defaults are only preliminary suggestions. Do not infer a screen size.
 let p;const parseBrief=brief.replace(/\b(?:no|without)\s+(?:an?\s+)?(?:led(?: screen| wall)?|screen)\b/ig,'');try{p=B.parse(parseBrief,profiles,parseDims)}catch(e){if(e.message==='No supported event requirements found.'&&(types.includes(options.type)||/wedding|concert|exhibition|expo|church|conference|زفاف|معرض|शादी|चर्च/i.test(s)))p=B.parse('audio',profiles,parseDims);else throw e;}
 p.brief=brief;p.eventType=type;p.layout=['theater','banquet','standing'].includes(options.layout)?options.layout:/\b(?:banquet|round tables)\b|وليمة|गोल मेज/i.test(s)||type==='wedding'?'banquet':/\bstanding\b/i.test(s)||type==='concert'?'standing':'theater';
 if(p.layout==='standing'&&type!=='concert'&&!/standing/i.test(s)&&options.layout!=='standing')p.layout='theater';
 const vm=s.match(/(\d+)\s*vip(?:\s+(?:guests?|seats?))?\b|\bvip\s+(\d+)\b/i),requested=options.vip==null||options.vip===''?(vm?Number(vm[1]||vm[2]):0):Number(options.vip);
 if(!Number.isInteger(requested)||requested<0||requested>24||requested>p.guests)throw Error('VIP seats must be 0–24 and within total guests.');p.vip=requested;
 p.full=p.full||['conference','wedding','concert','church'].includes(type);p.lighting=p.lighting||['wedding','concert','church'].includes(type);p.podium=p.podium||type==='conference'||type==='church';
 if(/\b(?:no|without)\s+(?:audio|sound|pa)\b/i.test(s))p.full=false;if(/\b(?:no|without)\s+(?:lights|lighting)\b/i.test(s))p.lighting=false;if(/\b(?:no|without)\s+(?:podium|lectern)\b/i.test(s))p.podium=false;
 p.truss=options.truss==='yes'||(options.truss!=='no'&&(/\btruss\b/i.test(s)||type==='concert'));return p;
}
function build(p,profile){
 const plan=B.build({...p,guests:0},profile),objects=plan.objects,inv=plan.inventory,half=(plan.screen?.w||6)/2;
 const add=(type,x,z,rot=0,y=0)=>objects.push({type,x:round(x),z:round(z),rot,y,size:1});const line=(name,qty,notes='')=>{if(qty)inv.push({name,qty,notes})};
 let regular=p.guests-p.vip,start=p.vip?9:6,cols=0,rows=0,seatWidth=0,lastZ=start;
 for(let i=0;i<p.vip;i++){const c=i%12,r=Math.floor(i/12);add('vip',(c-(Math.min(12,p.vip-r*12)-1)/2)*1.1+(c>=6?.6:0),5.1+r*1.35,180);}if(p.vip){line('VIP armchairs',p.vip,'Included in total guest count');start=5.1+Math.ceil(p.vip/12)*1.35+1.2;seatWidth=15;}
 if(p.layout==='banquet'&&regular){const tables=Math.ceil(regular/8);cols=Math.min(6,Math.max(1,Math.ceil(Math.sqrt(tables*1.15))));rows=Math.ceil(tables/cols);seatWidth=Math.max(seatWidth,cols*3.8+2);for(let i=0;i<tables;i++){const c=i%cols,r=Math.floor(i/cols),n=Math.min(8,regular-i*8);add('banquetGroup'+n,(c-(cols-1)/2)*3.8+(c>=Math.ceil(cols/2)?.6:-.6),start+1.5+r*3.8);}lastZ=start+1.5+(rows-1)*3.8+1.6;line('Round banquet tables',tables,'Concept: up to 8 guests per table');line('Guest chairs',regular,'Chairs grouped with tables in 3D');}
 else if(p.layout==='theater'&&regular){const banks=Math.floor(regular/18),rest=regular%18;cols=2;seatWidth=Math.max(seatWidth,11);for(let i=0;i<banks;i++)add('seats',i%2?2.9:-2.9,start+Math.floor(i/2)*3.3);for(let i=0;i<rest;i++){const c=i%8,r=Math.floor(i/8);add('chair',(c-3.5)*.72+(c>=4?.65:-.65),start+Math.ceil(banks/2)*3.3+r,180);}lastZ=start+Math.ceil(banks/2)*3.3+Math.ceil(rest/8);line('Guest chairs',regular,'Theater seating');}
 else if(regular){seatWidth=Math.max(seatWidth,Math.ceil(Math.sqrt(regular*1.2))+3);lastZ=start+Math.ceil(regular/Math.max(1,seatWidth-3));line('Standing audience allowance',regular,'Planning placeholder only; not a certified occupancy calculation');}
 if(p.eventType==='wedding'){add('floralarch',0,1.1,0,.25);add('cakepedestal',half*.65,2,0,.25);add('flowerstand',-half*.72,3.2,0,.25);add('flowerstand',half*.72,3.2,0,.25);line('Floral arch',1);line('Cake display pedestal',1);line('Floral pedestals',2);}
 if(p.eventType==='concert'){add('digi',0,1.5,0,.25);line('Stage monitor / instrument mixing position',1,'Illustrative control position; confirm rider');}
 if(p.eventType==='exhibition'){for(const k of [-1,1]){add('booth',k*(half+1.9),2.5);add('totem',k*(half+1.9),4.3);}line('Exhibition counters',2);line('Digital signage totems',2);}
 if(p.eventType==='church'){add('keyboard',half*.68,1.6,0,.25);add('drumshield',-half*.68,1.1,0,.25);line('Keyboard and stand',1);line('Drum kit / shield',1);}
 if(p.truss)line('Stage truss system',1,'Concept span only; qualified rigger must determine supports, loads and components');
 const width=Math.max(plan.width,Math.ceil(seatWidth+5),Math.ceil(half*2+8)),depth=Math.max(18,Math.ceil(lastZ+4));if(width>48||depth>48||objects.length>96)throw Error('Layout exceeds the event scene limits. Reduce event size.');
 const foh=objects.find(o=>o.type==='foh');if(foh){foh.x=width/2-1.6;foh.z=Math.min(depth-3,Math.max(5,lastZ-1));}
 if(objects.some(o=>Math.abs(o.x)>30||Math.abs(o.z)>30))throw Error('Layout exceeds the 3D scene coordinate limits. Reduce event size.');
 return {...plan,brief:p.brief,guests:p.guests,width,depth,eventType:p.eventType,layout:p.layout,vip:p.vip,truss:p.truss,standing:p.layout==='standing'?regular:0,assumptions:[`Template: ${p.eventType}; layout: ${p.layout}. Template equipment is suggested, not a confirmed requirement.`, 'Venue dimensions are conceptual. Verify aisle widths, accessibility, exits, sightlines and occupancy.','No certified rigging, acoustic, electrical or evacuation design.']};
}
function quote(inventory,rates,tax=0){if(!Array.isArray(inventory)||!Array.isArray(rates)||!Number.isFinite(Number(tax))||Number(tax)<0||Number(tax)>100)throw Error('Invalid quotation inputs.');let subtotal=0,missing=0;const rows=inventory.filter(i=>i.name!=='Standing audience allowance').map((i,j)=>{const raw=rates[j],rate=raw==null||String(raw).trim()===''?null:Number(raw);if(rate!==null&&(!Number.isFinite(rate)||rate<0||rate>1e9))throw Error('Enter a valid non-negative unit price.');const amount=rate===null?null:round(rate*i.qty);if(amount===null)missing++;else subtotal+=amount;return {...i,rate,amount}});subtotal=round(subtotal);const taxAmount=round(subtotal*Number(tax)/100);return {rows,subtotal,taxAmount,total:round(subtotal+taxAmount),missing};}
return {parse,build,quote,types,infer};});
