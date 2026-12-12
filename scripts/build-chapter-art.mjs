import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {ART_JOBS,artPrompt} from './chapter-art-manifest.mjs';
const root=new URL('../',import.meta.url),out=new URL('public/openworld-art/v40/',root),metadata={};
await fs.mkdir(new URL('world/',out),{recursive:true});await fs.mkdir(new URL('actors/',out),{recursive:true});
async function bake(source,width,height,target){
 const bytes=await sharp(source).resize(width,height,{kernel:'nearest',fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();await fs.writeFile(target,bytes);
 const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true}),normal=Buffer.alloc(data.length),glow=Buffer.alloc(data.length),lum=new Float32Array(width*height);let pixels=0,minX=width,minY=height,maxX=0,maxY=0;
 for(let i=0;i<lum.length;i++)lum[i]=(data[i*4]*.2126+data[i*4+1]*.7152+data[i*4+2]*.0722)/255;
 const at=(x,y)=>lum[Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x))];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=(y*width+x)*4,a=data[p+3];if(a>127){pixels++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}const dx=(at(x-1,y)-at(x+1,y))*.45,dy=(at(x,y+1)-at(x,y-1))*.45,len=Math.hypot(dx,dy,1);normal[p]=Math.round((dx/len*.5+.5)*255);normal[p+1]=Math.round((dy/len*.5+.5)*255);normal[p+2]=Math.round((1/len*.5+.5)*255);normal[p+3]=a;
   // Palette-keyed emissive data, not a replacement illustration.
   if(data[p+1]>130&&data[p+2]>120&&data[p+1]-data[p]>8&&data[p+2]-data[p]>8){glow[p]=data[p];glow[p+1]=data[p+1];glow[p+2]=data[p+2];glow[p+3]=a;}}
 if(pixels<30||pixels>width*height*.98)throw Error('Invalid alpha silhouette: '+target);
 const base=target.replace(/\.png$/,'');await sharp(normal,{raw:{width,height,channels:4}}).png().toFile(base+'-normal.png');await sharp(glow,{raw:{width,height,channels:4}}).png().toFile(base+'-glow.png');
 return {width,height,bounds:[minX,minY,maxX,maxY],foot:(maxY+1)/height,pixels};
}
for(const job of ART_JOBS){let source;try{source=await fs.readFile(new URL('docs/art-v40/sources/'+job.id+'.png',root));}catch{continue;}
 if(job.id==='npc_elder_lau'){const original=await sharp(source).metadata(),cells=[];for(let row=0;row<6;row++)for(let col=0;col<4;col++){const left=Math.floor(col*original.width/4),top=Math.floor(row*original.height/7),width=Math.floor((col+1)*original.width/4)-left,height=Math.floor((row+1)*original.height/7)-top;cells.push({input:await sharp(source).extract({left,top,width,height}).resize(64,64,{kernel:'nearest',fit:'contain',background:'#00000000'}).png().toBuffer(),left:col*64,top:row*64});}source=await sharp({create:{width:256,height:384,channels:4,background:'#00000000'}}).composite(cells).png().toBuffer();}
 if(job.id==='furn_boundary_stake'){const m=await sharp(source).metadata();if(m.width/m.height>2.2)source=await sharp(source).extract({left:0,top:0,width:Math.floor(m.width/4),height:m.height}).png().toBuffer();}
 let display=source;const m=await sharp(source).metadata();
 // Mechanical extraction of native-generated sheets; originals are always preserved.
 if(job.type==='actor'||job.type==='boss')display=await sharp(source).extract({left:0,top:0,width:Math.floor(m.width/4),height:Math.floor(m.height/6)}).png().toBuffer();
 if(job.id==='lm_root_lantern')display=await sharp(source).extract({left:0,top:0,width:Math.floor(m.width/6),height:m.height}).png().toBuffer();
 if(job.id==='item_white_mask')display=await sharp(source).extract({left:Math.floor(m.width/2),top:0,width:Math.floor(m.width/2),height:m.height}).png().toBuffer();
 if(job.id==='lm_mirror_stepstone')display=await sharp(source).extract({left:0,top:0,width:Math.floor(m.width/4),height:Math.floor(m.height/2)}).png().toBuffer();
 if(display!==source)display=await sharp(display).trim({background:'#00000000',threshold:10}).extend({top:24,bottom:24,left:24,right:24,background:'#00000000'}).png().toBuffer();
 const large=job.id.startsWith('lm_mother_tree_'),width=large?768:192,height=large?960:192;
 const icon=await bake(display,320,320,fileURLToPath(new URL(job.id+'.png',out))),world=await bake(display,width,height,fileURLToPath(new URL('world/'+job.id+'.png',out)));
 let atlas;if(job.type==='actor'||job.type==='boss')atlas=await bake(source,job.type==='boss'?512:256,job.type==='boss'?768:384,fileURLToPath(new URL('actors/'+job.id+'.png',out)));
 metadata[job.id]={icon:'/openworld-art/v40/'+job.id+'.png',world:'/openworld-art/v40/world/'+job.id+'.png',width,height,foot:world.foot,type:job.type,...(atlas?{atlas:'/openworld-art/v40/actors/'+job.id+'.png',frameSize:job.type==='boss'?128:64}:{}),source:'imagegen built-in',normal:'luminance-gradient bake; generated alpha preserved',iconBounds:icon.bounds};
 if(job.id==='lm_root_lantern'){let on=await sharp(source).extract({left:Math.floor(m.width/6)*5,top:0,width:Math.floor(m.width/6),height:m.height}).png().toBuffer();on=await sharp(on).trim({background:'#00000000',threshold:10}).extend({top:24,bottom:24,left:24,right:24,background:'#00000000'}).png().toBuffer();const a=await bake(on,192,192,fileURLToPath(new URL('world/lm_root_lantern_on.png',out)));await bake(on,320,320,fileURLToPath(new URL('lm_root_lantern_on.png',out)));metadata.lm_root_lantern_on={icon:'/openworld-art/v40/lm_root_lantern_on.png',world:'/openworld-art/v40/world/lm_root_lantern_on.png',foot:a.foot,type:'world',source:'imagegen built-in; mechanical extraction of frame 6'};}
}
await fs.writeFile(new URL('manifest.json',out),JSON.stringify(metadata,null,2)+'\n');
await fs.writeFile(new URL('src/openworld/chapter-art.ts',root),"import {MOON_GATE_ART} from './moon-gate-art.ts';\n// Generated by scripts/build-chapter-art.mjs. Sources in docs/art-v40/sources.\nconst CHAPTER_BASE_ART="+JSON.stringify(metadata,null,2)+" as const;\nexport const CHAPTER_ART={...CHAPTER_BASE_ART,lm_moon_gate:{...CHAPTER_BASE_ART.lm_moon_gate,...MOON_GATE_ART,icon:MOON_GATE_ART.world},lm_moon_gate_dormant:{...CHAPTER_BASE_ART.lm_moon_gate_dormant,...MOON_GATE_ART,icon:MOON_GATE_ART.world}} as const;\n");
await fs.writeFile(new URL('docs/art-v40/prompts.json',root),JSON.stringify(ART_JOBS.map(j=>({...j,prompt:artPrompt(j)})),null,2)+'\n');
console.log('Prepared '+Object.keys(metadata).length+' chapter sprites with icons, world cutouts, normals and glow data.');
