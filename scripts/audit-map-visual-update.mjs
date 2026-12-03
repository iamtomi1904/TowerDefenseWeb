import fs from 'node:fs/promises';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {chapterField} from './check-handcrafted-sites.mjs';
import {FLOWER_FIELDS,scatterFlowers,flowerNoise} from '../src/openworld/flower-density.ts';
import {flowerPlacementAllowed} from '../src/openworld/flower-placement.ts';
import {originVillagePlan,villageMinimumGap} from '../src/openworld/origin-village-design.ts';
import {SITE_SIGNATURE_PROPS} from '../src/openworld/site-environment.ts';
import {MYTHIC_FX} from '../src/openworld/mythic-fx-design.ts';
import {VILLAGE_SHOPS} from '../src/openworld/village-commerce.ts';
import {ORIGIN_LIFE_ART} from '../src/openworld/origin-life-art.ts';
const f=chapterField(),spec=FLOWER_FIELDS.find(s=>s.code==='L05'),noise=flowerNoise(f.seed),accept=(x,z)=>flowerPlacementAllowed(spec,f,noise,x,z),flowers=scatterFlowers(spec,f.seed,accept),tiles=[0,0],counts=[0,0];
for(let z=spec.cz-50;z<spec.cz+50;z+=2)for(let x=spec.cx-50;x<spec.cx+50;x+=2){const d=Math.hypot(x+1-spec.cx,z+1-spec.cz);if(d<50&&accept(x+1,z+1))tiles[d<22?0:1]++;}
for(const p of flowers){const d=Math.hypot(p.x-spec.cx,p.z-spec.cz);if(d<50)counts[d<22?0:1]++;}
const village=originVillagePlan(f.seed^0x9173),result={seed:f.seed,method:'Actual TerrainField + shared placement predicate, before camera LOD or player-built exclusions. This is data review, not browser/GPU/FPS validation.',flowers:{instances:flowers.length,eligibleTiles:tiles,coreAndHeroCounts:counts,densities:counts.map((n,i)=>n/tiles[i]),blueShare:flowers.filter(p=>p.species<2).length/flowers.length,species:spec.species.map((s,i)=>({id:s.id,count:flowers.filter(p=>p.species===i).length}))},village:{yards:village.length,styles:new Set(village.map(p=>p.style)).size,minimumBuildingGap:villageMinimumGap(village),smokeSources:village.filter(p=>p.smoke).length,services:VILLAGE_SHOPS.length,market:[32,26]},authoredEnvironments:Object.keys(SITE_SIGNATURE_PROPS).length,mythicProfiles:Object.keys(MYTHIC_FX).length,pending:['Actual browser rendering and shader compilation','Day/night/max-zoom screenshots','N9 performance comparison against baseline','Human visual review of N2/N5/N6/N7/N10/N12']};
await fs.mkdir('docs/validation-map-update',{recursive:true});await fs.writeFile('docs/validation-map-update/visual-data-audit.json',JSON.stringify(result,null,2)+'\n');
const prompts=[JSON.parse(await fs.readFile('docs/art-map-upgrade/prompts.json')),JSON.parse(await fs.readFile('docs/art-map-upgrade/village-prompts.json')),JSON.parse(await fs.readFile('docs/art-map-upgrade/public-prompts.json')),JSON.parse(await fs.readFile('docs/art-map-upgrade/compost-prompt.json')),JSON.parse(await fs.readFile('docs/art-map-upgrade/pixel-revisions.json')),JSON.parse(await fs.readFile('docs/art-map-upgrade/landmark-decor-prompts.json'))].flatMap(p=>p.assets??[{id:p.id??p.asset,prompt:p.prompt}]);
await fs.writeFile('docs/art-map-upgrade/manifest.json',JSON.stringify({method:'Built-in image_gen; originals preserved in workspace; deterministic nearest-neighbour/icon/normal/glow bakes.',assets:prompts.map(p=>({id:p.id,prompt:p.prompt,...(p.cutoutPrompt?{cutoutPrompt:p.cutoutPrompt}:{}),source:'D:/New world/TowerDefenseWeb/docs/art-map-upgrade/sources/'+p.id+'.png',icon:'D:/New world/TowerDefenseWeb/public'+ORIGIN_LIFE_ART[p.id].icon,world:'D:/New world/TowerDefenseWeb/public'+ORIGIN_LIFE_ART[p.id].world,normal:'D:/New world/TowerDefenseWeb/public'+ORIGIN_LIFE_ART[p.id].world.replace('.png','-normal.png')}))},null,2)+'\n');
const style=JSON.parse(await fs.readFile('docs/art-map-upgrade/style-policy.json')),checked=[];
for(const [id,grid]of Object.entries(style.nativeGrids)){
 const {data,info}=await sharp('public'+ORIGIN_LIFE_ART[id].world).ensureAlpha().raw().toBuffer({resolveWithObject:true}),factor=info.width/grid;
 if(!Number.isInteger(factor)||info.width!==info.height)throw Error('Non-integer native pixel bake '+id);
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const n=(y*info.width+x)*4,source=((y-y%factor)*info.width+x-x%factor)*4;for(let c=0;c<4;c++)if(data[n+c]!==data[source+c])throw Error('Broken native pixel block '+id);if(style.alphaThresholds?.[id]&&data[n+3]!==0&&data[n+3]!==255)throw Error('Soft alpha outside pixel cutout '+id);}
 checked.push({id,nativeGrid:grid,world:[info.width,info.height],integerScale:factor,...(style.alphaThresholds?.[id]?{hardAlpha:true}:{})});
}
await fs.writeFile('docs/validation-map-update/style-check.json',JSON.stringify({approvedReference:style.reference,referenceHash:createHash('sha256').update(await fs.readFile(style.reference)).digest('hex').slice(0,12),assets:checked,entryHash:createHash('sha256').update(await fs.readFile('public/openworld/openworld.js')).digest('hex').slice(0,12),checks:'Actual baked dimensions, every native pixel block, alpha cutouts; does not prove visual quality or GPU rendering.',browserRendering:'pending'},null,2)+'\n');
console.log(JSON.stringify({flowerDensities:result.flowers.densities,blueShare:result.flowers.blueShare,minimumBuildingGap:result.village.minimumBuildingGap,generatedAssets:prompts.length,runtimeValidation:'pending'}));
