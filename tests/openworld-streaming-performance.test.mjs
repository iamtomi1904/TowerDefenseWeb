import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PropBatch} from '../src/openworld/prop-batch.ts';
import {faceInstancesToCamera} from '../src/openworld/billboard.ts';
import {Exploration} from '../src/openworld/exploration.ts';
import {mapRaster} from '../src/openworld/map-raster.ts';
import {runTerrainJob} from '../src/openworld/terrain-job.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {findRoad} from '../src/openworld/roads.ts';
import {FrameJobs} from '../src/openworld/frame-jobs.ts';
import {animateStationSprite} from '../src/openworld/station-visual.ts';
import {colliderGrid} from '../src/openworld/collider-grid.ts';

test('global species batches preserve live slots, colors and shadow sources across growth and chunk eviction',()=>{
 const geometry=new THREE.PlaneGeometry(1,2),batch=new PropBatch([{geometry,material:new THREE.MeshStandardMaterial(),billboard:true},{geometry,material:new THREE.MeshBasicMaterial(),groundShadow:true}]),references=batch.meshes,first=batch.reserve(50),m=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
 for(const i of first){batch.meshes[0].setMatrixAt(i,m.makeTranslation(i+10,0,20));batch.meshes[0].setColorAt(i,new THREE.Color('#aabb55'));}
 const extra=batch.reserve(60);assert.equal(batch.meshes,references);assert.equal(batch.meshes[1].userData.shadowSource,batch.meshes[0]);batch.meshes[0].getMatrixAt(20,m);assert.equal(m.elements[12],30);assert.equal(batch.meshes[0].count,110);const c=new THREE.Color();batch.meshes[0].getColorAt(20,c);assert.ok(Math.abs(c.r-new THREE.Color('#aabb55').r)<1e-6);
 batch.release(first);faceInstancesToCamera(batch.meshes[0],new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.6));batch.meshes[0].getMatrixAt(20,m);scale.setFromMatrixScale(m);assert.equal(scale.lengthSq(),0);
 const reused=batch.reserve(50);assert.deepEqual(new Set(reused),new Set(first));assert.equal(batch.meshes[0].count,110);assert.ok(extra.every(i=>!reused.includes(i)));batch.dispose();
});

test('releasing an old region does not stretch the active prop bound back to the origin',()=>{
 const batch=new PropBatch([{geometry:new THREE.BoxGeometry(2,4,2),material:new THREE.MeshBasicMaterial()}]);
 const old=batch.reserve(64),kept=batch.reserve(3),matrix=new THREE.Matrix4();
 for(const i of old)batch.meshes[0].setMatrixAt(i,matrix.makeTranslation(i,0,0));
 for(const i of kept)batch.meshes[0].setMatrixAt(i,matrix.makeTranslation(820+i,0,0));
 batch.release(old);
 const mesh=batch.meshes[0];
 assert.ok(mesh.boundingSphere.center.x>880);
 assert.ok(mesh.boundingSphere.radius<5);
 batch.release(kept);
 assert.equal(mesh.count,0);
 assert.deepEqual(batch.reserve(1),[0]);
 batch.dispose();
});

test('a 100,000-cell explored world rasterizes only the requested regions and preserves negative coordinates',()=>{
 const e=new Exploration();e.restore(Array.from({length:100000},(_,i)=>(i%500-250)+','+(Math.floor(i/500)-100)));assert.equal(e.cells.size,100000);
 const region=e.region(-1,-1),rgba=mapRaster(region.bits,-1,-1);assert.equal(rgba.length,64*64*4);assert.equal(rgba.filter((_,i)=>i%4===3&&rgba[i]===255).length,4096);
 const sparse=new Exploration();sparse.reveal(-1,-1,1);const r=sparse.region(-1,-1),pixels=mapRaster(r.bits,-1,-1);assert.equal(pixels.filter((_,i)=>i%4===3&&pixels[i]>0).length,1);assert.equal(pixels[(4095*4)+3],255);assert.equal(sparse.region(0,0),null);
 const copy=new Exploration();copy.restore(sparse.snapshot());const version=copy.region(-1,-1).revision;copy.reveal(-10,-1,1);assert.ok(copy.region(-1,-1).revision>version);
});

test('worker scenery survives structured clone and repeated jobs reproduce the same geometry and decoration',()=>{
 const job={key:'2,1',cx:2,cz:1,cols:4,preset:{...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},seed:42,foundations:[],rules:[]};
 const a=runTerrainJob(job),b=runTerrainJob(structuredClone(job));for(const key of ['props','shorePlants','cover','shores','leaves']){assert.ok(Array.isArray(a[key]));assert.deepEqual(a[key],b[key]);}assert.deepEqual(a.meshes.map(m=>m.attributes.position.array),b.meshes.map(m=>m.attributes.position.array));assert.deepEqual(structuredClone(a).cover,a.cover);
});

test('road search rejects corner cutting and finds a narrow bank crossing without a second whole search',()=>{
 const world={waterLevel:0,heightAt:(x,z)=>x>10&&x<18&&Math.abs(z-13)>2?-3:1},path=findRoad({x:1,z:1},{x:41,z:1},world);assert.ok(path);assert.ok(path.some(p=>p.z>=11&&p.z<=15));
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];for(let j=0;j<=8;j++){const t=j/8;assert.ok(world.heightAt(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)>=-1);}}
});

test('navigation buckets match circle intersections across negative cells and oversized obstacles',()=>{
 const obstacles=[{x:-8.2,z:.5,radius:1.8},{x:7.8,z:-7.9,radius:2.1},{x:22,z:21,radius:14},{x:0,z:0,radius:1}];
 const blocked=colliderGrid(obstacles);
 for(let x=-32;x<=42;x+=.75)for(let z=-32;z<=42;z+=.75)for(const r of [0,.3,2,9]){
  assert.equal(blocked(x,z,r),obstacles.some(c=>Math.hypot(x-c.x,z-c.z)<r+c.radius));
 }
});

test('scenery jobs respect the frame budget and cancelled work cannot commit to a departed chunk',()=>{
 const jobs=new FrameJobs(),events=[];let time=0;function* install(id){try{for(let i=0;i<4;i++){events.push(id+':'+i);time+=.8;yield;}}finally{events.push(id+':end');}}
 jobs.add('near',install('near'));jobs.add('far',install('far'));jobs.run(2,()=>time);assert.deepEqual(events,['near:0','near:1','near:2']);assert.equal(jobs.size,2);jobs.retain(new Set(['near']));assert.ok(events.includes('far:end')===false); // An unstarted generator has no allocated resources.
 jobs.run(2,()=>time);assert.equal(jobs.size,0);assert.ok(events.includes('near:end'));assert.ok(!events.some(e=>e.startsWith('far:')));
});

test('partly installed terrain is released on cancellation and only completed chunks count as ready',async()=>{
 const fs=await import('node:fs/promises'),{stripTypeScriptTypes}=await import('node:module');let source=await fs.readFile(new URL('../src/openworld/chunks.ts',import.meta.url),'utf8');source=source.replace(/from '([^']+)'/g,(_,p)=>'from '+JSON.stringify(p.startsWith('.')?new URL('../src/openworld/'+p.slice(2)+(p.endsWith('.ts')?'':'.ts'),import.meta.url).href:import.meta.resolve(p)));
 const {ChunkManager}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64')),manager=Object.create(ChunkManager.prototype),materials=Array.from({length:5},()=>new THREE.MeshBasicMaterial());Object.assign(manager,{root:new THREE.Group(),field:{preset:{forestLandscape:false,waterLevel:-10,tileSize:2}},rules:[],topMat:materials[0],sideMat:materials[1],stairMat:materials[2],coverMat:materials[3],shoreMat:materials[4],chunks:new Map(),installs:new FrameJobs(),actions:{cancel:()=>{}},colliderCache:null});
 const result={key:'0,0',meshes:[{attributes:{position:{array:new Float32Array([0,0,0,2,0,0,0,0,2]),itemSize:3}},index:null,material:0}],props:[],shores:[],leaves:[],shorePlants:[],cover:[],milliseconds:0};manager.installs.add('0,0',manager.loadChunkSteps(0,0,'0,0',result));manager.installs.run(0);assert.equal(manager.root.children.length,1);assert.equal(manager.activeChunkCount,0);const chunk=manager.chunks.get('0,0');manager.installs.cancel('0,0');manager.releaseChunk(chunk);manager.chunks.delete('0,0');assert.equal(manager.root.children.length,0);
 manager.installs.add('0,0',manager.loadChunkSteps(0,0,'0,0',result));manager.installs.run(20,()=>0);assert.equal(manager.activeChunkCount,1);manager.releaseChunk(manager.chunks.get('0,0'));materials.forEach(m=>m.dispose());
});

test('working furniture visibly animates while retaining its icon, normal map and resting appearance',()=>{
 const map=new THREE.Texture(),normalMap=new THREE.Texture(),material=new THREE.MeshStandardMaterial({map,normalMap,emissive:'#123456',emissiveIntensity:.02}),mesh=new THREE.Mesh(new THREE.PlaneGeometry(),material);mesh.scale.set(2,3,1);const base=material.emissive.clone();animateStationSprite(mesh,true,true,.2);assert.ok(material.emissiveIntensity>.1);assert.notEqual(mesh.scale.y,3);assert.equal(material.map,map);assert.equal(material.normalMap,normalMap);animateStationSprite(mesh,false,false,10);assert.deepEqual(mesh.scale.toArray(),[2,3,1]);assert.deepEqual(material.emissive,base);assert.equal(material.emissiveIntensity,.02);mesh.geometry.dispose();material.dispose();map.dispose();normalMap.dispose();
});
