import fs from 'node:fs/promises';
import path from 'node:path';
import {root,THREE,load} from './web-export-runtime.mjs';
const {TerrainField,buildChunkTerrainMesh}=await load('terrain');
const preset=JSON.parse(await fs.readFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/terrain-config.json'),'utf8')).preset;
const sets=[];
for(const seed of [20261125,42]){
 const field=new TerrainField(preset,seed),cells=[[0,0],[12,-9]];
 let found=false;for(let z=-60;z<=60&&!found;z++)for(let x=-60;x<=60&&!found;x++)if(field.stairAtGrid(x,z)){cells.push([Math.floor(x/14),Math.floor(z/14)]);found=true;}
 for(const [cx,cz]of cells){
  const top=new THREE.MeshStandardMaterial(),side=new THREE.MeshStandardMaterial(),stone=new THREE.MeshStandardMaterial();
  const group=buildChunkTerrainMesh(field,cx,cz,14,top,side,stone),vertices=[];group.updateMatrixWorld(true);
  group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.attributes,p=a.position,mode=o.material===top?1:o.material===side?0:2;
   for(let instance=0;instance<(o.isInstancedMesh?o.count:1);instance++){
    const matrix=new THREE.Matrix4();if(o.isInstancedMesh)o.getMatrixAt(instance,matrix);matrix.premultiply(o.matrixWorld);const normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix);
    for(let i=0;i<p.count;i++){
     const position=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix),normal=new THREE.Vector3().fromBufferAttribute(a.normal,i).applyMatrix3(normalMatrix).normalize();
     const uv=new THREE.Vector2().fromBufferAttribute(mode===1?a.surfaceUV:a.uv,i),color=new THREE.Color().fromBufferAttribute(a.color,i);
     vertices.push({position,normal,uv,color:{r:color.r,g:color.g,b:color.b,a:1},mode,depth:a.cliffDepth?.getX(i)??0});
    }
   }
  });
  sets.push({seed,cx,cz,vertices});console.log('SOURCE_TERRAIN_SURFACE',seed,cx,cz,vertices.length);
 }
}
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/terrain-surfaces.json'),JSON.stringify({sets}));
