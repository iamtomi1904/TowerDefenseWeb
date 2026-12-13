using System;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  PlacedStation movingStation,pendingPack;
  bool CanRotateStation(PlacedStation b){
   outdoorCollisionTemplates??=Content.Json<InteriorFurnitureVisuals>("outdoor-stations.json");
   return b.kind!="irrigation_canal"&&Array.Exists(outdoorCollisionTemplates.entries,t=>t.kind==b.kind&&t.rotation==(b.rotation+1)%4);
  }
  bool WithinStationReach(PlacedStation b,double distance)=>!OutsideUnavailable&&State.health>0&&
   OutdoorBarrier(b)&&Craft.Stations.Contains(b)&&WebMath.Hypot(b.x-Position.x,b.z-Position.z)<=distance&&Math.Abs(b.y-Position.y)<=1.5;
  string RelocationProblem(PlacedStation b,ref Vector3 at,int rotation){
   if(!WithinStationReach(b,8))return "Đến gần công trình trên cùng bậc đất.";
   if(!float.IsFinite(at.x)||!float.IsFinite(at.z))return "Tọa độ không hợp lệ.";
   if(SourceBuiltBridges.Kind(b.kind)&&Math.Abs(Position.x-b.x)<1.4&&Math.Abs(Position.z-b.z)<1.4)return "Rời mặt cầu trước khi di chuyển.";
   string id=string.IsNullOrEmpty(b.id)?b.uid:b.id;
   var context=ConstructionWorld(id);
   context.decks.Remove(b);
   context.structures.RemoveAll(o=>o.id==id);
   context.occupied.RemoveAll(o=>o.id==id);
   at.y=(float)(SourceBuiltBridges.Kind(b.kind)?
    SourceBuiltBridges.DeckHeight(at.x,at.z,World.Terrain.GroundHeight,World.Terrain.Water,context.decks):World.Terrain.Height(at.x,at.z));
   if(!SourceConstructionPlacement.CanBuild(b.kind,new MotionPoint(at.x,at.y,at.z),Movement.position,rotation,context,SourceBuildingFootprints.Get,id))
    return "Vướng vật thể, nền không bằng hoặc ngoài tầm đặt.";
   if(PrivateRanch.Animals.Exists(a=>a.pen==b.uid&&PrivateRanch.Rule(a).water)&&!PenAtWater(at.x,at.y,at.z))
    return "Chuồng đang nuôi loài sống ven nước. Chọn vị trí sát bờ.";
   return null;
  }
  void RefreshStationLayout(){
   SyncPrivatePens();UpdateRaidTargets();PresentPlacedPillars();Save();
  }
  string MoveOutdoorStation(PlacedStation b,Vector3 at,int rotation){
   string problem=RelocationProblem(b,ref at,rotation);
   if(problem!=null)return problem;
   b.x=at.x;b.y=at.y;b.z=at.z;b.rotation=rotation;
   Craft.RefreshJobOrigins(b);
   if(b.kind=="villager_home")RefreshResidentHousing();
   RefreshStationLayout();
   return "Đã cập nhật vị trí "+Catalog.StationName(b.kind)+".";
  }
  string PackOutdoorStation(PlacedStation b){
   if(!WithinStationReach(b,5))return "Đến gần công trình cần thu dọn.";
   if(SourceBuiltBridges.Kind(b.kind)&&Math.Abs(Position.x-b.x)<1.4&&Math.Abs(Position.z-b.z)<1.4)return "Rời mặt cầu trước khi thu dọn.";
   if(Craft.Jobs.Exists(j=>j.station==b.uid))return "Trạm còn đơn chế tạo. Hãy chờ hoặc di chuyển.";
   if(b.fuel>0||b.water>0||b.canalWater>0)return "Trạm còn nước hoặc nhiên liệu. Dùng Di chuyển để giữ lại.";
   var pen=PrivateRanch.Pens.Find(p=>p.id==b.uid);
   if(pen!=null&&(PrivateRanch.Animals.Exists(a=>a.pen==pen.id)||pen.manure>0||pen.food>0||pen.water>0||Array.Exists(pen.products??Array.Empty<ItemStack>(),i=>i.count>0)))
    return "Chuyển vật nuôi, thu sản phẩm và dọn máng trước khi thu chuồng.";
   if(b.kind=="villager_home"){
    int remainingBeds=0;
    foreach(var home in SettlementHomes())if(home.id!=b.uid)remainingBeds+=home.beds;
    if(Settlement.Residents.Exists(r=>r.home==b.uid)&&remainingBeds<Settlement.Residents.Count)
     return "Thiếu giường thay thế cho cư dân. Xây thêm nhà hoặc di chuyển căn nhà này.";
    if(houseStates.TryGetValue(b.uid,out var state)&&Array.Exists(state.objects??Array.Empty<InteriorFurniture>(),o=>o!=null&&
     Array.Exists(o.storage??Array.Empty<ItemStack>(),item=>item!=null&&item.count>0)))
     return "Nhà dân còn đồ trong rương. Dùng Di chuyển để giữ lại.";
   }
   int health=StationHealth(b);
   if(health<100){
    var cost=Construction.Definition(b.kind)?.cost;
    if(cost==null)return "Thiếu dữ liệu vật liệu. Hãy sửa công trình trước.";
    var drops=new List<Ingredient>();
    foreach(var c in cost){
     int n=(int)Math.Floor(c.count*.5*health/100);
     if(n>0)drops.Add(new Ingredient{id=c.id,count=n});
    }
    if(drops.Count>0)Loot.Model.Spawn(drops.ToArray(),Position.x,Position.y,Position.z,"outside");
   }else{
    var item=Catalog.Item(b.item??"")??Array.Find(Catalog.Data.items,i=>i.stationId==b.kind);
    if(item==null||item.stationId!=b.kind)return "Chưa có vật phẩm đóng gói cho công trình này.";
    if(Bag.Add(item.id,1)!=1)return "Túi đã đầy.";
   }
   Craft.Stations.Remove(b);
   if(b.kind=="villager_home"){
    houseStates.Remove(b.uid);RefreshResidentHousing();StoreInterior();
   }
   RefreshStationLayout();
   return health<100?"Đã dỡ công trình · nhấn R để nhặt vật liệu thu hồi nếu có.":"Đã thu công trình vào túi.";
  }
  PlacedStation focusedStation;
  public PlacedStation StationAt(MotionPoint point){
   PlacedStation result=null;
   double best=double.PositiveInfinity;
   foreach(var b in Craft.Stations){
    if(!OutdoorBarrier(b)||!OverWork(point,b.kind,b.rotation,b.x,b.y,b.z,.15))continue;
    double d=WebMath.Hypot(b.x-point.x,b.z-point.z);
    if(d<best){result=b;best=d;}
   }
   return result;
  }
  string StationSummary(PlacedStation b){
   string text="Độ bền "+StationHealth(b)+"%";
   if(PixelCrafting.Heated(b.kind)){
    double missing=Math.Ceiling(Craft.BurnSecondsNeeded(b)-b.fuel);
    text+=$" · Lửa {Math.Ceiling(b.fuel)} giây";
    if(missing>0)text+=" · Thiếu "+missing+" giây";
   }
   int count=0;
   foreach(var job in Craft.Jobs)if(job.station==b.uid){
    if(++count==1)text+="\n"+Catalog.Name(job.recipe)+$" · còn {job.remaining:0.0} giây chế tác";
   }
   if(count>1)text+=" · "+(count-1)+" đơn chờ";
   return text;
  }
  void DrawFocusedStation(PlacedStation b){
   GUILayout.Label(StationSummary(b),label);
   if(Array.Exists(Catalog.Data.recipes,r=>PixelCrafting.Supports(r.station,b))){
    bool was=GUI.enabled;
    bool ready=Craft.Near(b.kind,Position,b)==b;
    GUI.enabled=was&&ready;
    if(GUILayout.Button(ready?"Chế tạo tại đây":"Đến gần trạm trên cùng bậc để chế tạo")){
     ToggleAdventurePanel("Chế tạo");
     craftTarget=b;
     chosenFurnace=PixelCrafting.Heated(b.kind)?b:null;
     search="";
     readyRecipesOnly=false;
    }
    GUI.enabled=was;
   }
   if(StationHealth(b)<100&&WithinRepairReach(b,Position)&&GUILayout.Button("Sửa · 2 gỗ, 1 đá, 3 thể lực"))Say(RepairOutdoorStation(b));
   if(!PixelCrafting.Heated(b.kind))return;
   craftFuel??=Content.Json<StationFuelDefinitions>("station-fuel.json");
   if(Craft.FuelTarget(Position,craftFuel,b.uid)!=b){GUILayout.Label("Đến gần lò hơn để nạp nhiên liệu.");return;}
   foreach(var fuel in craftFuel.fuels){
    int stock=Bag.Count(fuel.id);
    if(stock>0&&b.fuel<1800&&GUILayout.Button($"Nạp {fuel.label} (+{fuel.seconds} giây) · Có {stock}"))FuelStation(fuel.id,b.uid);
   }
   DrawQueueFuel(b);
  }
  void DrawOutdoorStationActions(){
   if(Time.time<messageUntil)GUILayout.Label(Message,label);
   var selected=focusedStation;
   if(selected!=null&&Craft.Stations.Contains(selected)&&OutdoorBarrier(selected)){
    GUILayout.BeginVertical(GUI.skin.box);
    GUILayout.Label("◆ "+Catalog.StationName(selected.kind)+$" ({selected.x:0}, {selected.z:0})",title);
    DrawFocusedStation(selected);
    if(WithinStationReach(selected,8))DrawStationButtons(selected);
    else GUILayout.Label("Đến gần công trình để di chuyển hoặc thu dọn.");
    GUILayout.EndVertical();
   }
   foreach(var b in Craft.Stations.ToArray()){
    if(b==selected||!WithinStationReach(b,8))continue;
    DrawStationButtons(b);
   }
  }
  void DrawStationButtons(PlacedStation b){
    GUILayout.BeginHorizontal(GUI.skin.box);
    GUILayout.Label(Catalog.StationName(b.kind)+" · "+b.x+", "+b.z+" · "+StationHealth(b)+"%");
    if(GUILayout.Button("Di chuyển")){
     CancelClickTravel();CancelStationPlacement();CancelRootBridgePlacement();
     movingStation=b;constructionAimKind=b.kind;stationAimRotation=b.rotation;Panel=false;pendingPack=null;
     Say("Chọn ô mới · chuột trái xác nhận · Esc hủy.");
    }
    if(CanRotateStation(b)&&GUILayout.Button("Xoay 90°"))Say(MoveOutdoorStation(b,new Vector3(b.x,b.y,b.z),(b.rotation+1)%4));
    if(WithinStationReach(b,5)){
     if(pendingPack==b){
      if(GUILayout.Button(StationHealth(b)<100?"Xác nhận dỡ · chỉ hoàn một phần":"Xác nhận thu")){pendingPack=null;Say(PackOutdoorStation(b));}
      if(GUILayout.Button("Hủy"))pendingPack=null;
     }else if(GUILayout.Button(StationHealth(b)<100?"Dỡ":"Thu vào túi"))pendingPack=b;
    }
    GUILayout.EndHorizontal();
  }
 }
}
