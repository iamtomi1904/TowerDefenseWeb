using System;using UnityEngine;
namespace Fixcel25D{public partial class PixelGame{
 public SourceSettlement Settlement{get;private set;}string settlementName="";Vector2 settlementScroll;string settlementNpc;InteriorRooms settlementRooms;
 void InitializeSettlement(){privateReportDay=publicReportDay=-1;realmPage=0;realmOffset=Vector2.zero;villageGuard=new SourceVillageGuard();Settlement=new SourceSettlement();Settlement.Restore(State.settlement);Settlement.GearStorage.RemoveAll(g=>Bag.Find(g.uid)!=null);Settlement.Level=Math.Max(Settlement.Level,State.realmLevel);settlementName=Settlement.Name;SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());}
 public string EstablishSettlement(string name){if(State.health<=0)return "Cần hồi sinh trước.";bool owns=false;foreach(var door in houseDoors.doors)owns|=Housing.Owns(door.id);string result=Settlement.Establish(name,owns,cost=>Bag.Pay(cost));State.realmLevel=Settlement.Level;AdvanceStoryProgress();Save();Say(result);return result;}
 public System.Collections.Generic.List<SettlementHome> SettlementHomes(){settlementRooms??=Content.Json<InteriorRooms>("interior-rooms.json");var homes=new System.Collections.Generic.List<SettlementHome>();foreach(var d in houseDoors.doors){if(!Housing.Owns(d.id)&&!builtResidentDoors.Contains(d.id))continue;InteriorFurniture[] objects;if(Indoors&&InteriorHouse==d.id)objects=Interior.Rules.Objects.ToArray();else if(houseStates.TryGetValue(d.id,out var saved))objects=saved.objects;else objects=Array.Find(settlementRooms.profiles,p=>p.id==d.profile)?.objects;homes.Add(new SettlementHome{id=d.id,label=d.label,beds=Array.FindAll(objects??Array.Empty<InteriorFurniture>(),o=>o.kind=="bed").Length});}return homes;}
 public MotionPoint SettlementResidentSpawn(string id){var resident=Settlement?.Residents.Find(r=>r.id==id);var door=resident==null?null:Array.Find(houseDoors.doors,d=>d.id==resident.home);door??=Array.Find(houseDoors.doors,d=>Housing.Owns(d.id));if(door!=null){double x=door.centerX+4,z=door.centerZ+4;return new MotionPoint(x,World.Terrain.Height(x,z)+.03,z);}var site=Array.Find(World.Sites,s=>s.code=="L17");return site!=null?new MotionPoint(site.x,World.Terrain.Height(site.x,site.z)+.03,site.z):new MotionPoint(Position.x,Position.y,Position.z);}
 public int SettlementBeds{get{int n=0;foreach(var h in SettlementHomes())n+=h.beds;return n;}}
 public string RecruitSettlementNpc(string id){if(OutsideUnavailable||State.health<=0)return "Đến gặp cư dân ngoài làng.";var npc=NearbyVillageNpc();if(npc==null||npc.id!=id)return "Đến gần cư dân muốn mời định cư.";return RecruitSettlementResident(id,npc.name);}
 string RecruitSettlementResident(string id,string name){SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());int wallet=Housing.Wallet;string result=Settlement.Recruit(id,name,SettlementBeds,ref wallet,PublicEconomy?.Work.Residents);Housing.Wallet=wallet;SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());AdvanceStoryProgress();Save();Say(result);return result;}
 bool TryOpenSettlementNpc(){if(OutsideUnavailable||State.health<=0)return false;var npc=NearbyVillageNpc();if(npc==null)return false;settlementNpc=npc.id;Panel=true;Tab="Cư dân";return true;}
 void DrawSettlementNpc(){var npc=NearbyVillageNpc();if(OutsideUnavailable||npc==null||npc.id!=settlementNpc){GUILayout.Label("Đến gần cư dân để trò chuyện.");return;}GUILayout.Label(npc.name,title);DrawSettlementInvitation(npc);}
 void DrawSettlementInvitation(VillageEndpoint npc){GUILayout.Label(Settlement.Residents.Count+" / "+SettlementBeds+" cư dân · "+Housing.Wallet+" đồng");if(GUILayout.Button("Mời định cư · 50 đồng"))RecruitSettlementNpc(npc.id);}
 void UpdateCharterCondition(){if(Settlement==null)return;InviteRescuedHunter();Settlement.Level=Math.Max(Settlement.Level,State.realmLevel);SourceSettlementHousing.Allocate(Settlement.Residents,SettlementHomes());if(Settlement.Charter(Craft.Stations.Exists(s=>s.kind=="rune_pillar"&&string.IsNullOrEmpty(s.room)),new System.Collections.Generic.HashSet<string>(State.chapterUnlocks.runes??Array.Empty<string>())))StoryProgress.Mark("charter");}
 void CaptureSettlement(){if(Settlement==null)return;InviteRescuedHunter();Settlement.Level=Math.Max(Settlement.Level,State.realmLevel);State.realmLevel=Settlement.Level;State.settlement=Settlement.Snapshot();}
 public bool AssignSettlementRole(string id,string role){if(State.health<=0||!Settlement.Assign(id,role))return false;Save();return true;}
 public string AssignSettlementHome(string id,string home){if(State.health<=0)return "Cần hồi sinh trước.";string result=SourceSettlementHousing.Assign(Settlement.Residents,SettlementHomes(),id,home);Save();Say(result);return result;}
 void DrawSettlementManagement(bool industry=true){var meal=Settlement.Meals.State;GUILayout.Label("Bữa tối · "+meal.fed+"/"+meal.needed+" phần · "+meal.variety+" món · Hạnh phúc cơ bản "+meal.happiness+"% · "+(Settlement.Meals.WorkAllowed(State.day)?"Đủ điều kiện lao động":"Thiếu bữa ăn hôm trước"));foreach(var line in Settlement.Log)GUILayout.Label(line);var homes=SettlementHomes();settlementScroll=GUILayout.BeginScrollView(settlementScroll,GUILayout.MaxHeight(330));if(industry)DrawSettlementIndustry();foreach(var resident in Settlement.Residents){GUILayout.BeginVertical(GUI.skin.box);GUILayout.Label(resident.name+" · Sức khỏe "+resident.health.ToString("0")+"% · Thể lực "+resident.stamina.ToString("0")+"%"+(resident.poisoned?" · Nhiễm độc":""));int current=Array.IndexOf(SourceSettlement.Roles,resident.role),chosen=GUILayout.SelectionGrid(current,SourceSettlement.RoleNames,3);if(chosen>=0&&chosen!=current)AssignSettlementRole(resident.id,SourceSettlement.Roles[chosen]);GUILayout.Label("Nhà ở: "+(homes.Find(h=>h.id==resident.home)?.label??"Chưa có giường"));foreach(var h in homes){bool enabled=GUI.enabled;GUI.enabled=enabled&&resident.home!=h.id;if(GUILayout.Button(h.label+" · "+Settlement.Residents.FindAll(n=>n.home==h.id).Count+"/"+h.beds+" giường"))AssignSettlementHome(resident.id,h.id);GUI.enabled=enabled;}GUILayout.EndVertical();}GUILayout.EndScrollView();}
 static readonly string[] RealmPages={"Tổng quan","Cư dân","Xây dựng","Trồng trọt","Chăn nuôi","Kho & xưởng","Giao thương"};
 static readonly string[] RealmRanks={"Chưa thành lập","Tiền đồn","Thôn","Làng","Thị trấn","Thành"};
 int realmPage;
 Vector2 realmOffset;
 void RealmAlert(int page,string text){
  if(GUILayout.Button(text+"   ›   "+RealmPages[page])){realmPage=page;realmOffset=Vector2.zero;}
 }
 void DrawRealmPanel(){
  GUILayout.Label(RealmRanks[Mathf.Clamp(Settlement.Level,0,5)]+"  "+Settlement.Name+"   ·   Ngày "+State.day+"   ·   "+Settlement.Treasury+" đồng",title);
  int page=GUILayout.SelectionGrid(realmPage,RealmPages,Screen.width<810?4:7);
  if(page!=realmPage){realmPage=page;realmOffset=Vector2.zero;}
  if(Time.time<messageUntil)GUILayout.Label(Message,label);
  if(realmPage==2){DrawConstructionManagement();return;}
  realmOffset=GUILayout.BeginScrollView(realmOffset);
  switch(realmPage){
   case 0:DrawRealmOverview();break;
   case 1:
    if(Settlement.Level>0){
     foreach(var h in SettlementHomes()){
      var door=Array.Find(houseDoors.doors,d=>d.id==h.id);
      int occupied=Settlement.Residents.FindAll(r=>r.home==h.id).Count;
      GUILayout.Label(h.label+" · "+occupied+"/"+h.beds+" giường · Cửa "+Math.Round(door.x)+", "+Math.Round(door.z));
     }
     DrawSettlementManagement(false);
    }
    else GUILayout.Label("Lập lãnh địa trước khi mời cư dân.");
    break;
   case 3:DrawRealmPlots();break;
   case 4:DrawRealmRanch();break;
   case 5:
    if(Settlement.Level>0){DrawSettlementStock();DrawSettlementIndustry();}
    else GUILayout.Label("Kho chung và xưởng mở khi thành lập lãnh địa.");
    break;
   case 6:
    if(NearFarmMarket())DrawFarmMarket();
    else GUILayout.Label(SourceFarmMarket.Visit(State.day,State.hour).notice+" · Đến gần chợ để giao dịch.");
    break;
  }
  GUILayout.EndScrollView();
 }
 int OutdoorCount(string kind){
  int count=0;
  foreach(var station in Craft.Stations)if(station.kind==kind&&OutdoorBarrier(station))count++;
  return count;
 }
 int TownHappiness=>Math.Min(100,Settlement.Meals.State.happiness+Math.Min(10,OutdoorCount("lamp_post")*2));
 double TownWorkEfficiency=>TownHappiness>=70?1.2:1;
 void DrawRealmOverview(){
  int people=Settlement.Residents.Count,beds=SettlementBeds,food=0,dry=0,expiring=0;
  foreach(var id in SourceTownMeals.Foods)food+=Settlement.Stored(id);
  int days=people==0?0:food/((people+1)/2);
  GUILayout.Label("Cư dân "+people+" / "+beds+" giường   ·   Hạnh phúc "+TownHappiness+"%   ·   "+food+" phần ăn");
  GUILayout.Label(Construction.Projects.Count+" công trường   ·   "+Farm.Plots.Count+" luống   ·   "+PublicEconomy.Ranch.Animals.Count+" vật nuôi ở Bến Lau");
  int guards=Settlement.Residents.FindAll(r=>r.role=="guard"&&r.health>25&&r.stamina>=10).Count;
  int towers=OutdoorCount("watchtower"),staffed=Math.Min(guards,towers);
  int lamps=OutdoorCount("lamp_post")+OutdoorCount("firefly_jar");
  int safety=Math.Min(100,lamps*6+guards*12+Math.Min(35,(OutdoorCount("fence")*3+1)/2)+staffed*18);
  GUILayout.Label("An toàn "+safety+"% · "+staffed+"/"+towers+" chòi có người trực · Hiệu suất "+TownWorkEfficiency.ToString("P0"));
  if(staffed<towers)RealmAlert(1,(towers-staffed)+" chòi canh chưa có vệ binh");
  int homeless=Math.Max(people-beds,Settlement.Residents.FindAll(r=>string.IsNullOrEmpty(r.home)).Count);
  if(homeless>0)RealmAlert(1,homeless+" cư dân cần giường");
  if(people>0&&days<2)RealmAlert(5,"Kho chỉ còn đủ "+days+" ngày thức ăn");
  var preservation=SettlementFoodPreservation;
  foreach(var id in Settlement.ResourceIds)if(Settlement.Stored(id)>0&&Settlement.Food.RemainingDays(id,preservation)<1)expiring++;
  if(expiring>0)RealmAlert(5,expiring+" loại thực phẩm sắp hết hạn");
  foreach(var p in Farm.Plots.Values)if(p.owner=="village"&&!string.IsNullOrEmpty(p.seed)&&p.growth<1&&p.water<.15)dry++;
  if(dry>0)RealmAlert(3,dry+" luống giao làng thiếu nước");
  if(IndustryFuelAlert())RealmAlert(5,"Bếp đang chờ nhiên liệu");
  int worn=Craft.Stations.FindAll(s=>OutdoorBarrier(s)&&s.kind!="stone_path"&&StationHealth(s)<70).Count;
  if(worn>0)RealmAlert(2,worn+" công trình cần sửa · cầm búa đá và mang gỗ, đá");
  int hungry=PrivateRanch.Animals.FindAll(a=>a.hunger<60||a.thirst<60).Count;
  if(hungry>0)RealmAlert(4,hungry+" vật nuôi của bạn cần ăn hoặc uống");
  int dirty=PrivateRanch.Pens.FindAll(p=>p.manure>PrivateRanch.Capacity(p)*3).Count;
  if(dirty>0)RealmAlert(4,dirty+" chuồng cần dọn phân để tiếp tục sản xuất");
  int thirsty=PublicEconomy.Ranch.Animals.FindAll(a=>a.hunger<60||a.thirst<60).Count;
  if(thirsty>0)RealmAlert(4,thirsty+" vật nuôi ở Bến Lau cần ăn hoặc uống");
  if(Settlement.Level>0)DrawSettlementUpgrade();
  else DrawSettlementFounding();
 }
 static readonly string[] FarmStages={"Hạt mới gieo","Mầm non","Thân lá","Đã chín"};
 string DescribeRealmPlot(GrowPlot p){
  if(p.pendingTill)return "Chờ xới · "+(Farm.Definition(p.preferredSeed)?.name??"Chưa chọn giống");
  var crop=Farm.Definition(p.seed);
  string text=crop==null?"Luống trống":crop.name;
  if(p.withered)text+=" · Đã héo";
  else if(crop!=null){
   text+=" · "+(p.established&&p.growth<1?"Đang hồi quả/nhựa":FarmStages[SourceFarming.Stage(p.growth)])+" "+p.growth.ToString("P0");
   if(p.growth<1)text+=" · Còn khoảng "+Math.Ceiling(Farm.Remaining(p)/50d)+" giờ khi đủ ẩm";
  }
  text+=" · Ẩm "+p.water.ToString("P0");
  if(p.fertilized)text+=p.fertilizer=="rich"?" · Phân giàu đạm":" · Phân ủ";
  if(p.raised)text+=" · Luống gỗ";
  if(p.covered)text+=" · Có mái che";
  if(p.frozen)text+=" · Đóng băng";
  if(p.shadeBlocked)text+=" · Nấm thiếu bóng râm";
  return text;
 }
 void DrawRealmPlots(){
  if(!OutsideUnavailable&&State.health>0&&GUILayout.Button("Ra làm vườn · V")){
   CancelClickTravel();CancelStationPlacement();CancelRootBridgePlacement();
   farming=true;farmSeed=null;orderVillageFarm=false;Panel=false;
  }
  int managed=0,ready=0,dry=0;
  foreach(var p in Farm.Plots.Values)if(p.owner=="village"){
   managed++;if(p.growth>=1&&!p.withered)ready++;if(p.water<.5)dry++;
  }
  GUILayout.Label(managed+" luống giao làng · "+ready+" chín · "+dry+" cần tưới");
  if(villageCrops!=null&&villageCrops.Length>0){
   GUILayout.Label("Nông dân làm việc từ 08:00 đến 17:00, dùng giống, vật tư và nước trong kho.",label);
   villageCropIndex=GUILayout.SelectionGrid(villageCropIndex,Array.ConvertAll(villageCrops,c=>c.name+" × "+Settlement.Stored(c.id)),Screen.width<800?2:4);
   if(GUILayout.Button("Giao ô đang đứng cho nông dân xới"))Say(OrderVillagePlot(Position.x,Position.z,villageCrops[villageCropIndex].id));
  }
  DrawSettlementWater();
  if(Farm.Plots.Count==0)GUILayout.Label("Nhấn V ngoài trời để bắt đầu làm ruộng.");
  GrowPlot change=null;
  foreach(var p in Farm.Plots.Values){
   GUILayout.BeginHorizontal(GUI.skin.box);
   bool village=p.owner=="village";
   GUILayout.Label((village?"Làng":"Nhà")+" · "+Math.Round(p.x)+", "+Math.Round(p.z)+" · "+DescribeRealmPlot(p),label);
   if(CanReachPlot(p)){
    if(!village&&!p.raised&&GUILayout.Button("Nâng luống gỗ\n4 gỗ + 2 đất trồng",GUILayout.Width(148)))Say(UpgradeFarmPlot(p.id));
    if(GUILayout.Button(p.pendingTill?"Hủy dấu ruộng":village?"Nhận lại":"Giao làng",GUILayout.Width(118)))change=p;
   }
   GUILayout.EndHorizontal();
  }
  if(change!=null)Say(AssignFarmPlot(change.id,change.owner!="village"));
 }
 void DrawRealmRanch(){
  DrawPrivateRanch();
  var ranch=PublicEconomy.Ranch;
  GUILayout.Label("Trại công cộng Bến Lau · "+ranch.Pens.Count+" chuồng");
  foreach(var pen in ranch.Pens){
   GUILayout.BeginVertical(GUI.skin.box);
   GUILayout.Label("Chuồng "+Math.Round(pen.x)+", "+Math.Round(pen.z)+" · Thức ăn "+pen.food+" · Nước "+pen.water+" · Phân "+pen.manure);
   foreach(var a in ranch.Animals)if(a.pen==pen.id){
    var species=ranch.Rule(a)?.name??a.species;
    GUILayout.Label(species+" "+a.name+" · No "+a.hunger.ToString("0")+"% · Nước "+a.thirst.ToString("0")+"% · Thân thiện "+a.friendship.ToString("0")+"%");
   }
   GUILayout.EndVertical();
  }
 }
 void DrawSettlementFounding(){if(Settlement.Level>0){GUILayout.Label("Lãnh địa "+Settlement.Name+" · Cấp "+Settlement.Level+" · "+Settlement.Residents.Count+" cư dân");DrawSettlementUpgrade();DrawSettlementStock();DrawSettlementManagement();return;}GUILayout.Label("Thành lập lãnh địa · 40 gỗ, 30 đá, 10 ván, 6 dây");GUI.SetNextControlName("AdventureText");settlementName=GUILayout.TextField(settlementName,32);if(GUILayout.Button("Thành lập lãnh địa"))Say(EstablishSettlement(settlementName));}
}}



