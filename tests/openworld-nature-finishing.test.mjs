import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {ChapterResources,chapterResourceArt,chapterResourceHeight} from '../src/openworld/chapter-resources.ts';
import {chapterPouch} from '../src/openworld/chapter-items.ts';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {CHAPTER_PORTRAITS} from '../src/openworld/portrait-art.ts';

test('lotus buds remain visible by day, open only at night and retain harvest cooldown across saves',()=>{
 const r=new ChapterResources(1),n=r.nodes.find(n=>n.item==='moon_lotus');assert.ok(r.visible(n,1,12));assert.equal(r.available(n,1,12),false);assert.equal(chapterResourceArt(n,12),'nature_moon_lotus_bud');assert.equal(chapterResourceArt(n,22),'nature_moon_lotus');assert.equal(chapterResourceArt(n,2),'nature_moon_lotus_bud');
 assert.equal(r.hit(n,1,12,null,false).done,false);assert.equal(r.hit(n,1,23,null,false).done,true);const restored=new ChapterResources(1);restored.restore(r.snapshot());assert.equal(restored.visible(n,1,23),false);assert.equal(restored.visible(n,2,12),true);assert.equal(restored.available(n,2,12),false);assert.equal(restored.available(n,2,23),true);
});
test('swamp dead wood takes five ordinary hits, drops wood and gives axes a real harvest advantage',()=>{
 for(const [tool,hits]of [[null,5],['wood_axe',3],['rough_axe',2]]){const r=new ChapterResources(1),n=r.nodes.find(n=>n.kind==='nature_dead_tree_swamp');assert.equal(n.item,'wood');for(let i=0;i<hits-1;i++)assert.equal(r.hit(n,1,12,tool,false).done,false);assert.deepEqual(r.hit(n,1,12,tool,false).drops,{wood:3});assert.equal(r.visible(n,2,12),false);}
});
test('old map belongs to the story pouch after the stone-circle quest and survives a valid save',()=>{
 const g=new AdventureSession();assert.ok(!chapterPouch(g).some(i=>i.id==='old_map'));for(const event of ['stele','ember','elder','spirits','circle'])g.story.mark(event);g.story.reconcile(true,true,()=>{});assert.equal(chapterPouch(g).find(i=>i.id==='old_map')?.count,1);assert.equal(chapterPouch(g).filter(i=>i.id==='old_map').length,1);const restored=AdventureSession.restore(JSON.stringify(g.snapshot()));assert.equal(chapterPouch(restored).find(i=>i.id==='old_map')?.count,1);
});
test('seven NPC portraits have two distinct transparent native 128-square expressions',async()=>{
 assert.equal(Object.keys(CHAPTER_PORTRAITS).length,7);
 for(const [id,p]of Object.entries(CHAPTER_PORTRAITS)){const pixels=[];for(const file of [p.normal,p.emotion]){const a=await sharp('public'+file).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(a.info.width,128);assert.equal(a.info.height,128);let solid=0;for(let n=3;n<a.data.length;n+=4){assert.ok(a.data[n]===0||a.data[n]===255);if(a.data[n])solid++;}assert.ok(solid>2000&&solid<128*128*.85,id);pixels.push(a.data);}assert.ok(!pixels[0].equals(pixels[1]),id);}
});
test('Mộc Linh has a larger elder and a four-frame hide ending in an unlit mushroom',async()=>{
 const base=await sharp('public/openworld-art/origin-life/actors/npc_moc_linh.png').metadata(),elder=await sharp('public/openworld-art/origin-life/actors/npc_moc_linh_elder.png').metadata();assert.equal(base.width,256);assert.equal(base.height,384);assert.equal(elder.height,384);
 const path='public/openworld-art/origin-life/actors/npc_moc_linh_hide',a=await sharp(path+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true}),glow=await sharp(path+'-glow.png').ensureAlpha().raw().toBuffer();assert.equal(a.info.width,256);assert.equal(a.info.height,64);let first=0,last=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){first+=glow[(y*256+x)*4+3];last+=glow[(y*256+192+x)*4+3];}assert.ok(first>0);assert.equal(last,0);
});

test('rooted resources stay on the bed while lotus follows elevated and changing local water',()=>{
 let water=12;
 const field={groundHeightAt:()=>8,waterLevelAt:()=>water,heightAt:()=>30,preset:{waterLevel:0}};
 const node={item:'wood',x:3,z:4};
 assert.equal(chapterResourceHeight(node,field),8,'bridge deck and global sea level cannot lift roots');
 assert.equal(chapterResourceHeight({...node,item:'moon_lotus'},field),12.04);
 water=10;assert.equal(chapterResourceHeight({...node,item:'moon_lotus'},field),10.04);
 water=6;assert.equal(chapterResourceHeight({...node,item:'moon_lotus'},field),8,'dry lotus cannot sink beneath exposed ground');
});
