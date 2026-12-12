import fs from 'node:fs';
import * as THREE from 'three';
import {loadSpriteAssets} from '../src/openworld/sprite-assets.ts';
import {StoryWorld} from '../src/openworld/story-world.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
const urls=new Set(),missing=new Set();
const context=new Proxy({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(1024*1024*4)}),createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key]:()=>{}});
globalThis.document={createElement:()=>({width:0,height:0,style:{},getContext:()=>context,append(){},remove(){}})};
globalThis.innerWidth=1280;globalThis.innerHeight=720;
THREE.TextureLoader.prototype.load=function(url,onLoad){urls.add(url);if(!fs.existsSync('public'+url))missing.add(url);const t=new THREE.Texture();t.image={width:1024,height:1024};queueMicrotask(()=>onLoad?.(t));return t;};
await loadSpriteAssets(true);
const errors=[],visited=[];
for(const awake of [false,true]){
 const game=new AdventureSession();game.story.sideDone[awake?'add':'delete']('side:bridge');
 if(awake){game.story.completed.add('main:10_heart');game.story.completed.add('main:11_second_light');game.chapter.puzzles.solved.add('purify');game.story.events.add('rot');game.chapter.puzzles.rootLit.fill(true);game.chapter.puzzles.purifyBurned.fill(true);game.chapter.puzzles.purifyLit.fill(true);}
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,chapterOne:true,generationVersion:2},20261125);
 field.platformHeightAt=(x,z,base)=>game.chapter.platformAt(x,z,base,field.preset.waterLevel,(gx,gz)=>field.groundHeightAt(gx,gz));
 const world=new StoryWorld(field,game),camera=new THREE.PerspectiveCamera();camera.position.set(65,53,65);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 for(const site of HANDCRAFTED_SITES){try{const p={x:site.x,y:field.heightAt(site.x,site.z),z:site.z};for(let i=0;i<6;i++)world.update(p,.05,true,true,awake?23.5:12,camera);visited.push({site:site.code,awake});}catch(error){errors.push({site:site.code,awake,error:String(error)});}}
 world.dispose();
}
const report={scope:'CPU scene construction and requested image paths only; canvas pixels and WebGL rendering are not validated.',requested:urls.size,missing:[...missing],visited,errors};fs.writeFileSync('docs/art-style-audit/site-load-paths.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({requested:urls.size,missing:[...missing],visited:visited.length,errors},null,2));
