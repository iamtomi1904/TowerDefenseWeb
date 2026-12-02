import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

// UI is drawn on an integer pixel grid; nine-slice corners remain unscaled in game.
const destination=new URL('../public/openworld-art/chapter-ui/',import.meta.url);
await fs.mkdir(destination,{recursive:true});
const manifest=[];
function surface(w,h){
 const data=Buffer.alloc(w*h*4);
 const pixel=(x,y,color)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=w||y>=h)return;const n=(y*w+x)*4;data[n]=parseInt(color.slice(1,3),16);data[n+1]=parseInt(color.slice(3,5),16);data[n+2]=parseInt(color.slice(5,7),16);data[n+3]=255;};
 const rect=(x,y,width,height,color)=>{for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)pixel(i,j,color);};
 const line=(x,y,tx,ty,color)=>{const count=Math.max(Math.abs(tx-x),Math.abs(ty-y));for(let i=0;i<=count;i++)pixel(x+(tx-x)*i/(count||1),y+(ty-y)*i/(count||1),color);};
 const diamond=(x,y,r,color)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.abs(i)+Math.abs(j)<=r)pixel(x+i,y+j,color);};
 return {w,h,data,pixel,rect,line,diamond};
}
async function save(id,s,slice){await sharp(s.data,{raw:{width:s.w,height:s.h,channels:4}}).png().toFile(fileURLToPath(new URL(id+'.png',destination)));manifest.push({id,width:s.w,height:s.h,slice,path:'/openworld-art/chapter-ui/'+id+'.png',source:'integer-grid UI drawing'});}
for(const [id,palette]of Object.entries({
 'quest-frame':['#231f19','#815b40','#b38a57','#eedfb0','#d9c48d'],
 'dialogue-frame':['#182824','#604634','#bd9663','#203830','#345448'],
 'rune-bench-frame':['#15211f','#3b4756','#748d8c','#1b302d','#28473f'],
 'boss-frame':['#15211f','#3b4756','#77868b','#1b252c','#34463d'],
 'region-frame':['#111b2b','#815b40','#e8c35a','#24395e','#3b5076'],
})){
 const s=surface(48,48),[edge,wood,light,fill,shade]=palette;
 s.rect(3,0,42,48,edge);s.rect(0,3,48,42,edge);s.rect(3,2,42,44,wood);s.rect(2,3,44,42,wood);
 s.rect(4,4,40,40,light);s.rect(6,6,36,36,edge);s.rect(7,7,34,34,fill);
 s.line(8,8,39,8,shade);s.line(8,39,39,39,shade);
 for(const [x,y,sx,sy]of [[0,0,1,1],[47,0,-1,1],[0,47,1,-1],[47,47,-1,-1]]){
  s.line(x+sx*4,y+sy*12,x+sx*9,y+sy*8,wood);s.line(x+sx*9,y+sy*8,x+sx*13,y+sy*9,wood);
  s.line(x+sx*8,y+sy*4,x+sx*8,y+sy*12,wood);s.diamond(x+sx*5,y+sy*5,2,id==='quest-frame'?'#d6b26e':'#72c9c1');
  s.pixel(x+sx*5,y+sy*4,'#e8ffff');
 }
 for(const x of [17,28]){s.pixel(x,3,light);s.pixel(x,44,edge);}
 await save(id,s,16);
}
const mana=surface(160,16);
mana.rect(4,2,152,12,'#15211f');mana.rect(4,3,152,10,'#81908a');mana.rect(7,4,146,8,'#283f3d');mana.line(7,4,152,4,'#c4d4cf');
for(const x of [5,154]){mana.diamond(x,8,5,'#15211f');mana.diamond(x,7,4,'#367d7a');mana.diamond(x,6,2,'#9ff3ec');mana.pixel(x-1,5,'#e8ffff');}
await save('mana-frame',mana,6);
const fill=surface(4,10);for(let y=0;y<10;y++)fill.rect(0,y,4,1,y<3?'#9ff3ec':y<7?'#72c9c1':'#367d7a');await save('mana-fill',fill);
const moon=surface(96,24);
for(let phase=0;phase<4;phase++)for(let y=0;y<24;y++)for(let x=0;x<24;x++){
 const dx=x-11.5,dy=y-11.5;if(dx*dx+dy*dy>100)continue;
 let lit=phase===3||phase===2&&dx>0||phase===1&&dx>0&&((dx-4)**2+dy*dy>80);
 moon.pixel(phase*24+x,y,lit?(dy<-3?'#e8f0f8':'#b7cedc'):'#172940');
}
await save('moon-phases',moon);
const balance=surface(120,20);
balance.rect(0,2,120,16,'#15211f');balance.rect(2,4,116,12,'#778479');balance.rect(4,6,112,8,'#5a3a6b');balance.rect(40,6,40,8,'#767c73');balance.rect(80,6,36,8,'#72c9c1');balance.line(4,6,115,6,'#b3bda4');
await save('ley-balance',balance,4);
const worldMap=surface(512,384);
worldMap.rect(4,0,504,384,'#15211f');worldMap.rect(0,4,512,376,'#15211f');worldMap.rect(4,3,504,378,'#815b40');worldMap.rect(7,6,498,372,'#d6b476');worldMap.rect(11,10,490,364,'#243b38');
for(let petal=0;petal<7;petal++){
 const angle=petal*Math.PI*2/7,cx=256+Math.sin(angle)*104,cy=192-Math.cos(angle)*82;
 for(let y=55;y<330;y++)for(let x=72;x<440;x++){
  const dx=x-cx,dy=y-cy,u=dx*Math.cos(angle)-dy*Math.sin(angle),v=dx*Math.sin(angle)+dy*Math.cos(angle),radius=u*u/(55*55)+v*v/(85*85);
  if(radius>1)continue;const known=petal===3;
  worldMap.pixel(x,y,radius>.92?'#b9a16c':known?(((Math.floor(x/10)+Math.floor(y/10))%5===0)?'#8ebd66':'#567f4e'):((Math.floor(x/12)+Math.floor(y/12))%3===0?'#647679':'#536768'));
 }
}
worldMap.diamond(256,192,24,'#172b28');worldMap.diamond(256,192,20,'#b69a66');worldMap.diamond(256,190,12,'#72c9c1');worldMap.line(252,186,260,186,'#e8ffff');
for(const [x,y]of [[13,12],[498,12],[13,371],[498,371]])worldMap.diamond(x,y,6,'#72c9c1');
await save('world-map-frame',worldMap);
const buffIcons=surface(6*32,32);
for(let index=0;index<6;index++){
 const ox=index*32,primary=['#9ff3ec','#d5c3ee','#b5ef85','#efb75c','#e8c040','#bfe8ff'][index];
 for(let y=2;y<30;y++)for(let x=2;x<30;x++)if((x-15.5)**2+(y-15.5)**2<185)buffIcons.pixel(ox+x,y,'#18302c');
 if(index===0||index===3||index===4){for(let y=7;y<25;y++){const radius=y<17?Math.floor((y-5)/2):Math.floor((26-y)*.75);buffIcons.rect(ox+16-radius,y,radius*2+1,1,primary);}buffIcons.rect(ox+13,17,2,4,'#e8ffff');}
 if(index===1){for(const [x,y]of [[9,15],[16,12],[23,15]])buffIcons.diamond(ox+x,y,5,primary);buffIcons.line(ox+9,22,ox+23,22,'#72c9c1');buffIcons.line(ox+13,25,ox+20,25,'#72c9c1');}
 if(index===2){buffIcons.diamond(ox+16,18,8,'#785a89');buffIcons.line(ox+10,23,ox+22,10,primary);buffIcons.line(ox+11,18,ox+11,12,primary);buffIcons.line(ox+17,17,ox+23,17,primary);buffIcons.line(ox+14,20,ox+14,13,primary);}
 if(index===5){for(const [x,y,a,b]of [[16,6,16,26],[7,11,25,21],[7,21,25,11],[13,7,16,10],[19,7,16,10],[8,15,10,13],[8,18,10,19],[24,14,22,13],[24,18,22,19]])buffIcons.line(ox+x,y,ox+a,b,primary);}
}
await save('buff-icons',buffIcons);
const places=surface(21*16,16);
const icons=[
 p=>{p.rect(3,11,10,2);p.rect(5,9,6,2);p.line(8,2,5,8);p.line(8,2,10,6);p.line(10,6,7,9);},
 p=>{p.line(2,12,5,4);p.line(5,4,10,3);p.line(10,3,14,12);p.rect(2,11,4,2);p.rect(10,11,4,2);p.line(6,12,8,7);p.line(8,7,10,12);},
 p=>{for(const [x,y]of [[2,8],[8,7],[5,3]]){p.line(x,y,x+3,y-2);p.line(x+3,y-2,x+5,y);p.rect(x,y+1,5,3);}},
 p=>{p.line(2,5,5,10);p.line(5,10,9,11);p.line(9,11,13,4);p.line(2,12,13,12);p.rect(6,6,2,3);},
 p=>{for(const [x,y]of [[4,5],[10,4],[8,10]]){p.line(x,y+1,x,y+3);p.rect(x-2,y-1,5,1);p.rect(x-1,y-2,3,3);} },
 p=>{for(const [x,y]of [[3,6],[7,3],[11,6],[3,10],[11,10]])p.rect(x,y,2,3);p.line(5,12,10,12);p.rect(6,8,4,1);},
 p=>{p.rect(5,4,6,9);p.rect(4,2,2,3);p.rect(7,2,2,3);p.rect(10,2,2,3);p.rect(8,7,3,1);p.line(3,13,13,13);},
 p=>{p.line(3,8,5,6);p.line(5,6,11,6);p.line(11,6,13,8);p.line(13,8,10,10);p.line(10,10,5,10);p.line(5,10,3,8);p.line(3,12,12,12);p.rect(7,3,3,2);},
 p=>{p.rect(2,6,12,2);p.rect(2,8,3,5);p.rect(11,8,3,5);p.rect(3,3,1,3);p.rect(12,3,1,3);p.line(2,12,13,12);},
 p=>{p.line(2,12,8,3);p.line(8,3,14,12);p.line(2,12,14,12);p.line(8,3,9,12);p.line(3,5,12,5);},
 p=>{p.line(2,3,13,3);p.line(5,4,5,12);p.line(8,4,8,10);p.line(11,4,11,12);p.line(3,13,13,13);},
 p=>{p.line(2,13,6,4);p.line(6,4,8,8);p.line(8,8,10,3);p.line(10,3,14,13);p.line(4,13,12,13);p.line(9,6,11,6);},
 p=>{p.line(2,12,13,12);p.rect(3,8,3,2);p.rect(10,6,3,3);p.line(7,10,7,4);p.line(5,6,9,6);p.rect(4,3,2,2);},
 p=>{p.line(3,3,3,10);p.line(3,3,6,5);p.line(6,5,10,5);p.line(10,5,13,3);p.line(13,3,13,10);p.line(3,10,8,13);p.line(8,13,13,10);p.rect(5,7,2,1);p.rect(10,7,2,1);},
 p=>{p.rect(7,7,3,6);p.line(7,12,3,14);p.line(9,12,13,14);p.line(4,9,2,6);p.line(2,6,5,3);p.line(5,3,9,1);p.line(9,1,13,5);p.line(13,5,11,9);p.line(4,9,11,9);},
 p=>{p.rect(2,4,3,9);p.rect(11,4,3,9);p.line(4,4,7,2);p.line(7,2,12,4);p.line(6,6,10,10);p.line(10,6,6,10);},
 p=>{p.line(4,13,5,3);p.line(5,3,8,1);p.line(8,1,11,4);p.line(11,4,13,13);p.rect(7,10,3,3);p.line(2,8,5,8);p.line(11,6,14,6);},
 p=>{p.line(3,7,6,5);p.line(6,5,11,5);p.line(11,5,13,7);p.line(13,7,10,9);p.line(10,9,5,9);p.line(5,9,3,7);p.rect(4,9,2,3);p.rect(11,9,2,3);p.line(5,13,11,13);},
 p=>{p.rect(7,7,2,6);p.rect(6,4,4,3);p.line(7,9,3,6);p.line(3,6,3,3);p.line(9,9,13,6);p.line(13,6,13,3);p.line(6,13,3,14);p.line(9,13,12,14);},
 p=>{p.rect(2,10,4,2);p.rect(7,6,4,2);p.rect(10,2,4,2);p.line(3,13,4,14);p.line(8,10,9,11);p.line(11,6,12,7);},
 p=>{p.line(4,4,7,2);p.line(7,2,11,4);p.line(11,4,13,8);p.line(13,8,11,12);p.line(11,12,5,12);p.line(5,12,3,8);p.line(3,8,4,4);p.line(2,14,14,14);p.rect(7,5,2,4);},
];
icons.forEach((paint,index)=>{
 const offset=index*16;
 places.rect(offset+1,2,14,12,'#15211f');places.rect(offset+2,1,12,14,'#15211f');
 const p={rect:(x,y,w,h)=>places.rect(offset+x,y,w,h,'#eacb78'),line:(x,y,a,b)=>places.line(offset+x,y,offset+a,b,'#eacb78')};paint(p);
 if([0,5,6,7,10,12,14,15,16,17,18,19,20].includes(index))places.diamond(offset+13,12,1,'#9ff3ec');
});
await save('landmark-icons',places);
for(const locked of [false,true]){
 const sheet=surface(9*32,32),ink=locked?'#5b6577':'#9ff3ec';
 const shapes=[[[16,7,16,25],[16,15,9,9],[16,15,23,9]],[[9,23,16,8],[16,8,23,23],[9,23,23,23]],[[8,12,14,10],[14,10,20,13],[20,13,25,11],[8,19,14,17],[14,17,20,20],[20,20,25,18]],[[16,7,25,16],[25,16,16,25],[16,25,7,16],[7,16,16,7]],[[8,12,12,10],[12,10,19,14],[19,14,24,12],[8,20,12,18],[12,18,19,22],[19,22,24,20]],[[16,7,16,25],[9,10,9,17],[9,17,16,20],[16,20,23,17],[23,17,23,10]],[[7,16,16,8],[16,8,25,16],[25,16,16,24],[16,24,7,16]],[[9,25,9,11],[9,11,12,7],[12,7,20,7],[20,7,23,11],[23,11,23,25]],[[9,16,23,16],[16,9,16,23]]];
 for(let i=0;i<9;i++){
  const ox=i*32;for(let y=2;y<30;y++)for(let x=2;x<30;x++){const d=(x-15.5)**2+(y-15.5)**2;if(d<196)sheet.pixel(ox+x,y,d>150?'#15211f':'#3b4756');}
  for(const [x,y,a,b]of shapes[i]){sheet.line(ox+x,y,ox+a,b,ink);sheet.line(ox+x+1,y,ox+a+1,b,ink);}
  if(i===6)sheet.diamond(ox+16,16,2,ink);
  if(locked){sheet.rect(ox+22,23,7,6,'#15211f');sheet.rect(ox+24,21,3,3,'#b1babd');sheet.rect(ox+23,24,5,4,'#8d999d');}
 }
 await save(locked?'rune-icons-locked':'rune-icons',sheet);
}
const spellIds=['light','grow','shield','bind','bolt','sight','gate'],spellCells=[];
for(const [index,id]of spellIds.entries()){
 const base=surface(48,48);base.rect(2,2,44,44,'#15211f');base.rect(4,4,40,40,'#677182');base.rect(6,6,36,36,'#3b4756');
 const icon=await sharp(fileURLToPath(new URL('../public/openworld-art/v40/seal_'+id+'.png',import.meta.url))).resize(36,36,{kernel:'nearest'}).png().toBuffer();
 const cell=await sharp(base.data,{raw:{width:48,height:48,channels:4}}).composite([{input:icon,left:6,top:6}]).png().toBuffer();spellCells.push({input:cell,left:index*48,top:0});
}
await sharp({create:{width:336,height:48,channels:4,background:'#00000000'}}).composite(spellCells).png().toFile(fileURLToPath(new URL('spell-icons.png',destination)));
manifest.push({id:'spell-icons',width:336,height:48,path:'/openworld-art/chapter-ui/spell-icons.png',source:'existing native spell icons in integer-grid UI frames'});
await fs.writeFile(new URL('manifest.json',destination),JSON.stringify(manifest,null,2)+'\n');
console.log('Chapter UI: '+manifest.length+' native pixel assets.');
