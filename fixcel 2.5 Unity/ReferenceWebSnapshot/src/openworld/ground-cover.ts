import {coverBendWeight} from './forest-motion.ts';
import * as THREE from 'three';
import {createRng} from './noise.ts';
import type {TerrainField} from './terrain.ts';

export interface GroundCover {x:number;y:number;z:number;angle:number;scale:number;kind:'grass'|'leaves'}

/** Cosmetic understory only; no resource IDs, colliders, loot or save entries. */
export function groundCoverForChunk(field:TerrainField,cx:number,cz:number,cols:number,
  exclude:(x:number,z:number)=>boolean=()=>false):GroundCover[]{
  if(!field.preset.forestLandscape)return [];
  const out:GroundCover[]=[],ts=field.preset.tileSize;
  for(let dz=0;dz<cols;dz++)for(let dx=0;dx<cols;dx++){
    const gx=cx*cols+dx,gz=cz*cols+dz;
    const rng=createRng(field.seed^Math.imul(gx,73856093)^Math.imul(gz,19349663)^0x5a712);
    const x=(gx+.25+rng()*.5)*ts,z=(gz+.25+rng()*.5)*ts,y=field.heightAt(x,z);
    if(Math.hypot(x,z)<14||exclude(x,z)||y<=field.preset.waterLevel+.12)continue;
    const habitat=field.habitatAt(x,z);
    if(habitat.slope>.5||['sand','gravel','granite','limestone','rocky','marsh'].includes(habitat.soil))continue;
    // The whole footprint must sit on the same terrace, never straddle a cliff.
    if([[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([a,b])=>Math.abs(field.heightAt(x+a,z+b)-y)>.08))continue;
    const humus=field.surfaceAt?.(x,z,y).humus??(habitat.soil==='humus'?1:0);
    const chance=(.12+habitat.canopy*.25+habitat.moisture*.14)*(.65+humus*.7);
    if(rng()>chance)continue;
    out.push({x,y:y+.015,z,angle:rng()*Math.PI*2,scale:.75+rng()*.5,
      kind:habitat.canopy>.5&&rng()<.35+humus*.45?'leaves':'grass'});
    if(out.length>=96)return out;
  }
  return out;
}

/** One merged mesh per chunk, with pixel-sized grass blades and small fallen leaves. */
export function buildGroundCover(items:readonly GroundCover[],material:THREE.Material):THREE.Mesh{
  const positions:number[]=[],colors:number[]=[],bend:number[]=[],height:number[]=[];
  const add=(points:number[][],color:THREE.Color)=>{for(const point of points){positions.push(point[0],point[1],point[2]);bend.push(point[3]);height.push(point[4]);colors.push(color.r,color.g,color.b);}};
  const dark=new THREE.Color('#547a32'),light=new THREE.Color('#94b65a'),leaf=new THREE.Color('#a38b52');
  for(const item of items){
    const rng=createRng(Math.floor(item.x*971)^Math.floor(item.z*1237));
    const point=(x:number,y:number,z:number)=>[
      item.x+(x*Math.cos(item.angle)-z*Math.sin(item.angle))*item.scale,
      item.y+y*item.scale,item.z+(x*Math.sin(item.angle)+z*Math.cos(item.angle))*item.scale,item.kind==='grass'?coverBendWeight(y):0,item.kind==='grass'?y*item.scale:0];
    for(let i=0;i<(item.kind==='grass'?5:4);i++){
      const x=(rng()-.5)*.4,z=(rng()-.5)*.4;
      if(item.kind==='grass'){
        const h=.12+rng()*.18,bend=(rng()-.5)*.16,w=.025;
        add([point(x-w,0,z),point(x+w,0,z),point(x+bend+w,h*.7,z),
          point(x-w,0,z),point(x+bend+w,h*.7,z),point(x+bend-w,h*.7,z)],dark);
        add([point(x+bend-w,h*.7,z),point(x+bend+w,h*.7,z),point(x+bend,h,z)],light);
      }else{
        const length=.07+rng()*.08;
        add([point(x-length,0,z),point(x,.006,z+.035),point(x+length,0,z),
          point(x-length,0,z),point(x+length,0,z),point(x,.006,z-.035)],leaf);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('coverHeight',new THREE.Float32BufferAttribute(height,1));
  geometry.setAttribute('coverBend',new THREE.Float32BufferAttribute(bend,1));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  geometry.computeBoundingBox();geometry.boundingBox?.expandByScalar(.15);geometry.computeBoundingSphere();if(geometry.boundingSphere)geometry.boundingSphere.radius+=.2;
  const mesh=new THREE.Mesh(geometry,material);mesh.name='forest-ground-cover';mesh.receiveShadow=true;
  return mesh;
}
