import fs from 'node:fs/promises';import path from 'node:path';import {root,load,THREE} from './web-export-runtime.mjs';import {capture} from './cave-mesh-export.mjs';
const {CATALOG_FURNITURE}=await load('catalog-data'),{redrawnProp,loadSpriteAssets}=await load('sprite-assets'),{furnitureExtent}=await load('art-style'),{architectureFor}=await load('building-architecture'),{createLitSpriteMaterial}=await load('sprite-lighting');await loadSpriteAssets(true);const {attachGroundedBuilding,updateGroundedBuilding}=await load('building-ground-projection'),{FARM_BUILDING_ART}=await load('farm-building-art'),{ORIGIN_LIFE_ART}=await load('origin-life-art');
const {setupCivicLamp}=await load('civic-lamp');const camera=new THREE.OrthographicCamera();camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld();const {architectureBodyColliders}=await load('architecture-colliders');const entries=[],skipped=[];
for(const kind of Object.keys(CATALOG_FURNITURE)){if(['glass_furnace','glass_bench','tanning_rack','pen_gate','fence','irrigation_canal','stone_path','wood_bridge','stone_bridge'].includes(kind)){skipped.push(kind);continue;}for(let rotation=0;rotation<4;rotation++){const art=redrawnProp('furn_'+kind,rotation);if(!art){skipped.push(kind);break;}const extent=furnitureExtent(kind),definition=architectureFor(kind),metadata=definition?(FARM_BUILDING_ART[definition.art]??ORIGIN_LIFE_ART[definition.art]):undefined,height=metadata?extent*metadata.height/metadata.width:extent,g=new THREE.PlaneGeometry(extent,height);g.translate(0,((metadata?.foot??1)-.5)*height,0);const mesh=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));mesh.name='painted-station';if(kind==='lamp_post'&&art.glowMap)setupCivicLamp(mesh.material,art.glowMap);mesh.layers.set(1);mesh.quaternion.copy(camera.quaternion);if(definition){attachGroundedBuilding(mesh,definition.art,extent,rotation,{width:definition.width,depth:definition.depth});updateGroundedBuilding(mesh,camera);}const group=new THREE.Group();group.add(mesh);const site=await capture(group,kind+':'+rotation);for(const captured of site.meshes)captured.buildingWindows=!!mesh.material.userData.buildingWindows;const body=architectureBodyColliders({kind,x:0,z:0,rotation});entries.push({kind,rotation,meshes:site.meshes,lights:[],colliders:body.length?body:[{x:0,z:0,radius:kind==='workbench'?.9:.6}]});}}
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/outdoor-stations.json'),JSON.stringify({entries,skipped:[...new Set(skipped)]}));console.log('OUTDOOR_STATIONS',entries.length,'skipped',[...new Set(skipped)].join(','));

await import('./export-custom-stations.mjs');

await import('./export-fence-stations.mjs');

await import('./export-path-stations.mjs');

await import('./export-canal-stations.mjs');

await import('./export-built-bridges.mjs');
