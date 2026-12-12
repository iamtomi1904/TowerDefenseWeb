import fs from 'node:fs';
const edit=(file,fn)=>{const p='src/openworld/'+file,s=fs.readFileSync(p,'utf8');fs.writeFileSync(p,fn(s));};
edit('origin-village-design.ts',s=>{
 s="import {BEN_LAU_FOUNTAIN,BEN_LAU_HOME_LOTS,villageBuilding,tileRectSize} from './village-layout.ts';\n"+s;
 s=s.replace("{x:0,z:16} as const",'BEN_LAU_FOUNTAIN');
 const coords={village_market:[48,46,3],town_hall:[0,-25,0],weapon_shop:[21,-10,3],tool_shop:[21,10,3],general_shop:[22,21,2],adventurer_guild:[12,23,2],church:[-12,24,2],seed_shop:[-21,10,1],forge:[-22,20,1],central_warehouse:[-21,-10,1],herbal_clinic:[-21,-23,0]};
 s=s.replace(/(\{kind:'([^']+)',name:'[^']+',)x:[^,]+,z:[^,]+,rotation:\d/g,(all,p,k)=>coords[k]?p+'...villageBuilding(\''+k+'\')':all);
 s=s.replace("const outer:VillageStyleId[]=['F','D','E','G','C','D','F','E','A','D','G','E','F','B'];","const outer:VillageStyleId[]=['C','D','F','A','C','D','G','F','B','E','C','D','G','A'];");
 s=s.replace(/const housing=\[\[.*?\]\];/,'const housing=BEN_LAU_HOME_LOTS.map(l=>[l.x,l.z]);');
 s=s.replace("f=Math.abs(x)>Math.abs(z)?{x:-Math.sign(x),z:0}:{x:0,z:-Math.sign(z)}", "lot=BEN_LAU_HOME_LOTS[i],size=tileRectSize(lot.tiles),f=[{x:0,z:1},{x:1,z:0},{x:0,z:-1},{x:-1,z:0}][lot.rotation]");
 s=s.replace('yard:Math.ceil((width+4)/2)*2,yardDepth:Math.ceil((width*.7+4)/2)*2','yard:lot.rotation%2?size.depth:size.width,yardDepth:lot.rotation%2?size.width:size.depth');
 s=s.replace("[{x:20,z:-18},{x:-20,z:-18},{x:20,z:18}]", "[{x:-45,z:-51},{x:-49,z:47},{x:36,z:51}]");return s;
});
edit('village-civic.ts',s=>"import {villageBuilding} from './village-layout.ts';\n"+s.replace(/x:-9,z:29/,'...villageBuilding(\'church\')').replace(/x:48,z:-48/,'...villageBuilding(\'barracks\')').replace(/x:9,z:29/,'...villageBuilding(\'adventurer_guild\')').replace(/,rotation:[02]/g,''));
edit('village-districts.ts',s=>"import {villageBuilding} from './village-layout.ts';\n"+s.replace('x:0,z:16','x:0,z:0').replace('x:0,z:-26',"...villageBuilding('village_market')").replace('x:-26,z:8',"...villageBuilding('forge')").replace('x:26,z:-26',"...villageBuilding('dining_hall')").replace('x:-26,z:-26',"...villageBuilding('herbal_clinic')").replace('x:-26,z:-8',"...villageBuilding('central_warehouse')"));
edit('village-commerce.ts',s=>{
 s="import {villageBuilding} from './village-layout.ts';\n"+s;
 const kinds={seeds:'seed_shop',tools:'tool_shop',goods:'general_shop',weapons:'weapon_shop',materials:'village_market',medicine:'herbal_clinic',warehouse:'central_warehouse',bounty:'town_hall'};
 s=s.replace(/(\{service:'([^']+)',name:'[^']+',)x:[^,]+,z:[^}]+/g,(all,p,k)=>kinds[k]?p+"...villageBuilding('"+kinds[k]+"').door":k==='fertilizer'?p+'x:-66,z:0':all);return s;
});
edit('village-streets.ts',s=>{
 s="import {villageRoadTiles} from './village-layout.ts';\n"+s;
 s=s.replace(/export const ORIGIN_OUTSKIRT_ROADS:[^\n]+/,"export const ORIGIN_OUTSKIRT_ROADS:readonly (readonly [number,number,number,number])[]=[[-74,0,60,0],[0,-62,0,79],[-62,0,-62,-11],[-62,-11,-68,-11],[-30,79,22,79],[62,0,62,69],[62,69,68,69],[62,0,62,-51],[62,-51,68,-51],[22,79,48,79],[48,79,48,98]];");
 const start=s.indexOf(' for(const r of [15,39])'),end=s.indexOf(' return [...cells.values()];',start);
 s=s.slice(0,start)+" for(const tile of villageRoadTiles())for(let dx=0;dx<2;dx++)for(let dz=0;dz<2;dz++)add(tile.x*2+dx,tile.z*2+dz);\n for(const [index,[x,z,a,b]]of ORIGIN_OUTSKIRT_ROADS.entries()){if(index<2){if(index===0){line(x,z,-56,z,3);line(56,z,a,b,3);}else{line(x,z,x,-56,3);line(x,56,a,b,3);}}else line(x,z,a,b,1);}\n"+s.slice(end);return s;
});
edit('realm-world.ts',s=>s.replace('h.x-6,h.z+43','h.x+51,h.z+51').replace("at(6,-43)","at(-51,-51)").replace("at(-25,12)","at(-22,25)").replace("at(-26,8)","at(-22,20)").replace("['notice-board',-8,12],['stele',8,12],['fish-rack-p2',-11,18]","['notice-board',-5,-19],['stele',5,-19],['fish-rack-p2',35,44]").replace("  this.villageArt('gate-p2',at(44,0),8.2);",''));
edit('scene-review-v32.ts',s=>s.replace("if(mode==='town-wide')center.z=25","if(mode==='town-wide')center.z=0").replace("mode==='town-wide'?80:","mode==='town-wide'?62:"));
edit('village-street-view.ts',s=>s.replace('d<=9?(d>8?',"Math.max(Math.abs(x),Math.abs(z))<16?(Math.max(Math.abs(x),Math.abs(z))>=15?").replace("['#c8bf9d','#d8cdaa','#b9af8b']","['#c9a66b','#c19a5c','#d1b07a']").replace('Math.abs(x)<=2||Math.abs(z)<=2','Math.abs(x)<4||Math.abs(z)<4'));
