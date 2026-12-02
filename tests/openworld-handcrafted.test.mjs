import test from 'node:test';
import assert from 'node:assert/strict';
import {auditHandcraftedSites,chapterField} from '../scripts/check-handcrafted-sites.mjs';
import {chapterRingAt,ringAt} from '../src/openworld/difficulty.ts';
import {handcraftedSite} from '../src/openworld/handcrafted-sites.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';

test('seed 20261125 measures every authored foundation, surface water, procedural clearance and introduced cliff',()=>{
 const report=auditHandcraftedSites(chapterField());assert.equal(report.rows.length,26);assert.deepEqual(report.rows.filter(r=>r.issues.length).map(r=>({code:r.code,issues:r.issues})),[]);assert.equal(report.passed,true);
});
test('mythic danger cannot be lowered by a house or portal anchor inside its arena',()=>{
 for(const code of ['L13b','L15','L21']){const p=handcraftedSite(code);assert.equal(ringAt(p.x,p.z,[p]).id,1);assert.equal(chapterRingAt(p.x,p.z,[p]).id,4);assert.equal(chapterRingAt(p.x+59,p.z,[p]).id,4);}
 assert.equal(chapterRingAt(0,0).id,0);assert.equal(chapterRingAt(70,50).id,1);
});
test('a fresh world cannot upgrade before obtaining the Ember; planting, rather than awakening, unlocks level two',()=>{
 const g=new AdventureSession();g.realm.level=1;g.realm.treasury=1000;g.realm.residents.push({id:'one',name:'Một',role:'farmer'},{id:'two',name:'Hai',role:'farmer'});let paid=0;
 assert.match(g.upgradeRealm(()=>{paid++;return true;}),/Hạt Khởi Nguyên/);assert.equal(paid,0);assert.equal(g.realm.level,1);
 g.story.plant={x:70,z:50,plantedDay:1,wateredDays:[],awake:false};assert.match(g.upgradeRealm(()=>{paid++;return true;}),/cấp 2/);assert.equal(g.realm.level,2);assert.equal(paid,1);
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(restored.realm.level,2);
});
test('the awakened second beacon becomes an anchor while the Mother clearing is peaceful outside its boss encounter',()=>{
 const g=new AdventureSession(),mother=handcraftedSite('L15');assert.equal(g.chapter.safeAt(mother.x,mother.z),true);
 g.chapter.encounters.bosses.set('roots',{hp:600});assert.equal(g.chapter.safeAt(mother.x,mother.z),false);g.chapter.encounters.bosses.get('roots').hp=0;assert.equal(g.chapter.safeAt(mother.x,mother.z),true);
 g.story.plant={x:70,z:50,plantedDay:1,wateredDays:[1,2,3],awake:true};assert.ok(g.difficultyAnchors.some(p=>p.x===70&&p.z===50));assert.equal(g.chapter.safeAt(70,50),true);
});
