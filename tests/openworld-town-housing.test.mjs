import {buildingFootprint} from '../src/openworld/building-footprint.ts';
import test from 'node:test';import assert from 'node:assert/strict';
import {allocateHousing,assignHousing} from '../src/openworld/town-housing.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {RealmState} from '../src/openworld/realm-state.ts';
import {npcSchedule} from '../src/openworld/npc-schedule.ts';
const home=(id,beds,x=0)=>({id,label:id,x,y:0,z:0,beds});
test('housing preserves selected homes, reallocates demolished homes and leaves overflow residents intact',()=>{const residents=Array.from({length:5},(_,i)=>({id:'npc:'+i,name:'Dân '+i,role:'farmer',...(i===0?{home:'b'}:{})}));allocateHousing(residents,[home('a',2),home('b',2)]);assert.equal(residents[0].home,'b');assert.equal(residents.filter(r=>r.home).length,4);assert.match(assignHousing(residents,[home('a',2),home('b',2)],residents[0].id,'a'),/hết giường/);allocateHousing(residents,[home('a',2)]);assert.equal(residents.length,5);assert.equal(residents.filter(r=>r.home).length,2);});
test('a built resident house has four dedicated beds, recruits four and preserves assignment after load',()=>{const s=new AdventureSession();s.realm.level=1;s.realm.wallet=300;s.structures.push({id:'structure:1',kind:'villager_home',x:30,y:0,z:30});assert.equal(s.townBeds,4);for(let i=0;i<4;i++)assert.match(s.recruitResident('npc:'+i,'Dân '+i),/gia nhập/);assert.match(s.recruitResident('npc:5','Dân 5'),/giường/);assert.equal(s.realm.wallet,100);assert.equal(s.realm.residents.every(r=>r.home==='structure:1'),true);const copy=AdventureSession.restore(JSON.stringify(s.snapshot()));copy.syncTownHousing();assert.equal(copy.realm.residents[0].home,'structure:1');assert.equal(copy.residentHome('npc:0').x,30);});
test('job destinations use real farm, pen and projects; guards patrol at night while farmers rest',()=>{const s=new AdventureSession();s.structures.push({id:'house',kind:'villager_home',x:30,y:0,z:30},{id:'mill',kind:'windmill',x:50,y:0,z:50});s.realm.residents.push({id:'npc:1',name:'Thợ',role:'processor'});s.syncTownHousing();assert.deepEqual(s.residentWork('npc:1'),{x:50,z:55});assert.equal(npcSchedule(23,{x:0,z:0},{x:20,z:20},'guard',0).activity,'work');assert.equal(npcSchedule(23,{x:0,z:0},{x:20,z:20},'farmer',0).activity,'rest');});

test('builders stand outside rotated large foundations and prioritize missing materials on pinned projects',()=>{
 const s=new AdventureSession();s.realm.residents.push({id:'npc:builder',name:'Thợ xây',role:'builder'});
 const a=s.construction.place('house',{x:100,y:0,z:100},{wood:12,stone:6,fiber:8,cord:2});
 const b=s.construction.place('village_market',{x:200,y:0,z:200},{wood:30,stone:30},1);b.pinned=true;
 const target=s.residentWork('npc:builder');assert.equal(target.z,200);assert.ok(target.x>200+buildingFootprint('village_market',1).width/2);
 s.construction.deliver(b,{wood:100,stone:100},()=>true);
 const next=s.residentWork('npc:builder');assert.equal(next.x,100);assert.ok(next.z>102);
 assert.ok(a);
});

test('builders leave at six for the actual morning hauling window',()=>{assert.equal(npcSchedule(6,{x:0,z:0},{x:20,z:20},'builder',0).activity,'work');assert.equal(npcSchedule(6,{x:0,z:0},{x:20,z:20},'farmer',0).activity,'idle');assert.equal(npcSchedule(5.9,{x:0,z:0},{x:20,z:20},'builder',0).activity,'rest');});

test('processors approach the actual rotated entrance in both private and public villages',()=>{for(const rotation of [0,1,2,3]){const s=new AdventureSession(),mill={id:'mill',kind:'windmill',x:50,y:0,z:50,rotation};s.structures.push(mill);s.realm.residents.push({id:'worker',name:'Thợ',role:'processor'});const target=s.residentWork('worker'),dx=target.x-50,dz=target.z-50;if(rotation===0){assert.equal(dx,0);assert.ok(dz>0);}if(rotation===1){assert.ok(dx>0);assert.equal(dz,0);}if(rotation===2){assert.equal(dx,0);assert.ok(dz<0);}if(rotation===3){assert.ok(dx<0);assert.equal(dz,0);}s.communityStructures.push({...mill});s.villageAgriculture.realm.residents.push({id:'public-worker',name:'Thợ làng',role:'processor'});const publicTarget=s.publicResidentWork('public-worker');assert.equal(Math.sign(publicTarget.x-50),Math.sign(dx));assert.equal(Math.sign(publicTarget.z-50),Math.sign(dz));}});

test('buying a public house preserves its visible entrance and saved interior',()=>{for(const rotation of [0,1,2,3]){let r=new RealmState();const h=r.ensureHouse('town:origin:home',{x:30,y:0,z:30},2,'Nhà gỗ');r.rememberHouseFacing(h.id,rotation);const chest=h.home.interior.objects.find(o=>o.kind==='chest');chest.storage={berry:7};r.current=h.id;r.rememberHouseFacing(h.id,(rotation+1)%4);assert.equal(h.rotation,rotation);r.reputation=20;r.wallet=500;assert.match(r.buyHouse(h.id),/Đã nhận quyền/);r.current=null;r.rememberHouseFacing(h.id,(rotation+2)%4);assert.equal(h.rotation,rotation);r=RealmState.restore(r.snapshot());assert.equal(r.houses.get(h.id).rotation,rotation);assert.equal(r.houses.get(h.id).home.interior.objects.find(o=>o.id===chest.id).storage.berry,7);}});
