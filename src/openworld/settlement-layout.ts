import {hash32,sampleSite,SITE_RULES} from './site-sampler.ts';
import {createRng}from './noise.ts';
export type TownCell='road'|'house'|'market'|'garden'|'empty';
export interface TownBuilding{id:string;gx:number;gz:number;facing:[number,number];tier:1|2|3;role:'home'|'hall'}
export interface TownLayout{size:number;cells:TownCell[];buildings:TownBuilding[];market:{gx:number;gz:number}}
const neighbors=[[1,0],[-1,0],[0,1],[0,-1]] as const;
/** Roads are a connected skeleton; remaining cells collapse with propagated building constraints. */
export function generateTownLegacy(seed:number):TownLayout{
 const size=12,rng=createRng(seed),cells:TownCell[]=Array(size*size).fill('empty'),domains=Array.from({length:size*size},()=>new Set<TownCell>(['house','market','garden','empty']));
 const road=(x:number,z:number)=>{cells[z*size+x]='road';domains[z*size+x]=new Set(['road']);};
 for(let i=1;i<size-1;i++){road(i,6);road(6,i);}for(const z of [3,9])for(let x=2;x<10;x++)road(x,z);
 const adjacentRoad=(x:number,z:number)=>neighbors.filter(([dx,dz])=>cells[(z+dz)*size+x+dx]==='road');
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){const d=domains[z*size+x];if(cells[z*size+x]==='road')continue;if(!x||!z||x===size-1||z===size-1||!adjacentRoad(x,z).length){d.delete('house');d.delete('market');}}
 while(domains.some(d=>d.size>1)){
  let chosen=-1,entropy=99;for(let i=0;i<domains.length;i++){const n=domains[i].size;if(n>1&&(n<entropy||n===entropy&&rng()<.25)){chosen=i;entropy=n;}}
  const options=[...domains[chosen]],weights=options.map(v=>v==='house'?3:v==='market'?.3:v==='garden'?2:3),total=weights.reduce((a,b)=>a+b,0);let roll=rng()*total,value=options[0];for(let i=0;i<options.length;i++){roll-=weights[i];if(roll<=0){value=options[i];break;}}
  cells[chosen]=value;domains[chosen]=new Set([value]);if(value==='house'||value==='market'){const x=chosen%size,z=Math.floor(chosen/size);for(const [dx,dz]of neighbors){const d=domains[(z+dz)*size+x+dx];if(d?.size>1){d.delete('house');d.delete('market');}}}
 }
 for(let i=0;i<domains.length;i++)cells[i]=[...domains[i]][0];
 const candidates=[] as number[];for(let z=1;z<size-1;z++)for(let x=1;x<size-1;x++)if(cells[z*size+x]!=='road'&&adjacentRoad(x,z).length)candidates.push(z*size+x);
 if(!cells.includes('market'))cells[candidates.find(k=>cells[k]!=='house')??candidates[0]]='market';
 for(const k of candidates)if(cells.filter(c=>c==='house').length<4&&cells[k]==='empty'&&neighbors.every(([dx,dz])=>cells[k+dz*size+dx]!=='house'))cells[k]='house';
 const buildings:TownBuilding[]=[];for(let i=0;i<cells.length;i++)if(cells[i]==='house'){const gx=i%size,gz=Math.floor(i/size),facing=adjacentRoad(gx,gz)[0];buildings.push({id:'house:'+gx+':'+gz,gx,gz,facing:[...facing],tier:rng()<.65?1:2,role:buildings.length?'home':'hall'});}
 if(buildings[0])buildings[0].tier=3;
 const market=cells.indexOf('market');return {size,cells,buildings,market:{gx:market%size,gz:Math.floor(market/size)}};
}
const townLayouts=new Map<number,TownLayout>();
/** Connected frontier growth followed by constrained, seeded building collapse. */
export function generateTown(seed:number):TownLayout{
 const cached=townLayouts.get(seed);if(cached){townLayouts.delete(seed);townLayouts.set(seed,cached);return cached;}
 let result:TownLayout|undefined;
 for(let attempt=0;attempt<12&&!result;attempt++){
  const rng=createRng(seed^Math.imul(attempt,91771)),size=12,cells:TownCell[]=Array(size*size).fill('empty'),center=6*size+6,frontier:number[]=[];
  cells[center]='road';const push=(i:number)=>{const x=i%size,z=Math.floor(i/size);for(const [a,b]of neighbors)if(x+a>0&&x+a<size-1&&z+b>0&&z+b<size-1)frontier.push((z+b)*size+x+a);};push(center);
  let budget=24+Math.floor(rng()*12);while(frontier.length&&budget>0){const k=frontier.splice(Math.floor(rng()*frontier.length),1)[0];if(cells[k]!=='empty')continue;const roadN=neighbors.filter(([a,b])=>cells[k+b*size+a]==='road').length;if(roadN!==1)continue;cells[k]='road';budget--;push(k);}
  const roadAt=(x:number,z:number)=>neighbors.filter(([a,b])=>cells[(z+b)*size+x+a]==='road');
  const candidates:number[]=[];for(let z=1;z<size-1;z++)for(let x=1;x<size-1;x++)if(cells[z*size+x]==='empty'&&roadAt(x,z).length)candidates.push(z*size+x);
  if(candidates.length<5)continue;
  const market=candidates.splice(Math.floor(rng()*candidates.length),1)[0];cells[market]='market';const buildings:TownBuilding[]=[];
  while(candidates.length){const k=candidates.splice(Math.floor(rng()*candidates.length),1)[0],gx=k%size,gz=Math.floor(k/size),adjacent=neighbors.some(([a,b])=>cells[k+b*size+a]==='house');
   if(buildings.length<14&&!adjacent&&rng()<.7){cells[k]='house';buildings.push({id:'house:'+gx+':'+gz,gx,gz,facing:[...roadAt(gx,gz)[0]],tier:buildings.length?rng()<.7?1:2:3,role:buildings.length?'home':'hall'});}else cells[k]=rng()<.7?'garden':'empty';
  }
  if(buildings.length>=4)result={size,cells,buildings,market:{gx:market%size,gz:Math.floor(market/size)}};
 }
 result??=generateTownLegacy(seed);if(townLayouts.size>=128)townLayouts.delete(townLayouts.keys().next().value!);townLayouts.set(seed,result);return result;
}
export interface TownSite{id:string;x:number;z:number;seed:number;radius:number;y?:number}
export class TownField{
 private seed:number;private cache=new Map<string,TownSite[]>();private accept:(s:TownSite)=>boolean;private legacy:boolean;private pinned:readonly TownSite[];
 constructor(seed:number,accept:(s:TownSite)=>boolean=()=>true,legacy=false,pinned:readonly TownSite[]=[]){this.seed=seed;this.accept=accept;this.legacy=legacy;this.pinned=pinned;}
 around(x:number,z:number):TownSite[]{const cx=Math.floor(x/512),cz=Math.floor(z/512),key=cx+':'+cz;const cached=this.cache.get(key);if(cached){this.cache.delete(key);this.cache.set(key,cached);return cached;}
  const list:TownSite[]=[this.pinned.find(s=>s.id==='town:origin')??{id:'town:origin',x:-80,z:0,seed:this.seed^0x9173,radius:35},...this.pinned.filter(s=>s.id!=='town:origin'&&Math.abs(Math.floor(s.x/512)-cx)<=2&&Math.abs(Math.floor(s.z/512)-cz)<=2)];
  for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){
   const id='town:'+a+':'+b;if(this.pinned.some(s=>s.id===id))continue;if(this.legacy){const sectorSeed=(this.seed^Math.imul(a,73939)^Math.imul(b,19391)^0x6abc)>>>0,rng=createRng(sectorSeed);if(rng()>.32)continue;const px=Math.round((a+.2+rng()*.6)*512/2)*2,pz=Math.round((b+.2+rng()*.6)*512/2)*2;if(Math.hypot(px,pz)>=240)list.push({id,x:px,z:pz,seed:sectorSeed,radius:35});continue;}const site=sampleSite(this.seed,a,b,SITE_RULES.town,s=>this.accept({...s,id,radius:35}));
   if(site)list.push({...site,id,radius:35});
  }
  if(this.cache.size>=128)this.cache.delete(this.cache.keys().next().value!);this.cache.set(key,list);return list;
 }
 near(x:number,z:number){return this.around(x,z).find(s=>Math.hypot(x-s.x,z-s.z)<s.radius+10);}
}

/** Recover town anchors from already saved houses, before changing generation algorithms. */
export function preservedTownSites(master:number,houses:Iterable<{id:string;x:number;y:number;z:number}>,versions:Record<string,number>={}):TownSite[]{
 const sites=new Map<string,TownSite>();if(versions['town:origin']===3)sites.set('town:origin',{id:'town:origin',x:-80,z:0,seed:master^0x9173,radius:35});for(const h of houses){const match=/^(town:(?:origin|-?\d+:-?\d+)):house:(\d+):(\d+)$/.exec(h.id);if(!match||![h.x,h.y,h.z].every(Number.isFinite))continue;const id=match[1];if(sites.has(id))continue;const gx=Number(match[2]),gz=Number(match[3]);if(gx>=12||gz>=12)continue;const coords=id.split(':').slice(1).map(Number),seed=id==='town:origin'?master^0x9173:versions[id]===2?hash32(master,coords[0],coords[1],SITE_RULES.town.salt):(master^Math.imul(coords[0],73939)^Math.imul(coords[1],19391)^0x6abc)>>>0;
 sites.set(id,{id,x:Math.round(h.x-(gx-5.5)*4),z:Math.round(h.z-(gz-5.5)*4),y:h.y-.03,seed,radius:35});}return [...sites.values()];
}
