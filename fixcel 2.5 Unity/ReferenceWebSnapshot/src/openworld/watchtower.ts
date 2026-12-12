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
const radial=(radius:number,angle:number,rise:number):TowerStep=>({x:TOWER_SUMMIT.x+Math.sin(angle)*radius,z:TOWER_SUMMIT.z+Math.cos(angle)*radius,width:3.4,depth:3.4,rise,angle,summit:false});
/** The rendered treads and walkable surfaces share this one route. */
export const TOWER_STEPS:readonly TowerStep[]=[
 {...TOWER_CHEST,width:3.4,depth:3.4,rise:0,angle:Math.PI/4,summit:false},
 ...Array.from({length:24},(_,i)=>radial(5.35,Math.PI/4+i*Math.PI*1.6/23,(i+1)*5.6/24)),
 radial(3.85,TOWER_STAIR_END,5.95),
 radial(2.4,TOWER_STAIR_END,TOWER_HEIGHT),
 {...TOWER_SUMMIT,width:7,depth:6,rise:TOWER_HEIGHT,angle:0,summit:true},
];
export function onTowerSummit(p:{x:number;y:number;z:number},ground:number){
 return Math.abs(p.x-TOWER_SUMMIT.x)<2.5&&Math.abs(p.z-TOWER_SUMMIT.z)<2.15&&p.y>=ground+TOWER_HEIGHT-.3;
}
export function towerHeightAt(x:number,z:number,base:number,groundAt?:(x:number,z:number)=>number){
 if(Math.hypot(x-TOWER_SUMMIT.x,z-TOWER_SUMMIT.z)>11)return undefined;
 const ground=groundAt?.(TOWER_SUMMIT.x,TOWER_SUMMIT.z)??base,deck=TOWER_STEPS[TOWER_STEPS.length-1];
 if(Math.abs(x-deck.x)<=deck.width/2&&Math.abs(z-deck.z)<=deck.depth/2)return ground+TOWER_HEIGHT;
 let closest=Infinity,rise:number|undefined;
 for(let i=1;i<TOWER_STEPS.length;i++){
  const a=TOWER_STEPS[i-1],b=TOWER_STEPS[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),distance=Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
  if(distance<=1.55&&distance<closest){closest=distance;rise=a.rise+(b.rise-a.rise)*t;}
 }
 return rise===undefined?undefined:ground+rise;
}
/** Walking has a soft edge guard; deliberate jumps still use ordinary falling physics. */
export function safeTowerMove(from:{x:number;y:number;z:number},to:{x:number;z:number},ground:number){
 if(Math.hypot(from.x-TOWER_SUMMIT.x,from.z-TOWER_SUMMIT.z)>10||from.y<ground+.65)return to;
 const current=towerHeightAt(from.x,from.z,ground);if(current===undefined||Math.abs(current-from.y)>.65)return to;
 const safe=(p:{x:number;z:number})=>{const y=towerHeightAt(p.x,p.z,ground);return y!==undefined&&y>=from.y-.48&&y<=from.y+.48;};
 if(safe(to))return to;
 const slideX={x:to.x,z:from.z},slideZ={x:from.x,z:to.z};if(safe(slideX))return slideX;if(safe(slideZ))return slideZ;
 return {x:from.x,z:from.z};
}
