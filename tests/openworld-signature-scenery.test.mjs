import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {signatureScenery} from '../src/openworld/signature-scenery.ts';
import {HANDCRAFTED_SITES,handcraftedSite} from '../src/openworld/handcrafted-sites.ts';
import {SITE_SIGNATURE_PROPS} from '../src/openworld/site-environment.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';

const dry={heightAt:()=>2,waterLevelAt:()=>0};
test('beacon decor keeps all four approach corridors clear and deterministic without moving quest fixtures',()=>{
 const s=handcraftedSite('L01'),before=structuredClone(s),points=signatureScenery(s,dry);assert.equal(points.length,SITE_SIGNATURE_PROPS.L01.length);assert.equal(points.filter(p=>p.art==='landmark_stone_bench').length,2);
 for(const p of points){assert.ok(Math.hypot(p.x-SITE_SIGNATURE_PROPS.L01[p.index].x,p.z-SITE_SIGNATURE_PROPS.L01[p.index].z)<=4.5);for(const code of ['L03','L04','L09','L17']){const to=handcraftedSite(code),dx=to.x-s.x,dz=to.z-s.z,t=Math.max(0,Math.min(1,(p.x*dx+p.z*dz)/(dx*dx+dz*dz)));assert.ok(Math.hypot(p.x-dx*t,p.z-dz*t)>=3.8+Math.min(2.5,Math.max(.45,p.size*.13)));}}
 assert.deepEqual(signatureScenery(s,dry),points);assert.deepEqual(s,before);
});
test('lake posts stay above deep water while flat furniture avoids flooded, stepped and occupied ground',()=>{
 const lake=signatureScenery(handcraftedSite('L08'),{heightAt:()=>-3,waterLevelAt:()=>1});assert.equal(lake.length,18);assert.ok(lake.every(p=>p.y===.8));assert.equal(lake.filter(p=>p.art==='lm_menhir_b').length,12);
 const s=handcraftedSite('L18'),flat=signatureScenery(s,dry);assert.equal(flat.filter(p=>p.art==='landmark_wind_chimes').length,1);
 assert.equal(signatureScenery(s,{heightAt:()=>-1,waterLevelAt:()=>0}).some(p=>p.flat),false);assert.equal(signatureScenery(s,dry,()=>true).length,0);
});
test('all authored signatures have finite positions on actual chapter terrain, and borders use two towers with twelve cloth standards',()=>{
 const field=chapterField();for(const s of HANDCRAFTED_SITES){for(const p of signatureScenery(s,field)){assert.ok([p.x,p.z,p.y,p.size].every(Number.isFinite));if(p.flat)assert.ok(p.y>field.waterLevelAt(s.x+p.x,s.z+p.z));}}
 for(const code of ['L16N','L16E','L16S','L16W']){const points=SITE_SIGNATURE_PROPS[code];assert.equal(points.filter(p=>p.wind==='banner').length,12);assert.equal(points.filter(p=>p.art.startsWith('lm_menhir')).length,2);const cloth=points.filter(p=>p.wind==='banner');assert.equal(Math.max(...cloth.map(p=>Math.hypot(p.x,p.z))),12);}
 assert.equal(SITE_SIGNATURE_PROPS.L15.filter(p=>p.art==='nature_giant_root_arch').length,12);
});
test('the three new props share hard-alpha world/normal silhouettes and retain two-pixel native sampling',async()=>{
 for(const id of ['landmark_stone_bench','landmark_wind_chimes','landmark_wind_banner']){
  const base='public/openworld-art/origin-life/world/'+id,{data,info}=await sharp(base+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=await sharp(base+'-normal.png').ensureAlpha().raw().toBuffer();assert.equal(info.width,320);assert.equal(info.height,320);let opaque=0;
  for(let y=0;y<320;y++)for(let x=0;x<320;x++){const n=(y*320+x)*4;assert.ok(data[n+3]===0||data[n+3]===255);assert.equal(normal[n+3],data[n+3]);if(data[n+3])opaque++;const source=((y-y%2)*320+x-x%2)*4;for(let c=0;c<4;c++)assert.equal(data[n+c],data[source+c]);}assert.ok(opaque>1000&&opaque<320*320*.8);
 }
});
