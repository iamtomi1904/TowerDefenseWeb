import sharp from 'sharp';
const ids=['village_weapon_shop','village_tool_shop','village_general_shop','village_seed_shop'];
const composite=await Promise.all(ids.map(async(id,i)=>({input:await sharp('public/openworld-art/public-buildings/'+id+'.png').resize(240,240,{kernel:'nearest'}).png().toBuffer(),left:i*240,top:0})));
await sharp({create:{width:960,height:240,channels:4,background:'#173a30'}}).composite(composite).png().toFile('docs/art-map-upgrade/shop-buildings-preview.png');
