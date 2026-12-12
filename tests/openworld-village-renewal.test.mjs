import {TerrainField} from '../src/openworld/terrain.ts';
import {BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS,villageBuilding,tileRectSize} from '../src/openworld/village-layout.ts';
import {originVillageGroundWeight} from '../src/openworld/village-ground.ts';
import {originVillageClear} from '../src/openworld/village-clearance.ts';
import test from 'node:test';import assert from 'node:assert/strict';
import {originVillagePlan,ORIGIN_SHOP_PLAN,VILLAGE_STYLES,villageMinimumGap} from '../src/openworld/origin-village-design.ts';
import {villageHouseExterior} from '../src/openworld/village-house-art.ts';
import {houseExteriorWidth} from '../src/openworld/building-architecture.ts';
import {connectVillageStreets,checkVillageStreetAccess,originVillageStreetPlan} from '../src/openworld/village-streets.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';
import {VILLAGE_DISTRICTS} from '../src/openworld/village-districts.ts';
import {buildPavers} from '../src/openworld/base-dressing-view.ts';

test('same house type uses one exact size across all seeds; distinct tiers keep distinct sizes',()=>{
 for(let seed=0;seed<12;seed++){const yards=originVillagePlan(seed);for(const p of yards.filter(p=>p.zone==='homes')){const style=VILLAGE_STYLES[p.style];assert.equal(p.width,style.width);const v=villageHouseExterior('town:origin:'+p.id,false,style.tier,p.style,123,p.dx,p.dz);assert.equal(v.size,p.style==='H'?14:houseExteriorWidth(style.tier));if(p.style!=='H')assert.equal(v.art,['','house_hut','house_cabin','house_stone_house'][style.tier]);}}
 assert.ok(houseExteriorWidth(1)<houseExteriorWidth(2)&&houseExteriorWidth(2)<houseExteriorWidth(3));
});

test('residential area and all public districts share one dry level terrace',()=>{
 for(const seed of [20261125,42,997]){const f=chapterField(seed),level=f.heightAt(-80,0);for(let x=-56;x<=56;x+=8)for(let z=-56;z<=56;z+=8)if(Math.hypot(x,z)<=56&&Math.hypot(x-80,z)>=34)assert.equal(f.heightAt(-80+x,z),level,seed+': core '+x+','+z);
 for(const d of VILLAGE_DISTRICTS)for(const [x,z] of [[0,0],[-3,-3],[3,3]])assert.equal(f.heightAt(d.x-80+x,d.z+z),level,seed+': '+d.id);assert.ok(level>f.preset.waterLevel+.5);}
});

test('streets connect both sides of a fenced courtyard through its actual gate',()=>{
 const blocked=(x,z)=>Math.abs(x)<3&&Math.abs(z)<3||Math.abs(z-7)<.8&&Math.abs(x)<10&&Math.abs(x)>1.1;
 const entries=[{x:0,z:5},{x:0,z:10},{x:-14,z:8},{x:14,z:8}],r=connectVillageStreets([],entries,blocked,{x:0,z:-8});assert.equal(r.unreachable.length,0);
 const cells=new Set(r.cells.map(p=>p.x+','+p.z)),seen=new Set([r.root.x+','+r.root.z]),q=[r.root];for(let i=0;i<q.length;i++)for(const [a,b]of [[1,0],[-1,0],[0,1],[0,-1]]){const p={x:q[i].x+a,z:q[i].z+b},k=p.x+','+p.z;if(cells.has(k)&&!seen.has(k)){seen.add(k);q.push(p);}}
 for(const p of r.connected)assert.ok(seen.has(p.x+','+p.z));for(const p of r.cells)assert.equal(blocked(p.x,p.z),false);
});

test('upgraded village paving has no missing stones and uses one instanced draw',()=>{
 const cells=Array.from({length:100},(_,i)=>({x:i%10,y:0,z:Math.floor(i/10)})),mesh=buildPavers(cells,42,1,true);assert.equal(mesh.count,100);assert.equal(mesh.isInstancedMesh,true);assert.equal(mesh.geometry.parameters.width,.96);mesh.geometry.dispose();mesh.material.dispose();
});


test('final street validation detects a physical fence left across an otherwise painted road',()=>{
 const cells=Array.from({length:9},(_,z)=>({x:0,z})),entry=[{x:0,z:8}],root={x:0,z:0};
 assert.equal(checkVillageStreetAccess(cells,entry,root,()=>false),0);
 assert.equal(checkVillageStreetAccess(cells,entry,root,(x,z)=>z===4),1);
});


test('planning places services inside and residences outside, with distinct land parcels',()=>{
 const plan=originVillagePlan(42),homes=plan.filter(p=>p.zone==='homes'),shops=plan.filter(p=>p.zone==='shops');assert.equal(homes.length,14);assert.equal(shops.length,11);
 assert.equal(ORIGIN_SHOP_PLAN.filter(p=>p.kind==='village_market').length,1);assert.deepEqual(ORIGIN_SHOP_PLAN.find(p=>p.kind==='town_hall'),{kind:'town_hall',name:'Tòa thị chính',...villageBuilding('town_hall')});assert.equal(ORIGIN_SHOP_PLAN.filter(p=>p.kind==='herbal_clinic').length,1);
 assert.deepEqual(homes.map(p=>[p.x,p.z]),BEN_LAU_HOME_LOTS.map(p=>[p.x,p.z]));assert.deepEqual([shops[0].x,shops[0].z],[48,46]);
 for(const p of homes){assert.equal(p.yard%2,0);assert.equal(p.yardDepth%2,0);assert.ok(p.yard>p.width);assert.ok(p.yardDepth>p.width*.7);assert.equal(Math.abs(p.dx)+Math.abs(p.dz),1);}
 const roads=originVillageStreetPlan();assert.ok(roads.length<6000);assert.ok(roads.some(p=>p.x===39&&p.z===0));assert.ok(roads.some(p=>p.x===14&&p.z===8));
});

 test('planned street fragments reconnect around a building instead of becoming driveway islands',()=>{
 const roads=Array.from({length:21},(_,x)=>({x:x-10,z:0})),blocked=(x,z)=>Math.abs(x)<=2&&Math.abs(z)<=2;
 const entries=[{x:9,z:2},{x:-9,z:2}],r=connectVillageStreets(roads,entries,blocked,{x:-8,z:0});
 assert.equal(r.unreachable.length,0);assert.equal(checkVillageStreetAccess(r.cells,r.connected,r.root,blocked),0);
 for(const p of r.cells)assert.equal(blocked(p.x,p.z),false);
 });

test('every outskirts road and its walking shoulders share the village terrace',async()=>{
 const {ORIGIN_OUTSKIRT_ROADS}=await import('../src/openworld/village-streets.ts');const f=chapterField(20261125),level=f.heightAt(-80,0);
 for(const [a,b,c,d]of ORIGIN_OUTSKIRT_ROADS){const length=Math.hypot(c-a,d-b);for(let i=0;i<=length;i+=2){const t=i/length,x=a+(c-a)*t,z=b+(d-b)*t;for(const side of [-2,0,2])if(Math.hypot(x-80-(d-b)/length*side,z+(c-a)/length*side)>=34)assert.equal(f.heightAt(x-80-(d-b)/length*side,z+(c-a)/length*side),level,'road '+[a,b,c,d]+' at '+i);}}
});

test('village expansion reserves the beacon sanctuary instead of leveling or clearing it',()=>{for(let x=-24;x<=24;x+=4)for(let z=-24;z<=24;z+=4)if(Math.hypot(x,z)<24){assert.equal(originVillageGroundWeight(x,z),0);assert.equal(originVillageClear(x,z,42),false);}for(const d of VILLAGE_DISTRICTS)assert.ok(Math.hypot(d.x-80,d.z)-d.radius>=24,d.id+' intrudes into beacon sanctuary');});

test('every authored house and courtyard tile stays level beside the beacon transition',()=>{for(const seed of [20261125,42,997]){const f=chapterField(seed),level=f.heightAt(-80,0);for(const lot of [...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS])for(let x=lot.tiles[0];x<=lot.tiles[2];x++)for(let z=lot.tiles[1];z<=lot.tiles[3];z++)for(const [dx,dz] of [[.25,.25],[1,1],[1.75,1.75]])assert.equal(f.heightAt(x*2+dx-80,z*2+dz),level,seed+': lot tile '+x+','+z);}});

test('saved house foundations override the new village terrace without moving their saved elevation',()=>{for(const seed of [42,997]){const base=chapterField(seed),saved={x:-29,y:.85,z:-11,radius:5,blend:4},field=new TerrainField(base.preset,seed,[saved]);assert.ok(base.heightAt(saved.x,saved.z)>saved.y);for(const [dx,dz]of [[0,0],[2,0],[-2,0],[0,2],[0,-2]])assert.equal(field.heightAt(saved.x+dx,saved.z+dz),saved.y);assert.deepEqual(saved,{x:-29,y:.85,z:-11,radius:5,blend:4});}});

test('eastern gate approach never requires climbing more than one terrain step',()=>{for(const seed of [20261125,42,997,8139,117]){const f=chapterField(seed);for(const z of [-3,-1,1,3]){let previous=f.heightAt(-24,z);for(let x=-24.2;x>=-64;x-=.2){const y=f.heightAt(x,z);assert.ok(y-previous<=f.preset.stepHeight+1e-6,seed+': east approach '+x+','+z);previous=y;}}}});
