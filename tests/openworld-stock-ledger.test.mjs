import test from 'node:test';
import assert from 'node:assert/strict';
import {RealmState} from '../src/openworld/realm-state.ts';
import {StockLedger} from '../src/openworld/stock-ledger.ts';
import {TownIndustry} from '../src/openworld/town-operations.ts';
import {Farming} from '../src/openworld/farming.ts';
import {VillageAgriculture} from '../src/openworld/village-agriculture.ts';
const row=(r,id,day=1)=>r.stockLedger.snapshot().days.find(d=>d.day===day)?.items[id];

test('stock ledger follows real farmer harvests and processing inputs and outputs',()=>{
 const r=new RealmState();r.level=1;r.stock={wood:10};r.residents.push({id:'f',role:'farmer',name:'Nông'});
 const farm=new Farming(),p=farm.prepare(1,0,1);farm.plant(p,'wheat_seed',()=>true);p.owner='village';p.villageId='player-village';p.growth=1;
 r.farmWork(1,8,farm,42);assert.equal(row(r,'wheat_grain').received,r.stock.wheat_grain);assert.ok(row(r,'wheat_grain').received>0);
 const industry=new TownIndustry();industry.enabled=new Set(['plank']);industry.update(8,1,8,1,new Set(['workbench']),r.stock,0);
 assert.deepEqual(row(r,'wood'),{received:0,spent:2});assert.deepEqual(row(r,'plank'),{received:2,spent:0});
});

test('transfers and expired food are counted once; saves and initial stock do not mint income',()=>{
 const r=new RealmState();r.stock={wood:10,deer_milk:2};assert.equal(r.stockLedger.snapshot().days.length,0);
 r.stock.wood+=4;r.stock.wood-=3;r.foodStorage.advance(2400);
 assert.deepEqual(row(r,'wood'),{received:4,spent:3});assert.deepEqual(row(r,'deer_milk'),{received:0,spent:2});
 const s=r.snapshot(),copy=RealmState.restore(JSON.parse(JSON.stringify(s)));assert.deepEqual(copy.stockLedger.snapshot(),r.stockLedger.snapshot());
 copy.stock.wood++;assert.equal(row(copy,'wood').received,5);assert.equal(row(r,'wood').received,4);
 delete s.stockLedger;const legacy=RealmState.restore(s);assert.equal(legacy.stockLedger.snapshot().days.length,0);assert.equal(legacy.stock.wood,11);
});

test('daily history is bounded to seven days and malformed saved rows cannot alter inventory',()=>{
 const ledger=new StockLedger();for(let day=1;day<=12;day++){ledger.setDay(day);ledger.record('wood',day);}
 assert.deepEqual(ledger.snapshot().days.map(d=>d.day),[12,11,10,9,8,7,6]);
 const r=new RealmState();r.stock={wood:7};const s=r.snapshot();s.stockLedger={day:12,days:[{day:12,items:{wood:{received:-5,spent:3},stone:{received:2,spent:1},fake:{received:3,spent:0}}},{day:1,items:{wood:{received:9,spent:0}}}]};
 const safe=RealmState.restore(s);assert.equal(safe.stock.wood,7);assert.deepEqual(row(safe,'stone',12),{received:2,spent:1});assert.equal(row(safe,'wood',12),undefined);assert.equal(safe.stockLedger.snapshot().days.length,1);
});

test('public village production keeps its own daily report across saves',()=>{
 const v=new VillageAgriculture(),p=v.registerPlot({x:100,y:0,z:100},'wheat_seed');p.growth=1;v.realm.meals.lastDay=2;v.realm.meals.fed=v.realm.meals.needed=4;
 v.update(1,3,8,false,()=>({temperature:.6,moisture:.6}),42);
 assert.ok(row(v.realm,'wheat_grain',3).received>0);
 const copy=new VillageAgriculture();copy.restore(v.snapshot());assert.deepEqual(copy.realm.stockLedger.snapshot(),v.realm.stockLedger.snapshot());
 assert.equal(row(new RealmState(),'wheat_grain',3),undefined);
});
