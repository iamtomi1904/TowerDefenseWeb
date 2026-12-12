import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {writeGenerated} from './write-generated.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const configFile=path.join(root,'docs/art-style-audit/redraws.json');
const manifestFile=path.join(root,'public/openworld-art/origin-life/manifest.json');

async function bake(bytes,width,height,target){
  const color=await sharp(bytes).resize(width,height,{fit:'contain',kernel:'nearest',background:'#00000000'}).png().toBuffer();
  const {data}=await sharp(color).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const normal=Buffer.alloc(data.length);
  let bottom=0,count=0;
  const luminance=(x,y)=>{
    const i=(Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x)))*4;
    return (data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255;
  };
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4,dx=(luminance(x-1,y)-luminance(x+1,y))*.45,dy=(luminance(x,y+1)-luminance(x,y-1))*.45,length=Math.hypot(dx,dy,1);
    normal[i]=Math.round((dx/length*.5+.5)*255);
    normal[i+1]=Math.round((dy/length*.5+.5)*255);
    normal[i+2]=Math.round((1/length*.5+.5)*255);
    normal[i+3]=data[i+3];
    if(data[i+3]>127){count++;bottom=Math.max(bottom,y+1);}
  }
  if(count<20||count>width*height*.95)throw Error('Invalid sprite silhouette: '+target);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,color);
  await sharp(normal,{raw:{width,height,channels:4}}).png().toFile(target.replace(/\.png$/,'-normal.png'));
  return {width,height,foot:bottom/height};
}

/** Apply only explicitly redrawn scenery. Never regenerate any character or atlas. */
export async function applyArtRedraws(manifest,onlyIds){
  const config=JSON.parse(await fs.readFile(configFile,'utf8'));
  for(const entry of config.assets){
    if(onlyIds?.size&&!onlyIds.has(entry.id))continue;
    if(!/^(nature_[a-z0-9_]+|lm_mother_tree_(sleep|awake)|lm_sunken_shrine(_clean)?|lm_cave_crystal_entrance|prop_cave_mouth_(s|m|l)|village_water_trough)$/.test(entry.id)||manifest[entry.id]?.atlas)throw Error('Redraw is not static scenery: '+entry.id);
    let bytes=await sharp(path.join(root,entry.source)).resize(...entry.nativeGrid,{fit:'contain',kernel:'nearest',background:'#00000000'}).png().toBuffer();
    // Normalize only existing dark mouth pixels; preserve their RGB and the exterior alpha silhouette.
    if(entry.opaqueDarkRegion){
      const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      for(let i=3;i<data.length;i+=4)if(data[i]<2)data[i]=0;
      const [left,top,right,bottom]=entry.opaqueDarkRegion;
      for(let y=Math.floor(top*info.height);y<bottom*info.height;y++)for(let x=Math.floor(left*info.width);x<right*info.width;x++){
        const i=(y*info.width+x)*4;if(data[i+3]>0&&Math.max(data[i],data[i+1],data[i+2])<45)data[i+3]=255;
      }
      bytes=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
    }
    const directory='/openworld-art/origin-life/',icon=directory+entry.id+'.png',world=directory+'world/'+entry.id+'.png';
    await bake(bytes,...entry.iconSize,path.join(root,'public'+icon));
    const details=await bake(bytes,...entry.worldSize,path.join(root,'public'+world));
    let glow=manifest[entry.id]?.glow;
    if(entry.glowMask){
      const worldFile=path.join(root,'public'+world),{data,info}=await sharp(worldFile).ensureAlpha().raw().toBuffer({resolveWithObject:true}),mask=Buffer.from(data);
      for(let i=0;i<mask.length;i+=4){const cyan=entry.glowMask==='resin'?data[i]>110&&data[i]>data[i+1]*1.8&&data[i+2]>data[i+1]*1.2:entry.glowMask==='amethyst'?data[i+2]>110&&data[i]>data[i+1]*1.25&&data[i+2]>data[i+1]*1.3:entry.glowMask==='crystal'?data[i+1]>55&&data[i+2]<=data[i+1]*1.2&&(data[i+1]>data[i]*1.22||data[i]+data[i+1]+data[i+2]>700):entry.glowMask==='pearls'?data[i+1]>205&&data[i+2]>205&&data[i]+data[i+1]+data[i+2]>600:data[i+1]>140&&data[i+2]>120&&data[i]<data[i+1]*.8;if(!cyan){mask[i]=mask[i+1]=mask[i+2]=mask[i+3]=0;}}
      glow=world.replace('.png','-glow.png');await sharp(mask,{raw:{width:info.width,height:info.height,channels:4}}).png().toFile(path.join(root,'public'+glow));
    }
    manifest[entry.id]={...details,...(glow?{glow}:{}),icon,world,source:entry.source,prompt:'docs/art-style-audit/redraws.json',generator:entry.generator,nativeGrid:entry.nativeGrid,style:config.style,normal:'luminance-gradient bake; source alpha retained'};
  }
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const manifest=JSON.parse(await fs.readFile(manifestFile,'utf8'));
  const onlyIds=new Set(process.argv.slice(2));
  if(onlyIds.size){const config=JSON.parse(await fs.readFile(configFile,'utf8'));for(const id of onlyIds)if(!config.assets.some(e=>e.id===id))throw Error('Unknown redraw: '+id);}
  await applyArtRedraws(manifest,onlyIds);
  const art=Object.fromEntries(Object.entries(manifest).filter(([,entry])=>entry.world).map(([id,entry])=>{
    const {icon,world,foot,width,height}=entry;
    return [id,{icon,world,foot,width,height,...(entry.glow?{glow:entry.glow}:{}),...(entry.atlas?{type:'actor',atlas:entry.atlas,frames:entry.frames}:{})}];
  }));
  await writeGenerated(manifestFile,JSON.stringify(manifest,null,2)+'\n');
  await writeGenerated(path.join(root,'src/openworld/origin-life-art.ts'),'// Generated from preserved native imagegen sources.\nexport const ORIGIN_LIFE_ART:Record<string,{icon:string;world:string;foot:number;width:number;height:number;glow?:string;type?:"actor";atlas?:string;frames?:number}>='+JSON.stringify(art,null,2)+';\n');
  console.log('Baked static scenery redraws; character files untouched.');
}
