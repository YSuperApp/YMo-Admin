export type PreviewMime='image/jpeg'|'image/png'|'image/webp'|'application/pdf';
export function previewFormat(header:Uint8Array):PreviewMime|null{
 const starts=(values:number[])=>values.every((value,index)=>header[index]===value);
 if(starts([137,80,78,71,13,10,26,10]))return 'image/png';
 if(starts([255,216,255]))return 'image/jpeg';
 if(starts([37,80,68,70,45]))return 'application/pdf';
 if(starts([82,73,70,70])&&[87,69,66,80].every((value,index)=>header[index+8]===value))return 'image/webp';
 return null;
}
export function fitPreviewImage(width:number,height:number,viewportWidth:number,viewportHeight:number,zoom:number){
 if(![width,height,viewportWidth,viewportHeight].every(value=>Number.isFinite(value)&&value>0))return {width:0,height:0};
 const scale=Math.min(viewportWidth/width,viewportHeight/height,1)*Math.max(.5,Math.min(3,Number.isFinite(zoom)?zoom:1));
 return {width:Math.round(width*scale),height:Math.round(height*scale)};
}
