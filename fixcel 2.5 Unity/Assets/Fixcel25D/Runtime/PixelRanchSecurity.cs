using System;
using System.Collections.Generic;
using UnityEngine;
namespace Fixcel25D {
 public partial class PixelGame {
  readonly List<RanchPenState> raidPens=new List<RanchPenState>();
  readonly HashSet<string> fencedPens=new HashSet<string>(),litPens=new HashSet<string>();
  int barrierHash;
  bool barriersReady;
  static bool OutdoorBarrier(PlacedStation s)=>!s.unavailable&&string.IsNullOrEmpty(s.room);
  PlacedStation LinkedGate(RanchPenState p){
   PlacedStation result=null;double best=12;
   foreach(var s in Craft.Stations){
    if(s.kind!="pen_gate"||!OutdoorBarrier(s)||Math.Abs(s.y-p.y)>=.7)continue;
    double distance=WebMath.Hypot(s.x-p.x,s.z-p.z);
    if(distance<=best&&(result==null||distance<best)){result=s;best=distance;}
   }
   return result;
  }
  // Flood the half-unit walking grid. A path to the boundary means a gap.
  static bool Enclosed(RanchPenState p,List<PlacedStation> panels){
   const int limit=48,width=97,center=limit*width+limit;
   if(panels.Count<4)return false;
   var blocked=new bool[width*width];int count=0;
   foreach(var s in panels){
    if(Math.Abs(s.y-p.y)>=.7||WebMath.Hypot(s.x-p.x,s.z-p.z)>27)continue;
    count++;
    double half=s.kind=="pen_gate"?1.2:1,reach=half+.65;
    bool vertical=(s.rotation&1)!=0;
    int left=Math.Max(-limit,(int)Math.Floor((s.x-p.x-reach)*2)),right=Math.Min(limit,(int)Math.Ceiling((s.x-p.x+reach)*2));
    int top=Math.Max(-limit,(int)Math.Floor((s.z-p.z-reach)*2)),bottom=Math.Min(limit,(int)Math.Ceiling((s.z-p.z+reach)*2));
    for(int z=top;z<=bottom;z++)for(int x=left;x<=right;x++){
     double dx=p.x+x*.5-s.x,dz=p.z+z*.5-s.z;
     if(WebMath.Hypot(Math.Max(0,Math.Abs(vertical?dz:dx)-half),vertical?dx:dz)<=.62)blocked[center+z*width+x]=true;
    }
   }
   if(count<4||blocked[center])return false;
   var queue=new int[blocked.Length];int tail=0;
   void Visit(int i){if(!blocked[i]){blocked[i]=true;queue[tail++]=i;}}
   Visit(center);
   for(int head=0;head<tail;head++){
    int i=queue[head];
    if(i%width==0||i%width==width-1||i<width||i>=width*(width-1))return false;
    Visit(i-1);Visit(i+1);Visit(i-width);Visit(i+width);
   }
   return true;
  }
  void RefreshBarriers(){
   int hash=17;
   foreach(var s in Craft.Stations){
    if(!OutdoorBarrier(s))continue;
    if(s.kind=="fence"||s.kind=="pen_gate"||s.kind=="lamp_post"||s.kind=="firefly_jar")
     hash=unchecked(hash*31+(s.kind,s.x,s.y,s.z,s.rotation,s.gateOpen).GetHashCode());
   }
   if(barriersReady&&barrierHash==hash)return;
   barriersReady=true;barrierHash=hash;litPens.Clear();fencedPens.Clear();
   var panels=Craft.Stations.FindAll(s=>OutdoorBarrier(s)&&(s.kind=="fence"||s.kind=="pen_gate"&&!s.gateOpen));
   foreach(var p in PrivateRanch.Pens){
    var gate=LinkedGate(p);if(gate!=null)p.gateClosed=!gate.gateOpen;
    if(Enclosed(p,panels))fencedPens.Add(p.id);
    if(Craft.Stations.Exists(s=>OutdoorBarrier(s)&&(s.kind=="lamp_post"||s.kind=="firefly_jar")&&Math.Abs(p.y-s.y)<1.5&&WebMath.Hypot(p.x-s.x,p.z-s.z)<=12))litPens.Add(p.id);
   }
  }
  void UpdateRaidTargets(){
   raidPens.Clear();
   if(PrivateRanch.Pens.Count==0)return;
   RefreshBarriers();
   if(State.hour>=6&&State.hour<18||OutsideUnavailable)return;
   foreach(var p in PrivateRanch.Pens){
    if(p.gateClosed&&fencedPens.Contains(p.id)||litPens.Contains(p.id)||MossProtected(p.x,p.z))continue;
    if(State.torchRemaining>0&&WebMath.Hypot(Position.x-p.x,Position.z-p.z)<12)continue;
    if(PrivateRanch.Animals.Exists(a=>a.pen==p.id))raidPens.Add(p);
   }
  }
  static int StationHealth(PlacedStation b)=>b.condition<=0?100:Math.Clamp(b.condition,10,100);
  readonly Dictionary<string,PlacedStation> homeTargets=new Dictionary<string,PlacedStation>();
  PlacedStation HomeTarget(HouseDoor h){
   if(!homeTargets.TryGetValue(h.id,out var b))homeTargets[h.id]=b=new PlacedStation{id=h.id};
   b.kind=h.tier<=1?"house":"house_upgrade_"+h.tier;
   b.x=(float)h.centerX;b.z=(float)h.centerZ;b.y=(float)h.y;b.rotation=h.rotation;
   return b;
  }
  IEnumerable<PlacedStation> RepairTargets(){
   foreach(var b in Craft.Stations)if(OutdoorBarrier(b)&&b.kind!="stone_path")yield return b;
   foreach(var b in villageEndpoints?.stations??Array.Empty<PlacedStation>())if(OutdoorBarrier(b)&&b.kind!="stone_path")yield return b;
   foreach(var h in houseDoors.doors)if(h.profile!="cellar"&&h.profile!="residents")yield return HomeTarget(h);
  }
  void RestoreBuildingWear(){
   homeTargets.Clear();repairPage=0;wearCheckedDay=-1;
   var saved=new Dictionary<string,BuildingWear>();
   foreach(var w in State.buildingWear??Array.Empty<BuildingWear>())if(!string.IsNullOrEmpty(w?.id))saved[w.id]=w;
   void Restore(string id,PlacedStation b){
    saved.TryGetValue(id,out var w);
    b.condition=w==null?100:Math.Clamp(w.condition,10,100);
    b.weatherWearDay=Math.Clamp(w?.weatherWearDay??0,0,State.day);
   }
   foreach(var b in villageEndpoints?.stations??Array.Empty<PlacedStation>())Restore("public:"+b.id,b);
   foreach(var h in houseDoors.doors)if(h.profile!="cellar"&&h.profile!="residents")Restore("home:"+h.id,HomeTarget(h));
  }
  void CaptureBuildingWear(){
   var rows=new List<BuildingWear>();
   void Add(string id,PlacedStation b){
    if(StationHealth(b)<100||b.weatherWearDay>0)rows.Add(new BuildingWear{id=id,condition=StationHealth(b),weatherWearDay=b.weatherWearDay});
   }
   foreach(var b in villageEndpoints?.stations??Array.Empty<PlacedStation>())Add("public:"+b.id,b);
   foreach(var pair in homeTargets)Add("home:"+pair.Key,pair.Value);
   State.buildingWear=rows.ToArray();
  }
  string RepairName(PlacedStation b){
   if(b.id!=null&&homeTargets.TryGetValue(b.id,out var home)&&home==b)return Array.Find(houseDoors.doors,h=>h.id==b.id)?.label??"Nhà";
   return Catalog.StationName(b.kind);
  }
  int wearCheckedDay=-1,wearStationCount,wearHouseCount;
  // Replacing a station can keep the count unchanged between two simulation steps.
  void InvalidateOutdoorWear(){wearCheckedDay=-1;}
  void WeatherOutdoorStations(){
   if(State.hour<6||(State.weather!="rain"&&State.weather!="snow"))return;
   if(wearCheckedDay==State.day&&wearStationCount==Craft.Stations.Count&&wearHouseCount==houseDoors.doors.Length)return;
   wearCheckedDay=State.day;wearStationCount=Craft.Stations.Count;wearHouseCount=houseDoors.doors.Length;
   foreach(var b in RepairTargets()){
    if(b.weatherWearDay>=State.day)continue;
    b.weatherWearDay=State.day;b.condition=Math.Max(10,StationHealth(b)-2);
   }
  }
  static bool WithinRepairReach(PlacedStation b,Vector3 player){
   if(Math.Abs(b.y-player.y)>1.5)return false;
   var f=SourceBuildingFootprints.Get(b.kind,b.rotation);
   return WebMath.Hypot(Math.Max(0,Math.Abs(player.x-b.x)-f.width/2),Math.Max(0,Math.Abs(player.z-b.z)-f.depth/2))<=5;
  }
  string RepairOutdoorStation(PlacedStation b){
   if(OutsideUnavailable||State.health<=0||!WithinRepairReach(b,Position))
    return "Đến gần công trình ngoài trời, cùng bậc đất để sửa.";
   int health=StationHealth(b);
   if(health>=100)return "Công trình còn nguyên vẹn.";
   var tool=HeldCombatGear();
   if(tool?.item!="stone_hammer"||tool.durability<=0)return "Cầm búa đá còn độ bền để sửa.";
   if(State.stamina<3)return "Chưa đủ thể lực.";
   if(!Bag.Pay(new[]{new Ingredient{id="wood",count=2},new Ingredient{id="stone",count=1}}))return "Cần 2 gỗ và 1 đá cho một lượt sửa.";
   b.condition=Math.Min(100,health+25);State.stamina-=3;Bag.Wear(tool.uid,1);BeginPanelWork("build",b.x,b.z);Save();
   return "Đã sửa "+RepairName(b)+" · độ bền "+b.condition+"%.";
  }
  readonly List<(PlacedStation target,double distance)> repairRows=new();
  int repairPage;
  void DrawStationRepairs(){
   const int pageSize=8;
   var player=Position;
   repairRows.Clear();
   foreach(var b in RepairTargets()){
    if(StationHealth(b)<100)repairRows.Add((b,WebMath.Hypot(player.x-b.x,player.z-b.z)));
   }
   if(repairRows.Count==0){repairPage=0;return;}
   repairRows.Sort((a,b)=>a.distance.CompareTo(b.distance));
   int last=(repairRows.Count-1)/pageSize;
   repairPage=Math.Clamp(repairPage,0,last);
   GUILayout.Label("Bảo trì · "+repairRows.Count+" công trình · gần nhất trước",title);
   GUILayout.Label("Búa đá · 2 gỗ, 1 đá, 3 thể lực mỗi lần sửa",label);
   int first=repairPage*pageSize;
   for(int i=first;i<Math.Min(first+pageSize,repairRows.Count);i++){
    var (b,distance)=repairRows[i];
    string info=RepairName(b)+" · "+StationHealth(b)+"% · "+Math.Round(distance)+" bước ("+Math.Round(b.x)+", "+Math.Round(b.z)+")";
    if(WithinRepairReach(b,player)){
     if(GUILayout.Button(info+" · Sửa lên "+Math.Min(100,StationHealth(b)+25)+"%"))Say(RepairOutdoorStation(b));
    }else GUILayout.Label(info+(Math.Abs(player.y-b.y)>1.5&&distance<6?" · Đến cùng bậc đất":" · Đến gần để sửa"),label);
   }
   if(last>0){
    GUILayout.BeginHorizontal();
    if(GUILayout.Button("‹ Trước"))repairPage=Math.Max(0,repairPage-1);
    GUILayout.Label((repairPage+1)+" / "+(last+1));
    if(GUILayout.Button("Sau ›"))repairPage=Math.Min(last,repairPage+1);
    GUILayout.EndHorizontal();
   }
  }
  void RaidPrivatePen(RanchPenState p){
   int night=Math.Max(0,State.day-(State.hour<6?1:0));
   if(p.lastRaidNight==night)return;
   p.lastRaidNight=night;p.productionBlockedThrough=night+1;
   foreach(var a in PrivateRanch.Animals)if(a.pen==p.id)a.friendship=Math.Max(0,a.friendship-15);
   var building=Craft.Stations.Find(s=>s.uid==p.id);
   if(building!=null)building.condition=Math.Max(10,(building.condition>0?building.condition:100)-12);
   Say("Vật nuôi hoảng sợ · kiểm tra cổng, hàng rào và đèn quanh chuồng.");
  }
  bool SlimeRaid(CircleAmbush mob,double dt,MossCombatWorld world){
   if(raidPens.Count==0||!(NewMoonCombat()||LeyBalance.Value<30))return false;
   foreach(var p in raidPens){
    double dx=p.x-mob.x,dz=p.z-mob.z,d=WebMath.Hypot(dx,dz);
    if(d>=14||Math.Abs(p.y-mob.y)>=1)continue;
    if(d<4.2)RaidPrivatePen(p);
    else{
     double step=Math.Min(d,dt*1.2)/d,x=mob.x+dx*step,z=mob.z+dz*step;
     if(!world.Blocked(x,z,.4)&&!world.Protected(x,z)&&Math.Abs(world.Height(x,z)-mob.y)<.7){
      mob.x=x;mob.z=z;mob.y=world.Height(x,z);
     }
    }
    return true;
   }
   return false;
  }
 }
}
