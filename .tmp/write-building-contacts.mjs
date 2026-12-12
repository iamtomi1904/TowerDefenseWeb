import fs from 'node:fs/promises';
const entries={
 house_hut:[[.15,.87,.55,.91,.87,.82],[.14,.89,.59,.92,.88,.82],[.14,.82,.43,.92,.87,.89],[.13,.82,.42,.91,.88,.87]],
 house_cabin:[[.13,.90,.63,.92,.88,.84],[.13,.90,.64,.92,.89,.84],[.13,.84,.36,.92,.88,.90],[.13,.84,.36,.92,.89,.90]],
 house_stone_house:[[.13,.88,.63,.92,.87,.82],[.13,.88,.63,.92,.87,.82],[.13,.82,.36,.92,.87,.88],[.13,.82,.36,.92,.87,.88]],
 house_manor_house:[[.10,.88,.69,.92,.91,.82],[.10,.88,.69,.92,.91,.82],[.10,.82,.32,.92,.91,.88],[.10,.82,.32,.92,.91,.88]],
 village_resident_house:[[.13,.88,.65,.92,.88,.82],[.13,.88,.65,.92,.88,.82],[.13,.82,.35,.92,.88,.88],[.13,.82,.35,.92,.88,.88]],
 village_council:[[.09,.92,.75,.92,.92,.83],[.09,.92,.75,.92,.92,.83],[.09,.83,.25,.92,.92,.92],[.09,.83,.25,.92,.92,.92]],
 village_weapon_shop:[[.17,.92,.65,.93,.86,.83],[.13,.92,.64,.93,.87,.83],[.13,.83,.35,.93,.87,.92],[.13,.83,.35,.93,.87,.92]],
 village_tool_shop:[[.18,.90,.61,.92,.86,.83],[.13,.91,.61,.92,.86,.84],[.13,.84,.37,.92,.86,.91],[.13,.83,.37,.92,.86,.90]],
 village_general_shop:[[.13,.90,.70,.91,.88,.83],[.13,.90,.70,.91,.88,.83],[.13,.83,.31,.91,.88,.90],[.13,.83,.31,.91,.88,.90]],
 village_seed_shop:[[.18,.89,.54,.91,.87,.82],[.13,.90,.52,.92,.88,.82],[.13,.82,.30,.92,.87,.89],[.13,.82,.30,.92,.88,.89]],
 village_central_store:[[.13,.89,.56,.92,.86,.82],[.22,.90,.59,.92,.89,.81],[.17,.87,.61,.91,.88,.81],[.13,.82,.50,.92,.86,.86]],
 village_trade_market:[[.10,.90,.65,.92,.90,.80],[.10,.91,.50,.91,.90,.91],[.10,.80,.35,.92,.90,.90],[.10,.91,.50,.91,.90,.91]],
 village_herbal_clinic:[[.09,.84,.79,.91,.92,.82],[.10,.85,.77,.91,.91,.81],[.09,.81,.23,.91,.90,.85],[.09,.82,.22,.91,.92,.84]],
 village_dining_house:[[.15,.91,.73,.91,.91,.83],[.16,.88,.39,.91,.92,.80],[.09,.80,.61,.91,.85,.88],[.09,.83,.27,.91,.85,.91]],
 village_church:[[.17,.90,.55,.92,.87,.84],[.13,.87,.43,.92,.85,.84],[.15,.84,.57,.92,.87,.87],[.13,.84,.46,.92,.85,.90]],
 village_adventurer_guild:[[.09,.91,.67,.92,.88,.84],[.11,.91,.70,.92,.89,.84],[.10,.84,.32,.92,.87,.91],[.10,.84,.33,.92,.89,.91]],
 village_barracks:[[.10,.88,.67,.92,.89,.82],[.10,.88,.58,.92,.89,.82],[.10,.82,.42,.92,.89,.88],[.10,.82,.33,.92,.89,.88]],
 village_watchtower:[[.25,.89,.54,.93,.72,.83],[.25,.89,.53,.93,.72,.83],[.25,.83,.48,.93,.72,.89],[.25,.83,.47,.93,.72,.89]],
 farm_poultry_coop:[[.17,.88,.67,.92,.87,.80],[.14,.87,.32,.92,.87,.84],[.14,.87,.32,.92,.87,.84],[.13,.80,.61,.92,.88,.88]],
 farm_small_hutch:[[.12,.85,.52,.92,.88,.80],[.12,.80,.48,.92,.88,.85],[.12,.85,.50,.92,.88,.80],[.12,.80,.51,.92,.88,.85]],
 farm_large_barn:[[.13,.90,.63,.92,.88,.82],[.13,.90,.63,.92,.88,.82],[.13,.82,.37,.92,.88,.90],[.13,.82,.37,.92,.88,.90]]
};
const assets=Object.fromEntries(Object.entries(entries).map(([id,points])=>[id,{views:points.map((p,q)=>({rotation:q,mode:id==='village_trade_market'&&(q===1||q===3)?'front-on':'two-face',left:p.slice(0,2),corner:p.slice(2,4),right:p.slice(4,6)})),confidence:'visual-estimate',notes:id==='village_central_store'?'Rear view r2 is closer to a front-on gable; wall/stair/props must remain distinct.':['village_herbal_clinic','village_adventurer_guild','farm_poultry_coop','farm_small_hutch'].includes(id)?'Compound footprint: points describe main enclosing ground polygon, annex details may extend.':id==='village_watchtower'?'Open stilt tower: points describe ground support feet, not platform deck.':'Contact points describe main wall/plinth; ignore door steps, pots, loose props and roof overhang.'}]));
await fs.writeFile('docs/art-map-upgrade/building-ground-contacts.json',JSON.stringify({version:1,coordinateSystem:'Normalized [u,v], top-left origin, baked square public-building frame. Approximate visual calibration, requires runtime review before acceptance.',method:'Inspected all four views of each listed family on labeled native-image montages. These are wall/plinth contact estimates, deliberately distinct from .94 alpha-foot.',invariants:['Original RGBA images are unchanged.','A front-on view has no genuine second facade and must not be creased into a two-face diamond.','Circular buildings such as village_windmill and small furniture are not rectangular contact calibrations.'],assets},null,2)+'\n');
console.log('Wrote',Object.keys(assets).length,'families /',Object.keys(assets).length*4,'views');
