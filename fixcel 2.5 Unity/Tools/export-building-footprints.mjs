import fs from 'node:fs/promises';import path from 'node:path';import {root,load} from './web-export-runtime.mjs';
const {CATALOG_FURNITURE}=await load('catalog-data');const {buildingFootprint,buildingBodyFootprint}=await load('building-footprint');
const entries=[...Object.keys(CATALOG_FURNITURE),"house","house_upgrade_2","house_upgrade_3","house_upgrade_4"].flatMap(kind=>[0,1,2,3].map(rotation=>({kind,rotation,...buildingFootprint(kind,rotation),bodyWidth:buildingBodyFootprint(kind,rotation).width,bodyDepth:buildingBodyFootprint(kind,rotation).depth})));
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/building-footprints.json'),JSON.stringify({entries}));console.log('BUILDING_FOOTPRINTS',entries.length);

