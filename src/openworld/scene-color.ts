export interface PixelRect {x:number;y:number;width:number;height:number}
/** sRGB HSV, matching the document's hue band 0.17–0.45. Coordinates are top-left. */
export function sceneColors(rgba:Uint8Array,width:number,height:number,excluded:readonly PixelRect[]=[],bottomUp=false){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0||rgba.length!==width*height*4)throw Error('Invalid scene pixels');
 let pixels=0,value=0,saturation=0,green=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(excluded.some(r=>x>=r.x&&y>=r.y&&x<r.x+r.width&&y<r.y+r.height))continue;
  const i=((bottomUp?height-1-y:y)*width+x)*4;if(rgba[i+3]===0)continue;
  const r=rgba[i]/255,g=rgba[i+1]/255,b=rgba[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
  let h=0;if(d){h=(max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4)/6;}
  pixels++;value+=max;saturation+=max?d/max:0;if(d&&h>=.17&&h<=.45)green++;
 }
 const meanValue=pixels?value/pixels:0,meanSaturation=pixels?saturation/pixels:0,greenPercent=pixels?green*100/pixels:0;
 return {pixels,meanValue,meanSaturation,greenPercent,passes:pixels>0&&meanValue>=.62&&greenPercent<=70};
}
