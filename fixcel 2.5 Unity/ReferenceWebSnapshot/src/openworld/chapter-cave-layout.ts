export const WOLF_CAVE_DOOR={x:270,z:300} as const;
/** Add an authored puzzle chamber to an existing connected procedural cave. */
export function carveCrystalChamber(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}}){const half=layout.size/2;let best=-1,distance=-1;for(const k of layout.cells){const gx=k%layout.size,gz=Math.floor(k/layout.size);if(gx<4||gz<4||gx>=layout.size-4||gz>=layout.size-4)continue;const x=(gx-half)*2+1,z=(gz-half)*2+1,d=Math.hypot(x-layout.entry.x,z-layout.entry.z);if(d>distance){distance=d;best=k;}}if(best<0)return null;const gx=best%layout.size,gz=Math.floor(best/layout.size);for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)layout.cells.add((gz+z)*layout.size+gx+x);return {x:(gx-half)*2+1,z:(gz-half)*2+1};}
export function crystalWorldCell(room:{x:number;z:number},x:number,z:number){return {x:room.x+(x-2)*2,z:room.z+(z-2)*2};}
export function crystalVault(room:{x:number;z:number}){
 const door=crystalWorldCell(room,4,4);
 const walls=[
   {x:door.x-1.45,z:door.z+1.4,width:.38,depth:2.8},
   {x:door.x+1.45,z:door.z+1.4,width:.38,depth:2.8},
   {x:door.x,z:door.z+2.8,width:3.25,depth:.38},
 ];
 return {door,walls,drop:{x:door.x,z:door.z+1.65}};
}
export function insideCrystalVault(door:{x:number;z:number},p:{x:number;z:number}){
 return Math.abs(p.x-door.x)<1.27&&p.z>door.z&&p.z<door.z+2.8;
}

export function crystalVaultColliders(room:{x:number;z:number},open:boolean){
 const {door,walls}=crystalVault(room);
 const blockers=open?walls:[...walls,{...door,width:2.9,depth:.38}];
 return blockers.flatMap(wall=>{
   const vertical=wall.depth>wall.width,length=Math.max(wall.width,wall.depth);
   const count=Math.ceil(length/.32);
   return Array.from({length:count},(_,i)=>{
     const offset=((i+.5)/count-.5)*length;
     return {x:wall.x+(vertical?0:offset),z:wall.z+(vertical?offset:0),radius:.23};
   });
 });
}
export function crystalCaveNodes(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}},room:{x:number;z:number}|null){
 const chosen:{x:number;z:number}[]=[];
 const points=[...layout.cells].map(k=>({x:(k%layout.size-layout.size/2)*2+1,z:(Math.floor(k/layout.size)-layout.size/2)*2+1})).sort((a,b)=>Math.hypot(b.x-layout.entry.x,b.z-layout.entry.z)-Math.hypot(a.x-layout.entry.x,a.z-layout.entry.z));
 for(const p of points)if(Math.hypot(p.x-layout.entry.x,p.z-layout.entry.z)>7&&(!room||Math.hypot(p.x-room.x,p.z-room.z)>11)&&chosen.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>6)){chosen.push(p);if(chosen.length===3)break;}
 return chosen.map((p,i)=>({...p,id:'chapter:crystal_cave:'+i,kind:i===1?'nature_lam_crystal_m':'nature_lam_crystal_l',item:'lam_crystal',count:1,days:7,hits:5,tool:'pick' as const,tier:2,space:'crystal_cave' as const,size:2.7}));
}

export function deepCavePoints(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}},count=4){const points=[...layout.cells].map(k=>({x:(k%layout.size-layout.size/2)*2+1,z:(Math.floor(k/layout.size)-layout.size/2)*2+1})).sort((a,b)=>Math.hypot(b.x-layout.entry.x,b.z-layout.entry.z)-Math.hypot(a.x-layout.entry.x,a.z-layout.entry.z));const chosen:{x:number;z:number}[]=[];for(const p of points)if(chosen.every(n=>Math.hypot(p.x-n.x,p.z-n.z)>5)){chosen.push(p);if(chosen.length===count)break;}return chosen;}

export function rootCaveTrail(layout:{size:number;cells:Set<number>;entry:{x:number;z:number}},target:{x:number;z:number}){
 const {size,cells,entry}=layout;
 const key=(p:{x:number;z:number})=>(Math.floor(p.z/2)+size/2)*size+Math.floor(p.x/2)+size/2;
 const source=key(entry),end=key(target);
 if(!cells.has(source)||!cells.has(end))return [];
 const parents=new Map<number,number>([[source,source]]),queue=[source];
 for(let i=0;i<queue.length&&!parents.has(end);i++){
   const current=queue[i],x=current%size;
   for(const next of [current+size,current-size,...(x>0?[current-1]:[]),...(x<size-1?[current+1]:[])]){
     if(!cells.has(next)||parents.has(next))continue;
     parents.set(next,current);queue.push(next);
   }
 }
 if(!parents.has(end))return [];
 const points:{x:number;z:number}[]=[];
 for(let current=end;;current=parents.get(current)!){
   points.push({x:(current%size-size/2)*2+1,z:(Math.floor(current/size)-size/2)*2+1});
   if(current===source)break;
 }
 return points.reverse();
}

/** Pick an actual cave boundary facing the connected floor, preferring a broad wall near the clue. */
export function rootMuralWall(layout:{size:number;cells:Set<number>},target:{x:number;z:number}){
 const {size,cells}=layout,half=size/2;let best:{x:number;z:number;normalX:number;normalZ:number;score:number}|undefined;
 const open=(x:number,z:number)=>x>=0&&z>=0&&x<size&&z<size&&cells.has(z*size+x);
 for(const key of cells){const gx=key%size,gz=Math.floor(key/size);
  for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(open(gx+dx,gz+dz))continue;
   const x=(gx-half)*2+1+dx*.97,z=(gz-half)*2+1+dz*.97;
   let narrow=0;for(const side of [-1,1])if(open(gx+dx-dz*side,gz+dz+dx*side)||!open(gx-dz*side,gz+dx*side))narrow++;
   const score=Math.hypot(x-target.x,z-target.z)+narrow*5;
   if(!best||score<best.score)best={x,z,normalX:-dx,normalZ:-dz,score};
  }
 }
 return best;
}
