export const WOLF_CAVE_DOOR={x:270,z:300} as const;
/** Add an authored puzzle chamber to an existing connected procedural cave. */
export function carveCrystalChamber(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}}){const half=layout.size/2;let best=-1,distance=-1;for(const k of layout.cells){const gx=k%layout.size,gz=Math.floor(k/layout.size);if(gx<4||gz<4||gx>=layout.size-4||gz>=layout.size-4)continue;const x=(gx-half)*2+1,z=(gz-half)*2+1,d=Math.hypot(x-layout.entry.x,z-layout.entry.z);if(d>distance){distance=d;best=k;}}if(best<0)return null;const gx=best%layout.size,gz=Math.floor(best/layout.size);for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)layout.cells.add((gz+z)*layout.size+gx+x);return {x:(gx-half)*2+1,z:(gz-half)*2+1};}
export function crystalWorldCell(room:{x:number;z:number},x:number,z:number){return {x:room.x+(x-2)*2,z:room.z+(z-2)*2};}
export function crystalCaveNodes(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}},room:{x:number;z:number}|null){
 const chosen:{x:number;z:number}[]=[];
 const points=[...layout.cells].map(k=>({x:(k%layout.size-layout.size/2)*2+1,z:(Math.floor(k/layout.size)-layout.size/2)*2+1})).sort((a,b)=>Math.hypot(b.x-layout.entry.x,b.z-layout.entry.z)-Math.hypot(a.x-layout.entry.x,a.z-layout.entry.z));
 for(const p of points)if(Math.hypot(p.x-layout.entry.x,p.z-layout.entry.z)>7&&(!room||Math.hypot(p.x-room.x,p.z-room.z)>11)&&chosen.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>6)){chosen.push(p);if(chosen.length===3)break;}
 return chosen.map((p,i)=>({...p,id:'chapter:crystal_cave:'+i,kind:'nature_lam_crystal_l',item:'lam_crystal',count:1,days:7,hits:5,tool:'pick' as const,tier:2,space:'crystal_cave' as const,size:2.7}));
}

export function deepCavePoints(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}},count=4){const points=[...layout.cells].map(k=>({x:(k%layout.size-layout.size/2)*2+1,z:(Math.floor(k/layout.size)-layout.size/2)*2+1})).sort((a,b)=>Math.hypot(b.x-layout.entry.x,b.z-layout.entry.z)-Math.hypot(a.x-layout.entry.x,a.z-layout.entry.z));const chosen:{x:number;z:number}[]=[];for(const p of points)if(chosen.every(n=>Math.hypot(p.x-n.x,p.z-n.z)>5)){chosen.push(p);if(chosen.length===count)break;}return chosen;}
