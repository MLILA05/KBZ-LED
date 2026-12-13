/* KBZ native output frame adapter, GPL-3.0-or-later combined edition. */
(function(root,factory){const api=factory();if(typeof window==='undefined'&&typeof module==='object'&&module.exports)module.exports=api;else root.KBZNativeFrames=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function rgba(image,width,height){
    if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))throw Error('Invalid native frame dimensions');
    const data=image&&image.data;
    if(!ArrayBuffer.isView(data)||data.BYTES_PER_ELEMENT!==1||data.byteLength!==width*height*4)throw Error('Invalid native RGBA frame byte length');
    if((image.width!==undefined&&image.width!==width)||(image.height!==undefined&&image.height!==height))throw Error('Native frame dimensions do not match image');
    return data;
  }
  function bytes(image,width,height,BufferType){const data=rgba(image,width,height);return BufferType?BufferType.from(data.buffer,data.byteOffset,data.byteLength):data;}
  function ndiFrame(image,width,height,rate,BufferType){
    if(!Array.isArray(rate)||rate.length!==2||rate.some(v=>!Number.isSafeInteger(v)||v<=0||v>2147483647))throw Error('Invalid native frame rate');
    if(width>2147483647/4||height>2147483647)throw Error('Native frame dimensions exceed SDK integer range');
    return {xres:width,yres:height,FourCC:0x58424752,frame_rate_N:rate[0],frame_rate_D:rate[1],picture_aspect_ratio:width/height,frame_format_type:1,timecode:9223372036854775807n,p_data:bytes(image,width,height,BufferType),line_stride_in_bytes:width*4,p_metadata:null,timestamp:0n};
  }
  return {rgba,bytes,ndiFrame};
});
