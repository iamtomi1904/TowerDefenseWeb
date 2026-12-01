import fs from 'node:fs/promises';
import {RUNES,SPELLS} from '../src/openworld/magic.ts';
const file='public/forest-catalog.json',catalog=JSON.parse(await fs.readFile(file,'utf8'));
catalog.stations.rune_bench='Bàn Khắc Ấn';catalog.stations.tanning_rack='Khung thuộc da';
catalog.processes={...catalog.processes,refine_black_sap:{name:'Tinh lọc Nhựa Đen → Nhựa Lam',cost:{black_sap:3,blue_bell:1},output:{lam_sap:1},station:'rune_bench',seconds:12,count:1}};
const entries=[],add=(id,name,kind,group,description,extra={})=>entries.push({id,name,kind,group,description,image:'/openworld-art/v40/'+id+'.png',status:'runtime',rarity:'Linh Mạch',stack:kind==='tool'||kind==='furniture'?1:50,...extra});
for(const [id,name,description,finding]of [
 ['lam_crystal_shard','Vụn Lam Tinh','Mảnh tinh thể lục giác chứa Nguyên Khí; hồi nguồn sau ba ngày.','Đập Lam Tinh nhỏ quanh Nút Mạch bằng cuốc đá.'],
 ['lam_crystal','Lam Tinh','Tinh thể lớn; chỉ có trong hang hoặc Rừng Đá Lơ Lửng.','Cuốc sắt, nguồn trong Hang Tinh Thạch hoặc cụm đá lơ lửng; hồi bảy ngày.'],
 ['lam_sap','Nhựa Lam','Nhựa rễ tinh khiết dùng thanh tẩy và nuôi rừng.','Rễ nhỏ giọt trong Hang Rễ Cổ, một lần/ngày; hoặc tinh lọc Nhựa Đen.'],
 ['black_sap','Nhựa Đen','Nhựa nhiễm Mục. Tích quá mười phần trong kho làm giảm Cân Bằng Mạch.','Slime bùn hoặc rễ đen trong Đầm Lầy Sương Mục.'],
 ['blue_bell','Hoa Lam Tinh','Hoa chuông mọc nơi Trụ Lam từng đổ; chế thuốc và gieo lại.','Đồng Hoa Lam Tinh; hoa mọc lại sau hai ngày.'],
 ['moon_lotus','Sen Trăng','Sen bạc chỉ nở vào đêm, dùng nấu canh.','Hồ Gương Trăng, hái từ 22:00 tới 02:00.'],
 ['rot_mushroom','Nấm Mục','Nấm độc màu tím; ăn sống gây độc, có thể tẩm tên.','Đất ẩm ở Đầm Lầy Sương Mục.'],
 ['ancient_wood','Gỗ Cổ','Gỗ bạc khô chứa vân mạch, không chặt rễ sống Cây Mẹ.','Rễ khô quanh Cây Mẹ; ký ức Người Hóa Mộc rơi gỗ tự nhiên.'],
 ['spirit_water','Nước Thác Linh','Nước chảy qua Nút Mạch, uống hồi 10 Nguyên khí và giải khát.','Múc tại Thác Tơ Bạc, cần dụng cụ chứa đã chế tạo.']
])add(id,name,'raw','Nguyên liệu Linh Mạch',description,{finding,sources:[],uses:'Chế tạo, Ấn Văn và nhiệm vụ Khởi Nguyên.'});
const recipe=(cost,station='rune_bench',seconds=8,count=1)=>({cost,station,seconds,count});
for(const [id,name,item,amount,tool,days,habitat]of [
 ['nature_lam_crystal_s','Cụm Lam Tinh nhỏ','lam_crystal_shard',2,'Cuốc đá',3,'Thung Lũng Bình Minh, quanh Nút Mạch.'],
 ['nature_lam_crystal_l','Cụm Lam Tinh lớn','lam_crystal',1,'Cuốc sắt',7,'Hang Tinh Thạch và Rừng Đá Lơ Lửng.'],
 ['nature_blue_bell','Khóm Hoa Lam Tinh','blue_bell',1,'Tay không',2,'Đồng Hoa Lam Tinh; đất mùn sáng, độ ẩm vừa.'],
 ['nature_rot_mushroom','Cụm Nấm Mục','rot_mushroom',2,'Tay không',2,'Bùn ẩm trong Đầm Lầy Sương Mục.'],
 ['nature_black_root','Rễ Mục','black_sap',2,'Rìu',3,'Đầm lầy nhiễm Mục, đất úng.'],
 ['nature_moon_lotus','Khóm Sen Trăng','moon_lotus',1,'Tay không',1,'Nước nông Hồ Gương Trăng; chỉ nở 22:00–02:00.'],
 ['nature_giant_root_dry','Rễ Cổ khô','ancient_wood',2,'Rìu gỗ',7,'Vành ngoài Cây Mẹ; chỉ lấy rễ đã chết.'],
 ['lam_sap_root','Rễ nhỏ Nhựa Lam','lam_sap',1,'Tay không',1,'Hang Rễ Cổ, trên rễ bạc nhỏ giọt.']
]){add(id,name,'nature','Tài nguyên Khởi Nguyên',name+'; nguồn thu hoạch riêng, vật phẩm rơi cần nhặt.',{habitat,tool,hits:tool.includes('Rìu')||tool.includes('Cuốc')?5:1,drops:[{id:item,min:amount,max:amount}],respawn:days+'-'+days+' ngày',ecology:{enabled:false,elevation:[-20,20],maxSlope:1}});const raw=entries.find(e=>e.id===item);raw.sources.push(id);}
add('spirit_water_source','Vùng Nước Thác Linh','terrain','Địa hình Linh Mạch','Nước chảy qua Nút Mạch tại Thác Tơ Bạc; một phần của địa hình nước, không chặt hoặc khai thác như cây.',{habitat:'Thác Tơ Bạc (348, −232).',tool:'Bình thủy tinh đã chế tạo',drops:[{id:'spirit_water',min:1,max:1}]});entries.find(e=>e.id==='spirit_water').sources=['spirit_water_source'];
add('furn_rune_bench','Bàn Khắc Ấn','furniture','Nội thất Ấn Văn','Khắc Đá Ấn và chế thuốc; cần bản thiết kế Mộc Linh.',{stationId:'rune_bench',recipe:recipe({plank:8,stone:4,lam_crystal_shard:2},'workbench',20),footprint:'2 × 1',placement:'Trong hoặc ngoài nhà; giữ lối cửa.'});
add('furn_rune_pillar','Trụ Ấn Làng','furniture','Công trình làng','Nút Mạch của làng; cần hiểu Mầm và một rune khác.',{stationId:'rune_pillar',recipe:recipe({stone:10,lam_crystal_shard:4,lam_sap:2},'rune_bench',25),footprint:'2 × 2',placement:'Ngoài nhà, trong lãnh địa thuộc sở hữu.'});
add('furn_boundary_stake','Cọc ranh giới','furniture','Công trình làng','Cọc đánh dấu đất, gắn Vụn Lam Tinh trên đầu.',{stationId:'boundary_stake',recipe:recipe({wood:2,lam_crystal_shard:1},'workbench',5),footprint:'1 × 1',placement:'Ngoài nhà; không chiếm đất của cư dân.'});
add('mana_potion','Thuốc Linh Lực','consumable','Hồi phục Ấn Văn','Hồi 20 Nguyên khí. Chỉ uống khi chưa đầy.',{recipe:recipe({blue_bell:2,clean_water:1,lam_crystal_shard:1}),stack:20,uses:'Hồi 20 Nguyên khí.'});
add('rot_antidote','Thuốc giải Mục','consumable','Hồi phục Ấn Văn','Bảo vệ khỏi Sương Mục trong 180 giây.',{recipe:recipe({blue_bell:2,clean_water:1,food:1}),stack:20,uses:'Giải độc và chống Sương Mục 180 giây.'});
add('root_staff','Gậy Rễ','tool','Vật dẫn Ấn Văn','Gậy gỗ bạc ôm Lam Tinh. Cầm gậy để thi triển bằng mana, không tiêu Đá Ấn.',{slot:'weapon',attack:5,durability:180,power:1,recipe:recipe({ancient_wood:1,lam_crystal:1,cord:2},'rune_bench',30),uses:'Nhận từ Q10; chỉ chế thêm sau khi hiểu Ấn Chú bậc 2.'});
for(const id of ['light','grow']){const def=SPELLS[id];add('seal_'+id,'Đá Ấn '+def.name,'consumable','Đá Ấn khắc sẵn','Sao theo công thức Mộc Linh truyền lại. Hai rune đã được khắc sẵn; không tự học thêm rune.',{recipe:recipe({stone:2,lam_crystal_shard:2,...(id==='light'?{charcoal:1}:{clean_water:1})}),uses:def.description,stack:20});}
add('rune_stone_mam','Đá Ấn Mầm','consumable','Đá Ấn đơn','Đá dẹt khắc Mầm; ghép với Đá Ấn khác bằng Z.',{recipe:recipe({stone:1,lam_crystal_shard:1}),stack:20,uses:'Ghép ấn; dùng xong vật dẫn nứt.'});
for(const [id,def]of Object.entries(RUNES).filter(([id])=>id!=='mam'))add('rune_stone_'+id,'Đá Ấn '+def.name,'consumable','Đá Ấn đơn','Đá dẹt khắc '+def.name+'; cần hiểu rune trước khi tự khắc.',{recipe:recipe({stone:1,lam_crystal_shard:1}),stack:20,uses:'Ghép với Đá Ấn khác bằng Z. Hai vật dẫn bị tiêu hao.'});
for(const [id,def]of Object.entries(SPELLS).filter(([id])=>!['light','grow'].includes(id)))add('seal_'+id,'Đá Ấn '+def.name,'consumable','Đá Ấn khắc sẵn','Đá khắc hai rune; cần học công thức '+def.name+'.',{recipe:recipe({stone:2,lam_crystal_shard:2}),stack:20,uses:def.description});
for(const [id,name,source,finding]of [
 ['firefly','Đom đóm','Đồng Hoa Lam Tinh','Bắt bằng G trong đêm trời quang ở Đồng Hoa; cần lọ thủy tinh đã chế tạo.'],
 ['golden_feather','Lông Vũ Vàng','Cổng Nguyệt','Ghi ba chòm sao trong ba đêm trăng tròn khác nhau.'],
 ['alpha_wolf_pelt','Da Sói Bạch','Sói Bạch Mao','Hạ Sói Bạch Mao trong đêm trăng tròn ở Đồi Sói.'],
 ['silver_scale','Vảy Bạc','Lươn Chúa','Nhặt sau trận Lươn Chúa ở Hồ Gương Trăng.'],
 ['eel_lord_fang','Nanh Lươn Chúa','Lươn Chúa','Nhặt sau trận Lươn Chúa.'],
 ['rot_dust','Bụi Mục','Hồn Mục','Hạ Hồn Mục trong đầm vào đêm không trăng; Ánh Lam xua chúng ra khỏi sương.'],
 ['toad_skin','Da cóc đầm','Cóc đầm','Hạ cóc trong Đầm Lầy Sương Mục; tránh đòn lưỡi kéo.'],
 ['toad_slime','Dịch nhờn cóc','Cóc đầm','Nhặt sau khi hạ cóc đầm; nguyên liệu, không uống sống.']
])add(id,name,'animal_material','Nguyên liệu sinh vật và khám phá',name+'; vật phẩm có ảnh riêng và được giữ trong túi.',{sources:[source],finding,uses:'Chế tạo và khám phá; không ăn sống.'});
add('furn_tanning_rack','Khung thuộc da','furniture','Gia công da','Khung căng da và dụng cụ cạo. Cần bể ngâm gần đó để thuộc da.',{stationId:'tanning_rack',recipe:recipe({wood:8,plank:4,cord:4},'workbench',18),footprint:'2 × 1',placement:'Trong hoặc ngoài nhà.'});
add('tanned_leather','Da đã thuộc','processed','Da và vải','Da mềm đã ngâm vỏ sồi, muối và nước, dùng may áo.',{recipe:{...recipe({deer_material_2:1,oak_bark:2,rock_salt:1,clean_water:1},'tanning_rack',25),requires:['soaking_vat']},uses:'May đồ da và áo lông.'});
add('lotus_soup','Canh Sen','consumable','Món ăn','Canh sen và cá làm ấm, hồi 25 Nguyên khí và 30 độ no. Học sau khi hái Sen Trăng.',{recipe:recipe({moon_lotus:1,clean_water:1,carp_material_1:1},'campfire',12),stack:20,uses:'Làm ấm 1°C, tối đa 37°C; +25 Nguyên khí, +30 no.'});
add('furn_firefly_jar','Đèn lọ đom đóm','furniture','Chiếu sáng','Lọ thủy tinh treo dây, mười đom đóm tỏa ánh vàng xanh; học sau nhiệm vụ Đom Đóm Thắp Đường.',{stationId:'firefly_jar',recipe:recipe({glass_bottle:1,firefly:10},'workbench',10),footprint:'1 × 1',placement:'Trong hoặc ngoài nhà; giữ lối cửa.'});
add('white_wolf_coat','Áo lông Sói Bạch','armor','Đồ mặc Khởi Nguyên','Áo lông trắng lót da. Chỉ học sau khi hạ Sói Bạch Mao.',{slot:'coat',defense:6,attack:0,durability:180,stats:{warmth:.9},recipe:recipe({alpha_wolf_pelt:1,tanned_leather:2,cord:2},'tanning_rack',25),uses:'Giữ ấm và bảo vệ cơ thể.'});
add('fishing_rod_good','Cần câu của Lão Chài','tool','Dụng cụ câu cá','Cần gia cố xương và dây tốt; thời gian chờ cá cắn ngắn hơn 20%.', {slot:'tool',attack:4,defense:0,durability:180,power:0,recipe:recipe({bamboo_pole:3,cord:2,silver_scale:1},'workbench',20),uses:'Thưởng nhiệm vụ Lão Chài; chỉ chế lại sau nhiệm vụ.'});
add('hunter_bow_good','Cung của Khải','tool','Vũ khí tầm xa','Cung gỗ sừng bọc da; dùng cùng tên đá, có độ bền.',{slot:'weapon',attack:18,defense:0,durability:180,power:0,recipe:recipe({wood:4,tanned_leather:2,cord:2},'workbench',20),uses:'Thưởng cứu Khải; chỉ chế lại sau nhiệm vụ.'});
for(const e of entries)await fs.access('public'+e.image);
for(const e of entries){const i=catalog.entries.findIndex(old=>old.id===e.id);if(i>=0)catalog.entries[i]=e;else catalog.entries.push(e);}
catalog.updated='2026-11-29';await fs.writeFile(file,JSON.stringify(catalog,null,2)+'\n');console.log('Installed '+entries.length+' chapter entries; catalog total '+catalog.entries.length+'.');
