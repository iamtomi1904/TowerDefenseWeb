import test from 'node:test';
import assert from 'node:assert/strict';
import {villageLifeArrived,villageLifePlan,villagePerformance} from '../src/openworld/village-life.ts';
import {findRoute} from '../src/openworld/navigation.ts';
import {originVillageStreetPlan,connectVillageStreets} from '../src/openworld/village-streets.ts';
import {architectureBodyColliders} from '../src/openworld/architecture-colliders.ts';
import {colliderGrid} from '../src/openworld/collider-grid.ts';
import {buildVillageWall} from '../src/openworld/village-wall.ts';
import {councilBalustrade} from '../src/openworld/balustrade-fence.ts';
import {VillageAgriculture} from '../src/openworld/village-agriculture.ts';
import {VILLAGE_DISTRICTS} from '../src/openworld/village-districts.ts';
import {villageFieldOffsets,villageFieldSeed,villagePenKind} from '../src/openworld/village-outskirts.ts';
import {villageFloraPlan} from '../src/openworld/village-flora.ts';
import {BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS} from '../src/openworld/village-layout.ts';
import {buildingWindowsLit} from '../src/openworld/sprite-lighting.ts';
test('eight gate sentries and four patrols coexist with a quest-free plaza crowd',()=>{
 const p=villageLifePlan();assert.equal(new Set(p.map(a=>a.id)).size,p.length);
 assert.equal(p.filter(a=>a.activity==='sentry').length,8);assert.equal(p.filter(a=>a.activity==='patrol').length,4);
 for(const a of p.filter(a=>a.kind!=='guard'))for(const point of a.points)assert.ok(Math.max(Math.abs(point.x),Math.abs(point.z))<=16);
});
test('dancer performs fifteen seconds and rests ten; music stops for the resting interval',()=>{
 assert.ok(villagePerformance('dance',14.99).performing);assert.ok(villagePerformance('dance',15).resting);
 assert.ok(villagePerformance('dance',24.99).resting);assert.ok(villagePerformance('dance',25).performing);
 assert.ok(villagePerformance('bard',24).tipping);assert.equal(villagePerformance('bard',26).tipping,false);
});
test('canopies stay outside building parcels with a full tile of clearance',()=>{
 for(const tree of villageFloraPlan().trees)for(const l of [...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS]){
  const x=(tree.x-1)/2,z=(tree.z-1)/2;
  assert.ok(!(x>=l.tiles[0]-1&&x<=l.tiles[2]+1&&z>=l.tiles[1]-1&&z<=l.tiles[3]+1),tree.zone+' obscures '+('kind' in l?l.kind:l.index));
 }
});
test('window lighting switches at eighteen and twenty-three',()=>{
 assert.equal(buildingWindowsLit(17.99),false);assert.equal(buildingWindowsLit(18),true);
 assert.equal(buildingWindowsLit(22.99),true);assert.equal(buildingWindowsLit(23),false);
});
test('ambient waypoint loops remain routable on streets and accept the actual A* endpoint',()=>{
 const at=(x,z)=>({x,y:0,z}),grid=colliderGrid([...buildVillageWall(at).colliders,...councilBalustrade(at).colliders,
  {x:0,z:0,radius:3.4},...BEN_LAU_BUILDINGS.flatMap(b=>architectureBodyColliders({...b,y:0})),...villageFloraPlan().trees.map(t=>({...t,radius:.55}))]);
 const blocked=(x,z,r=.38)=>grid(x,z,r),roads=connectVillageStreets(originVillageStreetPlan(),BEN_LAU_BUILDINGS.map(b=>b.door),blocked).cells;
 const cells=new Set(roads.map(p=>p.x+','+p.z)),street=(x,z)=>cells.has(Math.round(x)+','+Math.round(z));
 for(const actor of villageLifePlan().filter(a=>a.points.length>1))for(let i=0;i<actor.points.length;i++){
  const from=actor.points[i],to=actor.points[(i+1)%actor.points.length],route=findRoute(from,to,{heightAt:()=>0,waterLevel:-1,blocked:(x,z,r)=>blocked(x,z,r)||!street(x,z)},.3,1800);
  assert.ok(route?.length,actor.id+' '+i+' cannot reach its next street waypoint');
  const end=route.at(-1);assert.ok(villageLifeArrived(Math.hypot(end.x-to.x,end.z-to.z)),actor.id+' stops before arrival');
 }
});
test('expanded working fields and six independent herds survive streaming and saving',()=>{
 const v=new VillageAgriculture();
 const register=target=>{for(const d of VILLAGE_DISTRICTS){
  if(d.kind==='farm')for(const {x,z} of villageFieldOffsets(d.radius))target.registerPlot({x:d.x+x,y:0,z:d.z+z},villageFieldSeed(d.id));
  if(d.kind==='pen'){const kind=villagePenKind(d.id);target.registerPen('public:origin:'+kind+(['poultry','small_animals','livestock'].includes(d.id)?'':':'+d.id),kind,{x:d.x,y:0,z:d.z-4},1);}
 }};
 register(v);assert.equal(v.husbandry.pens.size,6);assert.equal(v.husbandry.animals.size,26);assert.equal(v.farm.plots.size,336);
 assert.ok([...v.farm.plots.values()].every(p=>p.seed&&p.x%2!==0&&p.z%2!==0));
 const animals=[...v.husbandry.animals.values()].map(a=>[a.id,a.pen]),seeds={...v.realm.stock};
 const restored=new VillageAgriculture();restored.restore(JSON.parse(JSON.stringify(v.snapshot())));register(restored);
 assert.deepEqual([...restored.husbandry.animals.values()].map(a=>[a.id,a.pen]),animals);assert.equal(restored.farm.plots.size,336);assert.deepEqual(restored.realm.stock,seeds);
});
test('every field cell stays inside its fence and leaves a clear southern entrance aisle',()=>{
 for(const d of VILLAGE_DISTRICTS.filter(d=>d.kind==='farm'))for(const p of villageFieldOffsets(d.radius)){
  assert.ok(Math.abs(p.x)+1<=d.radius);assert.ok(Math.abs(p.z)+1<=d.radius);
  assert.ok(p.z+1<=d.radius-2,'crop occupies the entrance aisle');
 }
});
test('obsolete public plots refund seeds and ripe produce only once when clearing old road overflow',()=>{
 const v=new VillageAgriculture(),p=v.registerPlot({x:101,y:0,z:101},'wheat_seed');p.growth=1;
 const stock=v.realm.stock.wheat_seed;v.retireObsoletePlot(p.id,42);assert.equal(v.farm.plots.has(p.id),false);
 assert.ok(v.realm.stock.wheat_seed>stock);assert.ok(v.realm.stock.wheat_grain>=2);
 const saved=JSON.stringify(v.realm.stock);v.retireObsoletePlot(p.id,42);assert.equal(JSON.stringify(v.realm.stock),saved);
});
