import sharp from 'sharp';
import fs from 'node:fs/promises';

const size=256, bands=5;
const pixels=Buffer.alloc(size*size*bands*4);
for(let band=0;band<4;band++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const resolution=band===0?128:32;
  const px=Math.floor(x*resolution/size),py=Math.floor(y*resolution/size);
  const hash=(Math.imul(px+5,15731)^Math.imul(py+11,789221)^Math.imul(band+3,1376312589))>>>0;
  const seam=band===1?px%8===0:band===2?py%8===0||(px+4*Math.floor(py/8))%12===0:false;
  const pore=(Math.imul(Math.floor(px/3)+7,131)^Math.imul(Math.floor(py/2)+3,97))>>>0;
  const stoneTone=pore%37===0&&hash%3===0?211:hash%19===0?231:249;
  const tone=band===0?stoneTone:seam?188:hash%17===0?191:hash%7===0?218:253;
  pixels.set([tone,tone,tone,255],((band*size+y)*size+x)*4);
}
const stone=await sharp('docs/art-map-upgrade/sources/landmark-stone-texture-v1.png')
  .resize(size,size,{kernel:'nearest'}).ensureAlpha().raw().toBuffer();
stone.copy(pixels,size*size*4*4);
await fs.mkdir('public/openworld-art/materials',{recursive:true});
await sharp(pixels,{raw:{width:size,height:size*bands,channels:4}})
  .png().toFile('public/openworld-art/materials/landmark-stone-atlas-v1.png');
