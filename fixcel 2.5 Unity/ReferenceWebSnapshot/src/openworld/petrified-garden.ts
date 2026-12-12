import {handcraftedSite} from './handcrafted-sites.ts';

const garden=handcraftedSite('L19');
// Keep the five saved memory indices stable. The four silent trees complete the ring.
export const GARDEN_TREES=[0,2,4,6,8,1,3,5,7].map(slot=>{
  const angle=slot*Math.PI*2/9;
  return {x:garden.x+9*Math.sin(angle),z:garden.z+9*Math.cos(angle)};
});
export const MEMORY_POINTS=GARDEN_TREES.slice(0,5);
export const GARDEN_MEMORIES=[
  {title:'Cột đá tắt',text:'“Đêm ấy, ánh lam rút khỏi cột đá. Từ phía đầm, một vệt đen bò ngược dòng suối.”',art:'lm_menhir_a'},
  {title:'Cuộc rút lui',text:'“Chúng tôi chạy về phía Cây Mẹ. Tới khoảng rừng này, người đi cuối vẫn còn nghe tiếng chân của Mục Khí.”',art:'nature_black_root'},
  {title:'Chén đá',text:'“Chúng tôi chuyền tay nhau chén Nhựa Lam cuối cùng. Từng người uống một ngụm rồi đứng thành vòng.”',art:'lam_sap'},
  {title:'Chín bộ rễ',text:'“Khi bàn chân tôi bén rễ, tôi còn nắm tay người bên cạnh. Dưới đất, những ngón tay lại tìm thấy nhau.”',art:'lm_petrified_person_b'},
  {title:'Bình minh đầu tiên',text:'“Sáng ra, Mục Khí dừng bên ngoài vòng rễ. Qua vai tôi, một chiếc lá non trên Cây Mẹ đón nắng.”',art:'lm_mother_tree_awake'},
] as const;

export function gardenMemoryFigure(index:number){
  const memory=GARDEN_MEMORIES[index],figure=document.createElement('figure');
  figure.className='garden-memory';
  const image=document.createElement('img');
  image.src='/openworld-art/v40/world/'+memory.art+'.png';image.alt='';
  const caption=document.createElement('figcaption');
  const title=document.createElement('strong');title.textContent=memory.title;
  const text=document.createElement('p');text.textContent=memory.text;
  caption.append(title,text);figure.append(image,caption);
  return figure;
}
