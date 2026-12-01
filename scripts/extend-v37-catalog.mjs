import fs from 'node:fs/promises';
const file='public/forest-catalog.json',c=JSON.parse(await fs.readFile(file,'utf8'));
const recipe=(station,cost,seconds=20,count=1)=>({station,cost,seconds,count});
const entry=(id,name,kind,group,description,extra={})=>({id,name,kind,group,description,art:description,image:'/openworld-art/v37/'+id+'.png',status:'runtime',...extra});
const gear=(id,name,slot,description,cost,station,stats,durability=120)=>entry(id,name,'armor','Phụ kiện & tay phụ',description,{slot,attack:0,defense:stats.defense??0,durability,stats,recipe:recipe(station,cost)});
const furnishing=(id,name,description,cost,station='workbench',placement='Trong và ngoài nhà')=>entry('furn_'+id,name,'furniture','Căn cứ & trang trí',description,{stationId:id,placement,footprint:'1 ô · bám lưới 2 đơn vị',recipe:recipe(station,cost,25)});
c.stations.anvil='Đe rèn';c.stations.windmill='Cối xay gió';
const additions=[
 gear('field_pack','Túi đeo thám hiểm','bag','Túi đeo vải và da, tăng 8 ô chứa; dọn vật phẩm trước khi tháo nếu vượt sức chứa cơ bản.',{reed_mat:2,cord:3,hide:2},'weaving_rack',{bagSlots:8}),
 gear('wood_shield','Khiên gỗ','offhand','Khiên tay phụ: +3 giáp, tốc độ giảm 2%. Độ bền hao khi nhận đòn.',{plank:4,cord:2,pine_resin:1},'workbench',{defense:3,moveFactor:-.02}),
 gear('copper_ring','Nhẫn đồng rừng','ring','Ô nhẫn mở cấp 3. +4 máu tối đa. Cần lò rèn và đe gần nhau.',{copper_ingot:2,quartz:1},'forge',{maxHp:4}),
 gear('bone_pendant','Dây chuyền xương','neck','Ô dây chuyền mở cấp 5. +0,2 độ ấm, +2 máu tối đa.',{bone:3,cord:1},'stone_bench',{warmth:.2,maxHp:2}),
 gear('reed_charm','Bùa sậy thạch anh','charm','Ô bùa mở cấp 7. +0,15 độ ấm, +2% tốc độ.',{reed_stem:4,quartz:1,cord:1},'workbench',{warmth:.15,moveFactor:.02}),
 furnishing('lamp_post','Cột đèn gỗ','Cột đèn dầu nhựa cây. Vệt sáng ấm theo giờ; đèn thật được giới hạn theo khoảng cách.',{wood:3,cord:1,pine_resin:2},'construction','Ngoài nhà'),
 furnishing('fence','Hàng rào gỗ','Bám ô, tự nối góc và chữ T. Kéo trên đất để dựng một hàng; chặn người và thú.',{wood:1,branch:2},'construction','Ngoài nhà'),
 furnishing('stone_path','Đường lát đá','Đá lát lệch nhẹ và nhiều sắc, không chặn di chuyển. Kéo trên đất để lát một hàng.',{stone:2},'construction','Ngoài nhà'),
 furnishing('barrel','Thùng gỗ','Thùng gỗ chứa nguyên liệu như rương, dùng ngoài trời hoặc trong nhà.',{plank:4,cord:2},'workbench'),
 furnishing('anvil','Đe rèn','Đặt cạnh lò rèn để làm nhẫn đồng và công cụ thép; không tiêu nhiên liệu riêng.',{ingot:2,wood:3},'forge'),
 furnishing('well','Giếng đá','Giếng xây bằng đá và gỗ. Đứng gần bấm G để uống; muốn mang nước vẫn cần bình đã chế.',{stone:14,wood:6,cord:3},'workbench','Ngoài nhà'),
 furnishing('windmill','Cối xay gió','Cối xay ngũ cốc. Thay cối nghiền đá khi gia công và nghiền nhanh hơn 50%.', {plank:12,stone:8,cord:4,reed_mat:2},'workbench','Ngoài nhà'),
 entry('wheat_seed','Hạt lúa mì','raw','Hạt giống','Hạt giống để gieo trên ô đất đã xới.',{stack:50,finding:'Nhặt sau khi cắt cỏ sợi tự nhiên (35%); thu hoạch luống lúa mì trả hạt.',sources:['nature_grass'],uses:'Gieo lúa mì'}),
 entry('wheat_grain','Bó lúa mì','raw','Nông sản','Bó lúa mì chín thu hoạch từ luống, cần nghiền trước khi nấu.',{stack:50,finding:'Gieo hạt lúa mì, tưới hoặc chờ mưa, chờ cây chín rồi thu hoạch.',sources:['wheat_seed'],uses:'Nghiền thành bột tại cối đá hoặc cối xay gió'}),
 entry('wheat_flour','Bột lúa mì','processed','Thực phẩm gia công','Bột từ lúa mì; cần nướng tại bếp, không dùng trực tiếp.',{stack:50,recipe:recipe('grinding_stone',{wheat_grain:2},12,2)}),
 entry('wheat_bread','Bánh mì rừng','consumable','Thức ăn đã nấu','Bánh mì nướng: +40 no, +20 thể lực, +5 máu. Bếp cần nhiên liệu.',{stack:20,recipe:recipe('clay_stove',{wheat_flour:2,clean_water:1},18)})
];
const byId=new Map(c.entries.map(e=>[e.id,e]));
// Use the actual authored material IDs; fail if the design would create an unreachable ingredient.
const aliases={hide:'deer_material_2',bone:'fox_material_2',quartz:'quartz'};
for(const e of additions)for(const [a,b]of Object.entries(aliases))if(e.recipe?.cost[a]&&!byId.has(a)){const candidates=[b,...c.entries.filter(v=>v.name.toLowerCase().includes(a==='hide'?'da thô':a==='bone'?'xương':'thạch anh')).map(v=>v.id)];const id=candidates.find(id=>byId.has(id)&&['raw','animal_material','processed'].includes(byId.get(id).kind));if(!id)throw Error('Missing material '+a);e.recipe.cost[id]=e.recipe.cost[a];delete e.recipe.cost[a];}
for(const e of additions){const i=c.entries.findIndex(v=>v.id===e.id);if(i>=0)c.entries[i]=e;else c.entries.push(e);}
const grass=c.entries.find(e=>e.id==='nature_grass');if(!grass.drops.some(d=>d.id==='wheat_seed'))grass.drops.push({id:'wheat_seed',min:1,max:2,chance:.35});
for(const id of ['copper_ring','steel_axe','steel_pick','steel_sword']){const e=c.entries.find(e=>e.id===id);if(e?.recipe)e.recipe.requires=['anvil'];}

const toolIds=new Set(['stone_pick','iron_pick','wood_axe','rough_axe','good_axe','wood_pick','wood_shovel','stone_axe','stone_shovel','stone_hoe','stone_hammer','copper_axe','copper_pick','iron_axe','fishing_rod','bone_knife','stone_knife','wood_hammer']);
for(const e of c.entries)if(e.kind==='tool'&&(toolIds.has(e.id)||/(pick|shovel|hoe|hammer|fishing|axe)/.test(e.id)&&!e.id.includes('battle'))){e.slot='tool';e.description=e.description.replace(/công \d+, /i,'');if(!e.description.includes('không cộng công chiến đấu'))e.description+=' Trang bị ở ô công cụ, không cộng công chiến đấu.';}
await fs.writeFile(file,JSON.stringify(c,null,2)+'\n');console.log('v37 catalog '+c.entries.length+' entries, '+additions.length+' new designs.');
