using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 // Panels pause world simulation. Advance only the pose started by a successful job.
 SourceHeroMovement panelWorker;
 string panelPose;
 void BeginPanelWork(string pose,double x,double z){
  if(Movement==null||!Hero)return;
  if(panelWorker==Movement&&Movement.actionKind==pose&&Movement.actionTime>0)return;
  panelWorker=Movement;
  panelPose=pose;
  Movement.BeginAction(pose,new NavPoint(x,z));
  PresentMovement();
 }
 void TickPanelWork(){
  if(panelWorker==null)return;
  if(!Panel||panelWorker!=Movement||Movement.actionKind!=panelPose||OutsideUnavailable||!Hero){
   panelWorker=null;
   return;
  }
  Movement.actionTime=Math.Max(0,Movement.actionTime-Math.Min(Time.unscaledDeltaTime,.05f));
  PresentMovement();
  if(Movement.actionTime<=0)panelWorker=null;
 }
 string heldConstruction;double constructionHoldTime;
 public string WorkConstruction(string id,double dt){
  var p=Construction.Projects.Find(p=>p.id==id);
  if(!ReachConstruction(p))return "Đến gần công trình ngoài trời.";
  if(Construction.Needed(p).Length>0)return "Góp đủ vật liệu cho giai đoạn này trước.";
  // House completion needs its own exterior, ownership and interior lifecycle.
  int upgrade=p.kind.StartsWith("house_upgrade_")&&int.TryParse(p.kind.Substring(14),out int tier)?tier:0;var home=upgrade>0?Array.Find(houseDoors.doors,h=>h.id==p.targetHouse):null;if(upgrade>0&&(home==null||home.tier!=upgrade-1))return "Cấp nhà đã thay đổi hoặc nhà không còn; hãy hủy kế hoạch cũ.";
  if(p.kind!="house"&&upgrade==0&&Craft.Stations.FindAll(s=>string.IsNullOrEmpty(s.room)&&!s.unavailable).Count>=256)return "Đã đủ 256 công trình ngoài trời · thu dọn một công trình trước; móng và vật liệu đã góp được giữ nguyên.";
  if(!double.IsFinite(dt)||dt<=0)return "";
  if(p.work>=2.9){var f=SourceBuildingFootprints.Get(p.kind,p.rotation);if(!SourceConstructionPlacement.Available(new ConstructionBox{kind=p.kind,x=p.x,y=p.y,z=p.z,width=f.width,depth=f.depth},ConstructionWorld(p.targetHouse??p.id),p.targetHouse??p.id,home!=null?UpgradeBox(home,home.tier):null))return "Diện tích công trình đang bị lấn · dọn vật cản trước khi hoàn tất.";}
  int phase=p.phase;double before=p.work;
  bool complete=Construction.Work(p,Math.Min(.1,dt));
  if(complete||p.work>before||p.phase!=phase)BeginPanelWork("build",p.x,p.z);
  if(complete){if(upgrade>0)CompleteHouseUpgrade(home,upgrade);else if(p.kind=="house")CompleteBuiltHome(p);else {string key="structure-project-"+p.id.Substring(8);InvalidateOutdoorWear();Craft.Stations.Add(new PlacedStation{id=key,uid=key,kind=p.kind,x=(float)p.x,y=(float)p.y,z=(float)p.z,rotation=p.rotation});}Construction.Projects.Remove(p);if(p.kind=="villager_home")RefreshResidentHousing();PresentPlacedPillars();}
  PresentConstruction();if(complete||p.phase!=phase)Save();return complete?upgrade>0?"Đã nâng nhà · nội thất và rương được giữ nguyên.":"Công trình đã hoàn thành.":"";
 }
 void TickConstructionHold(){
  if(!Panel||!(Tab=="Công trường"||(Tab=="Lãnh địa"&&realmPage==2))){
   removalCandidate=null;
   pendingPack=focusedStation=null;
   focusedProject=null;
  }
  if(heldConstruction==null)return;if(!Panel||!(Tab=="Công trường"||(Tab=="Lãnh địa"&&realmPage==2))||!Input.GetMouseButton(0)){heldConstruction=null;Save();return;}double now=Time.realtimeSinceStartupAsDouble;if(now-constructionHoldTime<.1)return;constructionHoldTime=now;var p=Construction.Projects.Find(p=>p.id==heldConstruction);int phase=p?.phase??-1;string text=WorkConstruction(heldConstruction,.1);if(text.Length>0||p==null||p.phase!=phase){heldConstruction=null;if(text.Length>0)Say(text);Save();}}
 void DrawConstructionWorkButton(ConstructionProject p){bool was=GUI.enabled;GUI.enabled=was&&ReachConstruction(p)&&Construction.Needed(p).Length==0;if(GUILayout.RepeatButton(heldConstruction==p.id?"Đang thi công…":"Giữ để thi công")&&heldConstruction!=p.id){heldConstruction=p.id;constructionHoldTime=Time.realtimeSinceStartupAsDouble;}GUI.enabled=was;}
 }}




