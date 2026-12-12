import fs from 'node:fs/promises';import path from 'node:path';
import {root,THREE,load} from './web-export-runtime.mjs';
const {ChapterMagicView}=await load('chapter-magic-view');
const camera=new THREE.PerspectiveCamera();camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
const view=new ChapterMagicView(),g={magic:{hasBuff:id=>id==='light'?light:shield},chapter:{spellEvents:[],effects:[],bridge:null}};
let light=false,shield=false;const states=[];
const pose=m=>({position:m.position.toArray(),scale:m.scale.toArray(),opacity:m.material.opacity,frame:m.userData.frame??0,
 corners:m.isMesh?[2,0,3,1].map(i=>new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld).toArray()).flat():[]});
for(let i=0;i<96;i++){
 const events=[];if(i===0||i===35){events.push('light');light=true;}if(i===4||i===18||i===46){events.push('shield');shield=true;}if(i===12||i===24||i===57)shield=false;if(i===73)light=false;
 const dt=[.01,.025,.05,.1][i%4],p=new THREE.Vector3(12+i*.015,3+Math.sin(i*.2)*.04,14-i*.02);
 g.chapter.spellEvents=events.map(id=>({id,from:{x:p.x,y:p.y,z:p.z},target:{x:p.x,y:p.y,z:p.z}}));
 view.update(g,p,camera,dt);view.root.updateMatrixWorld(true);
 states.push({dt,events,p:p.toArray(),light,shield,orb:pose(view.orb),shieldCard:pose(view.shield),circles:view.castCircles.map(c=>pose(c.mesh)),runes:view.castRunes.map(c=>pose(c.sprite)),bursts:view.bursts.map(c=>pose(c.mesh))});
}
const output=path.join(root,'Assets/Fixcel25D/Editor/Fixtures/spell-visual-reference.json');await fs.writeFile(output,JSON.stringify({states}));view.dispose();console.log('SOURCE_SPELL_VISUAL_STATES',states.length);
