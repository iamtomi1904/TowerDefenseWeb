import fs from 'node:fs/promises';import path from 'node:path';import {root,load,THREE} from './web-export-runtime.mjs';
const {AdventureSession}=await load('adventure-session'),{ChapterMagicView}=await load('chapter-magic-view');
const g=new AdventureSession(),chapter=g.chapter,view=new ChapterMagicView(),camera=new THREE.PerspectiveCamera();
camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);g.magic.promote(2);g.magic.known.add('root_bridge');g.activeHomestead.pay=()=>true;
const geometry=view.branchGeometry,art={vertices:Array.from(geometry.attributes.position.array),normals:Array.from(geometry.attributes.normal.array),uv:Array.from(geometry.attributes.uv.array),indices:Array.from(geometry.index.array),color:view.branchMaterial.color.toArray()};
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/root-bridge-art.json'),JSON.stringify(art));
const world={heightAt:()=>-4,waterLevel:0,blocked:()=>false,biomeAt:()=>({temp:.6}),isFlat:()=>true},cases=[];
for(let i=0;i<8;i++)for(const length of [0,.5,8,12,40]){
 const from={x:1000+i*20,y:5.2,z:1000},target={x:from.x+Math.sin(i*Math.PI/4)*length,y:30,z:from.z+Math.cos(i*Math.PI/4)*length};
 g.magic.mana=80;g.magic.cooldowns={};g.magic.buffs.clear();chapter.cast('root_bridge',from,target);const bridge=structuredClone(chapter.bridge),samples=[];
 const dx=bridge.to.x-bridge.from.x,dz=bridge.to.z-bridge.from.z,d=Math.hypot(dx,dz)||1;
 for(const along of [-.1,0,.5,1,1.1])for(const across of [-1.101,-1.099,0,1.099,1.101])for(const ground of [-4,9]){const x=from.x+dx*along+dz/d*across,z=from.z+dz*along-dx/d*across;const height=chapter.platformAt(x,z,ground,0,()=>ground);samples.push({x,z,ground,exists:height!==undefined,height:height??0});}
 view.update(g,new THREE.Vector3(from.x,from.y,from.z),camera,0);view.root.updateMatrixWorld(true);const matrices=view.bridge.children.map(node=>({values:node.matrixWorld.toArray()})),ticks=[];
 for(const dt of [.1,.05,4,10,5.849, .0011]){chapter.tick(dt,from,world);ticks.push({dt,hasState:!!chapter.bridge,state:chapter.snapshot().bridge});}
 cases.push({from,target,bridge,samples,matrices,ticks});
}
const restores=[];
for(const remaining of [-1,0,.1,20,20.0001])for(const length of [0,12,12.1,12.1001]){const input={from:{x:1000,y:5,z:1000},to:{x:1000+length,y:6,z:1000},remaining};chapter.restore({version:1,bridge:input});restores.push({input,hasState:!!chapter.bridge,state:chapter.snapshot().bridge});}
for(const bad of [{from:{x:1e6,y:0,z:0},to:{x:1e6,y:0,z:0},remaining:2},{from:null,to:{x:0,y:0,z:0},remaining:2}]){chapter.restore({version:1,bridge:bad});restores.push({input:bad,missingFrom:!bad.from,hasState:!!chapter.bridge,state:chapter.snapshot().bridge});}
view.dispose();await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/root-bridge-reference.json'),JSON.stringify({cases,restores}));console.log('ROOT_BRIDGE_EXPORTED',cases.length,'cast cases',restores.length,'restore cases');

