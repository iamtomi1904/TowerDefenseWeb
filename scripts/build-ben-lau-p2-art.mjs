import sharp from 'sharp';
const dir='public/openworld-art/v39/';
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
function bamboo(x,y,length){
  let art=rect(x,y,5,length,'#5a5535')+rect(x+1,y,3,length,'#a6a45e')+rect(x+1,y,1,length,'#cfb676');
  for(let i=5;i<length;i+=8)art+=rect(x,y+i,5,1,'#777744');
  return art;
}
function lantern(x,y){
  return path(`M${x} ${y}h6l3 3v7l-3 3h-6l-3-3v-7z`,'#234e59')+
    rect(x,y+2,6,8,'#77cac8')+rect(x+1,y+3,4,5,'#c1f2dc')+
    rect(x-1,y-1,8,2,'#67583d')+rect(x-1,y+11,8,2,'#67583d')+rect(x+2,y+13,2,3,'#b59453');
}
async function save(id,w,h,art){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${art}</svg>`;
 await sharp(Buffer.from(svg)).resize(w*3,h*3,{kernel:'nearest'}).png().toFile(dir+'ben-lau-'+id+'.png');
}
let rack=bamboo(8,10,47)+bamboo(51,10,47);
for(const y of [17,34]){
 rack+=rect(6,y,52,3,'#63533a')+rect(7,y,50,1,'#c2aa67');
 for(const x of [18,31,44]){
  rack+=rect(x,y+3,1,3,'#645744')+
    path(`M${x} ${y+5}l3 2 1 4-3 3 2 2h-6l2-2-2-3 1-4z`,'#607c80')+
    rect(x-1,y+8,3,4,'#b8c4cc')+rect(x,y+7,1,1,'#3e5558');
 }
}
await save('fish-rack-p2',64,64,rack);
let gate=bamboo(14,14,70)+bamboo(108,14,70)+bamboo(20,20,63)+bamboo(102,20,63);
gate+=path('M7 19L20 8H108L121 19V23H7Z','#625434')+path('M10 18L23 9H105L118 18Z','#b0a766');
gate+=rect(39,23,50,13,'#4e3928')+rect(41,24,46,10,'#a67b4b');
const letters=['110101110101110','111100110100111','101111111111101','100100100100111','010101111101101','101101101101111'];
letters.forEach((bits,i)=>[...bits].forEach((bit,j)=>{if(bit==='1')gate+=rect(47+i*6+j%3,27+Math.floor(j/3),1,1,'#ffe3a9');}));
gate+=rect(33,22,1,9,'#584d38')+rect(94,22,1,9,'#584d38')+lantern(31,30)+lantern(92,30);
await save('gate-p2',128,96,gate);
await save('gate-p2-glow',128,96,rect(31,32,6,8,'#a8f9eb')+rect(92,32,6,8,'#a8f9eb'));
const post=bamboo(24,12,44)+rect(21,10,22,3,'#706343')+rect(22,10,20,1,'#bfa975')+rect(39,13,1,6,'#544e37')+lantern(37,18);
await save('blue-lantern-p2',64,64,post);
await save('blue-lantern-p2-glow',64,64,rect(37,20,6,8,'#a8f9eb'));
let dock=path('M8 31L74 9 100 22 32 46Z','#be945d')+path('M8 31L32 46V53L8 38ZM32 46L100 22V29L32 53Z','#715137');
for(let i=0;i<7;i++)dock+=path(`M${9+i*9} ${31-i*3}l23 13 2-1-23-13z`,'#886444');
const boat=path('M73 48L85 39 111 36 121 42 114 53 88 57Z','#513b2b')+
 path('M75 47L87 39 110 36 118 41 111 49 88 54Z','#bd995d')+
 path('M81 47L90 41 110 38 114 41 107 47 90 51Z','#795634')+
 path('M90 40L94 40 100 49 96 50ZM104 38L107 38 112 44 109 46Z','#c6a873');
await save('dock-p2',128,64,dock+boat);
await save('woven-boat-p2',64,64,`<g transform="translate(-64 -2)">${boat}</g>`);
