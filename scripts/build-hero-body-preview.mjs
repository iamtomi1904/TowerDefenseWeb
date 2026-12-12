import fs from 'node:fs/promises';
import sharp from 'sharp';
import {paintHero,DOLL} from '../src/openworld/hero-doll.ts';
const out='docs/validation-hero-body';await fs.mkdir(out,{recursive:true});
const sets=[{}, {body:'linen_blouse',legs:'linen_skirt',feet:'basic_boots'}, {body:'moonweave_coat',legs:'moonweave_skirt',feet:'moonweave_boots',head:'moonweave_circlet'}, {body:'padded_coat',legs:'padded_pants',feet:'padded_boots',head:'padded_hat'}];
const rows=['lam','phong'].flatMap(hero=>sets.map((outfit,i)=>({hero,outfit:hero==='phong'&&i===2?{...outfit,legs:'moonweave_pants'}:outfit})));
const sprites=[];for(const [row,{hero,outfit}]of rows.entries())for(let direction=0;direction<4;direction++)sprites.push({input:await sharp(paintHero(hero,direction,0,'idle',outfit),{raw:{width:DOLL,height:DOLL,channels:4}}).png().toBuffer(),left:direction*DOLL,top:row*DOLL});
const sheet=await sharp({create:{width:DOLL*4,height:DOLL*rows.length,channels:4,background:'#203e36'}}).composite(sprites).png().toBuffer();await sharp(sheet).resize(DOLL*8,DOLL*rows.length*2,{kernel:'nearest'}).png().toFile(out+'/wardrobe.png');
const pages=[];for(let frame=0;frame<4;frame++){
 const tiles=[];for(const [row,hero]of ['lam','phong'].entries())for(const [col,action]of ['walk','run','chop','mine','swim','bow'].entries()){
  const outfit={body:'moonweave_coat',legs:hero==='lam'?'moonweave_skirt':'moonweave_pants',feet:'moonweave_boots'};
  tiles.push({input:await sharp(paintHero(hero,1,frame,action,outfit),{raw:{width:DOLL,height:DOLL,channels:4}}).png().toBuffer(),left:col*DOLL,top:row*DOLL});
 }
 const page=await sharp({create:{width:DOLL*6,height:DOLL*2,channels:4,background:'#203e36'}}).composite(tiles).png().toBuffer();pages.push(await sharp(page).resize(DOLL*12,DOLL*4,{kernel:'nearest'}).raw().toBuffer());
}
await sharp(Buffer.concat(pages),{raw:{width:DOLL*12,height:DOLL*16,channels:4,pageHeight:DOLL*4}}).gif({delay:150,loop:0}).toFile(out+'/motion.gif');
await fs.writeFile('docs/art-map-upgrade/hero-body-v4.json',JSON.stringify({generator:'Native modular pixel renderer; no identity sprite replacement',reference:'docs/art-map-upgrade/style-reference.png',sources:['src/openworld/hero-poses.ts','src/openworld/hero-doll.ts','src/openworld/paperdoll.ts'],brief:'Keep the young Lam/Phong identity, fixed 2.5D directions, 128px canvas and [64,108] ground pivot. Natural shortened arms and backward-bending profile elbows, continuous torso/limbs, shaped soft garments, tapered trousers and visible boots, swaying pleated skirts, low crown hats that leave the face visible. Same procedural wardrobe across all actions, preserving lunar embroidery glow.',previews:{wardrobe:out+'/wardrobe.png',motion:out+'/motion.gif'},rows:rows.map(({hero},i)=>({hero,outfit:['basic','linen','moonweave','padded'][i%4]})),columns:['front','right','back','left'],motionColumns:['walk','run','chop','mine','swim','bow']},null,2)+'\n');
console.log('Baked wardrobe contact sheet, animated action review and native source brief.');
