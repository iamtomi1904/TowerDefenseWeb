import {architectureFor} from './building-architecture.ts';
import {rotationQuarter} from './construction.ts';
import {BUILDING_GROUND_CONTACTS} from './building-ground-data.ts';
const solid=new Set(['church','barracks','adventurer_guild','weapon_shop','tool_shop','general_shop','seed_shop','village_market','town_hall','central_warehouse','dining_hall','herbal_clinic','windmill','watchtower','villager_home']);
const cache=new Map<string,{x:number;z:number;radius:number}[]>();
/** Same rectangular wall contact for public buildings and saved player homes. */
export function rectangularBodyColliders(b:{x:number;z:number;width:number;depth:number;rotation?:number}){
 const rotation=rotationQuarter(b.rotation),key=['body',b.x,b.z,b.width,b.depth,rotation].join(':');const found=cache.get(key);if(found)return found;
 const width=Math.max(.1,b.width-.16),depth=Math.max(.1,b.depth-.16),nx=Math.max(1,Math.ceil(width/.8)),nz=Math.max(1,Math.ceil(depth/.8)),angle=rotation*Math.PI/2,result=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5)*width/nx-width/2,z=(j+.5)*depth/nz-depth/2;result.push({x:b.x+x*Math.cos(angle)+z*Math.sin(angle),z:b.z-x*Math.sin(angle)+z*Math.cos(angle),radius:.55});}
 if(cache.size>=512)cache.clear();cache.set(key,result);return result;
}
/** Physical body under the painted building. Reserved construction land can include an open apron. */
export function architectureBodyColliders(b:{kind:string;x:number;z:number;rotation?:number}){
 const d=architectureFor(b.kind);if(!d||!solid.has(b.kind))return [];
 if(BUILDING_GROUND_CONTACTS[d.art])return rectangularBodyColliders({...b,width:d.width,depth:d.depth});
 const rotation=rotationQuarter(b.rotation),key=[b.kind,b.x,b.z,rotation].join(':');const found=cache.get(key);if(found)return found;
 const grounded=!!BUILDING_GROUND_CONTACTS[d.art],width=grounded?d.width-.16:Math.min(d.width,d.extent*.64),depth=grounded?d.depth-.16:Math.min(d.depth,d.extent*.42),nx=Math.max(1,Math.ceil(width/.8)),nz=Math.max(1,Math.ceil(depth/.8)),angle=rotation*Math.PI/2,result=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5)*width/nx-width/2,z=(j+.5)*depth/nz-depth/2;result.push({x:b.x+x*Math.cos(angle)+z*Math.sin(angle),z:b.z-x*Math.sin(angle)+z*Math.cos(angle),radius:.55});}
 if(cache.size>=512)cache.clear();cache.set(key,result);return result;
}
