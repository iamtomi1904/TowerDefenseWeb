import {ImageData} from '@napi-rs/canvas';globalThis.ImageData=ImageData;
import fs from 'node:fs/promises';import path from 'node:path';import {root,web,load,THREE} from './web-export-runtime.mjs';
const {DEFAULT_CHARACTER_PRESET}=await load('presets'),{HERO_ACTION_DURATION}=await load('hero-poses'),{MAX_WADING_DEPTH}=await load('water');
const character=await fs.readFile(path.join(web,'src/openworld/character.ts'),'utf8'),rootDepth=Number(character.match(/const SWIM_ROOT_DEPTH=([.\d]+)/)[1]),lift=rootDepth-Number(character.match(/const SWIM_SPRITE_LIFT=SWIM_ROOT_DEPTH-([.\d]+)/)[1]);
const tower=await load('watchtower');
const definition={...DEFAULT_CHARACTER_PRESET,maxWadingDepth:MAX_WADING_DEPTH,swimRootDepth:rootDepth,swimLift:lift,actions:Object.entries(HERO_ACTION_DURATION).map(([action,duration])=>({action,duration}))};
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/movement-definition.json'),JSON.stringify(definition));
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/tower-traversal.json'),JSON.stringify({x:tower.TOWER_SUMMIT.x,z:tower.TOWER_SUMMIT.z,height:tower.TOWER_HEIGHT,steps:tower.TOWER_STEPS}));
const {loadSpriteAssets,sharedAvatarFrame}=await load('sprite-assets');await loadSpriteAssets(false);
const {ExplorerCharacter}=await load('character');
function ground(id,x,z){if(id==='stairs')return Math.max(0,Math.floor((x-100)/.8))*.22;if(id==='cliff')return x>=103?2:0;if(id==='ledge')return x<103?3:0;if(id==='pool')return x<103?1.2:x<106?.7:-1;if(id==='tower')return tower.towerHeightAt(x,z,2)??2;return 0;}
const camera=new THREE.OrthographicCamera();camera.position.set(-36.742346,30,-36.742346);camera.lookAt(0,0,0);camera.updateMatrixWorld();
const poses=new Map();for(const action of Object.keys(HERO_ACTION_DURATION))for(let d=0;d<4;d++)for(let f=0;f<4;f++)poses.set(sharedAvatarFrame('lam',action,d,f).map,{action,direction:d,frame:f});
const cases=[];
for(const id of ['flat','stairs','cliff','ledge','pool','tower','actions','collision']){
 const hero=new ExplorerCharacter(DEFAULT_CHARACTER_PRESET);hero.equippedWeapon=null;
 const field={preset:{forestLandscape:true,waterLevel:id==='pool'?1:-10},heightAt:(x,z)=>ground(id,x,z),groundHeightAt:()=>id==='tower'?2:0,waterLevelAt:()=>id==='pool'?1:-10};
 const start=id==='tower'?{x:-262,z:-254}:{x:100,z:100};hero.placeAt(start.x,start.z,field);
 const colliders=id==='collision'?[{x:102,z:100,radius:1},{x:102.3,z:101.5,radius:.7}]:[];
 const steps=[];
 for(let i=0;i<480;i++){
  const dt=[1/60,.02,.0125,.05][i%4],input=id==='tower'?new THREE.Vector2(Math.sin(i*.025),Math.cos(i*.025)):new THREE.Vector2(i<250?1:i<350?0:-1,id==='collision'?.25:i<100?0:i<180?.3:0);
  if(input.lengthSq()>1)input.normalize();const sprint=i>=70&&i<220,jump=i===40||i===140||i===320;
  let action=null;if(id==='actions'&&i%18===0){action=Object.keys(HERO_ACTION_DURATION)[Math.floor(i/18)%Object.keys(HERO_ACTION_DURATION).length];hero.beginAction(hero.root.position,action);}
  const hit=id==='actions'&&i===275,impact=id==='actions'&&i===278;if(hit)hero.playHitAnimation();if(impact)hero.pauseOnImpact();
  hero.usingTool=id==='actions'&&i>450;hero.swimExhausted=id==='pool'&&i>210;hero.movementFactor=id==='flat'&&i>370?.65:1;
  const yaw=id==='tower'?Math.PI/4:Math.PI/2;hero.update(dt,input,yaw,sprint,jump,field,colliders);
  camera.position.set(hero.root.position.x-36.742346,hero.root.position.y+30,hero.root.position.z-36.742346);hero.faceCamera(camera);
  const pose=poses.get(hero.sprite.material.map);if(!pose)throw Error('Unrecognized actual source sprite');
  steps.push({triggerAction:action,dt,inputX:input.x,inputZ:input.y,yaw,sprint,jump,action,hit,impact,usingTool:hero.usingTool,exhausted:hero.swimExhausted,factor:hero.movementFactor,x:hero.root.position.x,y:hero.root.position.y,z:hero.root.position.z,velocityY:hero.velocityY,speed:hero.speed,facing:hero.facingAngle,anim:hero.animTime,grounded:hero.grounded,swimming:hero.isSwimming,wading:hero.isWading,running:hero.isSprinting,spriteLift:hero.sprite.position.y,...pose});
 }
 cases.push({id,start,colliders,steps});hero.dispose();
}
const samples=[];for(let x=-280;x<=-256;x+=.4)for(let z=-272;z<=-248;z+=.4){const h=tower.towerHeightAt(x,z,2);samples.push({x,z,hasHeight:h!==undefined,height:h??0});}
const guards=[];for(const s of tower.TOWER_STEPS)for(let a=0;a<12;a++){const from={x:s.x,y:2+s.rise,z:s.z},to={x:s.x+Math.sin(a*Math.PI/6)*1.2,z:s.z+Math.cos(a*Math.PI/6)*1.2};guards.push({from,to,expected:tower.safeTowerMove(from,to,2)});}
const output=path.join(root,'Assets/Fixcel25D/Editor/Fixtures');await fs.mkdir(output,{recursive:true});await fs.writeFile(path.join(output,'hero-movement.json'),JSON.stringify({cases,samples,guards}));
console.log('SOURCE_HERO_MOVEMENT_EXPORTED states='+cases.reduce((n,c)=>n+c.steps.length,0)+' towerSamples='+samples.length+' guards='+guards.length);
