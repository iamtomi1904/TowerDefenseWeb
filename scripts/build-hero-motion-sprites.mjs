import fs from 'node:fs/promises';
import sharp from 'sharp';
import {paintHero} from '../src/openworld/hero-doll.ts';
import {HERO_CELL,HERO_PIVOT,HERO_ACTIONS,HERO_ACTION_DURATION} from '../src/openworld/hero-poses.ts';
const actions=['idle','jump','fall','land'],directions=['front','right','back','left'],size=HERO_CELL,width=size*4,height=size*actions.length*4;
const directory='public/openworld-art/hero-motion';await fs.mkdir(directory,{recursive:true});
const manifest={rigVersion:4,generator:'Runtime pixel rig: hero-poses.ts + hero-doll.ts; heads and wearable layers retained.',cell:size,pivot:HERO_PIVOT,columns:4,actions,directions,rows:'actionIndex * 4 + directionIndex',heroes:{}};
const preview=new Uint8Array(size*8*size*4*4),previewWidth=size*8;
for(const [heroIndex,hero]of ['lam','phong'].entries()){
 const pixels=new Uint8Array(width*height*4);
 for(const [a,action]of actions.entries())for(let direction=0;direction<4;direction++)for(let col=0;col<4;col++){
  const frame=paintHero(hero,direction,col,action);
  for(let y=0;y<size;y++){
   const row=frame.subarray(y*size*4,(y+1)*size*4);
   pixels.set(row,(((a*4+direction)*size+y)*width+col*size)*4);
   if(direction===0)preview.set(row,((a*size+y)*previewWidth+(heroIndex*4+col)*size)*4);
  }
 }
 const normal=new Uint8Array(pixels.length);for(let i=0;i<pixels.length;i+=4)normal.set([128,128,255,pixels[i+3]],i);
 const file=hero+'-motion-extra.png';await sharp(pixels,{raw:{width,height,channels:4}}).png().toFile(directory+'/'+file);
 await sharp(normal,{raw:{width,height,channels:4}}).png().toFile(directory+'/'+file.replace('.png','-normal.png'));
 manifest.heroes[hero]={file,normal:file.replace('.png','-normal.png'),width,height,frames:actions.length*4*4};
}
await fs.writeFile(directory+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');
await fs.mkdir('docs/heroes/v3',{recursive:true});await sharp(preview,{raw:{width:previewWidth,height:size*4,channels:4}}).png().toFile('docs/heroes/v3/motion-extra-preview.png');
console.log('Exported 128 new motion frames for both heroes, normal maps and manifest.');

// Export the complete shared rig as individual action sheets for tools and previews.
// Runtime still composites equipment on this same rig instead of baking outfits.
const fullManifest={rigVersion:4,cell:size,pivot:HERO_PIVOT,columns:4,directions,heroes:{}};
for(const hero of ['lam','phong']){
 const sheets={};
 for(const action of HERO_ACTIONS){
  const pixels=new Uint8Array(size*4*size*4*4);
  for(let direction=0;direction<4;direction++)for(let col=0;col<4;col++){
   const frame=paintHero(hero,direction,col,action);
   for(let y=0;y<size;y++)pixels.set(frame.subarray(y*size*4,(y+1)*size*4),(((direction*size+y)*size*4)+col*size)*4);
  }
  const file=hero+'-'+action+'.png';
  await sharp(pixels,{raw:{width:size*4,height:size*4,channels:4}}).png().toFile(directory+'/'+file);
  sheets[action]={file,frames:16,duration:HERO_ACTION_DURATION[action]};
 }
 fullManifest.heroes[hero]=sheets;
}
await fs.writeFile(directory+'/actions-manifest.json',JSON.stringify(fullManifest,null,2)+'\n');
console.log('Exported all '+HERO_ACTIONS.length+' actions for both heroes ('+(HERO_ACTIONS.length*32)+' frames).');

const farmPreview=await Promise.all(['lam','phong'].flatMap(hero=>['sow','water'].map(async action=>({input:await sharp('public/openworld-art/hero-motion/'+hero+'-'+action+'.png').extract({left:0,top:0,width:512,height:128}).toBuffer(),left:0,top:0}))));
await sharp({create:{width:512,height:512,channels:4,background:'#203b32'}}).composite(farmPreview.map((v,i)=>({...v,top:i*128}))).png().toFile('docs/heroes/v3/farm-actions-preview.png');

// Task frames: two heroes, three actions, four frames per action.
const workInputs=[];
for(const [i,hero] of ['lam','phong'].entries())for(const [j,action] of ['till','feed','build'].entries())workInputs.push({input:await sharp(directory+'/'+hero+'-'+action+'.png').extract({left:0,top:0,width:512,height:128}).toBuffer(),left:j*512,top:i*128});
await sharp({create:{width:1536,height:256,channels:4,background:'#203b32'}}).composite(workInputs).png().toFile('docs/heroes/v3/work-actions-preview.png');
