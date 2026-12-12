export interface Cell{x:number;z:number}
export const cellKey=(x:number,z:number)=>x+':'+z;
export function fenceMask(p:Cell,cells:ReadonlySet<string>){return (cells.has(cellKey(p.x,p.z-1))?1:0)|(cells.has(cellKey(p.x+1,p.z))?2:0)|(cells.has(cellKey(p.x,p.z+1))?4:0)|(cells.has(cellKey(p.x-1,p.z))?8:0);}
export function pickLights<T extends Cell>(lamps:readonly T[],p:Cell,max=4,range=28){return lamps.filter(l=>Math.hypot(l.x-p.x,l.z-p.z)<=range).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)||a.x-b.x||a.z-b.z).slice(0,Math.max(0,Math.floor(max)));}
export function lampPoolAlpha(hour:number){const h=((hour%24)+24)%24;return h>=8&&h<=16?.15:h>16&&h<19?.15+.85*(h-16)/3:h>=19||h<5?1:1-.85*(h-5)/3;}
export {cropStage} from './farming.ts';
export function pathTile(seed:number,x:number,z:number){let h=Math.imul(seed^Math.imul(x,374761393)^Math.imul(z,668265263),2246822519);h^=h>>>15;h=Math.imul(h,3266489917);h^=h>>>13;const r=(h>>>0)/4294967296;return {skip:r<.18,variant:Math.floor(r*1000)%3,jx:((h>>>8)&255)/255*.2-.1,jz:((h>>>16)&255)/255*.2-.1};}
/** Axis-aligned two-unit grid line, capped to placement reach; no diagonal fence gaps. */
export function buildLine(from:Cell,to:Cell,max=12):Cell[]{const a={x:Math.floor(from.x/2),z:Math.floor(from.z/2)},b={x:Math.floor(to.x/2),z:Math.floor(to.z/2)},axis=Math.abs(b.x-a.x)>=Math.abs(b.z-a.z)?'x':'z',n=Math.min(max,Math.abs(b[axis]-a[axis])+1),dir=Math.sign(b[axis]-a[axis]);return Array.from({length:n},(_,i)=>{const p={...a,[axis]:a[axis]+dir*i};return {x:p.x*2+1,z:p.z*2+1};});}

/** A dragged fence follows its snapped line; a single panel keeps manual R facing. */
export function buildLineRotation(cells:readonly Cell[],rotation=0){return cells.length>1?(cells[0].z===cells[cells.length-1].z?0:1):((Math.round(rotation)%4)+4)%4;}
