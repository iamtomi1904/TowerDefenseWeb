import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {writeGenerated} from './write-generated.mjs';
import {applyArtRedraws} from './bake-art-redraws.mjs';
const root=new URL('../',import.meta.url),source=new URL('docs/art-origin-life/sources/',root),output=new URL('public/openworld-art/origin-life/',root),manifest={};
const pixelStyle=JSON.parse(await fs.readFile(new URL('docs/art-map-upgrade/style-policy.json',root)));
await fs.mkdir(new URL('world/',output),{recursive:true});
await fs.mkdir(new URL('actors/',output),{recursive:true});
await fs.mkdir(new URL('portraits/',output),{recursive:true});
async function bake(input,width,height,target){
 const bytes=await sharp(input).resize(width,height,{kernel:'nearest',fit:'contain',background:'#00000000'}).png().toBuffer();await fs.writeFile(target,bytes);
 const {data}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=Buffer.alloc(data.length);let bottom=0,count=0;
 const luminance=(x,y)=>{const n=(Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x)))*4;return (data[n]*.2126+data[n+1]*.7152+data[n+2]*.0722)/255;};
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const n=(y*width+x)*4,dx=(luminance(x-1,y)-luminance(x+1,y))*.45,dy=(luminance(x,y+1)-luminance(x,y-1))*.45,length=Math.hypot(dx,dy,1);
  normal[n]=Math.round((dx/length*.5+.5)*255);normal[n+1]=Math.round((dy/length*.5+.5)*255);normal[n+2]=Math.round((1/length*.5+.5)*255);normal[n+3]=data[n+3];
  if(data[n+3]>127){count++;bottom=Math.max(bottom,y+1);}
 }
 if(count<20||count>width*height*.95)throw Error('Invalid transparent silhouette '+target);
 await sharp(normal,{raw:{width,height,channels:4}}).png().toFile(target.replace('.png','-normal.png'));return {width,height,foot:bottom/height};
}
for(const id of ['nature_beehive','honey','beeswax','clue_tide_stone','clue_memory_ice','animal_marsh_frog','frog_legs','prop_market_stall','prop_barrel_crate_barrel','prop_barrel_crate_stack','nature_leyline_node','lm_cave_crystal_entrance','prop_hay_bale','nature_lam_crystal_m','nature_dead_tree_swamp','nature_lily_pad','nature_snow_pine','old_map','elder_ring','nature_giant_root_dry','nature_giant_root','nature_giant_root_arch','nature_moon_lotus_bud']){
 let bytes=await fs.readFile(new URL(id+'.png',source));if(id==='nature_giant_root_arch'){const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let n=3;n<data.length;n+=4)data[n]=data[n]>127?255:0;bytes=await sharp(data,{raw:info}).png().toBuffer();}await bake(bytes,320,320,fileURLToPath(new URL(id+'.png',output)));
 const extent=id==='lm_cave_crystal_entrance'?288:id==='prop_market_stall'?256:192,width=id.startsWith('nature_giant_root')?384:extent,height=id==='nature_giant_root_arch'?256:id.startsWith('nature_giant_root')?192:extent,details=await bake(bytes,width,height,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',source:'imagegen built-in',normal:'luminance-gradient bake; source alpha retained'};
 if(id==='nature_leyline_node'||id==='nature_lam_crystal_m'||id==='elder_ring'||id==='nature_giant_root'||id==='nature_giant_root_arch'||id==='lm_cave_crystal_entrance'){
  const {data,info}=await sharp(fileURLToPath(new URL('world/'+id+'.png',output))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let n=0;n<data.length;n+=4){const cyan=data[n+1]>data[n]*1.1&&data[n+2]>data[n]*1.1,purple=id==='lm_cave_crystal_entrance'&&data[n+2]>data[n+1]*1.15&&data[n+2]>data[n]*1.02;if(!cyan&&!purple)data[n+3]=0;}
  await sharp(data,{raw:info}).png().toFile(fileURLToPath(new URL('world/'+id+'-glow.png',output)));manifest[id].glow=manifest[id].world.replace('.png','-glow.png');
 }
}
const bee=await fs.readFile(new URL('creature_bee.png',source)),meta=await sharp(bee).metadata(),cells=[];
for(let i=0;i<4;i++){const left=Math.floor(meta.width*i/4),width=Math.floor(meta.width*(i+1)/4)-left;cells.push({input:await sharp(bee).extract({left,top:0,width,height:meta.height}).resize(64,64,{kernel:'nearest',fit:'contain',background:'#00000000'}).png().toBuffer(),left:i*64,top:0});}
const strip=await sharp({create:{width:256,height:64,channels:4,background:'#00000000'}}).composite(cells).png().toBuffer();await bake(strip,256,64,fileURLToPath(new URL('creature_bee.png',output)));
manifest.creature_bee={atlas:'/openworld-art/origin-life/creature_bee.png',width:256,height:64,frames:4,frameSize:64,source:'imagegen built-in'};
const frogSource=await fs.readFile(new URL('animal_marsh_frog-atlas-clean.png',source)),frogMeta=await sharp(frogSource).metadata(),frogCells=[],frogCuts=[];let frogExtent=1;
for(let row=0;row<3;row++)for(let col=0;col<6;col++){
 const left=Math.floor(frogMeta.width*col/6),top=Math.floor(frogMeta.height*row/3),width=Math.floor(frogMeta.width*(col+1)/6)-left,height=Math.floor(frogMeta.height*(row+1)/3)-top;
 const cell=await sharp(frogSource).extract({left,top,width,height}).png().toBuffer();
 const cut=await sharp(cell).trim({threshold:30}).ensureAlpha().raw().toBuffer({resolveWithObject:true});frogCuts.push(cut);frogExtent=Math.max(frogExtent,cut.info.width,cut.info.height);
}
for(let row=0;row<3;row++)for(let col=0;col<6;col++){
 const raw=frogCuts[row*6+col],cut=await sharp(raw.data,{raw:raw.info}).resize(Math.max(1,Math.round(raw.info.width/frogExtent*46)),Math.max(1,Math.round(raw.info.height/frogExtent*46)),{kernel:'nearest'}).raw().toBuffer({resolveWithObject:true});
 for(let i=3;i<cut.data.length;i+=4)cut.data[i]=cut.data[i]>127?255:0;
 frogCells.push({input:await sharp(cut.data,{raw:cut.info}).png().toBuffer(),left:col*64+Math.floor((64-cut.info.width)/2),top:row*64+54-cut.info.height});
}
const frogStrip=await sharp({create:{width:384,height:192,channels:4,background:'#00000000'}}).composite(frogCells).png().toBuffer();await bake(frogStrip,384,192,fileURLToPath(new URL('animal_marsh_frog-atlas.png',output)));
manifest['animal_marsh_frog-atlas']={atlas:'/openworld-art/origin-life/animal_marsh_frog-atlas.png',width:384,height:192,frames:18,frameSize:64,pivot:[32,54],columns:6,rows:3,source:'imagegen built-in'};
for(const id of ['npc_villager_a','npc_villager_b']){
 const input=await fs.readFile(new URL(id+'.png',source)),meta=await sharp(input).metadata(),cuts=[],tiles=[];let extent=1;
 for(let row=0;row<9;row++)for(let col=0;col<4;col++){
  const left=Math.floor(meta.width*col/4),top=Math.floor(meta.height*row/9),width=Math.floor(meta.width*(col+1)/4)-left,height=Math.floor(meta.height*(row+1)/9)-top;
  const cell=await sharp(input).extract({left,top,width,height}).png().toBuffer(),cut=await sharp(cell).trim({threshold:30}).ensureAlpha().raw().toBuffer({resolveWithObject:true});cuts.push(cut);extent=Math.max(extent,cut.info.width,cut.info.height);
 }
 for(const [i,raw]of cuts.entries()){
  const cut=await sharp(raw.data,{raw:raw.info}).resize(Math.max(1,Math.round(raw.info.width/extent*46)),Math.max(1,Math.round(raw.info.height/extent*46)),{kernel:'nearest'}).raw().toBuffer({resolveWithObject:true});let bottom=0;for(let n=3;n<cut.data.length;n+=4){cut.data[n]=cut.data[n]>127?255:0;if(cut.data[n])bottom=Math.max(bottom,Math.floor((n/4)/cut.info.width)+1);}
  tiles.push({input:await sharp(cut.data,{raw:cut.info}).png().toBuffer(),left:i%4*64+Math.floor((64-cut.info.width)/2),top:Math.floor(i/4)*64+54-bottom});
 }
 const atlas=await sharp({create:{width:256,height:576,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();await bake(atlas,256,576,fileURLToPath(new URL('actors/'+id+'.png',output)));
 const first=await sharp(atlas).extract({left:0,top:0,width:64,height:64}).png().toBuffer();await bake(first,320,320,fileURLToPath(new URL(id+'.png',output)));const details=await bake(first,192,192,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',atlas:'/openworld-art/origin-life/actors/'+id+'.png',frames:36,columns:4,rows:9,frameSize:64,pivot:[32,54],source:'imagegen built-in'};
}
// Named NPCs retain their existing walk/work poses; newly drawn reactions fill rows 6–8.
// Normalize opaque content, rather than faint edge pixels, so every actor has the spec foot pivot.
async function actorCuts(input,rows,columns=4){
 const meta=await sharp(input).metadata(),cuts=[];
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const left=Math.floor(meta.width*col/columns),top=Math.floor(meta.height*row/rows),width=Math.floor(meta.width*(col+1)/columns)-left,height=Math.floor(meta.height*(row+1)/rows)-top;
  const raw=await sharp(input).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});let x0=width,y0=height,x1=-1,y1=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const n=(y*width+x)*4;raw.data[n+3]=raw.data[n+3]>127?255:0;if(raw.data[n+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
  if(x1<x0)throw Error('Empty NPC cell '+row+':'+col);
  const cut=await sharp(raw.data,{raw:raw.info}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).png().toBuffer();cuts.push({input:cut,width:x1-x0+1,height:y1-y0+1});
 }
 return cuts;
}
async function registerActorCuts(cuts,offset=0,target=46){
 // Scale the standing body consistently; a long rod must not shrink every walk pose.
 const scale=Math.min(target/cuts[0].height,60/Math.max(...cuts.map(c=>c.width)),52/Math.max(...cuts.map(c=>c.height)));
 return Promise.all(cuts.map(async(c,i)=>{const width=Math.max(1,Math.round(c.width*scale)),height=Math.max(1,Math.round(c.height*scale));return {input:await sharp(c.input).resize(width,height,{kernel:'nearest'}).png().toBuffer(),left:i%4*64+Math.floor((64-width)/2),top:Math.floor((i+offset)/4)*64+54-height};}));
}
for(const id of ['npc_elder_lau','npc_elder_lau_keeper','npc_herbalist_mo','npc_hunter_khai','npc_smith_dong','npc_fisher_chai']){
 let tiles;
 if(id==='npc_elder_lau')tiles=await registerActorCuts(await actorCuts(await fs.readFile(new URL(id+'-36.png',source)),9));
 else{
  const previous=id==='npc_elder_lau_keeper'?'npc_elder_lau':id;
  const base=await actorCuts(await fs.readFile(new URL('public/openworld-art/v40/actors/'+previous+'.png',root)),6);
  const reaction=await actorCuts(await fs.readFile(new URL(id+(id==='npc_fisher_chai'?'-reaction-clean.png':'-reaction.png'),source)),3);
  tiles=[...await registerActorCuts(base),...await registerActorCuts(reaction,24)];
 }
 const atlas=await sharp({create:{width:256,height:576,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();await bake(atlas,256,576,fileURLToPath(new URL('actors/'+id+'.png',output)));
 const first=await sharp(atlas).extract({left:0,top:0,width:64,height:64}).png().toBuffer();await bake(first,320,320,fileURLToPath(new URL(id+'.png',output)));const details=await bake(first,192,192,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',atlas:'/openworld-art/origin-life/actors/'+id+'.png',frames:36,columns:4,rows:9,frameSize:64,pivot:[32,54],source:'imagegen built-in'};
 if(id==='npc_elder_lau_keeper'){
  const {data,info}=await sharp(atlas).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let n=0;n<data.length;n+=4)if(!(data[n+1]>130&&data[n+2]>145&&data[n+2]>data[n]*1.08&&data[n+1]>data[n]*1.04))data[n+3]=0;
  await sharp(data,{raw:info}).png().toFile(fileURLToPath(new URL('actors/'+id+'-glow.png',output)));
 }
}
for(const [id,rows]of [['npc_moc_linh',6],['npc_moc_linh_elder',6],['npc_moc_linh_hide',1]]){
 const input=id==='npc_moc_linh'?await fs.readFile(new URL('public/openworld-art/v40/actors/npc_moc_linh.png',root)):await fs.readFile(new URL(id+'.png',source));
 const cuts=await actorCuts(input,rows),tiles=await registerActorCuts(cuts,0,id==='npc_moc_linh_elder'?40:32),atlas=await sharp({create:{width:256,height:rows*64,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();await bake(atlas,256,rows*64,fileURLToPath(new URL('actors/'+id+'.png',output)));
 const first=await sharp(atlas).extract({left:0,top:0,width:64,height:64}).png().toBuffer();await bake(first,320,320,fileURLToPath(new URL(id+'.png',output)));const details=await bake(first,192,192,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',atlas:'/openworld-art/origin-life/actors/'+id+'.png',frames:rows*4,columns:4,rows,frameSize:64,pivot:[32,54],source:'imagegen built-in'};
 const {data,info}=await sharp(atlas).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let n=0;n<data.length;n+=4){const y=Math.floor(n/4/info.width)%64,x=Math.floor(n/4)%info.width,col=Math.floor(x/64),lit=y<43&&(data[n+1]>data[n]*1.05&&data[n+2]>data[n]*1.05||data[n]>150&&data[n]>data[n+1]*.93&&data[n+2]>80);data[n+3]=lit?Math.round(data[n+3]*(id==='npc_moc_linh_hide'?[1,.7,.3,0][col]:1)):0;}
 await sharp(data,{raw:info}).png().toFile(fileURLToPath(new URL('actors/'+id+'-glow.png',output)));
}
const portraits={};
for(const id of ['npc_elder_lau','npc_elder_lau_keeper','npc_herbalist_mo','npc_hunter_khai','npc_smith_dong','npc_fisher_chai','npc_moc_linh_elder']){
 const cuts=await actorCuts(await fs.readFile(new URL('portrait_'+id+'.png',source)),1,2),extent=Math.max(...cuts.map(c=>Math.max(c.width,c.height)));
 for(const [i,c]of cuts.entries()){
  const width=Math.max(1,Math.round(c.width/extent*112)),height=Math.max(1,Math.round(c.height/extent*112)),name=id+(i?'-emotion':'')+'.png';
  const input=await sharp(c.input).resize(width,height,{kernel:'nearest'}).png().toBuffer();await sharp({create:{width:128,height:128,channels:4,background:'#00000000'}}).composite([{input,left:Math.floor((128-width)/2),top:120-height}]).png().toFile(fileURLToPath(new URL('portraits/'+name,output)));
 }
 portraits[id]={normal:'/openworld-art/origin-life/portraits/'+id+'.png',emotion:'/openworld-art/origin-life/portraits/'+id+'-emotion.png'};
 manifest['portrait_'+id]={...portraits[id],width:128,height:128,frames:2,source:'imagegen built-in'};
}
await fs.writeFile(new URL('src/openworld/portrait-art.ts',root),'// Generated from seven native two-expression portrait sources.\nexport const CHAPTER_PORTRAITS:Record<string,{normal:string;emotion:string}>='+JSON.stringify(portraits,null,2)+';\n');
{
 const id='prop_windmill',body=await fs.readFile(new URL(id+'.png',source)),details=await bake(body,256,384,fileURLToPath(new URL('world/'+id+'.png',output)));
 const cuts=await actorCuts(await fs.readFile(new URL('prop_windmill_wings.png',source)),1),extent=Math.max(...cuts.map(c=>Math.max(c.width,c.height))),tiles=[];
 for(const [i,c]of cuts.entries()){const width=Math.max(1,Math.round(c.width/extent*230)),height=Math.max(1,Math.round(c.height/extent*230));tiles.push({input:await sharp(c.input).resize(width,height,{kernel:'nearest'}).png().toBuffer(),left:i*256+Math.floor((256-width)/2),top:Math.floor((256-height)/2)});}
 const atlas=await sharp({create:{width:1024,height:256,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();await bake(atlas,1024,256,fileURLToPath(new URL('actors/prop_windmill_wings.png',output)));
 const first=await sharp(atlas).extract({left:0,top:0,width:256,height:256}).png().toBuffer(),rotor=await sharp(first).resize(180,180,{kernel:'nearest'}).png().toBuffer();
 const icon=await sharp(fileURLToPath(new URL('world/'+id+'.png',output))).composite([{input:rotor,left:32,top:84}]).png().toBuffer();await bake(icon,320,320,fileURLToPath(new URL(id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',hub:[.476,.453],source:'imagegen built-in'};
 await bake(first,320,320,fileURLToPath(new URL('prop_windmill_wings.png',output)));const wingDetails=await bake(first,256,256,fileURLToPath(new URL('world/prop_windmill_wings.png',output)));
 manifest.prop_windmill_wings={...wingDetails,icon:'/openworld-art/origin-life/prop_windmill_wings.png',world:'/openworld-art/origin-life/world/prop_windmill_wings.png',atlas:'/openworld-art/origin-life/actors/prop_windmill_wings.png',frames:4,frameSize:256,columns:4,rows:1,source:'imagegen built-in'};
}
const mouths=await fs.readFile(new URL('cave-mouths-final.png',source)),mouthMeta=await sharp(mouths).metadata();
for(const [index,[size,width,height]]of [['s',192,192],['m',256,192],['l',320,256]].entries()){
 const id='prop_cave_mouth_'+size,left=Math.floor(mouthMeta.width*index/3),cellWidth=Math.floor(mouthMeta.width*(index+1)/3)-left,cell=await sharp(mouths).extract({left,top:0,width:cellWidth,height:mouthMeta.height}).png().toBuffer();
 const cut=await sharp(cell).trim({threshold:30}).resize({width:Math.round(width*.86),height:Math.round(height*.86),fit:'inside',kernel:'nearest'}).png().toBuffer(),cutMeta=await sharp(cut).metadata();
 const padded=await sharp({create:{width,height,channels:4,background:'#00000000'}}).composite([{input:cut,left:Math.floor((width-cutMeta.width)/2),top:Math.floor(height*.93-cutMeta.height)}]).png().toBuffer();
 await bake(padded,320,320,fileURLToPath(new URL(id+'.png',output)));const details=await bake(padded,width,height,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',source:'imagegen built-in',normal:'luminance-gradient bake; source alpha retained'};
 if(size==='l'){
  const {data,info}=await sharp(fileURLToPath(new URL('world/'+id+'.png',output))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let i=0;i<data.length;i+=4)if(!(data[i+2]>140&&data[i+1]>140&&data[i+1]>data[i]*1.25))data[i+3]=0;
  await sharp(data,{raw:info}).png().toFile(fileURLToPath(new URL('world/'+id+'-glow.png',output)));
 }
}
{
 const bytes=await fs.readFile(new URL('docs/art-map-upgrade/sources/lam_star.png',root));
 await bake(bytes,320,320,fileURLToPath(new URL('lam_star.png',output)));
 const details=await bake(bytes,192,192,fileURLToPath(new URL('world/lam_star.png',output)));
 const {data,info}=await sharp(fileURLToPath(new URL('world/lam_star.png',output))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4)if(!(data[i+2]>data[i]*1.18&&data[i+2]>100))data[i+3]=0;
 await sharp(data,{raw:info}).png().toFile(fileURLToPath(new URL('world/lam_star-glow.png',output)));
 manifest.lam_star={...details,icon:'/openworld-art/origin-life/lam_star.png',world:'/openworld-art/origin-life/world/lam_star.png',glow:'/openworld-art/origin-life/world/lam_star-glow.png',source:'imagegen built-in; map-upgrade original'};
}
for(const [id,size]of [['village_pharmacy',384],['moc_linh_hut',288],['village_bench',192],['village_pavilion',320],['village_market',384],['compost',128],['village_chicken',128],['village_pig',128],['village_coop',256],['village_granary',320],['landmark_stone_bench',320],['landmark_wind_chimes',320],['landmark_wind_banner',320]]){
 let bytes=await fs.readFile(new URL('docs/art-map-upgrade/sources/'+id+'.png',root));
 // Respect the approved native grain; never force the final pharmacy back down to 64px.
 const grid=pixelStyle.nativeGrids[id];if(grid)bytes=await sharp(bytes).resize(grid,grid,{fit:'contain',kernel:pixelStyle.sampling,background:'#00000000'}).png().toBuffer();
 // The pixel renderer uses a hard alpha test. Bake that same cutout into icons/normals too.
 const alphaThreshold=pixelStyle.alphaThresholds?.[id];if(alphaThreshold){const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<data.length;i+=4)data[i]=data[i]>=alphaThreshold?255:0;bytes=await sharp(data,{raw:info}).png().toBuffer();}
 await bake(bytes,320,320,fileURLToPath(new URL(id+'.png',output)));
 const details=await bake(bytes,size,size,fileURLToPath(new URL('world/'+id+'.png',output)));
 manifest[id]={...details,icon:'/openworld-art/origin-life/'+id+'.png',world:'/openworld-art/origin-life/world/'+id+'.png',source:'imagegen built-in; map-upgrade village original',...(grid?{nativeGrid:grid,style:pixelStyle.id}:{})};
}
await applyArtRedraws(manifest);
await writeGenerated(fileURLToPath(new URL('manifest.json',output)),JSON.stringify(manifest,null,2)+'\n');
const art=Object.fromEntries(Object.entries(manifest).filter(([,entry])=>entry.world).map(([id,entry])=>{const {icon,world,foot,width,height}=entry;return [id,{icon,world,foot,width,height,...(entry.glow?{glow:entry.glow}:{}),...(entry.atlas?{type:'actor',atlas:entry.atlas,frames:entry.frames}:{})}];}));
await writeGenerated(fileURLToPath(new URL('src/openworld/origin-life-art.ts',root)),'// Generated from preserved native imagegen sources.\nexport const ORIGIN_LIFE_ART:Record<string,{icon:string;world:string;foot:number;width:number;height:number;glow?:string;type?:"actor";atlas?:string;frames?:number}>='+JSON.stringify(art,null,2)+';\n');
console.log('Prepared origin-life icons, world sprites, bee and eighteen-frame frog atlases.');
