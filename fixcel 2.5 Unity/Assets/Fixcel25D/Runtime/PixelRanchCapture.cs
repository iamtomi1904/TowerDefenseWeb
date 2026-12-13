using System;
using System.Collections.Generic;
using UnityEngine;

namespace Fixcel25D {
 public partial class PixelGame {
  readonly Dictionary<string,RanchRule> tameSpecies=new Dictionary<string,RanchRule>();
  readonly HashSet<string> ranchFoods=new HashSet<string>(),capturedWildlife=new HashSet<string>();
  readonly List<CarriedRanchAnimal> occupiedCages=new List<CarriedRanchAnimal>();
  bool lureEnabled;
  string lureFood;
  static bool FitsCage(string species)=>species=="animal_pheasant"||species=="animal_quail"||
   species=="animal_duck"||species=="animal_rabbit"||species=="animal_squirrel";

  void RestoreRanchCapture(RanchRules rules,RanchProductionSave saved){
   tameSpecies.Clear();ranchFoods.Clear();capturedWildlife.Clear();occupiedCages.Clear();
   foreach(var rule in rules.species){tameSpecies[rule.id]=rule;ranchFoods.UnionWith(rule.food);}
   lureEnabled=saved?.lureEnabled==true;
   lureFood=ranchFoods.Contains(saved?.lureFood)?saved.lureFood:null;
   foreach(var id in saved?.captured??Array.Empty<string>())
    if(!string.IsNullOrEmpty(id)&&id.Length<160)capturedWildlife.Add(id);
   foreach(var cage in saved?.carried??Array.Empty<CarriedRanchAnimal>()){
    if(occupiedCages.Count>=3)break;
    if(cage?.id==null||!cage.id.StartsWith("cage:",StringComparison.Ordinal)||
       !int.TryParse(cage.id.Substring(5),out int serial)||serial<1||serial>100000000||cage.id!="cage:"+serial||
       !FitsCage(cage.species)||string.IsNullOrEmpty(cage.source)||occupiedCages.Exists(c=>c.id==cage.id||c.source==cage.source))continue;
    cage.taming=Math.Clamp(cage.taming,0,100);
    occupiedCages.Add(cage);capturedWildlife.Add(cage.source);
   }
   Bag.CarriedCages=occupiedCages.Count;
   FishView.Population.RanchCaptures=capturedWildlife;
   foreach(var id in capturedWildlife)FishView.Population.Animals.Remove(id);
  }
  RanchProductionSave SaveRanchCapture(RanchProductionSave save){
   save.lureEnabled=lureEnabled;save.lureFood=lureFood;
   save.carried=occupiedCages.ToArray();
   save.captured=new string[capturedWildlife.Count];capturedWildlife.CopyTo(save.captured);
   return save;
  }
  bool SelectRanchBait(string id){
   if(!lureEnabled||!ranchFoods.Contains(id)||Bag.Count(id)<1)return false;
   lureFood=id;farming=false;farmSeed=null;CancelStationPlacement();CancelRootBridgePlacement();
   Say("Đang nhử bằng "+Catalog.Name(id)+" · mỗi con nhận một phần.");Save();return true;
  }
  bool ReachRanchAnimal(FishAnimal a){
   if(OutsideUnavailable||State.health<=0||a.hp<=0||Math.Abs(a.y-Position.y)>1.5)return false;
   double dx=a.x-Position.x,dz=a.z-Position.z,d=WebMath.Hypot(dx,dz);
   if(d>=6)return false;
   int steps=(int)Math.Ceiling(d/.6);
   for(int i=1;i<steps;i++){
    double x=Position.x+dx*i/steps,z=Position.z+dz*i/steps;
    if(FishView.Habitat.Blocked(x,z,.15)||PlacedBarrierAt(x,z))return false;
   }
   return true;
  }
  bool PlacedBarrierAt(double x,double z){
   foreach(var b in Craft.Stations){
    if(!OutdoorBarrier(b)||Math.Abs(b.y-Position.y)>1.5||!(b.kind=="fence"||b.kind=="pen_gate"&&!b.gateOpen))continue;
    double dx=x-b.x,dz=z-b.z;
    bool vertical=(b.rotation&1)!=0;
    if(Math.Abs(vertical?dx:dz)<.31&&Math.Abs(vertical?dz:dx)<(b.kind=="fence"?1.15:1.35))return true;
   }
   return false;
  }
  void UpdateRanchBait(FishFarmContext context){
   context.time=clock.Elapsed;context.bait=lureEnabled&&!OutsideUnavailable&&State.health>0?lureFood:null;
   var animals=FishView.Population.Animals;

   if(context.bait==null||OutsideUnavailable||Bag.Count(lureFood)<1)return;
   foreach(var a in animals.Values){
    if(a.luredUntil>clock.Elapsed||!tameSpecies.TryGetValue(a.species,out var rule)||
     Array.IndexOf(rule.food,lureFood)<0||!ReachRanchAnimal(a))continue;
    if(!Bag.Pay(new[]{new Ingredient{id=lureFood,count=1}}))break;
    a.luredUntil=clock.Elapsed+180;a.luredFood=lureFood;
    Say(rule.name+" đang theo bạn · 180 giây.");
   }
  }
  string TakeRanchAnimal(FishAnimal a,bool cage){
   if(!FishView.Population.Animals.ContainsKey(a.id)||capturedWildlife.Contains(a.id)||
    !tameSpecies.TryGetValue(a.species,out var rule)||WebMath.Hypot(a.x-Position.x,a.z-Position.z)>4.5||!ReachRanchAnimal(a))
    return "Đến gần thú, cùng bậc đất và không cách hàng rào.";
   bool lured=a.luredUntil>clock.Elapsed;
   if(cage){
    if(!FitsCage(a.species))return "Loài này cần dẫn vào chuồng.";
    if(occupiedCages.Count>=3)return "Chỉ mang được ba lồng có thú.";
    int empty=Bag.Count("animal_cage");
    bool freesSlot=empty>0&&(empty-1)%Math.Max(1,Catalog.Rules.Stack("animal_cage"))==0;
    if(empty>0&&!freesSlot&&Bag.Used>=Bag.UsableCapacity)return "Dọn một ô túi cho lồng có thú.";
    if(!Bag.Pay(new[]{new Ingredient{id="animal_cage",count=1}}))return "Cần một lồng bắt thú nhỏ.";
    occupiedCages.Add(new CarriedRanchAnimal{id="cage:"+PrivateRanch.NextId++,source=a.id,species=a.species,taming=lured?34:0});
    Bag.CarriedCages=occupiedCages.Count;
   }else{
    if(!lured)return "Chọn thức ăn nhử thú trước.";
    RanchAnimalState resident=null;
    foreach(var pen in PrivateRanch.Pens){
     if(pen.gateClosed||pen.kind!=rule.pen||Math.Abs(pen.y-a.y)>=1)continue;
     var bounds=SourceBuildingFootprints.Get(pen.kind,pen.rotation);
     if(Math.Abs(pen.x-a.x)>bounds.width/2||Math.Abs(pen.z-a.z)>bounds.depth/2)continue;
     resident=PrivateRanch.AddTame(a.species,State.day,pen);
     if(resident!=null)break;
    }
    if(resident==null)return "Dẫn thú vào đúng chuồng còn chỗ và mở cổng. Loài thủy sinh cần bờ nước.";
    resident.taming=34;resident.friendship=26;resident.hunger=100;
   }
   capturedWildlife.Add(a.id);FishView.Population.Animals.Remove(a.id);Save();
   return cage?"Đã bắt "+rule.name+" · mang đến chuồng để thả.":"Đã dẫn vào chuồng · cho ăn thêm để thuần hóa.";
  }
  void DrawReleaseCages(RanchPenState p){
   for(int i=occupiedCages.Count-1;i>=0;i--){
    var cage=occupiedCages[i];var rule=tameSpecies[cage.species];
    if(rule.pen!=p.kind||!GUILayout.Button("Thả "+rule.name+" · thuần hóa "+cage.taming+"%"))continue;
    var animal=PrivateRanch.AddTame(cage.species,State.day,p);
    if(animal==null){Say("Chuồng đã đầy hoặc thiếu bờ nước.");continue;}
    animal.taming=cage.taming;animal.friendship=cage.taming>0?26:10;
    occupiedCages.RemoveAt(i);Bag.CarriedCages=occupiedCages.Count;
    if(Bag.Add("animal_cage",1)==0)Loot.Model.Spawn(new[]{new Ingredient{id="animal_cage",count=1}},Position.x,p.y,Position.z,"outside");
    Say("Đã thả "+rule.name+" · lồng trống dùng lại được.");Save();
   }
  }
  void DrawRanchCapture(){
   GUILayout.Label("Lồng có thú "+occupiedCages.Count+"/3 · Lồng trống "+Bag.Count("animal_cage"));
   foreach(var cage in occupiedCages)GUILayout.Label(tameSpecies[cage.species].name+" · thuần hóa "+cage.taming+"%");
   if(GUILayout.Button(lureEnabled?"Cất mồi nhử":"Bật nhử thú")){lureEnabled=!lureEnabled;Save();}
   if(lureEnabled){
    GUILayout.Label(lureFood==null?"Chọn mồi ở ô nhanh hoặc bên dưới.":"Mồi · "+Catalog.Name(lureFood)+" × "+Bag.Count(lureFood));
    foreach(var id in ranchFoods)if(Bag.Count(id)>0&&GUILayout.Button(Catalog.Name(id)+" × "+Bag.Count(id)))SelectRanchBait(id);
   }
   if(OutsideUnavailable)return;
   foreach(var a in FishView.Population.Animals.Values){
    if(!tameSpecies.TryGetValue(a.species,out var rule)||WebMath.Hypot(a.x-Position.x,a.z-Position.z)>4.5)continue;
    GUILayout.Label(rule.name+" · "+string.Join(", ",Array.ConvertAll(rule.food,id=>Catalog.Name(id)))+
     (a.luredUntil>clock.Elapsed?" · Đang theo "+Math.Ceiling(a.luredUntil-clock.Elapsed)+"s":""));
    if(GUILayout.Button("Nhận "+rule.name+" vào chuồng")){Say(TakeRanchAnimal(a,false));break;}
    if(FitsCage(a.species)&&GUILayout.Button("Bắt bằng lồng · "+rule.name)){Say(TakeRanchAnimal(a,true));break;}
   }
  }
 }
}
