using System;using System.Collections.Generic;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 Vector2 constructionScroll;
 bool ReachConstruction(ConstructionProject p,bool height=true){if(p==null||OutsideUnavailable||State.health<=0)return false;var f=SourceBuildingFootprints.Get(p.kind,p.rotation);return SourceConstructionPlacement.Distance(Position.x,Position.z,new ConstructionBox{x=p.x,y=p.y,z=p.z,width=f.width,depth=f.depth})<=5&&(!height||Math.Abs(p.y-Position.y)<=1);}
 public bool ConstructionWarehouse(double x,double z){if(Settlement.Level==0)return false;foreach(var b in Craft.Stations)if(b.kind=="central_warehouse"&&string.IsNullOrEmpty(b.room)&&!b.unavailable)foreach(var h in houseDoors.doors)if(Housing.Owns(h.id)&&WebMath.Hypot(x-h.centerX,z-h.centerZ)<=60&&WebMath.Hypot(b.x-h.centerX,b.z-h.centerZ)<=60)return true;return false;}
 public string ContributeConstruction(string id,bool fromTown=false){var p=Construction.Projects.Find(p=>p.id==id);string text;if(!ReachConstruction(p))text="Đến gần công trình ngoài trời.";else if(fromTown&&(!ConstructionWarehouse(p.x,p.z)||!ConstructionWarehouse(Position.x,Position.z)))text="Cần kho trung tâm và đứng trong vùng 60 bước quanh nhà sở hữu của lãnh địa.";else{var stock=fromTown?Settlement.Stock:new Dictionary<string,int>();if(!fromTown)foreach(var cost in Construction.Needed(p))stock[cost.id]=Bag.Count(cost.id);int delivered=Construction.Deliver(p,stock,cost=>{if(!fromTown)return Bag.Pay(cost);foreach(var item in cost)if(Settlement.Stored(item.id)<item.count)return false;foreach(var item in cost)Settlement.SetStock(item.id,Settlement.Stored(item.id)-item.count,State.day);return true;});text=fromTown?delivered>0?"Đã góp "+delivered+" vật liệu từ kho trung tâm.":"Kho chưa có vật liệu còn thiếu của giai đoạn này.":delivered>0?"Đã góp "+delivered+" vật liệu.":"Chưa có vật liệu còn thiếu trong túi.";}PresentConstruction();Save();Say(text);return text;}
 public string CancelConstruction(string id){var p=Construction.Projects.Find(p=>p.id==id);if(!ReachConstruction(p,false)){Say("Đến gần móng cần dỡ.");return Message;}foreach(var item in Construction.Cancel(id))Settlement.SetStock(item.id,Settlement.Stored(item.id)+item.count,State.day);PresentConstruction();Save();Say("Đã dỡ móng · hoàn nửa vật liệu đã góp vào kho làng.");return Message;}
 public string PinConstruction(string id){var p=Construction.Projects.Find(p=>p.id==id);if(p==null){Say("Không tìm thấy công trình.");return Message;}p.pinned=!p.pinned;Save();Say(p.pinned?"Đã ghim công trình.":"Đã bỏ ghim.");return Message;}
 ConstructionProject focusedProject,removalCandidate;
 public ConstructionProject ProjectAt(MotionPoint point){
  foreach(var p in Construction.Projects)
   if(OverWork(point,p.kind,p.rotation,p.x,p.y,p.z,.4))return p;
  return null;
 }
 void FocusConstruction(ConstructionProject project){
  focusedProject=project;
  removalCandidate=null;
  constructionScroll=Vector2.zero;
 }
 void DrawProject(ConstructionProject p){
  bool near=ReachConstruction(p);
  bool warehouse=near&&ConstructionWarehouse(p.x,p.z)&&ConstructionWarehouse(Position.x,Position.z);
  string phase=p.phase>=p.phases.Length?"Chờ hoàn tất":p.phase==0?"Móng":p.phase==1?"Khung":"Mái";
  GUILayout.BeginVertical(GUI.skin.box);
  string name=Construction.Definition(p.kind)?.name??p.kind;
  GUILayout.Label((p==focusedProject?"◆ ":"")+name+" · "+phase+" · "+p.work.ToString("0.0")+"/3 giây",title);
  GUILayout.Label($"Vị trí ({p.x:0}, {p.z:0}) · "+(near?"Trong tầm":"Đến gần mép công trình, cùng bậc đất"),label);
  var needed=Construction.Needed(p);
  bool bagReady=false,townReady=false;
  foreach(var cost in needed){
   int bag=Bag.Count(cost.id),town=Settlement.Stored(cost.id);
   bagReady|=bag>0;
   townReady|=town>0;
   GUILayout.Label($"{Catalog.Name(cost.id)} · thiếu {cost.count}    Túi {bag}    Kho {town}",label);
  }
  if(needed.Length==0)GUILayout.Label("Đã đủ vật liệu giai đoạn này.",label);
  else if(near&&!warehouse)GUILayout.Label("Kho trung tâm ngoài tầm hoặc chưa được xây.",label);
  bool enabled=GUI.enabled;
  GUILayout.BeginHorizontal();
  DrawConstructionWorkButton(p);
  GUI.enabled=enabled&&near&&bagReady;
  if(GUILayout.Button("Góp từ túi"))ContributeConstruction(p.id);
  GUI.enabled=enabled&&warehouse&&townReady;
  if(GUILayout.Button("Góp từ kho"))ContributeConstruction(p.id,true);
  GUI.enabled=enabled;
  GUILayout.EndHorizontal();
  GUILayout.BeginHorizontal();
  if(GUILayout.Button(p.pinned?"Bỏ ghim":"Ghim ưu tiên"))PinConstruction(p.id);
  GUI.enabled=enabled&&ReachConstruction(p,false);
  if(GUILayout.Button(removalCandidate==p?"Giữ lại":"Dỡ móng…"))removalCandidate=removalCandidate==p?null:p;
  GUILayout.EndHorizontal();
  if(removalCandidate==p){
   string refund="";
   foreach(var item in p.spent)if(item.count>=2)refund+=(refund==""?"":", ")+Catalog.Name(item.id)+" ×"+item.count/2;
   GUILayout.Label(refund==""?"Dỡ móng này sẽ không thu hồi được vật liệu.":"Hoàn 50% làm tròn xuống vào kho làng · "+refund,label);
   if(GUILayout.Button("Xác nhận dỡ "+name)){
    removalCandidate=null;
    CancelConstruction(p.id);
   }
  }
  GUI.enabled=enabled;
  GUILayout.EndVertical();
 }
 void DrawConstructionManagement(){
  GUILayout.Label("Công trường xây dựng",title);
  if(OutsideUnavailable){GUILayout.Label("Ra ngoài trời để góp vật liệu và thi công.");return;}
  if(Construction.Projects.Count==0)GUILayout.Label("Chưa có công trường.");
  constructionScroll=GUILayout.BeginScrollView(constructionScroll);
  if(focusedProject!=null&&Construction.Projects.Contains(focusedProject))DrawProject(focusedProject);
  DrawOutdoorStationActions();
  DrawStationRepairs();
  foreach(var p in Construction.Projects.ToArray())if(p!=focusedProject)DrawProject(p);
  DrawConstructionPlans();
  GUILayout.EndScrollView();
 }
 }}
