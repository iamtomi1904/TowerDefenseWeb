import {hash32} from './site-sampler.ts';
import {LruMap} from './lru.ts';
export interface RoadPoint{x:number;z:number}
interface RoadWorld{heightAt(x:number,z:number):number;waterLevel:number}
interface Node extends RoadPoint{g:number;f:number;parent:Node|null}
/** Coarse A*: natural fords are allowed, deep water and cliffs are rejected. */
export function findRoad(from:RoadPoint,to:RoadPoint,world:RoadWorld,maxNodes=4000):RoadPoint[]|null{
 const step=8,tx=Math.round(to.x/step),tz=Math.round(to.z/step),sx=Math.round(from.x/step),sz=Math.round(from.z/step),height=new Map<string,number>(),banned=new Set<string>();
 const sample=(x:number,z:number)=>{const key=x+','+z;if(!height.has(key))height.set(key,world.heightAt(x,z));return height.get(key)!;};
 const edgeKey=(a:RoadPoint,b:RoadPoint)=>[a.x+','+a.z,b.x+','+b.z].sort().join('|');
 for(let attempt=0;attempt<8;attempt++){
  const heap:Node[]=[],best=new Map<string,number>();
  const push=(n:Node)=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;};
  const pop=()=>{const root=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return root;};
  push({x:sx,z:sz,g:0,f:Math.hypot(tx-sx,tz-sz),parent:null});best.set(sx+','+sz,0);let visited=0,retry=false;
  while(heap.length&&visited++<maxNodes){const n=pop();if(n.g!==best.get(n.x+','+n.z))continue;
   if(n.x===tx&&n.z===tz){const path:RoadPoint[]=[];for(let p:Node|null=n;p;p=p.parent)path.push({x:p.x*step,z:p.z*step});path.reverse();
    for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];let last=sample(a.x,a.z),bad=false;for(let j=1;j<=4;j++){const y=sample(a.x+(b.x-a.x)*j/4,a.z+(b.z-a.z)*j/4);if(y<world.waterLevel-1||Math.abs(y-last)>.86){bad=true;break;}last=y;}if(bad){banned.add(edgeKey({x:a.x/step,z:a.z/step},{x:b.x/step,z:b.z/step}));retry=true;}}
    if(!retry)return path;break;
   }
   for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=n.x+dx,z=n.z+dz;if(Math.hypot(x-sx,z-sz)*step>850||banned.has(edgeKey(n,{x,z})))continue;const h=sample(x*step,z*step),previous=sample(n.x*step,n.z*step);if(!Number.isFinite(h)||h<world.waterLevel-1||Math.abs(h-previous)>3.4)continue;const g=n.g+1+(h<world.waterLevel?4:0)+Math.min(8,Math.abs(h-previous)*2),key=x+','+z;if(g>=(best.get(key)??Infinity))continue;best.set(key,g);push({x,z,g,f:g+Math.hypot(tx-x,tz-z),parent:n});}
  }if(!retry)return null;
 }return null;
}

interface Site extends RoadPoint{id:string}
interface Field{seed:number;preset:{forestLandscape?:boolean;generationVersion?:number;waterLevel:number};roadHeightAt?(x:number,z:number):number;heightAt(x:number,z:number):number;townEligible(s:any):boolean;towns:{around(x:number,z:number):Site[]};foundations?:readonly unknown[]}
const textHash=(s:string)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const regions=new LruMap<string,Set<string>>(24),routes=new LruMap<string,RoadPoint[]|null>(128);
export class RoadNetwork {
 private regionKey='';private regionTiles=new Set<string>();private prefix:string|null=null;private field:Field;constructor(field:Field){this.field=field;}
 private around(x:number,z:number){const f=this.field,key=this.prefix+':'+Math.floor(x/512)+':'+Math.floor(z/512);const cached=regions.get(key);if(cached)return cached;
  const result:RoadPoint[][]=[],pairs=new Set<string>();for(const a of f.towns.around(x,z).filter(s=>f.townEligible(s))){const others=f.towns.around(a.x,a.z).filter(b=>b.id!==a.id&&f.townEligible(b)&&Math.hypot(a.x-b.x,a.z-b.z)<=700).sort((b,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(a.x-c.x,a.z-c.z)||b.id.localeCompare(c.id)).slice(0,2);
   for(const b of others){const rx=Math.floor(x/512)*512,rz=Math.floor(z/512)*512;if(Math.max(a.x,b.x)<rx-80||Math.min(a.x,b.x)>rx+592||Math.max(a.z,b.z)<rz-80||Math.min(a.z,b.z)>rz+592)continue;const [start,end]=[a,b].sort((a,b)=>a.id.localeCompare(b.id)),id=this.prefix+':'+start.id+':'+start.x+':'+start.z+':'+end.id+':'+end.x+':'+end.z;if(pairs.has(id))continue;pairs.add(id);let path=routes.get(id);if(path===undefined){path=findRoad(start,end,{heightAt:(x,z)=>f.roadHeightAt?.(x,z)??f.heightAt(x,z),waterLevel:f.preset.waterLevel});routes.set(id,path);}if(path)result.push(path);}}
  const tiles=new Set<string>(),minX=Math.floor(x/512)*512-8,maxX=minX+528,minZ=Math.floor(z/512)*512-8,maxZ=minZ+528;
  for(const path of result)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));for(let j=0;j<=n;j++){const px=a.x+(b.x-a.x)*j/n,pz=a.z+(b.z-a.z)*j/n;if(px<minX||px>maxX||pz<minZ||pz>maxZ)continue;for(const [dx,dz]of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])tiles.add((Math.round(px/2)+dx)+','+(Math.round(pz/2)+dz));}}
  regions.set(key,tiles);return tiles;
 }
 at(x:number,z:number){if(!this.field.preset.forestLandscape||this.field.preset.generationVersion!==2||Math.hypot(x,z)<60)return false;this.prefix??=this.field.seed+':'+hash32(this.field.seed,textHash(JSON.stringify(this.field.preset)),textHash(JSON.stringify(this.field.foundations??[])));const key=Math.floor(x/512)+','+Math.floor(z/512);if(this.regionKey!==key){this.regionKey=key;this.regionTiles=this.around(x,z);}return this.regionTiles.has(Math.round(x/2)+','+Math.round(z/2));}
}
