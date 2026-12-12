import * as THREE from 'three';
import {buildPavers} from './base-dressing-view.ts';
import type {TileRect} from './village-layout.ts';
type PavingPoint={x:number;y:number;z:number};
export const villageTreePitContains=(x:number,z:number,tree:{x:number;z:number})=>Math.abs(x-tree.x)<1&&Math.abs(z-tree.z)<1;
/** Square planting wells occupy one terrain cell; pavement never runs under a trunk. */
function buildTreePits(trees:readonly PavingPoint[]){
 const root=new THREE.Group(),pixels=new Uint8Array(32*32*4);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const n=(Math.imul(x+7,73)^Math.imul(y+3,157))>>>0,c=n%13===0?[128,107,65]:n%4===0?[93,77,48]:[108,88,53];pixels.set([...c,255],(y*32+x)*4);}
 const map=new THREE.DataTexture(pixels,32,32);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=map.minFilter=THREE.NearestFilter;map.needsUpdate=true;
 const soilMaterial=new THREE.MeshStandardMaterial({map,roughness:1});soilMaterial.userData.ownedFenceTextures=[map];
 const soil=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),soilMaterial,trees.length),rim=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:'#969780',roughness:1}),trees.length*4),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
 const flat=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
 trees.forEach((p,i)=>{matrix.compose(new THREE.Vector3(p.x,p.y+.022,p.z),flat,scale.set(1,1,1));soil.setMatrixAt(i,matrix);for(let side=0;side<4;side++){const alongX=side<2,sign=side%2?1:-1;matrix.compose(new THREE.Vector3(p.x+(alongX?0:sign*.94),p.y+.065,p.z+(alongX?sign*.94:0)),q,scale.set(alongX?2:.12,.13,alongX?.12:1.76));rim.setMatrixAt(i*4+side,matrix);}});
 soil.name='village-tree-soil';rim.name='village-tree-pit-borders';soil.receiveShadow=rim.receiveShadow=true;root.add(soil,rim);return root;
}
/** Unit pavers cover exactly the authored parcel, never an old circular activity radius. */
export function villageLotPaving([x0,z0,x1,z1]:TileRect,at:(x:number,z:number)=>PavingPoint){
 const cells:PavingPoint[]=[];
 for(let x=x0*2+.5;x<(x1+1)*2;x++)for(let z=z0*2+.5;z<(z1+1)*2;z++)cells.push(at(x,z));
 return cells;
}
export const VILLAGE_BRICK_TILE_UNITS=2;
export const VILLAGE_BRICK_BORDER_UNITS=.5;
/** Four staggered courses, two bricks across, for one complete 2×2 terrain tile. */
export function villageBrickTexture(){
 const size=32,data=new Uint8Array(size*size*4),tones=[[201,166,107],[193,154,92],[209,176,122]],mortar=[168,129,79];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const row=Math.floor(y/8),along=(x+(row%2)*8)%32,join=y%8===0||along%16===0,color=join?mortar:tones[(row+Math.floor(along/16))%3];data.set([...color,255],(y*size+x)*4);
 }
 const texture=new THREE.DataTexture(data,size,size);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=false;texture.needsUpdate=true;return texture;
}
/** A dark outside course belongs to each civic rectangle, not to every unit paver. */
export function villageBrickEdgeDistance(x:number,z:number){
 for(const [x0,z0,x1,z1]of [[-16,-16,16,16],[34,34,40,56]])if(x>=x0&&x<=x1&&z>=z0&&z<=z1)return Math.min(x-x0,x1-x,z-z0,z1-z);
 return Infinity;
}
function worldBrickMaterial(material:THREE.MeshStandardMaterial,origin:{x:number;z:number}){
 const map=villageBrickTexture();material.map=map;material.userData.ownedFenceTextures=[map];material.userData.brickTileUnits=VILLAGE_BRICK_TILE_UNITS;
 material.onBeforeCompile=shader=>{
  shader.uniforms.villageBrickOrigin={value:new THREE.Vector2(origin.x,origin.z)};shader.uniforms.villageBrickTileUnits={value:VILLAGE_BRICK_TILE_UNITS};shader.uniforms.villageBrickBorderUnits={value:VILLAGE_BRICK_BORDER_UNITS};
  shader.vertexShader='varying vec2 villageBrickPosition;uniform vec2 villageBrickOrigin;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 villagePaver=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
    villagePaver=instanceMatrix*villagePaver;
   #endif
   villageBrickPosition=(modelMatrix*villagePaver).xz-villageBrickOrigin;
  `);
  shader.fragmentShader='varying vec2 villageBrickPosition;uniform float villageBrickTileUnits;uniform float villageBrickBorderUnits;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
   diffuseColor*=texture2D(map,villageBrickPosition/villageBrickTileUnits);
   vec2 brickP=villageBrickPosition;
   vec4 brickRect=brickP.x<20.0?vec4(-16.0,-16.0,16.0,16.0):vec4(34.0,34.0,40.0,56.0);
   float brickEdge=min(min(brickP.x-brickRect.x,brickRect.z-brickP.x),min(brickP.y-brickRect.y,brickRect.w-brickP.y));
   diffuseColor.rgb*=brickEdge<villageBrickBorderUnits?.72:1.0;
  #endif`);
 };material.customProgramCacheKey=()=> 'village-world-brick-2-unit-border-v1';
}
/** Solid fixtures block walking, not the finished paving beneath their footprints. */
export function completeVillageCivicPaving(cells:readonly PavingPoint[],at:(x:number,z:number)=>PavingPoint){
 const result=new Map(cells.map(p=>[p.x+','+p.z,p]));
 for(const [x0,z0,x1,z1]of [[-16,-16,16,16],[34,34,40,56]])for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++){const p=at(x,z);result.set(p.x+','+p.z,p);}
 return [...result.values()];
}
/** Two batched surfaces: brick plaza/market forecourt and pale stone avenues. */
export function buildVillageStreetPavers(cells:readonly PavingPoint[],seed:number,origin:{x:number;z:number},at:(x:number,z:number)=>PavingPoint,trees:readonly {x:number;z:number}[]=[]){
 const root=new THREE.Group(),brick:typeof cells[number][]=[],stone:typeof cells[number][]=[];
 const paving=completeVillageCivicPaving(cells,at),pits=trees.filter(t=>paving.some(p=>villageTreePitContains(p.x-origin.x+.5,p.z-origin.z+.5,t)));
 for(const p of paving){const x=p.x-origin.x,z=p.z-origin.z;if(pits.some(t=>villageTreePitContains(x+.5,z+.5,t)))continue;((x>=-16&&x<16&&z>=-16&&z<16)||(x>=34&&x<40&&z>=34&&z<56)?brick:stone).push(p);}
 // Street data are unit-cell north-west corners; visible paving sits at cell centers.
 const centered=(points:readonly PavingPoint[])=>points.map(p=>({...p,x:p.x+.5,z:p.z+.5}));
 root.add(buildPavers(centered(stone),seed,1,true));
 const pavement=buildPavers(centered(brick),seed,1,true),color=new THREE.Color();
 for(let i=0;i<brick.length;i++)pavement.setColorAt(i,color.set('#ffffff'));
 // No extra unit-sized seams through the middle of alternate staggered bricks.
 pavement.geometry.scale(1/.96,1,1/.96);worldBrickMaterial(pavement.material,origin);
 if(pavement.instanceColor)pavement.instanceColor.needsUpdate=true;root.add(pavement);if(pits.length)root.add(buildTreePits(pits.map(t=>at(t.x,t.z))));root.userData.treePitCount=pits.length;return root;
}
