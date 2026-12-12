import * as THREE from 'three';
import {buildingSignPixels,BUILDING_SIGN_LABELS,type BuildingSignKind} from './building-sign-design.ts';
/** A small painted hanging sign, parented to the building's existing billboard. */
export function attachBuildingSign(parent:THREE.Object3D,kind:BuildingSignKind,extent:number,rotation=0){
 if(parent.userData.buildingSign)return;
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=68;
 const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;
 for(const p of buildingSignPixels(kind)){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.w,p.h);}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;
 const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.5,depthWrite:true,toneMapped:false});material.userData.ownedFenceTextures=[texture];
 const width=Math.min(1.8,Math.max(1.15,extent*.14)),mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*68/64),material);
 // Rear views have the side-mounted bracket on the opposite side, not floating above the roof.
 mesh.position.set((rotation%4<2?-1:1)*extent*.2,Math.max(1.5,extent*.23),.06);mesh.layers.set(1);mesh.name='building-sign:'+kind;
 mesh.userData.label=BUILDING_SIGN_LABELS[kind];parent.userData.buildingSign=kind;parent.add(mesh);
}
