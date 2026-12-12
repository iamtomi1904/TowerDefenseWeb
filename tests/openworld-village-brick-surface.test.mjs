import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {villageLotPaving} from '../src/openworld/village-street-view.ts';
import {villageBuilding,villageRoadTiles} from '../src/openworld/village-layout.ts';
import {villageFloraPlan} from '../src/openworld/village-flora.ts';

test('civic courtyard paving stays within its authored parcel and off village roads',()=>{
 const roads=new Set(villageRoadTiles().map(p=>p.x+','+p.z));
 for(const [kind,count]of [['barracks',168],['dining_hall',120]]){
  const {tiles}=villageBuilding(kind),cells=villageLotPaving(tiles,(x,z)=>({x,y:0,z}));assert.equal(cells.length,count);
  for(const p of cells){assert.ok(p.x-.5>=tiles[0]*2&&p.x+.5<=(tiles[2]+1)*2&&p.z-.5>=tiles[1]*2&&p.z+.5<=(tiles[3]+1)*2);assert.equal(roads.has(Math.floor(p.x/2)+','+Math.floor(p.z/2)),false,kind+' paints over road');}
 }
});
import {villageBrickTexture,villageBrickEdgeDistance,VILLAGE_BRICK_TILE_UNITS,VILLAGE_BRICK_BORDER_UNITS,buildVillageStreetPavers} from '../src/openworld/village-street-view.ts';

test('one complete two-unit terrain tile contains four staggered courses and two bricks across',()=>{
 const texture=villageBrickTexture(),{width,height,data}=texture.image;assert.equal(width,32);assert.equal(height,32);assert.equal(VILLAGE_BRICK_TILE_UNITS,2);assert.equal(texture.magFilter,THREE.NearestFilter);assert.equal(texture.wrapS,THREE.RepeatWrapping);
 const mortar=(x,y)=>{const i=(y*32+x)*4;return data[i]===168&&data[i+1]===129&&data[i+2]===79;};
 assert.deepEqual(Array.from({length:32},(_,y)=>y).filter(y=>mortar(5,y)),[0,8,16,24]);assert.deepEqual(Array.from({length:32},(_,x)=>x).filter(x=>mortar(x,2)),[0,16]);assert.deepEqual(Array.from({length:32},(_,x)=>x).filter(x=>mortar(x,10)),[8,24]);texture.dispose();
});

test('brick surface fills its authored ground rectangles without half-unit shifts or unit seams',()=>{
 const origin={x:-80,z:0},at=(x,z)=>({x:x-80,y:1.73,z}),group=buildVillageStreetPavers([at(18,0)],42,origin,at),stone=group.children[0],brick=group.children[1],m=new THREE.Matrix4(),p=new THREE.Vector3();
 assert.equal(brick.count,1024+132);brick.geometry.computeBoundingBox();assert.ok(Math.abs(brick.geometry.boundingBox.max.x-brick.geometry.boundingBox.min.x-1)<1e-6);
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(let i=0;i<brick.count;i++){brick.getMatrixAt(i,m);p.setFromMatrixPosition(m);if(p.x-origin.x>=20)continue;minX=Math.min(minX,p.x-.5);maxX=Math.max(maxX,p.x+.5);minZ=Math.min(minZ,p.z-.5);maxZ=Math.max(maxZ,p.z+.5);}
 assert.deepEqual([minX,maxX,minZ,maxZ],[-96,-64,-16,16]);stone.getMatrixAt(0,m);p.setFromMatrixPosition(m);assert.equal(p.x,-61.5);assert.equal(p.z,.5);assert.equal(brick.material.userData.brickTileUnits,2);
 group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const texture of o.material.userData.ownedFenceTextures??[])texture.dispose();o.material.dispose();}});
});

test('dark outside course runs only around each civic rectangle, never around each unit cell',()=>{
 assert.equal(VILLAGE_BRICK_BORDER_UNITS,.5);
 for(const [x,z]of [[-15.75,0],[15.75,0],[0,-15.75],[0,15.75],[34.25,45],[39.75,45],[37,34.25],[37,55.75]])assert.ok(villageBrickEdgeDistance(x,z)<VILLAGE_BRICK_BORDER_UNITS);
 for(const [x,z]of [[0,0],[1,1],[-10,-10],[37,45]])assert.ok(villageBrickEdgeDistance(x,z)>VILLAGE_BRICK_BORDER_UNITS);
 assert.equal(villageBrickEdgeDistance(20,20),Infinity);
});
test('plaza trees have real planting wells with no brick beneath their trunks',()=>{
 const origin={x:-80,z:0},at=(x,z)=>({x:x-80,y:1.73,z}),trees=villageFloraPlan().trees.filter(t=>t.zone==='plaza'),root=buildVillageStreetPavers([],42,origin,at,trees),brick=root.children[1],m=new THREE.Matrix4(),p=new THREE.Vector3();
 assert.equal(root.userData.treePitCount,6);assert.equal(brick.count,1024+132-6*4);
 for(let i=0;i<brick.count;i++){brick.getMatrixAt(i,m);p.setFromMatrixPosition(m);for(const t of trees)assert.ok(Math.abs(p.x-origin.x-t.x)>=1||Math.abs(p.z-t.z)>=1,'brick under tree');}
 const soil=root.getObjectByName('village-tree-soil'),rim=root.getObjectByName('village-tree-pit-borders');assert.equal(soil.count,6);assert.equal(rim.count,24);
 soil.getMatrixAt(0,m);p.setFromMatrixPosition(m);assert.ok(Math.abs(p.x-origin.x-trees[0].x)<1e-5);assert.ok(Math.abs(p.z-trees[0].z)<1e-5);
 root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const t of o.material.userData.ownedFenceTextures??[])t.dispose();o.material.dispose();}});
});
