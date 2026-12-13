/* KBZ Phase 29: independent pull-sheet page composition. GPL-3.0-or-later. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object')module.exports=api;else root.KBZPullReport=api})(globalThis,function(){'use strict';
const HEAD=['NEED','SPARE','TOTAL','PULLED','LOADED','BACK'];
function compose({pages,newPage,wrap,widthOf,PW,PH,margin:m,title,subtitle='',groups}){
 const width=PW-2*m,cw=Math.min(42,width/9),nx=PW-m-cw*6,desc=nx-m-10,bottom=PH-m-30;
 if(!(desc>55&&bottom-m>180))throw RangeError('Pull sheet geometry too small');
 let pg,y,zone=null,dept=null;const first=pages.length;
 function textFit(t,x,yy,w,size,bold,color){const f=Math.min(size,size*w/Math.max(.01,widthOf(String(t),size,bold)));pg.text(String(t),x,yy,f,bold,color)}
 function finish(){if(!pg)return;pg.line(m,PH-m-14,PW-m,PH-m-14,'#999999',.5);textFit('Pulled by ______________   Checked by ______________   Returned by ______________',m,PH-m,width,8.5,0,'#555555');}
 function heading(){const t=String(title||'KBZ LED Mapper')+': pull sheet'+(pages.length>first+1?' (continued)':'');textFit(t,m,m+14,width,16,1,'#111111');textFit(subtitle,m,m+28,width,8.5,0,'#555555');y=m+42;}
 function page(){finish();pg=newPage();pages.push(pg);heading();}
 function zoneHeader(continued){if(!zone)return;const name=String(zone.name)+(continued?' (continued)':''),n=zone.walls||0,info=n?`${n} LED wall${n===1?'':'s'}`:'';pg.rect(m,y,width,20,zone.color||'#34556a');textFit(name,m+6,y+13.5,width-(info?105:12),11,1,'#ffffff');if(info)textFit(info,PW-m-99,y+13.5,93,8.5,0,'#ffffff');y+=24;}
 function deptHeader(continued){pg.rect(m,y,width,16,'#222222');textFit(String(dept)+(continued?' (continued)':''),m+5,y+11,desc,8.5,1,'#ffffff');HEAD.forEach((t,i)=>{const f=Math.min(7,7*(cw-5)/Math.max(.01,widthOf(t,7,1)));pg.text(t,nx+cw*i+(cw-widthOf(t,f,1))/2,y+11,f,1,'#ffffff')});y+=16;}
 function resume(){page();zoneHeader(true);deptHeader(true);}
 page();let count=0;
 for(const group of groups){zone=group.zone||null;const sections=group.sections.filter(([,rows])=>rows.length);if(!sections.length)continue;
  if(y+(zone?24:0)+16+16>bottom)page();zoneHeader(false);
  for(const [name,rows] of sections){dept=name;if(y+32>bottom){page();zoneHeader(true)}deptHeader(false);
   for(const row of rows){const [label,q,spare=0]=row,sp=Number(spare)||0,need=Number(q);if(!Number.isFinite(need)||need<0||!Number.isFinite(sp)||sp<0)throw RangeError('Invalid pull quantity');const lines=wrap(String(label),8.5,0,desc);let offset=0;count++;
    while(offset<lines.length){let capacity=Math.floor((bottom-y-5)/11);if(capacity<1){resume();capacity=Math.floor((bottom-y-5)/11)}if(capacity<1)throw RangeError('Pull sheet row cannot fit');const take=Math.min(lines.length-offset,capacity),h=take*11+5;
     lines.slice(offset,offset+take).forEach((t,i)=>pg.text(t,m+5,y+11*(i+1),8.5,0,'#111111'));
     if(offset===0){[need,sp||'',need+sp].forEach((v,i)=>{const t=String(v),b=i===2,f=Math.min(8.5,8.5*(cw-8)/Math.max(.01,widthOf(t,8.5,b)));pg.text(t,nx+cw*i+cw-4-widthOf(t,f,b),y+11,f,b,'#111111')});for(let i=3;i<6;i++)pg.rect(nx+cw*i+cw/2-4.5,y+3.5,9,9,null,'#333333',.6)}
     pg.line(m,y+h,PW-m,y+h,'#cccccc',.4);y+=h;offset+=take;if(offset<lines.length)resume();}
   }y+=9;
  }y+=6;
 }
 if(!count)pg.text('Nothing to pull yet: add LED walls first.',m,y+12,10,0,'#111111');finish();return {pages:pages.length-first,items:count};
}
return {compose};});
