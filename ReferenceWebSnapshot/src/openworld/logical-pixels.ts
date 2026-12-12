/** Preserve one render pixel per CSS pixel so high-resolution displays do not enlarge sprite grain. */
export function logicalPixels(width:number,height:number){return {width:Math.ceil(width),height:Math.ceil(height),scale:1};}
