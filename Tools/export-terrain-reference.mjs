import fs from 'node:fs/promises';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),web=path.resolve(process.env.FIXCEL_WEB_SOURCE??path.join(root,'../TowerDefenseWeb'));const load=n=>import(pathToFileURL(path.join(web,'src/openworld',n+'.ts')));
const [{WORLD_PRESETS},{TerrainField},{HANDCRAFTED_SITES},{VILLAGE_DISTRICTS},{ORIGIN_OUTSKIRT_ROADS},{BEN_LAU_BUILDINGS,BEN_LAU_HOME_LOTS},{createRng},{FallsRiverLinks},{Hydrology},{BiomeField}]=await Promise.all(['presets','terrain','handcrafted-sites','village-districts','village-streets','village-layout','noise','falls-river-links','hydrology','biome'].map(load));
// main.ts buildWorld applies this adventure palette after selecting video-grove.
// Reject source drift instead of silently exporting the unmodified gallery preset.
const adventurePalette={grassLow:'#78c94e',grassHigh:'#64b544',cliffRock:'#805b47'};
const mainSource=await fs.readFile(path.join(web,'src/openworld/main.ts'),'utf8');
for(const [key,value] of Object.entries(adventurePalette))if(!mainSource.includes(`${key}:'${value}'`))throw new Error(`Adventure palette changed in main.ts: ${key}; update the native export first`);
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true,palette:{...WORLD_PRESETS['video-grove'].terrain.palette,...adventurePalette}};
const {chapterGroundSample}=await load('chapter-ground');
const config={preset,sites:HANDCRAFTED_SITES.map(s=>({...s,hasY:s.y!==undefined,hasWaterBias:s.waterBias!==undefined})),districts:VILLAGE_DISTRICTS.map(({id,x,z,radius})=>({id,x,z,radius})),outskirtRoads:ORIGIN_OUTSKIRT_ROADS.map(([x,z,X,Z])=>({x,z,X,Z})),villageLots:[...BEN_LAU_BUILDINGS,...BEN_LAU_HOME_LOTS].map(({tiles:[x,z,X,Z]})=>({x:x*2,z:z*2,X:(X+1)*2,Z:(Z+1)*2}))};
await fs.writeFile(path.join(root,'Assets/StreamingAssets/Fixcel25D/terrain-config.json'),JSON.stringify(config));
const seeds=[20261125,42,701,12345,-417,2147483647],sets=[];
for(const seed of seeds){const f=new TerrainField(preset,seed),rng=createRng(seed^0x1771),points=[];
const sample=(x,z)=>{const y=f.groundHeightAt(x,z),w=f.waterLevelAt(x,z),c=f.watercourseAt(x,z),biome=f.biomeAt(x,z,y),surface=f.surfaceAt(x,z,y),habitat=f.habitatAt(x,z);points.push({x,z,height:y,water:w,slope:f.slopeAt(x,z),channel:c,biome:{id:biome.id,temp:biome.temp,wet:biome.wet,blend:Object.entries(biome.blend).map(([id,value])=>({id,value}))},surface,habitat,ground:chapterGroundSample(f,x,z,y,w),road:f.roads.at(x,z)});};
for(const s of HANDCRAFTED_SITES)for(const [dx,dz]of [[0,0],[1,1],[-3.125,4.375],[s.areaRadius+9,-2]])sample(s.x+dx,s.z+dz);
for(let i=0;i<180;i++)sample((rng()-.5)*1600,(rng()-.5)*1600);
for(let x=188;x<=446;x+=7.75)for(const dz of [0,16,20,23.9,35,55])sample(x,-232+dz);
for(let x=-170;x<=-20;x+=10)for(const z of [-72,-24,0,28,68])sample(x,z);
sets.push({seed,points});console.log('Native terrain parity reference',seed,points.length);}
const provenance=[];for(const n of ['terrain','noise','hydrology','biome','height-profile','chapter-waterworks','falls-river-links','village-ground','village-foundations','forest-ecology','landscape-surface','site-sampler','settlement-layout'])provenance.push({module:n,sha256:crypto.createHash('sha256').update(await fs.readFile(path.join(web,'src/openworld',n+'.ts'))).digest('hex')});
await fs.mkdir(path.join(root,'Assets/Fixcel25D/Editor/Fixtures'),{recursive:true});await fs.writeFile(path.join(root,'Assets/Fixcel25D/Editor/Fixtures/terrain-parity.json'),JSON.stringify({provenance,sets}));
