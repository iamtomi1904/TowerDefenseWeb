import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),manifest=[];
await fs.mkdir(new URL('public/openworld-art/v39/',root),{recursive:true});
for(const id of ['beacon-altar','beacon-flame','rune-stele']){
 const source=new URL('docs/art-v39/sources/'+id+'.png',root),target=new URL('public/openworld-art/v39/'+id+'.png',root);
 // Resolution conversion only. Retain the generated cutout, colors and transparency.
 await sharp(await fs.readFile(source)).resize(256,256,{kernel:'nearest'}).png().toFile(fileURLToPath(target));
 const {data,info}=await sharp(await fs.readFile(target)).ensureAlpha().raw().toBuffer({resolveWithObject:true});let count=0,minX=256,minY=256,maxX=0,maxY=0;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>127){count++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 if(count<200||count>256*256*.95)throw Error(id+': invalid alpha silhouette');
 manifest.push({id,path:'/openworld-art/v39/'+id+'.png',width:256,height:256,bounds:[minX,minY,maxX,maxY],foot:(maxY+1)/256,source:'imagegen built-in',processing:'nearest-neighbor resize only'});
}
await fs.writeFile(new URL('public/openworld-art/v39/manifest.json',root),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify(manifest));
