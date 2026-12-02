import fs from 'node:fs/promises';
import sharp from 'sharp';
import {chapterField} from './check-handcrafted-sites.mjs';
import {mapRaster} from '../src/openworld/map-raster.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {landmarkScenery} from '../src/openworld/landmark-scenery.ts';

const folder='docs/validation-map-update';await fs.mkdir(folder,{recursive:true});
const field=chapterField(),mask=new Uint8Array(512).fill(255),tiles=[];
for(let rz=-2;rz<=1;rz++)for(let rx=-2;rx<=1;rx++)tiles.push({input:await sharp(Buffer.from(mapRaster(mask,rx,rz,field)),{raw:{width:64,height:64,channels:4}}).png().toBuffer(),left:(rx+2)*64,top:(rz+2)*64});
const terrain=await sharp({create:{width:256,height:256,channels:4,background:'#132726'}}).composite(tiles).png().toBuffer();
const map=await sharp(terrain).extract({left:48,top:48,width:160,height:160}).resize(768,768,{kernel:'nearest'}).png().toBuffer();
const markers=[],labels=[];for(const site of HANDCRAFTED_SITES){const x=Math.round((site.x+640)/1280*768)+32,y=Math.round((site.z+640)/1280*768)+84,index=Number(site.code.slice(1,3))-1;
 markers.push({input:await sharp('public/openworld-art/chapter-ui/landmark-icons.png').extract({left:index*16,top:0,width:16,height:16}).resize(24,24,{kernel:'nearest'}).png().toBuffer(),left:x-12,top:y-12});
 labels.push(`<text x="${x+13}" y="${y+4}" font-size="11" fill="#fff0c9" stroke="#152c25" stroke-width="3" paint-order="stroke">${site.code}</text>`);
}
const overlay=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="832" height="920"><g font-family="sans-serif"><text x="32" y="36" font-size="24" fill="#f2d59a">Rừng Khởi Nguyên · Bản đồ theo spec</text><text x="32" y="61" font-size="13" fill="#c0cbb3">Bắc ↑ · Seed 20261125 · 21 địa danh / 26 điểm · Địa hình và màu atlas thật</text>${labels.join('')}<text x="32" y="878" font-size="13" fill="#e2d5b0">Xanh: rừng · Xám: núi/di tích · Tím: đầm · Trắng: taiga · Nước tối theo độ sâu</text><text x="32" y="902" font-size="12" fill="#a8b8a5">Bản kiểm bố cục toàn vùng; không phải ảnh chụp trình duyệt và không thay đổi sương mù/bản lưu.</text></g></svg>`);
await sharp({create:{width:832,height:920,channels:4,background:'#172d27'}}).composite([{input:map,left:32,top:84},...markers,{input:overlay,left:0,top:0}]).png().toFile(folder+'/origin-map-overview.png');
const world={heightAt:(x,z)=>field.heightAt(x,z),waterLevelAt:(x,z)=>field.waterLevelAt(x,z),slopeAt:(x,z)=>field.slopeAt(x,z),biomeAt:(x,z)=>field.biomeAt(x,z)};
const scenery=HANDCRAFTED_SITES.map(site=>({code:site.code,position:[site.x,site.z],points:landmarkScenery(site,field.seed,world)}));
await fs.writeFile(folder+'/scenery-layout.json',JSON.stringify({seed:field.seed,note:'Seeded cosmetic scenery; gameplay cores, quest positions and save data unchanged. L06 retains its authored ritual groves.',sites:scenery},null,2)+'\n');
console.log(JSON.stringify({map:folder+'/origin-map-overview.png',sites:scenery.length,scenery:scenery.reduce((n,s)=>n+s.points.length,0),reviewOnly:true}));
