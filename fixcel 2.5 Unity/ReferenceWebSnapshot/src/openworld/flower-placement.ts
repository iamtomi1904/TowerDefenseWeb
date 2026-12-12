import {inMoonGateGarden} from './moon-gate-garden-plan.ts';
import {oldBridgeVegetation} from './chapter-crossings.ts';
import {FLOWER_FIELDS,flowersPerTile,type FlowerFieldSpec,type FlowerNoise} from './flower-density.ts';
import {originVillageClear} from './village-clearance.ts';
import {inSilverLake,fallsVegetation} from './chapter-waterworks.ts';
export interface FlowerTerrain{biomeAt?(x:number,z:number,y?:number):{id:string};seed:number;groundHeightAt?(x:number,z:number):number;heightAt(x:number,z:number):number;waterLevelAt(x:number,z:number):number;slopeAt(x:number,z:number):number}
/** Floating lotus stays on the surface; reeds and submerged grass remain rooted in the bed. */
export function flowerPlantY(art:string,field:FlowerTerrain,x:number,z:number){return art==='nature_moon_lotus'||art==='nature_moon_lotus_bud'?field.waterLevelAt(x,z)+.035:(field.groundHeightAt?.(x,z)??field.heightAt(x,z));}
/** Shared by the renderer and data review: the strongest patch owns a point in each plant layer. */
export function flowerPlacementAllowed(spec:FlowerFieldSpec,field:FlowerTerrain,noise:FlowerNoise,x:number,z:number){
 if(inSilverLake(x,z,1.65)||inMoonGateGarden(x,z,1.2))return false;const own=flowersPerTile(spec,x,z,noise);if(FLOWER_FIELDS.some(s=>s!==spec&&(s.category??'flowers')===(spec.category??'flowers')&&Math.hypot(x-s.cx,z-s.cz)<s.edge&&flowersPerTile(s,x,z,noise)>own))return false;
 const y=field.groundHeightAt?.(x,z)??field.heightAt(x,z),water=field.waterLevelAt(x,z),code=spec.code.split(':')[0];
 if(oldBridgeVegetation(x,z)===0||originVillageClear(x,z,field.seed)||(fallsVegetation(x,z)===0&&!(code==='L11'&&spec.category==='aquatic'))||field.slopeAt(x,z)>.85)return false;
 if(field.biomeAt?.(x,z,y).id==='taiga'&&code!=='L16N')return false;
 if(spec.category==='submerged')return y>=water-5.5&&y<=water-.35&&noise(x/14+53,z/14-21)>.5;
 if(spec.category==='aquatic')return y>=water-1.2&&y<=water+.05;
 const moss=spec.category==='understory'&&['L06','L13b','L12b'].includes(code);
 return y>water+.12&&Math.hypot(x-spec.cx,z-spec.cz)>(moss?3:code==='L01'?6.5:code==='L15'?9:code==='L06'?14:code==='L17'?5:3);
}
