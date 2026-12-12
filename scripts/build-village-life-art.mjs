import fs from 'node:fs/promises';
import sharp from 'sharp';
const config=JSON.parse(await fs.readFile('docs/art-map-upgrade/village-life-prompts.json','utf8')),directory='public/openworld-art/village-life',manifest={};await fs.mkdir(directory,{recursive:true});
for(const item of config.items){
 const {data,info}=await sharp(item.source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=3;i<data.length;i+=4)data[i]=data[i]>=128?255:0;
 const source=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer(),frames=[];
 for(let row=0;row<4;row++)for(let col=0;col<8;col++){
  const left=Math.floor(col*info.width/8),top=Math.floor(row*info.height/4),width=Math.floor((col+1)*info.width/8)-left,height=Math.floor((row+1)*info.height/4)-top;
  const cropped=await sharp(source).extract({left,top,width,height}).png().toBuffer(),image=await sharp(cropped).trim({threshold:8}).png().toBuffer(),meta=await sharp(image).metadata();if(meta.width<10||meta.height<15)throw Error(item.id+': empty frame '+row+','+col);frames.push({image,meta});
 }
 const cell=128,scale=102/Math.max(...frames.flatMap(f=>[f.meta.width,f.meta.height])),layers=[];
 for(const [i,f]of frames.entries()){const width=Math.max(1,Math.round(f.meta.width*scale)),height=Math.max(1,Math.round(f.meta.height*scale)),input=await sharp(f.image).resize(width,height,{kernel:'nearest'}).png().toBuffer();layers.push({input,left:i%8*cell+Math.floor((cell-width)/2),top:Math.floor(i/8)*cell+Math.floor(cell*.9)-height});}
 const color=await sharp({create:{width:1024,height:512,channels:4,background:'#00000000'}}).composite(layers).raw().toBuffer(),normal=Buffer.alloc(color.length);
 for(let i=0;i<color.length;i+=4){color[i+3]=color[i+3]>=128?255:0;normal.set([128,128,255,color[i+3]],i);}
 for(const [suffix,bytes]of [['',color],['-normal',normal]])await sharp(bytes,{raw:{width:1024,height:512,channels:4}}).png().toFile(directory+'/'+item.id+suffix+'.png');
 manifest[item.id]={source:item.source,prompt:'docs/art-map-upgrade/village-life-prompts.json',generator:'built-in image_gen',world:'/openworld-art/village-life/'+item.id+'.png',normal:'/openworld-art/village-life/'+item.id+'-normal.png',columns:8,rows:4,cell:128,foot:.9,frames:32};
}
await fs.writeFile(directory+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');console.log('Baked '+config.items.length+' village actors, 32 native 128px frames each.');
