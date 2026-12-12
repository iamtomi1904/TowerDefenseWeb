import {villageRoadTiles} from './village-layout.ts';
import {VILLAGE_EXTRA_ROADS} from './village-outskirts.ts';
export const ORIGIN_OUTSKIRT_ROADS:readonly (readonly [number,number,number,number])[]=[[-74,0,60,0],[0,-62,0,79],[-62,0,-62,-11],[-62,-11,-68,-11],[-30,79,22,79],[62,0,62,69],[62,69,68,69],[62,0,62,-51],[62,-51,68,-51],[22,79,48,79],[48,79,48,98],...VILLAGE_EXTRA_ROADS];
export interface StreetPoint{x:number;z:number}
/** Route every entrance to one public street network, without crossing an obstacle. */
export function connectVillageStreets(existing:readonly StreetPoint[],entrances:readonly StreetPoint[],blocked:(x:number,z:number)=>boolean,root:StreetPoint={x:0,z:8}){
 const targets=[root,...entrances],minX=Math.floor(Math.min(-68,...targets.map(p=>p.x))-8),maxX=Math.ceil(Math.max(68,...targets.map(p=>p.x))+8),minZ=Math.floor(Math.min(-68,...targets.map(p=>p.z))-8),maxZ=Math.ceil(Math.max(102,...targets.map(p=>p.z))+8),width=maxX-minX+1,height=maxZ-minZ+1;
 const key=(x:number,z:number)=>(z-minZ)*width+x-minX,point=(k:number)=>({x:k%width+minX,z:Math.floor(k/width)+minZ});
 const free=(x:number,z:number)=>x>=minX&&x<=maxX&&z>=minZ&&z<=maxZ&&!blocked(x,z);
 const nearest=(p:StreetPoint)=>{const x=Math.round(p.x),z=Math.round(p.z);for(let r=0;r<=6;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&free(x+a,z+b))return {x:x+a,z:z+b};return null;};
 const start=nearest(root),parent=new Int32Array(width*height).fill(-2),queue:number[]=[],cells=new Map<number,StreetPoint>();
 for(const p of existing){const x=Math.round(p.x),z=Math.round(p.z);if(free(x,z)){const k=key(x,z);cells.set(k,{x,z});if(parent[k]===-2){parent[k]=-1;queue.push(k);}}}
 if(!queue.length&&start){const k=key(start.x,start.z);parent[k]=-1;queue.push(k);cells.set(k,start);}
 // Join street fragments cut apart by buildings before using them as driveway seeds.
 // Otherwise a doorway can appear connected while its entire street is an island.
 if(start){
  const origin=key(start.x,start.z);cells.set(origin,start);
  for(;;){
   const reached=new Set<number>([origin]),walk=[origin];
   for(let i=0;i<walk.length;i++){const p=point(walk[i]);for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+a,z=p.z+b;if(!free(x,z))continue;const j=key(x,z);if(cells.has(j)&&!reached.has(j)){reached.add(j);walk.push(j);}}}
   if(reached.size===cells.size)break;
   const route=new Int32Array(width*height).fill(-2),search=[...walk];for(const k of search)route[k]=-1;
   let hit=-1;
   for(let i=0;i<search.length&&hit<0;i++){const k=search[i],p=point(k);for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+a,z=p.z+b;if(!free(x,z))continue;const j=key(x,z);if(route[j]!==-2)continue;route[j]=k;search.push(j);if(cells.has(j)&&!reached.has(j)){hit=j;break;}}}
   if(hit<0)break;
   for(let k=hit;k>=0;k=route[k]){const p=point(k);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=p.x+a,z=p.z+b;if(free(x,z))cells.set(key(x,z),{x,z});}}
  }
  parent.fill(-2);queue.length=0;for(const [k]of cells){parent[k]=-1;queue.push(k);}
 }
 // Search outward from planned streets. Each doorway adds only its shortest local driveway.
 for(let n=0;n<queue.length;n++){const k=queue[n],p=point(k);for(const [a,b]of [[1,0],[0,1],[-1,0],[0,-1]]){const x=p.x+a,z=p.z+b;if(!free(x,z))continue;const j=key(x,z);if(parent[j]!==-2)continue;parent[j]=k;queue.push(j);}}
 const unreachable:StreetPoint[]=[],connected:StreetPoint[]=[];
 for(const entry of entrances){const p=nearest(entry);if(!p||parent[key(p.x,p.z)]===-2){unreachable.push(entry);continue;}connected.push(p);let k=key(p.x,p.z);while(k>=0){const v=point(k);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=v.x+a,z=v.z+b;if(free(x,z))cells.set(key(x,z),{x,z});}k=parent[k];}}
 return {cells:[...cells.values()],connected,unreachable,root:start};
}

/** Verify the painted network against final colliders, including opened fences. */
export function checkVillageStreetAccess(cells:readonly StreetPoint[],entrances:readonly StreetPoint[],root:StreetPoint|null,blocked:(x:number,z:number)=>boolean){
 if(!root)return entrances.length;
 const key=(x:number,z:number)=>x+','+z,roads=new Set(cells.filter(p=>!blocked(p.x,p.z)).map(p=>key(p.x,p.z))),seen=new Set<string>(),queue:StreetPoint[]=[];
 if(roads.has(key(root.x,root.z))){queue.push(root);seen.add(key(root.x,root.z));}
 for(let i=0;i<queue.length;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+a,z=queue[i].z+b,k=key(x,z);if(roads.has(k)&&!seen.has(k)){seen.add(k);queue.push({x,z});}}
 return entrances.filter(p=>!seen.has(key(p.x,p.z))).length;
}

export function originVillageStreetPlan(){
 const cells=new Map<string,StreetPoint>(),add=(x:number,z:number)=>cells.set(x+','+z,{x,z});
 const line=(x0:number,z0:number,x1:number,z1:number,half=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(z1-z0));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/Math.max(1,n)),z=Math.round(z0+(z1-z0)*i/Math.max(1,n));for(let a=-half;a<=half;a++)for(let b=-half;b<=half;b++)add(x+a,z+b);}};
 for(const tile of villageRoadTiles())for(let dx=0;dx<2;dx++)for(let dz=0;dz<2;dz++)add(tile.x*2+dx,tile.z*2+dz);
 for(const [index,[x,z,a,b]]of ORIGIN_OUTSKIRT_ROADS.entries()){if(index<2){if(index===0){line(x,z,-56,z,3);line(56,z,a,b,3);}else{line(x,z,x,-56,3);line(x,56,a,b,3);}}else line(x,z,a,b,1);}
 return [...cells.values()];
}
