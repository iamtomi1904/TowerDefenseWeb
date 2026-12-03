export const TOWER_CHEST={x:-262,z:-254};
export const TOWER_DIARY_CHEST={x:-266,z:-253};
export const TOWER_SUMMIT={x:-268,z:-260};
export const TOWER_MODEL_SIZE=12.5;
export const TOWER_HEIGHT=6.3;
export const TOWER_SIGNAL_HEIGHT=7.55;
export const TOWER_STAIR_END=Math.PI/4+Math.PI*1.6;
export const ARMILLARY_CENTER_HEIGHT=TOWER_HEIGHT+1.75;
export const ARMILLARY_RINGS=[{radius:1,tilt:.36},{radius:.81,tilt:-.49},{radius:.62,tilt:.88}] as const;

type TowerStep={x:number;z:number;width:number;depth:number;rise:number;angle:number;summit:boolean};
const radial=(radius:number,angle:number,rise:number):TowerStep=>({x:TOWER_SUMMIT.x+Math.sin(angle)*radius,z:TOWER_SUMMIT.z+Math.cos(angle)*radius,width:1.8,depth:1.7,rise,angle,summit:false});
/** The rendered treads and walkable surfaces share this one route. */
export const TOWER_STEPS:readonly TowerStep[]=[
 ...Array.from({length:16},(_,i)=>radial(5.35,Math.PI/4+i*Math.PI*1.6/15,(i+1)*.35)),
 radial(3.85,TOWER_STAIR_END,5.95),
 radial(2.4,TOWER_STAIR_END,TOWER_HEIGHT),
 {...TOWER_SUMMIT,width:5.4,depth:4.8,rise:TOWER_HEIGHT,angle:0,summit:true},
];
export function onTowerSummit(p:{x:number;y:number;z:number},ground:number){
 return Math.abs(p.x-TOWER_SUMMIT.x)<2.5&&Math.abs(p.z-TOWER_SUMMIT.z)<2.15&&p.y>=ground+TOWER_HEIGHT-.3;
}
export function towerHeightAt(x:number,z:number,base:number,groundAt?:(x:number,z:number)=>number){
 let rise=0;
 for(const step of TOWER_STEPS){
  const dx=x-step.x,dz=z-step.z,c=Math.cos(step.angle),s=Math.sin(step.angle);
  if(Math.abs(dx*c-dz*s)<=step.width/2&&Math.abs(dx*s+dz*c)<=step.depth/2)rise=Math.max(rise,step.rise);
 }
 return rise?(groundAt?.(TOWER_SUMMIT.x,TOWER_SUMMIT.z)??base)+rise:undefined;
}
