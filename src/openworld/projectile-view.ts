import * as THREE from 'three';
import type {Arrow} from './projectiles.ts';

export class ProjectileView {
 readonly root=new THREE.Group();
 private views=new Map<number,THREE.Object3D>();
 private direction=new THREE.Vector3();
 private axis=new THREE.Vector3(1,0,0);
 private rotation=new THREE.Quaternion();
 private texture:THREE.Texture|null=null;
 private time=0;

 private create(a:Arrow){
   if(a.kind==='bolt'){
     if(!this.texture){
       this.texture=new THREE.TextureLoader().load('/openworld-art/v39/spell-bolt.png');
       this.texture.colorSpace=THREE.SRGBColorSpace;
       this.texture.magFilter=this.texture.minFilter=THREE.NearestFilter;
       this.texture.generateMipmaps=false;this.texture.repeat.x=.25;
     }
     const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:this.texture,transparent:true,depthWrite:false}));
     sprite.scale.set(1.8,.9,1);
     return sprite;
   }
   const arrow=new THREE.Group();
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.7,4),new THREE.MeshBasicMaterial({color:'#b88d5b'}));
   const tip=new THREE.Mesh(new THREE.ConeGeometry(.08,.2,3),new THREE.MeshBasicMaterial({color:'#d9e1e3'}));
   shaft.rotation.z=tip.rotation.z=-Math.PI/2;tip.position.x=.43;arrow.add(shaft,tip);return arrow;
 }
 update(arrows:readonly Arrow[],camera:THREE.Camera,dt:number){
   this.time+=dt;
   const live=new Set(arrows.map(a=>a.id));
   for(const [id,view]of this.views)if(!live.has(id)){this.release(view);this.views.delete(id);}
   camera.getWorldQuaternion(this.rotation).invert();
   for(const a of arrows){
     let view=this.views.get(a.id);
     if(!view){view=this.create(a);this.root.add(view);this.views.set(a.id,view);}
     view.position.set(a.x,a.y,a.z);this.direction.set(a.vx,a.vy,a.vz).normalize();
     if(view instanceof THREE.Sprite){
       this.direction.applyQuaternion(this.rotation);
       view.material.rotation=Math.atan2(this.direction.y,this.direction.x);
     }else view.quaternion.setFromUnitVectors(this.axis,this.direction);
   }
   if(this.texture)this.texture.offset.x=Math.floor(this.time*14)%4/4;
 }
 private release(view:THREE.Object3D){
   view.traverse(o=>{
     if(o instanceof THREE.Sprite)o.material.dispose();
     else if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}
   });view.removeFromParent();
 }
 dispose(){for(const view of this.views.values())this.release(view);this.views.clear();this.texture?.dispose();this.root.removeFromParent();}
}
