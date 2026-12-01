import {linkInstancedShadow,syncInstancedShadowBounds} from './instanced-shadows.ts';
import {changedInstance} from './instance-upload.ts';
import * as THREE from 'three';
import {SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
interface Part{geometry:THREE.BufferGeometry;material:THREE.Material;billboard?:boolean;groundShadow?:boolean;isOutline?:boolean}
/** Stable slots let streamed chunks share one draw per species without changing harvest IDs. */
export class PropBatch {
 readonly root=new THREE.Group();readonly meshes:THREE.InstancedMesh[]=[];
 private capacity=64;private next=0;private free:number[]=[];private live=new Set<number>();private parts:Part[];
 constructor(parts:Part[]){this.parts=parts;this.grow(64);}
 private grow(capacity:number){const old=[...this.meshes];this.capacity=capacity;let source:THREE.InstancedMesh|undefined;
  for(let i=0;i<this.parts.length;i++){const part=this.parts[i],before=old[i],mesh=new THREE.InstancedMesh(part.geometry,part.material,capacity);mesh.count=this.next;mesh.userData=before?{...before.userData}:{};mesh.userData.billboard=!!part.billboard;
   if(part.billboard){mesh.layers.set(SPRITE_LIGHT_LAYER);source=mesh;}if(part.groundShadow&&source){mesh.userData.shadowSource=source;linkInstancedShadow(mesh,source);}
   mesh.castShadow=!part.isOutline&&!part.billboard&&!part.groundShadow;mesh.receiveShadow=!part.isOutline&&!part.groundShadow;
   if(before){mesh.instanceMatrix.array.set(before.instanceMatrix.array);if(before.instanceColor){mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);mesh.instanceColor.array.set(before.instanceColor.array);}before.removeFromParent();before.dispose();}
   mesh.userData.shadowState=undefined;mesh.instanceMatrix.needsUpdate=true;this.meshes[i]=mesh;this.root.add(mesh);
  }
 }
 reserve(count:number){const slots:number[]=[];for(let i=0;i<count;i++){const slot=this.free.pop()??this.next++;this.live.add(slot);slots.push(slot);}if(this.next>this.capacity)this.grow(2**Math.ceil(Math.log2(this.next)));for(const mesh of this.meshes)mesh.count=this.next;return slots;}
 release(slots:readonly number[]){const zero=new THREE.Matrix4().makeScale(0,0,0);for(const slot of slots){if(!this.live.delete(slot))continue;this.free.push(slot);for(const mesh of this.meshes){mesh.setMatrixAt(slot,zero);changedInstance(mesh,slot);}}this.refreshBounds();}
 refreshBounds(){for(const mesh of this.meshes){const source=mesh.userData.shadowSource;if(source)syncInstancedShadowBounds(mesh,source);else mesh.computeBoundingSphere();}}
 dispose(){const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();for(const m of this.meshes){m.dispose();geometries.add(m.geometry);for(const mat of Array.isArray(m.material)?m.material:[m.material])if(!mat.userData.shared)materials.add(mat);}for(const g of geometries)g.dispose();for(const m of materials)m.dispose();this.root.removeFromParent();this.root.clear();}
}
