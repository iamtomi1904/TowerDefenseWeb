import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {paintBase,paintHero,paintGarment,paintPortrait,WEARABLE_VISUALS,DOLL} from '../src/openworld/hero-doll.ts';
import {heroPose,heroHandSocket,HEAD_NECK_BY_VIEW,HERO_ACTIONS,combatAnimation,heldWeaponPose} from '../src/openworld/hero-poses.ts';
import {heroHead} from '../src/openworld/hero-head-pixels.ts';
import {harvestAnimation} from '../src/openworld/harvesting.ts';
import {AVATAR_IDS,avatarId,defaultOutfit,wornLayer} from '../src/openworld/avatar.ts';
import {GEAR} from '../src/openworld/survival.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';

const actions=HERO_ACTIONS;
const opaque=p=>{let n=0;for(let i=3;i<p.length;i+=4)if(p[i])n++;return n;};

test('only Lam and Phong are playable; both start in plain modular clothes',async()=>{
 assert.deepEqual(AVATAR_IDS,['lam','phong']);
 for(const hero of AVATAR_IDS){assert.deepEqual(defaultOutfit(hero),{body:'basic_shirt',legs:'basic_trousers',feet:'basic_boots'});assert.equal(wornLayer(hero,'body','bark_coat'),'bark_coat');assert.equal(wornLayer(hero,'body'),'basic_shirt');}
 for(const page of ['adventure.html','openworld.html']){
  const html=await fs.readFile('public/'+page,'utf8');for(const old of ['human','hooded'])assert.ok(!html.includes('value="'+old+'"')&&!html.includes('data-avatar="'+old+'"'));
 }
 const codex=await fs.readFile('public/adventure-encyclopedia.html','utf8');assert.ok(!codex.includes('human-sprite')&&!codex.includes('hooded-sprite'));
});

test('changing a clothing slot preserves identity and only changes that garment footprint in every pose',()=>{
 for(const hero of AVATAR_IDS)for(let d=0;d<4;d++)for(const action of actions){
  const identity=paintBase(hero,d,1,action),before=paintHero(hero,d,1,action),after=paintHero(hero,d,1,action,{body:'bark_coat'});
  assert.deepEqual(identity,paintBase(hero,d,1,action));assert.notDeepEqual(before,after);
  const plain=paintGarment('basic_shirt',d,1,action),bark=paintGarment('bark_coat',d,1,action);
  let changes=0;for(let i=0;i<before.length;i+=4)if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]||before[i+3]!==after[i+3]){assert.ok(plain[i+3]||bark[i+3],`${hero}/${d}/${action} changed outside body slot`);changes++;}
  assert.ok(changes>30);
 }
});

test('every wearable fits the shared rig; a new item is a data definition, without hero-specific art',()=>{
 for(const [id,gear]of Object.entries(GEAR))if(['head','body','legs','feet'].includes(gear.slot))assert.ok(WEARABLE_VISUALS[id==='bark_vest'?'bark_coat':id],id+' has no wearable definition');
 const id='test_dyed_shirt';WEARABLE_VISUALS[id]={...WEARABLE_VISUALS.basic_shirt,colors:['#302038','#673e70','#a774b0','#ddb7e0']};
 try{for(const hero of AVATAR_IDS)for(let d=0;d<4;d++)for(const action of actions)for(let col=0;col<4;col++){
  const p=paintHero(hero,d,col,action,{body:id});assert.equal(p.length,DOLL*DOLL*4);assert.ok(opaque(p)>1100);
  for(let n=3;n<p.length;n+=4)assert.ok(p[n]===0||p[n]===255);
  for(let x=0;x<DOLL;x++)assert.equal(p[(127*DOLL+x)*4+3],0,'feet clipped at frame edge');
 }}finally{delete WEARABLE_VISUALS[id];}
 assert.equal(paintGarment('not_a_garment',0,0,'walk'),null);
});

test('separate directional heads, stable ground pivot and tools use the actual animated hand',()=>{
 for(const hero of AVATAR_IDS){
  assert.deepEqual(paintPortrait(hero),paintHero(hero,0,0,'walk'));
  assert.notDeepEqual(paintHero(hero,1,0,'walk'),paintHero(hero,3,0,'walk'));
  for(const action of actions)for(let d=0;d<4;d++)for(let col=0;col<4;col++)assert.deepEqual(heroHandSocket(d,col,action),heroPose(d,col,action)[action==='bow'?'handL':'handR']);
 }
 assert.notDeepEqual(heroHandSocket(0,1,'attack'),heroHandSocket(0,1,'cast'));
 for(const action of ['attack','gather','cast','hit'])for(let col=0;col<4;col++)assert.equal(heroPose(0,col,action).footL[1],104);
});

test('baked heads have real skin at the neck, with opaque continuity into the starter shirt',()=>{
 for(const hero of AVATAR_IDS)for(let d=0;d<4;d++){
  const head=heroHead(hero,d);
  for(const y of [54,55]){const i=(y*DOLL+64)*4;assert.equal(head[i+3],255,`${hero}/${d} empty neck`);assert.ok(head[i]>head[i+1]+12&&head[i+1]>head[i+2]+8,`${hero}/${d} collar retained in head`);}
  for(const action of actions)for(let c=0;c<4;c++){
   const pose=heroPose(d,c,action),p=paintHero(hero,d,c,action),[x,y]=pose.neck;
   for(let dy=-2;dy<=4;dy++)assert.equal(p[(Math.round(y+dy)*DOLL+Math.round(x))*4+3],255,`${hero}/${d}/${action}/${c} disconnected neck`);
  }
 }
});

test('resource, bow and fishing actions have distinct poses and correct tool families',()=>{
 for(const id of ['nature_pine','nature_oak','pine_tree','fallen_log'])assert.equal(harvestAnimation(id),'chop');
 for(const id of ['nature_iron','nature_coal','boulder','crystal'])assert.equal(harvestAnimation(id),'mine');
 for(const id of ['nature_berry','nature_snow_berry'])assert.equal(harvestAnimation(id),'pick');
 for(const id of ['nature_glow_mushroom','mushroom','nature_grass','loose_branch'])assert.equal(harvestAnimation(id),'gather');
 assert.equal(combatAnimation('wood_bow'),'bow');assert.equal(combatAnimation('hunter_bow_good'),'bow');assert.equal(combatAnimation('wood_sword'),'attack');assert.equal(combatAnimation(null),'attack');
 const requested=['chop','mine','pick','swim','attack','bow','fish','fish_cast'];
 for(let a=0;a<requested.length;a++)for(let b=a+1;b<requested.length;b++)assert.notDeepEqual(heroPose(1,1,requested[a]),heroPose(1,1,requested[b]));
 for(const action of requested)assert.notDeepEqual(paintHero('lam',1,0,action),paintHero('lam',1,1,action),action+' has no movement');
 const bow=heroPose(1,1,'bow');assert.ok(bow.handL[0]-bow.handR[0]>12,'bow support hand must remain in front of the draw hand');
 assert.ok(heroPose(0,1,'swim').handR[0]-heroPose(0,1,'swim').handL[0]>45,'swim needs an open stroke');
 assert.notDeepEqual(heldWeaponPose('fishing_rod','fish',0).grip,heldWeaponPose('wood_bow','bow',0).grip);
});

test('the head neck socket stays on the body neck for every direction, action and frame',()=>{
 for(const action of actions)for(let d=0;d<4;d++)for(let col=0;col<4;col++){
  const p=heroPose(d,col,action),neck=HEAD_NECK_BY_VIEW[d];
  assert.ok(Math.abs(neck[0]+p.head[0]-p.neck[0])<1e-8);
  assert.ok(Math.abs(neck[1]+p.head[1]-p.neck[1])<1e-8);
 }
});

test('old avatar IDs migrate without losing the world, inventory or player position',()=>{
 for(const [old,next]of [['human','phong'],['hooded','lam'],['lam','lam'],['phong','phong']]){
  const game=new AdventureSession();game.position=[15,-22];game.supplies.wood=13;const saved=game.snapshot();saved.avatar=old;
  const restored=AdventureSession.restore(JSON.stringify(saved));assert.equal(restored.avatar,next);assert.deepEqual(restored.position,game.position);assert.equal(restored.supplies.wood,13);assert.equal(restored.worldGeneration,game.worldGeneration);
 }
 assert.equal(avatarId('invalid'),'lam');
});
