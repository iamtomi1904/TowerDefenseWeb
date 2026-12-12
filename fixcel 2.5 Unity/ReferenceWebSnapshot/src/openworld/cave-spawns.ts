import {createRng} from './noise.ts';
export function legacyCaveSpawns(seed:number,layout:{size:number;cells:Set<number>;entry:{x:number;z:number}}){
 const size=layout.size,start=(Math.floor(layout.entry.z/2)+20)*size+Math.floor(layout.entry.x/2)+20;
 const depth=new Map([[start,0]]),queue=[start];
 for(let i=0;i<queue.length;i++)for(const d of [-1,1,-size,size]){const k=queue[i]+d;if(layout.cells.has(k)&&!depth.has(k)){depth.set(k,depth.get(queue[i])!+1);queue.push(k);}}
 const max=Math.max(1,...depth.values()),nodes:{id:string;kind:string;x:number;y:number;z:number;depth:number;taken:boolean}[]=[];
 for(const [k,steps]of depth){if(steps<5)continue;const rng=createRng(seed^Math.imul(k,91771)),d=steps/max,p=rng();let kind='';
  if(p<.035)kind='nature_glow_mushroom';else if(p<.07&&d>.1)kind='nature_coal';else if(p<.095&&d>.2)kind='nature_salt';else if(p<.13&&d>.35)kind='nature_iron';else if(p<.16&&d>.45)kind='nature_copper';else if(p<.185&&d>.55)kind='nature_tin';else if(p<.21&&d>.7)kind='nature_quartz';else if(p<.24&&d>.75)kind='nature_sulfur';else if(p<.27&&d>.8)kind='nature_obsidian';else if(p<.30&&d>.85)kind='nature_crystal_geode';
  if(kind)nodes.push({id:'cave:'+seed+':'+k,kind,x:(k%size-20)*2+1,y:0,z:(Math.floor(k/size)-20)*2+1,depth:d,taken:false});
 }
 return nodes;
}

const ORES=[
 ['nature_glow_mushroom',0,28],['nature_coal',.1,30],['nature_salt',.2,18],
 ['nature_iron',.35,10],['nature_copper',.45,8],['nature_tin',.55,6],
 ['nature_quartz',.7,2],['nature_sulfur',.75,2],['nature_obsidian',.8,1],['nature_crystal_geode',.85,1]
] as const;
export function caveSpawns(seed:number,layout:{version?:number;size:number;cells:Set<number>;entry:{x:number;z:number};richness?:number;tier?:string},rewardMultiplier=1){
 if(layout.version===1)return legacyCaveSpawns(seed,layout);
 const size=layout.size,half=size/2,start=(Math.floor(layout.entry.z/2)+half)*size+Math.floor(layout.entry.x/2)+half;
 const depth=new Map([[start,0]]),q=[start];for(let i=0;i<q.length;i++){const x=q[i]%size,z=Math.floor(q[i]/size);for(const [a,b]of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){const k=b*size+a;if(a>=0&&a<size&&b>=0&&b<size&&layout.cells.has(k)&&!depth.has(k)){depth.set(k,depth.get(q[i])!+1);q.push(k);}}}
 const max=Math.max(1,...depth.values()),nodes:ReturnType<typeof legacyCaveSpawns>=[],rare=createRng(seed^0x81a)()<.28;
 let metal=0;
 for(const [k,steps]of depth){if(steps<5)continue;const rng=createRng(seed^Math.imul(k,91771)),d=steps/max;if(rng()>.14*(layout.richness??1)*rewardMultiplier)continue;
  const options=ORES.filter(([kind,min])=>d>=min&&(rare||!['nature_quartz','nature_sulfur','nature_obsidian','nature_crystal_geode'].includes(kind))&&(layout.tier!=='tutorial'||['nature_coal','nature_glow_mushroom'].includes(kind))&&(layout.tier!=='small'||metal<3||!['nature_iron','nature_copper','nature_tin'].includes(kind)));
  let roll=rng()*options.reduce((n,v)=>n+v[2],0),kind:string=options[0]?.[0]??'nature_coal';for(const option of options){roll-=option[2];if(roll<=0){kind=option[0];break;}}
  if(['nature_iron','nature_copper','nature_tin'].includes(kind))metal++;
  nodes.push({id:'cave:'+seed+':'+k,kind,x:(k%size-half)*2+1,y:0,z:(Math.floor(k/size)-half)*2+1,depth:d,taken:false});
 }
 return nodes;
}
