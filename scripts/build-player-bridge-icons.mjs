import fs from 'node:fs/promises';import sharp from 'sharp';
for(const kind of ['wood','stone']){const input='docs/art-map-upgrade/sources/player-'+kind+'-bridge-icon.png',out='public/openworld-art/infrastructure/'+kind+'_bridge.png';await sharp(input).trim().resize(224,224,{fit:'inside',kernel:'nearest'}).extend({top:16,bottom:16,left:16,right:16,background:'#00000000'}).png().toFile(out);}
