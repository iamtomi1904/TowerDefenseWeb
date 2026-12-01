import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
await mkdir('public/openworld-art/v6/equipment',{recursive:true});
for(const id of ['stone_pick','iron_pick']){
  const image=await sharp(`public/openworld-art/v6/${id}.png`).trim().resize(40,44,{fit:'inside',kernel:'nearest'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let total=0,grip=0;
  for(let y=Math.floor(image.info.height*0.92);y<image.info.height;y++)for(let x=0;x<image.info.width;x++)if(image.data[(y*image.info.width+x)*4+3]>128){total++;grip+=x;}
  const pixels=Buffer.alloc(64*64*4),normals=Buffer.alloc(64*64*4),left=32-Math.round(grip/Math.max(1,total)),top=55-image.info.height;
  for(let y=0;y<image.info.height;y++)for(let x=0;x<image.info.width;x++){
    const dx=x+left,dy=y+top;if(dx<0||dx>=64||dy<0||dy>=64)continue;
    const src=(y*image.info.width+x)*4,dst=(dy*64+dx)*4;image.data.copy(pixels,dst,src,src+4);
    const nx=(x/image.info.width-0.5)*0.5,ny=0.1,nz=Math.sqrt(1-nx*nx-ny*ny);
    normals[dst]=Math.round((nx+1)*127.5);normals[dst+1]=Math.round((ny+1)*127.5);normals[dst+2]=Math.round((nz+1)*127.5);normals[dst+3]=pixels[dst+3];
  }
  await sharp(pixels,{raw:{width:64,height:64,channels:4}}).png().toFile(`public/openworld-art/v6/equipment/${id}.png`);
  await sharp(normals,{raw:{width:64,height:64,channels:4}}).png().toFile(`public/openworld-art/v6/equipment/${id}-normal.png`);
}
console.log('Prepared two distinct pickaxe hand layers from their existing illustrations.');
