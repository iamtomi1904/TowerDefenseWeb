export interface VillagePosition {x:number;y:number;z:number}
/** Recover only a blocked saved position; prefer the nearest clear street on the same terrace. */
export function villageSafePosition(origin:VillagePosition,publicBlocked:(x:number,z:number)=>boolean,heightAt:(x:number,z:number)=>number,waterAt:(x:number,z:number)=>number,blocked:(x:number,z:number)=>boolean,onStreet:(p:VillagePosition)=>boolean){
 if(!publicBlocked(origin.x,origin.z))return null;
 const candidates:VillagePosition[]=[];
 for(let x=-32;x<=32;x++)for(let z=-32;z<=32;z++){const distance=Math.hypot(x,z);if(distance<.5||distance>32)continue;const px=origin.x+x,pz=origin.z+z,y=heightAt(px,pz);if(y<=waterAt(px,pz)+.3||Math.abs(y-origin.y)>1.5||blocked(px,pz))continue;candidates.push({x:px,y,z:pz});}
 candidates.sort((a,b)=>Number(onStreet(b))-Number(onStreet(a))||Math.hypot(a.x-origin.x,a.z-origin.z)-Math.hypot(b.x-origin.x,b.z-origin.z));return candidates[0]??null;
}
