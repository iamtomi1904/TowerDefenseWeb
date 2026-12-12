import * as THREE from 'three';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
let colour:THREE.Texture|undefined,normal:THREE.Texture|undefined;
/** Shared source maps live with the sprite cache, not with an individual fence cell. */
export function paintedFenceMaterial(){
 const load=(name:string,data:boolean)=>{const map=new THREE.TextureLoader().load('/openworld-art/v37/world/furn_fence'+name+'.png');map.colorSpace=data?THREE.NoColorSpace:THREE.SRGBColorSpace;map.minFilter=map.magFilter=THREE.NearestFilter;map.generateMipmaps=false;return map;};
 colour??=load('',false);normal??=load('-normal',true);
 const material=createLitSpriteMaterial(colour,normal);material.userData.spritePixelGrid=new THREE.Vector2(192,192);return material;
}
/** Crop transparent padding so adjacent painted rails meet instead of leaving artificial gaps. */
export function paintedFenceGeometry(width:number,height:number,postOnly=false){
 const geometry=new THREE.PlaneGeometry(width,height);geometry.translate(0,height/2,0);
 const uv=geometry.attributes.uv,left=21/192,right=(postOnly?43:174)/192,bottom=9/192,top=96/192;
 for(let i=0;i<uv.count;i++){uv.setXY(i,left+uv.getX(i)*(right-left),bottom+uv.getY(i)*(top-bottom));}uv.needsUpdate=true;
 return geometry;
}
