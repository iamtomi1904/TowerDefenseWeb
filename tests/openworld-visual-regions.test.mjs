import test from 'node:test';
import assert from 'node:assert/strict';
import {HANDCRAFTED_SITES,handcraftedSite} from '../src/openworld/handcrafted-sites.ts';
import {visualCoverage,visualRegionAt} from '../src/openworld/visual-regions.ts';
import {FLOWER_FIELDS,scatterFlowers} from '../src/openworld/flower-density.ts';
import {chapterGroundSample} from '../src/openworld/chapter-ground.ts';
import {chapterField} from '../scripts/check-handcrafted-sites.mjs';

test('all 26 visual radii are separate from the previous gameplay/flat radii',()=>{
 const area=[18,6,36,35,24,16,12,40,12,22,18,70,8,90,18,28,55,12,12,12,12,20,12,24,28,18];
 const flat=[0,0,0,26,10,16,10,0,0,14,0,60,4,0,18,8,45,8,8,8,8,12,6,12,12,10];
 assert.deepEqual(HANDCRAFTED_SITES.map(s=>s.areaRadius),area);assert.deepEqual(HANDCRAFTED_SITES.map(s=>s.flatRadius),flat);
 for(const s of HANDCRAFTED_SITES){assert.ok(s.visualRadius>0&&s.heroRadius>s.visualRadius&&s.fadeRadius>s.heroRadius);assert.ok(s.palette.length>=3);assert.equal(visualCoverage(s,s.x,s.z),1);assert.equal(visualCoverage(s,s.x+s.fadeRadius,s.z),0);}
 const meadow=handcraftedSite('L05');assert.deepEqual([meadow.visualRadius,meadow.heroRadius,meadow.fadeRadius],[22,70,100]);
});
test('visual overlap never adds density and the smaller sacred landmark remains an accent inside a larger region',()=>{
 for(const [x,z]of [[0,0],[80,50],[-458,474],[420,-380]]){const sample=visualRegionAt(x,z);assert.ok(sample.site);assert.ok(sample.weight>0&&sample.weight<=1);}
 assert.equal(visualRegionAt(-458,474).site.code,'L13b');assert.equal(visualRegionAt(420,-380).site.code,'L12b');
});
test('Lam Meadow reaches at least 1.8 flowers per core/hero tile with six species and a 6000-instance ceiling',()=>{
 const spec=FLOWER_FIELDS.find(f=>f.code==='L05'),flowers=scatterFlowers(spec,20261125);assert.equal(spec.species.length,6);assert.ok(flowers.length>=5600&&flowers.length<=6000);
 const core=flowers.filter(p=>Math.hypot(p.x-spec.cx,p.z-spec.cz)<22).length/(Math.PI*22*22/4),hero=flowers.filter(p=>{const r=Math.hypot(p.x-spec.cx,p.z-spec.cz);return r>=22&&r<50;}).length/(Math.PI*(50*50-22*22)/4);
 assert.ok(core>=1.8);assert.ok(hero>=1.8);assert.ok(flowers.filter(p=>p.species<=1).length/flowers.length>=.45);
 assert.ok(flowers.filter(p=>p.sparkle).length/flowers.length>.18);assert.deepEqual(flowers,scatterFlowers(spec,20261125));
});
test('the flower ground has a ten-unit continuous fade and the village uses its own ground family',()=>{
 const field=chapterField(),site=handcraftedSite('L05'),at=d=>chapterGroundSample(field,site.x+d,site.z,2,-.25);
 assert.equal(at(0).family,6);assert.equal(at(66).family,6);assert.ok(at(66).blend>at(72).blend);assert.ok(at(72).blend>0&&at(72).blend<1);
 const village=handcraftedSite('L03');assert.equal(chapterGroundSample(field,village.x,village.z,2,-.25).family,7);
});
