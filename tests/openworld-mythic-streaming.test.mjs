import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {MythicFx} from '../src/openworld/mythic-fx.ts';
import {HANDCRAFTED_SITES,handcraftedSite} from '../src/openworld/handcrafted-sites.ts';
import {ARMILLARY_CENTER_HEIGHT,ARMILLARY_RINGS} from '../src/openworld/watchtower.ts';
import {logicalPixels} from '../src/openworld/logical-pixels.ts';

const field={seed:42,heightAt:()=>2,groundHeightAt:()=>1,waterLevelAt:()=>0};
const state={night:0,fullMoon:false,awake:false,purified:false,bridge:false,armillary:[1,3,5],hour:12,gardenAwake:false};
function scene(run,anchors=()=>[]){
 const load=THREE.TextureLoader.prototype.load,width=globalThis.innerWidth,height=globalThis.innerHeight;
 THREE.TextureLoader.prototype.load=()=>new THREE.Texture();globalThis.innerWidth=1920;globalThis.innerHeight=1080;
 const view=new MythicFx(field,()=>[],anchors),camera=new THREE.OrthographicCamera(-30,30,20,-20,.1,200);
 try{run(view,camera);}finally{view.dispose();THREE.TextureLoader.prototype.load=load;globalThis.innerWidth=width;globalThis.innerHeight=height;}
}
test('orbital stars share the rendered armillary centre, three ring radii and puzzle angles; every site respects the batch budget',()=>scene((view,camera)=>{
 view.update(.016,handcraftedSite('L07'),camera,state);
 const geometry=view.root.children.find(o=>o.name==='landmark-pixel-motes').geometry,style=geometry.getAttribute('fxStyle'),seeds=geometry.getAttribute('fxSeed'),positions=geometry.getAttribute('position');let stars=0;
 for(let i=0;i<geometry.drawRange.count;i++)if(style.getX(i)===7){const ring=stars%3;assert.ok(Math.abs(positions.getY(i)-(1+ARMILLARY_CENTER_HEIGHT))<.00001);assert.ok(Math.abs(seeds.getX(i)-ARMILLARY_RINGS[ring].radius)<.00001);assert.ok(Math.abs(seeds.getW(i)+state.armillary[ring]*Math.PI/4)<.00001);stars++;}
 assert.equal(stars,36);
 const runes=view.root.getObjectByName('landmark-floor-runes').geometry;assert.equal(runes.isInstancedBufferGeometry,true);assert.equal(runes.instanceCount,14);assert.equal(runes.getAttribute('fxCentre').isInstancedBufferAttribute,true);
 for(const site of HANDCRAFTED_SITES){view.update(2,site,camera,state);assert.ok(view.stats.particles<=600);}
 assert.deepEqual(logicalPixels(1920,1080),{width:1920,height:1080,scale:1});assert.deepEqual(logicalPixels(2560,1440),{width:2560,height:1440,scale:1});
 assert.deepEqual(logicalPixels(3840,2160),{width:3840,height:2160,scale:1});assert.deepEqual(logicalPixels(390,480),{width:390,height:480,scale:1});
}));
test('day/night and moon changes reuse a nearby beam; floating chains use actual rendered anchors and unload their GPU resources',()=>{
 const anchors=[{x:230,y:5,z:-310,phase:.91},{x:239,y:7,z:-315,phase:2.73},{x:235,y:6,z:-320,phase:4.55}];
 scene((view,camera)=>{
  const lake=handcraftedSite('L08');view.update(.016,lake,camera,state);const beam=view.root.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.material.uniforms?.fxNight);assert.ok(beam);assert.equal(beam.visible,false);
  view.update(.016,lake,camera,{...state,night:1,fullMoon:true,hour:21});assert.equal(beam.visible,true);assert.equal(view.root.children.includes(beam),true);
  view.update(.016,lake,camera,{...state,night:1,fullMoon:false,hour:22});assert.equal(beam.visible,false);
  view.update(.016,handcraftedSite('L20'),camera,state);const chains=view.root.getObjectByName('floating-stone-light-chains');assert.ok(chains);assert.equal(chains.geometry.getAttribute('position').count,6);assert.equal(chains.geometry.getAttribute('position').getY(0),5);assert.ok(Math.abs(chains.geometry.getAttribute('chainPhase').getX(1)-2.73)<.00001);
  let disposed=false;chains.geometry.addEventListener('dispose',()=>disposed=true);view.update(.016,{x:1000,z:1000},camera,state);assert.equal(disposed,true);assert.equal(view.root.getObjectByName('floating-stone-light-chains'),undefined);
 },()=>anchors);
});
test('world rune atlas has eight distinct transparent glyphs without the UI button background',async()=>{
 const {data,info}=await sharp(fileURLToPath(new URL('../public/openworld-art/chapter-ui/rune-particles.png',import.meta.url))).raw().toBuffer({resolveWithObject:true});assert.equal(info.width,256);assert.equal(info.height,32);assert.equal(info.channels,4);
 const masks=[];for(let i=0;i<8;i++){let ink=0;const mask=[];for(let y=0;y<32;y++)for(let x=0;x<32;x++){const alpha=data[(y*256+i*32+x)*4+3];mask.push(alpha);if(alpha)ink++;if(x<4||x>28||y<4||y>28)assert.equal(alpha,0);}assert.ok(ink>30&&ink<240);masks.push(mask.join(','));}assert.equal(new Set(masks).size,8);
});
