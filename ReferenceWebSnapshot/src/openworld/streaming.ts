export function streamingWindow(zoom:number,aspect:number,pitch=.42,low=false){
 const cap=low?3:4,factor=1.15*Math.max(1/Math.sin(pitch),aspect),maxZoom=Math.min(low?16:20,cap*28/factor),effectiveZoom=Math.min(zoom,maxZoom);
 const radius=Math.min(cap,Math.max(2,Math.ceil(effectiveZoom*factor/28)+1)),fogFar=60+radius*21;
 return {zoom:effectiveZoom,maxZoom,radius,required:effectiveZoom*factor,fogNear:60+(radius-.8)*14,fogFar};
}
