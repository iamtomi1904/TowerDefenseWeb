import * as THREE from 'three';
import {redrawnProp} from './sprite-assets.ts';
import {PUBLIC_BUILDING_ART} from './public-building-art.ts';
import {houseExteriorWidth} from './building-architecture.ts';
import {createLitSpriteMaterial} from './sprite-lighting.ts';
import {attachGroundedBuilding,updateGroundedBuilding} from './building-ground-projection.ts';

/** Shared runtime sprites at actual world sizes; preview never reads or writes a save. */
export class HouseReview {
 readonly root=new THREE.Group();private meshes:THREE.Mesh[]=[];private rotation=0;
 private definitions=[{id:'house_hut',size:houseExteriorWidth(1),offset:-16,depth:-12},{id:'house_cabin',size:houseExteriorWidth(2),offset:0,depth:-12},{id:'village_resident_house',size:10,offset:16,depth:-12},{id:'house_stone_house',size:houseExteriorWidth(3),offset:-10,depth:13},{id:'house_manor_house',size:houseExteriorWidth(4),offset:10,depth:13}];
 constructor(){const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({color:'#8a9572',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.06;this.root.add(floor);this.refresh();}
 turn(){this.rotation=(this.rotation+1)%4;this.refresh();return this.rotation;}
 private refresh(){for(const m of this.meshes){this.root.remove(m);m.geometry.dispose();(m.material as THREE.Material).dispose();}this.meshes=[];
  for(const d of this.definitions){const art=redrawnProp(d.id,this.rotation),meta=PUBLIC_BUILDING_ART[d.id];if(!art||!meta)continue;const height=d.size*meta.height/meta.width,geometry=new THREE.PlaneGeometry(d.size,height);geometry.translate(0,(meta.foot-.5)*height,0);const material=createLitSpriteMaterial(art.map,art.normalMap);material.userData.spritePixelGrid=new THREE.Vector2(meta.width,meta.height);const mesh=new THREE.Mesh(geometry,material);mesh.layers.set(1);mesh.position.set(d.offset+d.depth,0,-d.offset+d.depth);attachGroundedBuilding(mesh,d.id,d.size,this.rotation,{width:d.size,depth:d.id==='village_resident_house'?8:d.size*.7});this.root.add(mesh);this.meshes.push(mesh);}
 }
 update(camera:THREE.Camera){for(const m of this.meshes)if(!updateGroundedBuilding(m,camera))camera.getWorldQuaternion(m.quaternion);}
}
