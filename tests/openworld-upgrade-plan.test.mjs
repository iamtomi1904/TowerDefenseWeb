import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {TerrainField} from '../src/openworld/terrain.ts';
import {WORLD_PRESETS} from '../src/openworld/presets.ts';
import {Exploration} from '../src/openworld/exploration.ts';
import {generateCave,generateCaveLegacy} from '../src/openworld/cave-layout.ts';
import {caveSpawns} from '../src/openworld/cave-spawns.ts';
import {caveSites} from '../src/openworld/cave-sites.ts';
import {sampleSite,SITE_RULES,hash32} from '../src/openworld/site-sampler.ts';
import {generateTown} from '../src/openworld/settlement-layout.ts';
import {Waystones} from '../src/openworld/landmarks.ts';
import {CaveFauna} from '../src/openworld/cave-fauna.ts';
import {ANIMALS} from '../src/openworld/catalog-data.ts';
import {SurvivalState} from '../src/openworld/survival.ts';
import {ringAt,scaledDamage} from '../src/openworld/difficulty.ts';
import {townOffers} from '../src/openworld/town-trade.ts';
import {GamepadInput} from '../src/openworld/gamepad.ts';

test('gamepad LB reports one press and one release, and disconnection cannot confirm a spell',()=>{
 const input=new GamepadInput(),pad={axes:[0,0,0],buttons:Array.from({length:11},()=>({pressed:false}))};
 pad.buttons[4].pressed=true;assert.deepEqual(input.sample(pad).pressed,[4]);assert.deepEqual(input.sample(pad).held,[4]);
 pad.buttons[4].pressed=false;assert.deepEqual(input.sample(pad).released,[4]);assert.deepEqual(input.sample(pad).released,[]);
 pad.buttons[4].pressed=true;input.sample(pad);const lost=input.sample(null);assert.equal(lost.connected,false);assert.deepEqual(lost.released,[]);
});
import {Dodge} from '../src/openworld/dodge.ts';
import {parseSettings} from '../src/openworld/game-settings.ts';
import {LruMap} from '../src/openworld/lru.ts';
import {findRoad} from '../src/openworld/roads.ts';
import {buildChunkTerrainMesh} from '../src/openworld/terrain.ts';
import * as THREE from 'three';
import {streamingWindow} from '../src/openworld/streaming.ts';
import {preservedTownSites,generateTownLegacy} from '../src/openworld/settlement-layout.ts';
import {savedCaveDoors} from '../src/openworld/cave-registry.ts';
import {CaveSystem} from '../src/openworld/cave-system.ts';
const world={heightAt:()=>0,blocked:()=>false,waterLevel:-1},p={x:0,y:0,z:0};
const tick=(s,seconds,at=p)=>{for(let i=0;i<seconds*10;i++)s.update(.1,at,world);};
const terrain=(seed=20261125)=>new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2},seed);

test('starter area has no hostile spawns or damage; legacy camp slimes are retired safely',()=>{
 const s=new AdventureSession();s.initialize(world);for(const m of s.creatures.values())assert.ok(Math.hypot(m.homeX,m.homeZ)>=45);
 tick(s,180);assert.equal(s.hp,100);for(const a of s.wildlife.animals.values())if(['animal_bear','animal_wolf'].includes(a.species))assert.ok(Math.hypot(a.homeX,a.homeZ)>=45);
 const old=s.snapshot();delete old.worldGeneration;old.creatures.push({id:'slime:camp:0',x:15,y:0,z:10,homeX:15,homeZ:10,hp:30});old.killed.push('slime:camp:1');old.supplies.wood=13;
 const copy=AdventureSession.restore(JSON.stringify(old));assert.equal(copy.worldGeneration,1);assert.equal(copy.creatures.has('slime:camp:0'),false);assert.equal(copy.supplies.wood,13);
});
test('missing nearby rivers do not invalidate every starter tree and stone through a distance sentinel',()=>{
 const f=terrain(),s=new AdventureSession();s.initialize({heightAt:(x,z)=>f.heightAt(x,z),habitatAt:(x,z)=>f.habitatAt(x,z),waterLevel:f.preset.waterLevel,blocked:()=>false});
 assert.ok(f.habitatAt(8,4).bank<=99999);assert.ok(s.nodes.filter(n=>n.kind==='oak_tree'&&!n.removed&&Math.hypot(n.x,n.z)<45).length>=3);assert.ok(s.nodes.filter(n=>n.kind==='boulder'&&!n.removed&&Math.hypot(n.x,n.z)<45).length>=3);
 for(const n of s.nodes.filter(n=>n.kind==='oak_tree'))assert.ok(Math.hypot(n.x,n.z)>=6.5);
});
test('well-fed safe rest heals a critical player in under two minutes; poison and combat block regeneration',()=>{
 const s=new AdventureSession();s.hp=2;tick(s,70);assert.equal(s.hp,100);
 s.hp=20;s.poisonRemaining=10;tick(s,2);assert.ok(s.hp<20);s.poisonRemaining=0;s.hurtInCave(3,p);const hp=s.hp;tick(s,4);assert.equal(s.hp,hp);
 s.survival.hunger=30;tick(s,10);assert.equal(s.hp,hp);
});
test('auto pickup obeys room, height, radius, item conservation and explicit player drops',()=>{
 const s=new AdventureSession();s.loot.spawn({wood:4},p,'outside');s.loot.spawn({stone:2},{x:0,y:1,z:0},'outside');s.loot.spawn({fiber:3},p,'home');
 assert.deepEqual(s.autoPickup(p),[]);tick(s,.4);const collected=s.autoPickup(p);assert.equal(collected.reduce((n,v)=>n+v.amount,0),4);assert.equal(s.supplies.wood,4);assert.equal(s.loot.items.length,2);assert.deepEqual(s.autoPickup(p),[]);
 s.discard('wood',2,p);const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));tick(copy,.4);copy.autoPickup(p);assert.equal(copy.supplies.wood,2);assert.ok(copy.loot.items.some(v=>v.playerDropped));copy.autoPickup({x:10,y:0,z:10});copy.autoPickup(p);assert.equal(copy.supplies.wood,4);
});
test('slime populations recover after 2–4 game days, preserve lifetime kills and avoid spawning in sight',()=>{
 const s=new AdventureSession();s.initialize(world);const m=[...s.creatures.values()][0];m.hp=1;m.state='recover';m.timer=100;const player={x:m.x+1,y:0,z:m.z};assert.ok(s.beginAction(m,player));tick(s,.4,player);assert.equal(m.hp,0);assert.equal(s.kills,1);
 const due=s.slimeRespawns.get(m.id);assert.ok(due>=3&&due<=5);const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));copy.survival.elapsed=(due-1)*1200;for(let frame=0;frame<9;frame++)copy.update(.1,{x:m.homeX+35,y:0,z:m.homeZ},world);assert.ok(copy.creatures.get(m.id)?.hp>0);assert.equal(copy.kills,1);
});
test('difficulty grows away from origin, owned anchors reduce pressure and ring-one slime deals eight',()=>{
 assert.equal(ringAt(0,0).id,0);assert.equal(scaledDamage(14,50,0),8);assert.equal(ringAt(500,0).hp,1.7);assert.equal(ringAt(500,0,[{x:500,z:0}]).id,1);assert.equal(scaledDamage(14,0,0),0);
});
test('new terrain is dry and flat within the starter ring and has viable towns across five seeds',()=>{
 for(const seed of [20261125,42,7,1337,2026]){const f=terrain(seed),sites=new Map();for(let x=-44;x<=44;x+=4)for(let z=-44;z<=44;z+=4)if(Math.hypot(x,z)<45){assert.equal(f.heightAt(x,z),f.preset.spawnHeight);assert.ok(f.heightAt(x,z)>f.preset.waterLevel);}
  for(let x=-1600;x<=1600;x+=512)for(let z=-1600;z<=1600;z+=512)for(const t of f.towns.around(x,z))if(f.townEligible(t)&&Math.hypot(t.x,t.z)<=2000)sites.set(t.id,t);assert.ok(sites.size>=3,'seed '+seed+': '+sites.size);
 }
});
test('site sampling retries rejected positions, preserves deterministic order and honours dead zones',()=>{
 let calls=0;const rule={...SITE_RULES.town,chance:1,minOrigin:0};const p=sampleSite(42,1,1,rule,()=>++calls===4);assert.equal(calls,4);assert.ok(p);assert.deepEqual(p,sampleSite(42,1,1,rule,(()=>{let n=0;return()=>++n===4;})()));assert.ok(p.x>=1.2*512-1&&p.x<=1.8*512+1);assert.notEqual(hash32(1,2,3),hash32(1,3,2));
});
test('frontier towns vary their roads, remain connected and face every entrance toward a road',()=>{
 const signatures=new Set();for(let seed=0;seed<100;seed++){const t=generateTown(seed),roads=t.cells.map((v,i)=>v==='road'?i:-1).filter(i=>i>=0);signatures.add(roads.join(','));const seen=new Set([roads[0]]),q=[roads[0]];for(let i=0;i<q.length;i++)for(const d of [-1,1,-t.size,t.size])if(t.cells[q[i]+d]==='road'&&!seen.has(q[i]+d)){seen.add(q[i]+d);q.push(q[i]+d);}assert.equal(seen.size,roads.length);assert.ok(t.buildings.length>=4&&t.buildings.length<=14);for(const b of t.buildings)assert.equal(t.cells[(b.gz+b.facing[1])*t.size+b.gx+b.facing[0]],'road');}assert.ok(signatures.size>=95);
});
test('caves support tiered sizes, connected floors, a modest tutorial and rare deep ore gates',()=>{
 let rare=0;const sizes=new Set();for(let seed=0;seed<160;seed++){const l=generateCave(seed),nodes=caveSpawns(seed,l);sizes.add(l.size);assert.ok(l.cells.size>=l.size*l.size*.15);const start=(Math.floor(l.entry.z/2)+l.size/2)*l.size+Math.floor(l.entry.x/2)+l.size/2,q=[start],seen=new Set(q);for(let i=0;i<q.length;i++)for(const d of [-1,1,-l.size,l.size])if(l.cells.has(q[i]+d)&&!seen.has(q[i]+d)){seen.add(q[i]+d);q.push(q[i]+d);}assert.equal(seen.size,l.cells.size);
  if(nodes.some(n=>['nature_quartz','nature_sulfur','nature_obsidian','nature_crystal_geode'].includes(n.kind)))rare++;const metal=nodes.filter(n=>['nature_iron','nature_copper','nature_tin'].includes(n.kind)).length;if(l.tier==='small')assert.ok(metal<=3);if(l.tier==='large')assert.ok(metal>=8);
 }assert.deepEqual([...sizes].sort(),[32,40,56]);assert.ok(rare<160*.4);assert.ok(caveSpawns(42,generateCave(42,true)).every(n=>['nature_coal','nature_glow_mushroom'].includes(n.kind)));assert.equal(generateCaveLegacy(42).size,40);
});
test('cave entrances have a 40 percent sector gate and stay away from the starter area except the tutorial',()=>{
 const field={heightAt:()=>1,slopeAt:()=>0,preset:{waterLevel:0}},unique=new Map();for(let x=-1500;x<1500;x+=160)for(let z=-1500;z<1500;z+=160)for(const p of caveSites(42,x,z,field)){if(p.x===16&&p.z===-8)continue;assert.ok(Math.hypot(p.x,p.z)>=150);unique.set(p.x+','+p.z,p);}assert.ok(unique.size>100&&unique.size<240);
});
test('100,000 discovered cells and pins survive bitmap round trips without a discovery cap',()=>{
 const e=new Exploration();e.restore(Array.from({length:100000},(_,i)=>(i%500)+','+Math.floor(i/500)));assert.equal(e.cells.size,100000);e.reveal(-100,-100);assert.ok(e.cells.size>100000);assert.equal(e.addPin(-100,-100,'Mỏ'),true);e.discover({id:'town:1:1',x:0,z:0,kind:'town',label:'Làng'});
 const copy=new Exploration();copy.restore(e.snapshot());assert.equal(copy.cells.size,e.cells.size);assert.deepEqual(copy.pins,e.pins);assert.equal(copy.poi.size,1);assert.ok(JSON.stringify(e.snapshot()).length<60000);assert.equal(copy.seen(9999,9999),false);
});
test('waystone travel charges one cooldown, persists activation and provides a respawn anchor',()=>{
 const a={id:'waystone:0:0',kind:'waystone',x:150,y:0,z:150},b={id:'waystone:1:0',kind:'waystone',x:400,y:0,z:150},w=new Waystones();w.activate(a);assert.equal(w.travel(a,b.id),null);w.activate(b);assert.equal(w.travel(a,b.id).id,b.id);assert.equal(w.cooldown,180);assert.equal(w.travel(a,b.id),null);const copy=new Waystones();copy.restore(w.snapshot());assert.equal(copy.cooldown,180);copy.tick(180);assert.ok(copy.travel(b,a.id));const s=new AdventureSession();s.waystones.restore(w.snapshot());s.hp=0;assert.deepEqual(s.respawn(),[400,153.4]);
});
test('new cave enemies telegraph attacks; exploder damage is escapable and ranged shots hit walls',()=>{
 const l=generateCave(5),f={heightAt:()=>0},fauna=new CaveFauna(5,l.cells,l.entry,f,l.size,'large');const spawn=(species,x,z)=>({id:species,species,x,y:0,z,homeX:x,homeZ:z,hp:ANIMALS[species].hp,state:'roam',timer:0,phase:0,face:1});fauna.animals.clear();fauna.animals.set('beetle',spawn('animal_cave_beetle',0,0));let damage=0;fauna.update(.1,{x:1,y:0,z:0},0,false,n=>damage+=n);assert.equal(damage,0);assert.equal(fauna.hazards[0].kind,'blast');for(let i=0;i<15;i++)fauna.update(.1,{x:6,y:0,z:0},0,false,n=>damage+=n);assert.equal(damage,0);
 const shots=new CaveFauna(5,new Set(),{x:0,z:0},{heightAt:x=>x>2.3&&x<2.7?20:0});shots.animals.set('spitter',spawn('animal_cave_spitter',0,0));for(let i=0;i<40;i++)shots.update(.1,{x:5,y:0,z:0},0,false,n=>damage+=n);assert.equal(damage,0);
});
test('cold drains energy before health; hot daytime has real thirst and temperature pressure',()=>{
 const severe=new SurvivalState();severe.bodyTemperature=33;severe.stamina=10;assert.equal(severe.update(.1,false,false,{temperature:0,sheltered:false,nearFire:false}),0);severe.stamina=0;assert.ok(severe.update(.1,false,false,{temperature:0,sheltered:false,nearFire:false})>0);
 const cold=new SurvivalState();cold.bodyTemperature=34.9;const hp=cold.update(10,false,false,{temperature:.1,sheltered:false,nearFire:false});assert.equal(hp,0);assert.ok(cold.stamina<100);
 const hot=new SurvivalState();hot.setTimeOfDay(13);for(let i=0;i<3000;i++)hot.update(.1,false,false,{temperature:.95,sheltered:false,nearFire:false});assert.ok(hot.bodyTemperature>39.5);assert.ok(hot.thirst<85);
});
test('merchant specialties are stable, differ between towns, and cannot be flipped for free money',()=>{
 const a=townOffers('town:1:2',600,100),b=townOffers('town:2:2',900,100);assert.deepEqual(a,townOffers('town:1:2',600,100));assert.notDeepEqual(a,b);for(const offer of a)assert.ok(offer.buy>offer.sell);assert.equal(new Set(a.map(o=>o.id)).size,a.length);assert.ok(a.some(o=>o.special));assert.ok(!townOffers('town:origin',-80,0).some(o=>o.id==='ingot'));
});
test('gamepad avoids drift and repeat toggles; dodge spends a bounded cooldown without movement teleportation',()=>{
 const input=new GamepadInput(),pad={axes:[.1,0,0],buttons:Array.from({length:11},()=>({pressed:false}))};assert.equal(input.sample(pad).x,0);pad.axes[0]=1;pad.buttons[4].pressed=true;assert.deepEqual(input.sample(pad).pressed,[4]);assert.deepEqual(input.sample(pad).pressed,[]);assert.equal(input.sample(null).sprint,false);
 const d=new Dodge();assert.equal(d.start(19,true),false);assert.equal(d.start(20,false),false);assert.equal(d.start(20,true),true);assert.equal(d.multiplier,2.6);d.tick(.3);assert.equal(d.multiplier,1);assert.equal(d.start(100,true),false);d.tick(3);assert.equal(d.start(100,true),true);
});
test('settings reject invalid numbers; the LRU evicts incrementally and retains recently used terrain',()=>{
 assert.equal(parseSettings({volume:Infinity,dayRate:200}).volume,.55);assert.equal(parseSettings({volume:-2,shake:0}).volume,0);const c=new LruMap(2);c.set('a',1).set('b',2);assert.equal(c.get('a'),1);c.set('c',3);assert.equal(c.has('b'),false);assert.equal(c.get('a'),1);
});
test('tutorial, poison duration and the new world profile persist, while dead players cannot collect',()=>{
 const s=new AdventureSession();s.tutorial.mark('bag');s.poisonRemaining=90;s.loot.spawn({wood:2},p,'outside');const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));assert.equal(copy.worldGeneration,2);assert.ok(copy.tutorial.completed.has('bag'));assert.equal(copy.poisonRemaining,90);copy.hp=0;assert.deepEqual(copy.autoPickup(p),[]);copy.respawn();assert.equal(copy.poisonRemaining,0);
});
test('natural soil ramps interpolate collision and mesh heights without adding constructed stairs',()=>{
 const f=terrain(42);let ramp;for(let x=-90;x<=90&&!ramp;x++)for(let z=-90;z<=90;z++){ramp=f.naturalRampAtGrid(x,z);if(ramp)break;}assert.ok(ramp);assert.equal(f.stairAtGrid(ramp.gx,ramp.gz),null);
 const x=(ramp.gx+.5)*2,z=(ramp.gz+.5)*2,dx=ramp.dir==='px'?1:ramp.dir==='nx'?-1:0,dz=ramp.dir==='pz'?1:ramp.dir==='nz'?-1:0;
 assert.ok(Math.abs(f.heightAt(x,z)-(ramp.baseY+ramp.topY)/2)<1e-8);assert.ok(f.heightAt(x+dx*.8,z+dz*.8)>f.heightAt(x-dx*.8,z-dz*.8));
 f.roads.at=()=>false;const cx=Math.floor(ramp.gx/14),cz=Math.floor(ramp.gz/14),materials=Array.from({length:3},()=>new THREE.MeshBasicMaterial()),group=buildChunkTerrainMesh(f,cx,cz,14,...materials),pos=group.children[0].geometry.getAttribute('position'),cell=(ramp.gz-cz*14)*14+ramp.gx-cx*14,ys=Array.from({length:4},(_,i)=>pos.getY(cell*4+i));
 assert.ok(Math.abs(Math.max(...ys)-Math.min(...ys)-.85)<1e-5);for(const m of group.children){assert.ok(m.geometry.getAttribute('position').array.every(Number.isFinite));m.geometry.dispose();}materials.forEach(m=>m.dispose());
});
test('roads deterministically detour around deep water and reject impassable cliff barriers',()=>{
 const w={waterLevel:0,heightAt:(x,z)=>x>12&&x<28&&Math.abs(z)<12?-3:1},from={x:0,z:0},to={x:48,z:0},path=findRoad(from,to,w);assert.ok(path);assert.deepEqual(path,findRoad(from,to,w));assert.ok(path.some(p=>Math.abs(p.z)>=12));for(let i=1;i<path.length;i++)for(let j=0;j<=4;j++){const a=path[i-1],b=path[i];assert.ok(w.heightAt(a.x+(b.x-a.x)*j/4,a.z+(b.z-a.z)*j/4)>=-1);}
 assert.equal(findRoad(from,to,{waterLevel:0,heightAt:x=>x>12&&x<28?-20:1},400),null);
});
test('zoom, ultrawide coverage, fog and low quality stay within loaded chunk bounds',()=>{
 for(const low of [false,true])for(const aspect of [1,1.6,1.78,2.4,3.6,4.9,5])for(let zoom=7.5;zoom<=20;zoom+=.5){const v=streamingWindow(zoom,aspect,.42,low);assert.ok(v.required<=v.radius*28+1e-8);assert.ok(v.fogFar-60<v.radius*28);assert.ok(v.fogNear<v.fogFar);assert.ok(v.fogNear>=60);assert.ok(v.radius<=(low?3:4));}
});
test('all three new creatures have nonempty unique sprite frames and matching transparent normal maps',async()=>{
 const {default:sharp}=await import('sharp');const {createHash}=await import('node:crypto');
 for(const id of ['animal_cave_beetle','animal_cave_spitter','animal_giant_eel']){const path='public/openworld-art/v35/'+id,normal=await sharp(path+'-atlas-normal.png').raw().toBuffer(),atlas=await sharp(path+'-atlas.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(atlas.info.width,256);assert.equal(atlas.info.height,384);for(let i=3;i<atlas.data.length;i+=4)assert.equal(atlas.data[i],normal[i]);
  const hashes=new Set();for(let row=0;row<6;row++)for(let col=0;col<4;col++){const frame=await sharp(path+'-atlas.png').extract({left:col*64,top:row*64,width:64,height:64}).raw().toBuffer();assert.ok(frame.filter((v,i)=>i%4===3&&v>0).length>30);hashes.add(createHash('sha256').update(frame).digest('hex'));}assert.ok(hashes.size>=12,id+' lacks distinct animation frames');}
});
test('a town recovered from saved homes retains its centre, seed, layout and foundation when terrain is upgraded',()=>{
 const seed=20261125,old=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:1},seed),site=old.towns.around(0,0)[0],plan=generateTownLegacy(site.seed),b=plan.buildings[0];
 const s=new AdventureSession(),house=s.realm.ensureHouse(site.id+':'+b.id,{x:site.x+(b.gx-5.5)*4,y:old.heightAt(site.x,site.z)+.03,z:site.z+(b.gz-5.5)*4},b.tier,'Nhà đã mua');house.owned=true;s.realm.townLayouts[site.id]=1;
 s.pendingTerrainMigration=true;const copy=AdventureSession.restore(JSON.stringify(s.snapshot())),pins=preservedTownSites(seed,copy.realm.houses.values(),copy.realm.townLayouts),f=new TerrainField({...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,generationVersion:2,preservedTowns:pins},seed,[{...house,radius:8}]);
 const pin=f.towns.around(site.x,site.z).find(t=>t.id===site.id);assert.equal(pin.x,site.x);assert.equal(pin.z,site.z);assert.equal(pin.seed,site.seed);assert.ok(Math.abs(f.heightAt(house.x,house.z)-(house.y-.03))<1e-7);assert.equal(copy.realm.houses.get(house.id).owned,true);assert.equal(copy.pendingTerrainMigration,true);
});
test('saved cave registry keeps only valid doors for the current seed and tolerates damaged saves',()=>{
 const records=new Map([['forest-cave:42:160:-8',JSON.stringify({taken:[],doorY:1.7})],['forest-cave:42:-320:96',JSON.stringify({taken:['old-node']})],['forest-cave:7:20:20',JSON.stringify({taken:[]})],['forest-cave:42:10:10','broken'],['forest-cave:42:NaN:0','{}']]);const keys=[...records.keys()],storage={length:keys.length,key:i=>keys[i],getItem:key=>records.get(key)};
 assert.deepEqual(savedCaveDoors(storage,42),[{x:160,z:-8,y:1.7},{x:-320,z:96}]);assert.deepEqual(savedCaveDoors({length:1,key:()=>{throw Error('denied');}},42),[]);
});
test('leaving a preview cave never removes the real journey active-cave index',()=>{
 const location=Object.getOwnPropertyDescriptor(globalThis,'location'),storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let removed=0;
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?preview=1'}});Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,removeItem:()=>removed++}});
 try{const f=terrain(),c=new CaveSystem(f),player={root:{position:new THREE.Vector3(16,0,-4)},placeAt(x,z,field){this.root.position.set(x,field.heightAt(x,z),z);}};c.forceExit(player,f);assert.equal(removed,0);c.dispose();}finally{if(location)Object.defineProperty(globalThis,'location',location);else delete globalThis.location;if(storage)Object.defineProperty(globalThis,'localStorage',storage);else delete globalThis.localStorage;}
});

test('remote caves scale health, attacks, drops and ore density, preserving injured monsters on reload',()=>{
 const l=generateCave(5),floor={heightAt:()=>0},ring=ringAt(800,0),base=new CaveFauna(5,l.cells,l.entry,floor,l.size,'large'),remote=new CaveFauna(5,l.cells,l.entry,floor,l.size,'large',ring);
 const first=[...base.animals.values()][0],strong=remote.animals.get(first.id);assert.equal(strong.maxHp,Math.round(first.hp*ring.hp));remote.hit(strong.id,2);const copy=new CaveFauna(5,l.cells,l.entry,floor,l.size,'large',ring);copy.restore(remote.snapshot());assert.equal(copy.animals.get(strong.id).hp,strong.hp);
 const a=base.hit(first.id,999),b=copy.hit(first.id,999);for(const [id,n]of Object.entries(a.drops))assert.equal(b.drops[id],Math.max(1,Math.round(n*ring.loot)));
 let damage=0;copy.animals.clear();copy.hazards.push({id:1,kind:'blast',x:0,y:0,z:0,vx:0,vz:0,remaining:.01,source:'animal_cave_beetle'});copy.update(.1,{x:0,y:0,z:0},0,false,n=>damage+=n);assert.equal(damage,Math.round(14*ring.damage));
 assert.ok(caveSpawns(5,l,ring.loot).length>caveSpawns(5,l).length);
 const near=new AdventureSession(),far=new AdventureSession();near.reward('loose_branch',p);far.reward('loose_branch',{x:800,y:0,z:0});assert.ok(far.loot.items[0].amount>near.loot.items[0].amount);far.loot.items.length=0;far.caveActive=true;far.caveSpace='cave:20261125:800:0';far.reward('loose_branch',p);assert.equal(far.loot.items[0].amount,Math.round(near.loot.items[0].amount*ring.loot));
});
