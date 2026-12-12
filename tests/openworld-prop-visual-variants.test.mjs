import test from 'node:test';
import assert from 'node:assert/strict';
import {propVisualGroups} from '../src/openworld/prop-visual-variants.ts';

test('two pines in one chunk keep different snow appearances at the biome boundary without changing harvest identity',()=>{
 const items=[{id:'pine:dry',x:2,z:4,scale:.9},{id:'pine:snow',x:4,z:4,scale:1.2}];
 const groups=propVisualGroups('nature_pine',items,x=>x>=3?1:0);
 assert.deepEqual(groups.map(([kind,list])=>[kind,list.map(item=>item.id)]),[['nature_pine',['pine:dry']],['nature_snow_pine',['pine:snow']]]);
 assert.equal(groups[0][1][0],items[0]);assert.equal(groups[1][1][0],items[1]);
 assert.deepEqual(items.map(item=>item.scale),[.9,1.2]);
});
test('ordinary species reuse their existing batch without sampling or duplicating biome variants',()=>{
 const items=[{x:1,z:2}];const groups=propVisualGroups('nature_oak',items,()=>{throw Error('unnecessary biome sample');});
 assert.equal(groups.length,1);assert.equal(groups[0][0],'nature_oak');assert.equal(groups[0][1],items);
});
