import fs from 'node:fs/promises';
const file='public/forest-catalog.json',catalog=JSON.parse(await fs.readFile(file,'utf8'));const {PUBLIC_BUILDINGS}=await import('../src/openworld/building-architecture.ts');
for(const kind of ['church','barracks','adventurer_guild','town_hall','herbal_clinic','dining_hall']){
 const d=PUBLIC_BUILDINGS[kind],e={id:'furn_'+kind,name:d.name,kind:'furniture',group:'Công trình làng',description:d.purpose,art:'Shared painted architecture: '+d.art,image:'/openworld-art/public-buildings/'+d.art+'.png',status:'runtime',stationId:kind,placement:'Ngoài nhà',footprint:d.width+'×'+d.depth+' bước',recipe:{station:'construction',cost:d.cost,seconds:45,count:1}};
 const i=catalog.entries.findIndex(x=>x.id===e.id);if(i<0)catalog.entries.push(e);else catalog.entries[i]=e;
}
await fs.writeFile(file,JSON.stringify(catalog,null,2)+'\n');
