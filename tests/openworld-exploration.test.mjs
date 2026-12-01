import test from 'node:test';
import assert from 'node:assert/strict';
import {Exploration} from '../src/openworld/exploration.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {canTraverse} from '../src/openworld/traversal.ts';
import {TerrainField} from '../src/openworld/terrain.ts';

test('discovery reveals only nearby cells, handles negatives and persists through adventure saves',()=>{
  const game=new AdventureSession();game.exploration.reveal(-20,-20);
  assert.ok(game.exploration.seen(-20,-20));assert.equal(game.exploration.seen(100,100),false);
  const before=game.exploration.snapshot();game.exploration.seen(200,200);assert.deepEqual(game.exploration.snapshot(),before);
  const copy=AdventureSession.restore(JSON.stringify(game.snapshot()));assert.deepEqual(copy.exploration.snapshot(),before);
  const legacy=game.snapshot();delete legacy.explored;assert.equal(AdventureSession.restore(JSON.stringify(legacy)).exploration.cells.size,0);
});
test('malformed and excessive discovery data is bounded, never reveals arbitrary coordinates',()=>{
  const e=new Exploration();e.restore(['0,0','0,0','oops','NaN,0','1e20,0',{},'9999999,0']);assert.equal(e.cells.size,1);assert.equal(e.seen(0,0),true);assert.equal(e.seen(8,0),false);
  e.reveal(Infinity,0);assert.equal(e.cells.size,1);e.restore(Array.from({length:60000},(_,i)=>`${i},0`));assert.equal(e.cells.size,60000);const copy=new Exploration();copy.restore(e.snapshot());assert.equal(copy.cells.size,60000);
});
test('movement sweep blocks thin cliffs between clear endpoints and respects body elevation',()=>{
  const field={heightAt:x=>x>0.8&&x<1.2?2:0};
  assert.equal(canTraverse(field,{x:0,z:0},{x:2,z:0},0),false);
  assert.equal(canTraverse(field,{x:0,z:0},{x:2,z:0},2),true);
  assert.equal(canTraverse({heightAt:()=>0.3},{x:0,z:0},{x:1,z:0},0),true);
  assert.equal(canTraverse({heightAt:()=>0.85},{x:0,z:0},{x:1,z:0},0),false);
  assert.equal(canTraverse({heightAt:()=>NaN},{x:0,z:0},{x:1,z:0},0),false);
});
test('slope calculation distinguishes a single ledge from a high wall',()=>{
  const p={tileSize:2,stepHeight:0.85,spawnFlatRadius:14};
  const field=new TerrainField(p,1);field.stairAtGrid=()=>null;
  field.levelAtGrid=(x,z)=>x>0?1:0;assert.equal(field.slopeAt(1,1),0.425);
  field.levelAtGrid=(x,z)=>x>0?4:0;assert.equal(field.slopeAt(1,1),1.7);
});
