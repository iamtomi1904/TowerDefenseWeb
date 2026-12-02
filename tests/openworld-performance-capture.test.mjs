import test from 'node:test';
import assert from 'node:assert/strict';
import {ForestPerformanceCapture} from '../src/openworld/forest-performance.ts';

test('FPS acceptance capture excludes warmup and interrupted frames and exports sufficient real-frame duration',()=>{
 const p=new ForestPerformanceCapture(),frame={ms:20,cpu:3,render:4,calls:100,geometries:40,textures:20};
 p.start('Cây Mẹ',{quality:'high',viewport:[1280,720]});p.frame({...frame,ms:5000});assert.equal(p.snapshot().warmupMs,0);
 for(let i=0;i<1500;i++)p.frame(frame);assert.equal(p.state,'recording');assert.equal(p.snapshot().samples,0);
 for(let i=0;i<1500;i++)p.frame(frame);p.suspend();p.frame({...frame,ms:10000});assert.equal(p.snapshot().recordedMs,30000);
 for(let i=0;i<1500;i++)p.frame(frame);const report=p.snapshot();assert.equal(report.state,'complete');assert.equal(report.sufficient,true);assert.equal(report.samples,3000);assert.equal(report.recordedMs,60000);assert.equal(report.metrics.meanFps,50);assert.equal(report.metrics.onePercentLowFps,50);
 p.frame({...frame,ms:1000});assert.equal(p.snapshot().samples,3000);
 p.start('Hồ');assert.equal(p.snapshot().metrics,null);assert.equal(p.snapshot().sufficient,false);
});
