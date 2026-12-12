import {canWade,waterDepth} from './water.ts';
export interface HeightField {waterLevelAt?(x:number,z:number):number;heightAt(x:number,z:number):number;preset?:{forestLandscape?:boolean;waterLevel:number}}
/** Sweep the whole movement segment, including collider pushes, to prevent tunnelling. */
export function canTraverse(field:HeightField,from:{x:number;z:number},to:{x:number;z:number},bodyY:number,maxStep=0.48,swimming=false):boolean{
  const count=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/0.2));
  if(![from.x,from.z,to.x,to.z,bodyY].every(Number.isFinite))return false;
  if(count>256)return false;
  let previousDepth=field.preset?.forestLandscape?waterDepth(field.heightAt(from.x,from.z),field.waterLevelAt?.(from.x,from.z)??field.preset.waterLevel):0;
  for(let i=1;i<=count;i++){
    const t=i/count,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t,h=field.heightAt(x,z),level=field.waterLevelAt?.(x,z)??field.preset?.waterLevel??0;
    if(!Number.isFinite(h)||h>Math.max(bodyY,swimming&&field.preset?level:bodyY)+maxStep)return false;
    if(field.preset?.forestLandscape){const depth=waterDepth(h,level);if(!swimming&&!canWade(previousDepth,depth))return false;previousDepth=depth;}
  }
  return true;
}
