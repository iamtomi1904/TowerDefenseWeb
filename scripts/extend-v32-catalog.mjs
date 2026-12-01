import fs from 'node:fs/promises';
const path='public/forest-catalog.json',c=JSON.parse(await fs.readFile(path,'utf8'));
const add=(id,name,kind,group,cost,station,seconds,extra={})=>{if(c.entries.some(e=>e.id===id))return;c.entries.push({id,name,kind,group,description:name+' được chế tại đúng trạm từ nguyên liệu đã thu thập; không cấp sẵn khi bắt đầu.',image:'/openworld-art/v10/'+id+'.png',status:'runtime',stack:kind==='tool'||kind==='furniture'?1:20,recipe:{cost,station,seconds,count:1},...extra});};
c.stations.glass_furnace='Lò thủy tinh';c.stations.glass_bench='Bàn tạo hình thủy tinh';
add('furn_glass_furnace','Lò thủy tinh','furniture','Trạm nâng cấp',{brick:16,lime:4,ingot:4,clay:12},'forge',40,{stationId:'glass_furnace',placement:'Ngoài nhà, nền chịu nhiệt',footprint:'2 × 2'});
add('furn_glass_bench','Bàn tạo hình thủy tinh','furniture','Trạm nâng cấp',{plank:10,ingot:2,clay:4},'workbench',30,{stationId:'glass_bench',placement:'Trong hoặc ngoài nhà',footprint:'2 × 2'});
add('steel_ingot','Thỏi thép','processed','Kim loại',{ingot:2,charcoal:3,lime:1},'forge',50);
for(const [suffix,name,group,attack]of [['axe','Rìu thép','Rìu',22],['pick','Cuốc thép','Cuốc',18],['sword','Kiếm thép','Kiếm',38]])add('steel_'+suffix,name,'tool',group,{steel_ingot:3,tool_handle:1,cord:2},'forge',35,{slot:'weapon',attack,defense:0,durability:240,power:6});
add('bandage','Băng vải','consumable','Hồi phục',{rough_cloth:1,cord:1},'workbench',12,{uses:'Hồi 25 máu. Tiêu hao một băng vải.'});
add('antidote','Thuốc giải thảo mộc','consumable','Hồi phục',{mint_leaf:3,clean_water:1,clay_blank:1},'clay_stove',20,{uses:'Giải độc do uống nước sống.'});
add('mushroom_stew','Súp nấm','consumable','Thức ăn',{cooked_mushroom:1,clean_water:1,refined_salt:1},'clay_stove',25,{uses:'Hồi 70 độ no, 40 thể lực, 20 máu.'});
add('torch','Đuốc gỗ','consumable','Chiếu sáng',{branch:2,rough_cloth:1,pine_resin:1},'workbench',12,{uses:'Thắp sáng quanh người trong 5 phút, kể cả trong hang.'});
add('cooked_meat','Thịt nướng','consumable','Thức ăn',{deer_material_1:1},'campfire',20,{uses:'Hồi 45 độ no, 25 thể lực, 12 máu. Có thể thay bằng thịt các động vật săn được.'});
const meat=c.entries.filter(e=>e.kind==='animal_material'&&(/^(Thịt|Phi lê)/.test(e.name))).map(e=>({[e.id]:1}));c.entries.find(e=>e.id==='cooked_meat').recipe.alternatives=meat;
const aliases={cord:'thread',mint_leaf:'mint_leaf',clay_blank:'pottery_blank',pine_resin:'pine_resin'};
for(const e of c.entries)if(e.image?.includes('/v10/'))for(const [bad,candidates]of Object.entries(aliases)){if(e.recipe.cost[bad]&&!c.entries.some(v=>v.id===bad)){const match=c.entries.find(v=>v.id===candidates);if(!match)throw Error('Find ingredient '+bad);e.recipe.cost[match.id]=e.recipe.cost[bad];delete e.recipe.cost[bad];}}
c.art=c.art??{};c.art.missing=c.art.missing??[];await fs.writeFile(path,JSON.stringify(c,null,2)+'\n');console.log('Catalog contains '+c.entries.length+' entries.');
