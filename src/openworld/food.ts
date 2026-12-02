import {isCropSeed,CROPS}from './farming.ts';
/** Game nutrition values; raw mushrooms and processing ingredients are deliberately excluded. */
export const FOODS={
  wheat_bread:{name:'Bánh mì rừng',hunger:40,stamina:20,hp:5},
  snow_berry:{name:'Quả tuyết',hunger:12,stamina:10,hp:0},
  cooked_meat:{name:'Thịt nướng',hunger:45,stamina:25,hp:12},
  mushroom_stew:{name:'Súp nấm',hunger:70,stamina:40,hp:20},
  dry_mushroom:{name:'Nấm khô',hunger:25,stamina:15,hp:2},
  fruit_jerky:{name:'Táo sấy',hunger:25,stamina:18,hp:2},
  berry_jam:{name:'Mứt quả mọng',hunger:35,stamina:22,hp:5},
  maple_syrup:{name:'Siro phong',hunger:16,stamina:30,hp:0},
  berry:{name:'Quả mọng',hunger:12,stamina:10,hp:0},
  wild_apple:{name:'Táo rừng',hunger:18,stamina:15,hp:0},
  cooked_mushroom:{name:'Nấm chín',hunger:55,stamina:30,hp:45}
} as const;
export function foodInfo(id:string){return Object.hasOwn(FOODS,id)?FOODS[id as keyof typeof FOODS]:undefined;}
export function foodNote(id:string):string{
  if(id==='honey')return 'Mật ong tự nhiên · +10 no ngay, hồi 30 thể lực trong 30 giây. Không cộng dồn cùng loại.';
  if(id.startsWith('furn_'))return 'Nội thất đã thu gọn · Sử dụng để chọn vị trí đặt lại, không tốn lại nguyên liệu. J để di chuyển hoặc thu nội thất đã đặt.';
  if(isCropSeed(id))return 'Gieo trồng · '+CROPS[id].name+' · xới đất bằng xẻng, chọn hạt rồi bấm luống; cây lớn khi đất ẩm hoặc trời mưa.';
  if(id==='bandage')return 'Sử dụng · Hồi 25 máu; chỉ tiêu hao khi đang bị thương.';
  if(id==='antidote')return 'Sử dụng · Giải độc do uống nước sống; chỉ tiêu hao khi đang bị độc.';
  if(id==='torch')return 'Sử dụng · Cầm đuốc soi sáng trong 5 phút; kéo vào ô nhanh để thắp.';
  if(id==='clean_water')return 'Nước đã đun · Uống hồi 35 nước hoặc nạp vào bình thủy tinh đã chế tạo.';
  if(id==='glass_bottle')return 'Bình đã chế tạo · Nạp tối đa 3 phần nước sạch trong túi; gán ô nhanh để uống.';
  const food=foodInfo(id);
  if(food)return `Ăn được · +${food.hunger} độ no · +${food.stamina} thể lực${food.hp?` · +${food.hp} máu`:''}. Dùng từ túi hoặc ô nhanh.`;
  if(['food','oyster','chestnut','rosehip','cattail_root','bamboo_shoot'].includes(id))return 'Cần chế biến; không ăn sống. Chỉ món đã có công thức và đúng trạm mới chế biến được.';
  return 'Nguyên liệu. Dùng trong công thức hoặc gửi vào rương.';
}
