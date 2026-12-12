import * as THREE from 'three';
let texture:THREE.Texture|undefined;
export function watchtowerMasonry(width:number,depth:number,height:number){
 if(!texture){texture=new THREE.TextureLoader().load('/openworld-art/landmark-25d/watchtower-stone.png?v=1');texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;}
 const material=new THREE.MeshStandardMaterial({map:texture,roughness:1,color:'#d5dfe2'}),geometry=new THREE.BoxGeometry(width,height,depth).translate(0,height/2,0),mesh=new THREE.Mesh(geometry,material);const uv=geometry.attributes.uv;for(let face=0;face<6;face++){const u=face<2?depth:width,v=face===2||face===3?depth:height;for(let i=face*4;i<face*4+4;i++)uv.setXY(i,uv.getX(i)*u/3.4,uv.getY(i)*v/3.4);}uv.needsUpdate=true;mesh.castShadow=mesh.receiveShadow=true;mesh.userData={card:true,ownedMaterial:true};return mesh;
}
