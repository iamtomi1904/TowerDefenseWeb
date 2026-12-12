using System;
namespace Fixcel25D{public sealed partial class SourceSettlement{
 public string Upgrade(Func<Ingredient[],bool> pay,bool originPlanted=true){
  if(Level==1&&!originPlanted)return "Cần gieo Hạt Khởi Nguyên trước khi lãnh địa lên cấp 2.";
  if(Level==0)return "Thành lập lãnh địa trước.";
  if(Level>=5)return "Đã đạt cấp Thành.";
  int next=Level+1,people=new[]{0,0,2,4,6,8}[next];
  if(Residents.Count<people)return "Cần "+people+" cư dân.";
  int price=next*100;if(Treasury<price)return "Ngân khố cần "+price+" đồng.";
  if(!pay(new[]{new Ingredient{id="wood",count=next*30},new Ingredient{id="stone",count=next*25},new Ingredient{id="plank",count=next*8},new Ingredient{id="ingot",count=next>2?next*3:0}}))return "Chưa đủ gỗ, đá, ván và sắt để mở rộng.";
  Treasury-=price;Level=next;return "Lãnh địa lên cấp "+next+".";
 }
}}
