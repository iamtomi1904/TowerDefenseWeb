import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {chapterClues,inspectPointClue,POINT_CLUES} from '../src/openworld/chapter-clues.ts';

test('physical clues require the real location and exterior elevation and persist without granting materials',()=>{
 const g=new AdventureSession();assert.equal(chapterClues(g).length,0);
 for(const clue of POINT_CLUES){
  const p={x:clue.x,y:1.7,z:clue.z};assert.equal(inspectPointClue(g,clue.id,{x:0,y:0,z:0},1.7),false);
  assert.equal(inspectPointClue(g,clue.id,{...p,y:-5},1.7),false);g.caveActive=true;assert.equal(inspectPointClue(g,clue.id,p,1.7),false);g.caveActive=false;
  assert.equal(inspectPointClue(g,clue.id,p,1.7),true);inspectPointClue(g,clue.id,p,1.7);
 }
 const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(chapterClues(restored).map(c=>c.id),['F1','F4']);assert.equal(restored.loot.items.length,0);
});

test('the journal reveals each of ten clues only from a witnessed or collected persistent source',()=>{
 const g=new AdventureSession();g.realm.quests.add('clue:f1');g.realm.quests.add('loot:amber_figurine');g.chapter.hunterTrail=true;g.realm.quests.add('clue:f4');g.story.mark('rot');g.story.constellationDays.add(7);g.story.whispers.add(0);g.chapter.puzzles.solved.add('mural');g.realm.quests.add('clue:f9');
 g.story.completed.add('main:11_second_light');assert.equal(chapterClues(g).some(c=>c.id==='F10'),false,'finishing the chapter alone does not inspect the council table');
 g.realm.quests.add('clue:f10');const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.deepEqual(chapterClues(restored).map(c=>c.id),Array.from({length:10},(_,i)=>'F'+(i+1)));
});
