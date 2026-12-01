import type * as THREE from 'three';
/** Mark only edited slots for GPU upload; Three merges contiguous ranges before drawing. */
export function changedInstance(mesh:THREE.InstancedMesh,slot:number,color=false){
 mesh.instanceMatrix.addUpdateRange(slot*16,16);mesh.instanceMatrix.needsUpdate=true;
 if(color&&mesh.instanceColor){mesh.instanceColor.addUpdateRange(slot*3,3);mesh.instanceColor.needsUpdate=true;}
}
