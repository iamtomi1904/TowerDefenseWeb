import sharp from 'sharp';
const dir='public/openworld-art/v39/';
const palettes=[
 ['#76796e','#929387','#a4a393','#60655d'],
 ['#676f63','#7b8374','#909586','#555e51'],
 ['#423c30','#64583d','#7d704d','#34382e'],
 ['#68944a','#769e50','#527e3c','#7da458'],
 ['#d6e3e5','#e9f1eb','#a9c3cc','#8fa770'],
 ['#74513a','#946747','#ad7e52','#583b2c']
];
const seedColor=(x,y,v)=>Math.abs(Math.imul(x+v*19,374761393)^Math.imul(y+13,668265263))%97;
const flowers=['#6f8be8','#f2a8b8','#e8edce'];
const tiles=Buffer.alloc(128*256*4);
for(let row=0;row<6;row++)for(let v=0;v<4;v++)for(let y=0;y<32;y++)for(let x=0;x<32;x++){
 const n=seedColor(x,y,v),palette=palettes[row];
 let color=palette[0];
 if(row<=1){
   const size=row===0?8:16, tx=(x+(Math.floor(y/size)%2)*Math.floor(size/2))%size,ty=y%size;
   color=palette[tx===0||ty===0?3:tx===1||ty===1?2:1];
   if((v===2&&tx===ty&&tx>2)||(row===1&&ty===tx+2))color=palette[3];
   if(v===3&&(tx===0||ty===0)&&n<34)color='#788750';
 }else if(row===2){
   const pool=Math.sin((x+v*6)*.28)+Math.cos(y*.33+x*.11);
   color=palette[pool>1.32?3:pool>1.22?2:n<15?1:0];
   if(v===3&&n===2)color='#272c25';
 }else if(row===3)color=n<3?flowers[n]:palette[n<26?2:n<50?1:0];
 else if(row===4)color=palette[n<7&&v>=2?3:n<18?2:n<45?1:0];
 else color=palette[(x+y+v*2)%8<2?3:(x+y+v*2)%8===2?2:n<45?1:0];
 if(row===1&&v===3&&((x===15&&y>=10&&y<=21)||(y>=10&&y<=15&&Math.abs(x-15)===15-y)))color='#72c9c1';
 const i=((row*32+y)*128+v*32+x)*4,c=parseInt(color.slice(1),16);
 tiles.set([c>>16,c>>8&255,c&255,255],i);
}
// Atlas family F is read at row 8-F by the terrain shader.
// Preserve the tilled-soil sprite before assigning all seven visual families.
const legacyTiles=Buffer.from(tiles);
for(let family=1;family<=5;family++)for(let y=0;y<32;y++)for(let x=0;x<128;x++){
 const source=((family-1)*32+y)*128*4+x*4,target=((8-family)*32+y)*128*4+x*4;
 legacyTiles.copy(tiles,target,source,source+4);
}
for(let family=6;family<=7;family++)for(let v=0;v<4;v++)for(let y=0;y<32;y++)for(let x=0;x<32;x++){
 const n=seedColor(x,y,v+family*7);let hex;
 if(family===6){const patch=Math.sin((x+v*5)*.31)+Math.cos(y*.28-v);hex=n<10?'#8eac79':n<25?'#729166':'#7d9e70';if(n<13+Math.max(0,patch)*7)hex=['#2f6fb8','#6fc3ff','#bfe9ff','#f4efd9','#e86fa0'][n%5];}
 else{hex=n<8?'#c6a263':n<22?'#c1a775':n<29?'#aeb278':'#d8b574';if((x+v*3)%16===0&&y%16<4)hex='#e6cb98';}
 const c=parseInt(hex.slice(1),16),i=(((8-family)*32+y)*128+v*32+x)*4;tiles.set([c>>16,c>>8&255,c&255,255],i);
}
const atlas=sharp(tiles,{raw:{width:128,height:256,channels:4}});
await atlas.clone().png().toFile(dir+'chapter-ground-atlas.png');
await sharp(legacyTiles,{raw:{width:128,height:256,channels:4}}).extract({left:0,top:160,width:32,height:32}).png().toFile(dir+'chapter-farmland.png');
const paths=['M0 32H64','M0 32H24Q32 32 32 24V0','M0 32H64M32 32V0','M0 32H64M32 0V64','M0 32H30','M0 32H64M32 0V64M32 23l9 9-9 9-9-9z'];
const decal=paths.map((d,i)=>'<g transform="translate('+i*64+' 0)" fill="none"><path d="'+d+'" stroke="#9ff3ec" stroke-width="8" opacity=".23"/><path d="'+d+'" stroke="#9ff3ec" stroke-width="3"/><path d="'+d+'" stroke="#f3fff4" stroke-width="1"/></g>').join('');
await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="384" height="64">'+decal+'</svg>')).png().toFile(dir+'chapter-leyline-atlas.png');
