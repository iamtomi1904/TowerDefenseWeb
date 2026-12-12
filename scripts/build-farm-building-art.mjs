import fs from 'node:fs/promises';import sharp from 'sharp';
const directory='public/openworld-art/farm-buildings';await fs.mkdir(directory,{recursive:true});
const manifest={};for(const [source,id]of [['docs/art-map-upgrade/sources/farm-small-hutch.png','farm_small_hutch'],['docs/art-map-upgrade/sources/construction-frame.png','construction_frame'],['docs/art-map-upgrade/sources/animal-cage.png','animal_cage'],['docs/art-map-upgrade/sources/village-watchtower.png','village_watchtower'],['docs/art-map-upgrade/sources/manor-house.png','house_manor_house']]){const size=id==='house_manor_house'?320:256;
const raw=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<raw.data.length;i+=4)raw.data[i]=raw.data[i]>=128?255:0;
const image=await sharp(raw.data,{raw:{width:raw.info.width,height:raw.info.height,channels:4}}).trim({threshold:8}).resize(size-32,size-32,{fit:'inside',kernel:'nearest'}).png().toBuffer();const meta=await sharp(image).metadata();
const pixels=await sharp({create:{width:size,height:size,channels:4,background:'#00000000'}}).composite([{input:image,left:Math.floor((size-meta.width)/2),top:Math.floor(size*.94-meta.height)}]).raw().toBuffer();
// Pixel sprites use a binary matte; reject partially transparent export fringes.
for(let i=3;i<pixels.length;i+=4)pixels[i]=pixels[i]>=128?255:0;
await sharp(pixels,{raw:{width:size,height:size,channels:4}}).png().toFile(directory+'/'+id+'.png');
const normal=Buffer.alloc(pixels.length);for(let i=0;i<pixels.length;i+=4){normal[i]=128;normal[i+1]=128;normal[i+2]=255;normal[i+3]=pixels[i+3];}await sharp(normal,{raw:{width:size,height:size,channels:4}}).png().toFile(directory+'/'+id+'-normal.png');
manifest[id]={source,icon:directory.replace('public','')+'/'+id+'.png',world:directory.replace('public','')+'/'+id+'.png',width:size,height:size,foot:.94,generator:'Built-in image_gen, nearest-neighbor bake; source and prompt preserved.'};
}
await fs.writeFile(directory+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Baked farm building art, alpha and normals at native 256/320px.');
