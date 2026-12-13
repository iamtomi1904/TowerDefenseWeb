using System;
using UnityEngine;

namespace Fixcel25D {
 public partial class PixelGame {
  readonly SourceWaystoneHold waystoneHold=new SourceWaystoneHold();
  string waystoneDestination;
  Vector2 waystoneScroll;
  bool travelKey,travelPointer;
  Rect TravelArea=>new Rect(12,132,Mathf.Min(300,Screen.width-24),Mathf.Clamp(Screen.height-230,112,300));
  Rect TravelButton{
   get{var area=TravelArea;return new Rect(area.x+6,area.yMax-40,area.width-12,34);}
  }
  Vector2 TravelPointerPosition=>new Vector2(Input.mousePosition.x,Screen.height-Input.mousePosition.y);
  bool TravelVisible(WaystoneSite site)=>!OutsideUnavailable&&!Panel&&State.health>0&&site?.kind=="waystone"
   &&Waystones.Activated.Count>1&&Waystones.Activated.ContainsKey(site.id);
  bool WaystoneControlsUnderPointer()=>TravelArea.Contains(TravelPointerPosition)&&TravelVisible(landmarkView.Nearby());

  string WaystoneName(WaystoneSite stone){
   if(stone.id=="waystone:silver-falls")return "Trụ Thác Tơ Bạc";
   Site nearest=null;
   double best=120;
   foreach(var site in World.Sites){
    if(!discoveredSites.Contains(site.id)||string.IsNullOrEmpty(site.name))continue;
    double d=WebMath.Hypot(stone.x-site.x,stone.z-site.z);
    if(d<best){nearest=site;best=d;}
   }
   return nearest==null?"Trụ dịch chuyển":"Trụ gần "+nearest.name;
  }
  string WaystoneLabel(WaystoneSite stone){
   var p=InCave?caveReturn:Indoors?interiorReturn:Position;
   double distance=WebMath.Hypot(stone.x-p.x,stone.z-p.z);
   return $"{WaystoneName(stone)} · {distance:0} bước\n({stone.x:0}, {stone.z:0})"+(Waystones.RespawnId==stone.id?" · Hồi sinh":"");
  }
  public bool SelectWaystoneDestination(string id,bool track=false){
   if(id==null||!Waystones.Activated.TryGetValue(id,out var stone))return false;
   if(track&&!Discovery.TrackWaystone(stone,WaystoneName(stone)))return false;
   CancelWaystoneInput();
   waystoneDestination=id;
   return true;
  }
  void RestoreTrackedWaystone(){
   var t=Discovery?.Target;
   if(t==null)return;
   if(t.kind=="waystone"){
    if(!SelectWaystoneDestination(t.id,true))Discovery.ClearTarget();
   }else if(t.kind=="landmark"&&t.label.StartsWith("Trụ ",StringComparison.Ordinal)){
    // Older maps stored the coordinates but omitted the waystone id.
    foreach(var site in Waystones.Activated.Values)
     if(site.x==t.x&&site.z==t.z){SelectWaystoneDestination(site.id,true);break;}
   }
  }
  void DrawWaystoneMapList(){
   if(Waystones.Activated.Count==0)return;
   GUILayout.Label($"Trụ đã mở · {Waystones.Activated.Count}",label);
   GUILayout.Label("Chọn để định vị. Giữ T tại trụ khác để dịch chuyển.",label);
   foreach(var stone in Waystones.Activated.Values){
    if(GUILayout.Button((stone.id==waystoneDestination?"✓ ":"")+WaystoneLabel(stone))&&SelectWaystoneDestination(stone.id,true))
     CenterMapAt(stone.x,stone.z);
   }
   GUILayout.Space(8);
  }
  void CancelWaystoneInput(){
   travelKey=travelPointer=false;
   waystoneHold.Tick(0,false,null,0,0,false,false);
  }
  void UpdateWaystoneInput(double dt){
   landmarkView.Present();
   if(travelKey&&!Input.GetKey(KeyCode.T)||travelPointer&&(!Input.GetMouseButton(0)||!TravelButton.Contains(TravelPointerPosition)))
    CancelWaystoneInput();
   if(!travelKey&&!travelPointer){
    bool key=Input.GetKeyDown(KeyCode.T);
    bool pointer=Input.GetMouseButtonDown(0)&&TravelButton.Contains(TravelPointerPosition);
    if(!(key||pointer)||Waystones.Cooldown>0||!TravelVisible(landmarkView.Nearby()))return;
    travelKey=key;travelPointer=!key;
    CancelClickTravel();
   }
   if(TickWaystoneTravel(dt,true)||waystoneHold.Progress==0)CancelWaystoneInput();
  }
  public bool TickWaystoneTravel(double dt,bool held){
   var origin=OutsideUnavailable?null:landmarkView.Nearby();
   bool allowed=TravelVisible(origin)&&Waystones.Cooldown<=0;
   if(allowed&&(waystoneDestination==null||waystoneDestination==origin.id||!Waystones.Activated.ContainsKey(waystoneDestination))){
    if(waystoneHold.Progress>0){CancelWaystoneInput();return false;}
    foreach(var site in Waystones.Activated.Values)if(site.id!=origin.id){waystoneDestination=site.id;break;}
   }
   if(!waystoneHold.Tick(dt,held,origin?.id,Position.x,Position.z,Movement.actionTime>0,allowed))return false;
   var target=Waystones.Travel(origin,waystoneDestination);
   if(target==null)return false;
   spellBursts.Emit("gate",12,2.5f,4.2f,Position+Vector3.up*1.9f,1);
   CancelClickTravel();
   if(Discovery.Target?.kind=="waystone"&&Discovery.Target.id==target.id)Discovery.ClearTarget();
   TeleportTo((float)target.x,(float)(target.z+3.4));
   spellBursts.Emit("gate",12,2.5f,4.2f,Position+Vector3.up*1.9f,1);
   Save();Say("Đã đến "+WaystoneName(target)+" · hồi chiêu 180 giây.");return true;
  }
  void DrawWaystoneTravel(){
   if(OutsideUnavailable||Panel||State.health<=0)return;
   var origin=landmarkView.Nearby();
   if(!TravelVisible(origin))return;
   var area=TravelArea;
   GUI.Box(area,"Trụ dịch chuyển · chọn điểm đến");
   GUILayout.BeginArea(new Rect(area.x+5,area.y+24,area.width-10,area.height-68));
   waystoneScroll=GUILayout.BeginScrollView(waystoneScroll);
   foreach(var site in Waystones.Activated.Values){
    if(site.id==origin.id)continue;
    if(waystoneDestination==null||waystoneDestination==origin.id||!Waystones.Activated.ContainsKey(waystoneDestination))waystoneDestination=site.id;
    if(GUILayout.Button((site.id==waystoneDestination?"✓ ":"")+WaystoneLabel(site))&&site.id!=waystoneDestination)
     SelectWaystoneDestination(site.id);
   }
   GUILayout.EndScrollView();GUILayout.EndArea();
   var button=TravelButton;
   GUI.Box(button,Waystones.Cooldown>0?"Hồi chiêu "+Math.Ceiling(Waystones.Cooldown)+"s":waystoneHold.Progress>0?
    "Dịch chuyển "+Math.Floor(waystoneHold.Progress/3*100)+"%":"Giữ chuột tại đây hoặc giữ T · 3 giây",GUI.skin.button);
   if(waystoneHold.Progress>0)GUI.DrawTexture(new Rect(button.x,button.yMax-4,button.width*(float)(waystoneHold.Progress/3),3),Texture2D.whiteTexture);
  }
 }
}
