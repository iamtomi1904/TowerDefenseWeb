import test from 'node:test';
import assert from 'node:assert/strict';
import {mapReviewEnabled,mapReviewPose,mapReviewPoint} from '../src/openworld/map-review.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {ForestPerformanceCapture} from '../src/openworld/forest-performance.ts';

test('map inspection requires the isolated preview, debug and map-review flags together',()=>{
 for(const query of ['','debug=1','review=map','preview=1&debug=1','test=1&debug=1&review=map','preview=1&review=map'])assert.equal(mapReviewEnabled(new URLSearchParams(query)),false);
 assert.equal(mapReviewEnabled(new URLSearchParams('preview=1&debug=1&review=map')),true);
});
test('all 26 chapter sites and four boundary viewpoints resolve without changing authored coordinates',()=>{
 const before=structuredClone(HANDCRAFTED_SITES);for(const s of HANDCRAFTED_SITES)for(const view of ['center','north','east','south','west']){const pose=mapReviewPose(new URLSearchParams({site:s.code,view,hour:'21',moon:'full',zoom:'far'})),p=mapReviewPoint(pose);assert.equal(pose.site,s.code);assert.equal(pose.day,8);assert.equal(pose.zoom,'far');assert.ok([p.x,p.z].every(Number.isFinite));if(view!=='center')assert.equal(Math.hypot(p.x-s.x,p.z-s.z),s.heroRadius);}
 assert.deepEqual(HANDCRAFTED_SITES,before);const bad=mapReviewPose(new URLSearchParams('site=BAD&view=bad&hour=NaN'));assert.equal(bad.site,'L05');assert.equal(bad.hour,12);assert.equal(bad.view,'center');assert.equal(bad.day,2);
});
test('changing the inspected scene clears unfinished capture so samples cannot mix between locations',()=>{
 const c=new ForestPerformanceCapture(),sample={ms:1000,cpu:1,render:2,calls:40,triangles:100,geometries:2,textures:3};c.start('L05');for(let i=0;i<40;i++)c.frame(sample);assert.equal(c.state,'recording');assert.ok(c.snapshot().samples>0);c.cancel();assert.equal(c.state,'idle');assert.equal(c.snapshot().samples,0);c.start('L03');assert.equal(c.snapshot().label,'L03');assert.equal(c.snapshot().warmupMs,0);
});
