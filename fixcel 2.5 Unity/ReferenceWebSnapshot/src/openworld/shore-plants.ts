import {allowsHabitat} from './forest-ecology.ts';
import {LruMap} from './lru.ts';
import {createRng,Noise2D,smoothstep} from './noise.ts';
import type {TerrainField} from './terrain.ts';
import type {GeneratedProp} from './world-generation.ts';

const CELL=1.8,SPACING=1.05;
/** Extra harvestable wetland patches. Original resource candidates always take precedence. */
export class ShorePlantGenerator {
  private field:TerrainField;
  private patch:Noise2D;
  private cache=new LruMap<string,GeneratedProp|null>(40000);
  constructor(field:TerrainField){this.field=field;this.patch=new Noise2D(field.seed^0x612b3);}
  private candidate(gx:number,gz:number):GeneratedProp|null{
    const key=`${gx},${gz}`;
    if(this.cache.has(key))return this.cache.get(key)!;
    const rng=createRng(this.field.seed^Math.imul(gx,83492791)^Math.imul(gz,297121507)^0x1377);
    const x=(gx+.2+rng()*.6)*CELL,z=(gz+.2+rng()*.6)*CELL;
    let result:GeneratedProp|null=null;
    const water=this.field.watercourseAt(x,z),bank=water.distance-water.width;
    const cover=smoothstep(.35,.64,.5+this.patch.fbm(x*.045,z*.045,2)*.7);
    if(Math.hypot(x,z)>24&&bank>-2&&bank<5&&rng()<cover*.65*this.field.storyVegetationAt(x,z)){
      const habitat=this.field.habitatAt(x,z);
      const kinds=habitat.soil==='shallow_water'?['nature_water_grass']:rng()<.5?['nature_reed','nature_cattail']:['nature_cattail','nature_reed'];
      const kind=kinds.find(kind=>allowsHabitat(kind,habitat));
      if(kind){
        const y=this.field.heightAt(x,z),radius=.25;
        if([[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([a,b])=>Math.abs(this.field.heightAt(x+a,z+b)-y)<.08)){
          result={id:`shore:${kind}:${gx}:${gz}`,kind:kind as GeneratedProp['kind'],x,y:y-.04,z,
            scale:.72+rng()*.30,rotY:rng()*Math.PI*2,priority:rng(),spacing:SPACING};
        }
      }
    }
    this.cache.set(key,result);return result;
  }
  generateChunk(cx:number,cz:number,size:number,blocked:(x:number,z:number,spacing:number)=>boolean):GeneratedProp[]{
    if(!this.field.preset.forestLandscape)return [];
    const minX=cx*size,minZ=cz*size,out:GeneratedProp[]=[];
    for(let z=Math.floor(minZ/CELL);z<=Math.floor((minZ+size)/CELL);z++)for(let x=Math.floor(minX/CELL);x<=Math.floor((minX+size)/CELL);x++){
      const item=this.candidate(x,z);
      if(!item||item.x<minX||item.x>=minX+size||item.z<minZ||item.z>=minZ+size||blocked(item.x,item.z,SPACING))continue;
      let loses=false;
      for(let dz=-1;dz<=1&&!loses;dz++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dz)continue;const other=this.candidate(x+dx,z+dz);
        if(other&&(other.priority<item.priority||other.priority===item.priority&&other.id<item.id)&&Math.hypot(other.x-item.x,other.z-item.z)<SPACING){loses=true;break;}
      }
      if(!loses){out.push(item);if(out.length>=64)return out;}
    }
    return out;
  }
}
