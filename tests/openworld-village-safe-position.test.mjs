import test from 'node:test';import assert from 'node:assert/strict';import {villageSafePosition} from '../src/openworld/village-safe-position.ts';
const origin={x:0,y:2,z:0};
test('unchanged clear saved positions stay exactly where the player left them',()=>assert.equal(villageSafePosition(origin,()=>false,()=>2,()=>0,()=>false,()=>true),null));
test('blocked legacy position recovers to the nearest clear same-level street, never water or another floor',()=>{
 const p=villageSafePosition(origin,()=>true,(x,z)=>z<0?6:2,(x,z)=>x<0?3:0,(x,z)=>Math.hypot(x,z)<3,q=>q.z===4);
 assert.deepEqual(p,{x:0,y:2,z:4});
});
test('no valid space leaves the save untouched instead of teleporting into an obstacle',()=>assert.equal(villageSafePosition(origin,()=>true,()=>2,()=>0,()=>true,()=>false),null));
