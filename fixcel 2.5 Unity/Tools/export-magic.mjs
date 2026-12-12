import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const {MagicState,SPELLS,RUNES}=await load('magic');
function snapshot(m){const s=m.snapshot();return {...s,cooldowns:Object.entries(s.cooldowns).map(([id,remaining])=>({id,remaining}))};}
const traces=[];
for(const rank of [0,1,2])for(const id of Object.keys(SPELLS))for(const pay of [false,true])for(const power of [1,1.25]){
 const m=new MagicState();m.promote(rank);for(const r of Object.keys(RUNES))m.runes.add(r);for(const s of Object.keys(SPELLS))m.known.add(s);const initial=snapshot(m),ops=[];
 function op(o){let result=null,damage=-1,payCalls=0;const conductor=()=>{payCalls++;return o.pay};if(o.kind==='cast')result=m.cast(o.id,conductor,o.power);if(o.kind==='pair')result=m.pair(o.a,o.b,conductor,o.power);if(o.kind==='tick')m.tick(o.dt,o.unlocked,o.near,o.full,o.fog,o.balanced);if(o.kind==='absorb')damage=m.absorb(o.amount);ops.push({...o,result,damage,payCalls,state:snapshot(m)});}
 op({kind:'cast',id,pay,power});op({kind:'cast',id,pay:true,power});op({kind:'absorb',amount:12});
 for(const dt of [.01,.1,1,0,-1,.075])op({kind:'tick',dt,unlocked:true,near:rank===2,full:power>1,fog:!pay,balanced:true});
 op({kind:'pair',a:'hoa',b:'nhan',pay,power});op({kind:'pair',a:'hoa',b:'hoa',pay,power});op({kind:'absorb',amount:50});traces.push({initial,ops});
}
const restores=[];for(const version of [0,1])for(const rank of [-1,0,1,2,7])for(const mana of [-5,23,1000]){const m=new MagicState();const input={version,rank,mana,runes:['mam','bad','hoa','mam'],known:['light','bad'],cooldowns:{light:100,gate:-5,bolt:.7,bad:1},buffs:[{id:'light',remaining:1000,strength:150},{id:'bad',remaining:5,strength:1},{id:'honey',remaining:0,strength:2},{id:'mana_potion',remaining:1,strength:2}],last:'shield'};m.restore(input);restores.push({input:{...input,cooldowns:Object.entries(input.cooldowns).map(([id,remaining])=>({id,remaining}))},state:snapshot(m)});}
await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/magic-reference.json'),JSON.stringify({traces,restores}));console.log('MAGIC_EXPORTED',traces.length,restores.length);
