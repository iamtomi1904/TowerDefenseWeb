import fs from 'node:fs/promises';
import sharp from 'sharp';
const manifest=JSON.parse(await fs.readFile('assets/openworld/art-v37.json','utf8')),dir='assets/openworld/v37',out='public/openworld-art/v37';
await fs.mkdir(dir,{recursive:true});await fs.mkdir(out+'/world',{recursive:true});const contact=[];
for(const [i,a]of manifest.assets.entries()){
 const file=dir+'/'+a.id+'-source.png';await fs.copyFile(a.source,file);
 const crop=await sharp(file).trim({threshold:12}).ensureAlpha().png().toBuffer();
 const tile=await sharp(crop).resize(52,56,{fit:'inside',kernel:'nearest'}).raw().toBuffer({resolveWithObject:true});for(let n=3;n<tile.data.length;n+=4)tile.data[n]=tile.data[n]>127?255:0;
 const pixels=await sharp({create:{width:64,height:64,channels:4,background:'#00000000'}}).composite([{input:tile.data,raw:tile.info,left:Math.floor((64-tile.info.width)/2),top:61-tile.info.height}]).png().toBuffer();
 await sharp(pixels).resize(320,320,{kernel:'nearest'}).png().toFile(out+'/'+a.id+'.png');
 const world=await sharp(pixels).resize(192,192,{kernel:'nearest'}).png().toBuffer();await fs.writeFile(out+'/world/'+a.id+'.png',world);
 const normal=await sharp(world).raw().toBuffer({resolveWithObject:true});for(let n=0;n<normal.data.length;n+=4){normal.data[n]=128;normal.data[n+1]=128;normal.data[n+2]=255;}await sharp(normal.data,{raw:normal.info}).png().toFile(out+'/world/'+a.id+'-normal.png');
 contact.push({input:await sharp(pixels).resize(128,128,{kernel:'nearest'}).png().toBuffer(),left:i%4*128,top:Math.floor(i/4)*128});
}
await sharp({create:{width:512,height:Math.ceil(contact.length/4)*128,channels:4,background:'#c5b897'}}).composite(contact).png().toFile(dir+'/contact.png');
console.log('Prepared '+contact.length+' original sprites, icons and alpha-matched normals.');
