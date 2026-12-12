import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
import {inspectWorkAt} from '../src/openworld/work-inspection.ts';
const point={x:101,y:0,z:101};

test('crop inspection shows real stage, moisture, fertilizer and planned work without advancing the farm',()=>{
 const s=new AdventureSession(),p=s.farm.prepare(101,0,101);s.farm.plant(p,'carrot_seed',()=>true);p.growth=.65;p.water=.2;s.farm.fertilize(p,'rich');
 const before=JSON.stringify(s.farm.snapshot()),info=inspectWorkAt(s,point);assert.equal(info.title,'Cà rốt rừng');assert.equal(info.progress,.65);assert.ok(info.lines.some(l=>l.includes('Thân lá')));assert.ok(info.lines.some(l=>l.includes('Phân giàu đạm')));assert.equal(JSON.stringify(s.farm.snapshot()),before);
 p.seed=null;p.pendingTill=true;p.preferredSeed='carrot_seed';assert.ok(inspectWorkAt(s,point).lines.some(l=>l.includes('Chờ nông dân xới')));
 assert.equal(inspectWorkAt(s,{...point,y:3}),null);
});

test('construction inspection follows the actual phase and delivered materials, then the timed work',()=>{
 const s=new AdventureSession(),p=s.construction.place('house',point,{wood:12,stone:6,fiber:8,cord:2});
 let info=inspectWorkAt(s,point);assert.equal(info.title,'Nhà mới');assert.equal(info.progress,0);assert.ok(info.lines.some(l=>l.includes('Còn thiếu:')));
 const cost={...p.phases[0]};s.construction.deliver(p,cost,()=>true);info=inspectWorkAt(s,point);assert.equal(info.progress,1);assert.ok(info.lines.some(l=>l.includes('Đủ vật liệu')));
 s.construction.work(p,1);assert.ok(inspectWorkAt(s,point).lines.some(l=>l.includes('1.0/3')));
 assert.equal(inspectWorkAt(s,{x:200,y:0,z:200}),null);
});

test('private and public pen reports read separate livestock and product stores',()=>{
 const s=new AdventureSession(),p=s.husbandry.ensurePen('pen','small_hutch',point);const a=s.husbandry.add('animal_rabbit',1,true,p.id);a.hunger=70;a.thirst=80;p.food=3;p.water=4;p.products.rabbit_wool=2;
 let info=inspectWorkAt(s,point);assert.equal(info.title,'Chuồng thú nhỏ');assert.ok(info.lines.some(l=>l.includes('1/4')));assert.ok(info.lines.some(l=>l.includes('3 thức ăn · 4 nước')));assert.ok(info.lines.some(l=>l.includes('Chờ thu: 2')));
 s.husbandry.pens.clear();s.villageAgriculture.registerPen('public-pen','poultry_coop',point,1);info=inspectWorkAt(s,point);assert.ok(info.lines.includes('Chuồng công cộng Bến Lau'));assert.ok(info.lines.some(l=>l.includes('6/6')));
 assert.equal(p.products.rabbit_wool,2);
});

test('reports do not leak outdoor work through indoor or cave views',()=>{
 const s=new AdventureSession();s.farm.prepare(101,0,101);s.house=point;s.homestead.enter();assert.equal(inspectWorkAt(s,point),null);s.homestead.leave();s.caveActive=true;assert.equal(inspectWorkAt(s,point),null);
});

test('rotated poultry pens are inspected using their actual saved footprint',()=>{
 const s=new AdventureSession();s.husbandry.ensurePen('rotated','poultry_coop',point);s.structures.push({...point,id:'rotated',kind:'poultry_coop',rotation:1});
 assert.equal(inspectWorkAt(s,{...point,x:104.9}),null);
 assert.equal(inspectWorkAt(s,{...point,z:104.9}).title,'Chuồng gia cầm');
});
