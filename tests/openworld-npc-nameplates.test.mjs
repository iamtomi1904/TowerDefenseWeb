import test from 'node:test';
import assert from 'node:assert/strict';
import {npcNameplate} from '../src/openworld/npc-nameplates.ts';
test('named NPCs show identity and job, unnamed ambient people use simple Vietnamese labels',()=>{
 assert.equal(npcNameplate({id:'town:origin:npc:elder',name:'Già Lau',role:'elder'}),'Già Lau · Trưởng làng');
 assert.equal(npcNameplate({id:'crowd',kind:'man'}),'Dân làng');
 assert.equal(npcNameplate({id:'child',kind:'child'}),'Trẻ em');
 assert.equal(npcNameplate({id:'guard',kind:'guard'}),'Lính');
 assert.equal(npcNameplate({id:'person',name:'An'}),'An');
 assert.equal(npcNameplate({id:'shop',service:'weapons'}),'Người bán hàng · Bán vũ khí');
});
