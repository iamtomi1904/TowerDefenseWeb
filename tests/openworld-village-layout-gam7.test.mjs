import test from 'node:test';
import assert from 'node:assert/strict';
import {BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS,BEN_LAU_GATES,BEN_LAU_FOUNTAIN,BEN_LAU_STATUES,BEN_LAU_BENCHES,villageDecorFootprints,villageRoadTiles,tileRectCenter} from '../src/openworld/village-layout.ts';
import {buildVillageWall} from '../src/openworld/village-wall.ts';
import {councilBalustrade} from '../src/openworld/balustrade-fence.ts';
import {buildVillageCurbs} from '../src/openworld/village-curb.ts';
import {villageFloraPlan} from '../src/openworld/village-flora.ts';
import {VILLAGE_LAMP_PLAN} from '../src/openworld/village-decor.ts';
import {architectureBodyColliders} from '../src/openworld/architecture-colliders.ts';
import {connectVillageStreets,originVillageStreetPlan,checkVillageStreetAccess} from '../src/openworld/village-streets.ts';
import {colliderGrid} from '../src/openworld/collider-grid.ts';
import {buildVillageSculptures,villageWellModel,buildVillageWells} from '../src/openworld/village-sculpture.ts';
import {completeVillageCivicPaving} from '../src/openworld/village-street-view.ts';
const at=(x,z)=>({x,y:0,z});
test('GAM-7 buildings, house lots and road tiles never overlap',()=>{
 const roads=new Set(villageRoadTiles().map(p=>p.x+','+p.z)),occupied=new Set();
 assert.equal(roads.size,903);assert.deepEqual(BEN_LAU_FOUNTAIN,{x:0,z:0});
 for(const lot of [...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS]){assert.deepEqual({x:lot.x,z:lot.z},tileRectCenter(lot.tiles));const [x,z,X,Z]=lot.tiles;for(let a=x;a<=X;a++)for(let b=z;b<=Z;b++){const k=a+','+b;assert.ok(!occupied.has(k),'overlap '+k);assert.ok(!roads.has(k),'road obstruction '+k);occupied.add(k);}}
});
test('all four gates have an unobstructed eight-unit opening through the masonry',()=>{
 const wall=buildVillageWall(at);assert.equal(wall.root.userData.wallPanels,176);assert.equal(wall.root.userData.towers,12);
 for(const gate of BEN_LAU_GATES)for(let side=-3;side<=3;side++)for(let through=-3;through<=3;through++){const x=gate.x+(gate.x?through:side),z=gate.z+(gate.z?through:side);assert.ok(wall.colliders.every(c=>Math.hypot(c.x-x,c.z-z)>c.radius+.35));}
});
test('council stone balustrade has thirty panels and a real four-tile gate',()=>{const fence=councilBalustrade(at);assert.equal(fence.mesh.userData.panelCount,30);for(let x=-3;x<=3;x++)assert.ok(fence.colliders.every(c=>Math.hypot(c.x-x,c.z+17)>c.radius+.35));});
test('road curbs match the 510 exposed tile edges from the design',()=>{const curb=buildVillageCurbs(at);assert.equal(curb.count,510);});
test('fountain and statue colliders do not punch holes in the finished plaza paving',()=>{
 const blocked=(x,z)=>Math.hypot(x,z)<3.85||BEN_LAU_STATUES.some(p=>Math.hypot(x-p.x,z-p.z)<1.1),input=originVillageStreetPlan().filter(p=>!blocked(p.x,p.z)).map(p=>({x:p.x-80,y:1.73,z:p.z}));
 assert.ok(!input.some(p=>p.x===-80&&p.z===0));const before=input.length,filled=completeVillageCivicPaving(input,(x,z)=>({x:x-80,y:1.73,z})),keys=new Set(filled.map(p=>p.x+','+p.z));
 for(let x=-16;x<16;x++)for(let z=-16;z<16;z++)assert.ok(keys.has((x-80)+','+z),x+','+z);assert.equal(input.length,before);assert.equal(keys.size,filled.length);assert.ok(filled.every(p=>p.y===1.73));assert.ok(blocked(0,0));
});
test('street flora is bounded, unique and uses the documented population by district',()=>{const p=villageFloraPlan();assert.equal(p.trees.length,72);assert.equal(p.flowers.length,114);assert.deepEqual(Object.fromEntries(['plaza','council','avenue','green','garden','northwest'].map(zone=>[zone,p.trees.filter(p=>p.zone===zone).length])),{plaza:6,council:0,avenue:15,green:45,garden:5,northwest:1});assert.equal(VILLAGE_LAMP_PLAN.length,48);for(const list of [p.trees,p.flowers,VILLAGE_LAMP_PLAN])assert.equal(new Set(list.map(p=>p.x+','+p.z)).size,list.length);});
test('public front doors and four gates connect around physical masonry and building bodies',()=>{
 const wall=buildVillageWall(at),council=councilBalustrade(at),flora=villageFloraPlan();
 const colliders=[...wall.colliders,...council.colliders,{x:0,z:0,radius:3.4},...BEN_LAU_BUILDINGS.flatMap(b=>architectureBodyColliders({...b,y:0})),...flora.trees.map(p=>({...p,radius:.55})),...BEN_LAU_STATUES.map(p=>({...p,radius:.75})),...BEN_LAU_BENCHES.flatMap(p=>[-1.25,-.6,0,.6,1.25].map(d=>({x:p.x+(p.rotation%2?0:d),z:p.z+(p.rotation%2?d:0),radius:.43})))];
 const grid=colliderGrid(colliders),blocked=(x,z)=>grid(x,z,.35),targets=[...BEN_LAU_BUILDINGS.map(b=>b.door),...BEN_LAU_GATES];
 const r=connectVillageStreets(originVillageStreetPlan(),targets,blocked);assert.equal(r.unreachable.length,0);assert.equal(checkVillageStreetAccess(r.cells,r.connected,r.root,blocked),0);
});
test('decorations and flower strips leave buildings, private parcels and other furnishings clear',()=>{
 const decor=villageDecorFootprints(),rect=(p)=>({x:p.x-p.width/2,z:p.z-p.depth/2,X:p.x+p.width/2,Z:p.z+p.depth/2}),overlap=(a,b)=>a.x<b.X-.001&&a.X>b.x+.001&&a.z<b.Z-.001&&a.Z>b.z+.001;
 for(let i=0;i<decor.length;i++){const a=rect(decor[i]);for(let j=i+1;j<decor.length;j++)assert.ok(!overlap(a,rect(decor[j])),decor[i].id+' / '+decor[j].id);for(const b of [...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS])assert.ok(!overlap(a,{x:b.tiles[0]*2,z:b.tiles[1]*2,X:(b.tiles[2]+1)*2,Z:(b.tiles[3]+1)*2}),decor[i].id+' / building');}
 const flora=villageFloraPlan();for(const p of [...flora.trees,...flora.flowers])for(const d of decor)assert.ok(!overlap(rect({...p,width:1,depth:1}),rect(d)),`flora ${p.x},${p.z} / ${d.id}`);
});
test('small statues, benches and roofed wells are finite volumetric geometry in bounded batches',()=>{
 const root=buildVillageSculptures(at);assert.equal(root.userData.statueCount,8);assert.equal(root.userData.benchCount,3);let draws=0;for(const model of [root,villageWellModel()])model.traverse(o=>{if(!o.isMesh)return;draws++;const p=o.geometry.attributes.position;assert.ok(p.count>20);assert.ok([...p.array].every(Number.isFinite));o.geometry.computeBoundingBox();assert.ok(o.geometry.boundingBox.max.y>o.geometry.boundingBox.min.y);assert.ok(o.geometry.boundingBox.max.z>o.geometry.boundingBox.min.z);});assert.equal(draws,3);
});

test('three authored well alcoves use one draw and retain their world positions',()=>{const mesh=buildVillageWells((x,z)=>({x:x-80,y:1.73,z}));assert.equal(mesh.isInstancedMesh,true);assert.equal(mesh.count,3);const matrix=new Float32Array(mesh.instanceMatrix.array);const expected=[[-125,1.73,-51],[-134,1.73,42],[-44,1.73,51]];for(let i=0;i<3;i++)for(let axis=0;axis<3;axis++)assert.ok(Math.abs(matrix[i*16+12+axis]-expected[i][axis])<1e-5);});
