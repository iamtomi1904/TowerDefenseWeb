import fs from 'node:fs/promises';
import sharp from 'sharp';
// Inspection sheet only; production art is never transformed by this helper.
const data=JSON.parse(await fs.readFile('docs/art-map-upgrade/native-building-redraw-prompts.json','utf8'));
const count=data.items.length,columns=4,cell=300,rows=Math.ceil(count/columns),layers=[];
for(const [i,item]of data.items.entries()){
 const input=await sharp(item.source).resize(284,250,{fit:'inside',kernel:'nearest'}).png().toBuffer();
 const info=await sharp(input).metadata(),left=i%columns*cell,top=Math.floor(i/columns)*cell;
 layers.push({input,left:left+Math.floor((cell-info.width)/2),top:top+4});
 layers.push({input:Buffer.from(`<svg width="300" height="35"><text x="8" y="23" font-family="sans-serif" font-size="14" fill="white">${item.id}</text></svg>`),left,top:top+260});
}
await fs.mkdir('docs/art-map-upgrade/previews',{recursive:true});
await sharp({create:{width:columns*cell,height:rows*cell,channels:4,background:'#18352d'}}).composite(layers).png().toFile('docs/art-map-upgrade/previews/native-building-redraws.png');
console.log(`Prepared inspection sheet for ${count} newly painted building atlases.`);
