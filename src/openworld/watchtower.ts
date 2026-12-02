export const TOWER_CHEST={x:-262,z:-254};
export const TOWER_DIARY_CHEST={x:-266,z:-253};
export const TOWER_SUMMIT={x:-268,z:-260};
export const TOWER_HEIGHT=2.55;

export function onTowerSummit(p:{x:number;y:number;z:number},ground:number){
 return Math.abs(p.x-TOWER_SUMMIT.x)<2.5&&Math.abs(p.z-TOWER_SUMMIT.z)<2.15&&p.y>=ground+TOWER_HEIGHT-.3;
}
export const TOWER_STEPS=[
 {x:-263.6,z:-254.8,width:1.7,depth:1.7,rise:.65},
 {x:-264.9,z:-255.95,width:1.8,depth:1.8,rise:1.3},
 {x:-266.2,z:-257.1,width:1.8,depth:1.8,rise:1.95},
 {...TOWER_SUMMIT,width:5.4,depth:4.8,rise:TOWER_HEIGHT}
] as const;

export function towerHeightAt(x:number,z:number,base:number){
 let rise=0;
 for(const step of TOWER_STEPS)if(Math.abs(x-step.x)<=step.width/2&&Math.abs(z-step.z)<=step.depth/2)rise=Math.max(rise,step.rise);
 return rise?base+rise:undefined;
}
