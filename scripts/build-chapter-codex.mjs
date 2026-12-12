import {writeGenerated} from './write-generated.mjs';
import {VILLAGE_DISTRICTS} from '../src/openworld/village-districts.ts';
import {VILLAGE_SHOPS,SHOP_OFFERS,BOUNTIES,shopLabel} from '../src/openworld/village-commerce.ts';
import {VILLAGE_STYLES} from '../src/openworld/origin-village-design.ts';
import {CHAPTER_CREATURES}from '../src/openworld/chapter-creatures.ts';
import {CHAPTER_BOSSES}from '../src/openworld/chapter-encounters.ts';
import fs from 'node:fs/promises';
import {OPENING_QUESTS,SIDE_QUESTS} from '../src/openworld/story-chapter.ts';
import {RUNES,SPELLS,MOON_NAMES} from '../src/openworld/magic.ts';
import {HANDCRAFTED_SITES} from '../src/openworld/handcrafted-sites.ts';
import {CHAPTER_ART} from '../src/openworld/chapter-art.ts';
import {ORIGIN_LIFE_ART} from '../src/openworld/origin-life-art.ts';
import {CHAPTER_PORTRAITS} from '../src/openworld/portrait-art.ts';
import {CHAPTER_CLUES} from '../src/openworld/chapter-clues.ts';
import {CHAPTER_RESOURCE_SOURCES} from '../src/openworld/chapter-resources.ts';
const catalog=JSON.parse(await fs.readFile('public/forest-catalog.json','utf8'));
const data={version:4,creatures:CHAPTER_CREATURES,bosses:CHAPTER_BOSSES,processes:catalog.processes??{},chapterRecipes:catalog.entries.filter(e=>e.image.startsWith('/openworld-art/v40/')&&e.recipe),names:Object.fromEntries(catalog.entries.map(e=>[e.id,e.name])),stations:catalog.stations,main:OPENING_QUESTS,side:SIDE_QUESTS,runes:RUNES,spells:SPELLS,moon:MOON_NAMES,sites:HANDCRAFTED_SITES,art:CHAPTER_ART};
const guide={
 L01:['beacon_ember','Đọc bia bên ngọn đèn để bắt đầu hành trình của người mang Tàn Lửa.'],
 L02:['lam_sap_root','Vào hang gần Đèn Hiệu để tìm Nhựa Lam và khám phá bích họa dưới rễ cây.'],
 L03:['npc_elder_lau','Qua cổng tre treo đèn lam, tìm bảng việc gần quảng trường để xem lời nhắn của Lão Chài, Bà Mơ và Đồng. Giữa làng có bia đá khắc hình ngọn lửa. Ven sông có bến ván gỗ, nhận ra nhờ hai cụm lau cạnh lối xuống nước.'],
 L04:['nature_lam_crystal_s','Giếng đá cũ và bờ ruộng phủ rêu đánh dấu nền làng. Trong vòng 12 bước quanh Lam Tinh ở giữa thung lũng, cây trồng lớn nhanh hơn 20%. Từ 05:00 đến 06:00, hạt sáng lam bay lên quanh Nút Mạch.'],
 L05:['nature_blue_bell','Ban ngày, bướm bay giữa hoa chuông, tầm xuân, bạc hà, bông và lanh. Đọc chữ khắc trên trụ gãy. Lúc 21:00, đứng giữa hình ấn do đom đóm kết thành để nhận Cảm ngộ Đồng Hoa.'],
 L06:['lm_council_table','Sau khi học chuông Mộc Linh, dùng đòn thường gõ bảy phiến đá theo bích họa ở Hang Rễ Cổ. Lúc bình minh, bóng trên sân chỉ phiến kế tiếp. Nửa đêm, ma trơi bay quanh những tảng đá đang lơ lửng.'],
 L07:['/openworld-art/landmark-25d/watchtower-ruin.png?v=wide-stairs-1','Nhảy qua các bậc đá phía đông nam để lên đỉnh. Xoay Thiên Cầu, lần theo ánh sáng xuống rương. Thắp lửa hiệu để mở bản đồ quanh tháp.'],
 L08:['lm_lake_shrine','Nhìn mặt gương để tìm bốn đá bước dẫn tới Lươn Chúa. Sen Trăng nở từ 22:00 đến trước 02:00.'],
 L09:['lm_bridge_broken','Kiểm tra nhịp giữa bị sập để biết vật liệu sửa cầu qua sông Ngân Lam.'],
 L10:['/openworld-art/v39/prop_tent_torn.png','Xem dấu ấn bằng tro trên thân cây và đọc trang cuối của Khải. Nhật ký ghi lại đường đến hang sói.'],
 L11:['spirit_water_source','Cầu vồng hiện từ 06:00 đến trước 09:00. Từ 18:00 đến trước 18:30, nước chảy ngược và để lộ hốc đá phía bắc.'],
 L12:['/openworld-art/landmark-25d/summit-observatory.png?v=ancient-ruin-2','Đứng yên cạnh kính ngắm đồng trong năm giây để nghe giai điệu của ấn Phong.'],
 L12b:['lm_cave_crystal_entrance','Xoay bốn gương để dẫn tia sáng. Dùng Ánh Lam làm sạch chiếc gương bị Mục bám.'],
 L13:['nature_black_root','Sương tím rút thể lực và gây nhiễm độc nếu ở lâu. Ánh Lam mở khoảng trống quanh bạn và giúp la bàn chỉ đường trở lại. Thuốc kháng Mục bảo vệ bạn khi đi qua sương. Đất bùn làm bước chân chậm và lạnh hơn.'],
 L13b:['lm_sunken_shrine','Tìm ba cột thanh tẩy trong đền để đối mặt với Vua Slime Mục.'],
 L14:['monster_wolf_alpha','Cửa hang sói nằm ở sườn đông, tại (270, 300). Dấu vết của Khải dẫn tới đây.'],
 L15:['lm_mother_tree_sleep','Theo dấu Mục Khí đến Cây Mẹ. Rễ cổ khô nằm ở rìa khu rừng quanh gốc.'],
 L16N:['lm_border_gate','Cổng biên giới phía bắc nằm giữa rừng thông tuyết.'],
 L16E:['lm_border_gate','Đèn Hiệu thứ hai đánh dấu mốc mở Cổng Đông của Chương 1.'],
 L16S:['lm_border_gate','Mốc biên giới ở rìa phía nam Rừng Khởi Nguyên.'],
 L16W:['lm_border_gate','Mốc biên giới ở rìa phía tây Rừng Khởi Nguyên.'],
 L17:['lm_spirit_hollow','Nghe chuông vỏ hạt rồi gõ lại từng giai điệu của Mộc Linh.'],
 L18:['lm_whisper_well','Lắng nghe từ 20:00 đến trước 04:00. Dâng một Lam Tinh để xin manh mối về rương.'],
 L19:['lm_petrified_person_b','Trong vòng chín cây người, năm cây có hoa lam giữ ký ức. Tưới một Nhựa Lam vào mỗi gốc ấy.'],
 L20:['lm_floating_stone_m','Đánh đá cộng hưởng để hạ ba bậc trong mười giây. Lần lượt nhảy qua bảy bậc.'],
 L22:['/openworld-art/silver-lake/white-pear.png','Hồ thượng nguồn Thác Tơ Bạc. Cây lê trắng chỉ nở hoa trăng, cánh hoa phủ bờ và nổi trên nước. Sen trắng vươn trên lá, thủy sinh ánh bạc mọc ven hồ; đàn hươu Bạc sừng lớn mang hoa văn sáng giữa di tích cổ. Cỏ Ánh Trăng trắng bạc mọc quanh bờ. Ban đêm, đèn tàn tích, sen, thủy sinh và côn trùng ánh bạc sáng dưới những luồng trăng.'],
 L21:['/openworld-art/silver-lake/moon-gate.png','Vòng đá trắng ngà trên bệ bảy bậc; tượng chim, linh thú sứt vỡ, tường và đèn phế tích. Ghi ba chòm sao ở ba đêm trăng tròn khác nhau để nhận Lông Vũ Vàng và học chế tác Lụa Nguyệt. Dùng Liềm Nguyệt cắt hoa/cỏ; Bình Nguyệt hứng nhựa và cánh sen; cuốc sắt khai thác đá ánh trăng. Cổng lên Thiên Đảo vẫn cần đủ sáu Hạt Nguyên ở Chương 7.'],
};
data.sites=HANDCRAFTED_SITES.map(site=>{
 const [art,hint]=guide[site.code];
 const image=art.startsWith('/')?art:ORIGIN_LIFE_ART[art]?.icon??CHAPTER_ART[art].icon;
 const sources=CHAPTER_RESOURCE_SOURCES.filter(r=>r.x===site.x&&r.z===site.z);
 return {...site,image,hint,sources};
});
data.art={...CHAPTER_ART,...ORIGIN_LIFE_ART};
for(const [id,portrait]of Object.entries(CHAPTER_PORTRAITS))data.art['portrait_'+id]={type:'portrait',icon:portrait.normal,emotion:portrait.emotion,width:128,height:128};
const artNames={village_pharmacy:'Tiệm thuốc · pixel 192',moc_linh_hut:'Chòi Mộc Linh · pixel 144',lam_star:'Hoa Lam Tinh hình sao',village_market:'Nhà chợ Bến Lau',village_pavilion:'Nhà sinh hoạt cộng đồng',village_granary:'Kho nông sản',village_coop:'Chuồng gia cầm',village_chicken:'Gà làng',village_pig:'Lợn làng',village_bench:'Ghế gỗ công cộng',compost:'Phân ủ',npc_elder_lau:'Già Lau',npc_elder_lau_keeper:'Già Lau · Người Giữ Đèn',npc_herbalist_mo:'Bà Mơ',npc_hunter_khai:'Khải',npc_smith_dong:'Đồng',npc_fisher_chai:'Lão Chài',npc_villager_a:'Dân làng áo chàm',npc_villager_b:'Dân làng khăn đỏ',npc_moc_linh:'Mộc Linh',npc_moc_linh_elder:'Mộc Linh trưởng',npc_moc_linh_hide:'Mộc Linh · thu mình',prop_market_stall:'Sạp chợ Bến Lau',prop_barrel_crate_barrel:'Thùng gỗ đai sắt',prop_barrel_crate_stack:'Cụm ba thùng hàng',prop_hay_bale:'Kiện rơm',prop_windmill:'Cối xay gió',prop_windmill_wings:'Cánh cối xay',nature_leyline_node:'Nút Mạch',lm_cave_crystal_entrance:'Miệng Hang Tinh Thạch',nature_lam_crystal_m:'Lam Tinh vừa',nature_dead_tree_swamp:'Cây chết đầm',nature_lily_pad:'Lá súng',nature_snow_pine:'Thông phủ tuyết',nature_moon_lotus_bud:'Búp Sen Trăng',nature_giant_root:'Rễ bạc',nature_giant_root_arch:'Vòm rễ cổ',nature_giant_root_dry:'Rễ khô',old_map:'Bản đồ cũ',elder_ring:'Nhẫn Giữ Đèn'};
Object.assign(artNames,{nature_granite_hero:'Khối granite cổ',nature_boulder_hero:'Tảng đá lớn',nature_lam_crystal_s:'Tinh thạch lam nhỏ',nature_lam_crystal_m:'Tinh thạch lam vừa',nature_lam_crystal_l:'Tinh thạch lam lớn',lm_sunken_shrine_clean:'Đền Chìm · đã thanh tẩy',nature_moon_kelp:'Thủy sinh Nguyệt Châu',nature_blue_bell_carpet:'Cụm hoa lam',landmark_stone_bench:'Ghế đá khắc lá',landmark_wind_chimes:'Chuông gió Giếng Thì Thầm',landmark_wind_banner:'Cờ gió Vọng Phong'});
for(const [id,art]of Object.entries(data.art))art.name=id.startsWith('portrait_')?'Chân dung · '+artNames[id.slice(9)]:artNames[id]??data.names[id];
data.village={houses:25,styles:VILLAGE_STYLES,market:{width:32,depth:26},districts:VILLAGE_DISTRICTS,shops:VILLAGE_SHOPS.map(shop=>({...shop,offers:(SHOP_OFFERS[shop.service]??[]).map(o=>({...o,name:shopLabel(o)}))})),bounties:BOUNTIES,note:'Bấm quầy hoặc đến gần rồi G để trao đổi. Tiệm thuốc, kho gửi và bảng thưởng dùng được cả ban đêm. Con giống mua được nuôi tại trại Bến Lau; chưa có sinh sản.'};
data.clues=CHAPTER_CLUES;
await writeGenerated('public/chapter-codex.json',JSON.stringify(data,null,2)+'\n');
console.log('Chapter codex: 11 main quests, 14 side quests, 10 clues, 8 runes and '+Object.keys(data.art).length+' prepared art entries.');
