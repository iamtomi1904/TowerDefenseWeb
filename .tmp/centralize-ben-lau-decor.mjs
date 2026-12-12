import fs from 'node:fs';
const path='src/openworld/',file=path+'village-decor.ts';let decor=fs.readFileSync(file,'utf8'),layout=fs.readFileSync(path+'village-layout.ts','utf8');
const signs=decor.slice(decor.indexOf('export const VILLAGE_DIRECTION_SIGNS='),decor.indexOf('export const VILLAGE_PLANTERS='));
const lamps=decor.slice(decor.indexOf('export const VILLAGE_LAMP_PLAN='),decor.indexOf('/** Shared lamp housings'));
if(!layout.includes('export const BEN_LAU_DIRECTION_SIGNS=')){
 layout+= '\n'+signs.replace('VILLAGE_DIRECTION_SIGNS','BEN_LAU_DIRECTION_SIGNS')+lamps.replace('VILLAGE_LAMP_PLAN','BEN_LAU_LAMPS');
 decor=decor.replace(signs,"export {BEN_LAU_DIRECTION_SIGNS as VILLAGE_DIRECTION_SIGNS} from './village-layout.ts';\n");
 decor=decor.replace(/export const VILLAGE_PLANTERS=\[.*?\];/,"export {BEN_LAU_PLANTERS as VILLAGE_PLANTERS} from './village-layout.ts';");
 decor=decor.replace(lamps,"export {BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN} from './village-layout.ts';\n");
 decor="import {BEN_LAU_DIRECTION_SIGNS as VILLAGE_DIRECTION_SIGNS,BEN_LAU_PLANTERS as VILLAGE_PLANTERS,BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN} from './village-layout.ts';\n"+decor;
 fs.writeFileSync(file,decor);fs.writeFileSync(path+'village-layout.ts',layout);
}
const origin=path+'origin-village-design.ts';let s=fs.readFileSync(origin,'utf8');s=s.replace("import {VILLAGE_LAMP_PLAN} from './village-decor.ts';", "import {BEN_LAU_LAMPS as VILLAGE_LAMP_PLAN,BEN_LAU_WELLS} from './village-layout.ts';");s=s.replace(/export const ORIGIN_VILLAGE_WELLS=\[.*?\] as const;/,'export const ORIGIN_VILLAGE_WELLS=BEN_LAU_WELLS;');fs.writeFileSync(origin,s);
