import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),web=path.resolve(process.env.FIXCEL_WEB_SOURCE??path.join(root,'../TowerDefenseWeb')),require=createRequire(path.join(web,'package.json')),sharp=require('sharp');
const output=path.join(root,'Assets/StreamingAssets/Fixcel25D');await fs.mkdir(output,{recursive:true});
const load=name=>import(pathToFileURL(path.join(web,'src/openworld/'+name+'.ts')));
const [{HANDCRAFTED_SITES,STORY_ROADS},{CHAPTER_ART},{ORIGIN_LIFE_ART},{FARM_BUILDING_ART},{MOON_GATE_ART,MOON_GATE_DECOR_ART},runtime,{FOREST},{OPENING_QUESTS,SIDE_QUESTS},magic,{moonGateGardenPlan},{silverLakeHabitatPlan},{chapterNodes},{TerrainField},{WORLD_PRESETS},village,{architectureFor}]=await Promise.all(['handcrafted-sites','chapter-art','origin-life-art','farm-building-art','moon-gate-art','catalog-data','forest-data','story-chapter','magic','moon-gate-garden-plan','silver-lake-habitat','chapter-resources','terrain','presets','village-layout','building-architecture'].map(load));
const catalog=JSON.parse(await fs.readFile(path.join(web,'public/forest-catalog.json'),'utf8')),entries=new Map(catalog.entries.map(e=>[e.id,e]));
const ingredients=o=>Object.entries(o??{}).map(([id,count])=>({id,count}));
const items=catalog.entries.map(e=>({id:e.id,name:e.name,kind:e.kind,group:e.group,description:e.description,uses:e.uses??'',stack:e.stack??1,slot:({hat:'head',coat:'body',pants:'legs',boots:'feet'})[e.slot]??e.slot??'',stationId:e.stationId??(e.kind==='furniture'?e.id.replace(/^furn_/,''):''),durability:e.durability??0,attack:e.attack??0,defense:e.defense??0,power:e.power??0,icon:e.image.replace(/^\//,'').split('?')[0]}));
const recipes=Object.values(runtime.CATALOG_RECIPES).map(r=>({id:r.id,station:r.station,seconds:r.seconds,count:r.count??1,cost:ingredients(r.cost),alternatives:(r.alternatives??[]).map(c=>({cost:ingredients(c)})),output:ingredients(runtime.CATALOG_PROCESSING[r.id]?.output??{[r.id]:r.count??1})}));
const write=(name,data)=>fs.writeFile(path.join(output,name+'.json'),JSON.stringify(data));
await write('items',{items,recipes,stations:Object.entries(runtime.STATION_NAMES).map(([id,name])=>({id,name}))});
await write('rules',{main:OPENING_QUESTS,side:SIDE_QUESTS,runes:Object.entries(magic.RUNES).map(([id,d])=>({id,...d})),spells:Object.entries(magic.SPELLS).map(([id,d])=>({id,...d})),catalogVersion:catalog.version});
await write('landmarks',{sites:HANDCRAFTED_SITES,roads:STORY_ROADS.map(([from,to])=>({from,to}))});
await write('nature',{resources:Object.entries(FOREST).map(([id,d])=>({id,...d}))});
const art=new Map(Object.entries({...CHAPTER_ART,...ORIGIN_LIFE_ART,...FARM_BUILDING_ART,...MOON_GATE_DECOR_ART,'moon-gate-sanctuary':MOON_GATE_ART}));
for(const [id,e]of entries)if(!art.has(id))art.set(id,{world:e.image,icon:e.image,width:128,height:128,foot:.94});
for(const [id,meta]of Object.entries((await load('silver-lake-art')).SILVER_LAKE_ART))art.set(id,{...meta,world:'/openworld-art/silver-lake/'+id+'.png',foot:.94,glow:'/openworld-art/silver-lake/'+id+'-glow.png'});
const clean=p=>(p??'').replace(/^\//,'').split('?')[0];
const artEntries=[];for(const [id,a]of art){const source=clean(a.world??a.icon);if(!source)continue;try{const m=await sharp(path.join(web,'public',source)).metadata();artEntries.push({id,path:source,normal:source.replace(/\.png$/,'-normal.png'),glow:typeof a.glow==='string'?clean(a.glow):source.replace(/\.png$/,'-glow.png'),width:m.width,height:m.height,foot:a.foot??.94,icon:clean(a.icon??a.world),atlas:clean(a.atlas),frameSize:a.frameSize??0});}catch{}}
await write('art',{entries:artEntries});
console.log('Copying original pixel assets without resampling…');await fs.cp(path.join(web,'public/openworld-art'),path.join(output,'openworld-art'),{recursive:true});
const {paintBase,paintGarment,WEARABLE_VISUALS,DOLL}=await load('hero-doll'),{heroHead}=await load('hero-head-pixels'),{HERO_ACTIONS,heroPose}=await load('hero-poses');
const charDir=path.join(output,'Characters');await fs.mkdir(charDir,{recursive:true});
async function atlas(file,draw){const bytes=Buffer.alloc(DOLL*4*DOLL*4*4);for(let d=0;d<4;d++)for(let c=0;c<4;c++){const p=draw(d,c);for(let y=0;y<DOLL;y++)Buffer.from(p.buffer,p.byteOffset+y*DOLL*4,DOLL*4).copy(bytes,((d*DOLL+y)*DOLL*4+c*DOLL)*4);}await sharp(bytes,{raw:{width:DOLL*4,height:DOLL*4,channels:4}}).png().toFile(path.join(charDir,file+'.png'));}
for(const hero of ['lam','phong']){await sharp(heroHead(hero,0),{raw:{width:DOLL,height:DOLL,channels:4}}).png().toFile(path.join(charDir,hero+'-portrait.png'));for(let d=0;d<4;d++)await sharp(heroHead(hero,d),{raw:{width:DOLL,height:DOLL,channels:4}}).png().toFile(path.join(charDir,hero+'-head-'+d+'.png'));for(const action of HERO_ACTIONS)await atlas(hero+'-'+action,(d,c)=>paintBase(hero,d,c,action));}
for(const id of Object.keys(WEARABLE_VISUALS))for(const action of HERO_ACTIONS)await atlas(id+'-'+action,(d,c)=>paintGarment(id,d,c,action));
await write('characters',{cell:DOLL,pivotX:64,pivotY:108,actions:HERO_ACTIONS,wearables:Object.entries(WEARABLE_VISUALS).map(([id,v])=>({id,slot:v.slot})),poses:HERO_ACTIONS.flatMap(action=>Array.from({length:4},(_,d)=>Array.from({length:4},(_,frame)=>({action,direction:d,frame,...heroPose(d,frame,action)}))).flat())});
console.log('Exported separate anatomical, head and clothing layers from the actual web compositor.');
const preset={...WORLD_PRESETS['video-grove'].terrain,forestLandscape:true,maxHeight:16,hasRiver:true,generationVersion:2,chapterOne:true},seeds=(process.env.FIXCEL_SEEDS??'20261125,42,701').split(',').map(Number),maps=[];
const landmarkArt={beacon:'beacon_altar',cave:'prop_cave_mouth_l',village:'village_market',meadow:'nature_blue_bell',circle:'lm_council_table',tower:'watchtower-ruin-25d',lake:'lm_lake_shrine',bridge:'lm_bridge_old',camp:'prop_tent_torn',waterfall:'spirit_water_source',mountain:'summit-observatory',swamp:'nature_dead_tree_swamp',temple:'lm_sunken_shrine',hill:'nature_boulder',mother:'lm_mother_tree_awake',gate:'lm_border_gate',hollow:'lm_spirit_hollow',well:'lm_whisper_well',garden:'lm_petrified_person_a',floating:'lm_floating_stone_m',moon:'moon-gate-sanctuary'};
for(const [id,file,w,h]of [['watchtower-ruin-25d','watchtower-ruin',512,384],['summit-observatory','summit-observatory',512,512],['beacon_altar','beacon-altar',256,256]])if(!artEntries.some(a=>a.id===id))artEntries.push({id,path:'openworld-art/'+(id==='beacon_altar'?'v39/':'landmark-25d/')+file+'.png',width:w,height:h,foot:.94,normal:'openworld-art/landmark-25d/'+file+'-normal.png',glow:'openworld-art/landmark-25d/'+file+'-glow.png'});
const {chapterGroundSample,MAP_GROUND_COLORS}=await load('chapter-ground'),{signatureScenery}=await load('signature-scenery'),{createRng}=await load('noise');
for(const seed of seeds){
 const field=new TerrainField(preset,seed),tile=preset.tileSize,min=-720,width=Math.ceil(1440/tile),stride=24,data=Buffer.alloc(width*width*stride),placements=[],nodeList=chapterNodes(seed);
 for(let z=0;z<width;z++){if(z%128===0)console.log('Terrain',seed,z+'/'+width);for(let x=0;x<width;x++){const wx=min+(x+.5)*tile,wz=min+(z+.5)*tile,i=(z*width+x)*stride,e=tile*.499;for(const [j,[dx,dz]]of [[-e,-e],[e,-e],[e,e],[-e,e]].entries())data.writeFloatLE(field.groundHeightAt(wx+dx,wz+dz),i+j*4);const y=field.groundHeightAt(wx,wz),water=field.waterLevelAt(wx,wz);data.writeFloatLE(water,i+16);const family=chapterGroundSample(field,wx,wz,y,water).family,c=MAP_GROUND_COLORS[family]??[106,148,64];data[i+20]=family;data[i+21]=c[0];data[i+22]=c[1];data[i+23]=c[2];}}
 await fs.writeFile(path.join(output,'terrain-'+seed+'.bytes'),data);maps.push({seed,file:'terrain-'+seed+'.bytes',width,height:width,minX:min,minZ:min,tile,stride});
 const place=(id,kind,x,z,size,extra={})=>{if(!artEntries.some(a=>a.id===kind))return;placements.push({id,kind,x,y:field.groundHeightAt(x,z),z,size,...extra});};
 for(const s of HANDCRAFTED_SITES){place(s.id,landmarkArt[s.kind],s.x,s.z,s.kind==='mother'?40:s.kind==='moon'?13:s.kind==='tower'?12:s.kind==='village'?0:10,{label:s.name,site:s.code});for(const [i,p]of signatureScenery(s,field).entries())place(s.id+':decor:'+i,p.art,s.x+p.x,s.z+p.z,p.size,{y:p.y});}
 for(const [i,p]of [...moonGateGardenPlan(),...silverLakeHabitatPlan()].entries()){if(p.kind==='silver-lotus'||field.groundHeightAt(p.x,p.z)>field.waterLevelAt(p.x,p.z)+.15)place('lunar:'+i,p.kind,p.x,p.z,p.size,{y:p.kind==='silver-lotus'?field.waterLevelAt(p.x,p.z)+.04:field.groundHeightAt(p.x,p.z),flip:p.flip??false});}
 for(const b of village.BEN_LAU_BUILDINGS){const a=architectureFor(b.kind);if(a)place('village:'+b.kind,a.art,-80+b.x,b.z,12,{label:runtime.CATALOG_FURNITURE[b.kind]?.name??b.kind,building:b.kind,rotation:b.rotation,doorX:-80+b.door.x,doorZ:b.door.z});}
 for(const [i,b]of village.BEN_LAU_HOME_LOTS.entries())place('village:home:'+i,'house_cabin',-80+b.x,b.z,9,{building:'home'});
 // Procedural nature is generated by NativeForestGenerator at runtime, with original IDs and templates.

 for(const n of nodeList)if(!n.id.startsWith('chapter:lunar:')&&n.kind!=='spirit_water_source'&&n.space==='outside')place(n.id,n.kind,n.x,n.z,n.size,{resource:n.id});
 for(const o of placements){if(!o.id.startsWith('lunar:'))continue;const n=nodeList.find(n=>n.id.startsWith('chapter:lunar:')&&n.kind===o.kind&&Math.abs(n.x-o.x)<.001&&Math.abs(n.z-o.z)<.001);if(n)o.resource=n.id;}await write('world-'+seed,{placements,resources:nodeList});console.log('World',seed,placements.length,'placements',nodeList.length,'authored resource nodes');
}
await write('maps',{maps});await write('art',{entries:artEntries});
await fs.mkdir(path.join(root,'ReferenceWebSnapshot'),{recursive:true});await fs.cp(path.join(web,'src/openworld'),path.join(root,'ReferenceWebSnapshot/src/openworld'),{recursive:true});await fs.cp(path.join(web,'docs/reference-v4'),path.join(root,'ReferenceWebSnapshot/spec'),{recursive:true});
const sources=await fs.readdir(path.join(web,'src/openworld')),hash=crypto.createHash('sha256').update(await fs.readFile(path.join(web,'public/forest-catalog.json'))).digest('hex');
await fs.writeFile(path.join(root,'Docs/source-provenance.json'),JSON.stringify({webSource:web,catalogSha256:hash,exportedAt:new Date().toISOString(),assets:'Original PNG bytes copied without resampling',runtime:'C# Unity; no browser/WebView/JavaScript interpreter',webModules:sources.filter(f=>f.endsWith('.ts')),maps:seeds},null,2));
console.log('FIXCEL_EXPORT_COMPLETE');
