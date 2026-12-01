export const MAX_WADING_DEPTH=0.95;
export function waterDepth(ground:number,level:number):number{return Math.max(0,level-ground);}
export function channelDepth(distance:number,width:number,kind:'river'|'stream',variation=0):number{
  const core=Math.max(0,1-distance/Math.max(0.05,width));
  return kind==='river'?0.32+Math.pow(core,1.3)*(1.8+Math.max(-0.4,Math.min(0.4,variation))):0.25+core*0.48;
}
/** Older saves already in deeper water can retreat; walking into deeper water is blocked. */
export function canWade(fromDepth:number,toDepth:number):boolean{return toDepth<=MAX_WADING_DEPTH||toDepth<=fromDepth;}
export function underwaterShade(depth:number):number{return 1-Math.exp(-Math.max(0,depth)*0.55);}
