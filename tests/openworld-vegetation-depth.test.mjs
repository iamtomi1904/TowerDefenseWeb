import test from 'node:test';
import assert from 'node:assert/strict';
import {TerrainField} from '../src/openworld/terrain.ts';
import {flowerPlantY} from '../src/openworld/flower-placement.ts';
test('habitats use local elevated water and the bed instead of a bridge deck',()=>{
 const field=new TerrainField({forestLandscape:true,spawnHeight:0,waterLevel:-.25,tileSize:2,stepHeight:.85,spawnFlatRadius:14,maxHeight:16},42);
 field.groundHeightAt=()=>3;field.heightAt=()=>10;field.waterLevelAt=()=>4;field.slopeAt=()=>0;
 assert.equal(field.habitatAt(200,100).soil,'shallow_water');
 field.waterLevelAt=()=>6;assert.equal(field.habitatAt(200,100).soil,'deep_water');
});
test('rooted flowers stay on the bed while lotus stays at the local water surface',()=>{
 const field={seed:42,groundHeightAt:()=>3,heightAt:()=>10,waterLevelAt:()=>4,slopeAt:()=>0};
 assert.equal(flowerPlantY('nature_moon_kelp',field,0,0),3);
 assert.equal(flowerPlantY('nature_blue_bell',field,0,0),3);
 assert.equal(flowerPlantY('nature_moon_lotus',field,0,0),4.035);
});
