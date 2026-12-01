import * as THREE from 'three';
import {createRng} from './noise.ts';
import type {TerrainField} from './terrain.ts';

export interface WaterLeaf {x:number;z:number;size:number;angle:number}
/** Cosmetic floating leaves: shallow quiet banks only, never collectible TNTN. */
export function waterLeaves(field:TerrainField,cx:number,cz:number,cols:number):WaterLeaf[]{
  if(!field.preset.forestLandscape)return [];
  const leaves:WaterLeaf[]=[];
  for(let z=cz*cols;z<(cz+1)*cols;z++)for(let x=cx*cols;x<(cx+1)*cols;x++){
    const rng=createRng(field.seed^Math.imul(x,91771)^Math.imul(z,67783)^0x713ca);
    const wx=(x+.25+rng()*.5)*field.preset.tileSize,wz=(z+.25+rng()*.5)*field.preset.tileSize;
    const depth=field.waterDepthAt(wx,wz),channel=field.watercourseAt(wx,wz);
    if(depth<.2||depth>.95||channel.distance<channel.width*.55||rng()>.22)continue;
    leaves.push({x:wx,z:wz,size:.75+rng()*.5,angle:rng()*Math.PI*2});
    if(leaves.length>=12)return leaves;
  }
  return leaves;
}

export function buildWaterGarden(leaves:readonly WaterLeaf[],level:number):THREE.Mesh{
  const positions:number[]=[],colors:number[]=[];
  const shades=['#276d4a','#62af43','#8bc65a'].map(c=>new THREE.Color(c));
  for(const leaf of leaves)for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){
    if(x*x+z*z>11||(x>=1&&z<=-1&&x+z>=0))continue;
    const edge=x*x+z*z>5,shade=shades[edge?0:x+z<-1?2:1];
    const point=(a:number,b:number)=>[leaf.x+(a*Math.cos(leaf.angle)-b*Math.sin(leaf.angle))*.105*leaf.size,level+.065,leaf.z+(a*Math.sin(leaf.angle)+b*Math.cos(leaf.angle))*.105*leaf.size];
    for(const [a,b] of [[x,z],[x,z+1],[x+1,z+1],[x,z],[x+1,z+1],[x+1,z]]){positions.push(...point(a,b));colors.push(shade.r,shade.g,shade.b);}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
  mesh.name='cosmetic-water-lilies';mesh.layers.set(1);return mesh;
}
