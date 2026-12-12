import test from 'node:test';import assert from 'node:assert/strict';
import {houseLotSize,buildingFootprint,buildingBodyFootprint,footprintsOverlap} from '../src/openworld/building-footprint.ts';

test('one house reserves complete land cells for its body and courtyard, rotated together',()=>{
 for(const tier of [1,2,3,4]){const kind=tier===1?'house':'house_upgrade_'+tier,lot=houseLotSize(tier),body=buildingBodyFootprint(kind);assert.equal(lot.width%2,0);assert.equal(lot.depth%2,0);assert.ok(lot.width>=body.width+4);assert.ok(lot.depth>=body.depth+4);assert.deepEqual(buildingFootprint(kind),lot);assert.deepEqual(buildingFootprint(kind,1),{width:lot.depth,depth:lot.width});}
 const lot={x:0,y:0,z:0,...buildingFootprint('house')};assert.equal(footprintsOverlap(lot,{x:5,y:0,z:0,width:2,depth:2}),true);
});
