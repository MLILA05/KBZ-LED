/* Phase 28: flow-based binder front matter. GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZBinderLayout=api})(globalThis,function(){'use strict';
// Rows may span pages. Page numbers are relative to the body until front-page count is known.
function compose({newPage,wrap,widthOf,PW,PH,margin=36,title,venue='',date='',summary,walls=[],equipment=[],entries=[],bodyCount,stamp=''}){
 if(!Number.isInteger(bodyCount)||bodyCount<1||PW<2*margin+180||PH<2*margin+180)throw RangeError('Invalid binder geometry or body count');
 const W=PW-2*margin,bottom=PH-margin-25,cover=[],contents=[],numberSlots=[];let page,y;
 const addCover=()=>{page=newPage();cover.push(page);y=margin+18;if(cover.length>1){page.text('Binder overview (continued)',margin,y,17,1,'#0a6f80');y+=28}};
 const ensureCover=h=>{if(y+h>bottom)addCover()};
 function paragraph(text,size,bold,color,after=5){if(!text)return;const lines=wrap(text,size,bold,W),lh=size*1.32;for(const line of lines){ensureCover(lh);page.text(line,margin,y+size,size,bold,color);y+=lh}y+=after}
 addCover();paragraph(title||'LED wall binder',28,1,'#000',12);paragraph(venue,14,0,'#333',3);paragraph(date,14,0,'#333',8);ensureCover(38);page.line(margin,y,PW-margin,y,'#0a6f80',1.5);y+=10;paragraph(summary,12,1,'#000',10);
 for(const wall of walls)paragraph(wall,10,0,'#333',5);for(const item of equipment)paragraph(item,10,0,'#333',5);
 const numberWidth=Math.max(44,widthOf('10000',11,0)+12),labelWidth=W-numberWidth-12,lh=15;
 function addContents(){page=newPage();contents.push(page);page.text(contents.length===1?'Contents':'Contents (continued)',margin,margin+20,20,1,'#000');page.line(margin,margin+32,PW-margin,margin+32,'#0a6f80',.8);y=margin+48}
 addContents();for(const [label,relative] of entries){if(!Number.isInteger(relative)||relative<1||relative>bodyCount)throw RangeError('Invalid binder section page');const indent=/^\s/.test(label)?14:0,lines=wrap(String(label).trim(),11,0,labelWidth-indent);if(y+Math.min(lines.length,2)*lh>bottom)addContents();for(let i=0;i<lines.length;i++){if(y+lh>bottom)addContents();const t=lines[i],baseline=y+11;page.text(t,margin+indent,baseline,11,0,'#000');if(i===0){numberSlots.push({page,y:baseline,relative});const left=margin+indent+widthOf(t,11,0)+6,right=PW-margin-numberWidth;if(right>left)page.line(left,baseline,right,baseline,'#bbbbbb',.5,1.5)}y+=lh}y+=7}
 const front=cover.concat(contents),total=front.length+bodyCount;if(total>10000)throw RangeError('Binder exceeds PDF page limit');for(const slot of numberSlots){const t=String(slot.relative+front.length);slot.page.text(t,PW-margin-widthOf(t,11,0),slot.y,11,0,'#000')}
 front.forEach((p,i)=>{p.line(margin,PH-margin-15,PW-margin,PH-margin-15,'#cccccc',.4);p.text(`KBZ LED Mapper | ${i+1} / ${total}`,margin,PH-margin,8,0,'#555');if(stamp){const t=String(stamp);if(widthOf(t,8,0)<W*.55)p.text(t,PW-margin-widthOf(t,8,0),PH-margin,8,0,'#777')}});return front;
}
// A measured location key, continued on fresh pages instead of overflowing a map.
function locationKey({pages,page,newPage,items,wrap,x,y,width,bottom,top,title='Location key'}){let pg=page;const h=13;function next(){pg=newPage();pages.push(pg);y=top;pg.text(title+' (continued)',x,y+16,15,1,'#000');y+=28}if(items.length&&y+h>bottom)next();for(const item of items){const lines=wrap(item.text,9,0,width-20);for(let i=0;i<lines.length;i++){if(y+h>bottom)next();if(i===0)pg.rect(x,y+2,9,9,item.color);pg.text(lines[i],x+15,y+10,9,0,'#000');y+=h}y+=2}return pages}
return {compose,locationKey};});
