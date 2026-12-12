import fs from 'node:fs/promises';
import path from 'node:path';
import {root,load,THREE} from './web-export-runtime.mjs';
import {capture} from './cave-mesh-export.mjs';

const [{WORLD_PRESETS},{TerrainField},{AdventureSession},{RealmWorld},{loadSpriteAssets,chapterActorFrame},{villageActorFrame}]=await Promise.all(
  ['presets','terrain','adventure-session','realm-world','sprite-assets','village-life-art'].map(load)
);
await loadSpriteAssets(true);

const kinds=['man','woman','lau','mo','dong','chai','guard'];
const frames=[];
const camera=new THREE.PerspectiveCamera();
camera.position.set(-Math.sin(Math.PI/4)*Math.cos(Math.PI/6)*60,30,-Math.cos(Math.PI/4)*Math.cos(Math.PI/6)*60);
camera.lookAt(0,0,0);
camera.updateMatrixWorld(true);
const placements=[];

for(const seed of [20261125,42,701]){
  const field=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seed);
  const game=new AdventureSession();
  game.worldGeneration=2;
  game.survival.elapsed=200;
  const realm=new RealmWorld(field,game);
  realm.sync({x:-80,y:field.heightAt(-80,0),z:0},camera,0);
  realm.root.updateMatrixWorld(true);
  const reference=JSON.parse(await fs.readFile(path.join(root,`Assets/StreamingAssets/Fixcel25D/ExactScene/scene-${seed}.json`),'utf8'));
  const source=reference.sites.find(s=>s.id==='L03');

  for(let i=0;i<realm.npcs.length;i++){
    const n=realm.npcs[i],mesh=realm.npcViews[i];
    if(n.id==='npc:moc_linh_keeper'||n.id==='npc:hunter_khai')continue;
    const matrix=mesh.matrixWorld.elements;
    const indices=source.meshes.flatMap((m,j)=>!m.actor&&m.layerMask===2&&m.matrix.every((v,k)=>Math.abs(v-matrix[k])<1e-4)?[j]:[]);
    if(indices.length!==1)throw Error(`NPC static mapping ${seed} ${n.id}: ${indices.length}`);
    let kind=n.id==='town:origin:npc:elder'?'lau':n.id==='town:origin:npc:merchant'?'mo':n.id==='town:origin:npc:smith'?'dong':n.id==='town:origin:npc:fisher'?'chai':n.role==='guard'?'guard':null;
    if(!kind){
      const fine=villageActorFrame('man',24+Math.floor(realm.motion.get(n.id).phase*2)%8);
      kind=fine.map===mesh.material.map?'man':'woman';
    }
    placements.push({seed,...n,kind,home:realm.motion.get(n.id).home,sourceIndex:indices[0]});
  }

  if(!frames.length){
    const mesh=realm.npcViews[0];
    mesh.position.set(0,2.8*(.9-54/64),0);
    mesh.quaternion.copy(camera.quaternion);
    mesh.scale.set(1,1,1);
    for(const kind of kinds)for(let i=0;i<32;i++){
      const art=villageActorFrame(kind,i);
      mesh.material.map=art.map;
      mesh.material.normalMap=art.normalMap;
      mesh.material.emissiveMap=null;
      mesh.material.emissive.set('#000000');
      frames.push({kind,frame:i,mesh:(await capture(mesh,kind+':'+i)).meshes[0]});
    }
    for(let direction=0;direction<3;direction++)for(const action of ['walk','act'])for(let col=0;col<4;col++){
      const art=chapterActorFrame('npc_moc_linh',action,direction,col);
      if(!art)throw Error(`Moc Linh source pose missing ${action} ${direction}:${col}`);
      mesh.material.map=art.map;
      mesh.material.normalMap=art.normalMap;
      mesh.material.emissiveMap=art.glowMap??null;
      mesh.material.emissive.set(art.glowMap?'#9ff3ec':'#000000');
      mesh.material.emissiveIntensity=art.glowMap?1:0;
      const frame=direction*8+(action==='act'?4:0)+col;
      frames.push({kind:'moc_linh',frame,mesh:(await capture(mesh,`moc_linh:${action}:${direction}:${col}`)).meshes[0]});
    }
  }
}

await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/resident-visuals.json'),JSON.stringify({placements,frames}));
console.log('RESIDENT_VISUALS',placements.length,frames.length);
