import test from 'node:test';
import assert from 'node:assert/strict';
import {ImpactClock,PushOffset} from '../src/openworld/combat-feedback.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';

test('impact pause preserves the unused fraction of a frame at different frame rates',()=>{
 for(const frame of [1/240,1/60,1/30,.05,.1])for(const finisher of [false,true]){
  const clock=new ImpactClock();clock.trigger(finisher);let real=0,sim=0;
  while(real<.3){const dt=Math.min(frame,.3-real);real+=dt;sim+=clock.step(dt);}
  assert.ok(Math.abs(sim-(.3-(finisher?.075:.045)))<1e-9);assert.equal(clock.active,false);
 }
});
test('repeated events cannot stack pauses; menus clear stale feedback without advancing time',()=>{
 const clock=new ImpactClock();clock.trigger();clock.trigger();assert.equal(clock.step(.045),0);assert.equal(clock.active,false);
 clock.trigger(true);assert.equal(clock.step(.05,true),0);assert.equal(clock.active,false);assert.equal(clock.step(.02),.02);
 clock.trigger();assert.equal(clock.step(NaN),0);assert.equal(clock.step(-1),0);assert.ok(clock.active);clock.reset();assert.equal(clock.step(.02),.02);
});
test('push presentation eases to exact zero independent of frame subdivision, remains frozen in menu',()=>{
 const fine=new PushOffset(-1.4,.4,0),coarse=new PushOffset(-1.4,.4,0);
 assert.deepEqual(fine.step(0),{x:-1.4,y:.4,z:0});for(let i=0;i<8;i++)fine.step(.01);
 const a=fine.step(0),b=coarse.step(.08);assert.ok(Math.abs(a.x-b.x)<1e-9);assert.ok(a.x<0&&a.x>-1.4);assert.ok(a.y>0&&a.y<.4);
 assert.deepEqual(fine.step(.2),{x:0,y:0,z:0});assert.equal(fine.done,true);assert.deepEqual(fine.step(1),{x:0,y:0,z:0});
});
test('zero simulation delta changes no AI, swing, survival or reward state',()=>{
 const game=new AdventureSession(),world={heightAt:()=>0,blocked:()=>false,waterLevel:-1};game.initialize(world);
 const mob=[...game.creatures.values()][0],player={x:mob.x+1,y:0,z:mob.z};
 assert.ok(game.beginAction(mob,player));mob.state='windup';mob.timer=0;mob.aimX=player.x;mob.aimZ=player.z;
 const before=game.snapshot();for(let i=0;i<10;i++)game.update(0,player,world);
 const after=game.snapshot();before.savedAt=after.savedAt;assert.deepEqual(after,before);assert.deepEqual(game.drainEvents(),[]);assert.equal(game.acting,true);
 game.update(NaN,player,world);assert.ok(Number.isFinite(game.hp));
});
