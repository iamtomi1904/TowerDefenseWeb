import fs from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {AdventureSession} from '../src/openworld/adventure-session.ts';
const s=new AdventureSession(),player={x:1000,y:0,z:1000},world={heightAt:()=>0,waterLevel:-1,blocked:()=>false,spawnAllowed:()=>false};
s.position=[player.x,player.z];s.house={x:1000,y:0,z:1000};s.realm.level=1;s.realm.name='Benchmark riêng';s.realm.stock={wheat_seed:2000,clean_water:2000,fiber:2000,berry:2000,wheat_bread:2000,compost:2000};
const roles=['farmer','rancher','builder','processor','guard'];for(let i=0;i<40;i++)s.realm.residents.push({id:'bench:'+i,name:'Cư dân '+i,role:roles[i%roles.length]});
for(let i=0;i<256;i++){const p=s.farm.prepare(1050+(i%16)*2,0,1050+Math.floor(i/16)*2);p.owner='village';p.villageId='player-village';s.farm.plant(p,'wheat_seed',()=>true);p.water=.2+(i%5)*.15;p.growth=(i%4)/4;}
for(let i=0;i<22;i++){const p={id:'coop:'+i,kind:'poultry_coop',x:1100+(i%6)*12,y:0,z:1100+Math.floor(i/6)*12};s.structures.push(p);s.husbandry.ensurePen(p.id,p.kind,p);for(let j=0;j<6;j++)s.husbandry.add('animal_quail',1,true,p.id);}
for(let i=s.structures.length;i<240;i++)s.structures.push({id:'path:'+i,kind:'stone_path',x:1200+i*2,y:0,z:1200});
for(let i=0;i<60;i++)s.update(.1,player,world);
const samples=[];for(let i=0;i<600;i++){const start=performance.now();s.update(.1,player,world);samples.push(performance.now()-start);}samples.sort((a,b)=>a-b);
const report={scope:'CPU simulation only; no browser, rendering, pathfinding obstacles or GPU measurements',node:process.version,residents:s.realm.residents.length,plots:s.farm.plots.size,animals:s.husbandry.animals.size,structures:s.structures.length,frames:samples.length,meanMs:samples.reduce((a,b)=>a+b,0)/samples.length,p95Ms:samples[Math.floor(samples.length*.95)],maxMs:samples.at(-1),saveBytes:Buffer.byteLength(JSON.stringify(s.snapshot()))};
await fs.writeFile('docs/building-simulation-benchmark.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
