using System;using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  InteriorAccessDefinition interiorAccess;
  public bool CanRotateInteriorFurniture(string kind){if(TestMode)return true;interiorAccess??=Content.Json<InteriorAccessDefinition>("interior-access.json");return Array.IndexOf(interiorAccess.rotatable,kind)>=0;}
  public string BuyCurrentHouse(){if(!Indoors)return "Vào căn nhà cần mua trước.";bool before=Housing.Owns(InteriorHouse);var text=Housing.Buy(InteriorHouse);if(!before&&Housing.Owns(InteriorHouse)){AdvanceStoryProgress();StoreInterior();Save();}Say(text);return text;}
  public bool ArrangeInteriorFurniture(string id,int dx,int dz,int quarterTurns,out string message){message="Chỉ sắp xếp nội thất thuộc sở hữu.";if(!Indoors||!CanArrangeCurrentInterior)return false;var item=Interior.Rules.Objects.Find(o=>o.id==id);if(item==null){message="Chọn món đồ cần sắp.";return false;}if(TestMode){bool result=MoveInteriorFurnitureForReview(id,item.x+dx,item.z+dz,item.rotation+quarterTurns);message=result?"Đã sắp lại đồ theo ô.":"Vị trí này bị chiếm, ngoài phòng hoặc chắn lối cửa.";return result;}if(quarterTurns!=0){if(dx!=0||dz!=0||quarterTurns!=1)return false;if(WebMath.Hypot(item.x-Position.x,item.z-Position.z)>8){message="Đến gần công trình cần xoay.";return false;}if(!CanRotateInteriorFurniture(item.kind)){message="Vật thể này chưa có bộ hình bốn hướng để xoay.";return false;}if(!Interior.MoveFurniture(id,item.x,item.z,(item.rotation+1)%4)){message="Không đủ khoảng trống để xoay trong phòng.";return false;}}else{if(!SourceInteriorAccess.CanMove(Interior.Rules,item,item.x+dx,item.z+dz,Position.x,Position.z,State.health<=0,false,OwnsCurrentInterior)){message="Vị trí mới cần trống, trong phòng, trong tầm với và chừa lối cửa.";return false;}if(!Interior.MoveFurniture(id,item.x+dx,item.z+dz,item.rotation))return false;}StoreInterior();Save();message="Đã di chuyển nội thất · giữ nguyên nội dung và tiến độ.";return true;}
  void DrawHouseOwnership(){if(!Indoors){GUILayout.Label("Vào căn nhà muốn xem thông tin.");return;}GUILayout.Label(interiorDoor.label,title);
  if(interiorDoor.profile!="cellar"&&interiorDoor.profile!="residents")GUILayout.Label("Độ bền nhà "+StationHealth(HomeTarget(interiorDoor))+"%");
  if(interiorDoor.profile=="residents"){
   var beds=Interior.Rules.Objects.FindAll(o=>o.kind=="bed").Count;
   var occupants=Settlement.Residents.FindAll(r=>r.home==interiorDoor.id);
   GUILayout.Label("Nhà dành cho cư dân · "+occupants.Count+"/"+beds+" giường");
   foreach(var resident in occupants)GUILayout.Label(resident.name);
   if(GUILayout.Button("Phân nhà cho cư dân")){realmPage=1;realmOffset=Vector2.zero;Tab="Lãnh địa";}
   return;
  }GUILayout.Label("Cấp nhà "+interiorDoor.tier+" • Túi tiền "+Housing.Wallet+" đồng • Uy tín "+Housing.Reputation);if(interiorDoor.profile=="cellar"){GUILayout.Label("Hầm thuộc căn nhà phía trên · G gần cầu thang để trở lên.");return;}if(Housing.Owns(InteriorHouse)){GUILayout.Label("Căn nhà thuộc sở hữu của bạn.");var upgradeHint=HouseUpgradeClearanceHint(InteriorHouse);if(upgradeHint!=null)GUILayout.Label(upgradeHint,label);if(GUILayout.Button("Lập kế hoạch nâng cấp nhà"))StartHouseUpgrade(InteriorHouse);DrawSettlementFounding();if(GUILayout.Button("Sắp đồ")){Tab="Sắp đồ";reviewHouse=InteriorHouse;reviewFurniture=null;}}else{GUILayout.Label("Giá mua: "+(interiorDoor.tier*180)+" đồng • Cần uy tín 10");if(GUILayout.Button("Mua căn nhà này"))BuyCurrentHouse();}}
 }
}


