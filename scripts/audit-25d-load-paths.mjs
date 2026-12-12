import fs from 'node:fs';
import * as THREE from 'three';
import {loadSpriteAssets} from '../src/openworld/sprite-assets.ts';
import {StoryWorld} from '../src/openworld/story-world.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
// Audit CPU construction and filesystem paths only; this is not a WebGL or image-quality check.
const urls=new Set(),missing=new Set(),warnings={};
const originalWarn=console.warn;console.warn=(...args)=>{const message=args.map(String).join(' ');warnings[message]=(warnings[message]??0)+1;};
const context=new Proxy({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(1024*1024*4)}),createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key]:()=>{}});
globalThis.document={createElement:()=>({width:0,height:0,style:{},getContext:()=>context,append(){},remove(){}})};
globalThis.innerWidth=1280;globalThis.innerHeight=720;
THREE.TextureLoader.prototype.load=function(url,onLoad){urls.add(url);if(!fs.existsSync('public'+url))missing.add(url);const t=new THREE.Texture();t.image={width:1024,height:1024};queueMicrotask(()=>onLoad?.(t));return t;};
await loadSpriteAssets(true);
const {stripTypeScriptTypes}=await import('node:module');
let propSource=fs.readFileSync(new URL('../src/openworld/props.ts',import.meta.url),'utf8');
propSource=propSource.replace(/from '([^']+)'/g,(_,path)=>'from '+JSON.stringify(path.startsWith('.')?new URL('../src/openworld/'+path.slice(2)+(path.endsWith('.ts')?'':'.ts'),import.meta.url).href:import.meta.resolve(path)));
const {buildPropTemplate}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(propSource)).toString('base64'));
const {originForestRules}=await import('../src/openworld/forest.ts');
const rules=new Map([...Object.values(WORLD_PRESETS).flatMap(preset=>preset.props),...originForestRules()].map(rule=>[rule.kind,rule]));
const propVariants=[];
for(const rule of rules.values()){
 const template=buildPropTemplate(rule.kind,rule);
 const painted=template.parts.filter(part=>!part.groundShadow);
 propVariants.push({kind:rule.kind,flat:painted.length>0&&painted.every(part=>part.billboard&&part.geometry.type==='PlaneGeometry')});
 for(const geometry of new Set(template.parts.map(part=>part.geometry)))geometry.dispose();
 for(const material of new Set(template.parts.map(part=>part.material)))material.dispose();
}
const errors=[],visited=[];
for(const awake of [false,true]){
 const game=new AdventureSession();game.survival.elapsed=(awake?6+(23.5-8)/24:(12-8)/24)*1200;if(awake)for(let i=0;i<5;i++)game.story.petrified.add(i);game.story.sideDone[awake?'add':'delete']('side:bridge');
 if(awake){game.story.completed.add('main:10_heart');game.story.completed.add('main:11_second_light');game.chapter.puzzles.solved.add('purify');game.story.events.add('rot');game.chapter.puzzles.rootLit.fill(true);game.chapter.puzzles.purifyBurned.fill(true);game.chapter.puzzles.purifyLit.fill(true);}
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,chapterOne:true,generationVersion:2},20261125);
 field.platformHeightAt=(x,z,base)=>game.chapter.platformAt(x,z,base,field.preset.waterLevel,(gx,gz)=>field.groundHeightAt(gx,gz));
 const world=new StoryWorld(field,game),camera=new THREE.PerspectiveCamera();camera.position.set(65,53,65);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 for(const site of HANDCRAFTED_SITES){try{const p={x:site.x,y:field.heightAt(site.x,site.z),z:site.z};for(let i=0;i<6;i++)world.update(p,.05,true,true,awake?23.5:12,camera);if(!world.models.has(site.id))throw Error('Target site was not constructed');visited.push({site:site.code,awake,constructed:true});}catch(error){errors.push({site:site.code,awake,error:String(error)});}}
 world.dispose();
}
const report={scope:'CPU scene construction and requested image paths only; canvas pixels and WebGL rendering are not validated.',requested:urls.size,missing:[...missing],visited,errors,warnings,propVariants};fs.writeFileSync('docs/art-style-audit/site-load-paths.json',JSON.stringify(report,null,2)+'\n');console.warn=originalWarn;console.log(JSON.stringify({requested:urls.size,missing:[...missing],visited:visited.length,errors,flatPropKinds:propVariants.filter(p=>p.flat).length,propKinds:propVariants.length},null,2));if(missing.size||errors.length||propVariants.some(p=>!p.flat))process.exitCode=1;
