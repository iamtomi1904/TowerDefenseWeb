import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import sharp from 'sharp';
import {pixelTreeOutline,pixelTreeVolume} from '../src/openworld/pixel-tree-model.ts';
import {solidPropBatchKey,PropBatch} from '../src/openworld/prop-batch.ts';
import {naturalSceneryModel,windmillSceneryModel,buildingSceneryModel,broadleafScenery} from '../src/openworld/scenery-model.ts';
import {ORIGIN_WINDMILL_HEIGHT} from '../src/openworld/origin-village-design.ts';

for(const kind of ['nature_oak','nature_pine','nature_fruit_tree']){
 test(kind+' uses its own pixel-art silhouette and a grounded, visible 3D surface',async()=>{
  const {data,info}=await sharp(fileURLToPath(new URL('../public/openworld-art/v7/world/'+kind+'.png',import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const rows=pixelTreeOutline(data,info.width,info.height);
  const geometry=pixelTreeVolume(rows,4,4,rows.at(-1).y);
  const farGeometry=pixelTreeVolume(rows,4,4,rows.at(-1).y,'far');
  assert.ok(geometry);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  assert.ok(Math.abs(min.y)<1e-6&&max.y>2.5&&max.z-min.z>1.5);
  assert.ok(geometry.index.count/3<=300);
  assert.equal(farGeometry.index.count/3,96);
  assert.ok(farGeometry.getAttribute('treeTextureProfile'));
  const material=new THREE.MeshBasicMaterial();
  const mesh=new THREE.Mesh(geometry,material);
  for(const direction of [new THREE.Vector3(0,0,-1),new THREE.Vector3(-1,0,0),new THREE.Vector3(0,-1,0)]){
   const origin=new THREE.Vector3(0,2.5,0).addScaledVector(direction,-10);
   assert.ok(new THREE.Raycaster(origin,direction).intersectObject(mesh).length>0,kind+' has a missing outside face');
  }
  const uvs=geometry.getAttribute('uv');
  let opaque=0;
  for(let i=0;i<uvs.count;i++){
   const x=Math.floor(uvs.getX(i)*info.width),y=Math.floor((1-uvs.getY(i))*info.height);
   if(data[(y*info.width+x)*4+3]>127)opaque++;
  }
  assert.ok(opaque>uvs.count*.9,kind+' profile samples too much of the transparent background');
  geometry.dispose();farGeometry.dispose();material.dispose();
 });
}

test('a separate 3D sector keeps the shared tree model alive after its neighbor unloads',()=>{
 const geometry=new THREE.BoxGeometry(),material=new THREE.MeshLambertMaterial();
 let disposed=false;
 geometry.addEventListener('dispose',()=>disposed=true);
 const parts=[{geometry,material}];
 const a=new PropBatch(parts,16),b=new PropBatch(parts,16);
 assert.equal(solidPropBatchKey('oak',-1,2),solidPropBatchKey('oak',-3,0));
 assert.notEqual(solidPropBatchKey('oak',-1,2),solidPropBatchKey('oak',0,2));
 a.reserve(20);b.reserve(1);
 a.dispose(false);
 assert.equal(disposed,false);
 assert.equal(b.meshes[0].count,1);
 b.dispose();
 assert.equal(disposed,true);
});

test('maples and fruit trees keep a distinct trunk below their wide, solid crowns',()=>{
 for(const kind of ['nature_maple','nature_fruit_tree']){
  const {geometry,material}=naturalSceneryModel(kind,kind,6);
  const positions=geometry.getAttribute('position'),trunk=new THREE.Box3(),crown=new THREE.Box3(),point=new THREE.Vector3();
  for(let i=0;i<positions.count;i++){
   point.fromBufferAttribute(positions,i);
   if(point.y<1.2)trunk.expandByPoint(point);
   if(point.y>3)crown.expandByPoint(point);
  }
  assert.ok(crown.max.x-crown.min.x>3.5);
  assert.ok(crown.max.z-crown.min.z>1.8);
  assert.ok(trunk.max.x-trunk.min.x<2.2);
  geometry.dispose();material.dispose();
 }
});

test('painted leaves use hard-alpha pixels on angled clusters that share one mesh',async()=>{
 const {data,info}=await sharp('public/openworld-art/origin-life/world/broadleaf-canopy.png').raw().toBuffer({resolveWithObject:true});
 assert.deepEqual([info.width,info.height,info.channels],[288,384,4]);
 const clusters=Array(9).fill(0);
 for(let i=3;i<data.length;i+=4){
  assert.ok(data[i]===0||data[i]===255);
  const x=Math.floor(i/4)%info.width,y=Math.floor(i/4/info.width);
  if(y<288&&data[i])clusters[Math.floor(y/96)*3+Math.floor(x/96)]++;
 }
 assert.ok(clusters.every(pixels=>pixels>1000));
 const atlas=new THREE.Texture();
 const {geometry,material}=broadleafScenery('nature_chestnut',6,atlas);
 assert.equal(material.map,atlas);
 assert.equal(material.alphaTest,.48);
 const uv=geometry.getAttribute('uv'),positions=geometry.getAttribute('position');
 assert.ok(Array.from({length:uv.count},(_,i)=>i).some(i=>positions.getY(i)>4&&uv.getY(i)>.25&&uv.getY(i)<.5));
 assert.ok(geometry.index.count/3<400);
 geometry.dispose();material.dispose();atlas.dispose();
});

test('granite has fine texel sampling at landmark scale, and mill sails rise above the largest residence',()=>{
 const {geometry,material}=naturalSceneryModel('nature_granite','nature_granite',18);
 assert.equal(material.map.image.width,96);
 assert.equal(material.map.magFilter,THREE.NearestFilter);
 const uv=geometry.getAttribute('uv');
 // Natural boulders use the fine grain band, without the masonry joints of built ruins.
 for(let i=0;i<uv.count;i++)assert.ok(uv.getY(i)>0&&uv.getY(i)<.2);
 const mill=windmillSceneryModel(ORIGIN_WINDMILL_HEIGHT),house=buildingSceneryModel('house_stone',17);
 const rotor=mill.getObjectByName('windmill-rotor');
 assert.ok(rotor);
 for(const angle of [0,Math.PI/8,Math.PI/4]){
  rotor.rotation.z=angle;
  assert.ok(new THREE.Box3().setFromObject(mill,true).max.y>new THREE.Box3().setFromObject(house,true).max.y+2);
 }
 geometry.dispose();material.dispose();
 for(const mesh of [mill,rotor,house]){mesh.geometry.dispose();mesh.material.dispose();}
});

test('switching tree detail keeps harvested slots hidden and uses hysteresis at distance boundaries',()=>{
 const geometry=new THREE.BoxGeometry(),farGeometry=new THREE.BoxGeometry(.8,.8,.8);
 const material=new THREE.MeshLambertMaterial();
 const batch=new PropBatch([{geometry,farGeometry,material}],2);
 batch.reserve(2);
 const mesh=batch.meshes[0],placement=new THREE.Matrix4().makeTranslation(60,0,0);
 mesh.setMatrixAt(0,placement);
 mesh.setMatrixAt(1,new THREE.Matrix4().makeScale(0,0,0));
 batch.refreshBounds();
 batch.updateDetail(0,0);
 assert.equal(mesh.geometry,farGeometry);
 batch.updateDetail(21,0);
 assert.equal(mesh.geometry,farGeometry);
 batch.updateDetail(37,0);
 assert.equal(mesh.geometry,geometry);
 const value=new THREE.Matrix4();
 mesh.getMatrixAt(0,value);
 assert.deepEqual(value.elements,placement.elements);
 mesh.getMatrixAt(1,value);
 assert.equal(value.getMaxScaleOnAxis(),0);
 batch.dispose();
});
