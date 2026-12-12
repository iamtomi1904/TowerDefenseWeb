import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const {architectureFor}=await load('building-architecture'),{buildingFacing}=await load('construction'),{residentNeedsCare,residentCanWork}=await load('town-clinic');
const clinicDepth=architectureFor('herbal_clinic').depth,cases=[];
for(const health of [0,25,25.01,99,100])for(const stamina of [0,9.99,10,99,100])for(const poisoned of [false,true])cases.push({health,stamina,poisoned,needed:residentNeedsCare({health,stamina,poisoned}),canWork:residentCanWork({health,stamina,poisoned})});
const entrances=[0,1,2,3].map(rotation=>{const f=buildingFacing(rotation),offset=clinicDepth/2+1;return {rotation,x:10+f.x*offset,z:20+f.z*offset};});
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/npc-care.json'),JSON.stringify({clinicDepth,cases,entrances}));console.log('NPC_CARE_EXPORTED',clinicDepth,cases.length);
