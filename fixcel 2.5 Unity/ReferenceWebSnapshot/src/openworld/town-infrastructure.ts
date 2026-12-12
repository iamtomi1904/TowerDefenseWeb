export interface CivicObject{id:string;kind:string;x:number;y:number;z:number}
export class RoadGrid {
 private cells=new Map<string,{x:number;y:number;z:number}[]>();
 clear(){this.cells.clear();}
 add(points:readonly {x:number;y:number;z:number}[]){for(const p of points){const key=Math.floor(p.x)+':'+Math.floor(p.z),cell=this.cells.get(key)??[];cell.push(p);this.cells.set(key,cell);}}
 contains(p:{x:number;y:number;z:number}){for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(this.cells.get((Math.floor(p.x)+dx)+':'+(Math.floor(p.z)+dz))?.some(q=>Math.abs(q.y-p.y)<.4&&Math.hypot(q.x-p.x,q.z-p.z)<.85))return true;return false;}
}
export function activeWatchtowers(objects:readonly CivicObject[],guards:number){return objects.filter(o=>o.kind==='watchtower').sort((a,b)=>a.id.localeCompare(b.id)).slice(0,Math.max(0,guards));}
export function civicWardAt(x:number,z:number,hour:number,objects:readonly CivicObject[],guards:number){if(hour>=6&&hour<18)return false;return objects.some(o=>['lamp_post','firefly_jar'].includes(o.kind)&&Math.hypot(o.x-x,o.z-z)<=12)||activeWatchtowers(objects,guards).some(o=>Math.hypot(o.x-x,o.z-z)<=24);}
export function onBuiltRoad(p:{x:number;y:number;z:number},objects:readonly CivicObject[]){return objects.some(o=>o.kind==='stone_path'&&Math.abs(o.y-p.y)<.4&&Math.abs(o.x-p.x)<=1&&Math.abs(o.z-p.z)<=1);}
