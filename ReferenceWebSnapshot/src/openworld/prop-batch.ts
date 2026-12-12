import {linkInstancedShadow,syncInstancedShadowBounds} from './instanced-shadows.ts';
import {changedInstance} from './instance-upload.ts';
import * as THREE from 'three';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
export interface PropPart{geometry:THREE.BufferGeometry;farGeometry?:THREE.BufferGeometry;material:THREE.Material;billboard?:boolean;groundShadow?:boolean;isOutline?:boolean}
/** Group solid props into 3×3 chunks so the main and shadow passes can cull them independently. */
export function solidPropBatchKey(kind:string,cx:number,cz:number){
 return kind+':'+Math.floor(cx/3)+','+Math.floor(cz/3);
}
export function disposePropParts(parts:readonly PropPart[]){
 const geometries=new Set(parts.flatMap(part=>part.farGeometry?[part.geometry,part.farGeometry]:[part.geometry]));
 const materials=new Set(parts.map(part=>part.material));
 for(const geometry of geometries)geometry.dispose();
 for(const material of materials)if(!material.userData.shared)material.dispose();
}
/** Stable slots let streamed chunks share one draw per species without changing harvest IDs. */
export class PropBatch {
 readonly root=new THREE.Group();readonly meshes:THREE.InstancedMesh[]=[];
 private capacity=64;private next=0;private free:number[]=[];private live=new Set<number>();private parts:PropPart[];
 private readonly detailPart:number;
 private distant=false;
 constructor(parts:PropPart[],initialCapacity=64){this.parts=parts;this.detailPart=parts.findIndex(part=>part.farGeometry);this.grow(initialCapacity);}
 get empty(){return this.live.size===0;}
 private grow(capacity:number){const old=[...this.meshes];this.capacity=capacity;let source:THREE.InstancedMesh|undefined;
  for(let i=0;i<this.parts.length;i++){const part=this.parts[i],before=old[i],mesh=new THREE.InstancedMesh(this.distant?(part.farGeometry??part.geometry):part.geometry,part.material,capacity);mesh.count=this.next;mesh.userData=before?{...before.userData}:{};mesh.userData.billboard=!!part.billboard;
   if(part.billboard){mesh.layers.set(SPRITE_LIGHT_LAYER);source=mesh;}if(part.groundShadow&&source){mesh.userData.shadowSource=source;linkInstancedShadow(mesh,source);}
   mesh.castShadow=!part.isOutline&&!part.billboard&&!part.groundShadow;mesh.receiveShadow=!part.isOutline&&!part.groundShadow;
   if(before){mesh.instanceMatrix.array.set(before.instanceMatrix.array);if(before.instanceColor){mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);mesh.instanceColor.array.set(before.instanceColor.array);}before.removeFromParent();before.dispose();}
   mesh.userData.shadowState=undefined;mesh.userData.batchBounds=true;mesh.instanceMatrix.needsUpdate=true;this.meshes[i]=mesh;this.root.add(mesh);
  }
 }
 reserve(count:number){const slots:number[]=[];for(let i=0;i<count;i++){const slot=this.free.pop()??this.next++;this.live.add(slot);slots.push(slot);}if(this.next>this.capacity)this.grow(2**Math.ceil(Math.log2(this.next)));for(const mesh of this.meshes)mesh.count=this.next;return slots;}
 release(slots:readonly number[], refresh=true){
  const zero=new THREE.Matrix4().makeScale(0,0,0);
  for(const slot of slots){
   if(!this.live.delete(slot))continue;
   this.free.push(slot);
   for(const mesh of this.meshes){
    if(mesh.userData.shadowSource)continue;
    mesh.setMatrixAt(slot,zero);
    changedInstance(mesh,slot);
   }
  }
  const previous=this.next;
  while(this.next>0&&!this.live.has(this.next-1))this.next--;
  if(previous!==this.next){
   this.free=this.free.filter(slot=>slot<this.next);
   for(const mesh of this.meshes)mesh.count=this.next;
  }
  if(refresh)this.refreshBounds();
 }
 refreshBounds(){
  const matrix=new THREE.Matrix4(),bounds=new THREE.Sphere(),part=new THREE.Sphere();
  const anchor=new THREE.Vector3();
  for(const [index,mesh] of this.meshes.entries()){
   const source=mesh.userData.shadowSource;
   if(source){syncInstancedShadowBounds(mesh,source);continue;}
   const {geometry,farGeometry}=this.parts[index];
   if(!geometry.boundingSphere)geometry.computeBoundingSphere();
   const shape=geometry.boundingSphere!.clone();
   if(farGeometry){
    if(!farGeometry.boundingSphere)farGeometry.computeBoundingSphere();
    shape.union(farGeometry.boundingSphere!);
   }
   bounds.makeEmpty();
   let maxCardRadius=0;
   for(const slot of this.live){
    mesh.getMatrixAt(slot,matrix);
    const scale=matrix.getMaxScaleOnAxis();
    if(scale===0)continue;
    // Card bounds use the anchor so they remain valid as the camera rotates.
    if(mesh.userData.billboard){
     part.set(anchor.setFromMatrixPosition(matrix),(shape.center.length()+shape.radius)*scale);
     maxCardRadius=Math.max(maxCardRadius,part.radius);
    }
    else part.copy(shape).applyMatrix4(matrix);
    bounds.union(part);
   }
   mesh.boundingSphere??=new THREE.Sphere();
   mesh.boundingSphere.copy(bounds);
   if(mesh.userData.billboard)mesh.userData.maxCardRadius=maxCardRadius;
  }
 }
 updateDetail(x:number,z:number){
  if(this.detailPart<0)return;
  const bounds=this.meshes[this.detailPart].boundingSphere;
  if(!bounds||bounds.isEmpty())return;
  const distance=Math.hypot(x-bounds.center.x,z-bounds.center.z)-bounds.radius;
  const distant=this.distant?distance>32:distance>44;
  if(this.distant===distant)return;
  this.distant=distant;
  for(const [index,part] of this.parts.entries())if(part.farGeometry){
   this.meshes[index].geometry=distant?part.farGeometry:part.geometry;
  }
 }
 dispose(disposeParts=true){
  for(const mesh of this.meshes)mesh.dispose();
  if(disposeParts)disposePropParts(this.parts);
  this.root.removeFromParent();
  this.root.clear();
 }
}
