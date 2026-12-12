import sharp from 'sharp';
import fs from 'node:fs/promises';
const groups={houses:['house_hut','house_cabin','house_stone_house','house_manor_house','village_resident_house','village_council'],shops:['village_weapon_shop','village_tool_shop','village_general_shop','village_seed_shop','village_central_store','village_trade_market'],civic:['village_herbal_clinic','village_dining_house','village_church','village_adventurer_guild','village_barracks','village_watchtower'],production:['village_windmill','village_smithy','farm_poultry_coop','farm_small_hutch','farm_large_barn']};
for(const [name,ids] of Object.entries(groups)){
 const layers=[];for(let r=0;r<ids.length;r++)for(let q=0;q<4;q++){const id=ids[r]+(q?'_r'+q:'');layers.push({input:await sharp('public/openworld-art/public-buildings/'+id+'.png').resize(300,300,{kernel:'nearest'}).png().toBuffer(),left:q*320+10,top:r*340+30});layers.push({input:Buffer.from(`<svg width="320" height="26"><text x="8" y="20" font-family="sans-serif" font-size="16" fill="white">${id}</text></svg>`),left:q*320,top:r*340});}
 await sharp({create:{width:1280,height:ids.length*340,channels:4,background:'#233b36'}}).composite(layers).png().toFile('.tmp/contacts-'+name+'.png');
}
