import {architectureFor,houseExteriorWidth,houseDoorOffset} from './building-architecture.ts';
import {buildingFacing,rotationQuarter} from './construction.ts';
/** Rendering only: never rewrites ownership, tiers, coordinates or saved interiors. */
export function villageHouseExterior(id:string,owned:boolean,tier:1|2|3|4,style:string|undefined,width:number|undefined,dx:number,dz:number){
 const council=style==='H'&&!owned,paintedOrigin=id.startsWith('town:origin:')&&!owned,rotation=rotationQuarter(Math.atan2(dx,dz)/(Math.PI/2));
 const def=council?architectureFor('town_hall'):null;
 const size=council?def!.extent:paintedOrigin||owned?houseExteriorWidth(tier):width??houseExteriorWidth(tier),f=def||paintedOrigin?buildingFacing(rotation):{x:dx,z:dz};
 return {art:def?.art??'house_'+(['','hut','cabin','stone_house','manor_house'][tier]),size,rotation,painted:!!def||paintedOrigin,dx:f.x,dz:f.z,doorOffset:def?def.depth/2+1:houseDoorOffset(tier)};
}
