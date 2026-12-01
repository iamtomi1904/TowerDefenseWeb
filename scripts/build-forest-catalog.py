"""Authored design catalog. Values are game balance proposals, not real-world foraging advice."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
entries = []
def add(id, name, kind, group, description, art, **kw):
    row = dict(id=id, name=name, kind=kind, group=group, description=description, art=art,
               image=f'/openworld-art/v6/{id}.png', status='design', **kw)
    entries.append(row)
    return row
def recipe(cost, station, seconds=10, count=1):
    return dict(cost=cost, station=station, seconds=seconds, count=count)
# Two primary materials per source, with shared drops to model many-to-many provenance.
# source id | name | group | habitat | tool | artwork | material A (id/name/art/use) | material B
rows = [
('pine','Thông rừng','Cây thân gỗ','Đồi cao khô, rừng thông','Rìu','tall conical pine tree with tiered dark green needles',('wood','Khúc gỗ','three freshly chopped logs with golden cut end grain, no stump','Xây dựng, xẻ ván, làm cán'),('pine_resin','Nhựa thông','amber resin droplets on a bark chip','Keo, đuốc, chống ẩm')),
('oak','Sồi già','Cây thân gỗ','Rừng hỗn giao, đất sâu','Rìu','broad round oak tree with thick twisting trunk',('oak_bark','Vỏ sồi','thick rugged oak bark strips','Thuộc da, mái vách'),('acorn','Hạt sồi','brown acorns with textured caps','Cần ngâm, nấu; không ăn sống')),
('birch','Bạch dương','Cây thân gỗ','Sườn đồi mát','Rìu','slender white birch tree black bark marks and small yellow green leaves',('birch_bark','Vỏ bạch dương','white curled birch bark with black marks','Bùi nhùi, vỏ hộp'),('birch_twig','Cành bạch dương','thin pale birch twigs in a loose pile','Đan, bó củi')),
('bamboo','Bụi tre','Cây thân gỗ','Thung lũng ẩm','Dao / rìu','dense clump of jointed emerald bamboo stalks',('bamboo_pole','Thân tre','three long green bamboo poles with joints','Khung nhà, ống dẫn'),('bamboo_shoot','Măng rừng','fresh conical bamboo shoots in purple husks','Phải luộc, dùng nấu ăn')),
('palm','Cọ rừng','Cây thân gỗ','Bìa rừng ấm','Rìu','short palm tree with large fan shaped fronds',('palm_leaf','Lá cọ','two broad fan shaped palm fronds','Lợp mái, đan'),('palm_fiber','Xơ cọ','tangled golden coarse palm fibers','Dây, thảm')),
('rubber','Cây nhựa mủ','Cây thân gỗ','Rừng ẩm sâu','Dao cạo','tropical rubber tree with a shallow tapping cut, no collection bowl',('latex','Mủ cây','milky sap bead on a dark leaf','Keo dẻo, gioăng'),('rubber_seed','Hạt cây mủ','mottled oval rubber tree seeds','Trồng; không ăn')),
('willow','Liễu ven nước','Cây thân gỗ','Bờ suối','Rìu','willow tree with long cascading green branches',('willow_rod','Cành liễu','long flexible willow rods tied loosely','Đan giỏ, khung'),('willow_bark','Vỏ liễu','long narrow gray brown bark strips','Sợi, gia công')),
('maple','Phong đỏ','Cây thân gỗ','Đồi ôn hòa','Rìu','maple tree with bright orange red five lobed leaves',('maple_sap','Nhựa phong','golden sap droplet in a curled red leaf','Nấu cô thành siro'),('maple_seed','Hạt phong','paired winged maple helicopter seeds','Trồng cây')),
('cedar','Tuyết tùng','Cây thân gỗ','Dốc đá cao','Rìu đá trở lên','cedar tree with layered horizontal boughs and reddish trunk',('cedar_wood','Gỗ tuyết tùng','reddish fragrant cedar logs with fine grain','Cột chịu lực, rương'),('cedar_bark','Vỏ tuyết tùng','red brown fibrous cedar bark','Mái vách, bùi nhùi')),
('elm','Du rừng','Cây thân gỗ','Đồng bằng ven rừng','Rìu','elm tree with vase shaped crown and serrated green leaves',('elm_wood','Gỗ du','interlocked grain pale elm timber chunks','Cán, bánh xe'),('elm_bast','Xơ vỏ du','long cream colored bast fibers peeled from bark','Dây, vải thô')),
('fruit_tree','Táo rừng','Cây thân gỗ','Bìa rừng nhiều nắng','Tay / rìu','small wild apple tree bearing small red apples',('wild_apple','Táo rừng','three small mottled red wild apples','Ăn, sấy, nấu'),('apple_seed','Hạt táo','small shiny dark apple seeds','Trồng; không ăn')),
('chestnut','Dẻ rừng','Cây thân gỗ','Đồi đất tơi','Tay / rìu','chestnut tree with green spiny seed burrs',('chestnut','Hạt dẻ','brown chestnuts next to an opened spiny green burr','Rang, nghiền bột'),('chestnut_husk','Vỏ quả dẻ','split spiky chestnut husks without nuts','Ủ phân, chất đốt')),
('deadwood','Cây khô','Cây thân gỗ','Rừng thưa','Tay / rìu','standing dead leafless gray tree with broken boughs',('branch','Cành khô','bundle of dry irregular broken branches','Củi, cán công cụ'),('dry_bark','Vỏ cây khô','brittle curled dry brown tree bark flakes','Bùi nhùi, nhóm lửa')),
('fallen_log','Thân cây đổ','Cây thân gỗ','Rừng già ẩm','Rìu','large fallen mossy tree trunk with snapped end and small shelf fungus',('rotten_wood','Gỗ mục','soft decayed dark wood chunks with moss flecks','Ủ phân, chất đốt yếu'),('wood_grub','Ấu trùng gỗ','three curled cream colored wood grubs','Mồi câu; cần nấu nếu ăn')),
('vine_tree','Cây dây leo','Cây thân gỗ','Rừng rậm','Dao','small jungle tree wrapped in thick hanging vines',('vine','Dây leo','coiled green jungle vines with a few leaves','Buộc, dây thừng'),('broad_leaf','Lá rừng bản rộng','two glossy broad green leaves','Gói thức ăn, mái tạm')),
('grass','Cỏ sợi','Cỏ & cây thấp','Bãi cỏ nhiều nắng','Tay / liềm','dense tuft of long fibrous grass',('fiber','Sợi thực vật','loose pale green plant fiber strands','Bện dây, dệt'),('grass_seed','Hạt cỏ','tiny tan grass seeds with husks','Trồng, mồi')),
('reed','Sậy','Cỏ & cây thấp','Đầm ven suối','Liềm','tall reeds with feathery beige seed plumes',('reed_stem','Thân sậy','hollow tan reed stems cut at an angle','Đan, mái'),('reed_fluff','Bông sậy','fluffy cream reed seed heads','Nhồi nệm, bùi nhùi')),
('cattail','Cỏ nến','Cỏ & cây thấp','Ao nông','Dao / xẻng','cattail clump with dark brown sausage shaped heads',('cattail_root','Củ cỏ nến','knobby pale rhizomes with thin roots','Rửa, nấu lấy tinh bột'),('cattail_leaf','Lá cỏ nến','long ribbon shaped cattail leaves','Đan chiếu, vách')),
('flax','Lanh rừng','Cỏ & cây thấp','Đồng cỏ mát','Liềm','wild flax plant with delicate blue flowers',('flax_stem','Thân lanh','straight golden flax stems with blue flower remnants','Ngâm, tước lấy sợi'),('flax_seed','Hạt lanh','small flat glossy brown flax seeds','Ép dầu, chế biến')),
('hemp','Gai sợi','Cỏ & cây thấp','Đất giàu mùn','Liềm','fibrous nettle like ramie plant with broad serrated leaves',('ramie_stem','Thân gai','stiff green ramie stems with peeling fiber','Tước, dệt vải'),('ramie_leaf','Lá gai','deep green crinkled serrated ramie leaves','Nhuộm, chế biến')),
('fern','Dương xỉ','Cỏ & cây thấp','Tán rừng ẩm','Dao','lush arching fern with curled young fronds',('fern_frond','Lá dương xỉ','feathery green fern fronds','Lót nền, ủ phân; không ăn'),('fern_spore','Bào tử dương xỉ','brown spore dust beside underside of fern leaf','Nhân giống, thuốc nhuộm')),
('moss','Rêu đệm','Cỏ & cây thấp','Đá ẩm, thân cây râm','Tay','soft rounded cushion of vivid green moss on a small rock',('moss','Rêu tươi','fresh velvety green moss clump','Lót, giữ ẩm'),('humus','Mùn rừng','crumbly dark forest humus with leaf fragments','Đất trồng, phân')),
('water_grass','Rong suối','Cỏ & cây thấp','Suối chảy chậm','Tay / dao','flowing freshwater aquatic plants with long waving green ribbons',('algae','Rong tươi','wet dark green freshwater algae strands','Phải sơ chế, phân bón'),('aquatic_fiber','Sợi rong','long glossy olive aquatic fibers','Dây mềm, lọc thô')),
('berry','Bụi quả mọng','Bụi & dây leo','Bìa rừng','Tay','compact berry shrub covered with small purple berries',('berry','Quả mọng tím','cluster of purple berries with green leaves','Ăn, nấu mứt'),('berry_seed','Hạt quả mọng','tiny dark purple berry seeds beside a berry half','Trồng, ép dầu')),
('rose','Tầm xuân','Bụi & dây leo','Đồi nhiều nắng','Dao','wild rose shrub with pale pink blooms and orange rose hips',('rosehip','Quả tầm xuân','bright orange red rose hips','Sấy, nấu trà'),('thorn','Gai cứng','curved woody brown thorns','Bẫy, kim thô')),
('rattan','Mây rừng','Bụi & dây leo','Rừng nhiệt ẩm','Dao','climbing rattan palm with long thorny canes',('rattan','Song mây','coiled pale yellow rattan cane','Đan, khung'),('rattan_skin','Vỏ mây','long smooth glossy rattan peel strips','Dây buộc, dệt')),
('cotton','Bông dại','Bụi & dây leo','Khoảng rừng khô','Tay','small wild cotton bush with open fluffy white bolls',('cotton','Bông thô','fluffy white raw cotton bolls','Kéo sợi, nhồi'),('cotton_seed','Hạt bông','dark cotton seeds with white lint','Trồng, ép dầu; không ăn')),
('mint','Bạc hà rừng','Bụi & dây leo','Bờ suối nhiều sáng','Tay / dao','wild mint clump with textured green leaves and tiny lilac flowers',('mint_leaf','Lá bạc hà','fresh mint sprigs with serrated leaves','Nấu trà, gia vị'),('mint_seed','Hạt bạc hà','tiny black mint seeds in a dry flower head','Trồng')),
('cap_mushroom','Nấm mũ nâu','Nấm','Gỗ mục, sau mưa','Dao','cluster of edible game-design brown capped mushrooms, not red fly agaric',('food','Nấm mũ nâu','three harvested brown capped mushrooms with pale stems','Nấu ăn, sấy'),('mushroom_spore','Bào tử nấm nâu','brown spore print on a small bark square','Trồng nấm')),
('oyster_mushroom','Nấm sò rừng','Nấm','Thân gỗ ẩm','Dao','cream oyster mushrooms growing in a fan cluster on bark',('oyster','Nấm sò','harvested cream fan shaped oyster mushrooms','Nấu, sấy'),('oyster_spawn','Tơ nấm sò','white branching fungal mycelium on a wood chip','Trồng nấm')),
('glow_mushroom','Nấm đom đóm','Nấm','Hang ẩm tối','Dao','fantasy small cyan glowing mushrooms on a dark rock',('glow_cap','Mũ nấm phát sáng','three soft cyan luminous mushroom caps','Đèn sinh học; không ăn'),('glow_spore','Bào tử phát sáng','small pile of turquoise glowing spore grains','Sơn sáng, nhân giống')),
('shelf_fungus','Nấm tai gỗ','Nấm','Gốc cây già','Dao','brown striped shelf fungi layered on a short bark fragment',('shelf_fungus','Tai nấm gỗ','tough striped brown bracket mushroom pieces','Bùi nhùi; không ăn'),('fungal_fiber','Sợi nấm','cream felt like fungal fibers','Vật liệu mềm, giấy')),
('boulder','Đá cuội lớn','Khoáng sản','Sườn đồi, lòng suối cạn','Cuốc / búa','large rounded granite boulder with moss flecks',('stone','Đá vụn','pile of irregular gray stone chunks, not a standing boulder','Móng nhà, công cụ'),('gravel','Sỏi','small rounded river gravel pebbles','Lọc nước, nền')),
('flint','Đá lửa','Khoáng sản','Đồi đá vôi','Búa đá','dark flint nodule with a sharp broken glassy face',('flint','Mảnh đá lửa','sharp dark gray flint flakes with pale rind','Lưỡi dao, đánh lửa'),('flint_core','Lõi đá lửa','rounded dark flint core with fresh strike scars','Gia công lưỡi')),
('quartz','Thạch anh','Khoáng sản','Mạch đá trên đồi','Cuốc đá','white quartz crystal vein in rough gray rock',('quartz','Tinh thể thạch anh','cluster of clear white pointed quartz crystals','Thủy tinh, quang học'),('quartz_sand','Cát thạch anh','fine pale white quartz sand pile','Luyện thủy tinh')),
('iron','Mạch sắt','Khoáng sản','Đồi đá, cửa hang','Cuốc đá trở lên','rough iron ore vein with rusty red and dark metallic inclusions',('ore','Quặng sắt','rough rust brown iron ore chunks','Luyện sắt'),('iron_sand','Cát sắt','pile of dark magnetic black iron sand','Tuyển quặng, luyện')),
('copper','Mạch đồng','Khoáng sản','Sườn đồi khô','Cuốc đá trở lên','copper ore rock with turquoise green malachite streaks',('copper_ore','Quặng đồng','green turquoise copper ore chunks','Luyện đồng'),('malachite','Đá khổng tước','banded green malachite mineral pieces','Màu xanh, trang trí')),
('tin','Mạch thiếc','Khoáng sản','Khe đá gần suối','Cuốc đá trở lên','tin ore vein with dark brown cassiterite crystals in pale rock',('tin_ore','Quặng thiếc','brown black cassiterite ore chunks','Luyện thiếc'),('heavy_sand','Cát khoáng nặng','mixed dark brown heavy mineral sand','Tuyển quặng')),
('coal','Vỉa than','Khoáng sản','Vách hang khô','Cuốc đá','coal seam of jagged shiny black rocks',('coal','Than đá','jagged black coal lumps','Nhiên liệu lò'),('coal_dust','Bụi than','fine matte black coal dust pile','Màu, nhiên liệu ép')),
('clay_bank','Bờ đất sét','Khoáng sản','Bờ sông thấp','Xẻng','red brown moist clay deposit cut into a small river bank',('clay','Đất sét','moist reddish clay lumps with finger marks','Đồ gốm, gạch'),('ochre','Đất son','warm red ochre mineral powder mound','Màu đỏ, vữa')),
('sand_bank','Bãi cát','Khoáng sản','Khúc cong sông','Xẻng','small natural mound of golden river sand with a few stones',('sand','Cát sông','pile of pale golden river sand','Vữa, lọc thô'),('fine_grit','Hạt mài','small angular cream gritty mineral grains','Mài, đánh bóng')),
('limestone','Đá vôi','Khoáng sản','Đồi đá trắng','Cuốc','chalky white limestone outcrop with small cracks',('limestone','Đá vôi thô','chalky cream limestone chunks','Nung vôi'),('chalk','Phấn đá','white chalky mineral sticks and powder','Đánh dấu, bản vẽ')),
('granite','Đá hoa cương','Khoáng sản','Đỉnh đồi cứng','Cuốc sắt','angular speckled pink gray granite outcrop',('granite','Khối granite','pink and gray speckled rough granite blocks','Móng, cối'),('mica','Vảy mica','thin translucent silver golden mica flakes','Cách nhiệt, trang trí')),
('salt','Mỏ muối lộ thiên','Khoáng sản','Hang khô hiếm','Cuốc','white and pale pink rock salt crystal outcrop',('rock_salt','Muối mỏ','translucent pale pink rock salt crystals','Tinh lọc, bảo quản'),('salt_clay','Đất nhiễm muối','crusty pale saline clay clod','Tách muối; không trồng')),
('sulfur','Mạch lưu huỳnh','Khoáng sản','Khe đá nóng xa trại','Cuốc sắt','yellow sulfur crystals in dark volcanic stone',('sulfur','Lưu huỳnh thô','bright yellow brittle sulfur crystals','Gia công; không ăn'),('volcanic_ash','Tro khoáng','soft gray volcanic mineral ash mound','Gốm, vữa')),
('peat','Bãi than bùn','Khoáng sản','Đầm lầy','Xẻng','dark brown peat bog turf cross section with roots',('peat','Than bùn ướt','dark fibrous wet peat bricks with roots','Phơi làm nhiên liệu'),('bog_wood','Gỗ ngâm bùn','dark waterlogged bogwood chunks','Sấy, chạm khắc')),
('obsidian','Đá núi lửa','Khoáng sản','Gò đá đen hiếm','Búa / cuốc sắt','black volcanic obsidian outcrop with purple glassy broken faces',('obsidian','Mảnh obsidian','razor sharp black volcanic glass shards with purple glints','Lưỡi sắc, dễ vỡ'),('pumice','Đá bọt','light porous gray pumice stones','Mài, lọc')),
('spring','Mạch nước','Nước & đất','Chân đồi, khe đá','Tương tác / vật chứa đã chế','small clear spring emerging between mossy stones',('spring_water','Nước nguồn thô','clear water puddle and water droplets without a bottle','Đun trước khi uống'),('wet_sediment','Trầm tích ướt','wet dark sand sediment with tiny pebbles','Lọc, tuyển khoáng')),
('rain','Vũng nước mưa','Nước & đất','Trũng đất sau mưa','Vật chứa đã chế','shallow rainwater puddle with rain ripples among small leaves',('rain_water','Nước mưa thô','pale blue rain droplets splashing into a shallow puddle, no container','Lọc, đun'),('leaf_litter','Lá mục','pile of damp fallen brown and golden leaves','Ủ phân, phủ đất')),
('stream','Suối rừng','Nước & đất','Thung lũng','Tương tác / sàng / xẻng','small flowing forest stream over rounded stones',('stream_water','Nước suối thô','small flowing blue water splash over a pebble, no container','Lọc, đun trước khi uống'),('river_shell','Vỏ nhuyễn thể suối','small empty freshwater clam shells cream and brown','Nung vôi, trang trí')),
]
for i,(sid,name,group,habitat,tool,art,a,b) in enumerate(rows):
    hit = 5 if group in ['Cây thân gỗ','Khoáng sản'] else 1
    drops = [dict(id=a[0], min=2 if hit==5 else 1, max=4 if hit==5 else 3),dict(id=b[0], min=1, max=2)]
    if group == 'Cây thân gỗ' and a[0] != 'wood': drops.append(dict(id='wood',min=2,max=4))
    if group == 'Khoáng sản' and a[0] != 'stone': drops.append(dict(id='stone',min=1,max=2))
    regrowth = ('5–8 ngày khi giữ gốc và đủ ẩm; cây khô không tự hồi' if group=='Cây thân gỗ' else 'Không tự hồi; tìm mạch mới khi khám phá' if group=='Khoáng sản' else 'Nguồn phụ thuộc mưa/mùa; nguồn suối chảy liên tục' if group=='Nước & đất' else '2–3 ngày khi còn gốc, hạt hoặc tơ nấm và đủ ẩm')
    description = (name+' là nguồn tại '+habitat.lower()+'. Nước cần vật chứa đã chế để thu, hoặc uống tạm bằng tay. Đào/sàng phụ phẩm tạo vật phẩm rơi.' if group=='Nước & đất' else name+' là nguồn TNTN tại '+habitat.lower()+'. Khai thác tạo vật phẩm rơi, cần nhặt để đưa vào túi.')
    add('nature_'+sid,name,'terrain' if group=='Nước & đất' else 'nature',group,description,art,habitat=habitat,tool=tool,hits=hit,drops=drops,respawn=regrowth,rarity='Hiếm' if sid in ['obsidian','sulfur','salt','granite'] else 'Phổ biến')
    for rid,rname,rart,use in [a,b]:
        tag = 'Cần chế biến' if any(x in use.lower() for x in ['nấu','luộc','rang','đun','ngâm']) else 'Ăn được' if use.startswith('Ăn') else 'Nguyên liệu chế tạo'
        if use.startswith('Ăn'): tag='Ăn được'
        if any(term in use.lower() for term in ['rang','nấu trà','cần nấu','luộc']): tag='Cần chế biến'
        if 'không ăn' in use and 'không ăn sống' not in use: tag='Không ăn được'
        if 'nước' in rname.lower(): tag='Nước thô · phải xử lý'
        add(rid,rname,'raw',tag,(f'{rname}: {use}. Trạm sát nguồn hoặc bể cố định dùng nước tại chỗ; mang nước đi cần vật chứa đã chế. Không nhặt nước như gỗ hoặc đá.' if 'Nước' in rname else f'{rname}: {use}. Nhặt vật phẩm rơi sau khi khai thác, không tự cộng vào túi.'),rart,uses=use,stack=50 if 'Nước' not in rname else 1)
# Reverse sources are derived, never maintained independently.
for raw in [x for x in entries if x['kind']=='raw']:
    raw['sources']=[x['id'] for x in entries if x['kind'] in ['nature','terrain'] and any(d['id']==raw['id'] for d in x['drops'])]
    raw['finding']='; '.join(x['name']+' tại '+x['habitat'].lower()+' (dùng '+x['tool'].lower()+')' for x in entries if x['id'] in raw['sources'])
processed = [
('plank','Ván gỗ','Xây dựng','two sawn pale timber planks',{'wood':2},'workbench',8,2),
('beam','Dầm gỗ','Xây dựng','heavy square hewn timber beam',{'wood':4},'workbench',15,1),
('peg','Chốt gỗ','Linh kiện','five tapered wooden joinery pegs',{'branch':2},'workbench',8,4),
('cord','Dây bện','Sợi & vải','small coil of braided green plant cord',{'fiber':3},'workbench',6,1),
('rope','Dây thừng','Sợi & vải','thick tan rope coil',{'cord':3,'vine':2},'workbench',12,1),
('thatch','Tấm lá lợp','Xây dựng','rectangular overlapping green palm leaf thatch panel',{'palm_leaf':4,'cord':1},'workbench',12,1),
('reed_mat','Chiếu sậy','Sợi & vải','rolled woven tan reed mat',{'reed_stem':6,'cord':1},'weaving_rack',15,1),
('charcoal','Than củi','Nhiên liệu','charred wooden charcoal sticks with black cracked surfaces',{'wood':2},'campfire',20,2),
('tinder','Bùi nhùi','Nhiên liệu','fluffy bundle of dry bark and reed fibers',{'dry_bark':2,'reed_fluff':1},'workbench',5,3),
('resin_glue','Keo nhựa cây','Chất kết dính','sticky amber resin glue lump on a wooden spatula',{'pine_resin':3,'charcoal':1},'campfire',15,1),
('plant_glue','Keo tinh bột','Chất kết dính','pale sticky starch paste on a broad green leaf',{'cattail_root':3,'clean_water':1},'clay_stove',15,1),
('flax_fiber','Sợi lanh đã tước','Sợi & vải','combed golden flax fiber hank',{'flax_stem':4,'stream_water':1},'soaking_vat',30,2),
('ramie_fiber','Sợi gai đã tước','Sợi & vải','long white combed ramie fiber strands',{'ramie_stem':4},'workbench',15,2),
('cotton_yarn','Chỉ bông','Sợi & vải','spindle wound with white cotton yarn',{'cotton':3},'weaving_rack',15,1),
('linen_yarn','Chỉ lanh','Sợi & vải','spindle of beige linen thread',{'flax_fiber':3},'weaving_rack',15,1),
('rough_cloth','Vải thô','Sợi & vải','folded coarse beige woven fabric',{'ramie_fiber':2,'linen_yarn':1},'weaving_rack',20,1),
('cotton_cloth','Vải bông','Sợi & vải','folded soft off white cotton fabric',{'cotton_yarn':3},'weaving_rack',20,1),
('felt','Tấm nỉ nấm','Sợi & vải','soft cream fungal felt sheet rolled at edge',{'fungal_fiber':4,'clean_water':1},'soaking_vat',20,1),
('bark_sheet','Tấm vỏ ép','Xây dựng','flat pressed bark panel with rough brown fibers',{'oak_bark':3,'resin_glue':1},'workbench',15,1),
('paper','Giấy sợi thô','Linh kiện','stack of rough handmade cream paper sheets',{'fungal_fiber':2,'elm_bast':2,'clean_water':1},'soaking_vat',20,3),
('ink','Mực than','Linh kiện','black ink paste on a small white mineral slab',{'coal_dust':1,'plant_glue':1},'grinding_stone',8,2),
('clay_blank','Phôi đất sét','Đồ gốm','unfired red clay cylindrical vessel blank without glaze',{'clay':3,'sand':1},'pottery_bench',12,1),
('brick','Gạch nung','Xây dựng','two red fired clay bricks',{'clay':3,'charcoal':1},'kiln',30,2),
('lime','Vôi sống','Xây dựng','chalk white quicklime mineral chunks',{'limestone':3,'charcoal':2},'kiln',30,1),
('mortar','Vữa vôi','Xây dựng','mound of wet gray lime mortar on a trowel shaped flat stone',{'lime':1,'sand':3,'clean_water':1},'workbench',12,3),
('dressed_stone','Đá đẽo','Xây dựng','two roughly squared gray building stones',{'stone':3,'fine_grit':1},'stone_bench',20,2),
('ingot','Thỏi sắt','Kim loại','rough dark silver iron ingot with hammer marks',{'ore':2,'charcoal':1},'forge',30,1),
('copper_ingot','Thỏi đồng','Kim loại','warm reddish copper ingot',{'copper_ore':3,'charcoal':1},'forge',25,1),
('tin_ingot','Thỏi thiếc','Kim loại','small dull silver tin ingot',{'tin_ore':3,'charcoal':1},'forge',25,1),
('bronze_ingot','Thỏi đồng thiếc','Kim loại','golden brown bronze ingot',{'copper_ingot':3,'tin_ingot':1,'charcoal':1},'forge',30,3),
('nails','Đinh sắt','Linh kiện','pile of rough square shank iron nails',{'ingot':1},'forge',15,8),
('iron_plate','Tấm sắt','Linh kiện','small hammered dark iron plate',{'ingot':2,'charcoal':1},'forge',20,1),
('iron_wire','Dây sắt','Linh kiện','coil of thin dark iron wire',{'ingot':1},'forge',20,2),
('blade_blank','Phôi lưỡi sắt','Linh kiện','unfinished unsharpened iron blade blank with tang',{'ingot':2,'charcoal':1},'forge',20,1),
('tool_handle','Cán gỗ','Linh kiện','smooth carved hardwood tool handle',{'elm_wood':1},'workbench',10,2),
('stone_blade','Lưỡi đá','Linh kiện','knapped gray flint blade without a handle',{'flint':2,'fine_grit':1},'stone_bench',12,1),
('stone_head','Đầu công cụ đá','Linh kiện','shaped grooved gray stone axe head without handle',{'stone':3,'fine_grit':1},'stone_bench',15,1),
('clean_water','Nước đã đun','Ăn uống','clear steaming water droplets, no vessel or bottle',{'spring_water':1,'charcoal':1},'clay_stove',20,1),
('dry_mushroom','Nấm khô','Ăn uống','string of dried brown mushroom slices',{'food':3},'drying_rack',30,2),
('cooked_mushroom','Nấm nướng','Ăn uống','roasted brown mushrooms on a wooden skewer',{'food':2},'campfire',12,1),
('fruit_jerky','Táo sấy','Ăn uống','pile of dried apple rings',{'wild_apple':3},'drying_rack',30,2),
('berry_jam','Mứt quả mọng','Ăn uống','thick purple berry jam dollop on a leaf, no jar',{'berry':4,'maple_syrup':1},'clay_stove',20,2),
('chestnut_flour','Bột hạt dẻ','Ăn uống','pale golden chestnut flour mound beside a chestnut',{'chestnut':4},'grinding_stone',15,2),
('plant_oil','Dầu hạt','Chế biến','golden plant oil droplets on a leaf without bottle',{'flax_seed':4},'seed_press',20,1),
('maple_syrup','Siro phong','Ăn uống','thick amber maple syrup drop beside red maple leaf',{'maple_sap':4},'clay_stove',25,1),
('refined_salt','Muối tinh','Ăn uống','pile of clean white coarse salt crystals',{'rock_salt':2,'clean_water':1},'clay_stove',20,1),
('red_pigment','Bột màu đỏ','Thuốc nhuộm','vivid red ochre pigment powder pile',{'ochre':2},'grinding_stone',8,2),
('green_pigment','Bột màu xanh','Thuốc nhuộm','deep green malachite pigment powder pile',{'malachite':2},'grinding_stone',8,2),
('glass','Thủy tinh thô','Thủy tinh','irregular clear pale aqua glass chunks',{'quartz_sand':4,'volcanic_ash':1,'lime':1,'charcoal':3},'glass_furnace',45,1),
('glass_bottle','Bình thủy tinh','Thủy tinh','empty handmade clear glass bottle with narrow neck and simple bark stopper, no water',{'glass':2,'dry_bark':1},'glass_bench',30,1),
]
for id,name,group,art,cost,station,seconds,count in processed:
    add(id,name,'processed',group,f'{name} phải được gia công tại đúng trạm; không rơi trực tiếp từ TNTN.',art,recipe=recipe(cost,station,seconds,count),stack=20)
tools = [
('wood_axe','Rìu gỗ','Rìu','wooden wedge axe head tied to a wooden handle with plant fiber',{'branch':3,'fiber':2},'workbench',6,40,2),
('wood_sword','Kiếm gỗ','Kiếm','primitive carved wooden sword with short simple guard',{'branch':4,'cord':1},'workbench',9,55,1),
('rough_axe','Rìu đá','Rìu','knapped gray stone axe tied to wooden handle with cord',{'wood':2,'stone':3,'cord':1},'workbench',10,100,3),
('stone_pick','Cuốc đá','Cuốc','double pointed stone pickaxe lashed to wooden handle',{'wood':2,'stone':6,'cord':2},'workbench',7,90,3),
('stone_knife','Dao đá','Dao','short sharp flint knife with wrapped bark handle',{'stone_blade':1,'branch':1,'cord':1},'workbench',8,60,2),
('wood_spear','Lao gỗ','Lao','long sharpened wooden hunting spear with charred tip',{'beam':1,'cord':1},'workbench',11,70,1),
('stone_spear','Lao đá','Lao','long wood spear with pointed flint tip and fiber lashing',{'stone_blade':1,'tool_handle':2,'cord':2},'workbench',16,85,1),
('sword','Kiếm đá','Kiếm','primitive short sword of chipped gray stone with wooden grip',{'wood':3,'stone':5,'resin_glue':1},'workbench',26,120,1),
('wood_club','Chùy gỗ','Chùy','heavy knotted hardwood club with wrapped grip',{'wood':3,'cord':1},'workbench',12,100,1),
('stone_hammer','Búa đá','Búa','round stone mallet lashed to short wooden handle',{'stone_head':1,'tool_handle':1,'cord':1},'workbench',10,110,2),
('wood_shovel','Xẻng gỗ','Xẻng','broad carved wooden spade with long handle',{'plank':2,'tool_handle':1,'peg':2},'workbench',4,55,2),
('stone_sickle','Liềm đá','Liềm','curved wooden sickle inset with sharp flint teeth',{'stone_blade':2,'tool_handle':1,'resin_glue':1},'workbench',6,70,3),
('wood_bow','Cung gỗ','Cung','simple curved elm wood hunting bow with plant fiber string',{'elm_wood':3,'rope':1,'resin_glue':1},'workbench',14,90,1),
('stone_arrow','Mũi tên đá','Đạn','five wooden arrows with flint tips and leaf fletching',{'branch':3,'flint':2,'fiber':2},'workbench',8,1,1),
('wood_shield','Khiên gỗ','Khiên','round primitive wooden shield with fiber straps and central wood boss',{'plank':4,'rope':1,'peg':4},'workbench',0,120,1),
('good_axe','Rìu sắt','Rìu','simple forged dark iron axe with wooden handle',{'wood':3,'ingot':2,'cord':1},'forge',20,160,5),
('iron_pick','Cuốc sắt','Cuốc','forged iron pickaxe with long ash wood handle',{'ingot':3,'wood':2,'charcoal':1,'cord':1},'forge',12,180,5),
('iron_knife','Dao sắt','Dao','simple iron utility knife with dark wooden handle',{'blade_blank':1,'tool_handle':1,'cord':1},'forge',15,140,4),
('iron_shovel','Xẻng sắt','Xẻng','dark iron shovel blade on a wooden shaft',{'iron_plate':1,'tool_handle':2,'nails':2},'forge',8,160,4),
('bronze_sword','Kiếm đồng thiếc','Kiếm','short bronze leaf shaped sword with fiber wrapped hilt',{'bronze_ingot':3,'tool_handle':1,'cord':1},'forge',32,150,1),
]
for id,name,group,art,cost,station,attack,durability,power in tools:
    add(id,name,'tool',group,f'{name}: công {attack}, bền {durability}. Công cụ đúng loại giảm số đòn khai thác; hết bền vẫn giữ vật phẩm hư.',art,recipe=recipe(cost,station,15,5 if id=='stone_arrow' else 1),attack=attack,durability=durability,power=power,slot='weapon')
sets=[('leaf','Lá đan','green overlapping woven broad leaves','workbench',{'palm_leaf':3,'cord':1},1,40),('bark','Vỏ cây','brown layered bark panels tied with fiber','workbench',{'oak_bark':3,'cord':1},2,80),('cloth','Vải thô','beige coarse woven linen fabric','weaving_rack',{'rough_cloth':2,'linen_yarn':1},2,100),('padded','Vải đệm','quilted tan cotton fabric with cream fungal felt padding','weaving_rack',{'cotton_cloth':2,'felt':1,'cotton_yarn':1},3,140)]
slots=[('hat','Nón','simple brimmed cap',1),('coat','Áo','sleeveless tunic vest',2),('pants','Quần','loose primitive trousers',1),('boots','Giày','pair of ankle shoes',1)]
for setid,setname,material,station,cost,defense,durability in sets:
    for slot,label,shape,mult in slots:
        add(f'{setid}_{slot}',f'{label} {setname.lower()}','armor',label,f'Đồ mặc ô {label.lower()}; giáp {defense*mult}, bền {durability}. Từng món có độ bền riêng, không được tặng khi tạo nhân vật.',f'{shape} made of {material}, standalone garment no body or mannequin',recipe=recipe({k:v*mult for k,v in cost.items()},station,20),slot=slot,defense=defense*mult,durability=durability)
houses=[('hut','Chòi lá',1,18,14,{'wood':12,'stone':6,'fiber':8,'cord':2},'a primitive broad palm thatch hut with woven leaf walls, timber posts, raised dirt foundation, wide open doorway, no glass windows','Nền đất cao, hai khu: ngủ và thao tác; 1 cửa trước, sân lửa ngoài nhà; chừa lối đi rộng 2 ô.'),('cabin','Nhà gỗ',2,26,20,{'wood':24,'stone':16,'plank':12,'cord':6},'a simple log cabin with split wooden shingle roof, stone footings, wooden shutter windows without glass, open front door','Ba khu: ngủ, kho, xưởng; bếp đất có ống thoát khói; cửa chính và cửa sau; 2 lối đi độc lập.'),('stone_house','Nhà đá thô',3,34,26,{'wood':20,'stone':60,'plank':20,'ingot':8,'clay':12},'a rough fieldstone cottage with heavy timber beams, hand made clay tile roof, wooden shutters without glass and broad open door','Bốn khu: sảnh, ngủ, kho, xưởng; vùng rèn lát đá tách giường; không xây lò sát vật liệu dễ cháy.')]
for id,name,tier,w,d,cost,art,layout in houses:
    add('house_'+id,name,'house','Nhà map đầu',layout,art,recipe=recipe(cost,'construction',60*tier),tier=tier,width=w,depth=d,blueprint={'id':'plan_'+id,'cost':({'plank':1,'charcoal':1,'cord':1} if tier==1 else {'plank':3,'charcoal':2,'cord':2} if tier==2 else {'plank':3,'charcoal':2,'ingot':1}),'station':'forge' if tier==3 else 'workbench','prerequisite':None if tier==1 else 'house_'+houses[tier-2][0]},rooms=['Ngủ','Thao tác'] if tier==1 else ['Ngủ','Kho','Xưởng'] if tier==2 else ['Sảnh','Ngủ','Kho','Xưởng'],entry='Một bản đồ nội thất riêng; lưu tọa độ, đồ đạc và cửa ra. Mở rộng cấp nhà giữ nguyên ID và vị trí đồ hợp lệ.')
furniture=[
('workbench','Bàn thao tác','a rough timber woodworking workbench with simple stone tools and timber pegs',{'wood':6,'stone':2},'construction','2 × 1','Chế công cụ đầu tiên, bện dây, xẻ ván, bản vẽ'),
('campfire','Lửa trại','a ring of rough stones around burning split logs',{'wood':4,'stone':2},'construction','1 × 1','Nướng nấm, đốt than; đặt ngoài nhà hoặc nền chịu nhiệt'),
('bed','Giường rơm','a low rough wooden bed frame with straw mattress and rolled leaf pillow',{'wood':4,'fiber':6,'cord':1},'workbench','2 × 1','Nghỉ; tăng tốc hồi thể lực'),
('chest','Rương gỗ','a primitive plank storage chest with rope hinges, no metal hardware',{'wood':4,'plank':2,'cord':1},'workbench','1 × 1','Kho 20 ô, gộp chồng nguyên liệu'),
('weaving_rack','Khung dệt','a primitive wooden loom with beige cloth and hanging fiber spindles',{'branch':8,'cord':4,'peg':4},'workbench','2 × 1','Kéo sợi, dệt vải, may đồ mặc'),
('drying_rack','Giàn phơi','a simple wooden A frame drying rack with hanging mushroom slices and grass bundles',{'branch':6,'cord':3},'workbench','2 × 1','Sấy nấm, táo; hiệu suất giảm khi mưa'),
('clay_stove','Bếp đất','a primitive earthen clay stove with wood fire and a simple clay cooking bowl, no glass',{'clay':10,'stone':4,'wood':2},'workbench','1 × 1','Đun nước, nấu thực phẩm, siro; có bầu đất nung cố định'),
('pottery_bench','Bàn làm gốm','a low wooden pottery table with wet clay lumps and a hand formed clay vessel',{'plank':4,'clay':6,'stone':2},'workbench','2 × 1','Tạo phôi đất sét trước khi nung'),
('kiln','Lò nung đất','a small dome shaped red clay kiln with a glowing lower fire mouth',{'clay':20,'stone':10,'charcoal':4},'workbench','2 × 2','Nung gạch, phôi gốm, vôi; phải đặt ngoài nhà'),
('forge','Lò rèn thô sơ','a primitive rough stone and red clay bloomery forge with small leather free wooden bellows',{'wood':8,'stone':16,'clay':8},'workbench','2 × 2','Luyện thỏi, rèn công cụ; cần học bản vẽ lò'),
('grinding_stone','Cối nghiền đá','a rough gray stone mortar with heavy stone pestle and a few chestnuts',{'granite':4,'stone':4},'stone_bench','1 × 1','Nghiền bột, màu, mực; không cần kim loại'),
('soaking_vat','Bể ngâm sợi','a shallow rough clay lined wooden fiber soaking vat with reed bundles',{'plank':6,'clay':8,'cord':2},'workbench','2 × 1','Ngâm lanh, giấy, nỉ; dùng nguồn nước gần nhà'),
('stone_bench','Bàn ghè đá','a heavy flat stone slab on short timber legs with flint flakes and stone hammer',{'stone':6,'wood':4},'workbench','2 × 1','Ghè lưỡi, đẽo đầu cuốc, đá xây dựng'),
('seed_press','Bàn ép hạt','a primitive wooden screwless wedge seed press with a shallow carved oil channel',{'beam':3,'plank':4,'peg':6},'workbench','2 × 1','Ép dầu từ hạt; phần bã làm phân'),
('wall_shelf','Kệ gỗ','a simple three tier rough wooden wall shelf with empty woven baskets',{'plank':4,'peg':4,'cord':1},'workbench','2 × 1','Trang trí và kho 8 ô; gắn sát tường, không chặn cửa'),
]
for id,name,art,cost,station,size,use in furniture:
    add('furn_'+id,name,'furniture','Nội thất map đầu',use,art,recipe=recipe(cost,station,25),stationId=id,footprint=size,placement='Ngoài nhà, nền chịu nhiệt' if id in ['campfire','kiln','forge'] else 'Trong nhà; giữ lối cửa tối thiểu 2 ô')
# Glass is intentionally a later tier, never a starting inventory item.
stations={
 'construction':'Khu xây dựng', 'workbench':'Bàn thao tác','campfire':'Lửa trại','weaving_rack':'Khung dệt','clay_stove':'Bếp đất','soaking_vat':'Bể ngâm sợi','pottery_bench':'Bàn làm gốm','kiln':'Lò nung đất','stone_bench':'Bàn ghè đá','forge':'Lò rèn thô sơ','grinding_stone':'Cối nghiền đá','drying_rack':'Giàn phơi','seed_press':'Bàn ép hạt','glass_furnace':'Lò thủy tinh (giai đoạn sau map đầu)','glass_bench':'Bàn tạo hình thủy tinh (giai đoạn sau map đầu)'}
exec((ROOT/'scripts/forest-ecology.py').read_text(encoding='utf-8'))
exec((ROOT/'scripts/forest-wildlife.py').read_text(encoding='utf-8'))
payload={'version':1,'title':'Tài nguyên thiên nhiên · Rừng Khởi Nguyên','note':'Dữ liệu thiết kế và cân bằng game; không phải hướng dẫn nhận dạng thực phẩm ngoài đời. Các mục có nhãn thiết kế chưa đồng nghĩa đã xuất hiện trong bản chơi.', 'stations':stations,'entries':entries}
payload['art']={'expected':len(entries),'ready':sum((ROOT/'public'/e['image'].lstrip('/')).exists() for e in entries),'missing':[e['id'] for e in entries if not (ROOT/'public'/e['image'].lstrip('/')).exists()]}
out=ROOT/'public/forest-catalog.json';out.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
style='Use case: stylized-concept. Asset type: unique game codex and inventory illustration. Bright cozy isometric forest survival game, polished hand-painted pixel art, crisp chunky silhouette, natural colors, upper-left soft light, readable at 64px. Single centered isolated subject fills 78 percent of square canvas. Transparent background. No text, labels, numbers, border, UI, watermark, mannequin or extra unrelated objects. '
prompts=[{'id':e['id'],'name':e['name'],'prompt':style+'Subject: '+e['art']+'. Must be visually distinct and specifically depict this exact subject.'} for e in entries]
artdir=ROOT/'assets/openworld/v6';artdir.mkdir(parents=True,exist_ok=True)
(artdir/'prompts.json').write_text(json.dumps({'mode':'built-in image_gen','prompts':prompts},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print({kind:sum(e['kind']==kind for e in entries) for kind in ['nature','raw','processed','tool','armor','house','furniture']})
