using System;using UnityEngine;
namespace Fixcel25D {public partial class PixelGame {
 [Serializable]public sealed class PublicFarmMeshIndices {public int[] indices;}
 public SourcePublicEconomy PublicEconomy{get;private set;}NativeFarmView publicFarmView;NativeRanchView publicRanchView;public int PublicRanchViewCount=>publicRanchView?publicRanchView.ViewCount:0;public int PublicFarmVisibleCount=>publicFarmView?publicFarmView.VisiblePlotCount:0;public int PublicFarmReplacedMeshCount{get;private set;}
 void InitializePublicEconomy(){var initial=State.publicEconomy??Content.Json<PublicEconomySave>("public-economy-"+State.seed+".json");PublicEconomy=new SourcePublicEconomy(Content.Json<FarmingDefinitions>("farming.json"),Content.Json<FoodShelves>("food-shelf.json"),Content.Json<RanchRules>("ranch-rules.json"),Content.Json<IndustryDefinitions>("town-industry.json"),initial);PublicEconomy.Work.Residents.RemoveAll(r=>Settlement.Residents.Exists(p=>p.id==r.id));var mapping=Content.Json<PublicFarmMeshIndices>("public-farm-visuals-"+State.seed+".json");var site=Array.Find(World.Exact.Reference.sites,s=>s.id=="L03");foreach(int index in mapping.indices)site.meshes[index].runtimeOwned=true;PublicFarmReplacedMeshCount=mapping.indices.Length;World.Exact.RebuildSite("L03");World.Exact.Stream(Position);var root=new GameObject("Ruộng công Bến Lau • live");root.transform.SetParent(World.transform,false);publicFarmView=root.AddComponent<NativeFarmView>();publicFarmView.Initialize(this,PublicEconomy.Work.Farm);publicFarmView.Present();InitializePrivateRanch();publicRanchView=root.AddComponent<NativeRanchView>();publicRanchView.Initialize(this);publicRanchView.Present(clock.Elapsed);}
 public SourceRanchProduction PrivateRanch{get;private set;}
 int ranchStationCount;
 string namingPet,petDraft;
 void DrawPetName(RanchAnimalState pet,RanchPenState pen){
  if(pet.taming<100){GUILayout.Label("Thuần hóa đủ 100% để đặt tên.");return;}
  if(namingPet!=pet.id){
   if(GUILayout.Button("Đặt tên")){namingPet=pet.id;petDraft=pet.name??"";}
   return;
  }
  GUILayout.BeginHorizontal();
  GUI.SetNextControlName("AdventureText");
  petDraft=GUILayout.TextField(petDraft,32);
  if(GUILayout.Button("Lưu tên")){
   string value=petDraft.Trim();
   if(value.Length==0||value.Length>32||Array.Exists(value.ToCharArray(),char.IsControl))Say("Nhập tên vật nuôi từ 1 đến 32 ký tự.");
   else if(NearPrivatePen(pen)&&pet.pen==pen.id){
    pet.name=value;namingPet=null;GUI.FocusControl(null);Save();Say("Đã đặt tên "+value+".");
   }
  }
  if(GUILayout.Button("Hủy")){namingPet=null;GUI.FocusControl(null);}
  GUILayout.EndHorizontal();
 }
 void InitializePrivateRanch(){
  movingPet=namingPet=petDraft=null;
  var rules=Content.Json<RanchRules>("ranch-rules.json");
  RestoreRanchCapture(rules,State.privateRanch);
  PrivateRanch=SourceRanchProduction.RestorePrivate(rules,State.privateRanch,State.day);
  foreach(var cage in occupiedCages)
   PrivateRanch.NextId=Math.Max(PrivateRanch.NextId,int.Parse(cage.id.Substring(5))+1);
  SyncPrivatePens();
  PrivateRanch.Animals.RemoveAll(a=>a==null||PrivateRanch.Rule(a)==null||a.id==null||!a.id.StartsWith("ranch:")||!int.TryParse(a.id.Substring(6),out int n)||n<1||!PrivateRanch.Pens.Exists(p=>p.id==a.pen&&p.kind==PrivateRanch.Rule(a).pen));
 }
 bool PenAtWater(double x,double y,double z){
  bool Wet(double u,double v){
   double water=World.Terrain.Water(u,v);
   return Math.Abs(y-water)<=2&&World.Terrain.Height(u,v)<=water+.05;
  }
  return Wet(x+8,z)||Wet(x-8,z)||Wet(x,z+8)||Wet(x,z-8);
 }
 void SyncPrivatePens(){
  barriersReady=false;ranchStationCount=Craft.Stations.Count;
  var ids=new System.Collections.Generic.HashSet<string>();
  foreach(var b in Craft.Stations){
   if(!string.IsNullOrEmpty(b.room)||b.unavailable||string.IsNullOrEmpty(b.uid))continue;
   if(b.kind!="poultry_coop"&&b.kind!="small_hutch"&&b.kind!="large_barn")continue;
   if(ids.Count>=128||!ids.Add(b.uid))continue;
   var pen=PrivateRanch.Pens.Find(p=>p.id==b.uid);
   if(pen==null){
    pen=new RanchPenState{id=b.uid,foodStocks=Array.Empty<ItemStack>(),products=Array.Empty<ItemStack>()};
    PrivateRanch.Pens.Add(pen);
   }
   pen.kind=b.kind;pen.x=b.x;pen.y=b.y;pen.z=b.z;pen.rotation=b.rotation;
   pen.nearWater=PenAtWater(b.x,b.y,b.z);
  }
  PrivateRanch.Pens.RemoveAll(p=>!ids.Contains(p.id));
 }
 bool HasPrivateTrough(RanchPenState p)=>Craft.Stations.Exists(b=>b.kind=="feed_trough"&&!b.unavailable&&string.IsNullOrEmpty(b.room)&&WebMath.Hypot(b.x-p.x,b.z-p.z)<12&&Math.Abs(b.y-p.y)<.9);
 void UpdatePrivateRanch(){
  if(ranchStationCount!=Craft.Stations.Count||State.day>PrivateRanch.LastDay)SyncPrivatePens();
  WeatherOutdoorStations();UpdateRaidTargets();
  if(PrivateRanch.LastDay<State.day)AdvancePrivateRanch();
 }
 int AvailableRanchers=>Settlement.Level>0&&Settlement.Meals.WorkAllowed(State.day)
  ?Settlement.Residents.FindAll(r=>r.role=="rancher"&&r.health>25&&r.stamina>=10).Count:0;
 static int CareLimit(int workers,int day,bool bonus){
  int baseCount=workers*4;
  return bonus?baseCount+baseCount/5+(day%5<baseCount%5?1:0):baseCount;
 }
 void AdvancePrivateRanch(){
  int workers=AvailableRanchers;
  bool bonus=TownWorkEfficiency>1;
  int lastDay=-1,index=0,received=0,filled=0;
  RanchPenState visited=null;
  void Collect(RanchPenState pen,int day){
   int Deposit(string id,int count){
    if(count<=0||!Settlement.ResourceIds.Contains(id))return count;
    int old=Settlement.Stored(id),n=Math.Min(count,100000000-old);
    if(n>0){Settlement.SetStock(id,old+n,day);received+=n;}
    return count-n;
   }
   foreach(var item in pen.products)item.count=Deposit(item.id,item.count);
   pen.manure=Deposit("manure",pen.manure);
  }
  void Prepare(RanchPenState pen,int day){
   visited=null;
   if(lastDay!=day){lastDay=day;index=0;}
   if(index++>=CareLimit(workers,day,bonus)||!HasPrivateTrough(pen))return;
   visited=pen;
   filled+=PrivateRanch.Fill(pen,Settlement.Stock,cost=>{
    foreach(var c in cost)if(Settlement.Stored(c.id)<c.count)return false;
    foreach(var c in cost)Settlement.SetStock(c.id,Settlement.Stored(c.id)-c.count,day);
    return true;
   });
   Collect(pen,day);
  }
  PrivateRanch.AdvanceDay(State.day,HasPrivateTrough,Prepare,(p,d)=>{if(p==visited)Collect(p,d);});
  Settlement.Ledger.SetDay(State.day);
  if(received>0||filled>0)Settlement.FarmNotice(State.day,"ranch-care","Chăn nuôi · nạp "+filled+" phần thức ăn và nước · nhập kho "+received+" sản phẩm và phân.");
 }
 bool NearPrivatePen(RanchPenState p)=>!OutsideUnavailable&&State.health>0&&WebMath.Hypot(p.x-Position.x,p.z-Position.z)<10&&Math.Abs(p.y-Position.y)<1.5;
 string movingPet;
 void DrawTransferTargets(RanchAnimalState animal,RanchPenState source){
  var ranch=PrivateRanch;
  bool found=false;
  foreach(var dest in ranch.Pens){
   if(dest==source||dest.kind!=source.kind)continue;
   found=true;
   int used=0;
   foreach(var other in ranch.Animals)if(other.pen==dest.id)used++;
   string reason=ranch.TransferIssue(animal,source,dest,NearPrivatePen(source)&&NearPrivatePen(dest));
   GUILayout.BeginVertical(GUI.skin.box);
   GUILayout.Label($"Chuồng ({dest.x:0}, {dest.z:0}) · {used}/{ranch.Capacity(dest)} con · {(dest.gateClosed?"Cổng đóng":"Cổng mở")}");
   if(reason!=null)GUILayout.Label(reason,label);
   else if(GUILayout.Button("Chuyển "+animal.name+" đến đây")){
    string error=ranch.Transfer(animal,source,dest,NearPrivatePen(source)&&NearPrivatePen(dest));
    if(error==null){movingPet=null;Save();}
    Say(error??$"Đã chuyển {animal.name} đến ({dest.x:0}, {dest.z:0}).");
   }
   GUILayout.EndVertical();
  }
  if(!found)GUILayout.Label("Cần thêm một chuồng cùng loại để chuyển vật nuôi.",label);
 }
 void DrawPrivateRanch(){
  var r=PrivateRanch;
  DrawRanchCapture();
  GUILayout.Label("Trại của bạn · "+r.Pens.Count+" chuồng · "+r.Animals.Count+" vật nuôi",title);
  int workers=AvailableRanchers,limit=CareLimit(workers,State.day+1,TownWorkEfficiency>1);
  GUILayout.Label(workers+" người chăn nuôi · tối đa "+limit+" chuồng mỗi ngày · cần máng và thức ăn, nước sạch trong kho.");
  if(r.Pens.Count==0)GUILayout.Label("Xây chuồng gia cầm hoặc chuồng lớn rồi đến Trại giống Bến Lau mua gà hoặc lợn.");
  foreach(var p in r.Pens){
   var group=r.Animals.FindAll(a=>a.pen==p.id);
   bool near=NearPrivatePen(p);
   string name=p.kind=="large_barn"?"Chuồng lớn":p.kind=="small_hutch"?"Chuồng thú nhỏ":"Chuồng gia cầm";
   GUILayout.BeginVertical(GUI.skin.box);
   GUILayout.Label(name+" · "+Math.Round(p.x)+", "+Math.Round(p.z)+" · "+group.Count+"/"+r.Capacity(p)+" con · Thức ăn "+p.food+" · Nước "+p.water+" · Phân "+p.manure);
   bool assigned=r.Pens.IndexOf(p)<limit&&HasPrivateTrough(p);
   GUILayout.Label(assigned?"Cư dân nạp máng, dọn phân và thu sản phẩm khi sang ngày.":"Chăm sóc thủ công");
   var structure=Craft.Stations.Find(s=>s.uid==p.id);
   GUILayout.Label((fencedPens.Contains(p.id)?"Rào kín":"Rào hở")+(litPens.Contains(p.id)?" · Có đèn":" · Thiếu đèn")+(p.gateClosed?" · Cổng đóng":" · Cổng mở")+" · Độ bền "+(structure?.condition>0?structure.condition:100)+"%");
   if(p.productionBlockedThrough>=State.day)GUILayout.Label("Vật nuôi hoảng sợ · ngừng sản xuất đến hết ngày "+p.productionBlockedThrough);
   if(near&&GUILayout.Button(p.gateClosed?"Mở cổng chuồng":"Đóng cổng chuồng")){
    p.gateClosed=!p.gateClosed;
    var gate=LinkedGate(p);if(gate!=null)gate.gateOpen=!p.gateClosed;
    UpdateRaidTargets();Save();
   }
   if(near)DrawReleaseCages(p);
   if(!near)GUILayout.Label("Đến gần chuồng để chăm sóc và thu sản phẩm.");
   else if(!HasPrivateTrough(p))GUILayout.Label("Xây máng ăn và nước cạnh chuồng để dự trữ.");
   else if(GUILayout.Button("Nạp máng từ túi")){
    var stock=new System.Collections.Generic.Dictionary<string,int>();
    foreach(var a in group)foreach(string id in r.Rule(a).food)stock[id]=Bag.Count(id);
    stock["clean_water"]=Bag.Count("clean_water");
    int added=r.Fill(p,stock,Bag.Pay);Save();Say("Đã nạp "+added+" phần.");
   }
   if(near&&(p.food>0||p.water>0)&&GUILayout.Button("Rút thức ăn và nước còn lại")){
    int taken=0;
    foreach(var item in p.foodStocks??Array.Empty<ItemStack>()){
     int n=Bag.Add(item.id,Math.Min(p.food,item.count));
     item.count-=n;p.food-=n;taken+=n;
    }
    int water=Bag.Add("clean_water",p.water);p.water-=water;taken+=water;
    if(taken>0)Save();
    Say(taken>0?"Đã rút "+taken+" phần về túi.":"Túi đầy hoặc máng không còn khẩu phần có thể lấy.");
   }
   int oldFeed=r.UnidentifiedFood(p);
   if(oldFeed>0){
    GUILayout.Label(oldFeed+" phần từ bản lưu cũ không rõ loại. Vật nuôi vẫn dùng được qua máng.");
    if(near&&group.Count==0&&GUILayout.Button("Bỏ "+oldFeed+" phần không rõ loại · không hoàn lại")){
     int discarded=r.DiscardOldFeed(p);
     if(discarded>0){Save();Say("Đã dọn "+discarded+" phần cũ khỏi chuồng trống.");}
    }
   }
   if(near&&p.manure>0&&GUILayout.Button("Dọn phân")){
    int n=Bag.Add("manure",p.manure);p.manure-=n;Save();Say(n>0?"Đã thu "+n+" phân.":"Túi đã đầy.");
   }
   foreach(var item in p.products)if(item.count>0){
    GUILayout.Label(Catalog.Name(item.id)+" × "+item.count);
    if(near&&GUILayout.Button("Thu "+Catalog.Name(item.id))){
     int n=Bag.Add(item.id,item.count);item.count-=n;Save();Say(n>0?"Đã thu "+n+" "+Catalog.Name(item.id):"Túi đã đầy.");
    }
   }
   foreach(var a in group){
    GUILayout.Label(a.name+" · Thuần hóa "+a.taming+"%"+(State.day-a.born<2?" · Con non":"")+" · No "+a.hunger+"% · Nước "+a.thirst+"% · Thân thiện "+a.friendship+"% · "+string.Join(", ",Array.ConvertAll(r.Rule(a).food,id=>Catalog.Name(id))));
    if(!near)continue;
    DrawPetName(a,p);
    GUILayout.BeginHorizontal();
    string action=GUILayout.Button("Cho ăn")?"feed":null;
    if(GUILayout.Button("Cho uống"))action="water";
    if(GUILayout.Button("Nhân giống"))action="breed";
    if(GUILayout.Button(movingPet==a.id?"Đóng danh sách":"Chuyển chuồng"))movingPet=movingPet==a.id?null:a.id;
    if(action!=null){
     double hunger=a.hunger,taming=a.taming;
     Say(r.CareFor(a,action,State.day,Bag));
     if(action=="feed"&&(a.hunger>hunger||a.taming>taming))BeginPanelWork("feed",p.x,p.z);
     Save();
    }
    GUILayout.EndHorizontal();
    if(movingPet==a.id)DrawTransferTargets(a,p);
   }
   GUILayout.EndVertical();
  }
 }
 public void TickPublicEconomy(double dt){if(PublicEconomy==null)return;PublicEconomy.Update(dt,State.day,State.hour,State.weather=="rain",State.seed,World.Terrain.Habitat);publicFarmView.Present();UpdatePrivateRanch();publicRanchView.Present(clock.Elapsed);}
 public void CapturePublicEconomy(){if(PrivateRanch!=null)State.privateRanch=SaveRanchCapture(PrivateRanch.Snapshot());if(PublicEconomy!=null)State.publicEconomy=PublicEconomy.Snapshot();}
}}


