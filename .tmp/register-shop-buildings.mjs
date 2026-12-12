import fs from 'node:fs/promises';
const path='public/forest-catalog.json',catalog=JSON.parse(await fs.readFile(path,'utf8'));
const {PUBLIC_BUILDINGS}=await import('../src/openworld/building-architecture.ts');
for(const kind of ['weapon_shop','tool_shop','general_shop','seed_shop']){
 const d=PUBLIC_BUILDINGS[kind],e={id:'furn_'+kind,name:d.name,kind:'furniture',group:'Công trình làng',description:d.purpose,art:'Shared painted architecture: '+d.art,image:'/openworld-art/public-buildings/'+d.art+'.png',status:'runtime',stationId:kind,placement:'Ngoài nhà',footprint:d.width+'×'+d.depth+' bước',recipe:{station:'construction',cost:d.cost,seconds:45,count:1}};
 const i=catalog.entries.findIndex(x=>x.id===e.id);if(i<0)catalog.entries.push(e);else catalog.entries[i]=e;
}
await fs.writeFile(path,JSON.stringify(catalog,null,2)+'\n');
const realm='src/openworld/realm-world.ts';let source=await fs.readFile(realm,'utf8');source=source.replace("['village_market','central_warehouse','herbal_clinic','dining_hall','windmill','forge'","['weapon_shop','tool_shop','general_shop','seed_shop','village_market','central_warehouse','herbal_clinic','dining_hall','windmill','forge'");source=source.replace('if(mesh&&sign)attachBuildingSign','if(mesh&&sign&&!kind.endsWith(\'_shop\'))attachBuildingSign');await fs.writeFile(realm,source);
const commerce='src/openworld/village-commerce.ts';source=await fs.readFile(commerce,'utf8');for(const [a,b]of [['Quầy cây và hạt giống','Tiệm cây và hạt giống'],['Quầy dụng cụ','Tiệm dụng cụ'],['Quầy vũ khí','Tiệm vũ khí']])source=source.replace(a,b);await fs.writeFile(commerce,source);
