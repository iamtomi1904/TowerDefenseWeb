import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {MeshStandardMaterial,Texture} from 'three';
import {setupCivicLamp,updateCivicLamp} from '../src/openworld/civic-lamp.ts';
import {architectureFor,architectureIcon} from '../src/openworld/building-architecture.ts';
import {orientedBuildingArt,PUBLIC_BUILDING_ART} from '../src/openworld/public-building-art.ts';
import {itemArt} from '../src/openworld/item-art.ts';

test('village and player lamp definitions use one registered four-view sprite family',()=>{
 const d=architectureFor('lamp_post');assert.equal(d.art,'village_lamp_post');assert.equal(itemArt('furn_lamp_post'),architectureIcon(d.art));
 for(let r=0;r<4;r++)assert.equal(PUBLIC_BUILDING_ART[orientedBuildingArt(d.art,r)].glow,true);
});

test('emissive masks cover only the cyan glass and never spill outside the actual lamp',async()=>{
 for(let r=0;r<4;r++){const key=orientedBuildingArt('village_lamp_post',r),base=await sharp('public'+PUBLIC_BUILDING_ART[key].world).ensureAlpha().raw().toBuffer(),glow=await sharp('public'+PUBLIC_BUILDING_ART[key].world.replace('.png','-glow.png')).ensureAlpha().raw().toBuffer();assert.equal(glow.length,base.length);let visible=0,lit=0;
  for(let i=0;i<base.length;i+=4){if(base[i+3])visible++;if(glow[i+3]){lit++;assert.equal(base[i+3],255);assert.ok(glow[i+1]>glow[i]);assert.ok(glow[i+2]>glow[i]);}else assert.equal(glow[i]+glow[i+1]+glow[i+2],0);}
  assert.ok(lit>20);assert.ok(lit<visible/4);
 }
});

test('lamp glass has a modest daytime emission and brightens for the same night hours as its ward',()=>{
 const material=new MeshStandardMaterial(),glow=new Texture();setupCivicLamp(material,glow);assert.equal(material.emissiveMap,glow);const daytime=material.emissiveIntensity;
 updateCivicLamp(material,22);assert.ok(material.emissiveIntensity>daytime*10);updateCivicLamp(material,6);assert.equal(material.emissiveIntensity,daytime);assert.equal(material.userData.civicLamp,true);material.dispose();glow.dispose();
});
