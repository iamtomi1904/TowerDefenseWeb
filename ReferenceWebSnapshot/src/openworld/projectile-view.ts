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
 private readonly shaftGeometry=new THREE.CylinderGeometry(.025,.025,.7,4);
 private readonly tipGeometry=new THREE.ConeGeometry(.08,.2,3);
 private readonly shaftMaterial=new THREE.MeshBasicMaterial({color:'#b88d5b'});
 private readonly tipMaterial=new THREE.MeshBasicMaterial({color:'#d9e1e3'});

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
   const shaft=new THREE.Mesh(this.shaftGeometry,this.shaftMaterial);
   const tip=new THREE.Mesh(this.tipGeometry,this.tipMaterial);
   shaft.rotation.z=tip.rotation.z=-Math.PI/2;tip.position.x=.43;arrow.add(shaft,tip);return arrow;
 }
 update(arrows:readonly Arrow[],camera:THREE.Camera,dt:number){
   this.time+=dt;
   if(!arrows.length&&!this.views.size)return;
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
   if(view instanceof THREE.Sprite)view.material.dispose();
   view.removeFromParent();
 }
 dispose(){for(const view of this.views.values())this.release(view);this.views.clear();this.shaftGeometry.dispose();this.tipGeometry.dispose();this.shaftMaterial.dispose();this.tipMaterial.dispose();this.texture?.dispose();this.root.removeFromParent();}
}
