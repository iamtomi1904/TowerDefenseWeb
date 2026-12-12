import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {councilBalustrade} from '../src/openworld/balustrade-fence.ts';
import {villageFloraPlan,villageMapleScale} from '../src/openworld/village-flora.ts';

test('council opening clears a normal character across all eight units, including the boundary lanes',()=>{
 const at=(x,z)=>({x,y:0,z}),fence=councilBalustrade(at),radius=.48;
 assert.equal(fence.mesh.userData.panelCount,30);
 for(let step=0;step<=176;step++){const x=-4+radius+step*.04;for(const z of [-18,-17.5,-17,-16.5,-16])assert.ok(fence.colliders.every(c=>Math.hypot(c.x-x,c.z-z)>c.radius+radius),`blocked at ${x},${z}`);}
 assert.ok(fence.colliders.some(c=>Math.hypot(c.x-4.5,c.z+17)<c.radius+radius),'post itself must remain solid');
 const posts=fence.mesh.children[1];posts.geometry.computeBoundingBox();const matrix=new THREE.Matrix4(),box=new THREE.Box3();
 for(const index of [4,5]){posts.getMatrixAt(index,matrix);box.copy(posts.geometry.boundingBox).applyMatrix4(matrix);assert.ok(index===4?box.max.x<=-4:box.min.x>=4,'cap intrudes into the open tile span');}
 const panels=fence.mesh.children[0];panels.geometry.computeBoundingBox();for(let i=0;i<panels.count;i++){panels.getMatrixAt(i,matrix);const point=new THREE.Vector3().setFromMatrixPosition(matrix);if(Math.abs(point.z+17)>.01)continue;box.copy(panels.geometry.boundingBox).applyMatrix4(matrix);assert.ok(box.max.x<=-4||box.min.x>=4,'panel lip intrudes into opening');}
});

test('maple variants are deterministic per tile/seed and never enlarge the authored footprint',()=>{
 const trees=villageFloraPlan().trees,variants=new Set();let differentSeed=0;
 for(const p of trees){const scale=villageMapleScale(p.x,p.z,20261125);assert.deepEqual(scale,villageMapleScale(p.x,p.z,20261125));assert.equal(scale[0],scale[2]);assert.ok(scale.every(n=>n>=.94&&n<=1));variants.add(scale.join(','));if(scale!==villageMapleScale(p.x,p.z,42))differentSeed++;}
 assert.equal(variants.size,2);assert.ok(differentSeed>0&&differentSeed<trees.length);
});
