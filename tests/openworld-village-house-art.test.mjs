import test from 'node:test';import assert from 'node:assert/strict';
import {villageHouseExterior} from '../src/openworld/village-house-art.ts';
import {originVillagePlan,VILLAGE_STYLES} from '../src/openworld/origin-village-design.ts';
import {PUBLIC_BUILDING_ART,orientedBuildingArt} from '../src/openworld/public-building-art.ts';
import {houseExteriorWidth} from '../src/openworld/building-architecture.ts';

test('house interaction stands outside the grounded front wall at every tier and facing',()=>{
 for(let tier=1;tier<=4;tier++)for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
  const v=villageHouseExterior('town:origin:owned',true,tier,undefined,undefined,dx,dz);
  const wall=houseExteriorWidth(tier)*.7/2;
  assert.ok(v.doorOffset-wall>=.99,'frontage must leave room for the player');
  assert.equal(Math.hypot(v.dx*v.doorOffset,v.dz*v.doorOffset),v.doorOffset);
 }
});
test('every original village public yard resolves painted architecture and a doorway facing its selected view',()=>{
 for(const yard of originVillagePlan(12345).filter(p=>p.zone==='homes')){
 const style=VILLAGE_STYLES[yard.style],v=villageHouseExterior('town:origin:'+yard.id,false,style.tier,yard.style,yard.width,yard.dx,yard.dz);
 assert.ok(v.painted);assert.ok(PUBLIC_BUILDING_ART[orientedBuildingArt(v.art,v.rotation)]);assert.equal(Math.abs(v.dx)+Math.abs(v.dz),1);assert.ok(v.doorOffset<yard.yard/2);if(yard.style!=='H')assert.equal(v.size,yard.width);
 }
});
test('owned original homes and homes outside Ben Lau keep their tier-specific exterior and original facing',()=>{
 for(let tier=1;tier<=4;tier++){const v=villageHouseExterior('town:origin:old',true,tier,'A',undefined,.6,.8);assert.equal(v.painted,false);assert.equal(v.dx,.6);assert.equal(v.dz,.8);assert.equal(v.art,['','house_hut','house_cabin','house_stone_house','house_manor_house'][tier]);}
 assert.equal(villageHouseExterior('town:other:old',false,1,undefined,undefined,0,1).art,'house_hut');
});
