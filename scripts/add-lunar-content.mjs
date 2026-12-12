import fs from 'node:fs/promises';
const file='public/forest-catalog.json',catalog=JSON.parse(await fs.readFile(file,'utf8')),items=[],base='/openworld-art/silver-lake/';
for(const [id,name,art,description]of [
 ['moon_stone','Đá Ánh Trăng','moon-stone','Cuốc sắt · 19:00–05:00 · khai thác mạch đá tự nhiên, hồi phục 7 đêm.'],
 ['moon_blossom','Hoa Ánh Trăng','moonflower','Liềm Nguyệt · 20:00–04:00 khi có trăng · hồi phục 3 đêm.'],
 ['white_pear','Lê Trắng','white-pear','Rung nhẹ cây ba lần · 19:00–05:00 · hồi phục 3 đêm, không chặt cây.'],
 ['moon_grass_fiber','Sợi Cỏ Nguyệt','moon-grass','Liềm Nguyệt · 19:00–05:00 · chừa rễ, hồi phục 2 đêm.'],
 ['moon_willow_sap','Nhựa Liễu Nguyệt','moon-willow','Bình Nguyệt · 22:00–02:00 đêm trăng tròn · Cân Bằng Mạch ≥20 và 4 Linh Lực · hồi phục 5 đêm.'],
 ['silver_lotus_petal','Cánh Sen Bạc','silver-lotus','Bình Nguyệt · tách một cánh lúc 22:00–02:00 đêm trăng tròn, không nhổ sen · hồi phục 4 đêm.'],
 ['moon_relic_dust','Bụi Ấn Nguyệt','moon-lamp','Nhặt trên mảnh đá rời ban đêm sau khi học Ấn Nhãn; không phá tượng và tường · hồi phục 7 đêm.']
])items.push({id,name,kind:'raw',group:'Nguyên liệu Ánh Trăng',description,image:base+art+'.png',status:'runtime',rarity:'Quý hiếm',stack:30,finding:description,uses:'Chế tác chỉ, lụa, mực và trang bị ánh trăng.'});
for(const [id,name,cost,station,seconds,art,count=1]of [
 ['moon_vial','Bình Nguyệt',{glass_bottle:1,quartz:2,resin_glue:1},'glass_bench',25,'moon-lamp'],
 ['moon_thread','Chỉ Nguyệt',{moon_grass_fiber:3,moon_blossom:1,linen_yarn:1},'weaving_rack',30,'moon-grass',2],
 ['pear_essence','Tinh chất Lê Trắng',{white_pear:2,clean_water:1},'seed_press',25,'white-pear'],
 ['moon_ink','Mực Ấn Nguyệt',{moon_relic_dust:2,moon_blossom:2,moon_willow_sap:1},'rune_bench',35,'moon-lamp'],
 ['moon_silk','Lụa Nguyệt',{moon_thread:3,silver_lotus_petal:1,moon_willow_sap:1,pear_essence:1},'weaving_rack',50,'silver-lotus']
])items.push({id,name,kind:'processed',group:'Chế tác Ánh Trăng',description:id==='moon_vial'?'Bình hứng nhựa và tách cánh sen; giữ lại sau thu hoạch.':id==='moon_silk'?'Lụa quý, học sau khi ghi đủ ba chòm sao ở Cổng Nguyệt.':'Nguyên liệu trung gian cho trang phục và trang bị quý ánh trăng.',image:base+art+'.png',status:'runtime',rarity:'Quý hiếm',stack:30,recipe:{cost,station,seconds,count}});
for(const [id,name,slot,defense,cost,station,stats={}]of [
 ['moon_sickle','Liềm Nguyệt','tool',0,{ingot:2,quartz:3,wood:2,linen_yarn:1},'forge'],
 ['linen_blouse','Áo lanh tay phồng','coat',3,{fine_linen:2,linen_yarn:2},'weaving_rack'],
 ['linen_skirt','Váy lanh xếp nếp','pants',2,{fine_linen:2,linen_yarn:1},'weaving_rack'],
 ['moonweave_coat','Áo Lụa Nguyệt','coat',7,{moon_silk:3,moon_ink:1,moon_thread:2},'weaving_rack',{warmth:.65}],
 ['moonweave_skirt','Váy Lụa Nguyệt','pants',5,{moon_silk:2,moon_thread:2,moon_ink:1},'weaving_rack',{warmth:.4}],
 ['moonweave_pants','Quần Lụa Nguyệt','pants',5,{moon_silk:2,moon_thread:2,moon_ink:1},'weaving_rack',{warmth:.4}],
 ['moonweave_boots','Ủng Chỉ Nguyệt','boots',3,{moon_silk:1,tanned_leather:2,moon_thread:2},'weaving_rack',{moveFactor:.04}],
 ['moonweave_circlet','Trán Nguyệt Bạc','hat',3,{moon_thread:2,moon_stone:3,moon_ink:1},'rune_bench',{maxHp:6}],
 ['moonweave_charm','Bùa Ấn Nguyệt','charm',1,{moon_ink:2,moon_stone:2,moon_thread:1},'rune_bench',{maxHp:10}]
])items.push({id,name,kind:slot==='tool'?'tool':'armor',group:id.startsWith('moonweave')?'Trang phục Ánh Trăng':'Trang phục và dụng cụ',description:id.startsWith('moonweave')?'Trang bị quý trắng bạc, viền vàng nhạt và hoa văn nguyệt; học sau khi ghi đủ ba chòm sao.':id==='moon_sickle'?'Liềm nhỏ cắt hoa và cỏ nguyệt, chừa rễ.':'Trang phục lanh mềm, khớp các tư thế và ô trang bị.',image:'/openworld-art/lunar-items/'+id+'.png',status:'runtime',rarity:id.startsWith('moon')?'Quý hiếm':'Phổ biến',slot,defense,attack:slot==='tool'?3:0,durability:id.startsWith('moon')?180:110,stats,recipe:{cost,station,seconds:id.startsWith('moonweave')?45:25,count:1}});
for(const e of items)if(['white_pear','moon_willow_sap','moon_thread','moon_silk','moon_ink','moon_vial','pear_essence'].includes(e.id))e.image='/openworld-art/lunar-items/'+e.id+'.png';
const ids=new Set(items.map(e=>e.id)),entries=[...catalog.entries.filter(e=>!ids.has(e.id)),...items],all=new Set(entries.map(e=>e.id));for(const e of items)for(const id of Object.keys(e.recipe?.cost??{}))if(!all.has(id))throw Error('Unknown lunar ingredient '+id);
catalog.entries=entries;await fs.writeFile(file,JSON.stringify(catalog,null,2)+'\n');await fs.writeFile('docs/art-map-upgrade/lunar-content.json',JSON.stringify(items,null,2)+'\n');console.log('Registered '+items.length+' lunar materials, recipes and equipment.');
