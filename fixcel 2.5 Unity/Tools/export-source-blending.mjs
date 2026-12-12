import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {root,web,load,THREE} from './web-export-runtime.mjs';import {geometry} from './source-geometry-id.mjs';
const [{WORLD_PRESETS},{TerrainField},{StoryWorld},{RealmWorld},{AdventureSession},{HANDCRAFTED_SITES},{loadSpriteAssets}]=await Promise.all(['presets','terrain','story-world','realm-world','adventure-session','handcrafted-sites','sprite-assets'].map(load));
await loadSpriteAssets(true);
const camera=new THREE.PerspectiveCamera();camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
const sharp=createRequire(path.join(web,'package.json'))('sharp');const textureKeys=new WeakMap();
async function sourceTextureKey(texture){if(!texture)return '';if(texture.userData.sourcePath)return texture.userData.sourcePath;if(textureKeys.has(texture))return textureKeys.get(texture);const im=texture.image;let bytes;if(im?.toBuffer)bytes=im.toBuffer('image/png');else if(im?.data instanceof Uint8Array&&im.data.length===im.width*im.height*4)bytes=await sharp(Buffer.from(im.data.buffer,im.data.byteOffset,im.data.byteLength),{raw:{width:im.width,height:im.height,channels:4}}).png().toBuffer();else return null;const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,24),key='ExactScene/generated/'+hash+'.png';textureKeys.set(texture,key);return key;}
const reports=[];
for(const seed of [20261125,42,701]){
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed),game=new AdventureSession();game.worldGeneration=2;game.survival.elapsed=200;
 const story=new StoryWorld(field,game),groups=[];
 for(const site of HANDCRAFTED_SITES)if(site.kind!=='village'){const group=story.build(site);story.root.add(group);groups.push({id:site.code,group});}
 const realm=new RealmWorld(field,game);realm.sync({x:-80,y:field.heightAt(-80,0),z:0},camera,0);groups.push({id:'L03',group:realm.root});
 const file=path.join(root,'Assets/StreamingAssets/Fixcel25D/ExactScene/scene-'+seed+'.json'),scene=JSON.parse(await fs.readFile(file,'utf8'));let matched=0,additive=0;const unresolved=[];
 for(const site of scene.sites){const source=groups.find(g=>g.id===site.id);if(!source)continue;const definitions=new Map();
  const objects=[];source.group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.geometry)objects.push(o);});for(const o of objects){const m=o.material,textureKey=await sourceTextureKey(m.map);if(textureKey===null)continue;const key=geometry(o.geometry)+'|'+m.type+'|'+textureKey;if(!definitions.has(key))definitions.set(key,new Set());definitions.get(key).add(m.blending);}
  for(const mesh of site.meshes){if(!mesh.transparent||mesh.customShader)continue;const key=mesh.geometry+'|'+mesh.materialType+'|'+mesh.map,values=definitions.get(key);if(!values||values.size!==1){unresolved.push({site:site.id,name:mesh.name,map:mesh.map});continue;}const blend=[...values][0];if(blend!==1&&blend!==2)throw Error('Unsupported source blend '+blend);mesh.blending=blend;matched++;if(blend===2)additive++;}
 }
 await fs.writeFile(file,JSON.stringify(scene));reports.push({seed,matched,additive,unresolved});console.log('SOURCE_BLEND_MIGRATION',seed,matched,'additive',additive,'unresolved',unresolved.length);
}
await fs.writeFile(path.join(root,'Docs/source-blending-migration.json'),JSON.stringify({scope:'Unambiguous geometry/material/map matches; unmatched runtime layers retained unchanged; generated canvas PNG hashes compared',reports},null,2));
