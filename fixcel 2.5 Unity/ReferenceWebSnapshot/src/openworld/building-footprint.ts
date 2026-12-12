import {architectureFor,houseExteriorWidth} from './building-architecture.ts';
import {rotationQuarter,upgradeTier} from './construction.ts';
export interface Footprint{x:number;y:number;z:number;width:number;depth:number;id?:string;kind?:string}
export function buildingBodyFootprint(kind:string,rotation=0){const tier=upgradeTier(kind),def=architectureFor(kind),small=['stone_path','irrigation_canal','wood_bridge','stone_bridge'].includes(kind),width=def?.width??(kind==='house'||tier?houseExteriorWidth(tier??1):kind==='fence'?2:small?2:3),depth=def?.depth??(kind==='house'||tier?width*.7:kind==='fence'?.4:small?2:3);return rotationQuarter(rotation)%2?{width:depth,depth:width}:{width,depth};}
/** Houses reserve whole 2x2 land cells for the building and its private courtyard. */
export function houseLotSize(tier:number){const width=houseExteriorWidth(tier);return {width:Math.ceil((width+4)/2)*2,depth:Math.ceil((width*.7+4)/2)*2};}
export function buildingFootprint(kind:string,rotation=0){const tier=upgradeTier(kind);if(kind!=='house'&&!tier)return buildingBodyFootprint(kind,rotation);const lot=houseLotSize(tier??1);return rotationQuarter(rotation)%2?{width:lot.depth,depth:lot.width}:lot;}

export function footprintDistance(p:{x:number;z:number},b:Footprint){return Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.width/2),Math.max(0,Math.abs(p.z-b.z)-b.depth/2));}
export function footprintsOverlap(a:Footprint,b:Footprint,margin=0){return Math.abs(a.y-b.y)<1&&Math.abs(a.x-b.x)<(a.width+b.width)/2+margin&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2+margin;}
export function footprintSamples(b:Footprint){const points:{x:number;z:number}[]=[],nx=Math.max(1,Math.ceil(b.width/2)),nz=Math.max(1,Math.ceil(b.depth/2));for(let x=0;x<=nx;x++)for(let z=0;z<=nz;z++)points.push({x:b.x-b.width/2+b.width*x/nx,z:b.z-b.depth/2+b.depth*z/nz});return points;}
