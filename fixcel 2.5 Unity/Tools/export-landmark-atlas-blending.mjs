import fs from 'node:fs/promises';import path from 'node:path';
import {root,load} from './web-export-runtime.mjs';
const [{WORLD_PRESETS},{TerrainField},{StoryWorld},{AdventureSession},{HANDCRAFTED_SITES},{loadSpriteAssets}]=await Promise.all(['presets','terrain','story-world','adventure-session','handcrafted-sites','sprite-assets'].map(load));
await loadSpriteAssets(true);
const names=new Set(['fx_moon_rays.png','fx_whisper_motes.png','fx_silver_foam.png','fx_beacon_safezone.png']);
for(const seed of [20261125,42,701]){
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed),game=new AdventureSession();game.worldGeneration=2;
 const story=new StoryWorld(field,game),source=new Map();
 for(const site of HANDCRAFTED_SITES){if(site.kind==='village')continue;const group=story.build(site);group.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const map=o.material.map?.userData.sourcePath??'',name=path.basename(map);if(!names.has(name))return;const key=site.code+'|'+name,blend=o.material.blending;if(source.has(key)&&source.get(key)!==blend)throw Error('Conflicting original atlas blending '+key);source.set(key,blend);});}
 const file=path.join(root,'Assets/StreamingAssets/Fixcel25D/ExactScene/scene-'+seed+'.json'),scene=JSON.parse(await fs.readFile(file,'utf8'));let count=0;
 for(const site of scene.sites)for(const mesh of site.meshes){const name=path.basename(mesh.map);if(!names.has(name))continue;const key=site.id+'|'+name;if(!source.has(key))throw Error('Missing source blending '+key);mesh.blending=source.get(key);count++;}
 await fs.writeFile(file,JSON.stringify(scene));console.log('SOURCE_ATLAS_BLENDING',seed,count,[...source]);
}
