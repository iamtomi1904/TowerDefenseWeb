import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {SILVER_LAKE,SILVER_FALLS,fallsChannel} from '../src/openworld/chapter-waterworks.ts';
import {silverFallsWater} from '../src/openworld/terrain-waterfall.ts';
test('Ho Bac is a broad deep source lake above three descending upstream terraces',()=>{
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,chapterOne:true,generationVersion:2},42),lake=SILVER_LAKE;
 assert.match(field.biomeLabelAt(lake.x,lake.z),/Hồ Bạc/);
 assert.ok(field.waterLevelAt(lake.x,lake.z)-field.groundHeightAt(lake.x,lake.z)>2);
 for(const [dx,dz]of [[20,0],[-20,0],[0,18],[0,-18]])assert.ok(field.waterLevelAt(lake.x+dx,lake.z+dz)>field.groundHeightAt(lake.x+dx,lake.z+dz));
 const xs=[224,276,308,334],waters=xs.map(x=>field.waterLevelAt(x,fallsChannel(x).z)),banks=xs.map(x=>field.groundHeightAt(x,SILVER_FALLS.z+31));
 for(let i=1;i<xs.length;i++){assert.ok(waters[i-1]>waters[i]+2);assert.ok(banks[i-1]>banks[i]+2);}
 const mesh=silverFallsWater(field),position=mesh.geometry.attributes.position;let highest=-Infinity;for(let i=0;i<position.count;i++)highest=Math.max(highest,position.getY(i));assert.ok(Math.abs(highest-waters[0])<.001);mesh.geometry.dispose();mesh.material.dispose();
});
