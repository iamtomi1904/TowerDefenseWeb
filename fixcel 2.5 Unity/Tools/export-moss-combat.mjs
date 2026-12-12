import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';const {AdventureSession}=await load('adventure-session');
const traces=[];
for(const mode of ['chase','close','roam','leash','obstacle','water','safe-player','safe-mob','elevation','invulnerable','dodge','weapon-break','two-mobs'])for(const melee of [false,true]){
 const g=new AdventureSession();g.survival.gear.length=0;g.survival.body=g.survival.weapon=g.survival.tool=null;g.survival.slots={};g.survival.accessories={};g.survival.selected=0;g.hp=50;g.survival.stamina=100;g.survival.hunger=0;g.survival.elapsed=5;Object.defineProperty(g.survival,'hour',{get:()=>12});g.survival.update=dt=>{g.survival.elapsed+=dt;return 0};g.chapter.tick=()=>{};g.chapter.environment=()=>{};g.wildlife.stream=()=>{};g.wildlife.update=()=>{};g.ensureRegion=()=>{};g.advanceFarm=()=>{};g.updateCraft=()=>{};g.updateRanch=()=>{};
 const protectedAt=(x,z)=>mode==='safe-player'?x<=100:mode==='safe-mob'?x>=104:false;g.protectedAt=protectedAt;
 const world={waterLevel:0,heightAt:(x,z)=>mode==='water'&&z<104.9?0:5,blocked:(x,z,r)=>mode==='obstacle'&&x<104.95,biomeAt:()=>({temp:.62}),isFlat:()=>true};
 if(mode==='weapon-break'){g.survival.gear.push({uid:'test-weapon',id:'wood_sword',durability:1});g.survival.weapon='test-weapon';g.survival.selected=1;}
 if(mode==='invulnerable')g.invulnerable=1;
 const distance=['close','elevation','invulnerable','dodge','weapon-break','two-mobs'].includes(mode)?1.5:mode==='roam'?10:5;
 const mob={id:'slime:chapter:ambush:1:0',variant:'moss',x:100+distance,y:5,z:100+(['water','obstacle'].includes(mode)?5:0),homeX:mode==='leash'?130:100+distance,homeZ:100+(['water','obstacle'].includes(mode)?5:0),hp:30,maxHp:30,state:'roam',timer:.5,flash:0,aimX:0,aimZ:0};g.creatures.set(mob.id,{...mob});if(mode==='two-mobs')g.creatures.set('slime:chapter:ambush:1:1',{...mob,id:'slime:chapter:ambush:1:1',z:100.2,homeZ:100.2});
 const initial=[...g.creatures.values()].map(m=>({...m})),initialInvulnerable=g.invulnerable,ops=[];
 for(let step=0;step<60;step++){
  const player={x:mode==='dodge'&&step>=5?107:100,y:mode==='elevation'?5.65001:5,z:100};const target=[...g.creatures.values()][0]??mob;const targetX=target.x,targetZ=target.z;const requested=melee&&step%4===0;let began=false;if(requested)began=!!g.beginAction(target,player);
  const attack=g.survival.attack,weapon=g.survival.selected===1?g.survival.weaponItem?.uid??'hands':'hands',defense=g.survival.defense;g.update(.1,player,world,false,false);
  ops.push({player,request:requested,targetX,targetZ,began,attack,weapon,defense,elapsed:g.survival.elapsed,hp:g.hp,stamina:g.survival.stamina,invulnerable:g.invulnerable,swing:g.swing?.target??'',mobs:[...g.creatures.values()].map(m=>({...m}))});
 }
 traces.push({mode,melee,initial,initialInvulnerable,ops});
}
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/moss-combat-reference.json'),JSON.stringify({traces}));console.log('MOSS_COMBAT_EXPORTED',traces.length,traces.reduce((n,t)=>n+t.ops.length,0));
