import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FLOWER_FIELDS,FLOWER_CHUNK_TILES,flowerChunks,scatterFlowers,flowerNoise} from '../src/openworld/flower-density.ts';
import {flowerPlantY,flowerPlacementAllowed} from '../src/openworld/flower-placement.ts';
import {FlowerJobs,encodeFlowers,decodeFlowers,currentFlowerReply} from '../src/openworld/flower-job.ts';
import {FlowerFieldView} from '../src/openworld/flower-field.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';

test('14×14 chunks retain world-tile ownership, exact seeds and bounded field samples',()=>{
 const spec=FLOWER_FIELDS.find(s=>s.code==='L05'),chunks=[...flowerChunks(spec,42)];assert.equal(FLOWER_CHUNK_TILES,14);assert.ok(chunks.length>4);
 const all=chunks.flat();assert.equal(new Set(all.map(p=>p.key)).size,all.length);
 for(const chunk of chunks){const blocks=new Set(chunk.map(p=>Math.floor(Math.floor(p.x/2)/14)+','+Math.floor(Math.floor(p.z/2)/14)));assert.ok(blocks.size<=1);}
 const limited=scatterFlowers(spec,42);assert.ok(limited.length<=6000);assert.deepEqual(limited,scatterFlowers(spec,42));assert.deepEqual(decodeFlowers(structuredClone(encodeFlowers(limited))),limited);
});
test('worker generation reproduces actual terrain, saved foundations and surface-water placement',()=>{
 const f=chapterField(),noise=flowerNoise(f.seed),spec=FLOWER_FIELDS.find(s=>s.code==='L05'),jobs=new FlowerJobs(),job={id:1,epoch:4,code:spec.code,seed:f.seed,preset:f.preset,foundations:[{x:116,z:80,y:-5,radius:10}],damChoice:null,generation:2};
 const expectedField=new (f.constructor)(job.preset,job.seed,job.foundations),expected=scatterFlowers(spec,job.seed,(x,z)=>flowerPlacementAllowed(spec,expectedField,noise,x,z)),reply=jobs.run(structuredClone(job));
 assert.deepEqual(decodeFlowers(reply),expected);assert.ok(expected.every(p=>Math.hypot(p.x-116,p.z-80)>9));assert.equal(reply.epoch,4);
 const original=jobs.run({...job,id:2,foundations:[]});assert.ok(original.meta.length>reply.meta.length);assert.deepEqual(decodeFlowers(jobs.run({...job,id:3})),expected);
});
test('stale worker replies cannot populate or release a different world request',()=>{
 const previousWorker=globalThis.Worker,instances=[];class FakeWorker{messages=[];ended=false;constructor(){instances.push(this);}postMessage(job){this.messages.push(job);}terminate(){this.ended=true;}}
 globalThis.Worker=FakeWorker;
 const f=chapterField(),state={damChoice:null,generation:2},view=new FlowerFieldView(f,()=>false,()=>state),camera=new THREE.Camera(),p={x:116,z:80};
 try{
  view.update(.016,p,camera,0,0);const worker=instances[0],old=worker.messages[0];assert.ok(old);state.damChoice='keep';view.update(.016,p,camera,1,0);
  const stale={id:old.id,epoch:old.epoch,code:old.code,...encodeFlowers([])};worker.onmessage({data:stale});assert.equal(view.stats.loadedFields,0);
  view.update(.016,p,camera,2,0);const current=worker.messages.at(-1);assert.ok(current.epoch>old.epoch);worker.onmessage({data:stale});assert.equal(view.stats.pending,current.code);
  assert.equal(currentFlowerReply(stale,current,current.epoch),false);worker.onmessage({data:{id:current.id,epoch:current.epoch,code:current.code,...encodeFlowers([])}});assert.equal(view.stats.loadedFields,1);
  view.dispose();assert.equal(worker.ended,true);worker.onmessage({data:stale});view.update(.016,p,camera,3,0);assert.equal(view.stats.loadedFields,0);
 }finally{view.dispose();globalThis.Worker=previousWorker;}
});
test('worker failure falls back to incremental sampling and aquatic stems stay below the surface',()=>{
 const previousWorker=globalThis.Worker,instances=[];class FakeWorker{constructor(){instances.push(this);}postMessage(){}terminate(){this.ended=true;}}
 globalThis.Worker=FakeWorker;const view=new FlowerFieldView(chapterField());try{instances[0].onerror();assert.equal(instances[0].ended,true);assert.equal(view.stats.generation,'chunked-fallback');}finally{view.dispose();globalThis.Worker=previousWorker;}
 const water={seed:1,heightAt:()=>-.75,waterLevelAt:()=>0,slopeAt:()=>0};assert.equal(flowerPlantY('nature_reed',water,0,0),-.75);assert.equal(flowerPlantY('nature_water_grass',water,0,0),-.75);assert.equal(flowerPlantY('nature_moon_lotus',water,0,0),.035);
});
