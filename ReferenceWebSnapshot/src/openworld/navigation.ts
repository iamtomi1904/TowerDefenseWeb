export interface NavPoint{x:number;z:number}
export interface NavWorld{heightAt(x:number,z:number):number;blocked(x:number,z:number,r:number):boolean;waterLevel:number;preferred?(x:number,z:number):boolean}
interface Node{key:string;x:number;z:number;g:number;f:number;parent:Node|null}
/** Bounded A* with swept edges. Diagonals never cut a blocked corner. */
export function* routeSearch(from:NavPoint,to:NavPoint,world:NavWorld,reach=1,maxNodes=4096):Generator<void,NavPoint[]|null>{
 if(![from.x,from.z,to.x,to.z,reach].every(Number.isFinite)||reach<0)return null;
 const step=1,startX=Math.round(from.x),startZ=Math.round(from.z),key=(x:number,z:number)=>x+','+z;
 const heuristic=(x:number,z:number)=>Math.max(0,Math.hypot(x-to.x,z-to.z)-reach),heap:Node[]=[],best=new Map<string,number>();
 const push=(n:Node)=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;};
 const pop=()=>{const root=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return root;};
 const surface=(p:NavPoint)=>Math.max(world.waterLevel,world.heightAt(p.x,p.z));
 const edge=(a:NavPoint,b:NavPoint)=>{const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2));let h=surface(a);for(let i=1;i<=count;i++){const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count,y=surface({x,z});if(!Number.isFinite(y)||world.blocked(x,z,.38)||y-h>1.02||h-y>2.6)return false;h=y;}return true;};
 const root:Node={key:key(startX,startZ),x:startX,z:startZ,g:0,f:heuristic(startX,startZ),parent:null};push(root);best.set(root.key,0);let visited=0;
 while(heap.length&&visited++<maxNodes){yield;const n=pop();if(n.g!==(best.get(n.key)??Infinity))continue;if(Math.hypot(n.x-to.x,n.z-to.z)<=reach+.35){const route:NavPoint[]=[];let p:Node|null=n;while(p){route.push({x:p.x,z:p.z});p=p.parent;}route.reverse();if(route.length&&Math.hypot(route[0].x-from.x,route[0].z-from.z)<1)route.shift();return route;}
  for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=n.x+dx*step,z=n.z+dz*step;if(Math.hypot(x-from.x,z-from.z)>64)continue;const next={x,z};if(!edge(n,next)||dx&&dz&&(!edge(n,{x,z:n.z})||!edge(n,{x:n.x,z})))continue;const k=key(x,z),g=n.g+Math.hypot(dx,dz)+Math.max(0,surface(next)-surface(n))*.7+(world.preferred&&!world.preferred(x,z)?2:0);if(g>=(best.get(k)??Infinity))continue;best.set(k,g);push({key:k,x,z,g,f:g+heuristic(x,z),parent:n});}
 }return null;
}

/** Synchronous callers retain the exact same swept-edge search and result. */
export function findRoute(from:NavPoint,to:NavPoint,world:NavWorld,reach=1,maxNodes=4096):NavPoint[]|null{
 const search=routeSearch(from,to,world,reach,maxNodes);let result=search.next();while(!result.done)result=search.next();return result.value;
}
export class NavigationJobs {
 private jobs=new Map<string,{key:string;search:Generator<void,NavPoint[]|null>}>();
 get size(){return this.jobs.size;}
 request(id:string,key:string,from:NavPoint,to:NavPoint,world:NavWorld,reach=.65,maxNodes=2500){this.jobs.set(id,{key,search:routeSearch({...from},{...to},world,reach,maxNodes)});}
 clear(){this.jobs.clear();}
 step(budget=1.2,now:()=>number=()=>performance.now()){
  const start=now(),ready:{id:string;key:string;route:NavPoint[]|null}[]=[];let iterations=0;
  while(this.jobs.size&&(!iterations||now()-start<budget)){const [id,job]=this.jobs.entries().next().value!;this.jobs.delete(id);const result=job.search.next();iterations++;if(result.done)ready.push({id,key:job.key,route:result.value});else this.jobs.set(id,job);}
  return ready;
 }
}
