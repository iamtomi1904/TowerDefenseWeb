import fs from 'node:fs/promises';
import sharp from 'sharp';
import {paintHero,DOLL} from '../src/openworld/hero-doll.ts';
import {heroHandSocket,heldWeaponPose} from '../src/openworld/hero-poses.ts';

// CPU preview of the runtime rig and its held-sprite transform, without a browser/GPU.
const root='docs/heroes/v3',width=192,height=160,dx=32,dy=22;
const requested=[['chop','Chặt cây','rough_axe'],['mine','Khai thác','stone_pick'],['pick','Hái trái',null],['swim','Bơi',null],['attack','Đánh','wood_sword'],['bow','Dùng cung','wood_bow'],['fish_cast','Thả câu','fishing_rod'],['fish','Giữ / kéo cần','fishing_rod']];
const paths={rough_axe:'v8/world/rough_axe',stone_pick:'v6/equipment/stone_pick',wood_sword:'v5/wood_sword',wood_bow:'v6/world/wood_bow',fishing_rod:'v14/world/fishing_rod'};
const weapons=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([id,path])=>{const {data,info}=await sharp(`public/openworld-art/${path}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});return [id,{data,...info}];})));
function sprite(hero,action,col,direction=1){
 const b=new Uint8ClampedArray(width*height*4),body=paintHero(hero,direction,col,action,{body:'bark_coat'});
 const put=(x,y,s,i)=>{if(x<0||y<0||x>=width||y>=height||s[i+3]<128)return;const k=(y*width+x)*4;b.set([s[i],s[i+1],s[i+2],255],k);};
 for(let y=0;y<DOLL;y++)for(let x=0;x<DOLL;x++)if(action!=='swim'||y<75)put(x+dx,y+dy,body,(y*DOLL+x)*4);
 const weaponId=requested.find(([a])=>a===action)?.[2];
 if(weaponId){
  const source=weapons[weaponId],p=heldWeaponPose(weaponId,action,col),facing=direction===2||direction===3?-1:1,mirror=facing*p.flipX,angle=p.angle*facing;
  const [hx,hy]=heroHandSocket(direction,col,action),scale=1.4/3*DOLL,c=Math.cos(angle),s=Math.sin(angle);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   // Inverse of the same 1.4-unit plane, mirrored around the measured grip.
   const px=x-dx-hx,py=-(y-dy-hy),u=(c*px+s*py)/scale/mirror+p.grip[0],v=p.grip[1]-(-s*px+c*py)/scale;
   const sx=Math.floor(u*source.width),sy=Math.floor(v*source.height);
   if(sx>=0&&sy>=0&&sx<source.width&&sy<source.height)put(x,y,source.data,(sy*source.width+sx)*4);
  }
 }
 if(action==='swim')for(let x=dx+38;x<dx+90;x++)for(let y=dy+74;y<dy+77;y++){const i=(y*width+x)*4;b.set([111,202,203,255],i);}
 return Buffer.from(b);
}
const png=p=>sharp(p,{raw:{width,height,channels:4}}).png().toBuffer();
const labels=(w,h,text)=>Buffer.from(`<svg width="${w}" height="${h}"><style>text{font:13px sans-serif;fill:#e9ede6}</style>${text}</svg>`);
for(const hero of ['lam','phong']){
 const stills=[];let text='';
 for(const [row,[action,label]]of requested.entries())for(let c=0;c<4;c++){
  stills.push({input:await png(sprite(hero,action,c)),left:c*width,top:row*height});
  text+=`<text x="${c*width+8}" y="${row*height+17}">${label} · ${c+1}</text>`;
 }
 stills.push({input:labels(width*4,height*requested.length,text),left:0,top:0});
 await sharp({create:{width:width*4,height:height*requested.length,channels:4,background:'#34453d'}}).composite(stills).png().toFile(`${root}/${hero}-survival-actions.png`);
 const pages=[];
 for(let c=0;c<4;c++){
  const tiles=[];let text='';
  for(const [i,[action,label]]of requested.entries()){
   tiles.push({input:await png(sprite(hero,action,c)),left:i%4*width,top:Math.floor(i/4)*height});
   text+=`<text x="${i%4*width+8}" y="${Math.floor(i/4)*height+17}">${label}</text>`;
  }
  tiles.push({input:labels(width*4,height*2,text),left:0,top:0});
  pages.push(await sharp({create:{width:width*4,height:height*2,channels:4,background:'#34453d'}}).composite(tiles).raw().toBuffer());
 }
 await sharp(Buffer.concat(pages),{raw:{width:width*4,height:height*8,channels:4,pageHeight:height*2}}).gif({delay:[110,110,110,180],loop:0}).toFile(`${root}/${hero}-survival-actions.gif`);
}
await fs.writeFile(`${root}/action-review.json`,JSON.stringify({source:'paintHero + heroHandSocket + heldWeaponPose, the runtime functions',views:4,frames:4,requested,preview:'CPU raster, not a browser screenshot',swim:'Water cut at chest height; the world renderer applies the actual water plane.'},null,2)+'\n');
console.log('Built survival action sheets and animated previews for both heroes.');
