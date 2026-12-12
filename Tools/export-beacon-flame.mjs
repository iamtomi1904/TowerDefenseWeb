import fs from 'node:fs/promises';import path from 'node:path';
import {root,load,THREE} from './web-export-runtime.mjs';import {geometry} from './source-geometry-id.mjs';
const [{WORLD_PRESETS},{TerrainField},{StoryWorld},{AdventureSession},{HANDCRAFTED_SITES},{loadSpriteAssets}]=await Promise.all(['presets','terrain','story-world','adventure-session','handcrafted-sites','sprite-assets'].map(load));await loadSpriteAssets(true);
const reports=[],frames=[];const camera=new THREE.PerspectiveCamera();camera.position.set(-Math.sin(Math.PI/4)*Math.cos(Math.PI/6)*60,30,-Math.cos(Math.PI/4)*Math.cos(Math.PI/6)*60);camera.lookAt(0,0,0);const facing=camera.getWorldQuaternion(new THREE.Quaternion());
for(const seed of [20261125,42,701]){
 const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed),game=new AdventureSession();game.worldGeneration=2;
 const story=new StoryWorld(field,game),group=story.build(HANDCRAFTED_SITES.find(s=>s.kind==='beacon'));group.updateMatrixWorld(true);const flame=story.flame;if(!flame)throw Error('Missing original flame');
 if(flame.rotation.x||flame.rotation.y||flame.rotation.z||flame.scale.x!==1||flame.scale.y!==1||flame.scale.z!==1)throw Error('Flame rest transform changed');
 const light=flame.children.find(o=>o.isPointLight);if(!light||light.layers.mask!==1)throw Error("Original beacon light/layer changed");
 const scene=JSON.parse(await fs.readFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/ExactScene/scene-'+seed+'.json'),'utf8')),site=scene.sites.find(s=>s.id==='L01'),indices=[];
 const parts=[];flame.traverse(o=>{if(!o.isMesh)return;const candidates=site.meshes.map((m,i)=>({m,i})).filter(({m})=>m.geometry===geometry(o.geometry)&&m.map===(o.material.map?.userData.sourcePath??'')&&[12,13,14].every(i=>Math.abs(m.matrix[i]-o.matrixWorld.elements[i])<.0001));if(candidates.length!==1)throw Error('Ambiguous flame mesh '+candidates.length);indices.push(candidates[0].i);parts.push({index:candidates[0].i,position:o.position.toArray(),scale:o.scale.toArray()});}); if(indices.length<1)throw Error('Empty flame');const pivot=flame.getWorldPosition(flame.position.clone()).toArray();reports.push({seed,pivot,indices,parent:flame.parent.matrixWorld.toArray(),position:flame.position.toArray(),parts,light:{position:light.position.toArray(),color:light.color.toArray(),intensity:light.intensity,distance:light.distance,decay:light.decay}});console.log('BEACON_FLAME_SOURCE',seed,pivot,indices.length);
 const parentRotation=new THREE.Quaternion();
 for(const target of [[0,0],[-80,0],[16,-8],[164,-126],[0,-566]])for(const elapsed of [0,.13,.4,1.2]){
  const length=Math.hypot(...target),basis=camera.matrixWorld.elements,horizontal=length?(target[0]*basis[0]+target[1]*basis[2])/length:0,vertical=length?(target[0]*basis[4]+target[1]*basis[6])/length:0;
  flame.rotation.z=-horizontal*.28;flame.scale.y=.95+vertical*.18+Math.sin(elapsed*6)*.08;group.updateMatrixWorld(true);
  group.traverse(o=>{if(!o.userData.landmark25d&&!o.geometry?.userData.landmark25d)return;o.parent.getWorldQuaternion(parentRotation);o.quaternion.copy(parentRotation.invert()).multiply(facing);});group.updateMatrixWorld(true);
  const child=flame.children.find(o=>o.isMesh);frames.push({seed,target:[target[0],0,target[1]],elapsed,facing:facing.toArray(),matrix:child.matrixWorld.toArray(),lightPosition:light.getWorldPosition(new THREE.Vector3()).toArray()});
 }
}
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/beacon-flame.json'),JSON.stringify({seeds:reports}));



await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/beacon-flame.json'),JSON.stringify({frames}));


