import test from 'node:test';
import assert from 'node:assert/strict';
import {landmarkScenery} from '../src/openworld/landmark-scenery.ts';
import {handcraftedSite,HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {knownMapLandmarks,zoomMapAt} from '../src/openworld/map-cartography.ts';
import {mapRaster} from '../src/openworld/map-raster.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';
import {chapterGroundFamily} from '../src/openworld/chapter-ground.ts';
import {MapRasterJobs} from '../src/openworld/map-job.ts';

const dry={heightAt:()=>2,waterLevelAt:()=>0,slopeAt:()=>0};
test('authored scenery reproduces by seed and changes its loose patches across seeds without touching landmark cores',()=>{
 const site=handcraftedSite('L17'),a=landmarkScenery(site,20261125,dry);
 assert.ok(a.length>=30);assert.deepEqual(a,landmarkScenery(site,20261125,dry));assert.notDeepEqual(a,landmarkScenery(site,42,dry));
 for(const p of a)assert.ok(Math.hypot(p.x-site.x,p.z-site.z)>=5);
 const occupied=landmarkScenery(site,20261125,{...dry,occupied:(x,z)=>x>site.x});assert.ok(occupied.every(p=>p.x<=site.x));
});

test('map worker follows the saved beaver choice and tags responses so old terrain jobs cannot replace new ones',()=>{
 const field=chapterField(),jobs=new MapRasterJobs(),mask=new Uint8Array(512),i=2*64+21;mask[i>>3]|=1<<(i&7);
 const job={key:'0,0',revision:1,epoch:1,rx:0,rz:0,mask,preset:field.preset,seed:field.seed,foundations:[],damChoice:null,generation:2};
 const initial=jobs.run(job),changed=jobs.run({...job,damChoice:'keep',epoch:2}),restored=jobs.run({...job,epoch:3});
 assert.equal(initial.epoch,1);assert.equal(changed.epoch,2);assert.notDeepEqual(changed.rgba.slice(i*4,i*4+3),initial.rgba.slice(i*4,i*4+3));assert.deepEqual(restored.rgba,initial.rgba);
 assert.equal(changed.rgba.filter((n,i)=>i%4===3&&n===255).length,1);
});
test('reeds and lotuses follow real surface water while snow pines stay in taiga',()=>{
 const lake=handcraftedSite('L08'),onDry=landmarkScenery(lake,7,dry);assert.ok(onDry.length>0);assert.equal(onDry.some(p=>['nature_reed','nature_moon_lotus'].includes(p.art)),false);
 const wet=landmarkScenery(lake,7,{...dry,heightAt:()=>-.5});assert.ok(wet.length>0);assert.ok(wet.every(p=>p.art==='nature_moon_lotus'&&p.y===.045));
 const snow=handcraftedSite('L16N');assert.equal(landmarkScenery(snow,7,{...dry,biomeAt:()=>({id:'temperate'})}).some(p=>p.art==='nature_snow_pine'),false);
});
test('all authored environments produce finite, bounded scenery on the actual chapter terrain',()=>{
 const field=chapterField(),world={heightAt:(x,z)=>field.heightAt(x,z),waterLevelAt:(x,z)=>field.waterLevelAt(x,z),slopeAt:(x,z)=>field.slopeAt(x,z),biomeAt:(x,z)=>field.biomeAt(x,z)};
 let total=0;for(const site of HANDCRAFTED_SITES){const points=landmarkScenery(site,field.seed,world);assert.ok(points.length<=440);for(const p of points)assert.ok([p.x,p.y,p.z,p.size].every(Number.isFinite));total+=points.length;}
 assert.ok(total>600);
});
test('the map place finder includes only discovered, explicitly hinted or surveyed locations',()=>{
 const circle=handcraftedSite('L06'),tower=handcraftedSite('L07');assert.equal(knownMapLandmarks(new Set(),new Set()).length,0);
 assert.deepEqual(knownMapLandmarks(new Set([circle.id]),new Set([tower.id]),['L15']).map(s=>s.code),['L06','L07','L15']);
});
test('map zoom retains the world location under the cursor and stays bounded',()=>{
 const center={x:-220,z:80},span=192,u=.8,v=.25,view=zoomMapAt(center,span,96,u,v);
 assert.equal(center.x+(u-.5)*span,view.center.x+(u-.5)*view.span);assert.equal(center.z+(v-.5)*span,view.center.z+(v-.5)*view.span);
 assert.equal(zoomMapAt(center,span,1,.5,.5).span,64);assert.equal(zoomMapAt(center,span,99999,.5,.5).span,1536);
});
test('cartography keeps unknown pixels transparent and distinguishes real water depths and chapter atlas families',()=>{
 const field=chapterField(),mask=new Uint8Array(512);mask[0]=1;const rgba=mapRaster(mask,0,0,field);assert.equal(rgba.filter((n,i)=>i%4===3&&n===255).length,1);
 const family=code=>{const p=handcraftedSite(code);return chapterGroundFamily(field,p.x,p.z,field.roadHeightAt(p.x,p.z),field.preset.waterLevel);};
 assert.equal(family('L06'),2);assert.equal(family('L05'),6);assert.equal(family('L13b'),2);assert.equal(family('L16N'),5);
 const flooded={...field,preset:field.preset,roadHeightAt:(x,z)=>x<8?-1:-5,waterLevelAt:()=>0};mask[0]=3;
 const depths=mapRaster(mask,0,0,flooded);assert.ok(depths[0]>depths[4]);assert.ok(depths[1]>depths[5]);
});
import {visibleVillageBuildings} from '../src/openworld/village-map-buildings.ts';
test('village map signs follow relocated buildings and require exploration of the whole rotated footprint',()=>{
 const moved={id:'public:tool_shop:moved',kind:'tool_shop',x:-60,z:10,rotation:1};
 assert.equal(visibleVillageBuildings(()=>false,[moved]).length,0);
 assert.equal(visibleVillageBuildings((x,z)=>Math.hypot(x+60,z-10)<2,[moved]).length,0);
 const a=visibleVillageBuildings(()=>true,[moved])[0];assert.equal(a.x,-60);assert.equal(a.z,10);assert.equal(a.width,6);assert.equal(a.depth,8);assert.equal(a.symbol,'tools');
 assert.equal(visibleVillageBuildings(()=>true,[{...moved,id:'owned:shop'},{...moved,x:1000}]).length,0);
});
