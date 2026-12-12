import sharp from 'sharp';
import fs from 'node:fs/promises';
const directory='public/openworld-art/hero-motion',out='docs/heroes/v3';
await fs.mkdir(out,{recursive:true});
const sheets=[];
for(const [i,hero] of ['lam','phong'].entries())for(const [j,action] of ['walk','run'].entries())sheets.push({input:directory+'/'+hero+'-'+action+'.png',left:j*512,top:i*512});
await sharp({create:{width:1024,height:1024,channels:4,background:'#203b32'}}).composite(sheets).png().toFile(out+'/gait-preview.png');
const pages=[];
for(let frame=0;frame<4;frame++){
 const tiles=[];
 for(const [i,hero] of ['lam','phong'].entries())for(const [j,action] of ['walk','run'].entries())for(let direction=0;direction<4;direction++)tiles.push({input:await sharp(directory+'/'+hero+'-'+action+'.png').extract({left:frame*128,top:direction*128,width:128,height:128}).toBuffer(),left:(j*4+direction)*128,top:i*128});
 pages.push(await sharp({create:{width:1024,height:256,channels:4,background:'#203b32'}}).composite(tiles).raw().toBuffer());
}
await sharp(Buffer.concat(pages),{raw:{width:1024,height:1024,channels:4,pageHeight:256}}).gif({delay:140,loop:0}).toFile(out+'/gait-preview.gif');
console.log('Exported shared-rig walk/run still and animated preview.');
