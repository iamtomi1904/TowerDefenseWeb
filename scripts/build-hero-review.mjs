import fs from 'node:fs/promises';
import sharp from 'sharp';
import {paintHero,DOLL} from '../src/openworld/hero-doll.ts';
import {heroPose,HEAD_NECK_BY_VIEW,HERO_PIVOT,HERO_ACTIONS} from '../src/openworld/hero-poses.ts';

const root='docs/heroes/v3';
const outfits=[['Cơ bản',{}],['Vải',{body:'cloth_coat',legs:'cloth_pants',feet:'cloth_boots'}],['Vỏ cây',{body:'bark_coat',legs:'bark_pants',feet:'bark_boots'}],['Lá',{body:'leaf_coat',legs:'leaf_pants',feet:'leaf_boots'}],['Bông chần',{body:'padded_coat',legs:'padded_pants',feet:'padded_boots'}],['Áo sói + mũ',{head:'cloth_hat',body:'white_wolf_coat'}]];
const actions=HERO_ACTIONS;
const image=pixels=>sharp(Buffer.from(pixels),{raw:{width:DOLL,height:DOLL,channels:4}});
const svg=(w,h,text)=>Buffer.from(`<svg width="${w}" height="${h}"><style>text{font:14px sans-serif;fill:#eee}</style>${text}</svg>`);
for(const hero of ['lam','phong']){
 const tiles=[];let labels='';
 for(let d=0;d<4;d++)for(const [i,[label,outfit]]of outfits.entries()){
  tiles.push({input:await image(paintHero(hero,d,0,'walk',outfit)).resize(256,256,{kernel:'nearest'}).png().toBuffer(),left:i*256,top:d*280+20});
  labels+=`<text x="${i*256+10}" y="${d*280+18}">${label} · ${['Trước','Phải','Sau','Trái'][d]}</text>`;
 }
 tiles.push({input:svg(1536,1120,labels),left:0,top:0});
 await sharp({create:{width:1536,height:1120,channels:4,background:'#34453d'}}).composite(tiles).png().toFile(`${root}/${hero}-outfits.png`);
 const poses=[];labels='';
 for(const [row,action]of actions.entries())for(let col=0;col<4;col++){
  poses.push({input:await image(paintHero(hero,1,col,action,{body:'bark_coat'})).resize(256,256,{kernel:'nearest'}).png().toBuffer(),left:col*256,top:row*280+20});
  labels+=`<text x="${col*256+12}" y="${row*280+18}">${action} ${col+1}</text>`;
 }
 poses.push({input:svg(1024,actions.length*280,labels),left:0,top:0});
 await sharp({create:{width:1024,height:actions.length*280,channels:4,background:'#34453d'}}).composite(poses).png().toFile(`${root}/${hero}-actions.png`);
}
const poses=Object.fromEntries(actions.map(action=>[action,Array.from({length:4},(_,d)=>Array.from({length:4},(_,col)=>heroPose(d,col,action)))]));
await fs.writeFile('docs/heroes/anchors.json',JSON.stringify({version:3,cell:DOLL,height:92,footPivot:HERO_PIVOT,views:['front','right','back','left'],headNeckByView:HEAD_NECK_BY_VIEW,frames:4,poses,note:'Head source neck + pose.head = pose.neck. Clothing and tools use the same rig. Starter clothes are basic fabric; no lantern or weapon is baked into the body.'},null,2)+'\n');
console.log('Rebuilt outfit/action review sheets and measured rig anchors.');
