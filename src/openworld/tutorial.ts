export const TUTORIAL_STEPS=[
  {id:'move',title:'1 · Làm quen khu trại',text:'WASD hoặc bấm đất để đi. Giữ Shift để chạy; Space để nhảy. Trong 45 bước quanh trại không sinh quái.'},
  {id:'gather',title:'2 · Thu thập nguyên liệu',text:'Bấm chân cây hoặc đá để đánh thường 5 lần. Gỗ và đá rơi xuống đất; đến gần để tự nhặt, hoặc bấm R.'},
  {id:'bag',title:'3 · Sắp xếp hành trang',text:'Bấm I mở túi. Kéo vật phẩm vào ô 1–9 để dùng nhanh. Mở M xem bản đồ rồi đóng để tiếp tục.'},
  {id:'bench',title:'4 · Dựng nơi chế tạo',text:'Thu 6 gỗ + 2 đá. Mở I → Xây dựng → Bàn thao tác. Bấm ô đất trống để đặt; B để hủy.'},
  {id:'tool',title:'5 · Chế công cụ đầu tiên',text:'Đứng gần bàn (dưới 5 bước), I → Chế tạo. Gom 3 cành + 2 sợi để chế rìu gỗ. Vật phẩm chỉ chế được tại đúng trạm.'},
  {id:'explore',title:'6 · Chuẩn bị lên đường',text:'H để ăn nấm chín hoặc nghỉ ở nhà. Mở M theo dõi đường đi; G vào nhà/hang. X: lướt né (20 thể lực, hồi 3 giây). Né vòng đỏ của slime rồi bấm chân quái để đánh trả.'}
] as const;
export class Tutorial {
  readonly completed=new Set<string>();
  mark(id:string){if(TUTORIAL_STEPS.some(s=>s.id===id))this.completed.add(id);}
  get current(){return TUTORIAL_STEPS.find(s=>!this.completed.has(s.id));}
  snapshot(){return [...this.completed];}
  restore(value:unknown){this.completed.clear();if(Array.isArray(value))for(const id of value)if(typeof id==='string')this.mark(id);}
}
