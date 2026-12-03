import {hash32} from './site-sampler.ts';
import {STORY_ROADS,storyRoadPoint} from './handcrafted-sites.ts';
import {LruMap} from './lru.ts';
export interface RoadPoint{x:number;z:number}
export interface RoadWorld{heightAt(x:number,z:number):number;waterLevel:number}
interface Edge{dx:number;dz:number;cost:number}
const samples=new WeakMap<RoadWorld,LruMap<number,number>>();
const graphs=new WeakMap<RoadWorld,LruMap<number,Edge[]>>();
const searchBuffers=new WeakMap<RoadWorld,{best:Float64Array;parent:Int32Array;state:Uint8Array}>();
const coordinateKey=(x:number,z:number)=>((x+1048576)*2097152+z+1048576);
function roadHeightSampler(world:RoadWorld){
 let cache=samples.get(world);if(!cache){cache=new LruMap(200000);samples.set(world,cache);}
 return (x:number,z:number)=>{const key=coordinateKey(x,z),cached=cache!.get(key);if(cached!==undefined)return cached;const h=world.heightAt(x,z);cache!.set(key,h);return h;};
}
/** Weighted A*: every edge is checked at terrain-cell spacing before it enters the frontier. */
export function findRoad(from:RoadPoint,to:RoadPoint,world:RoadWorld,maxNodes=4000):RoadPoint[]|null{
 const step=4,sx=Math.round((from.x-1)/step),sz=Math.round((from.z-1)/step),tx=Math.round((to.x-1)/step),tz=Math.round((to.z-1)/step);
 const sample=roadHeightSampler(world);
 let graph=graphs.get(world);if(!graph){graph=new LruMap(65536);graphs.set(world,graph);}
 const edgesAt=(x:number,z:number)=>{const key=coordinateKey(x,z),cached=graph!.get(key);if(cached)return cached;const wx=x*4+1,wz=z*4+1,initial=sample(wx,wz),edges:Edge[]=[];
  if(initial>=world.waterLevel-1&&Number.isFinite(initial))for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const end=sample(wx+dx*4,wz+dz*4);if(!Number.isFinite(end)||end<world.waterLevel-1)continue;let previous=initial,valid=true;
   for(let i=1;i<=2;i++){const h=i===2?end:sample(wx+dx*2,wz+dz*2);if(!Number.isFinite(h)||h<world.waterLevel-1||Math.abs(h-previous)>.86){valid=false;break;}if(dx&&dz){const a=sample(wx+dx*i*2,wz+dz*(i-1)*2),b=sample(wx+dx*(i-1)*2,wz+dz*i*2);if(a<world.waterLevel-1||b<world.waterLevel-1||Math.abs(a-previous)>.86||Math.abs(b-previous)>.86){valid=false;break;}}previous=h;}
   if(valid)edges.push({dx,dz,cost:(dx&&dz?Math.SQRT2:1)*(1+(end<world.waterLevel?.8:0))+Math.abs(end-initial)*.15});
  }graph!.set(key,edges);return edges;};
 if(sample(sx*step+1,sz*step+1)<world.waterLevel-1||sample(tx*step+1,tz*step+1)<world.waterLevel-1)return null;
 const minX=Math.min(sx,tx)-64,minZ=Math.min(sz,tz)-64,width=Math.abs(tx-sx)+129,height=Math.abs(tz-sz)+129,size=width*height;
 // State is zero for unseen cells, one for frontier cells and two for settled cells.
 let buffers=searchBuffers.get(world);
 searchBuffers.delete(world);
 if(!buffers||buffers.state.length<size){
   buffers={best:new Float64Array(size),parent:new Int32Array(size),state:new Uint8Array(size)};
 }else buffers.state.fill(0,0,size);
 const {best,parent,state}=buffers;
 const heap:{k:number;f:number}[]=[];
 const key=(x:number,z:number)=>(z-minZ)*width+x-minX,heuristic=(x:number,z:number)=>{const a=Math.abs(tx-x),b=Math.abs(tz-z);return Math.max(a,b)+.41421356237*Math.min(a,b);};
 const push=(k:number,f:number)=>{const entry={k,f};heap.push(entry);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=entry.f)break;heap[i]=heap[p];i=p;}heap[i]=entry;};
 const pop=()=>{const root=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return root.k;};
 const start=key(sx,sz),goal=key(tx,tz);state[start]=1;best[start]=0;parent[start]=-1;push(start,heuristic(sx,sz));let visited=0;
 while(heap.length&&visited<maxNodes){const k=pop();if(state[k]===2)continue;state[k]=2;visited++;const x=k%width+minX,z=Math.floor(k/width)+minZ;
  if(k===goal){const path:RoadPoint[]=[];for(let i=k;i>=0;i=parent[i])path.push({x:(i%width+minX)*step+1,z:(Math.floor(i/width)+minZ)*step+1});searchBuffers.set(world,buffers);return path.reverse();}
  for(const edge of edgesAt(x,z)){const nx=x+edge.dx,nz=z+edge.dz;if(nx<minX||nz<minZ||nx>=minX+width||nz>=minZ+height)continue;const next=key(nx,nz);if(state[next]===2)continue;const cost=best[k]+edge.cost;if(state[next]===1&&cost>=best[next])continue;state[next]=1;best[next]=cost;parent[next]=k;push(next,cost+heuristic(nx,nz)*1.65);}

 }searchBuffers.set(world,buffers);return null;
}

interface Site extends RoadPoint{id:string}
interface Field{seed:number;preset:{forestLandscape?:boolean;generationVersion?:number;chapterOne?:boolean;waterLevel:number};roadHeightAt?(x:number,z:number):number;heightAt(x:number,z:number):number;townEligible(s:any):boolean;towns:{around(x:number,z:number):Site[]};foundations?:readonly unknown[]}
const textHash=(s:string)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const regions=new LruMap<string,Set<number>>(24),routes=new LruMap<string,RoadPoint[]|null>(128);
export class RoadNetwork {
 private regionX=NaN;private regionZ=NaN;private regionTiles=new Set<number>();private prefix:string|null=null;private field:Field;private world:RoadWorld;constructor(field:Field){this.field=field;this.world={heightAt:(x,z)=>field.roadHeightAt?.(x,z)??field.heightAt(x,z),get waterLevel(){return field.preset.waterLevel;}};}
 private around(x:number,z:number){const f=this.field,key=this.prefix+':'+Math.floor(x/512)+':'+Math.floor(z/512);const cached=regions.get(key);if(cached)return cached;
  const eligibility=new Map<string,boolean>();
  const eligible=(site:Site)=>{
   const cached=eligibility.get(site.id);
   if(cached!==undefined)return cached;
   const value=f.townEligible(site);
   eligibility.set(site.id,value);
   return value;
  };
  const result:RoadPoint[][]=[],pairs=new Set<string>();for(const a of f.towns.around(x,z).filter(eligible)){const others=f.towns.around(a.x,a.z).filter(b=>b.id!==a.id&&Math.hypot(a.x-b.x,a.z-b.z)<=700&&eligible(b)).sort((b,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(a.x-c.x,a.z-c.z)||b.id.localeCompare(c.id));
   for(const b of others){const rx=Math.floor(x/512)*512,rz=Math.floor(z/512)*512;if(Math.max(a.x,b.x)<rx-80||Math.min(a.x,b.x)>rx+592||Math.max(a.z,b.z)<rz-80||Math.min(a.z,b.z)>rz+592)continue;const [start,end]=[a,b].sort((a,b)=>a.id.localeCompare(b.id)),id=this.prefix+':'+start.id+':'+start.x+':'+start.z+':'+end.id+':'+end.x+':'+end.z;if(pairs.has(id))continue;pairs.add(id);let path=routes.get(id);if(path===undefined){path=findRoad(start,end,this.world);routes.set(id,path);}if(path)result.push(path);}}
  if(f.preset.chapterOne)for(const [a,b]of STORY_ROADS){const start=storyRoadPoint(a),end=storyRoadPoint(b),rx=Math.floor(x/512)*512,rz=Math.floor(z/512)*512;if(Math.max(start.x,end.x)<rx-80||Math.min(start.x,end.x)>rx+592||Math.max(start.z,end.z)<rz-80||Math.min(start.z,end.z)>rz+592)continue;const id=this.prefix+':story:'+a+':'+b;let path=routes.get(id);if(path===undefined){path=findRoad(start,end,this.world);routes.set(id,path);}if(path)result.push(path);}
  const tiles=new Set<number>(),minX=Math.floor(x/512)*512-8,maxX=minX+528,minZ=Math.floor(z/512)*512-8,maxZ=minZ+528;
  const sampleHeight=roadHeightSampler(this.world);
  for(const path of result)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));for(let j=0;j<=n;j++){const px=a.x+(b.x-a.x)*j/n,pz=a.z+(b.z-a.z)*j/n;if(px<minX||px>maxX||pz<minZ||pz>maxZ)continue;for(const [dx,dz]of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const gx=Math.floor(px/2)+dx,gz=Math.floor(pz/2)+dz,k=(gz-(minZ+8)/2)*512+gx-(minX+8)/2;if(!tiles.has(k)&&sampleHeight(gx*2+1,gz*2+1)>=f.preset.waterLevel-1)tiles.add(k);}}}
  regions.set(key,tiles);return tiles;
 }
 at(x:number,z:number){if(!this.field.preset.forestLandscape||this.field.preset.generationVersion!==2||Math.hypot(x,z)<60)return false;this.prefix??=this.field.seed+':'+hash32(this.field.seed,textHash(JSON.stringify(this.field.preset)),textHash(JSON.stringify(this.field.foundations??[])));const rx=Math.floor(x/512),rz=Math.floor(z/512);
  if(this.regionX!==rx||this.regionZ!==rz){
    this.regionTiles=this.around(x,z);
    this.regionX=rx;this.regionZ=rz;
  }
  // The padded tile footprint is narrower than 512 columns, including both borders.
  return this.regionTiles.has((Math.floor(z/2)-rz*256)*512+Math.floor(x/2)-rx*256);
 }
}
